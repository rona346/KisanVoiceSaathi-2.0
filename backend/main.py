import logging
from typing import Literal

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field, field_validator

from advisory import get_advisory

logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s %(levelname)s [%(name)s] %(message)s",
)

app = FastAPI(
    title="Kisan Voice Saathi API",
    description="Voice-first agricultural advisory backend for Kisan Voice Saathi",
    version="0.1.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=False,
    allow_methods=["*"],
    allow_headers=["*"],
)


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


@app.get("/health")
def health_check():
    return {
        "status": "ok",
        "service": "kisan-voice-saathi-backend",
    }


@app.post("/api/advisory")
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
    return get_advisory(
        question=cleaned_question,
        language=payload.language,
        farmer_context=farmer_context,
        recent_history=recent_history,
    )
