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


# Test the function
print("Testing heart rate assessment:")
print(f"Heart rate 80: {assess_heart_rate(80)}")
print(f"Heart rate 120: {assess_heart_rate(120)}")
print(f"Heart rate 160: {assess_heart_rate(160)}")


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


# Test the temperature function
print("\nTesting temperature assessment:")
print(f"Temp 101.0°F: {assess_temperature(101.0)}")
print(f"Temp 103.0°F: {assess_temperature(103.0)}")
print(f"Temp 105.5°F: {assess_temperature(105.5)}")


def triage_patient(heart_rate, temperature, respiratory_rate):
    hr_status = assess_heart_rate(heart_rate)
    temp_status = assess_temperature(temperature)

    if respiratory_rate > 40:
        resp_status = "CRITICAL"
    elif respiratory_rate > 30:
        resp_status = "ELEVATED"
    else:
        resp_status = "NORMAL"


    if "CRITICAL" in hr_status or "CRITICAL" \
        in temp_status or "CRITICAL" in resp_status:
        urgency = 'HIGH'
        action = "IMMEDIATE veterinary attention required"

    elif "ELEVATED" in hr_status or "FEVER" in temp_status or \
    "ELEVATED" in resp_status:
        urgency = "MEDIUM"
        action = "Monitor closely, veterinary assessment needed"
    else:
        urgency = "LOW"
        action = "Routine monitoring suffiecient"

    
    return {
        "urgency":urgency,
        "action": action,
        "vitals": {
            "heart_rate": hr_status,
            "temperature": temp_status,
            "respiratory_rate": resp_status
        }

    }

print("\n" + "=" * 50)
print("COMPLETE TRIAGE ASSESSMENT")
print("=" * 50)


#Test Case 1: Critical Patient
patient1 = triage_patient(heart_rate=165, temperature= 105.2, respiratory_rate=45)
print("\n Patient 1 (Critical):")
print(f" Urgency: {patient1['urgency']}")
print(f" Action: {patient1["action"]}")
print(f" Heart Rate: {patient1["vitals"]["heart_rate"]}")
print(f" Temperature: {patient1["vitals"]["temperature"]}")
print(f" Respiratory: {patient1["vitals"]["respiratory_rate"]}")

#Test Case 2: Medium Priority Patient
patient2 = triage_patient(heart_rate=115, temperature= 103.0, respiratory_rate=25)
print("\n Patient 2 (Medium):")
print(f" Urgency: {patient2["urgency"]}")
print(f" Action: {patient2["action"]}")
print(f" Heart Rate: {patient2["vitals"]["heart_rate"]}")
print(f" Temperature: {patient2["vitals"]["temperature"]}")
print(f" Respiratory: {patient2["vitals"]["respiratory_rate"]}")

#Test Case 3: Stable Patient
patient3 = triage_patient(heart_rate=85, temperature= 101.5, respiratory_rate=22)
print("\n Patient 3 (Stable):")
print(f" Urgency: {patient3["urgency"]}")
print(f" Action {patient3["action"]}")
print(f" Heart Rate: {patient3["vitals"]["heart_rate"]}")
print(f" Temperature: {patient3["vitals"]["temperature"]}")
print(f" Respiratory: {patient3["vitals"]["respiratory_rate"]} ")