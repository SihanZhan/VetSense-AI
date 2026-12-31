"""Rule-based triage logic for VetSense.

Each vital sign is graded on its own, then the grades are combined into an
overall urgency level (HIGH / MEDIUM / LOW).
"""

ACTIONS = {
    "HIGH": "IMMEDIATE veterinary attention required",
    "MEDIUM": "Monitor closely, veterinary assessment needed",
    "LOW": "Routine monitoring sufficient",
}


def assess_heart_rate(heart_rate, species="dog"):
    """
    Determines if a heart rate is normal, elevated, or critical.

    Parameters:
        heart_rate (int): Beats per minute
        species (str): "cat" or "dog". A healthy cat's heart beats much faster.

    Returns:
        str: "NORMAL", "ELEVATED", or "CRITICAL"
    """
    elevated, critical = (220, 240) if species == "cat" else (100, 140)
    if heart_rate > critical:
        return "CRITICAL"
    elif heart_rate > elevated:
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


def triage_patient(
    heart_rate=None, temperature=None, respiratory_rate=None, species="dog"
):
    """
    Combine the vital signs into an overall urgency.

    Vitals that were not measured are None and are skipped. For species other
    than "cat" and "dog" no vitals are graded, because normal ranges vary too much.
    """
    if species not in ("cat", "dog"):
        heart_rate = temperature = respiratory_rate = None

    hr_status = None if heart_rate is None else assess_heart_rate(heart_rate, species)
    temp_status = None if temperature is None else assess_temperature(temperature)
    resp_status = (
        None if respiratory_rate is None else assess_respiratory_rate(respiratory_rate)
    )

    statuses = (hr_status, temp_status, resp_status)

    if "CRITICAL" in statuses:
        urgency = "HIGH"
    elif "ELEVATED" in statuses or "FEVER" in statuses:
        urgency = "MEDIUM"
    else:
        urgency = "LOW"

    return {
        "urgency": urgency,
        "action": ACTIONS[urgency],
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
