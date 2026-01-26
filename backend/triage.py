import os
from dotenv import load_dotenv
from anthropic import Anthropic

load_dotenv() # loads API key into memory
api_key = os.getenv("ANTHROPIC_API_KEY") # Takes the API key from memory and uses it
client = Anthropic(api_key=api_key) 


def triage_patient(heart_rate, temperature, breathing_rate):
    '''sends patient vitals to Claude for triage assessment
    '''

    messages = ({"role":"user", "content": "..."})
    prompt = f"I have a patient with the following vitals: {heart_rate} bpm, Temperature: {temperature}F, Breathing rate {breathing_rate} breaths per min. Please assess if this requires urgent care"