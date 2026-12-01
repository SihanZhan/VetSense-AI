"""Rule-based triage logic for VetSense.

Each vital sign is graded on its own, then the grades are combined into an
overall urgency level (HIGH / MEDIUM / LOW).
"""


def assess_heart_rate(heart_rate):
    """
    Determines if a heart rate is normal, elevated, or critical.

    Parameters:
        heart_rate (int): Beats per minute

    Returns:
        str: "NORMAL", "ELEVATED", or "CRITICAL"
    """
    if heart_rate > 140:
        return "CRITICAL"
    elif heart_rate > 100:
        return "ELEVATED"
    else:
        return "NORMAL"


def assess_temperature(temperature):
    """
    Determines if body temperature is normal, fever, or critical.

    Parameters:
        temperature (float): Temperature in Fahrenheit

    Returns:
        str: "NORMAL", "FEVER", or "CRITICAL"
    """
    if temperature > 104:
        return "CRITICAL"
    elif temperature > 102.5:
        return "FEVER"
    else:
        return "NORMAL"


def assess_respiratory_rate(respiratory_rate):
    """
    Determines if a respiratory rate is normal, elevated, or critical.

    Parameters:
        respiratory_rate (int): Breaths per minute

    Returns:
        str: "NORMAL", "ELEVATED", or "CRITICAL"
    """
    if respiratory_rate > 40:
        return "CRITICAL"
    elif respiratory_rate > 30:
        return "ELEVATED"
    else:
        return "NORMAL"


def triage_patient(heart_rate, temperature, respiratory_rate):
    hr_status = assess_heart_rate(heart_rate)
    temp_status = assess_temperature(temperature)
    resp_status = assess_respiratory_rate(respiratory_rate)

    statuses = (hr_status, temp_status, resp_status)

    if "CRITICAL" in statuses:
        urgency = "HIGH"
        action = "IMMEDIATE veterinary attention required"
    elif "ELEVATED" in statuses or "FEVER" in statuses:
        urgency = "MEDIUM"
        action = "Monitor closely, veterinary assessment needed"
    else:
        urgency = "LOW"
        action = "Routine monitoring sufficient"

    return {
        "urgency": urgency,
        "action": action,
        "vitals": {
            "heart_rate": hr_status,
            "temperature": temp_status,
            "respiratory_rate": resp_status,
        },
    }


def _print_assessment(label, patient):
    print(f"\n {label}:")
    print(f" Urgency: {patient['urgency']}")
    print(f" Action: {patient['action']}")
    print(f" Heart Rate: {patient['vitals']['heart_rate']}")
    print(f" Temperature: {patient['vitals']['temperature']}")
    print(f" Respiratory: {patient['vitals']['respiratory_rate']}")


if __name__ == "__main__":
    # Manual demo: run `python backend/triage_logic.py`.
    # Automated checks live in tests/test_triage_logic.py.
    print("=" * 50)
    print("COMPLETE TRIAGE ASSESSMENT")
    print("=" * 50)

    _print_assessment(
        "Patient 1 (Critical)",
        triage_patient(heart_rate=165, temperature=105.2, respiratory_rate=45),
    )
    _print_assessment(
        "Patient 2 (Medium)",
        triage_patient(heart_rate=115, temperature=103.0, respiratory_rate=25),
    )
    _print_assessment(
        "Patient 3 (Stable)",
        triage_patient(heart_rate=85, temperature=101.5, respiratory_rate=22),
    )
