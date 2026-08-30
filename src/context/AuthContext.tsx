import { createContext, useContext, useEffect, useState } from 'react';
import type { ReactNode } from 'react';
import type { User, GameScore } from '../lib/types';
import {
  getToken,
  setToken,
  clearToken,
  apiMe,
  apiLogin,
  apiRegister,
  apiSaveScore,
  apiGetScores,
} from '../lib/api';

interface AuthContextValue {
  currentUser: User | null;
  isGuest: boolean;
  isAdmin: boolean;
  isDbReady: boolean;
  login(username: string, password: string): Promise<{ success: boolean; error?: string }>;
  register(username: string, password: string): Promise<{ success: boolean; error?: string }>;
  logout(): void;
  saveScore(score: number, result: 'win' | 'loss' | 'tie'): Promise<void>;
  getScoreHistory(): GameScore[];
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [scoreCache, setScoreCache] = useState<GameScore[]>([]);
  const [isDbReady, setIsDbReady] = useState(false);

  async function loadScores() {
    const result = await apiGetScores();
    if (result.success && result.scores) {
      setScoreCache(result.scores);
    }
  }

  useEffect(() => {
    const token = getToken();
    if (!token) {
      setIsDbReady(true);
      return;
    }
    apiMe().then(async (result) => {
      if (result.success && result.user) {
        setCurrentUser(result.user);
        await loadScores();
      } else {
        clearToken();
      }
      setIsDbReady(true);
    });
  }, []);

  async function login(username: string, password: string) {
    const result = await apiLogin(username, password);
    if (result.success && result.user && result.token) {
      setToken(result.token);
      setCurrentUser(result.user);
      await loadScores();
      return { success: true };
    }
    return { success: false, error: result.error };
  }

  async function register(username: string, password: string) {
    const result = await apiRegister(username, password);
    if (result.success && result.user && result.token) {
      setToken(result.token);
      setCurrentUser(result.user);
      setScoreCache([]);
      return { success: true };
    }
    return { success: false, error: result.error };
  }

  function logout() {
    clearToken();
    setCurrentUser(null);
    setScoreCache([]);
  }

  async function saveScore(score: number, result: 'win' | 'loss' | 'tie'): Promise<void> {
    if (!currentUser) return;
    const res = await apiSaveScore(score, result);
    if (res.success) {
      await loadScores();
    }
  }

  function getScoreHistory(): GameScore[] {
    return scoreCache;
  }

  return (
    <AuthContext.Provider
      value={{
        currentUser,
        isGuest: !currentUser,
        isAdmin: !!currentUser?.is_admin,
        isDbReady,
        login,
        register,
        logout,
        saveScore,
        getScoreHistory,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
