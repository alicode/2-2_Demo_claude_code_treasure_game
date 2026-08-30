import type { User, GameScore } from './types';
import { getToken } from './token';

const USERS_KEY = 'treasure-game-local-users';
const SCORES_KEY = 'treasure-game-local-scores';

interface StoredUser {
  id: string;
  username: string;
  password_hash: string;
  salt: string;
  created_at: string;
  is_admin: boolean;
}

function toHex(buffer: ArrayBuffer): string {
  return Array.from(new Uint8Array(buffer))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

async function hashPassword(password: string, salt: string): Promise<string> {
  const encoder = new TextEncoder();
  const digest = await crypto.subtle.digest('SHA-256', encoder.encode(`${salt}:${password}`));
  return toHex(digest);
}

function randomSalt(): string {
  return toHex(crypto.getRandomValues(new Uint8Array(16)).buffer);
}

function readUsers(): StoredUser[] {
  try {
    const raw = localStorage.getItem(USERS_KEY);
    return raw ? (JSON.parse(raw) as StoredUser[]) : [];
  } catch {
    return [];
  }
}

function writeUsers(users: StoredUser[]): void {
  localStorage.setItem(USERS_KEY, JSON.stringify(users));
}

function readScores(): GameScore[] {
  try {
    const raw = localStorage.getItem(SCORES_KEY);
    return raw ? (JSON.parse(raw) as GameScore[]) : [];
  } catch {
    return [];
  }
}

function writeScores(scores: GameScore[]): void {
  localStorage.setItem(SCORES_KEY, JSON.stringify(scores));
}

function toPublicUser(u: StoredUser): User {
  return { id: u.id, username: u.username, created_at: u.created_at, is_admin: u.is_admin };
}

function makeToken(user: StoredUser): string {
  const payload = { sub: user.id, username: user.username, is_admin: user.is_admin };
  return btoa(JSON.stringify(payload));
}

function decodeToken(token: string): { sub: string; username: string; is_admin: boolean } | null {
  try {
    return JSON.parse(atob(token));
  } catch {
    return null;
  }
}

let seeded = false;
async function ensureSeeded(): Promise<void> {
  if (seeded) return;
  seeded = true;
  const users = readUsers();
  if (users.some((u) => u.username === 'admin')) return;
  const salt = randomSalt();
  const password_hash = await hashPassword('admin', salt);
  users.push({
    id: crypto.randomUUID(),
    username: 'admin',
    password_hash,
    salt,
    created_at: new Date().toISOString(),
    is_admin: true,
  });
  writeUsers(users);
}

export async function localRegister(
  username: string,
  password: string
): Promise<{ success: boolean; token?: string; user?: User; error?: string }> {
  await ensureSeeded();
  if (!username.trim()) {
    return { success: false, error: '用戶名不能為空' };
  }
  if (password.length < 4) {
    return { success: false, error: '密碼至少需要4個字元' };
  }
  const users = readUsers();
  if (users.some((u) => u.username === username)) {
    return { success: false, error: '用戶名已被使用' };
  }
  const salt = randomSalt();
  const password_hash = await hashPassword(password, salt);
  const newUser: StoredUser = {
    id: crypto.randomUUID(),
    username,
    password_hash,
    salt,
    created_at: new Date().toISOString(),
    is_admin: false,
  };
  users.push(newUser);
  writeUsers(users);
  const token = makeToken(newUser);
  return { success: true, token, user: toPublicUser(newUser) };
}

export async function localLogin(
  username: string,
  password: string
): Promise<{ success: boolean; token?: string; user?: User; error?: string }> {
  await ensureSeeded();
  const users = readUsers();
  const user = users.find((u) => u.username === username);
  if (!user) {
    return { success: false, error: '用戶名不存在' };
  }
  const hash = await hashPassword(password, user.salt);
  if (hash !== user.password_hash) {
    return { success: false, error: '密碼錯誤' };
  }
  const token = makeToken(user);
  return { success: true, token, user: toPublicUser(user) };
}

export async function localMe(): Promise<{ success: boolean; user?: User; error?: string }> {
  await ensureSeeded();
  const token = getToken();
  if (!token) return { success: false, error: '未授權' };
  const decoded = decodeToken(token);
  if (!decoded) return { success: false, error: 'Token 無效' };
  const users = readUsers();
  const user = users.find((u) => u.id === decoded.sub);
  if (!user) return { success: false, error: '用戶不存在' };
  return { success: true, user: toPublicUser(user) };
}

export async function localSaveScore(
  score: number,
  result: 'win' | 'loss' | 'tie'
): Promise<{ success: boolean; error?: string }> {
  const me = await localMe();
  if (!me.success || !me.user) {
    return { success: false, error: '未授權' };
  }
  const scores = readScores();
  scores.push({
    id: crypto.randomUUID(),
    user_id: me.user.id,
    score,
    result,
    played_at: new Date().toISOString(),
  });
  writeScores(scores);
  return { success: true };
}

export async function localGetScores(): Promise<{
  success: boolean;
  scores?: GameScore[];
  error?: string;
}> {
  const me = await localMe();
  if (!me.success || !me.user) {
    return { success: false, error: '未授權' };
  }
  const scores = readScores()
    .filter((s) => s.user_id === me.user!.id)
    .sort((a, b) => (a.played_at < b.played_at ? 1 : -1));
  return { success: true, scores };
}

export async function localAdminListUsers(): Promise<{
  success: boolean;
  users?: User[];
  error?: string;
}> {
  const me = await localMe();
  if (!me.success || !me.user?.is_admin) {
    return { success: false, error: '需要管理者權限' };
  }
  await ensureSeeded();
  const users = readUsers()
    .sort((a, b) => (a.created_at < b.created_at ? -1 : 1))
    .map(toPublicUser);
  return { success: true, users };
}

export async function localAdminDeleteUser(
  userId: string | number
): Promise<{ success: boolean; error?: string }> {
  const me = await localMe();
  if (!me.success || !me.user?.is_admin) {
    return { success: false, error: '需要管理者權限' };
  }
  const id = String(userId);
  if (id === String(me.user.id)) {
    return { success: false, error: '不能刪除自己' };
  }
  const users = readUsers();
  const target = users.find((u) => u.id === id);
  if (!target) {
    return { success: false, error: '用戶不存在' };
  }
  const adminCount = users.filter((u) => u.is_admin).length;
  if (target.is_admin && adminCount <= 1) {
    return { success: false, error: '不能刪除最後一個管理者' };
  }
  writeUsers(users.filter((u) => u.id !== id));
  writeScores(readScores().filter((s) => s.user_id !== id));
  return { success: true };
}

export async function localAdminGetAllScores(): Promise<{
  success: boolean;
  scores?: (GameScore & { username: string })[];
  error?: string;
}> {
  const me = await localMe();
  if (!me.success || !me.user?.is_admin) {
    return { success: false, error: '需要管理者權限' };
  }
  const users = readUsers();
  const scores = readScores()
    .map((s) => {
      const user = users.find((u) => u.id === s.user_id);
      return { ...s, username: user?.username ?? '(已刪除)' };
    })
    .sort((a, b) => (a.played_at < b.played_at ? 1 : -1));
  return { success: true, scores };
}
