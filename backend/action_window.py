"""Pure, deterministic weather-safe action-window decisions.

This module deliberately has no provider, network, framework, or persistence
dependencies.  It consumes the normalized weather payload returned by
``weather.get_weather_for_district`` and returns conservative, bilingual
guidance for a small set of farm actions.
"""

from __future__ import annotations

from datetime import date
import math
import re
from typing import Literal


Action = Literal[
    "irrigation", "spraying", "sowing", "harvesting", "fertilizer_application"
]
Decision = Literal[
    "proceed_with_check",
    "wait",
    "avoid",
    "inspect_first",
    "weather_unavailable",
]
Language = Literal["hi", "en"]

SUPPORTED_ACTIONS = frozenset(
    {
        "irrigation",
        "spraying",
        "sowing",
        "harvesting",
        "fertilizer_application",
    }
)
SUPPORTED_LANGUAGES = frozenset({"hi", "en"})

# Conservative v1 thresholds. These are weather-screening rules, not crop- or
# product-specific agronomic prescriptions.
IRRIGATION_WAIT_RAIN_PROB_PCT = 60
IRRIGATION_WAIT_RAIN_MM = 5.0
IRRIGATION_INSPECT_RAIN_PROB_PCT = 30

SPRAYING_RAIN_PROB_PCT = 40
SPRAYING_RAIN_MM = 1.0
SPRAYING_WIND_KMH = 20.0

SOWING_WAIT_RAIN_PROB_PCT = 60
SOWING_WAIT_RAIN_MM = 10.0
SOWING_MIN_TEMP_C = 10.0
SOWING_MAX_TEMP_C = 40.0

HARVESTING_RAIN_PROB_PCT = 30
HARVESTING_RAIN_MM = 1.0
HARVESTING_WIND_KMH = 25.0

FERTILIZER_RAIN_PROB_PCT = 40
FERTILIZER_RAIN_MM = 1.0
FERTILIZER_WIND_KMH = 20.0


_COPY = {
    "en": {
        "weather_unavailable": {
            "title": "Weather decision unavailable",
            "summary": "Live weather data is unavailable or incomplete, so no action window is being guessed.",
            "steps": [
                "Check a reliable local forecast before acting.",
                "Use local field conditions and KVK guidance for the final decision.",
            ],
        },
        "irrigation": {
            "proceed_with_check": ("Irrigation may be considered", "Weather risk is low; check soil moisture before irrigating."),
            "inspect_first": ("Inspect soil before irrigating", "Some rain is possible; inspect soil moisture before deciding."),
            "wait": ("Wait for a safer irrigation date", "Near-term rain risk is high; wait for the recommended weather window and check soil moisture."),
            "avoid": ("Avoid irrigation for now", "No suitable weather date appears in the available three-day forecast. Recheck conditions later."),
        },
        "spraying": {
            "proceed_with_check": ("Weather window may be suitable for spraying", "Rain and wind risk are currently below conservative screening thresholds."),
            "wait": ("Wait for a safer spraying date", "Rain, current precipitation, or wind makes the nearest date unsuitable."),
            "avoid": ("Avoid spraying in this forecast window", "No suitable date appears in the available three-day forecast."),
        },
        "sowing": {
            "proceed_with_check": ("Weather window may be suitable for sowing", "Weather risk is low; confirm field and seedbed conditions before sowing."),
            "inspect_first": ("Inspect field conditions before sowing", "Temperature needs an on-field check before sowing."),
            "wait": ("Wait for a safer sowing date", "Heavy forecast rain makes the nearest date unsuitable."),
            "avoid": ("Avoid sowing in this forecast window", "No suitable date appears in the available three-day forecast."),
        },
        "harvesting": {
            "proceed_with_check": ("Weather window may be suitable for harvesting", "Rain and wind risk are currently below conservative screening thresholds."),
            "wait": ("Wait for a safer harvest date", "Rain or strong wind makes the nearest date unsuitable."),
            "avoid": ("Avoid harvesting in this forecast window", "No suitable date appears in the available three-day forecast."),
        },
        "fertilizer_application": {
            "inspect_first": ("Inspect conditions before fertilizer application", "Weather risk is low, but use soil-test, product-label, and KVK guidance before acting."),
            "wait": ("Wait before fertilizer application", "Rain or strong wind makes the nearest date unsuitable."),
            "avoid": ("Avoid fertilizer application in this forecast window", "No suitable date appears in the available three-day forecast."),
        },
        "shared_steps": {
            "irrigation": ["Check soil moisture in the field before acting."],
            "spraying": ["Follow the registered product label and consult KVK for product-specific guidance."],
            "sowing": ["Confirm soil and seedbed conditions in the field before acting."],
            "harvesting": ["Confirm crop maturity and dry storage readiness before acting."],
            "fertilizer_application": ["Follow soil-test, registered product-label, and KVK guidance before acting."],
        },
    },
    "hi": {
        "weather_unavailable": {
            "title": "मौसम आधारित निर्णय उपलब्ध नहीं है",
            "summary": "लाइव मौसम डेटा उपलब्ध नहीं है या अधूरा है, इसलिए कोई अनुमानित कार्य-समय नहीं दिया जा रहा है।",
            "steps": [
                "कार्य करने से पहले विश्वसनीय स्थानीय मौसम पूर्वानुमान देखें।",
                "अंतिम निर्णय के लिए खेत की स्थिति और KVK की सलाह लें।",
            ],
        },
        "irrigation": {
            "proceed_with_check": ("सिंचाई पर विचार किया जा सकता है", "मौसम जोखिम कम है; सिंचाई से पहले मिट्टी की नमी जाँचें।"),
            "inspect_first": ("सिंचाई से पहले मिट्टी जाँचें", "बारिश की कुछ संभावना है; निर्णय से पहले मिट्टी की नमी जाँचें।"),
            "wait": ("सिंचाई के लिए सुरक्षित तारीख तक प्रतीक्षा करें", "निकट अवधि में बारिश का जोखिम अधिक है; सुझाई गई तारीख तक प्रतीक्षा करें और मिट्टी की नमी जाँचें।"),
            "avoid": ("अभी सिंचाई टालें", "उपलब्ध तीन-दिन के पूर्वानुमान में कोई उपयुक्त तारीख नहीं दिख रही है। बाद में मौसम फिर जाँचें।"),
        },
        "spraying": {
            "proceed_with_check": ("छिड़काव के लिए मौसम अनुकूल हो सकता है", "बारिश और हवा का जोखिम सतर्कता सीमा से नीचे है।"),
            "wait": ("छिड़काव के लिए सुरक्षित तारीख तक प्रतीक्षा करें", "बारिश, वर्तमान वर्षा या हवा निकटतम तारीख को अनुपयुक्त बनाती है।"),
            "avoid": ("इस पूर्वानुमान अवधि में छिड़काव टालें", "उपलब्ध तीन-दिन के पूर्वानुमान में कोई उपयुक्त तारीख नहीं दिख रही है।"),
        },
        "sowing": {
            "proceed_with_check": ("बुवाई के लिए मौसम अनुकूल हो सकता है", "मौसम जोखिम कम है; बुवाई से पहले खेत और बीज-क्यारी की स्थिति जाँचें।"),
            "inspect_first": ("बुवाई से पहले खेत की स्थिति जाँचें", "तापमान के कारण बुवाई से पहले खेत में जाँच आवश्यक है।"),
            "wait": ("बुवाई के लिए सुरक्षित तारीख तक प्रतीक्षा करें", "भारी बारिश का पूर्वानुमान निकटतम तारीख को अनुपयुक्त बनाता है।"),
            "avoid": ("इस पूर्वानुमान अवधि में बुवाई टालें", "उपलब्ध तीन-दिन के पूर्वानुमान में कोई उपयुक्त तारीख नहीं दिख रही है।"),
        },
        "harvesting": {
            "proceed_with_check": ("कटाई के लिए मौसम अनुकूल हो सकता है", "बारिश और हवा का जोखिम सतर्कता सीमा से नीचे है।"),
            "wait": ("कटाई के लिए सुरक्षित तारीख तक प्रतीक्षा करें", "बारिश या तेज हवा निकटतम तारीख को अनुपयुक्त बनाती है।"),
            "avoid": ("इस पूर्वानुमान अवधि में कटाई टालें", "उपलब्ध तीन-दिन के पूर्वानुमान में कोई उपयुक्त तारीख नहीं दिख रही है।"),
        },
        "fertilizer_application": {
            "inspect_first": ("उर्वरक देने से पहले स्थिति जाँचें", "मौसम जोखिम कम है, लेकिन कार्य से पहले मिट्टी जाँच, उत्पाद लेबल और KVK की सलाह लें।"),
            "wait": ("उर्वरक देने से पहले प्रतीक्षा करें", "बारिश या तेज हवा निकटतम तारीख को अनुपयुक्त बनाती है।"),
            "avoid": ("इस पूर्वानुमान अवधि में उर्वरक देना टालें", "उपलब्ध तीन-दिन के पूर्वानुमान में कोई उपयुक्त तारीख नहीं दिख रही है।"),
        },
        "shared_steps": {
            "irrigation": ["कार्य से पहले खेत में मिट्टी की नमी जाँचें।"],
            "spraying": ["उत्पाद-विशिष्ट मार्गदर्शन के लिए पंजीकृत उत्पाद लेबल और KVK की सलाह लें।"],
            "sowing": ["कार्य से पहले खेत और बीज-क्यारी की स्थिति जाँचें।"],
            "harvesting": ["कार्य से पहले फसल की परिपक्वता और सूखे भंडारण की तैयारी जाँचें।"],
            "fertilizer_application": ["कार्य से पहले मिट्टी जाँच, पंजीकृत उत्पाद लेबल और KVK की सलाह लें।"],
        },
    },
}


def _is_number(value: object) -> bool:
    return isinstance(value, (int, float)) and not isinstance(value, bool) and math.isfinite(value)


def _clean_text(value: object, max_length: int) -> str:
    if not isinstance(value, str):
        return ""
    return re.sub(r"[\r\n\t\x00-\x1f\x7f]+", " ", value).strip()[:max_length].strip()


def _clean_number(value: object, *, minimum: float | None = None, maximum: float | None = None) -> float | None:
    if not _is_number(value):
        return None
    number = float(value)
    if (minimum is not None and number < minimum) or (maximum is not None and number > maximum):
        return None
    return number


def sanitize_weather_summary(weather_context: object) -> dict | None:
    """Return a compact, validated three-day weather summary or ``None``.

    The accepted shape matches the existing Open-Meteo normalization layer.
    Invalid values fail closed so the caller never guesses an action window.
    """
    if not isinstance(weather_context, dict):
        return None

    location = _clean_text(weather_context.get("location"), 60)
    current = weather_context.get("current")
    forecast = weather_context.get("forecast")
    if not location or not isinstance(current, dict) or not isinstance(forecast, list) or not forecast:
        return None

    temp_c = _clean_number(current.get("temp_c"), minimum=-80, maximum=80)
    humidity_pct = _clean_number(current.get("humidity_pct"), minimum=0, maximum=100)
    precipitation_mm = _clean_number(current.get("precipitation_mm"), minimum=0, maximum=1000)
    wind_kmh = _clean_number(current.get("wind_kmh"), minimum=0, maximum=500)
    if None in (temp_c, humidity_pct, precipitation_mm, wind_kmh):
        return None

    clean_forecast: list[dict] = []
    for day in forecast[:3]:
        if not isinstance(day, dict):
            return None
        day_date = _clean_text(day.get("date"), 10)
        try:
            date.fromisoformat(day_date)
        except ValueError:
            return None

        temp_min_c = _clean_number(day.get("temp_min_c"), minimum=-80, maximum=80)
        temp_max_c = _clean_number(day.get("temp_max_c"), minimum=-80, maximum=80)
        rain_prob_pct = _clean_number(day.get("rain_prob_pct"), minimum=0, maximum=100)
        rain_mm = _clean_number(day.get("rain_mm"), minimum=0, maximum=1000)
        wind_max_kmh = _clean_number(day.get("wind_max_kmh"), minimum=0, maximum=500)
        if None in (temp_min_c, temp_max_c, rain_prob_pct, rain_mm, wind_max_kmh):
            return None
        if temp_min_c > temp_max_c:
            return None
        clean_forecast.append(
            {
                "date": day_date,
                "temp_min_c": round(temp_min_c, 1),
                "temp_max_c": round(temp_max_c, 1),
                "rain_prob_pct": int(round(rain_prob_pct)),
                "rain_mm": round(rain_mm, 1),
                "wind_max_kmh": round(wind_max_kmh, 1),
            }
        )

    return {
        "location": location,
        "source": "open-meteo",
        "current": {
            "temp_c": round(temp_c, 1),
            "humidity_pct": int(round(humidity_pct)),
            "precipitation_mm": round(precipitation_mm, 1),
            "wind_kmh": round(wind_kmh, 1),
        },
        "forecast": clean_forecast,
    }


def _blocking_codes(action: Action, day: dict, current: dict, is_today: bool) -> list[str]:
    codes: list[str] = []
    rain_prob = day["rain_prob_pct"]
    rain_mm = day["rain_mm"]
    wind = day["wind_max_kmh"]

    if action == "irrigation":
        if rain_prob >= IRRIGATION_WAIT_RAIN_PROB_PCT:
            codes.append("RAIN_PROBABILITY_HIGH")
        if rain_mm >= IRRIGATION_WAIT_RAIN_MM:
            codes.append("FORECAST_RAIN_HIGH")
    elif action == "spraying":
        if is_today and current["precipitation_mm"] > 0:
            codes.append("CURRENT_PRECIPITATION")
        if rain_prob >= SPRAYING_RAIN_PROB_PCT:
            codes.append("RAIN_PROBABILITY_HIGH")
        if rain_mm >= SPRAYING_RAIN_MM:
            codes.append("FORECAST_RAIN_HIGH")
        if wind >= SPRAYING_WIND_KMH:
            codes.append("WIND_HIGH")
    elif action == "sowing":
        if rain_prob >= SOWING_WAIT_RAIN_PROB_PCT:
            codes.append("RAIN_PROBABILITY_HIGH")
        if rain_mm >= SOWING_WAIT_RAIN_MM:
            codes.append("FORECAST_RAIN_HIGH")
    elif action == "harvesting":
        if rain_prob >= HARVESTING_RAIN_PROB_PCT:
            codes.append("RAIN_PROBABILITY_HIGH")
        if rain_mm >= HARVESTING_RAIN_MM:
            codes.append("FORECAST_RAIN_HIGH")
        if wind >= HARVESTING_WIND_KMH:
            codes.append("WIND_HIGH")
    elif action == "fertilizer_application":
        if rain_prob >= FERTILIZER_RAIN_PROB_PCT:
            codes.append("RAIN_PROBABILITY_HIGH")
        if rain_mm >= FERTILIZER_RAIN_MM:
            codes.append("FORECAST_RAIN_HIGH")
        if wind >= FERTILIZER_WIND_KMH:
            codes.append("WIND_HIGH")
    return codes


def _today_decision(action: Action, day: dict) -> tuple[Decision, list[str]]:
    if action == "irrigation" and day["rain_prob_pct"] >= IRRIGATION_INSPECT_RAIN_PROB_PCT:
        return "inspect_first", ["MODERATE_RAIN_RISK", "CHECK_SOIL_MOISTURE"]
    if action == "sowing" and (
        day["temp_min_c"] < SOWING_MIN_TEMP_C or day["temp_max_c"] > SOWING_MAX_TEMP_C
    ):
        return "inspect_first", ["TEMPERATURE_EXTREME", "CHECK_SOIL_AND_SEEDBED"]
    if action == "fertilizer_application":
        return "inspect_first", ["CHECK_SOIL_TEST_AND_LABEL"]
    return "proceed_with_check", {
        "irrigation": ["CHECK_SOIL_MOISTURE"],
        "spraying": ["CHECK_LABEL_AND_KVK"],
        "sowing": ["CHECK_SOIL_AND_SEEDBED"],
        "harvesting": ["CHECK_CROP_MATURITY_AND_STORAGE"],
    }[action]


def _guidance(action: Action, decision: Decision, language: Language) -> dict:
    copy = _COPY[language]
    if decision == "weather_unavailable":
        return dict(copy["weather_unavailable"])
    title, summary = copy[action][decision]
    return {
        "title": title,
        "summary": summary,
        "steps": list(copy["shared_steps"][action]),
    }


def _result(
    *,
    action: Action,
    decision: Decision,
    recommended_date: str | None,
    rule_codes: list[str],
    language: Language,
    weather_summary: dict | None,
) -> dict:
    return {
        "action": action,
        "decision": decision,
        "recommended_date": recommended_date,
        "rule_codes": rule_codes,
        "deterministic_guidance": _guidance(action, decision, language),
        "weather_summary": weather_summary,
    }


def build_action_window(
    action: Action,
    language: Language,
    weather_context: object,
) -> dict:
    """Return a deterministic action decision from at most three forecast days.

    Invalid action/language values are programmer or API-validation errors.  Weather
    failures are normal runtime conditions and return ``weather_unavailable``.
    """
    if action not in SUPPORTED_ACTIONS:
        raise ValueError(f"Unsupported action: {action!r}")
    if language not in SUPPORTED_LANGUAGES:
        raise ValueError(f"Unsupported language: {language!r}")

    weather_summary = sanitize_weather_summary(weather_context)
    if weather_summary is None:
        return _result(
            action=action,
            decision="weather_unavailable",
            recommended_date=None,
            rule_codes=["WEATHER_UNAVAILABLE"],
            language=language,
            weather_summary=None,
        )

    current = weather_summary["current"]
    all_blockers: list[str] = []
    for index, day in enumerate(weather_summary["forecast"]):
        blockers = _blocking_codes(action, day, current, index == 0)
        if not blockers:
            if index == 0:
                decision, caution_codes = _today_decision(action, day)
                return _result(
                    action=action,
                    decision=decision,
                    recommended_date=day["date"],
                    rule_codes=[f"ACTION_{action.upper()}", *caution_codes],
                    language=language,
                    weather_summary=weather_summary,
                )
            return _result(
                action=action,
                decision="wait",
                recommended_date=day["date"],
                rule_codes=[
                    f"ACTION_{action.upper()}",
                    *dict.fromkeys(all_blockers),
                    "WAIT_FOR_EARLIEST_ELIGIBLE_DATE",
                ],
                language=language,
                weather_summary=weather_summary,
            )
        all_blockers.extend(blockers)

    return _result(
        action=action,
        decision="avoid",
        recommended_date=None,
        rule_codes=[
            f"ACTION_{action.upper()}",
            *dict.fromkeys(all_blockers),
            "NO_ELIGIBLE_DATE",
        ],
        language=language,
        weather_summary=weather_summary,
    )
