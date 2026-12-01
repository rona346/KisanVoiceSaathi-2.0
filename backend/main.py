import logging
import os
from typing import Literal

from fastapi import Depends, FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field, field_validator

from advisory import get_advisory
from rate_limit import (
    SlidingWindowRateLimiter,
    create_rate_limit_dependency,
    enforce_advisory_body_limit,
    get_rate_limit_config,
)
from weather import get_weather_for_district

logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s %(levelname)s [%(name)s] %(message)s",
)

DEFAULT_ALLOWED_ORIGINS = [
    "http://localhost:5173",
    "http://127.0.0.1:5173",
]


def get_allowed_origins() -> list[str]:
    """Return configured CORS origins from ALLOWED_ORIGINS, never allowing wildcard '*'."""
    raw = os.environ.get("ALLOWED_ORIGINS", "")
    parsed = [
        origin.strip().rstrip("/")
        for origin in raw.split(",")
        if origin.strip() and origin.strip() != "*"
    ]
    return parsed or list(DEFAULT_ALLOWED_ORIGINS)


def create_app() -> FastAPI:
    application = FastAPI(
        title="Kisan Voice Saathi API",
        description="Voice-first agricultural advisory backend for Kisan Voice Saathi",
        version="0.1.0",
    )

    application.add_middleware(
        CORSMiddleware,
        allow_origins=get_allowed_origins(),
        allow_credentials=False,
        allow_methods=["GET", "POST", "OPTIONS"],
        allow_headers=["Content-Type"],
    )

    max_requests, window_seconds = get_rate_limit_config()
    rate_limiter = SlidingWindowRateLimiter(
        max_requests=max_requests,
        window_seconds=window_seconds,
    )
    application.state.advisory_rate_limiter = rate_limiter

    application.add_api_route("/", root_info, methods=["GET"])
    application.add_api_route("/health", health_check, methods=["GET"])
    application.add_api_route(
        "/api/advisory",
        create_advisory,
        methods=["POST"],
        dependencies=[
            Depends(enforce_advisory_body_limit),
            Depends(create_rate_limit_dependency(rate_limiter)),
        ],
    )
    return application


class FarmerContext(BaseModel):
    district: str | None = Field(default=None, max_length=60)
    crops: list[str] = Field(default_factory=list, max_length=5)
    soil_type: str | None = Field(default=None, max_length=40)
    irrigation_type: str | None = Field(default=None, max_length=40)

    @field_validator("crops")
    @classmethod
    def validate_crops(cls, value: list[str]) -> list[str]:
        cleaned: list[str] = []
        for item in value:
            stripped = item.strip()
            if len(stripped) > 40:
                raise ValueError("Each crop name must be at most 40 characters.")
            if stripped:
                cleaned.append(stripped)
        return cleaned


class HistoryTurn(BaseModel):
    question: str = Field(..., min_length=1, max_length=500)
    category: str = Field(..., min_length=1, max_length=32)
    summary: str = Field(..., min_length=1, max_length=500)


class AdvisoryRequest(BaseModel):
    question: str = Field(..., min_length=1, max_length=500)
    language: Literal["hi", "en"] = "hi"
    farmer_context: FarmerContext | None = None
    recent_history: list[HistoryTurn] | None = Field(default=None, max_length=3)


def root_info():
    return {
        "success": True,
        "name": "Kisan Voice Saathi",
        "version": "2.0.0",
        "message": "Voice-first agricultural advisory API",
        "status": "operational",
        "documentation": "/docs",
        "health": "/health",
    }


def health_check():
    return {
        "status": "ok",
        "service": "kisan-voice-saathi-backend",
    }


def create_advisory(payload: AdvisoryRequest):
    cleaned_question = payload.question.strip()
    if not cleaned_question:
        raise HTTPException(status_code=400, detail="Question cannot be empty.")
    farmer_context = (
        payload.farmer_context.model_dump(exclude_none=True)
        if payload.farmer_context is not None
        else None
    )
    recent_history = (
        [turn.model_dump() for turn in payload.recent_history]
        if payload.recent_history is not None
        else None
    )
    weather_context = None
    district = farmer_context.get("district") if farmer_context else None
    if isinstance(district, str) and district.strip():
        try:
            weather_context = get_weather_for_district(district)
        except Exception:
            weather_context = None
    return get_advisory(
        question=cleaned_question,
        language=payload.language,
        farmer_context=farmer_context,
        recent_history=recent_history,
        weather_context=weather_context,
    )


app = create_app()
