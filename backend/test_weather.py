import io
import json
import unittest
import urllib.error
from unittest.mock import MagicMock, patch

from weather import (
    MAX_CACHE_ENTRIES,
    WEATHER_CACHE_TTL_SECONDS,
    WEATHER_TIMEOUT_SECONDS,
    _WEATHER_CACHE,
    clear_weather_cache,
    get_weather_for_district,
    normalize_district_name,
)


def _sample_forecast_payload() -> dict:
    return {
        "current": {
            "temperature_2m": 28.4,
            "relative_humidity_2m": 54,
            "precipitation": 0.2,
            "wind_speed_10m": 11.6,
        },
        "daily": {
            "time": ["2026-12-01", "2026-12-02", "2026-12-03"],
            "temperature_2m_min": [14.2, 15.0, 13.8],
            "temperature_2m_max": [29.1, 30.0, 27.5],
            "precipitation_sum": [0.0, 4.6, 1.2],
            "precipitation_probability_max": [10, 75, 35],
            "wind_speed_10m_max": [14.0, 19.5, 16.2],
        },
    }


def _mock_http_json(payload: dict) -> MagicMock:
    resp = MagicMock()
    resp.read.return_value = json.dumps(payload).encode("utf-8")
    resp.__enter__.return_value = resp
    return resp


class WeatherServiceTests(unittest.TestCase):
    def setUp(self):
        clear_weather_cache()

    def test_district_normalization(self):
        self.assertEqual(normalize_district_name("  Udaipur, Rajasthan "), "udaipur")
        self.assertEqual(normalize_district_name("Udaipur District"), "udaipur")
        self.assertEqual(normalize_district_name("उदयपुर ज़िला"), "उदयपुर")
        self.assertEqual(normalize_district_name("   "), "")
        self.assertEqual(normalize_district_name(None), "")

    def test_udaipur_english_and_devanagari_use_rajasthan_lookup_and_parse(self):
        mock_resp = _mock_http_json(_sample_forecast_payload())
        with patch("weather.urllib.request.urlopen", return_value=mock_resp) as mock_open:
            result = get_weather_for_district("उदयपुर")

        self.assertIsNotNone(result)
        self.assertEqual(result["location"], "Udaipur")
        self.assertEqual(result["source"], "open-meteo")
        self.assertEqual(result["current"]["temp_c"], 28.4)
        self.assertEqual(result["current"]["humidity_pct"], 54)
        self.assertEqual(result["current"]["precipitation_mm"], 0.2)
        self.assertEqual(result["current"]["wind_kmh"], 11.6)
        self.assertEqual(len(result["forecast"]), 3)
        self.assertEqual(result["forecast"][1]["rain_prob_pct"], 75)
        self.assertEqual(result["forecast"][1]["rain_mm"], 4.6)

        mock_open.assert_called_once()
        req_arg, req_kwargs = mock_open.call_args
        self.assertIn("api.open-meteo.com/v1/forecast", req_arg[0].full_url)
        self.assertEqual(req_kwargs["timeout"], WEATHER_TIMEOUT_SECONDS)

    def test_non_rajasthan_district_uses_geocoding_fallback(self):
        geo_payload = {
            "results": [{"name": "Indore", "latitude": 22.7196, "longitude": 75.8577}]
        }
        with patch(
            "weather.urllib.request.urlopen",
            side_effect=[
                _mock_http_json(geo_payload),
                _mock_http_json(_sample_forecast_payload()),
            ],
        ) as mock_open:
            result = get_weather_for_district("Indore")

        self.assertIsNotNone(result)
        self.assertEqual(result["location"], "Indore")
        self.assertEqual(mock_open.call_count, 2)
        first_url = mock_open.call_args_list[0][0][0].full_url
        second_url = mock_open.call_args_list[1][0][0].full_url
        self.assertIn("geocoding-api.open-meteo.com", first_url)
        self.assertIn("api.open-meteo.com/v1/forecast", second_url)

    def test_ttl_cache_hit_and_expiry(self):
        mock_resp_1 = _mock_http_json(_sample_forecast_payload())
        updated_payload = _sample_forecast_payload()
        updated_payload["current"]["temperature_2m"] = 31.0
        mock_resp_2 = _mock_http_json(updated_payload)

        fake_now = [100.0]
        with patch(
            "weather.urllib.request.urlopen",
            side_effect=[mock_resp_1, mock_resp_2],
        ) as mock_open:
            with patch("weather.time.monotonic", side_effect=lambda: fake_now[0]):
                first = get_weather_for_district("Jaipur")
                fake_now[0] = 200.0
                second = get_weather_for_district("Jaipur")
                fake_now[0] = 1005.0
                third = get_weather_for_district("Jaipur")

        self.assertEqual(mock_open.call_count, 2)
        self.assertEqual(first["current"]["temp_c"], 28.4)
        self.assertEqual(second["current"]["temp_c"], 28.4)
        self.assertEqual(third["current"]["temp_c"], 31.0)
        self.assertEqual(WEATHER_CACHE_TTL_SECONDS, 900.0)

    def test_failure_handling_returns_none_gracefully(self):
        self.assertIsNone(get_weather_for_district(""))
        self.assertIsNone(get_weather_for_district(None))

        with patch(
            "weather.urllib.request.urlopen",
            side_effect=TimeoutError("timed out"),
        ):
            self.assertIsNone(get_weather_for_district("Udaipur"))

        with patch(
            "weather.urllib.request.urlopen",
            side_effect=urllib.error.URLError("network down"),
        ):
            self.assertIsNone(get_weather_for_district("UnknownCity"))

        bad_resp = MagicMock()
        bad_resp.read.return_value = b"not-json"
        bad_resp.__enter__.return_value = bad_resp
        with patch("weather.urllib.request.urlopen", return_value=bad_resp):
            self.assertIsNone(get_weather_for_district("Udaipur"))

        incomplete = _mock_http_json({"current": {"temperature_2m": 25.0}})
        with patch("weather.urllib.request.urlopen", return_value=incomplete):
            self.assertIsNone(get_weather_for_district("Udaipur"))

    def test_logs_never_expose_district_or_coordinates(self):
        mock_resp = _mock_http_json(_sample_forecast_payload())
        with patch("weather.urllib.request.urlopen", return_value=mock_resp):
            with self.assertLogs("kisan_voice_saathi.weather", level="INFO") as captured:
                get_weather_for_district("Udaipur")

        joined = "\n".join(captured.output)
        self.assertNotIn("Udaipur", joined)
        self.assertNotIn("udaipur", joined)
        self.assertNotIn("24.5854", joined)
        self.assertNotIn("73.7125", joined)

    def test_english_and_devanagari_aliases_share_cache_key(self):
        mock_resp = _mock_http_json(_sample_forecast_payload())
        with patch("weather.urllib.request.urlopen", return_value=mock_resp) as mock_open:
            res_en = get_weather_for_district("Udaipur")
            res_hi = get_weather_for_district("उदयपुर")

        self.assertEqual(mock_open.call_count, 1)
        self.assertEqual(res_en["location"], "Udaipur")
        self.assertEqual(res_hi["location"], "Udaipur")

    def test_cache_evicts_oldest_entries_when_max_exceeded(self):
        self.assertEqual(MAX_CACHE_ENTRIES, 256)
        geo_and_forecast = []
        for idx in range(MAX_CACHE_ENTRIES + 2):
            city = f"City{idx}"
            geo_and_forecast.append(
                _mock_http_json(
                    {"results": [{"name": city, "latitude": 25.0, "longitude": 75.0}]}
                )
            )
            geo_and_forecast.append(_mock_http_json(_sample_forecast_payload()))

        with patch("weather.urllib.request.urlopen", side_effect=geo_and_forecast):
            for idx in range(MAX_CACHE_ENTRIES + 2):
                res = get_weather_for_district(f"City{idx}")
                self.assertIsNotNone(res)

        self.assertEqual(len(_WEATHER_CACHE), MAX_CACHE_ENTRIES)
        self.assertNotIn("city0", _WEATHER_CACHE)
        self.assertNotIn("city1", _WEATHER_CACHE)
        self.assertIn(f"city{MAX_CACHE_ENTRIES + 1}", _WEATHER_CACHE)


if __name__ == "__main__":
    unittest.main()
