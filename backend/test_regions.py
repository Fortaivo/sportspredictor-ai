"""Test multiple regions and approaches."""
import os
import threading
from dotenv import load_dotenv
load_dotenv("sports_predictor/.env")

from google import genai

def test_region(location):
    print(f"\nTesting {location}...", flush=True)
    result = [None]
    error = [None]

    def call():
        try:
            c = genai.Client(
                vertexai=True,
                project=os.environ["GOOGLE_CLOUD_PROJECT"],
                location=location,
            )
            r = c.models.generate_content(model="gemini-2.5-flash", contents="Say hi")
            result[0] = r.text[:50]
        except Exception as e:
            error[0] = f"{type(e).__name__}: {e}"

    t = threading.Thread(target=call)
    t.start()
    t.join(timeout=20)

    if t.is_alive():
        print(f"  {location}: TIMEOUT (20s)", flush=True)
    elif error[0]:
        print(f"  {location}: ERROR - {error[0]}", flush=True)
    else:
        print(f"  {location}: SUCCESS - {result[0]}", flush=True)

for loc in ["us-central1", "global", "us-east1"]:
    test_region(loc)

print("\nDone.", flush=True)
