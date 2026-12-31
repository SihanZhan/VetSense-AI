"""HTTP API for VetSense. Run with: uvicorn main:app --app-dir backend"""

import logging
import os
from typing import Literal

from dotenv import load_dotenv
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field

from triage import AIUnavailableError, ai_triage_patient

load_dotenv()

logger = logging.getLogger(__name__)

app = FastAPI(title="VetSense API")
app.add_middleware(
    CORSMiddleware,
    allow_origins=[os.getenv("FRONTEND_ORIGIN") or "http://localhost:3000"],
    allow_methods=["POST"],
    allow_headers=["Content-Type"],
)


class TriageRequest(BaseModel):
    species: Literal["cat", "dog", "other"]
    symptoms: str = Field(max_length=2000)
    heart_rate: float | None = Field(default=None, gt=0, le=1000)
    temperature: float | None = Field(default=None, ge=50, le=120)
    respiratory_rate: float | None = Field(default=None, gt=0, le=500)


@app.post("/triage")
def triage(request: TriageRequest):
    try:
        return ai_triage_patient(**request.model_dump())
    except AIUnavailableError as error:
        logger.error("Triage unavailable: %s", error)
        raise HTTPException(
            status_code=503,
            detail="The AI assessment is unavailable right now. If you are worried, call a vet.",
        ) from error
