"""Test with explicit timeout to diagnose hanging."""
import os
import signal
import sys
from dotenv import load_dotenv

load_dotenv("sports_predictor/.env")

print(f"PROJECT: {os.environ.get('GOOGLE_CLOUD_PROJECT')}")
print(f"LOCATION: {os.environ.get('GOOGLE_CLOUD_LOCATION')}")
print(f"USE_VERTEXAI: {os.environ.get('GOOGLE_GENAI_USE_VERTEXAI')}")

print("\nImporting genai...", flush=True)
from google import genai
from google.genai import types
print("Imported OK", flush=True)

print("Creating client...", flush=True)
client = genai.Client(
    vertexai=True,
    project=os.environ["GOOGLE_CLOUD_PROJECT"],
    location=os.environ.get("GOOGLE_CLOUD_LOCATION", "global"),
)
print("Client created", flush=True)

print("Sending request (timeout 30s)...", flush=True)
import threading

result = [None]
error = [None]

def call_api():
    try:
        r = client.models.generate_content(
            model="gemini-2.5-flash",
            contents="Say hi",
        )
        result[0] = r.text
    except Exception as e:
        error[0] = f"{type(e).__name__}: {e}"

t = threading.Thread(target=call_api)
t.start()
t.join(timeout=30)

if t.is_alive():
    print("TIMEOUT: API call did not complete in 30 seconds", flush=True)
    print("This suggests a network/auth issue with Vertex AI", flush=True)
    sys.exit(1)
elif error[0]:
    print(f"ERROR: {error[0]}", flush=True)
    sys.exit(1)
else:
    print(f"SUCCESS: {result[0]}", flush=True)
