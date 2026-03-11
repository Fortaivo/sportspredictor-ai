import json
import os
import uuid
import asyncio
import traceback
from contextlib import asynccontextmanager

from dotenv import load_dotenv
from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware
from sse_starlette.sse import EventSourceResponse

load_dotenv("sports_predictor/.env")

from google import genai
from google.genai import types
from sports_predictor.prompts import SYSTEM_INSTRUCTION
from sports_predictor.tools import (
    get_odds_data,
    get_live_scores,
    format_game_cards,
    format_prediction,
    TOOL_DECLARATIONS,
)

client: genai.Client | None = None
sessions: dict[str, list[types.Content]] = {}

TOOL_HANDLERS = {
    "get_odds_data": get_odds_data,
    "get_live_scores": get_live_scores,
    "format_game_cards": format_game_cards,
    "format_prediction": format_prediction,
}

MODEL = "gemini-2.5-flash"


def create_client() -> genai.Client:
    use_vertex = os.environ.get("GOOGLE_GENAI_USE_VERTEXAI", "").upper() == "TRUE"
    api_key = os.environ.get("GOOGLE_API_KEY", "")

    if use_vertex:
        print(f"[SportOracle] Using Vertex AI — project={os.environ.get('GOOGLE_CLOUD_PROJECT')}")
        return genai.Client(
            vertexai=True,
            project=os.environ.get("GOOGLE_CLOUD_PROJECT", "sportspredictor-ai"),
            location=os.environ.get("GOOGLE_CLOUD_LOCATION", "global"),
        )
    elif api_key and api_key != "YOUR_API_KEY_HERE":
        print("[SportOracle] Using Google AI Studio (API key)")
        return genai.Client(api_key=api_key)
    else:
        raise RuntimeError(
            "No valid API credentials found. Either:\n"
            "  1. Set GOOGLE_API_KEY in .env (get one from https://aistudio.google.com/apikey)\n"
            "  2. Set GOOGLE_GENAI_USE_VERTEXAI=TRUE and run 'gcloud auth application-default login'"
        )


@asynccontextmanager
async def lifespan(app: FastAPI):
    global client
    client = create_client()
    yield


app = FastAPI(title="SportOracle AI API", lifespan=lifespan)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


def execute_tool(name: str, args: dict) -> dict:
    handler = TOOL_HANDLERS.get(name)
    if not handler:
        return {"error": f"Unknown tool: {name}"}
    try:
        return handler(**args)
    except Exception as e:
        return {"error": f"Tool {name} failed: {str(e)}"}


@app.post("/api/chat")
async def chat(request: Request):
    body = await request.json()
    session_id = body.get("session_id") or f"s-{uuid.uuid4().hex[:10]}"
    user_id = body.get("user_id") or f"u-{uuid.uuid4().hex[:8]}"
    message = body.get("message", "")

    if session_id not in sessions:
        sessions[session_id] = []

    history = sessions[session_id]
    history.append(types.Content(role="user", parts=[types.Part.from_text(text=message)]))

    async def event_generator():
        nonlocal history
        try:
            config = types.GenerateContentConfig(
                system_instruction=SYSTEM_INSTRUCTION,
                tools=[
                    types.Tool(google_search=types.GoogleSearch()),
                    types.Tool(function_declarations=TOOL_DECLARATIONS),
                ],
                temperature=1.0,
            )

            max_turns = 10
            for turn in range(max_turns):
                response = await asyncio.to_thread(
                    client.models.generate_content,
                    model=MODEL,
                    contents=history,
                    config=config,
                )

                candidate = response.candidates[0] if response.candidates else None
                if not candidate or not candidate.content:
                    yield {"event": "message", "data": json.dumps({
                        "text": "I couldn't generate a response. Please try again.",
                        "structured": [], "sources": [],
                        "session_id": session_id, "user_id": user_id,
                    })}
                    break

                history.append(candidate.content)

                has_function_calls = any(
                    p.function_call for p in (candidate.content.parts or [])
                )

                if has_function_calls:
                    tool_response_parts = []
                    for part in candidate.content.parts:
                        if part.function_call:
                            fc = part.function_call
                            yield {"event": "tool_call", "data": json.dumps({
                                "tool": fc.name, "status": "calling",
                            })}
                            args = dict(fc.args) if fc.args else {}
                            result = await asyncio.to_thread(execute_tool, fc.name, args)

                            if isinstance(result, dict):
                                resp_type = result.get("type")
                                if resp_type in ("game_cards", "prediction"):
                                    yield {"event": "structured", "data": json.dumps(result)}

                            tool_response_parts.append(types.Part.from_function_response(
                                name=fc.name,
                                response=result,
                            ))

                    history.append(types.Content(
                        role="user",
                        parts=tool_response_parts,
                    ))
                    continue

                text_parts = []
                for part in (candidate.content.parts or []):
                    if part.text:
                        text_parts.append(part.text)

                sources = []
                gm = getattr(candidate, "grounding_metadata", None)
                if gm:
                    for chunk in (getattr(gm, "grounding_chunks", None) or []):
                        web = getattr(chunk, "web", None)
                        if web:
                            sources.append({
                                "title": getattr(web, "title", ""),
                                "uri": getattr(web, "uri", ""),
                            })

                yield {"event": "message", "data": json.dumps({
                    "text": "\n".join(text_parts),
                    "structured": [],
                    "sources": sources,
                    "session_id": session_id,
                    "user_id": user_id,
                })}
                break

            yield {"event": "done", "data": "{}"}

        except Exception as e:
            traceback.print_exc()
            yield {"event": "error", "data": json.dumps({"error": str(e)})}

    return EventSourceResponse(event_generator())


@app.get("/api/health")
async def health():
    return {"status": "ok", "agent": "SportOracle AI", "model": MODEL}


if __name__ == "__main__":
    import uvicorn
    uvicorn.run("server:app", host="0.0.0.0", port=8000, reload=True)
