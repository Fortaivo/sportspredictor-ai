import httpx

with httpx.Client(timeout=120) as client:
    with client.stream("POST", "http://localhost:8000/api/chat", json={
        "session_id": "test-session-3",
        "user_id": "user-3",
        "message": "Hi, what sports can you help me with?"
    }) as response:
        print(f"Status: {response.status_code}")
        for i, line in enumerate(response.iter_lines()):
            print(f"LINE {i}: {line[:300]}")
            if i > 25:
                break
