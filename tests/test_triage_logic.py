import pytest

from triage_logic import (
    assess_heart_rate,
    assess_respiratory_rate,
    assess_temperature,
    triage_patient,
)


@pytest.mark.parametrize(
    "value, expected",
    [(80, "NORMAL"), (100, "NORMAL"), (101, "ELEVATED"), (140, "ELEVATED"), (141, "CRITICAL")],
)
def test_assess_heart_rate(value, expected):
    assert assess_heart_rate(value) == expected


@pytest.mark.parametrize(
    "value, expected",
    [(101.0, "NORMAL"), (102.5, "NORMAL"), (102.6, "FEVER"), (104.0, "FEVER"), (104.1, "CRITICAL")],
)
def test_assess_temperature(value, expected):
    assert assess_temperature(value) == expected


@pytest.mark.parametrize(
    "value, expected",
    [(22, "NORMAL"), (30, "NORMAL"), (31, "ELEVATED"), (40, "ELEVATED"), (41, "CRITICAL")],
)
def test_assess_respiratory_rate(value, expected):
    assert assess_respiratory_rate(value) == expected


def test_triage_critical_patient():
    result = triage_patient(heart_rate=165, temperature=105.2, respiratory_rate=45)
    assert result["urgency"] == "HIGH"
    assert result["vitals"] == {
        "heart_rate": "CRITICAL",
        "temperature": "CRITICAL",
        "respiratory_rate": "CRITICAL",
    }


def test_triage_single_critical_vital_is_high():
    result = triage_patient(heart_rate=85, temperature=101.5, respiratory_rate=45)
    assert result["urgency"] == "HIGH"


def test_triage_medium_patient():
    result = triage_patient(heart_rate=115, temperature=103.0, respiratory_rate=25)
    assert result["urgency"] == "MEDIUM"
    assert result["vitals"]["temperature"] == "FEVER"


def test_triage_fever_alone_is_medium():
    result = triage_patient(heart_rate=85, temperature=103.0, respiratory_rate=22)
    assert result["urgency"] == "MEDIUM"


def test_triage_stable_patient():
    result = triage_patient(heart_rate=85, temperature=101.5, respiratory_rate=22)
    assert result["urgency"] == "LOW"
    assert result["action"] == "Routine monitoring sufficient"
