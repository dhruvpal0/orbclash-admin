import React, { useState } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import type { BotDifficulty, BotProfile, BotTier } from '@orbclash/shared';

interface Props {
  bots: BotProfile[];
  onCreate: (bot: Partial<BotProfile>) => Promise<void>;
  onUpdate: (id: string, patch: Partial<BotProfile>) => Promise<void>;
  onDelete: (id: string) => Promise<void>;
}

export const BotsSection: React.FC<Props> = ({ bots, onCreate, onUpdate, onDelete }) => {
  const [tierFilter, setTierFilter] = useState<'all' | BotTier>('all');
  const [showNew, setShowNew] = useState(false);
  const [form, setForm] = useState({
    name: '',
    title: '',
    quote: "Let's play a crisp 9×9 match!",
    elo: 1350,
    tier: 'intermediate' as BotTier,
    difficulty: 'tactical' as BotDifficulty,
    avatarEmoji: '🤖',
    avatarColor: '#2563eb',
    isPremium: false,
    isLockedByDefault: false,
  });

  const filtered = bots.filter((b) => tierFilter === 'all' || b.tier === tierFilter);

  return (
    <div>
      <div className="page-header">
        <div>
          <h2>AI Bot Roster ({bots.length} Bots)</h2>
          <p className="page-sub">
            Manage all Beginner, Intermediate &amp; Master bots displayed inside the React Native &amp; Web apps.
          </p>
        </div>
        <div style={{ display: 'flex', gap: 8 }}>
          {(['all', 'beginner', 'intermediate', 'master'] as const).map((t) => (
            <button
              key={t}
              type="button"
              className={`btn btn-sm ${tierFilter === t ? 'btn-primary' : ''}`}
              onClick={() => setTierFilter(t)}
            >
              {t.toUpperCase()}
            </button>
          ))}
          <button type="button" className="btn btn-primary btn-sm" onClick={() => setShowNew(true)}>
            <Plus size={14} /> Add Bot
          </button>
        </div>
      </div>

      <div className="card">
        <div className="table-wrap">
          <table className="table">
            <thead>
              <tr>
                <th>Bot</th>
                <th>Tier / Engine</th>
                <th>ELO</th>
                <th>Access</th>
                <th>Visible</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((b) => (
                <tr key={b.id}>
                  <td>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                      <span
                        style={{
                          width: 34,
                          height: 34,
                          borderRadius: 10,
                          background: b.avatarColor,
                          display: 'grid',
                          placeItems: 'center',
                          fontSize: '1.1rem',
                        }}
                      >
                        {b.avatarEmoji}
                      </span>
                      <div>
                        <strong>{b.name}</strong> · <span style={{ color: '#64748b' }}>{b.title}</span>
                        <div style={{ fontSize: '0.76rem', color: '#64748b' }}>&ldquo;{b.quote}&rdquo;</div>
                      </div>
                    </div>
                  </td>
                  <td>
                    <span className="badge badge-gray">{b.tier}</span>{' '}
                    <span className="badge badge-blue">{b.difficulty}</span>
                  </td>
                  <td>
                    <input
                      type="number"
                      className="input"
                      style={{ width: 88, padding: '5px 8px' }}
                      defaultValue={b.elo}
                      onBlur={(e) => {
                        const val = Number(e.target.value);
                        if (val && val !== b.elo) void onUpdate(b.id, { elo: val });
                      }}
                    />
                  </td>
                  <td>
                    <button
                      type="button"
                      className={`btn btn-sm ${b.isPremium ? 'btn-blue' : ''}`}
                      onClick={() => onUpdate(b.id, { isPremium: !b.isPremium })}
                    >
                      {b.isPremium ? '💎 Premium' : 'Free'}
                    </button>
                  </td>
                  <td>
                    <input
                      type="checkbox"
                      checked={b.enabled}
                      onChange={(e) => onUpdate(b.id, { enabled: e.target.checked })}
                      style={{ width: 18, height: 18, accentColor: '#579d2b' }}
                    />
                  </td>
                  <td>
                    <button
                      type="button"
                      className="btn btn-sm btn-danger"
                      onClick={() => void onDelete(b.id)}
                    >
                      <Trash2 size={13} />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {showNew && (
        <div className="modal-bg" onClick={() => setShowNew(false)}>
          <div className="modal-box" onClick={(e) => e.stopPropagation()}>
            <h3 style={{ marginTop: 0 }}>Create AI Bot Personality</h3>
            <div className="grid-2">
              <div className="field">
                <label>Name</label>
                <input
                  className="input"
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  placeholder="e.g. Kabir"
                />
              </div>
              <div className="field">
                <label>Title</label>
                <input
                  className="input"
                  value={form.title}
                  onChange={(e) => setForm({ ...form, title: e.target.value })}
                  placeholder="e.g. Wall Tactician"
                />
              </div>
              <div className="field">
                <label>ELO</label>
                <input
                  type="number"
                  className="input"
                  value={form.elo}
                  onChange={(e) => setForm({ ...form, elo: Number(e.target.value) })}
                />
              </div>
              <div className="field">
                <label>Tier</label>
                <select
                  className="select"
                  value={form.tier}
                  onChange={(e) => setForm({ ...form, tier: e.target.value as BotTier })}
                >
                  <option value="beginner">Beginner</option>
                  <option value="intermediate">Intermediate</option>
                  <option value="master">Master</option>
                </select>
              </div>
              <div className="field">
                <label>AI Engine</label>
                <select
                  className="select"
                  value={form.difficulty}
                  onChange={(e) => setForm({ ...form, difficulty: e.target.value as BotDifficulty })}
                >
                  <option value="casual">Casual</option>
                  <option value="tactical">Tactical (1-ply)</option>
                  <option value="master">Master (2-ply Alpha-Beta)</option>
                </select>
              </div>
              <div className="field">
                <label>Avatar Emoji</label>
                <input
                  className="input"
                  value={form.avatarEmoji}
                  onChange={(e) => setForm({ ...form, avatarEmoji: e.target.value })}
                />
              </div>
            </div>
            <div className="field">
              <label>Chat Bubble Quote</label>
              <input
                className="input"
                value={form.quote}
                onChange={(e) => setForm({ ...form, quote: e.target.value })}
              />
            </div>
            <div className="switch-row">
              <strong>Premium Exclusive</strong>
              <input
                type="checkbox"
                checked={form.isPremium}
                onChange={(e) => setForm({ ...form, isPremium: e.target.checked })}
              />
            </div>
            <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end', marginTop: 14 }}>
              <button type="button" className="btn" onClick={() => setShowNew(false)}>
                Cancel
              </button>
              <button
                type="button"
                className="btn btn-primary"
                onClick={async () => {
                  if (!form.name.trim()) return;
                  await onCreate(form);
                  setShowNew(false);
                  setForm({ ...form, name: '', title: '' });
                }}
              >
                Create Bot
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
