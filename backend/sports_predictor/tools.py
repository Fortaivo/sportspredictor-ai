import json
import httpx
import os

from google.genai import types

TOOL_DECLARATIONS = [
    types.FunctionDeclaration(
        name="get_odds_data",
        description=(
            "Fetches current betting odds for a specific matchup from the Odds API. "
            "Use sport keys like 'soccer_epl', 'basketball_nba', 'americanfootball_nfl', 'baseball_mlb'."
        ),
        parameters=types.Schema(
            type="OBJECT",
            properties={
                "sport": types.Schema(type="STRING", description="Sport key, e.g. 'soccer_epl', 'basketball_nba'"),
                "team_a": types.Schema(type="STRING", description="First team name"),
                "team_b": types.Schema(type="STRING", description="Second team name"),
            },
            required=["sport", "team_a", "team_b"],
        ),
    ),
    types.FunctionDeclaration(
        name="get_live_scores",
        description=(
            "Fetches current/recent live scores and schedules from ESPN. "
            "Sport examples: 'football', 'basketball', 'soccer', 'baseball', 'hockey'. "
            "League examples: 'nfl', 'nba', 'eng.1' (Premier League), 'esp.1' (La Liga), 'mlb', 'nhl'."
        ),
        parameters=types.Schema(
            type="OBJECT",
            properties={
                "sport": types.Schema(type="STRING", description="Sport name"),
                "league": types.Schema(type="STRING", description="League abbreviation"),
            },
            required=["sport", "league"],
        ),
    ),
    types.FunctionDeclaration(
        name="format_game_cards",
        description=(
            "Formats game data into structured JSON for the frontend to render as visual game cards. "
            "ALWAYS use this tool when presenting upcoming games or schedules. "
            "Pass a JSON string with an array of game objects, each with: sport, league, home_team, "
            "away_team, date, venue, home_logo, away_logo, odds_home, odds_away, odds_draw, broadcast."
        ),
        parameters=types.Schema(
            type="OBJECT",
            properties={
                "games_json": types.Schema(type="STRING", description="JSON array of game objects"),
            },
            required=["games_json"],
        ),
    ),
    types.FunctionDeclaration(
        name="format_prediction",
        description=(
            "Formats match prediction data into structured JSON for the frontend analytics display. "
            "ALWAYS use this tool when presenting a match prediction. "
            "Pass a JSON string with prediction object containing: match, sport, league, date, "
            "prediction (winner, confidence, home_win_pct, away_win_pct, draw_pct), "
            "key_factors array, form object, h2h object, injuries object, reasoning, sources array."
        ),
        parameters=types.Schema(
            type="OBJECT",
            properties={
                "prediction_json": types.Schema(type="STRING", description="JSON prediction object"),
            },
            required=["prediction_json"],
        ),
    ),
]


def get_odds_data(sport: str, team_a: str, team_b: str) -> dict:
    """Fetches current betting odds for a specific matchup from the Odds API.

    Use this tool when you need real betting odds data for a game.
    The sport parameter should be a key like 'soccer_epl', 'basketball_nba',
    'americanfootball_nfl', 'baseball_mlb', 'icehockey_nhl', 'tennis_atp', 'mma_mixed_martial_arts'.

    Args:
        sport: The sport key for the Odds API (e.g., 'soccer_epl', 'basketball_nba').
        team_a: Name of the first team.
        team_b: Name of the second team.

    Returns:
        dict: Odds data including moneyline, spreads and bookmaker info, or error.
    """
    api_key = os.environ.get("ODDS_API_KEY", "")
    if not api_key:
        return {
            "status": "unavailable",
            "message": f"Odds API key not configured. Searched for {team_a} vs {team_b} in {sport}. "
                       "Use Google Search to find current odds instead.",
        }

    try:
        url = f"https://api.the-odds-api.com/v4/sports/{sport}/odds"
        params = {
            "apiKey": api_key,
            "regions": "us,eu",
            "markets": "h2h,spreads,totals",
            "oddsFormat": "american",
        }
        with httpx.Client(timeout=10) as client:
            resp = client.get(url, params=params)
            resp.raise_for_status()
            data = resp.json()

        team_a_lower = team_a.lower()
        team_b_lower = team_b.lower()
        for game in data:
            home = game.get("home_team", "").lower()
            away = game.get("away_team", "").lower()
            if (team_a_lower in home or team_a_lower in away) and (
                team_b_lower in home or team_b_lower in away
            ):
                bookmakers = []
                for bm in game.get("bookmakers", [])[:5]:
                    markets = {}
                    for market in bm.get("markets", []):
                        outcomes = {
                            o["name"]: o.get("price") for o in market.get("outcomes", [])
                        }
                        markets[market["key"]] = outcomes
                    bookmakers.append({"name": bm["title"], "markets": markets})
                return {
                    "status": "success",
                    "home_team": game["home_team"],
                    "away_team": game["away_team"],
                    "commence_time": game.get("commence_time", ""),
                    "bookmakers": bookmakers,
                }

        return {
            "status": "not_found",
            "message": f"No odds found for {team_a} vs {team_b} in {sport}. "
                       "The match may not be listed yet. Use Google Search for odds.",
        }
    except Exception as e:
        return {
            "status": "error",
            "message": f"Error fetching odds: {str(e)}. Use Google Search for odds instead.",
        }


def get_live_scores(sport: str, league: str) -> dict:
    """Fetches current/recent live scores and schedules from ESPN's public API.

    Use this tool to get real-time scores for currently playing or recently completed games.

    Args:
        sport: The sport name (e.g., 'football', 'basketball', 'baseball', 'hockey', 'soccer').
        league: The league abbreviation (e.g., 'nfl', 'nba', 'mlb', 'nhl', 'eng.1' for Premier League, 'usa.1' for MLS).

    Returns:
        dict: Live scores data with events, or error message.
    """
    sport_map = {
        "football": "football",
        "american football": "football",
        "basketball": "basketball",
        "baseball": "baseball",
        "hockey": "hockey",
        "soccer": "soccer",
        "ice hockey": "hockey",
    }

    league_map = {
        "nfl": ("football", "nfl"),
        "nba": ("basketball", "nba"),
        "mlb": ("baseball", "mlb"),
        "nhl": ("hockey", "nhl"),
        "eng.1": ("soccer", "eng.1"),
        "premier league": ("soccer", "eng.1"),
        "epl": ("soccer", "eng.1"),
        "la liga": ("soccer", "esp.1"),
        "esp.1": ("soccer", "esp.1"),
        "serie a": ("soccer", "ita.1"),
        "ita.1": ("soccer", "ita.1"),
        "bundesliga": ("soccer", "ger.1"),
        "ger.1": ("soccer", "ger.1"),
        "ligue 1": ("soccer", "fra.1"),
        "fra.1": ("soccer", "fra.1"),
        "mls": ("soccer", "usa.1"),
        "usa.1": ("soccer", "usa.1"),
        "champions league": ("soccer", "uefa.champions"),
        "ucl": ("soccer", "uefa.champions"),
        "liga mx": ("soccer", "mex.1"),
        "mex.1": ("soccer", "mex.1"),
    }

    league_lower = league.lower().strip()
    sport_lower = sport.lower().strip()

    if league_lower in league_map:
        espn_sport, espn_league = league_map[league_lower]
    else:
        espn_sport = sport_map.get(sport_lower, sport_lower)
        espn_league = league_lower

    try:
        url = f"https://site.api.espn.com/apis/site/v2/sports/{espn_sport}/{espn_league}/scoreboard"
        with httpx.Client(timeout=10) as client:
            resp = client.get(url)
            resp.raise_for_status()
            data = resp.json()

        events = []
        for event in data.get("events", [])[:15]:
            competitions = event.get("competitions", [{}])
            comp = competitions[0] if competitions else {}
            competitors = comp.get("competitors", [])

            teams = []
            for c in competitors:
                team_info = c.get("team", {})
                teams.append({
                    "name": team_info.get("displayName", "Unknown"),
                    "abbreviation": team_info.get("abbreviation", ""),
                    "score": c.get("score", ""),
                    "home_away": c.get("homeAway", ""),
                    "logo": team_info.get("logo", ""),
                })

            status = event.get("status", {}).get("type", {})
            events.append({
                "name": event.get("name", ""),
                "date": event.get("date", ""),
                "venue": comp.get("venue", {}).get("fullName", ""),
                "status": status.get("description", ""),
                "status_detail": status.get("detail", ""),
                "teams": teams,
            })

        return {
            "status": "success",
            "sport": espn_sport,
            "league": espn_league,
            "event_count": len(events),
            "events": events,
        }
    except Exception as e:
        return {
            "status": "error",
            "message": f"Error fetching scores for {sport}/{league}: {str(e)}. "
                       "Use Google Search to find current scores.",
        }


def format_game_cards(games_json: str) -> dict:
    """Formats game data into structured JSON that the frontend renders as visual game cards.

    ALWAYS use this tool when presenting upcoming games or schedules to the user.
    Pass a JSON string with an array of game objects.

    Each game object should have:
    - sport: Sport name (e.g., "Soccer", "Basketball")
    - league: League name (e.g., "Premier League", "NBA")
    - home_team: Home team name
    - away_team: Away team name
    - date: Game date and time (ISO format or human readable)
    - venue: Stadium/arena name (if known)
    - home_logo: URL to home team logo (if known, otherwise empty)
    - away_logo: URL to away team logo (if known, otherwise empty)
    - odds_home: Home team odds (if known, otherwise empty)
    - odds_away: Away team odds (if known, otherwise empty)
    - odds_draw: Draw odds for soccer (if applicable, otherwise empty)
    - broadcast: TV/streaming info (if known, otherwise empty)

    Args:
        games_json: A JSON string containing an array of game objects.

    Returns:
        dict: Structured response with type 'game_cards' for frontend rendering.
    """
    try:
        games = json.loads(games_json)
        if not isinstance(games, list):
            games = [games]
        return {
            "type": "game_cards",
            "cards": games,
        }
    except json.JSONDecodeError:
        return {
            "type": "game_cards",
            "cards": [],
            "error": "Failed to parse game data. Please try again.",
        }


def format_prediction(prediction_json: str) -> dict:
    """Formats match prediction data into structured JSON for the frontend analytics display.

    ALWAYS use this tool when presenting a match prediction/analysis to the user.
    Pass a JSON string with the prediction object.

    The prediction object should have:
    - match: String like "Team A vs Team B"
    - sport: Sport name
    - league: League name
    - date: Match date
    - prediction: Object with:
        - winner: Predicted winner name (or "Draw")
        - confidence: Number 0-100 representing confidence percentage
        - home_win_pct: Home win probability (0-100)
        - away_win_pct: Away win probability (0-100)
        - draw_pct: Draw probability (0-100, mainly for soccer)
    - key_factors: Array of objects with { factor: string, impact: "positive"|"negative"|"neutral", description: string }
    - form: Object with:
        - home: Object { last_5: string like "WWDLW", goals_scored: number, goals_conceded: number }
        - away: Object { last_5: string like "LWWDL", goals_scored: number, goals_conceded: number }
    - h2h: Object with { total_matches: number, home_wins: number, away_wins: number, draws: number, last_meeting: string }
    - injuries: Object with:
        - home: Array of strings (injured/suspended players)
        - away: Array of strings (injured/suspended players)
    - reasoning: String with the full analytical reasoning and narrative
    - sources: Array of source URLs used in the analysis

    Args:
        prediction_json: A JSON string containing the prediction object.

    Returns:
        dict: Structured response with type 'prediction' for frontend rendering.
    """
    try:
        prediction = json.loads(prediction_json)
        return {
            "type": "prediction",
            "data": prediction,
        }
    except json.JSONDecodeError:
        return {
            "type": "prediction",
            "data": None,
            "error": "Failed to parse prediction data. Please try again.",
        }
