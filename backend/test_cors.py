import os
import unittest
from unittest.mock import patch

from fastapi.testclient import TestClient

from main import DEFAULT_ALLOWED_ORIGINS, create_app, get_allowed_origins


class CORSConfigurationTests(unittest.TestCase):
    def test_local_default_origins_when_env_unset(self):
        with patch.dict(os.environ, {}, clear=True):
            origins = get_allowed_origins()
            self.assertEqual(origins, DEFAULT_ALLOWED_ORIGINS)
            client = TestClient(create_app())

            resp = client.get(
                "/health",
                headers={"Origin": "http://localhost:5173"},
            )
            self.assertEqual(resp.status_code, 200)
            self.assertEqual(
                resp.headers.get("access-control-allow-origin"),
                "http://localhost:5173",
            )

            resp_loopback = client.get(
                "/health",
                headers={"Origin": "http://127.0.0.1:5173"},
            )
            self.assertEqual(
                resp_loopback.headers.get("access-control-allow-origin"),
                "http://127.0.0.1:5173",
            )

    def test_configured_production_origins_accepted_and_methods_restricted(self):
        with patch.dict(
            os.environ,
            {
                "ALLOWED_ORIGINS": "https://kisan-voice-saathi-2.vercel.app/, https://kisan.example.com"
            },
            clear=True,
        ):
            origins = get_allowed_origins()
            self.assertEqual(
                origins,
                [
                    "https://kisan-voice-saathi-2.vercel.app",
                    "https://kisan.example.com",
                ],
            )
            client = TestClient(create_app())

            preflight = client.options(
                "/api/advisory",
                headers={
                    "Origin": "https://kisan-voice-saathi-2.vercel.app",
                    "Access-Control-Request-Method": "POST",
                    "Access-Control-Request-Headers": "Content-Type",
                },
            )
            self.assertEqual(preflight.status_code, 200)
            self.assertEqual(
                preflight.headers.get("access-control-allow-origin"),
                "https://kisan-voice-saathi-2.vercel.app",
            )
            allowed_methods = preflight.headers.get("access-control-allow-methods", "")
            self.assertIn("POST", allowed_methods)
            self.assertNotIn("DELETE", allowed_methods)
            self.assertNotIn("PUT", allowed_methods)

    def test_unapproved_origin_is_rejected(self):
        with patch.dict(
            os.environ,
            {"ALLOWED_ORIGINS": "https://kisan-voice-saathi-2.vercel.app"},
            clear=True,
        ):
            client = TestClient(create_app())
            resp = client.get(
                "/health",
                headers={"Origin": "https://evil.example.com"},
            )
            self.assertEqual(resp.status_code, 200)
            self.assertIsNone(resp.headers.get("access-control-allow-origin"))

            bad_preflight = client.options(
                "/api/advisory",
                headers={
                    "Origin": "https://evil.example.com",
                    "Access-Control-Request-Method": "POST",
                },
            )
            self.assertEqual(bad_preflight.status_code, 400)
            self.assertIsNone(bad_preflight.headers.get("access-control-allow-origin"))

    def test_wildcard_origin_never_allowed_in_production_config(self):
        with patch.dict(os.environ, {"ALLOWED_ORIGINS": "*"}, clear=True):
            origins = get_allowed_origins()
            self.assertNotIn("*", origins)
            self.assertEqual(origins, DEFAULT_ALLOWED_ORIGINS)

        with patch.dict(
            os.environ,
            {"ALLOWED_ORIGINS": "*, https://kisan-voice-saathi-2.vercel.app"},
            clear=True,
        ):
            origins = get_allowed_origins()
            self.assertEqual(origins, ["https://kisan-voice-saathi-2.vercel.app"])
            self.assertNotIn("*", origins)


if __name__ == "__main__":
    unittest.main()
