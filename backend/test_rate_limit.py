import os
import unittest
from unittest.mock import patch

from fastapi.testclient import TestClient

from main import create_app
from rate_limit import (
    DEFAULT_RATE_LIMIT_REQUESTS,
    DEFAULT_RATE_LIMIT_WINDOW_SECONDS,
    MAX_ADVISORY_BODY_BYTES,
    SlidingWindowRateLimiter,
    get_rate_limit_config,
)

import asyncio


def _dummy_advisory(question: str, language: str = "en", **_kwargs) -> dict:
    return {
        "question": question,
        "language": language,
        "category": "general",
        "title": "Test Title",
        "summary": "Test Summary",
        "steps": ["Step 1"],
        "is_demo_data": True,
        "disclaimer": "Demo",
    }


class RateLimitTests(unittest.TestCase):
    def test_requests_within_limit_succeed_and_exceeding_returns_429_without_calling_advisory(
        self,
    ):
        with patch.dict(
            os.environ,
            {"RATE_LIMIT_REQUESTS": "2", "RATE_LIMIT_WINDOW_SECONDS": "60"},
            clear=True,
        ):
            client = TestClient(create_app())
            with patch("main.get_advisory", side_effect=_dummy_advisory) as mock_adv:
                r1 = client.post(
                    "/api/advisory",
                    json={"question": "When to water wheat?", "language": "en"},
                )
                r2 = client.post(
                    "/api/advisory",
                    json={"question": "When to water wheat?", "language": "en"},
                )
                with self.assertLogs(
                    "kisan_voice_saathi.rate_limit", level="WARNING"
                ) as captured:
                    r3 = client.post(
                        "/api/advisory",
                        json={"question": "When to water wheat?", "language": "en"},
                    )

        self.assertEqual(r1.status_code, 200)
        self.assertEqual(r2.status_code, 200)
        self.assertEqual(r3.status_code, 429)
        self.assertIn("Retry-After", r3.headers)
        self.assertGreaterEqual(int(r3.headers["Retry-After"]), 1)
        self.assertEqual(mock_adv.call_count, 2)
        logs = "\n".join(captured.output)
        self.assertNotIn("testclient", logs)
        self.assertNotIn("127.0.0.1", logs)

    def test_window_expiration_allows_requests_again(self):
        fake_now = [1000.0]
        limiter = SlidingWindowRateLimiter(max_requests=2, window_seconds=30)
        with patch("rate_limit.time.monotonic", side_effect=lambda: fake_now[0]):
            self.assertEqual(limiter.check_and_record("client-a"), (True, 0))
            fake_now[0] = 1005.0
            self.assertEqual(limiter.check_and_record("client-a"), (True, 0))
            fake_now[0] = 1010.0
            allowed, retry_after = limiter.check_and_record("client-a")
            self.assertFalse(allowed)
            self.assertGreaterEqual(retry_after, 20)

            # Advance past window expiration (1000.0 + 30.0)
            fake_now[0] = 1031.0
            self.assertEqual(limiter.check_and_record("client-a"), (True, 0))

    def test_spoofed_xff_ignored_without_trusted_proxy_and_respected_on_cloud_run(self):
        # Without K_SERVICE / TRUST_PROXY_HEADERS, spoofed X-Forwarded-For is ignored.
        with patch.dict(
            os.environ,
            {"RATE_LIMIT_REQUESTS": "1", "RATE_LIMIT_WINDOW_SECONDS": "60"},
            clear=True,
        ):
            client = TestClient(create_app())
            with patch("main.get_advisory", side_effect=_dummy_advisory):
                r1 = client.post(
                    "/api/advisory",
                    json={"question": "Q1", "language": "en"},
                    headers={"X-Forwarded-For": "1.1.1.1"},
                )
                r2 = client.post(
                    "/api/advisory",
                    json={"question": "Q2", "language": "en"},
                    headers={"X-Forwarded-For": "2.2.2.2"},
                )
            self.assertEqual(r1.status_code, 200)
            self.assertEqual(r2.status_code, 429)

        # Behind Cloud Run (K_SERVICE set), rightmost X-Forwarded-For identifies verified clients.
        with patch.dict(
            os.environ,
            {
                "K_SERVICE": "kisan-voice-saathi-api",
                "RATE_LIMIT_REQUESTS": "1",
                "RATE_LIMIT_WINDOW_SECONDS": "60",
            },
            clear=True,
        ):
            client_cr = TestClient(create_app())
            with patch("main.get_advisory", side_effect=_dummy_advisory):
                c1 = client_cr.post(
                    "/api/advisory",
                    json={"question": "Q1", "language": "en"},
                    headers={"X-Forwarded-For": "9.9.9.9, 203.0.113.10"},
                )
                # Spoofing leftmost IP with same rightmost verified IP still hits limit
                c1_spoof = client_cr.post(
                    "/api/advisory",
                    json={"question": "Q1b", "language": "en"},
                    headers={"X-Forwarded-For": "8.8.8.8, 203.0.113.10"},
                )
                # Different verified client IP has an independent limit
                c2 = client_cr.post(
                    "/api/advisory",
                    json={"question": "Q2", "language": "en"},
                    headers={"X-Forwarded-For": "203.0.113.20"},
                )
            self.assertEqual(c1.status_code, 200)
            self.assertEqual(c1_spoof.status_code, 429)
            self.assertEqual(c2.status_code, 200)

    def test_health_endpoint_remains_unrestricted(self):
        with patch.dict(
            os.environ,
            {"RATE_LIMIT_REQUESTS": "1", "RATE_LIMIT_WINDOW_SECONDS": "60"},
            clear=True,
        ):
            client = TestClient(create_app())
            with patch("main.get_advisory", side_effect=_dummy_advisory):
                client.post("/api/advisory", json={"question": "Q1", "language": "en"})
                throttled = client.post(
                    "/api/advisory", json={"question": "Q2", "language": "en"}
                )
            self.assertEqual(throttled.status_code, 429)

            for _ in range(5):
                health = client.get("/health")
                self.assertEqual(health.status_code, 200)

    def test_client_tracking_remains_bounded(self):
        limiter = SlidingWindowRateLimiter(
            max_requests=5, window_seconds=60, max_clients=10
        )
        for idx in range(25):
            allowed, _ = limiter.check_and_record(f"client-{idx}")
            self.assertTrue(allowed)
        self.assertLessEqual(limiter.tracked_client_count(), 10)

    def test_invalid_configuration_falls_back_to_safe_defaults(self):
        with patch.dict(
            os.environ,
            {"RATE_LIMIT_REQUESTS": "abc", "RATE_LIMIT_WINDOW_SECONDS": "-10"},
            clear=True,
        ):
            with self.assertLogs("kisan_voice_saathi.rate_limit", level="WARNING"):
                reqs, win = get_rate_limit_config()
        self.assertEqual(reqs, DEFAULT_RATE_LIMIT_REQUESTS)
        self.assertEqual(win, DEFAULT_RATE_LIMIT_WINDOW_SECONDS)

    def test_oversized_content_length_returns_413_before_advisory(self):
        with patch.dict(os.environ, {}, clear=True):
            client = TestClient(create_app())
            with patch("main.get_advisory", side_effect=_dummy_advisory) as mock_adv:
                resp = client.post(
                    "/api/advisory",
                    content=b'{"question":"hello","language":"en"}',
                    headers={
                        "Content-Type": "application/json",
                        "Content-Length": str(MAX_ADVISORY_BODY_BYTES + 1),
                    },
                )
        self.assertEqual(resp.status_code, 413)
        mock_adv.assert_not_called()


    def test_oversized_chunked_body_without_content_length_returns_413(self):
        with patch.dict(os.environ, {}, clear=True):
            client = TestClient(create_app())

            payload = (
                b'{"question":"'
                + b"x" * MAX_ADVISORY_BODY_BYTES
                + b'","language":"en"}'
            )

            chunks = (
                payload[index:index + 4096]
                for index in range(0, len(payload), 4096)
            )

            with patch(
                "main.get_advisory",
                side_effect=_dummy_advisory,
            ) as mock_adv:
                resp = client.post(
                    "/api/advisory",
                    content=chunks,
                    headers={"Content-Type": "application/json"},
                )

        self.assertEqual(resp.status_code, 413)
        mock_adv.assert_not_called()



if __name__ == "__main__":
    unittest.main()
