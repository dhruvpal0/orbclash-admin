import React, { useCallback, useEffect, useState } from 'react';
import {
  Bot,
  LayoutDashboard,
  LogOut,
  Puzzle,
  Radio,
  Settings,
  ShoppingBag,
  Users,
} from 'lucide-react';
import type { AppConfig, BotProfile, DailyPuzzle, RoomSnapshot, ShopItem } from '@orbclash/shared';
import { getDailyDateKey } from '@orbclash/shared';
import { adminApi, adminLogin, AdminOverview, AdminUserRecord } from './lib/adminApi';
import { BotsSection } from './sections/BotsSection';
import { ConfigSection } from './sections/ConfigSection';
import { OverviewSection } from './sections/OverviewSection';
import { PuzzlesSection } from './sections/PuzzlesSection';
import { RoomsSection } from './sections/RoomsSection';
import { ShopSection } from './sections/ShopSection';
import { UsersSection } from './sections/UsersSection';

type TabId = 'overview' | 'config' | 'rooms' | 'users' | 'bots' | 'shop' | 'puzzles';
const ADMIN_TOKEN_KEY = 'orbclash_admin_token';

export const App: React.FC = () => {
  const [token, setToken] = useState<string | null>(() => localStorage.getItem(ADMIN_TOKEN_KEY));
  const [username, setUsername] = useState('admin');
  const [password, setPassword] = useState('OrbClashAdmin2026!');
  const [loginError, setLoginError] = useState<string | null>(null);
  const [loggingIn, setLoggingIn] = useState(false);

  const [tab, setTab] = useState<TabId>('overview');
  const [overview, setOverview] = useState<AdminOverview | null>(null);
  const [users, setUsers] = useState<AdminUserRecord[]>([]);
  const [bots, setBots] = useState<BotProfile[]>([]);
  const [shopItems, setShopItems] = useState<ShopItem[]>([]);
  const [puzzles, setPuzzles] = useState<DailyPuzzle[]>([]);
  const [todayDateKey, setTodayDateKey] = useState<string>(() => getDailyDateKey());
  const [todayPuzzleIds, setTodayPuzzleIds] = useState<string[]>([]);
  const [rooms, setRooms] = useState<RoomSnapshot[]>([]);
  const [toast, setToast] = useState<{ text: string; isError?: boolean } | null>(null);

  const notify = useCallback((text: string, isError = false) => {
    setToast({ text, isError });
    setTimeout(() => setToast(null), 3200);
  }, []);

  const loadAll = useCallback(async (authToken: string) => {
    try {
      const today = getDailyDateKey();
      const [ov, u, b, s, p, r] = await Promise.all([
        adminApi.getOverview(authToken),
        adminApi.getUsers(authToken),
        adminApi.getBots(authToken),
        adminApi.getShop(authToken),
        adminApi.getPuzzles(authToken, today),
        adminApi.getRooms(authToken),
      ]);
      setOverview(ov);
      setUsers(u.users);
      setBots(b.bots);
      setShopItems(s.items);
      setPuzzles(p.puzzles);
      setTodayDateKey(p.todayDateKey || today);
      setTodayPuzzleIds(p.todayIds ?? []);
      setRooms(r.rooms);
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Session expired';
      if (msg.toLowerCase().includes('token') || msg.toLowerCase().includes('auth')) {
        localStorage.removeItem(ADMIN_TOKEN_KEY);
        setToken(null);
      } else {
        notify(msg, true);
      }
    }
  }, [notify]);

  useEffect(() => {
    if (token) void loadAll(token);
  }, [token, loadAll]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError(null);
    setLoggingIn(true);
    try {
      const res = await adminLogin(username, password);
      localStorage.setItem(ADMIN_TOKEN_KEY, res.token);
      setToken(res.token);
    } catch (err) {
      setLoginError(err instanceof Error ? err.message : 'Login failed.');
    } finally {
      setLoggingIn(false);
    }
  };

  if (!token) {
    return (
      <div className="login-shell">
        <div className="login-card">
          <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 14 }}>
            <svg width="36" height="36" viewBox="0 0 64 64" fill="none">
              <rect width="64" height="64" rx="16" fill="#111827" />
              <rect x="29" y="10" width="6" height="44" rx="3" fill="#F59E0B" />
              <circle cx="17" cy="42" r="9.5" fill="#2563EB" />
              <circle cx="47" cy="22" r="9.5" fill="#EF4444" />
            </svg>
            <div>
              <h1 style={{ margin: 0, fontFamily: 'Space Grotesk, sans-serif', fontSize: '1.35rem' }}>
                OrbClash Admin
              </h1>
              <div style={{ fontSize: '0.8rem', color: '#64748b' }}>Master Control Panel</div>
            </div>
          </div>

          <p style={{ fontSize: '0.88rem', color: '#64748b', margin: '0 0 20px' }}>
            Sign in with your Administrator credentials to manage players, live rooms, AI bots,
            shop items, daily puzzles, and global settings.
          </p>

          <form onSubmit={handleLogin}>
            <div className="field">
              <label>Admin Username</label>
              <input
                className="input"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                required
              />
            </div>
            <div className="field">
              <label>Password</label>
              <input
                type="password"
                className="input"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
            </div>

            {loginError && (
              <div
                style={{
                  padding: '10px 12px',
                  borderRadius: 10,
                  background: '#fef2f2',
                  color: '#b91c1c',
                  fontSize: '0.84rem',
                  marginBottom: 14,
                }}
              >
                {loginError}
              </div>
            )}

            <button
              type="submit"
              className="btn btn-primary"
              style={{ width: '100%', padding: '12px' }}
              disabled={loggingIn}
            >
              {loggingIn ? 'Authenticating...' : 'Enter Master Control Panel'}
            </button>
          </form>
        </div>
      </div>
    );
  }

  const navItems: Array<{ id: TabId; label: string; icon: React.ReactNode }> = [
    { id: 'overview', label: 'Overview', icon: <LayoutDashboard size={17} /> },
    { id: 'config', label: 'Master Controls', icon: <Settings size={17} /> },
    { id: 'rooms', label: `Live Rooms (${rooms.length})`, icon: <Radio size={17} /> },
    { id: 'users', label: `Players (${users.length})`, icon: <Users size={17} /> },
    { id: 'bots', label: `AI Bots (${bots.length})`, icon: <Bot size={17} /> },
    { id: 'shop', label: `Shop & Items (${shopItems.length})`, icon: <ShoppingBag size={17} /> },
    { id: 'puzzles', label: `Daily Puzzles (${puzzles.length})`, icon: <Puzzle size={17} /> },
  ];

  return (
    <div className="admin-layout">
      <aside className="sidebar">
        <div className="sidebar-brand">
          <svg width="28" height="28" viewBox="0 0 64 64" fill="none">
            <rect width="64" height="64" rx="14" fill="#1E293B" />
            <rect x="29" y="10" width="6" height="44" rx="3" fill="#F59E0B" />
            <circle cx="17" cy="42" r="9.5" fill="#2563EB" />
            <circle cx="47" cy="22" r="9.5" fill="#EF4444" />
          </svg>
          <div>
            <h1>OrbClash</h1>
            <div style={{ fontSize: '0.7rem', color: '#94a3b8' }}>ADMIN CONTROL</div>
          </div>
        </div>

        {navItems.map((item) => (
          <button
            key={item.id}
            type="button"
            className={`nav-item ${tab === item.id ? 'active' : ''}`}
            onClick={() => setTab(item.id)}
          >
            {item.icon}
            {item.label}
          </button>
        ))}

        <div style={{ marginTop: 'auto', paddingTop: 16 }}>
          <button
            type="button"
            className="nav-item"
            onClick={() => {
              localStorage.removeItem(ADMIN_TOKEN_KEY);
              setToken(null);
            }}
          >
            <LogOut size={17} />
            Sign Out
          </button>
        </div>
      </aside>

      <main className="main-area">
        {!overview ? (
          <p style={{ color: '#64748b' }}>Loading live OrbClash telemetry...</p>
        ) : (
          <>
            {tab === 'overview' && (
              <OverviewSection
                overview={overview}
                onRefresh={() => void loadAll(token)}
                onBroadcast={async (msg, active) => {
                  await adminApi.broadcast(token, msg, active);
                  await loadAll(token);
                  notify(active ? 'Live announcement broadcast sent!' : 'Banner hidden.');
                }}
                onToggleMaintenance={async (enabled) => {
                  await adminApi.updateConfig(token, { maintenanceMode: enabled });
                  await loadAll(token);
                  notify(enabled ? 'Maintenance mode ENABLED.' : 'Maintenance mode disabled.');
                }}
              />
            )}

            {tab === 'config' && (
              <ConfigSection
                config={overview.config}
                onSave={async (patch: Partial<AppConfig>) => {
                  await adminApi.updateConfig(token, patch);
                  await loadAll(token);
                  notify('Master configuration saved & pushed live to all clients!');
                }}
                onResetSeason={async (period) => {
                  const res = await adminApi.resetLeaderboard(token, period);
                  await loadAll(token);
                  notify(
                    `${period.toUpperCase()} reset complete! Rewarded ${res.rewardedCount} top players.`
                  );
                }}
              />
            )}

            {tab === 'rooms' && (
              <RoomsSection
                rooms={rooms}
                onRefresh={async () => {
                  const r = await adminApi.getRooms(token);
                  setRooms(r.rooms);
                }}
                onForceClose={async (code) => {
                  await adminApi.forceCloseRoom(token, code, 'Closed by OrbClash Admin');
                  await loadAll(token);
                  notify(`Room ${code} closed.`);
                }}
              />
            )}

            {tab === 'users' && (
              <UsersSection
                users={users}
                onSearch={async (q) => {
                  const res = await adminApi.getUsers(token, q);
                  setUsers(res.users);
                }}
                onUpdate={async (id, patch) => {
                  await adminApi.updateUser(token, id, patch);
                  await loadAll(token);
                  notify('Player updated.');
                }}
                onDelete={async (id) => {
                  await adminApi.deleteUser(token, id);
                  await loadAll(token);
                  notify('Player deleted.');
                }}
              />
            )}

            {tab === 'bots' && (
              <BotsSection
                bots={bots}
                onCreate={async (b) => {
                  await adminApi.createBot(token, b);
                  await loadAll(token);
                  notify('New AI bot added to roster!');
                }}
                onUpdate={async (id, patch) => {
                  await adminApi.updateBot(token, id, patch);
                  await loadAll(token);
                  notify('Bot updated.');
                }}
                onDelete={async (id) => {
                  await adminApi.deleteBot(token, id);
                  await loadAll(token);
                  notify('Bot removed.');
                }}
              />
            )}

            {tab === 'shop' && (
              <ShopSection
                items={shopItems}
                onCreate={async (item) => {
                  await adminApi.createShopItem(token, item);
                  await loadAll(token);
                  notify('Shop item added!');
                }}
                onUpdate={async (id, patch) => {
                  await adminApi.updateShopItem(token, id, patch);
                  await loadAll(token);
                  notify('Shop item updated.');
                }}
                onDelete={async (id) => {
                  await adminApi.deleteShopItem(token, id);
                  await loadAll(token);
                  notify('Shop item deleted.');
                }}
              />
            )}

            {tab === 'puzzles' && (
              <PuzzlesSection
                puzzles={puzzles}
                todayDateKey={todayDateKey}
                todayIds={todayPuzzleIds}
                onCreate={async (pz) => {
                  await adminApi.createPuzzle(token, pz);
                  await loadAll(token);
                  notify('Daily puzzle created!');
                }}
                onUpdate={async (id, patch) => {
                  await adminApi.updatePuzzle(token, id, patch);
                  await loadAll(token);
                  notify('Daily puzzle updated.');
                }}
                onDelete={async (id) => {
                  await adminApi.deletePuzzle(token, id);
                  await loadAll(token);
                  notify('Daily puzzle deleted.');
                }}
              />
            )}
          </>
        )}
      </main>

      {toast && <div className={`toast ${toast.isError ? 'error' : ''}`}>{toast.text}</div>}
    </div>
  );
};
