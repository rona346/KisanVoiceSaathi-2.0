import json
import logging
import re
import time
import urllib.error
import urllib.parse
import urllib.request
from datetime import datetime, timezone

logger = logging.getLogger("kisan_voice_saathi.weather")

OPEN_METEO_GEOCODING_URL = "https://geocoding-api.open-meteo.com/v1/search"
OPEN_METEO_FORECAST_URL = "https://api.open-meteo.com/v1/forecast"
WEATHER_TIMEOUT_SECONDS = 3.5
WEATHER_CACHE_TTL_SECONDS = 900.0  # 15 minutes
MAX_CACHE_ENTRIES = 256
FORECAST_DAYS = 3

# Deterministic centroid coordinates for Rajasthan districts (English & Devanagari).
RAJASTHAN_DISTRICTS: dict[str, tuple[str, float, float]] = {
    "udaipur": ("Udaipur", 24.5854, 73.7125),
    "उदयपुर": ("Udaipur", 24.5854, 73.7125),
    "jaipur": ("Jaipur", 26.9124, 75.7873),
    "जयपुर": ("Jaipur", 26.9124, 75.7873),
    "jodhpur": ("Jodhpur", 26.2389, 73.0243),
    "जोधपुर": ("Jodhpur", 26.2389, 73.0243),
    "kota": ("Kota", 25.2138, 75.8648),
    "कोटा": ("Kota", 25.2138, 75.8648),
    "bikaner": ("Bikaner", 28.0229, 73.3119),
    "बीकानेर": ("Bikaner", 28.0229, 73.3119),
    "ajmer": ("Ajmer", 26.4499, 74.6399),
    "अजमेर": ("Ajmer", 26.4499, 74.6399),
    "alwar": ("Alwar", 27.5530, 76.6346),
    "अलवर": ("Alwar", 27.5530, 76.6346),
    "bhilwara": ("Bhilwara", 25.3407, 74.6313),
    "भीलवाड़ा": ("Bhilwara", 25.3407, 74.6313),
    "भीलवाडा": ("Bhilwara", 25.3407, 74.6313),
    "sikar": ("Sikar", 27.6094, 75.1398),
    "सीकर": ("Sikar", 27.6094, 75.1398),
    "bharatpur": ("Bharatpur", 27.2152, 77.5030),
    "भरतपुर": ("Bharatpur", 27.2152, 77.5030),
    "pali": ("Pali", 25.7711, 73.3234),
    "पाली": ("Pali", 25.7711, 73.3234),
    "chittorgarh": ("Chittorgarh", 24.8887, 74.6269),
    "चित्तौड़गढ़": ("Chittorgarh", 24.8887, 74.6269),
    "nagaur": ("Nagaur", 27.1983, 73.7493),
    "नागौर": ("Nagaur", 27.1983, 73.7493),
    "barmer": ("Barmer", 25.7521, 71.3967),
    "बाड़मेर": ("Barmer", 25.7521, 71.3967),
    "jaisalmer": ("Jaisalmer", 26.9157, 70.9083),
    "जैसलमेर": ("Jaisalmer", 26.9157, 70.9083),
    "banswara": ("Banswara", 23.5461, 74.4350),
    "बांसवाड़ा": ("Banswara", 23.5461, 74.4350),
    "dungarpur": ("Dungarpur", 23.8417, 73.7147),
    "डूंगरपुर": ("Dungarpur", 23.8417, 73.7147),
    "rajsamand": ("Rajsamand", 25.0700, 73.8800),
    "राजसमंद": ("Rajsamand", 25.0700, 73.8800),
    "pratapgarh": ("Pratapgarh", 24.0322, 74.7798),
    "प्रतापगढ़": ("Pratapgarh", 24.0322, 74.7798),
    "tonk": ("Tonk", 26.1620, 75.7895),
    "टोंक": ("Tonk", 26.1620, 75.7895),
    "bundi": ("Bundi", 25.4305, 75.6499),
    "बूंदी": ("Bundi", 25.4305, 75.6499),
    "jhalawar": ("Jhalawar", 24.5965, 76.1610),
    "झालावाड़": ("Jhalawar", 24.5965, 76.1610),
    "sirohi": ("Sirohi", 24.8826, 72.8589),
    "सिरोही": ("Sirohi", 24.8826, 72.8589),
    "sawai madhopur": ("Sawai Madhopur", 26.0226, 76.3446),
    "सवाई माधोपुर": ("Sawai Madhopur", 26.0226, 76.3446),
    "churu": ("Churu", 28.2920, 74.9647),
    "चूरू": ("Churu", 28.2920, 74.9647),
    "jhunjhunu": ("Jhunjhunu", 28.1289, 75.3995),
    "झुंझुनू": ("Jhunjhunu", 28.1289, 75.3995),
    "hanumangarh": ("Hanumangarh", 29.5815, 74.3294),
    "हनुमानगढ़": ("Hanumangarh", 29.5815, 74.3294),
    "sri ganganagar": ("Sri Ganganagar", 29.9038, 73.8772),
    "ganganagar": ("Sri Ganganagar", 29.9038, 73.8772),
    "श्री गंगानगर": ("Sri Ganganagar", 29.9038, 73.8772),
    "dausa": ("Dausa", 26.8919, 76.3374),
    "दौसा": ("Dausa", 26.8919, 76.3374),
    "karauli": ("Karauli", 26.4987, 77.0273),
    "करौली": ("Karauli", 26.4987, 77.0273),
    "dholpur": ("Dholpur", 26.7025, 77.8934),
    "धौलपुर": ("Dholpur", 26.7025, 77.8934),
    "baran": ("Baran", 25.1011, 76.5132),
    "बारां": ("Baran", 25.1011, 76.5132),
    "jalore": ("Jalore", 25.3444, 72.6209),
    "जालोर": ("Jalore", 25.3444, 72.6209),
}

# In-memory TTL cache: normalized_key -> (expires_at_monotonic, weather_payload)
_WEATHER_CACHE: dict[str, tuple[float, dict]] = {}


def clear_weather_cache() -> None:
    """Clear the in-memory weather TTL cache."""
    _WEATHER_CACHE.clear()


def normalize_district_name(district: object) -> str:
    """Normalize district input by stripping state/district suffixes and extra whitespace."""
    if not isinstance(district, str):
        return ""
    cleaned = re.sub(r"[\r\n\t\x00-\x1f\x7f]+", " ", district).strip().lower()
    if not cleaned:
        return ""
    # Take primary segment if user entered e.g. "Udaipur, Rajasthan"
    cleaned = cleaned.split(",")[0].strip()
    cleaned = re.sub(r"\b(district|dist\.?|zilla)\b", "", cleaned).strip()
    cleaned = re.sub(r"(ज़िला|जिला)", "", cleaned).strip()
    cleaned = re.sub(r"\s+", " ", cleaned).strip()
    return cleaned


def _fetch_json(url: str, params: dict[str, object]) -> dict:
    """Perform a bounded-timeout GET request and parse JSON response."""
    query = urllib.parse.urlencode(params)
    full_url = f"{url}?{query}"
    request = urllib.request.Request(
        full_url,
        headers={"Accept": "application/json", "User-Agent": "KisanVoiceSaathi/2.0"},
        method="GET",
    )
    with urllib.request.urlopen(request, timeout=WEATHER_TIMEOUT_SECONDS) as resp:
        raw = resp.read().decode("utf-8")
    parsed = json.loads(raw)
    if not isinstance(parsed, dict):
        raise ValueError("Weather API response must be a JSON object.")
    return parsed


def _resolve_location(district: str) -> tuple[str, float, float, str] | None:
    """Resolve district to (canonical_name, lat, lon, source) or None."""
    normalized = normalize_district_name(district)
    if not normalized:
        return None

    if normalized in RAJASTHAN_DISTRICTS:
        canonical, lat, lon = RAJASTHAN_DISTRICTS[normalized]
        return canonical, lat, lon, "rajasthan_lookup"

    started_at = time.monotonic()
    try:
        geo_data = _fetch_json(
            OPEN_METEO_GEOCODING_URL,
            {
                "name": normalized,
                "count": 1,
                "language": "en",
                "format": "json",
                "countryCode": "IN",
            },
        )
        results = geo_data.get("results")
        if not isinstance(results, list) or not results:
            logger.info(
                "weather_geocode_miss source=open_meteo_geocoding latency_ms=%s",
                round((time.monotonic() - started_at) * 1000, 1),
            )
            return None
        first = results[0]
        if not isinstance(first, dict):
            return None
        lat = first.get("latitude")
        lon = first.get("longitude")
        name = first.get("name")
        if (
            not isinstance(lat, (int, float))
            or not isinstance(lon, (int, float))
            or not isinstance(name, str)
            or not name.strip()
        ):
            return None
        return name.strip(), float(lat), float(lon), "open_meteo_geocoding"
    except (
        urllib.error.URLError,
        urllib.error.HTTPError,
        TimeoutError,
        ValueError,
        TypeError,
        json.JSONDecodeError,
    ) as exc:
        logger.warning(
            "weather_geocode_failed source=open_meteo_geocoding latency_ms=%s error_type=%s",
            round((time.monotonic() - started_at) * 1000, 1),
            type(exc).__name__,
        )
        return None


def _parse_forecast_payload(location_name: str, payload: dict) -> dict | None:
    """Validate and normalize Open-Meteo forecast JSON into compact weather context."""
    current_raw = payload.get("current")
    daily_raw = payload.get("daily")
    if not isinstance(current_raw, dict) or not isinstance(daily_raw, dict):
        return None

    temp_c = current_raw.get("temperature_2m")
    humidity_pct = current_raw.get("relative_humidity_2m")
    precipitation_mm = current_raw.get("precipitation")
    wind_kmh = current_raw.get("wind_speed_10m")

    if not all(
        isinstance(v, (int, float))
        for v in (temp_c, humidity_pct, precipitation_mm, wind_kmh)
    ):
        return None

    dates = daily_raw.get("time")
    t_mins = daily_raw.get("temperature_2m_min")
    t_maxs = daily_raw.get("temperature_2m_max")
    rain_sums = daily_raw.get("precipitation_sum")
    rain_probs = daily_raw.get("precipitation_probability_max")
    wind_maxs = daily_raw.get("wind_speed_10m_max")

    if not all(
        isinstance(arr, list)
        for arr in (dates, t_mins, t_maxs, rain_sums, rain_probs, wind_maxs)
    ):
        return None

    day_count = min(
        FORECAST_DAYS,
        len(dates),
        len(t_mins),
        len(t_maxs),
        len(rain_sums),
        len(rain_probs),
        len(wind_maxs),
    )
    if day_count == 0:
        return None

    forecast: list[dict] = []
    for idx in range(day_count):
        date_val = dates[idx]
        t_min = t_mins[idx]
        t_max = t_maxs[idx]
        rain_mm = rain_sums[idx]
        rain_prob = rain_probs[idx]
        w_max = wind_maxs[idx]
        if not isinstance(date_val, str) or not all(
            isinstance(v, (int, float))
            for v in (t_min, t_max, rain_mm, rain_prob, w_max)
        ):
            return None
        forecast.append(
            {
                "date": date_val,
                "temp_min_c": round(float(t_min), 1),
                "temp_max_c": round(float(t_max), 1),
                "rain_prob_pct": int(round(float(rain_prob))),
                "rain_mm": round(float(rain_mm), 1),
                "wind_max_kmh": round(float(w_max), 1),
            }
        )

    return {
        "location": location_name,
        "source": "open-meteo",
        "fetched_at": datetime.now(timezone.utc).isoformat(),
        "current": {
            "temp_c": round(float(temp_c), 1),
            "humidity_pct": int(round(float(humidity_pct))),
            "precipitation_mm": round(float(precipitation_mm), 1),
            "wind_kmh": round(float(wind_kmh), 1),
        },
        "forecast": forecast,
    }


def _canonical_cache_key(normalized_district: str) -> str:
    """Resolve Rajasthan district aliases to a shared canonical cache key."""
    if normalized_district in RAJASTHAN_DISTRICTS:
        return RAJASTHAN_DISTRICTS[normalized_district][0].lower()
    return normalized_district


def _store_in_cache(cache_key: str, payload: dict) -> None:
    """Store weather payload in TTL cache while enforcing MAX_CACHE_ENTRIES."""
    now = time.monotonic()
    expired_keys = [k for k, (exp, _) in _WEATHER_CACHE.items() if now >= exp]
    for k in expired_keys:
        _WEATHER_CACHE.pop(k, None)

    _WEATHER_CACHE.pop(cache_key, None)
    while len(_WEATHER_CACHE) >= MAX_CACHE_ENTRIES:
        oldest_key = next(iter(_WEATHER_CACHE))
        _WEATHER_CACHE.pop(oldest_key, None)

    _WEATHER_CACHE[cache_key] = (now + WEATHER_CACHE_TTL_SECONDS, payload)


def get_weather_for_district(district: object) -> dict | None:
    """Fetch current weather and 3-day forecast for a district, using TTL cache."""
    normalized = normalize_district_name(district)
    if not normalized:
        return None
    cache_key = _canonical_cache_key(normalized)

    now = time.monotonic()
    cached = _WEATHER_CACHE.get(cache_key)
    if cached is not None:
        expires_at, cached_payload = cached
        if now < expires_at:
            logger.info("weather_cache_hit source=cache")
            return cached_payload
        _WEATHER_CACHE.pop(cache_key, None)

    resolved = _resolve_location(normalized)
    if resolved is None:
        return None
    canonical_name, lat, lon, resolution_source = resolved

    started_at = time.monotonic()
    try:
        raw_forecast = _fetch_json(
            OPEN_METEO_FORECAST_URL,
            {
                "latitude": lat,
                "longitude": lon,
                "current": "temperature_2m,relative_humidity_2m,precipitation,wind_speed_10m",
                "daily": "temperature_2m_min,temperature_2m_max,precipitation_sum,precipitation_probability_max,wind_speed_10m_max",
                "forecast_days": FORECAST_DAYS,
                "timezone": "Asia/Kolkata",
            },
        )
        parsed = _parse_forecast_payload(canonical_name, raw_forecast)
        latency_ms = round((time.monotonic() - started_at) * 1000, 1)
        if parsed is None:
            logger.warning(
                "weather_parse_failed source=open_meteo resolution=%s latency_ms=%s",
                resolution_source,
                latency_ms,
            )
            return None

        _store_in_cache(cache_key, parsed)
        logger.info(
            "weather_fetch_success source=open_meteo resolution=%s latency_ms=%s",
            resolution_source,
            latency_ms,
        )
        return parsed
    except (
        urllib.error.URLError,
        urllib.error.HTTPError,
        TimeoutError,
        ValueError,
        TypeError,
        json.JSONDecodeError,
    ) as exc:
        logger.warning(
            "weather_fetch_failed source=open_meteo resolution=%s latency_ms=%s error_type=%s",
            resolution_source,
            round((time.monotonic() - started_at) * 1000, 1),
            type(exc).__name__,
        )
        return None
