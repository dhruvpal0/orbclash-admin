import type { AppConfig, BotProfile, DailyPuzzle, RoomSnapshot, ShopItem } from '@orbclash/shared';

export const PRODUCTION_API_URL = 'https://orbclash-backend.onrender.com';
export const API_URL = import.meta.env.VITE_API_URL ?? PRODUCTION_API_URL;

export interface AdminUserRecord {
  id: string;
  username: string;
  email: string | null;
  role: 'USER' | 'ADMIN';
  rating: number;
  peakRating: number;
  weeklyPoints: number;
  monthlyPoints: number;
  wins: number;
  losses: number;
  gamesPlayed: number;
  coins: number;
  flameSaves: number;
  isPremium: boolean;
  streak: number;
  countryCode: string | null;
  isBanned: boolean;
  createdAt: string;
}

export interface AdminOverview {
  kpis: {
    onlinePlayers: number;
    activeRooms: number;
    totalUsers: number;
    premiumUsers: number;
    bannedUsers: number;
    totalCoinsInEconomy: number;
    totalMatches: number;
    enabledBots: number;
    totalBots: number;
    enabledShopItems: number;
    activePuzzles: number;
    databaseMode: string;
    maintenanceMode: boolean;
  };
  config: AppConfig;
  activeRooms: RoomSnapshot[];
  recentMatches: Array<{
    id: string;
    roomCode: string;
    mode: string;
    gameMode: string;
    timeControl: string;
    player0Name: string;
    player1Name: string;
    winnerIndex: number | null;
    winReason: string | null;
    totalPlies: number;
    finishedAt: string;
  }>;
}

async function req<T>(path: string, token: string, init?: RequestInit): Promise<T> {
  const res = await fetch(`${API_URL}${path}`, {
    ...init,
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
      ...(init?.headers ?? {}),
    },
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error ?? `Request failed (${res.status})`);
  return data as T;
}

export async function adminLogin(username: string, password: string) {
  const res = await fetch(`${API_URL}/api/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ username, password }),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error ?? 'Login failed');
  if (data.user?.role !== 'ADMIN') {
    throw new Error('Access denied: This account does not have Administrator privileges.');
  }
  return data as { user: AdminUserRecord; token: string };
}

export const adminApi = {
  getOverview: (token: string) => req<AdminOverview>('/api/admin/overview', token),
  updateConfig: (token: string, patch: Partial<AppConfig>) =>
    req<{ config: AppConfig }>('/api/admin/config', token, {
      method: 'PUT',
      body: JSON.stringify(patch),
    }),
  broadcast: (token: string, message: string, active: boolean) =>
    req<{ ok: boolean; config: AppConfig }>('/api/admin/broadcast', token, {
      method: 'POST',
      body: JSON.stringify({ message, active }),
    }),
  getRooms: (token: string) => req<{ rooms: RoomSnapshot[] }>('/api/admin/rooms', token),
  forceCloseRoom: (token: string, code: string, reason: string) =>
    req<{ ok: boolean }>(`/api/admin/rooms/${encodeURIComponent(code)}`, token, {
      method: 'DELETE',
      body: JSON.stringify({ reason }),
    }),
  getUsers: (token: string, search = '') =>
    req<{ users: AdminUserRecord[] }>(
      `/api/admin/users?search=${encodeURIComponent(search)}`,
      token
    ),
  updateUser: (token: string, id: string, patch: Partial<AdminUserRecord>) =>
    req<{ user: AdminUserRecord }>(`/api/admin/users/${encodeURIComponent(id)}`, token, {
      method: 'PATCH',
      body: JSON.stringify(patch),
    }),
  deleteUser: (token: string, id: string) =>
    req<{ ok: boolean }>(`/api/admin/users/${encodeURIComponent(id)}`, token, {
      method: 'DELETE',
    }),
  getBots: (token: string) => req<{ bots: BotProfile[] }>('/api/admin/bots', token),
  createBot: (token: string, bot: Partial<BotProfile>) =>
    req<{ bot: BotProfile }>('/api/admin/bots', token, {
      method: 'POST',
      body: JSON.stringify(bot),
    }),
  updateBot: (token: string, id: string, patch: Partial<BotProfile>) =>
    req<{ bot: BotProfile }>(`/api/admin/bots/${encodeURIComponent(id)}`, token, {
      method: 'PATCH',
      body: JSON.stringify(patch),
    }),
  deleteBot: (token: string, id: string) =>
    req<{ ok: boolean }>(`/api/admin/bots/${encodeURIComponent(id)}`, token, {
      method: 'DELETE',
    }),
  getShop: (token: string) => req<{ items: ShopItem[] }>('/api/admin/shop', token),
  createShopItem: (token: string, item: Partial<ShopItem>) =>
    req<{ item: ShopItem }>('/api/admin/shop', token, {
      method: 'POST',
      body: JSON.stringify(item),
    }),
  updateShopItem: (token: string, id: string, patch: Partial<ShopItem>) =>
    req<{ item: ShopItem }>(`/api/admin/shop/${encodeURIComponent(id)}`, token, {
      method: 'PATCH',
      body: JSON.stringify(patch),
    }),
  deleteShopItem: (token: string, id: string) =>
    req<{ ok: boolean }>(`/api/admin/shop/${encodeURIComponent(id)}`, token, {
      method: 'DELETE',
    }),
  getPuzzles: (token: string, dateKey?: string) =>
    req<{ puzzles: DailyPuzzle[]; todayDateKey: string; todayIds: string[] }>(
      `/api/admin/puzzles${dateKey ? `?date=${encodeURIComponent(dateKey)}` : ''}`,
      token
    ),
  createPuzzle: (token: string, puzzle: DailyPuzzle) =>
    req<{ puzzle: DailyPuzzle }>('/api/admin/puzzles', token, {
      method: 'POST',
      body: JSON.stringify(puzzle),
    }),
  updatePuzzle: (token: string, id: string, patch: Partial<DailyPuzzle>) =>
    req<{ puzzle: DailyPuzzle }>(`/api/admin/puzzles/${encodeURIComponent(id)}`, token, {
      method: 'PATCH',
      body: JSON.stringify(patch),
    }),
  deletePuzzle: (token: string, id: string) =>
    req<{ ok: boolean }>(`/api/admin/puzzles/${encodeURIComponent(id)}`, token, {
      method: 'DELETE',
    }),
  resetLeaderboard: (token: string, period: 'weekly' | 'monthly') =>
    req<{ ok: boolean; rewardedCount: number; prizePoolOrbs: number }>(
      '/api/admin/leaderboard/reset',
      token,
      {
        method: 'POST',
        body: JSON.stringify({ period }),
      }
    ),
};
