# VetSense-AI
AI-powered clinical triage system for veterinary care

VetSense AI is a production-grade, AI-powered clinical decision support system designed for veterinary clinics.
It helps clinicians make faster, safer triage decisions and helps clinics plan resources intelligently under pressure.

This project is built to solve real problems in real clinics, not as a toy demo. See [VISION.md](VISION.md) for the full plan.

## Status

Early development. What works today:

- **Rule-based triage** (`backend/triage_logic.py`): grades heart rate, temperature and respiratory rate, then combines them into a HIGH / MEDIUM / LOW urgency with a recommended action.
- **AI triage** (`backend/triage.py`): sends the species, symptoms and vitals to Google's Gemini and gets back an urgency, reasoning, red flags and monitoring points. The rules are a safety floor: Gemini can raise the urgency but never lower it.
- **API server** (`backend/main.py`): serves the AI triage at `POST /triage`.

Not built yet: the database, the frontend and the resource planning dashboard.

> VetSense is a decision-support tool, not a substitute for a veterinarian's judgment.

## Project layout

```
backend/    Python source (triage logic, Gemini integration, API server)
tests/      pytest suite
frontend/   Next.js app (planned)
data/       Sample and reference data (planned)
docs/       Additional documentation (planned)
```

## Setup

Requires Python 3.11 or newer.

```bash
git clone https://github.com/SihanZhan/VetSense-AI.git
cd VetSense-AI

python -m venv .venv
source .venv/bin/activate        # Windows: .venv\Scripts\activate

pip install -r requirements-dev.txt

cp .env.example .env             # then put your Gemini API key in .env
```

`.env` is gitignored. Never commit a real API key.

### Free Gemini key

Create a key in [Google AI Studio](https://aistudio.google.com/apikey). You don't need to set up billing, and without it calls stay on the free tier. Before you rely on it:

- **Limits are small and can change.** Yours are shown on the [AI Studio rate limit page](https://aistudio.google.com/rate-limit). When they run out, `/triage` answers 503 until they reset, unless a vital sign is already critical.
- **Free-tier data is not private.** Google may use it to improve its products and people may review it, so don't enter owner names, contact details or real patient records.
- **Google restricts some uses.** The [Gemini API terms](https://ai.google.dev/gemini-api/terms) rule out use in clinical practice or to give medical advice, and require the paid tier for apps offered to users in the EEA, Switzerland or the UK. Check them before real clinics or pet owners use this.

The default model is `gemini-3.5-flash-lite`. Set `GEMINI_MODEL` in `.env` to use another.

## Running

Try the rule-based triage demo:

```bash
python backend/triage_logic.py
```

Check that your Gemini API key works (makes one real API call):

```bash
python backend/test_api.py
```

Start the API at http://localhost:8000 (interactive docs at `/docs`):

```bash
uvicorn main:app --app-dir backend --reload
```

## Tests

```bash
pytest
```

Tests run automatically on every push and pull request through GitHub Actions.

## Tech stack

Python, FastAPI and the Google Gen AI SDK today. PostgreSQL, Next.js and deployment to Railway or Render are planned (see [VISION.md](VISION.md)).
