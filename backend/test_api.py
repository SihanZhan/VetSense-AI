# coding the utf-8

"""
Testing to see if our API key works before integrating the triage

"""
import os
from dotenv import load_dotenv
from anthropic import Anthropic

# Load environment variables from .env file

load_dotenv()

api_key = os.getenv("ANTHROPIC_API_KEY")

if api_key:
    print("api key found")
    print(f"key starts with: {api_key[:20]}...")


    client = Anthropic(api_key=api_key)

    try:
        message = client.messages.create(
            model = "claude-sonnet-4-20250514",
            max_tokens = 200,
            messages = [{"role": "user", "content": "Tell me a joke about Dogs"}]
        )
        response_text = message.content[0].text

        print("Sucess! Claude Responded:")
        print(response_text)
    except Exception as e:
        print(f"Error: {e}")

else:
    print("No API key was found")