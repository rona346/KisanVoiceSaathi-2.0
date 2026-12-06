
import os
import unittest
from unittest.mock import MagicMock, patch

from fastapi.testclient import TestClient

from main import create_app
from rate_limit import (
    DEFAULT_RATE_LIMIT_REQUESTS,
    DEFAULT_RATE_LIMIT_WINDOW_SECONDS,
    MAX_ADVISORY_BODY_BYTES,
    FallbackRateLimiter,
    RedisSlidingWindowRateLimiter,
    SlidingWindowRateLimiter,
    get_rate_limit_config,
)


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

            fake_now[0] = 1031.0
            self.assertEqual(limiter.check_and_record("client-a"), (True, 0))

    def test_spoofed_xff_ignored_without_trusted_proxy_and_respected_on_cloud_run(self):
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
                c1_spoof = client_cr.post(
                    "/api/advisory",
                    json={"question": "Q1b", "language": "en"},
                    headers={"X-Forwarded-For": "8.8.8.8, 203.0.113.10"},
                )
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
                client.post(
                    "/api/advisory",
                    json={"question": "Q1", "language": "en"},
                )
                throttled = client.post(
                    "/api/advisory",
                    json={"question": "Q2", "language": "en"},
                )

            self.assertEqual(throttled.status_code, 429)

            for _ in range(5):
                health = client.get("/health")
                self.assertEqual(health.status_code, 200)

    def test_client_tracking_remains_bounded(self):
        limiter = SlidingWindowRateLimiter(
            max_requests=5,
            window_seconds=60,
            max_clients=10,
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
            with self.assertLogs(
                "kisan_voice_saathi.rate_limit", level="WARNING"
            ):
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

    def test_redis_limiter_allows_request(self):
        redis = MagicMock()
        redis.eval.return_value = [1, 0]

        limiter = RedisSlidingWindowRateLimiter(
            redis=redis,
            max_requests=5,
            window_seconds=60,
        )

        allowed, retry_after = limiter.check_and_record("client-a")

        self.assertTrue(allowed)
        self.assertEqual(retry_after, 0)
        redis.eval.assert_called_once()

    def test_redis_limiter_rejects_request(self):
        redis = MagicMock()
        redis.eval.return_value = [0, 12]

        limiter = RedisSlidingWindowRateLimiter(
            redis=redis,
            max_requests=5,
            window_seconds=60,
        )

        allowed, retry_after = limiter.check_and_record("client-a")

        self.assertFalse(allowed)
        self.assertEqual(retry_after, 12)
        redis.eval.assert_called_once()

    def test_fallback_limiter_uses_redis_when_available(self):
        primary = MagicMock()
        fallback = MagicMock()

        primary.check_and_record.return_value = (True, 0)

        limiter = FallbackRateLimiter(primary, fallback)
        result = limiter.check_and_record("client-a")

        self.assertEqual(result, (True, 0))
        primary.check_and_record.assert_called_once_with("client-a")
        fallback.check_and_record.assert_not_called()

    def test_fallback_limiter_uses_memory_when_redis_fails(self):
        primary = MagicMock()
        fallback = MagicMock()

        primary.check_and_record.side_effect = TimeoutError("Redis unavailable")
        fallback.check_and_record.return_value = (True, 0)

        limiter = FallbackRateLimiter(primary, fallback)

        with self.assertLogs(level="ERROR"):
            result = limiter.check_and_record("client-a")

        self.assertEqual(result, (True, 0))
        fallback.check_and_record.assert_called_once_with("client-a")

    def test_create_app_use_redis_false_uses_in_memory_even_with_redis_env(self):
        with patch.dict(
            os.environ,
            {
                "UPSTASH_REDIS_REST_URL": "https://example.upstash.io",
                "UPSTASH_REDIS_REST_TOKEN": "fake-token",
            },
        ):
            with patch("main.Redis") as mock_redis:
                app_test = create_app(use_redis=False)
                self.assertIsNotNone(app_test)
                mock_redis.assert_not_called()

    def test_create_app_production_default_configures_redis_when_env_set(self):
        with patch.dict(
            os.environ,
            {
                "UPSTASH_REDIS_REST_URL": "https://example.upstash.io",
                "UPSTASH_REDIS_REST_TOKEN": "fake-token",
            },
        ):
            with patch("main.Redis") as mock_redis:
                app_prod = create_app()
                self.assertIsNotNone(app_prod)
                mock_redis.assert_called_once()

    def test_isolated_test_apps_do_not_share_rate_limit_counters(self):
        with patch.dict(
            os.environ,
            {"RATE_LIMIT_REQUESTS": "1", "RATE_LIMIT_WINDOW_SECONDS": "60"},
        ):
            client_a = TestClient(create_app(use_redis=False))
            client_b = TestClient(create_app(use_redis=False))

            with patch("main.get_advisory", return_value={"category": "general", "title": "t", "summary": "s", "steps": ["1"], "caution": "", "language": "en", "provider": "deterministic", "is_demo_data": True}):
                resp_a1 = client_a.post("/api/advisory", json={"question": "q1", "language": "en"})
                resp_a2 = client_a.post("/api/advisory", json={"question": "q2", "language": "en"})
                resp_b1 = client_b.post("/api/advisory", json={"question": "q3", "language": "en"})

            self.assertEqual(resp_a1.status_code, 200)
            self.assertEqual(resp_a2.status_code, 429)
            self.assertEqual(resp_b1.status_code, 200)


if __name__ == "__main__":
    unittest.main()
