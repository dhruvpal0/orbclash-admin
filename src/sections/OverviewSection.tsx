import React, { useState } from 'react';
import { Megaphone, RefreshCw, ShieldAlert } from 'lucide-react';
import type { AdminOverview } from '../lib/adminApi';

interface Props {
  overview: AdminOverview;
  onRefresh: () => void;
  onBroadcast: (msg: string, active: boolean) => Promise<void>;
  onToggleMaintenance: (enabled: boolean) => Promise<void>;
}

export const OverviewSection: React.FC<Props> = ({
  overview,
  onRefresh,
  onBroadcast,
  onToggleMaintenance,
}) => {
  const [bannerText, setBannerText] = useState(overview.config.announcementBanner);
  const [busy, setBusy] = useState(false);
  const { kpis } = overview;

  const sendBanner = async (active: boolean) => {
    setBusy(true);
    try {
      await onBroadcast(bannerText, active);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h2>Command Overview</h2>
          <p className="page-sub">
            Live status across Mobile App (React Native), Web Arena, Marketing Website &amp; Socket
            Engine.
          </p>
        </div>
        <div style={{ display: 'flex', gap: 10 }}>
          <span className="badge badge-blue">DB: {kpis.databaseMode}</span>
          <button type="button" className="btn btn-sm" onClick={onRefresh}>
            <RefreshCw size={14} /> Refresh
          </button>
        </div>
      </div>

      <div className="kpi-grid">
        <div className="kpi-card">
          <div className="kpi-label">Online Players</div>
          <div className="kpi-val" style={{ color: '#16a34a' }}>{kpis.onlinePlayers}</div>
        </div>
        <div className="kpi-card">
          <div className="kpi-label">Live Rooms</div>
          <div className="kpi-val" style={{ color: '#2563eb' }}>{kpis.activeRooms}</div>
        </div>
        <div className="kpi-card">
          <div className="kpi-label">Total Players</div>
          <div className="kpi-val">{kpis.totalUsers}</div>
        </div>
        <div className="kpi-card">
          <div className="kpi-label">Premium Members</div>
          <div className="kpi-val" style={{ color: '#7c3aed' }}>{kpis.premiumUsers}</div>
        </div>
        <div className="kpi-card">
          <div className="kpi-label">Active Bots</div>
          <div className="kpi-val">{kpis.enabledBots} / {kpis.totalBots}</div>
        </div>
        <div className="kpi-card">
          <div className="kpi-label">Shop Items</div>
          <div className="kpi-val">{kpis.enabledShopItems}</div>
        </div>
        <div className="kpi-card">
          <div className="kpi-label">Coins in Economy</div>
          <div className="kpi-val" style={{ color: '#d97706' }}>
            {kpis.totalCoinsInEconomy.toLocaleString()}
          </div>
        </div>
        <div className="kpi-card">
          <div className="kpi-label">Total Matches</div>
          <div className="kpi-val">{kpis.totalMatches}</div>
        </div>
      </div>

      <div className="grid-2">
        <div className="card">
          <h3>
            <Megaphone size={17} style={{ verticalAlign: -3, marginRight: 8, color: '#579d2b' }} />
            Live Global Broadcast
          </h3>
          <p className="page-sub" style={{ marginBottom: 12 }}>
            Instantly pushes a banner notification to every connected React Native &amp; Web client.
          </p>
          <div className="field">
            <label>Announcement Banner</label>
            <input
              className="input"
              value={bannerText}
              onChange={(e) => setBannerText(e.target.value)}
              placeholder="e.g. Weekend Double Coins Event is LIVE!"
            />
          </div>
          <div style={{ display: 'flex', gap: 10 }}>
            <button
              type="button"
              className="btn btn-primary"
              disabled={busy}
              onClick={() => sendBanner(true)}
            >
              Broadcast Live
            </button>
            <button
              type="button"
              className="btn"
              disabled={busy}
              onClick={() => sendBanner(false)}
            >
              Hide Banner
            </button>
          </div>
        </div>

        <div className="card">
          <h3>
            <ShieldAlert size={17} style={{ verticalAlign: -3, marginRight: 8, color: '#dc2626' }} />
            Emergency Maintenance Control
          </h3>
          <p className="page-sub" style={{ marginBottom: 14 }}>
            When enabled, new online matchmaking &amp; room creation are paused across all apps.
          </p>
          <div className="switch-row">
            <div>
              <strong>Maintenance Mode</strong>
              <div style={{ fontSize: '0.8rem', color: '#64748b' }}>
                {kpis.maintenanceMode
                  ? 'ACTIVE — Online play is currently paused'
                  : 'OFF — All arenas are open'}
              </div>
            </div>
            <button
              type="button"
              className={`btn btn-sm ${kpis.maintenanceMode ? 'btn-primary' : 'btn-danger'}`}
              onClick={() => onToggleMaintenance(!kpis.maintenanceMode)}
            >
              {kpis.maintenanceMode ? 'Resume Arena' : 'Enable Maintenance'}
            </button>
          </div>
        </div>
      </div>

      <div className="card">
        <h3>Recent Arena Matches</h3>
        <div className="table-wrap">
          <table className="table">
            <thead>
              <tr>
                <th>Room</th>
                <th>Mode</th>
                <th>Matchup</th>
                <th>Plies</th>
                <th>Outcome</th>
                <th>Finished</th>
              </tr>
            </thead>
            <tbody>
              {overview.recentMatches.map((m) => (
                <tr key={m.id}>
                  <td style={{ fontFamily: 'JetBrains Mono, monospace', fontWeight: 700 }}>{m.roomCode}</td>
                  <td><span className="badge badge-gray">{m.gameMode}</span></td>
                  <td>
                    <strong style={{ color: m.winnerIndex === 0 ? '#16a34a' : '#0f172a' }}>
                      {m.player0Name}
                    </strong>{' '}
                    vs{' '}
                    <strong style={{ color: m.winnerIndex === 1 ? '#16a34a' : '#0f172a' }}>
                      {m.player1Name}
                    </strong>
                  </td>
                  <td>{m.totalPlies}</td>
                  <td>{m.winReason ?? 'finished'}</td>
                  <td style={{ color: '#64748b', fontSize: '0.8rem' }}>
                    {new Date(m.finishedAt).toLocaleString()}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
