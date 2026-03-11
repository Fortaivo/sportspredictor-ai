"""Quick test to verify the ADK agent works end-to-end."""
import asyncio
import os
from dotenv import load_dotenv

load_dotenv("sports_predictor/.env")

async def main():
    from google.adk.runners import InMemoryRunner
    from google.genai.types import Content, Part
    from sports_predictor.agent import root_agent

    runner = InMemoryRunner(agent=root_agent, app_name="sports_predictor")
    runner.auto_create_session = True

    user_content = Content(
        role="user",
        parts=[Part.from_text(text="Hi, what sports can you help with?")],
    )

    print("Starting agent run...")
    try:
        async for event in runner.run_async(
            user_id="test-user",
            session_id="test-session",
            new_message=user_content,
        ):
            print(f"Event author: {event.author}")
            print(f"  is_final_response: {event.is_final_response()}")
            if event.content and event.content.parts:
                for part in event.content.parts:
                    if part.text:
                        print(f"  TEXT: {part.text[:200]}")
                    if part.function_call:
                        print(f"  FUNC_CALL: {part.function_call.name}")
                    if part.function_response:
                        print(f"  FUNC_RESP: {part.function_response.name}")
            if event.actions:
                print(f"  ACTIONS: escalate={event.actions.escalate}")
            print("---")
    except Exception as e:
        print(f"ERROR: {type(e).__name__}: {e}")

asyncio.run(main())
