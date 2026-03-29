export interface User {
  id: number;
  username: string;
  created_at: string;
}

export interface GameScore {
  id: number;
  user_id: number;
  score: number;
  result: 'win' | 'loss' | 'tie';
  played_at: string;
}

export type AppScreen = 'main-menu' | 'login' | 'register' | 'game' | 'game-over' | 'score-history';
