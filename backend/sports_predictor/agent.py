from google.adk.agents import Agent
from google.adk.tools import google_search

from .tools import get_odds_data, get_live_scores, format_game_cards, format_prediction
from .prompts import SYSTEM_INSTRUCTION

root_agent = Agent(
    name="sports_predictor",
    model="gemini-3.1-pro-preview",
    instruction=SYSTEM_INSTRUCTION,
    description=(
        "SportOracle AI — an elite sports prediction agent that searches the web in real-time, "
        "analyzes hundreds of sources, and delivers data-driven match predictions with confidence "
        "scores, key factors, and full analytical reasoning."
    ),
    tools=[
        google_search,
        get_odds_data,
        get_live_scores,
        format_game_cards,
        format_prediction,
    ],
)
