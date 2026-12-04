# Kisan Voice Saathi 2.0

A Hindi-first, voice-friendly, mobile-responsive agricultural advisory web application for Indian farmers, powered by Google Gemini, Open-Meteo weather intelligence, and consent-based local farmer memory.

Built for **Build with Gemini Mini Hackathon**, presented by **GDG Cloud Udaipur** as part of **Google Cloud Community Days Udaipur 2026**.

---

## Problem Statement

Many Indian farmers—especially in regions like Rajasthan—face barriers when seeking timely, actionable crop, irrigation, and weather-aware guidance:

- Agricultural portals are often English-heavy, text-dense, and hard to navigate on mobile devices.
- Generic advice ignores local weather conditions (wind speed, rainfall probability, temperature) and farm-specific context (district, crops, soil, irrigation source).
- Farmers need transparent privacy controls without mandatory accounts or invasive personal data collection.

---

## Solution Overview

**Kisan Voice Saathi 2.0** provides a simple, green-and-white, mobile-first companion where farmers can speak or type questions in **Hindi (Devanagari)** or **English**, optionally share consented farm context, and receive structured, weather-aware agricultural guidance with spoken audio playback.

---

## Key Features

- **Gemini-Powered Agricultural Advisory:** Primary reasoning via the official `google-genai` SDK with structured JSON output (`category`, `title`, `summary`, `steps`), bounded `15s` request budget, and bounded retry for transient `503`/`429` errors.
- **Resilient Multi-Tier Fallback:** Automatic fallback from **Gemini** → **OpenRouter** (`12s` timeout) → **Deterministic Demo Advisories** (`is_demo_data: true`), ensuring farmers always receive a safe, structured response.
- **Consent-Based Farmer Context & Memory:** Opt-in `localStorage` memory (`kvs_farmer_memory_v1`, **OFF by default**) storing optional district, primary crops, soil type, irrigation source, and up to **3 recent conversation turns**—with one-tap **Clear Saved Data** deletion and visual confirmation.
- **Open-Meteo Live Weather Intelligence:** Fetches current conditions (temperature, humidity, precipitation, wind speed) and a **3-day forecast** (min/max temperature, rainfall probability, rainfall amount, max wind speed) via Open-Meteo without requiring a weather API key.
- **Rajasthan District Resolution & Caching:** Deterministic English/Devanagari Rajasthan district lookup (e.g., `Udaipur` / `उदयपुर`) with Open-Meteo geocoding fallback for other Indian locations and a `15-minute` in-memory TTL cache (`MAX_CACHE_ENTRIES = 256`).
- **Hindi & English Interface:** Full Devanagari Hindi and English UI toggle (`हिंदी / English`) with synchronized `<html lang>` and per-turn history localization.
- **Voice Input & Editable Transcript:** Browser Web Speech API (`SpeechRecognition` / `webkitSpeechRecognition`) with editable `500`-character textarea, character counter (`>400` chars), sample question chips, and clear fallback alerts on unsupported browsers.
- **Spoken Advisory Playback:** Browser `window.speechSynthesis` auto-playback with **Repeat**, **Stop**, and **Ask Another Question** controls.
- **Privacy & Safety Guardrails:** Never collects phone numbers, Aadhaar, or exact GPS; treats farmer context and weather data as untrusted reference data; prohibits invented chemical/pesticide dosages; and enforces `ALLOWED_ORIGINS` CORS configuration.

---

## System Architecture

```text
React/Vite Farmer App → FastAPI Backend/API Orchestrator → Gemini reasoning + Weather Service + Advisory Engine → Personalized Farmer Advisory
```

```mermaid
flowchart TD
    Farmer["Farmer (Mobile / Desktop Browser)"] --> Frontend["React + Vite App (frontend/src/App.jsx)"]
    Frontend --> Voice["Web Speech API STT / Editable Textarea / Sample Chips"]
    Frontend --> Memory["Opt-in Farmer Memory (localStorage: kvs_farmer_memory_v1)"]
    Frontend -->|"POST /api/advisory (35s AbortController)"| Backend["FastAPI Orchestrator (backend/main.py)"]
    Backend -->|"If consented district provided"| Weather["Weather Service (backend/weather.py → Open-Meteo + 15m TTL Cache)"]
    Backend --> Advisory["Advisory Engine (backend/advisory.py)"]
    Advisory -->|"1. Primary (15s budget, 1 bounded retry)"| Gemini["Google Gemini (google-genai)"]
    Advisory -->|"2. Secondary fallback (12s timeout)"| OpenRouter["OpenRouter API"]
    Advisory -->|"3. Final fallback"| Demo["Deterministic DEMO_ADVISORIES"]
    Gemini --> Response["Structured Advisory (+ optional weather_summary)"]
    OpenRouter --> Response
    Demo --> Response
    Response --> Frontend
    Frontend --> TTS["Browser SpeechSynthesis (Auto-speak, Repeat, Stop)"]
```

- **Stateless Backend:** Conversation history and farm context are stored only in the farmer's browser `localStorage` (when consented) and sent per request (capped at 3 recent turns). There is no server-side database.

---

## Technology Stack

- **Frontend:** React 19, Vite 6, plain CSS, Browser Web Speech API (`SpeechRecognition` & `speechSynthesis`)
- **Backend:** Python 3.11, FastAPI (`0.115.6`), Uvicorn (`0.34.0`), Pydantic (`>=2.12.5,<3.0.0`), `python-dotenv`
- **AI & Weather:** `google-genai` (`>=2.33.0`), OpenRouter HTTP API (secondary fallback), Open-Meteo Forecast & Geocoding APIs
- **Containers:** Docker & Docker Compose (`backend/Dockerfile`, `frontend/Dockerfile`, `docker-compose.yml`)
- **Testing:** Python `unittest` + FastAPI `TestClient`, Node.js built-in test runner (`node --test`)

---

## Repository Structure

```text
KisanVoiceSaathi_2.0/
├── .gitignore
├── .python-version                        # Pinned Python 3.11.11
├── docker-compose.yml
├── README.md
├── backend/
│   ├── .dockerignore
│   ├── Dockerfile
│   ├── advisory.py                        # Gemini primary, OpenRouter & deterministic fallbacks
│   ├── main.py                            # FastAPI app (/health, /api/advisory) & CORS
│   ├── requirements.txt
│   ├── weather.py                         # Open-Meteo client, district lookup & 15m TTL cache
│   ├── test_advisory.py                   # Advisory, context, safety & fallback unit tests
│   ├── test_cors.py                       # CORS origin & method restriction unit tests
│   └── test_weather.py                    # Weather normalization, cache & failure tests
└── frontend/
    ├── .dockerignore
    ├── Dockerfile
    ├── index.html
    ├── package.json
    ├── package-lock.json
    ├── vite.config.js
    └── src/
        ├── App.css
        ├── App.jsx
        ├── index.css
        ├── main.jsx
        ├── components/
        │   ├── AdvisoryCard.jsx           # Active advisory, live weather panel, retry & TTS
        │   ├── ConversationHistory.jsx    # Saved/session Q&A list (per-item localized)
        │   ├── FarmerContextCard.jsx      # Consent toggle, farm profile & clear-data action
        │   ├── Header.jsx                 # Branding & Hindi/English toggle
        │   ├── SampleChips.jsx            # Quick-fill farming question chips
        │   ├── TranscriptBox.jsx          # Editable 500-char question box & counter
        │   ├── VoiceControl.jsx           # Mic button, status pill & fallback alerts
        │   └── WelcomeCard.jsx            # Welcome greeting card
        ├── data/
        │   ├── translations.js            # Hindi (Devanagari) & English copy
        │   └── translations.test.js
        ├── hooks/
        │   ├── useFarmerMemory.js         # Consent-gated localStorage memory hook
        │   ├── useFarmerMemory.test.js
        │   ├── useSpeechRecognition.js    # Web Speech API STT hook
        │   └── useSpeechSynthesis.js      # Browser SpeechSynthesis TTS hook
        ├── services/
        │   ├── advisoryApi.js             # POST /api/advisory client (35s AbortController)
        │   └── advisoryApi.test.js
        └── utils/
            ├── weatherFormat.js           # Weather panel view-model formatter
            └── weatherFormat.test.js
```

---

## Local Setup Instructions

### 1. Start the Backend (FastAPI)

```powershell
cd backend
python -m venv .venv
.venv\Scripts\Activate.ps1
pip install -r requirements.txt
uvicorn main:app --reload --host 127.0.0.1 --port 8000
```

### 2. Start the Frontend (React + Vite)

In a new terminal from the repository root:

```powershell
cd frontend
npm install
npm run dev
```

Open `http://localhost:5173` in Google Chrome or Microsoft Edge. Vite proxies `/api` and `/health` requests to `http://localhost:8000` (configurable via `VITE_API_PROXY_TARGET`).

### 3. Docker Compose (Local Development)

```powershell
docker compose up --build
```

---

## Environment Variables (Names Only)

Never commit `.env` files or API keys to Git.

### Backend (`backend/.env` locally or Cloud Run environment/secrets)
- `GEMINI_API_KEY` — API key for the primary Google Gemini provider.
- `GEMINI_MODEL` — Optional Gemini model override (defaults to `gemini-2.5-flash`).
- `OPENROUTER_API_KEY` — Optional API key for the secondary OpenRouter fallback provider.
- `OPENROUTER_MODEL` — Optional OpenRouter model override (defaults to `openrouter/auto`).
- `ALLOWED_ORIGINS` — Comma-separated list of allowed frontend CORS origins (defaults to `http://localhost:5173,http://127.0.0.1:5173`; wildcard `*` is disallowed).
- `RATE_LIMIT_REQUESTS` — Optional max `POST /api/advisory` requests per client per window (defaults to `15`).
- `RATE_LIMIT_WINDOW_SECONDS` — Optional sliding-window duration in seconds (defaults to `60`).

### Frontend
- `VITE_API_BASE_URL` — Production backend base URL baked into the Vite bundle at build time (leave unset locally to use Vite's `/api` dev proxy).
- `VITE_API_PROXY_TARGET` — Optional Vite dev proxy target (defaults to `http://localhost:8000`).

---

## API Endpoints

- `GET /` — Returns service metadata JSON (`success`, `name`, `version`, `message`, `status`, `documentation`, `health`).
- `GET /health` — Returns `{"status": "ok", "service": "kisan-voice-saathi-backend"}`.
- `GET /docs` — Interactive FastAPI OpenAPI/Swagger documentation UI.
- `POST /api/advisory` — Accepts `{ question, language, farmer_context?, recent_history? }` and returns `{ question, language, category, title, summary, steps, is_demo_data, disclaimer, weather_summary? }`.

---

## Testing Instructions

### Backend Unit Tests (48 tests across 3 files)

```powershell
python -m unittest discover -s backend -p "test_*.py" -v
```

Covers [test_advisory.py](backend/test_advisory.py), [test_weather.py](backend/test_weather.py), and [test_cors.py](backend/test_cors.py) using mocked external APIs.

### Frontend Unit Tests (10 tests across 4 files)

```powershell
node --test frontend/src/hooks/useFarmerMemory.test.js frontend/src/utils/weatherFormat.test.js frontend/src/services/advisoryApi.test.js frontend/src/data/translations.test.js
```

### Frontend Production Build

```powershell
npm --prefix frontend run build
```

---

## Production Deployment Overview

Kisan Voice Saathi 2.0 is deployed in production:

### Backend — Google Cloud Run (Deployed)
- **Live Backend URL:** `https://kisan-voice-saathi-backend-1080711779427.asia-south1.run.app`
- **Service Name & Region:** `kisan-voice-saathi-backend` (`asia-south1`, project `triple-upgrade-352904`)
- **Latest Verified Revision:** `kisan-voice-saathi-backend-00003-fds` (`100%` traffic)
- **Container & Startup:** Uses [backend/Dockerfile](backend/Dockerfile) (`python:3.11-slim`, `uvicorn main:app --host 0.0.0.0 --port ${PORT:-8000}`).
- **Health & Root Checks:** `GET /` and `GET /health` (unrestricted by rate limiting), plus `GET /docs`.
- **Environment & Secrets:** `GEMINI_API_KEY` and `OPENROUTER_API_KEY` are mounted from **Google Cloud Secret Manager**. Runtime configuration includes `GEMINI_MODEL`, `RATE_LIMIT_REQUESTS` (`15`), `RATE_LIMIT_WINDOW_SECONDS` (`60`), and `ALLOWED_ORIGINS` (`https://kisan-voice-saathi-2-0.vercel.app`, never `*`).
- **Deploy Command Example (from `backend/`):**
  ```bash
  gcloud run deploy kisan-voice-saathi-backend --source . --region asia-south1 --allow-unauthenticated
  ```
- **Known Production Limitations:**
  - **Per-Instance Rate Limiter:** The in-memory `SlidingWindowRateLimiter` tracks requests per Cloud Run container instance (`N` autoscaled instances allow up to `N × limit`).
  - **16 KB Body Guard:** Requests with `Content-Length > 16384` are rejected with `HTTP 413`; chunked requests omitting `Content-Length` are still bounded by Pydantic field limits (`question <= 500`, `recent_history <= 3`).

### Frontend — Vercel (Deployed)
- **Live Frontend URL:** `https://kisan-voice-saathi-2-0.vercel.app/`
- **Root Directory:** `frontend`
- **Build Command:** `npm run build`
- **Output Directory:** `dist`
- **Build Environment Variable:** `VITE_API_BASE_URL=https://kisan-voice-saathi-backend-1080711779427.asia-south1.run.app` (HTTPS is required for browser Web Speech API microphone access).

---

## Privacy, Limitations & Safety Disclaimers

- **Client-Side Consent Memory:** Farmer context and recent history (max 3 turns) are **not** stored or transmitted unless the farmer explicitly enables consent, and are stored only in browser `localStorage` (`kvs_farmer_memory_v1`). Clicking **Clear Saved Data** deletes `localStorage` immediately. No phone numbers, Aadhaar, or exact GPS coordinates are collected.
- **No Satellite or Soil Sensors:** Advisories do not use satellite imagery or live soil-sensor hardware. Live weather is used only when consent is ON, a district is provided, and Open-Meteo succeeds.
- **Chemical & Agronomic Safety:** AI prompts instruct the model never to invent exact pesticide, fungicide, or fertilizer dosages or mixing ratios. Farmers should always verify product-specific dosages on registered labels and consult their local **Krishi Vigyan Kendra (KVK)** before major field actions.
- **Browser Voice Support:** Web Speech API (`SpeechRecognition`) works primarily in Google Chrome and Microsoft Edge over `localhost` or `HTTPS`; unsupported browsers automatically show typing and sample-chip guidance.

---

## Project Status

- **Implemented & Verified:**
  - Module 1: Gemini AI Core + OpenRouter + Deterministic Fallback
  - Module 2: Consent-Based Farmer Context & Memory (`localStorage`)
  - Module 3: Open-Meteo Weather Intelligence (Current + 3-Day Forecast)
  - Module 4: Reliability & AI Quality Hardening
  - Module 5: Farmer Experience & UI/UX Polish
  - Module 6: Production CORS hardening, Cloud Run backend deployment (`kisan-voice-saathi-backend`, revision `kisan-voice-saathi-backend-00003-fds`), Vercel frontend deployment (`https://kisan-voice-saathi-2-0.vercel.app/`), and live connectivity/UI audit
