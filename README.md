# VetSense-AI
AI-powered clinical triage system for veterinary care

VetSense AI is a production-grade, AI-powered clinical decision support system designed for veterinary clinics.
It helps clinicians make faster, safer triage decisions and helps clinics plan resources intelligently under pressure.

This project is built to solve real problems in real clinics, not as a toy demo. See [VISION.md](VISION.md) for the full plan.

## Status

Early development. What works today:

- **Rule-based triage** (`backend/triage_logic.py`): grades heart rate, temperature and respiratory rate, then combines them into a HIGH / MEDIUM / LOW urgency with a recommended action.
- **Claude API connectivity check** (`backend/test_api.py`): a manual script that confirms your API key works.

Not built yet: the Claude-powered triage assistant (`backend/triage.py` is a stub), the FastAPI server, the database, the frontend and the resource planning dashboard.

> VetSense is a decision-support tool, not a substitute for a veterinarian's judgment.

## Project layout

```
backend/    Python source (triage logic, Claude integration)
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

cp .env.example .env             # then put your Anthropic API key in .env
```

`.env` is gitignored. Never commit a real API key.

## Running

Try the rule-based triage demo:

```bash
python backend/triage_logic.py
```

Check that your Claude API key works (makes one real, billed API call):

```bash
python backend/test_api.py
```

## Tests

```bash
pytest
```

Tests run automatically on every push and pull request through GitHub Actions.

## Tech stack

Python and the Anthropic SDK today. FastAPI, PostgreSQL, Next.js and deployment to Railway or Render are planned (see [VISION.md](VISION.md)).
