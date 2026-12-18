import React, { useState } from 'react';
import { Ban, CheckCircle2, Crown, Edit3, Search, Trash2 } from 'lucide-react';
import type { AdminUserRecord } from '../lib/adminApi';

interface Props {
  users: AdminUserRecord[];
  onSearch: (q: string) => void;
  onUpdate: (id: string, patch: Partial<AdminUserRecord>) => Promise<void>;
  onDelete: (id: string) => Promise<void>;
}

export const UsersSection: React.FC<Props> = ({ users, onSearch, onUpdate, onDelete }) => {
  const [query, setQuery] = useState('');
  const [editing, setEditing] = useState<AdminUserRecord | null>(null);

  const submitSearch = (e: React.FormEvent) => {
    e.preventDefault();
    onSearch(query);
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h2>Players &amp; Moderation ({users.length})</h2>
          <p className="page-sub">
            Adjust ELO ratings, grant Coins or Flame Saves, toggle Premium, or suspend players.
          </p>
        </div>
        <form onSubmit={submitSearch} style={{ display: 'flex', gap: 8 }}>
          <input
            className="input"
            style={{ width: 240 }}
            placeholder="Search username or email..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
          <button type="submit" className="btn">
            <Search size={15} /> Search
          </button>
        </form>
      </div>

      <div className="card">
        <div className="table-wrap">
          <table className="table">
            <thead>
              <tr>
                <th>Player</th>
                <th>Role / Plan</th>
                <th>ELO</th>
                <th>Weekly / Monthly</th>
                <th>Coins / Saves</th>
                <th>W / L</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {users.map((u) => (
                <tr key={u.id}>
                  <td>
                    <strong>{u.username}</strong>
                    {u.countryCode && (
                      <span className="badge badge-gray" style={{ marginLeft: 6 }}>
                        {u.countryCode}
                      </span>
                    )}
                    {u.email && (
                      <div style={{ fontSize: '0.76rem', color: '#64748b' }}>{u.email}</div>
                    )}
                  </td>
                  <td>
                    {u.role === 'ADMIN' && <span className="badge badge-red">ADMIN</span>}{' '}
                    {u.isPremium ? (
                      <span className="badge badge-blue">
                        <Crown size={11} /> Premium
                      </span>
                    ) : (
                      <span className="badge badge-gray">Free</span>
                    )}
                  </td>
                  <td style={{ fontFamily: 'JetBrains Mono, monospace', fontWeight: 700 }}>{u.rating}</td>
                  <td style={{ fontFamily: 'JetBrains Mono, monospace', fontSize: '0.82rem' }}>
                    {u.weeklyPoints} / {u.monthlyPoints}
                  </td>
                  <td style={{ fontFamily: 'JetBrains Mono, monospace' }}>
                    🪙 {u.coins} · 🔥 {u.flameSaves}
                  </td>
                  <td>
                    <span style={{ color: '#16a34a', fontWeight: 600 }}>{u.wins}W</span> -{' '}
                    <span style={{ color: '#dc2626' }}>{u.losses}L</span>
                  </td>
                  <td>
                    {u.isBanned ? (
                      <span className="badge badge-red">Banned</span>
                    ) : (
                      <span className="badge badge-green">Active</span>
                    )}
                  </td>
                  <td>
                    <div style={{ display: 'flex', gap: 6 }}>
                      <button
                        type="button"
                        className="btn btn-sm"
                        onClick={() => setEditing({ ...u })}
                        title="Edit player"
                      >
                        <Edit3 size={13} /> Edit
                      </button>
                      <button
                        type="button"
                        className={`btn btn-sm ${u.isBanned ? 'btn-blue' : 'btn-danger'}`}
                        onClick={() => onUpdate(u.id, { isBanned: !u.isBanned })}
                        title={u.isBanned ? 'Unban' : 'Ban'}
                      >
                        {u.isBanned ? <CheckCircle2 size={13} /> : <Ban size={13} />}
                      </button>
                      {u.role !== 'ADMIN' && (
                        <button
                          type="button"
                          className="btn btn-sm btn-danger"
                          onClick={() => {
                            if (confirm(`Delete player "${u.username}" permanently?`)) {
                              void onDelete(u.id);
                            }
                          }}
                          title="Delete player"
                        >
                          <Trash2 size={13} />
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {editing && (
        <div className="modal-bg" onClick={() => setEditing(null)}>
          <div className="modal-box" onClick={(e) => e.stopPropagation()}>
            <h3 style={{ marginTop: 0 }}>Edit Player: {editing.username}</h3>
            <div className="grid-2">
              <div className="field">
                <label>ELO Rating</label>
                <input
                  type="number"
                  className="input"
                  value={editing.rating}
                  onChange={(e) => setEditing({ ...editing, rating: Number(e.target.value) })}
                />
              </div>
              <div className="field">
                <label>Coins Balance</label>
                <input
                  type="number"
                  className="input"
                  value={editing.coins}
                  onChange={(e) => setEditing({ ...editing, coins: Number(e.target.value) })}
                />
              </div>
              <div className="field">
                <label>Flame Saves</label>
                <input
                  type="number"
                  className="input"
                  value={editing.flameSaves}
                  onChange={(e) => setEditing({ ...editing, flameSaves: Number(e.target.value) })}
                />
              </div>
              <div className="field">
                <label>Daily Streak</label>
                <input
                  type="number"
                  className="input"
                  value={editing.streak}
                  onChange={(e) => setEditing({ ...editing, streak: Number(e.target.value) })}
                />
              </div>
              <div className="field">
                <label>Weekly Points</label>
                <input
                  type="number"
                  className="input"
                  value={editing.weeklyPoints}
                  onChange={(e) => setEditing({ ...editing, weeklyPoints: Number(e.target.value) })}
                />
              </div>
              <div className="field">
                <label>Role</label>
                <select
                  className="select"
                  value={editing.role}
                  onChange={(e) =>
                    setEditing({ ...editing, role: e.target.value as 'USER' | 'ADMIN' })
                  }
                >
                  <option value="USER">USER</option>
                  <option value="ADMIN">ADMIN</option>
                </select>
              </div>
            </div>

            <div className="switch-row">
              <strong>Premium Membership</strong>
              <input
                type="checkbox"
                checked={editing.isPremium}
                onChange={(e) => setEditing({ ...editing, isPremium: e.target.checked })}
              />
            </div>
            <div className="switch-row">
              <strong>Account Suspended (Banned)</strong>
              <input
                type="checkbox"
                checked={editing.isBanned}
                onChange={(e) => setEditing({ ...editing, isBanned: e.target.checked })}
              />
            </div>

            <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end', marginTop: 16 }}>
              <button type="button" className="btn" onClick={() => setEditing(null)}>
                Cancel
              </button>
              <button
                type="button"
                className="btn btn-primary"
                onClick={async () => {
                  await onUpdate(editing.id, {
                    rating: editing.rating,
                    coins: editing.coins,
                    flameSaves: editing.flameSaves,
                    streak: editing.streak,
                    weeklyPoints: editing.weeklyPoints,
                    isPremium: editing.isPremium,
                    isBanned: editing.isBanned,
                    role: editing.role,
                  });
                  setEditing(null);
                }}
              >
                Save Changes
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
