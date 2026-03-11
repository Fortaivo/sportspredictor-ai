"""Minimal test: genai SDK with google search grounding."""
import os
from dotenv import load_dotenv
load_dotenv("sports_predictor/.env")

from google import genai
from google.genai import types

client = genai.Client(
    vertexai=True,
    project=os.environ["GOOGLE_CLOUD_PROJECT"],
    location=os.environ.get("GOOGLE_CLOUD_LOCATION", "global"),
)

print("Calling gemini-2.5-flash...")
response = client.models.generate_content(
    model="gemini-2.5-flash",
    contents="Say hello in 5 words.",
)
print(f"Response: {response.text}")
print("DONE")
