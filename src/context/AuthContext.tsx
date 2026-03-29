import { createContext, useContext, useEffect, useState } from 'react';
import { initDatabase, createUser, findUserByUsername, findUserPasswordHash, saveGameScore, getScoresByUserId } from '../lib/db';
import { hashPassword } from '../lib/crypto';
import type { User, GameScore } from '../lib/types';

interface AuthContextValue {
  currentUser: User | null;
  isGuest: boolean;
  isDbReady: boolean;
  login: (username: string, password: string) => Promise<{ success: boolean; error?: string }>;
  register: (username: string, password: string) => Promise<{ success: boolean; error?: string }>;
  logout: () => void;
  saveScore: (score: number, result: 'win' | 'loss' | 'tie') => void;
  getScoreHistory: () => GameScore[];
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [isDbReady, setIsDbReady] = useState(false);

  useEffect(() => {
    initDatabase().then(() => setIsDbReady(true));
  }, []);

  async function login(username: string, password: string) {
    const hash = await hashPassword(password);
    const storedHash = findUserPasswordHash(username);
    if (!storedHash) return { success: false, error: '用戶名不存在' };
    if (storedHash !== hash) return { success: false, error: '密碼錯誤' };
    const user = findUserByUsername(username);
    setCurrentUser(user);
    return { success: true };
  }

  async function register(username: string, password: string) {
    if (!username.trim()) return { success: false, error: '用戶名不能為空' };
    if (password.length < 4) return { success: false, error: '密碼至少需要4個字元' };
    const existing = findUserByUsername(username);
    if (existing) return { success: false, error: '用戶名已被使用' };
    try {
      const hash = await hashPassword(password);
      createUser(username, hash);
      const user = findUserByUsername(username);
      setCurrentUser(user);
      return { success: true };
    } catch {
      return { success: false, error: '註冊失敗，請再試一次' };
    }
  }

  function logout() {
    setCurrentUser(null);
  }

  function saveScore(score: number, result: 'win' | 'loss' | 'tie') {
    if (!currentUser) return;
    saveGameScore(currentUser.id, score, result);
  }

  function getScoreHistory(): GameScore[] {
    if (!currentUser) return [];
    return getScoresByUserId(currentUser.id);
  }

  return (
    <AuthContext.Provider value={{
      currentUser,
      isGuest: !currentUser,
      isDbReady,
      login,
      register,
      logout,
      saveScore,
      getScoreHistory,
    }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}
