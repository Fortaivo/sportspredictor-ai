"""Quick test: google-genai SDK with Gemini + Google Search grounding."""
import os
from dotenv import load_dotenv

load_dotenv("sports_predictor/.env")

from google import genai
from google.genai.types import GenerateContentConfig, GoogleSearch, Tool

client = genai.Client(
    vertexai=True,
    project=os.environ["GOOGLE_CLOUD_PROJECT"],
    location=os.environ.get("GOOGLE_CLOUD_LOCATION", "global"),
)

response = client.models.generate_content(
    model="gemini-2.5-flash",
    contents="What Premier League games are this weekend? Give a brief list.",
    config=GenerateContentConfig(
        tools=[Tool(google_search=GoogleSearch())],
    ),
)

print("SUCCESS")
print(response.text[:500])
print("---")
if response.candidates and response.candidates[0].grounding_metadata:
    gm = response.candidates[0].grounding_metadata
    if gm.grounding_chunks:
        print(f"Sources: {len(gm.grounding_chunks)}")
        for c in gm.grounding_chunks[:3]:
            if c.web:
                print(f"  {c.web.title}")
