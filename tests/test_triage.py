import json
from types import SimpleNamespace

import pytest
from fastapi.testclient import TestClient

import triage
from main import app

client = TestClient(app)


@pytest.fixture
def gemini(monkeypatch):
    """Replace the Gemini client. Set .text or .error; read .calls."""
    fake = SimpleNamespace(text="", error=None, calls=[])

    def generate_content(**kwargs):
        fake.calls.append(kwargs)
        if fake.error:
            raise fake.error
        return SimpleNamespace(text=fake.text)

    class FakeClient:
        models = SimpleNamespace(generate_content=generate_content)

        def __init__(self, **kwargs):
            pass

        def __enter__(self):
            return self

        def __exit__(self, *args):
            pass

    monkeypatch.setenv("GEMINI_API_KEY", "test-key")
    monkeypatch.delenv("GEMINI_MODEL", raising=False)
    monkeypatch.setattr(triage.genai, "Client", FakeClient)
    return fake


def answer(urgency):
    return json.dumps(
        {
            "urgency": urgency,
            "reasoning": "Because.",
            "red_flags": ["Possible poisoning"],
            "monitoring_points": ["Appetite"],
        }
    )


def test_ai_raises_urgency_above_the_rules(gemini):
    gemini.text = answer("HIGH")
    response = client.post(
        "/triage", json={"species": "cat", "symptoms": "chewed a lily", "heart_rate": 180}
    )
    assert response.status_code == 200
    body = response.json()
    assert body["urgency"] == "HIGH"
    assert body["action"] == "IMMEDIATE veterinary attention required"
    assert body["vitals"] == {
        "heart_rate": "NORMAL",
        "temperature": None,
        "respiratory_rate": None,
    }
    assert body["red_flags"] == ["Possible poisoning"]
    call = gemini.calls[0]
    assert call["model"] == triage.DEFAULT_MODEL
    assert "chewed a lily" in call["contents"]
    assert "180.0 beats per minute" in call["contents"]


def test_ai_cannot_lower_urgency_below_the_rules(gemini):
    gemini.text = answer("LOW")
    result = triage.ai_triage_patient("dog", "seems fine", temperature=105)
    assert result["urgency"] == "HIGH"
    assert result["reasoning"].startswith("Raised to HIGH")


def test_model_can_be_overridden(gemini, monkeypatch):
    monkeypatch.setenv("GEMINI_MODEL", "some-other-model")
    gemini.text = answer("LOW")
    triage.ai_triage_patient("dog", "")
    assert gemini.calls[0]["model"] == "some-other-model"


@pytest.mark.parametrize("text", [None, "not json", '{"urgency": "MAYBE"}'])
def test_unusable_answer_is_a_503(gemini, text):
    gemini.text = text
    response = client.post("/triage", json={"species": "dog", "symptoms": "ate chocolate"})
    assert response.status_code == 503


def test_quota_error_is_a_503_not_a_low(gemini):
    gemini.error = RuntimeError("429 RESOURCE_EXHAUSTED")
    response = client.post("/triage", json={"species": "dog", "symptoms": "ate chocolate"})
    assert response.status_code == 503
    assert "RESOURCE_EXHAUSTED" not in response.text


def test_critical_vital_is_high_even_without_ai(monkeypatch):
    monkeypatch.delenv("GEMINI_API_KEY", raising=False)
    result = triage.ai_triage_patient("dog", "", respiratory_rate=60)
    assert result["urgency"] == "HIGH"


@pytest.mark.parametrize(
    "bad", [{"species": "fish"}, {"heart_rate": -5}, {"temperature": 900}, {"symptoms": "x" * 2001}]
)
def test_invalid_input_is_rejected(gemini, bad):
    response = client.post("/triage", json={"species": "cat", "symptoms": "", **bad})
    assert response.status_code == 422
    assert not gemini.calls
