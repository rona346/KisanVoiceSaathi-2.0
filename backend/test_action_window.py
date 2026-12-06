import copy
import json
import os
import unittest
import urllib.error
from unittest.mock import MagicMock, patch

from action_window import build_action_window, sanitize_weather_summary
from fastapi.testclient import TestClient
from main import create_app


def sample_weather() -> dict:
    return {
        "location": "Udaipur",
        "source": "open-meteo",
        "current": {
            "temp_c": 28.4,
            "humidity_pct": 54,
            "precipitation_mm": 0.0,
            "wind_kmh": 11.6,
        },
        "forecast": [
            {
                "date": "2026-12-06",
                "temp_min_c": 14.2,
                "temp_max_c": 29.1,
                "rain_prob_pct": 10,
                "rain_mm": 0.0,
                "wind_max_kmh": 14.0,
            },
            {
                "date": "2026-12-07",
                "temp_min_c": 15.0,
                "temp_max_c": 30.0,
                "rain_prob_pct": 10,
                "rain_mm": 0.0,
                "wind_max_kmh": 14.0,
            },
            {
                "date": "2026-12-08",
                "temp_min_c": 13.8,
                "temp_max_c": 27.5,
                "rain_prob_pct": 10,
                "rain_mm": 0.0,
                "wind_max_kmh": 14.0,
            },
        ],
    }


class ActionWindowTests(unittest.TestCase):
    def test_each_action_returns_its_safe_today_decision(self):
        weather = sample_weather()
        expected = {
            "irrigation": "proceed_with_check",
            "spraying": "proceed_with_check",
            "sowing": "proceed_with_check",
            "harvesting": "proceed_with_check",
            "fertilizer_application": "inspect_first",
        }
        for action, decision in expected.items():
            with self.subTest(action=action):
                result = build_action_window(action, "en", weather)
                self.assertEqual(result["decision"], decision)
                self.assertEqual(result["recommended_date"], "2026-12-06")
                self.assertIn(f"ACTION_{action.upper()}", result["rule_codes"])

    def test_irrigation_threshold_boundaries(self):
        weather = sample_weather()
        weather["forecast"][0]["rain_prob_pct"] = 30
        result = build_action_window("irrigation", "en", weather)
        self.assertEqual(result["decision"], "inspect_first")
        self.assertIn("MODERATE_RAIN_RISK", result["rule_codes"])

        weather["forecast"][0]["rain_prob_pct"] = 60
        result = build_action_window("irrigation", "en", weather)
        self.assertEqual(result["decision"], "wait")
        self.assertEqual(result["recommended_date"], "2026-12-07")

        weather = sample_weather()
        weather["forecast"][0]["rain_mm"] = 5.0
        result = build_action_window("irrigation", "en", weather)
        self.assertEqual(result["decision"], "wait")

    def test_spraying_threshold_boundaries_and_current_rain(self):
        weather = sample_weather()
        weather["forecast"][0]["rain_prob_pct"] = 40
        self.assertEqual(build_action_window("spraying", "en", weather)["decision"], "wait")

        weather = sample_weather()
        weather["forecast"][0]["rain_mm"] = 1.0
        self.assertEqual(build_action_window("spraying", "en", weather)["decision"], "wait")

        weather = sample_weather()
        weather["forecast"][0]["wind_max_kmh"] = 20.0
        self.assertEqual(build_action_window("spraying", "en", weather)["decision"], "wait")

        weather = sample_weather()
        weather["current"]["precipitation_mm"] = 0.1
        result = build_action_window("spraying", "en", weather)
        self.assertEqual(result["decision"], "wait")
        self.assertIn("CURRENT_PRECIPITATION", result["rule_codes"])

    def test_sowing_threshold_boundaries(self):
        weather = sample_weather()
        weather["forecast"][0]["rain_prob_pct"] = 60
        self.assertEqual(build_action_window("sowing", "en", weather)["decision"], "wait")

        weather = sample_weather()
        weather["forecast"][0]["rain_mm"] = 10.0
        self.assertEqual(build_action_window("sowing", "en", weather)["decision"], "wait")

        weather = sample_weather()
        weather["forecast"][0]["temp_min_c"] = 9.9
        result = build_action_window("sowing", "en", weather)
        self.assertEqual(result["decision"], "inspect_first")
        self.assertIn("TEMPERATURE_EXTREME", result["rule_codes"])

    def test_harvesting_threshold_boundaries(self):
        for field, value in (("rain_prob_pct", 30), ("rain_mm", 1.0), ("wind_max_kmh", 25.0)):
            with self.subTest(field=field):
                weather = sample_weather()
                weather["forecast"][0][field] = value
                self.assertEqual(build_action_window("harvesting", "en", weather)["decision"], "wait")

    def test_fertilizer_threshold_boundaries(self):
        for field, value in (("rain_prob_pct", 40), ("rain_mm", 1.0), ("wind_max_kmh", 20.0)):
            with self.subTest(field=field):
                weather = sample_weather()
                weather["forecast"][0][field] = value
                self.assertEqual(
                    build_action_window("fertilizer_application", "en", weather)["decision"],
                    "wait",
                )

    def test_returns_earliest_eligible_later_date(self):
        weather = sample_weather()
        weather["forecast"][0]["wind_max_kmh"] = 20.0
        weather["forecast"][1]["rain_mm"] = 1.0
        result = build_action_window("spraying", "en", weather)
        self.assertEqual(result["decision"], "wait")
        self.assertEqual(result["recommended_date"], "2026-12-08")
        self.assertIn("WAIT_FOR_EARLIEST_ELIGIBLE_DATE", result["rule_codes"])

    def test_no_eligible_date_returns_avoid(self):
        weather = sample_weather()
        for day in weather["forecast"]:
            day["rain_prob_pct"] = 40
        result = build_action_window("spraying", "en", weather)
        self.assertEqual(result["decision"], "avoid")
        self.assertIsNone(result["recommended_date"])
        self.assertIn("NO_ELIGIBLE_DATE", result["rule_codes"])

    def test_missing_or_malformed_weather_returns_unavailable_without_guessing(self):
        for weather in (None, {}, {"location": "Udaipur"}):
            with self.subTest(weather=weather):
                result = build_action_window("irrigation", "en", weather)
                self.assertEqual(result["decision"], "weather_unavailable")
                self.assertIsNone(result["recommended_date"])
                self.assertEqual(result["rule_codes"], ["WEATHER_UNAVAILABLE"])

        weather = sample_weather()
        weather["forecast"][0]["rain_prob_pct"] = 101
        self.assertEqual(
            build_action_window("irrigation", "en", weather)["decision"],
            "weather_unavailable",
        )

    def test_weather_summary_is_sanitized_and_limited_to_three_days(self):
        weather = sample_weather()
        weather["location"] = " Udaipur\nDistrict "
        weather["forecast"].append(copy.deepcopy(weather["forecast"][0]))
        summary = sanitize_weather_summary(weather)
        self.assertEqual(summary["location"], "Udaipur District")
        self.assertEqual(len(summary["forecast"]), 3)
        self.assertEqual(summary["source"], "open-meteo")

    def test_deterministic_wording_is_bilingual_and_chemical_safe(self):
        english = build_action_window("spraying", "en", sample_weather())
        hindi = build_action_window("spraying", "hi", sample_weather())
        self.assertIn("spraying", english["deterministic_guidance"]["title"].lower())
        self.assertRegex(hindi["deterministic_guidance"]["title"], r"[\u0900-\u097F]")

        combined = " ".join(
            [
                english["deterministic_guidance"]["title"],
                english["deterministic_guidance"]["summary"],
                *english["deterministic_guidance"]["steps"],
            ]
        ).lower()
        for forbidden in ("ml", "gram", "g/l", "mix", "brand"):
            self.assertNotIn(forbidden, combined)

    def test_invalid_action_or_language_is_rejected(self):
        with self.assertRaises(ValueError):
            build_action_window("unknown", "en", sample_weather())
        with self.assertRaises(ValueError):
            build_action_window("irrigation", "mr", sample_weather())


class ActionWindowAPITests(unittest.TestCase):
    def setUp(self):
        self.client = TestClient(create_app(use_redis=False))

    def test_valid_request_returns_deterministic_window_and_weather_summary(self):
        with patch.dict(os.environ, {}, clear=True):
            with patch("main.get_weather_for_district", return_value=sample_weather()) as mock_weather:
                response = self.client.post(
                    "/api/action-window",
                    json={
                        "action": "spraying",
                        "language": "en",
                        "farmer_context": {"district": "Udaipur", "crops": ["Tomato"]},
                    },
                )

        self.assertEqual(response.status_code, 200)
        body = response.json()
        self.assertEqual(body["action"], "spraying")
        self.assertEqual(body["decision"], "proceed_with_check")
        self.assertEqual(body["recommended_date"], "2026-12-06")
        self.assertEqual(body["weather_summary"]["location"], "Udaipur")
        self.assertIn("CHECK_LABEL_AND_KVK", body["rule_codes"])
        self.assertEqual(body["explanation_provider"], "deterministic")
        self.assertIsNone(body["explanation"])
        mock_weather.assert_called_once_with("Udaipur")

    def test_invalid_action_language_and_context_are_rejected(self):
        invalid_action = self.client.post(
            "/api/action-window", json={"action": "pruning", "language": "en"}
        )
        self.assertEqual(invalid_action.status_code, 422)

        invalid_language = self.client.post(
            "/api/action-window", json={"action": "irrigation", "language": "mr"}
        )
        self.assertEqual(invalid_language.status_code, 422)

        invalid_context = self.client.post(
            "/api/action-window",
            json={
                "action": "irrigation",
                "language": "en",
                "farmer_context": {"district": "x" * 61},
            },
        )
        self.assertEqual(invalid_context.status_code, 422)

    def test_weather_failure_and_missing_district_return_unavailable_without_guessing(self):
        with patch("main.get_weather_for_district", side_effect=RuntimeError("weather unavailable")):
            failed_weather = self.client.post(
                "/api/action-window",
                json={
                    "action": "harvesting",
                    "language": "en",
                    "farmer_context": {"district": "Udaipur"},
                },
            )

        self.assertEqual(failed_weather.status_code, 200)
        self.assertEqual(failed_weather.json()["decision"], "weather_unavailable")
        self.assertIsNone(failed_weather.json()["recommended_date"])
        self.assertIsNone(failed_weather.json()["weather_summary"])

        no_district = self.client.post(
            "/api/action-window", json={"action": "harvesting", "language": "en"}
        )
        self.assertEqual(no_district.status_code, 200)
        self.assertEqual(no_district.json()["decision"], "weather_unavailable")

    def test_existing_advisory_route_remains_unchanged(self):
        advisory_payload = {
            "question": "When should I irrigate wheat?",
            "language": "en",
            "category": "irrigation",
            "title": "Irrigation Advisory",
            "summary": "Check soil moisture.",
            "steps": ["Inspect topsoil."],
            "is_demo_data": True,
            "disclaimer": "Demo",
        }
        with patch("main.get_advisory", return_value=advisory_payload) as mock_advisory:
            response = self.client.post(
                "/api/advisory",
                json={"question": "When should I irrigate wheat?", "language": "en"},
            )

        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.json(), advisory_payload)
        mock_advisory.assert_called_once()

    def test_gemini_explanation_is_added_without_mutating_deterministic_fields(self):
        model_payload = {
            "explanation": "Rain and wind are below the conservative screening thresholds.",
            "decision": "avoid",
            "recommended_date": "2099-01-01",
            "rule_codes": ["MODEL_OVERRIDE"],
        }
        mock_response = MagicMock()
        mock_response.text = json.dumps(model_payload)
        mock_client = MagicMock()
        mock_client.models.generate_content.return_value = mock_response

        with patch.dict(os.environ, {"GEMINI_API_KEY": "test-gemini-key"}, clear=True):
            with patch("main.get_weather_for_district", return_value=sample_weather()):
                with patch("advisory.genai.Client", return_value=mock_client):
                    response = self.client.post(
                        "/api/action-window",
                        json={
                            "action": "spraying",
                            "language": "en",
                            "farmer_context": {"district": "Udaipur"},
                        },
                    )

        self.assertEqual(response.status_code, 200)
        body = response.json()
        self.assertEqual(body["explanation_provider"], "gemini")
        self.assertEqual(body["explanation"], model_payload["explanation"])
        self.assertEqual(body["decision"], "proceed_with_check")
        self.assertEqual(body["recommended_date"], "2026-12-06")
        self.assertIn("CHECK_LABEL_AND_KVK", body["rule_codes"])
        _, kwargs = mock_client.models.generate_content.call_args
        sent_payload = json.loads(kwargs["contents"])
        self.assertEqual(set(sent_payload), {"action", "deterministic_decision", "rule_codes", "weather_summary", "farmer_context"})
        self.assertNotIn("recommended_date", sent_payload)
        self.assertIn("never provide pesticide", kwargs["config"].system_instruction)

    def test_unsafe_gemini_explanation_uses_safe_openrouter_fallback(self):
        mock_gemini = MagicMock()
        unsafe_gemini_response = MagicMock()
        unsafe_gemini_response.text = json.dumps(
            {"explanation": "Apply 2 ml pesticide per litre before spraying."}
        )
        mock_gemini.models.generate_content.return_value = unsafe_gemini_response
        openrouter_response = MagicMock()
        openrouter_response.read.return_value = json.dumps(
            {"choices": [{"message": {"content": json.dumps({"explanation": "Wait for the safer forecast date."})}}]}
        ).encode("utf-8")
        openrouter_response.__enter__.return_value = openrouter_response

        with patch.dict(
            os.environ,
            {"GEMINI_API_KEY": "test-gemini-key", "OPENROUTER_API_KEY": "test-openrouter-key"},
            clear=True,
        ):
            with patch("main.get_weather_for_district", return_value=sample_weather()):
                with patch("advisory.genai.Client", return_value=mock_gemini):
                    with patch("advisory.urllib.request.urlopen", return_value=openrouter_response):
                        response = self.client.post(
                            "/api/action-window",
                            json={
                                "action": "harvesting",
                                "language": "en",
                                "farmer_context": {"district": "Udaipur"},
                            },
                        )

        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.json()["explanation_provider"], "openrouter")
        self.assertEqual(response.json()["explanation"], "Wait for the safer forecast date.")

    def test_unsafe_openrouter_explanation_falls_back_to_deterministic_guidance(self):
        mock_gemini = MagicMock()
        mock_gemini.models.generate_content.side_effect = RuntimeError("gemini unavailable")
        unsafe_openrouter_response = MagicMock()
        unsafe_openrouter_response.read.return_value = json.dumps(
            {"choices": [{"message": {"content": json.dumps({"explanation": "Mix pesticide with fungicide."})}}]}
        ).encode("utf-8")
        unsafe_openrouter_response.__enter__.return_value = unsafe_openrouter_response

        with patch.dict(
            os.environ,
            {"GEMINI_API_KEY": "test-gemini-key", "OPENROUTER_API_KEY": "test-openrouter-key"},
            clear=True,
        ):
            with patch("main.get_weather_for_district", return_value=sample_weather()):
                with patch("advisory.genai.Client", return_value=mock_gemini):
                    with patch("advisory.urllib.request.urlopen", return_value=unsafe_openrouter_response):
                        response = self.client.post(
                            "/api/action-window",
                            json={
                                "action": "spraying",
                                "language": "en",
                                "farmer_context": {"district": "Udaipur"},
                            },
                        )

        self.assertEqual(response.status_code, 200)
        body = response.json()
        self.assertEqual(body["explanation_provider"], "deterministic")
        self.assertIsNone(body["explanation"])
        self.assertEqual(body["decision"], "proceed_with_check")
        self.assertEqual(body["recommended_date"], "2026-12-06")

    def test_provider_failures_preserve_deterministic_guidance(self):
        mock_gemini = MagicMock()
        mock_gemini.models.generate_content.side_effect = RuntimeError("gemini unavailable")
        with patch.dict(
            os.environ,
            {"GEMINI_API_KEY": "test-gemini-key", "OPENROUTER_API_KEY": "test-openrouter-key"},
            clear=True,
        ):
            with patch("main.get_weather_for_district", return_value=sample_weather()):
                with patch("advisory.genai.Client", return_value=mock_gemini):
                    with patch(
                        "advisory.urllib.request.urlopen",
                        side_effect=urllib.error.URLError("openrouter unavailable"),
                    ):
                        response = self.client.post(
                            "/api/action-window",
                            json={
                                "action": "fertilizer_application",
                                "language": "en",
                                "farmer_context": {"district": "Udaipur"},
                            },
                        )

        self.assertEqual(response.status_code, 200)
        body = response.json()
        self.assertEqual(body["explanation_provider"], "deterministic")
        self.assertIsNone(body["explanation"])
        self.assertEqual(body["decision"], "inspect_first")
        self.assertEqual(body["recommended_date"], "2026-12-06")
        self.assertIn("CHECK_SOIL_TEST_AND_LABEL", body["rule_codes"])


if __name__ == "__main__":
    unittest.main()
