"""Manual check that your Gemini API key works. Makes one real API call."""

from triage import AIUnavailableError, ai_triage_patient

if __name__ == "__main__":
    try:
        result = ai_triage_patient("cat", "chewed a lily leaf, vomited twice")
    except AIUnavailableError as error:
        raise SystemExit(f"Error: {error}")
    print("Success! Gemini responded:")
    print(f"Urgency: {result['urgency']}")
    print(f"Reasoning: {result['reasoning']}")
