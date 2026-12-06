from collections import deque
import logging
import math
import os
import threading
import time

from fastapi import HTTPException, Request

from starlette.responses import JSONResponse

logger = logging.getLogger("kisan_voice_saathi.rate_limit")

DEFAULT_RATE_LIMIT_REQUESTS = 15
DEFAULT_RATE_LIMIT_WINDOW_SECONDS = 60
MAX_TRACKED_CLIENTS = 1024
MAX_ADVISORY_BODY_BYTES = 16384  # 16 KB

class AdvisoryBodyLimitMiddleware:
    """Enforce the actual request body size before FastAPI parses the body."""

    PROTECTED_PATHS = {
        "/api/advisory",
        "/api/action-window",
    }

    def __init__(self, app, max_body_bytes: int = MAX_ADVISORY_BODY_BYTES):
        self.app = app
        self.max_body_bytes = max_body_bytes

    async def __call__(self, scope, receive, send):
        if (
            scope["type"] != "http"
            or scope["method"] != "POST"
            or scope["path"] not in self.PROTECTED_PATHS
        ):
            await self.app(scope, receive, send)
            return

        headers = {
            key.lower(): value
            for key, value in scope.get("headers", [])
        }

        content_length = headers.get(b"content-length")

        if content_length:
            try:
                declared_size = int(content_length)
            except ValueError:
                declared_size = None

            if declared_size is not None and declared_size > self.max_body_bytes:
                await self._reject(scope, receive, send)
                return

        body_chunks = []
        total_size = 0

        while True:
            message = await receive()

            if message["type"] == "http.disconnect":
                return

            if message["type"] != "http.request":
                continue

            chunk = message.get("body", b"")
            total_size += len(chunk)

            if total_size > self.max_body_bytes:
                await self._reject(scope, receive, send)
                return

            body_chunks.append(message)

            if not message.get("more_body", False):
                break

        # Replay the buffered body to FastAPI.
        remaining_messages = iter(body_chunks)

        async def replay_receive():
            try:
                return next(remaining_messages)
            except StopIteration:
                return await receive()

        await self.app(scope, replay_receive, send)

    async def _reject(self, scope, receive, send):
        response = JSONResponse(
            status_code=413,
            content={"detail": "Request payload too large."},
        )
        await response(scope, receive, send)



def _parse_positive_int(env_name: str, default: int) -> int:
    """Parse a positive integer environment variable safely, falling back to default."""
    raw = os.environ.get(env_name, "").strip()
    if not raw:
        return default
    try:
        value = int(raw)
    except ValueError:
        logger.warning("rate_limit_invalid_config env=%s reason=non_integer", env_name)
        return default
    if value <= 0:
        logger.warning("rate_limit_invalid_config env=%s reason=non_positive", env_name)
        return default
    return value


def get_rate_limit_config() -> tuple[int, int]:
    """Return (max_requests, window_seconds) from environment with safe defaults."""
    max_requests = _parse_positive_int(
        "RATE_LIMIT_REQUESTS", DEFAULT_RATE_LIMIT_REQUESTS
    )
    window_seconds = _parse_positive_int(
        "RATE_LIMIT_WINDOW_SECONDS", DEFAULT_RATE_LIMIT_WINDOW_SECONDS
    )
    return max_requests, window_seconds


def extract_client_identity(request: Request) -> str:
    """Resolve client identity safely without trusting spoofable headers by default.

    Only uses the rightmost X-Forwarded-For entry when running behind a trusted proxy
    (Cloud Run sets K_SERVICE, or TRUST_PROXY_HEADERS=true is explicitly configured).
    """
    is_trusted_proxy = bool(os.environ.get("K_SERVICE", "").strip()) or (
        os.environ.get("TRUST_PROXY_HEADERS", "").strip().lower() == "true"
    )
    if is_trusted_proxy:
        forwarded = request.headers.get("x-forwarded-for", "").strip()
        if forwarded:
            rightmost = forwarded.split(",")[-1].strip()
            if rightmost:
                return rightmost

    if request.client and request.client.host:
        return request.client.host
    return "unknown"


class SlidingWindowRateLimiter:
    """Thread-safe in-memory sliding-window rate limiter with bounded client tracking."""

    def __init__(
        self,
        max_requests: int = DEFAULT_RATE_LIMIT_REQUESTS,
        window_seconds: int = DEFAULT_RATE_LIMIT_WINDOW_SECONDS,
        max_clients: int = MAX_TRACKED_CLIENTS,
    ) -> None:
        self.max_requests = max(1, int(max_requests))
        self.window_seconds = max(1, int(window_seconds))
        self.max_clients = max(1, int(max_clients))
        self._lock = threading.Lock()
        self._buckets: dict[str, deque[float]] = {}

    def reset(self) -> None:
        """Clear all tracked client buckets."""
        with self._lock:
            self._buckets.clear()

    def tracked_client_count(self) -> int:
        """Return the number of currently tracked clients."""
        with self._lock:
            return len(self._buckets)

    def check_and_record(self, client_id: str) -> tuple[bool, int]:
        """Check whether client_id is within limit; record request or return retry_after."""
        now = time.monotonic()
        cutoff = now - self.window_seconds

        with self._lock:
            bucket = self._buckets.get(client_id)
            if bucket is not None:
                while bucket and bucket[0] <= cutoff:
                    bucket.popleft()
                if len(bucket) >= self.max_requests:
                    retry_after = max(
                        1, math.ceil(self.window_seconds - (now - bucket[0]))
                    )
                    return False, retry_after
                bucket.append(now)
                return True, 0

            if len(self._buckets) >= self.max_clients:
                self._evict_locked(cutoff)

            new_bucket: deque[float] = deque([now])
            self._buckets[client_id] = new_bucket
            return True, 0

    def _evict_locked(self, cutoff: float) -> None:
        """Evict expired buckets first, then oldest tracked client (lock must be held)."""
        expired_clients = []
        for cid, bucket in self._buckets.items():
            while bucket and bucket[0] <= cutoff:
                bucket.popleft()
            if not bucket:
                expired_clients.append(cid)

        for cid in expired_clients:
            self._buckets.pop(cid, None)

        while len(self._buckets) >= self.max_clients:
            oldest_cid = next(iter(self._buckets))
            self._buckets.pop(oldest_cid, None)


def enforce_advisory_body_limit(request: Request) -> None:
    """Reject requests whose declared Content-Length exceeds MAX_ADVISORY_BODY_BYTES."""
    content_length = request.headers.get("content-length", "").strip()
    if not content_length:
        return
    try:
        size = int(content_length)
    except ValueError:
        return
    if size > MAX_ADVISORY_BODY_BYTES:
        logger.warning(
            "advisory_payload_rejected reason=content_length_exceeded limit_bytes=%s",
            MAX_ADVISORY_BODY_BYTES,
        )
        raise HTTPException(
            status_code=413,
            detail="Request payload too large.",
        )


def create_rate_limit_dependency(limiter: SlidingWindowRateLimiter):
    """Create a FastAPI dependency that enforces per-client rate limiting."""

    def _enforce(request: Request) -> None:
        client_id = extract_client_identity(request)
        allowed, retry_after = limiter.check_and_record(client_id)
        if not allowed:
            logger.warning(
                "advisory_rate_limited limit=%s window_seconds=%s retry_after=%s",
                limiter.max_requests,
                limiter.window_seconds,
                retry_after,
            )
            raise HTTPException(
                status_code=429,
                detail="Too many requests. Please wait a moment and try again.",
                headers={"Retry-After": str(retry_after)},
            )

    return _enforce
