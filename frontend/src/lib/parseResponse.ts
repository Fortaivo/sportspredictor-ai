export interface GameCard {
  sport: string;
  league: string;
  home_team: string;
  away_team: string;
  date: string;
  venue: string;
  home_logo: string;
  away_logo: string;
  odds_home: string;
  odds_away: string;
  odds_draw: string;
  broadcast: string;
}

export interface PredictionForm {
  last_5: string;
  goals_scored: number;
  goals_conceded: number;
}

export interface KeyFactor {
  factor: string;
  impact: "positive" | "negative" | "neutral";
  description: string;
}

export interface PredictionData {
  match: string;
  sport: string;
  league: string;
  date: string;
  prediction: {
    winner: string;
    confidence: number;
    home_win_pct: number;
    away_win_pct: number;
    draw_pct: number;
  };
  key_factors: KeyFactor[];
  form: {
    home: PredictionForm;
    away: PredictionForm;
  };
  h2h: {
    total_matches: number;
    home_wins: number;
    away_wins: number;
    draws: number;
    last_meeting: string;
  };
  injuries: {
    home: string[];
    away: string[];
  };
  reasoning: string;
  sources: string[];
}

export interface StructuredBlock {
  type: "game_cards" | "prediction";
  cards?: GameCard[];
  data?: PredictionData;
  error?: string;
}

export interface Source {
  title: string;
  uri: string;
}

export interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  text: string;
  structured: StructuredBlock[];
  sources: Source[];
  loading?: boolean;
  toolCalls?: string[];
  timestamp: number;
}

export function parseSSEEvent(
  eventType: string,
  data: string
): {
  type: "message" | "tool_call" | "structured" | "done" | "error";
  payload: Record<string, unknown>;
} {
  try {
    const parsed = JSON.parse(data);
    return { type: eventType as never, payload: parsed };
  } catch {
    return { type: eventType as never, payload: { raw: data } };
  }
}
