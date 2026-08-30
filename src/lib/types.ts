export interface User {
  id: number | string;
  username: string;
  created_at: string;
  is_admin: boolean;
}

export interface GameScore {
  id: number | string;
  user_id: number | string;
  score: number;
  result: 'win' | 'loss' | 'tie';
  played_at: string;
}

export type AppScreen = 'main-menu' | 'login' | 'register' | 'game' | 'game-over' | 'score-history' | 'admin';
