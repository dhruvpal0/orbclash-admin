import React, { useEffect, useState } from 'react';
import { Save, Trophy } from 'lucide-react';
import { AppConfig, TIME_CONTROLS, TimeControlId } from '@orbclash/shared';

interface Props {
  config: AppConfig;
  onSave: (patch: Partial<AppConfig>) => Promise<void>;
  onResetSeason: (period: 'weekly' | 'monthly') => Promise<void>;
}

export const ConfigSection: React.FC<Props> = ({ config, onSave, onResetSeason }) => {
  const [draft, setDraft] = useState<AppConfig>(config);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    setDraft(config);
  }, [config]);

  const handleSave = async () => {
    setSaving(true);
    try {
      await onSave(draft);
    } finally {
      setSaving(false);
    }
  };

  const toggleMode = (key: keyof AppConfig['enabledModes']) => {
    setDraft((prev) => ({
      ...prev,
      enabledModes: { ...prev.enabledModes, [key]: !prev.enabledModes[key] },
    }));
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h2>Master Controls, Economy &amp; Seasons</h2>
          <p className="page-sub">
            Changes sync immediately to Mobile App, Web App, Website, and Matchmaking Server.
          </p>
        </div>
        <button type="button" className="btn btn-primary" disabled={saving} onClick={handleSave}>
          <Save size={16} />
          {saving ? 'Saving...' : 'Save & Push Live'}
        </button>
      </div>

      <div className="grid-2">
        {/* Game Mode Switches */}
        <div className="card">
          <h3>Game Mode Master Switches</h3>
          {(
            [
              ['classic_1v1', 'Classic 1v1 (9×9 Head-to-Head)'],
              ['center_rush', 'Center Rush (2–4 Players)'],
              ['race_mode', 'Race Mode (2–4 Players Bottom-to-Top)'],
              ['daily_puzzles', 'Daily Puzzles (3/Day Star Missions)'],
              ['pass_and_play', 'Pass & Play (Local 2–4P)'],
              ['bots', 'AI Bot Sparring Ladder (32 Bots)'],
            ] as const
          ).map(([key, label]) => (
            <div key={key} className="switch-row">
              <span style={{ fontWeight: 600, fontSize: '0.88rem' }}>{label}</span>
              <input
                type="checkbox"
                checked={draft.enabledModes[key]}
                onChange={() => toggleMode(key)}
                style={{ width: 19, height: 19, accentColor: '#579d2b', cursor: 'pointer' }}
              />
            </div>
          ))}
        </div>

        {/* Rules & Maintenance */}
        <div className="card">
          <h3>Global Rules &amp; Maintenance</h3>
          <div className="field">
            <label>App Display Name</label>
            <input
              className="input"
              value={draft.appName}
              onChange={(e) => setDraft({ ...draft, appName: e.target.value })}
            />
          </div>
          <div className="grid-2">
            <div className="field">
              <label>Default Walls / Player</label>
              <input
                type="number"
                className="input"
                min={4}
                max={14}
                value={draft.rules.defaultWalls}
                onChange={(e) =>
                  setDraft({
                    ...draft,
                    rules: { ...draft.rules, defaultWalls: Number(e.target.value) || 10 },
                  })
                }
              />
            </div>
            <div className="field">
              <label>Default Quick Match Clock</label>
              <select
                className="select"
                value={draft.rules.defaultTimeControl}
                onChange={(e) =>
                  setDraft({
                    ...draft,
                    rules: { ...draft.rules, defaultTimeControl: e.target.value as TimeControlId },
                  })
                }
              >
                {Object.values(TIME_CONTROLS).map((tc) => (
                  <option key={tc.id} value={tc.id}>
                    {tc.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="switch-row">
            <span style={{ fontWeight: 600, fontSize: '0.88rem' }}>Allow Quick Emoji Reactions</span>
            <input
              type="checkbox"
              checked={draft.rules.allowEmojiReactions}
              onChange={(e) =>
                setDraft({
                  ...draft,
                  rules: { ...draft.rules, allowEmojiReactions: e.target.checked },
                })
              }
              style={{ width: 19, height: 19, accentColor: '#579d2b' }}
            />
          </div>

          <div className="switch-row">
            <span style={{ fontWeight: 600, fontSize: '0.88rem' }}>
              Live AI Matchmaking Agents (Counted Online &amp; 3s Fallback)
            </span>
            <input
              type="checkbox"
              checked={draft.rules.aiAgentsEnabled !== false}
              onChange={(e) =>
                setDraft({
                  ...draft,
                  rules: { ...draft.rules, aiAgentsEnabled: e.target.checked },
                })
              }
              style={{ width: 19, height: 19, accentColor: '#579d2b' }}
            />
          </div>

          <div className="grid-2" style={{ marginTop: 10 }}>
            <div className="field">
              <label>Online AI Agent Pool (0–20)</label>
              <input
                type="number"
                className="input"
                min={0}
                max={20}
                value={draft.rules.aiAgentCount ?? 20}
                onChange={(e) =>
                  setDraft({
                    ...draft,
                    rules: {
                      ...draft.rules,
                      aiAgentCount: Math.max(0, Math.min(20, Number(e.target.value) || 0)),
                    },
                  })
                }
              />
            </div>
            <div className="field">
              <label>AI Fallback Wait (seconds)</label>
              <input
                type="number"
                className="input"
                min={2}
                max={30}
                value={Math.round((draft.rules.aiFallbackDelayMs ?? 3000) / 1000)}
                onChange={(e) =>
                  setDraft({
                    ...draft,
                    rules: {
                      ...draft.rules,
                      aiFallbackDelayMs: Math.max(2000, (Number(e.target.value) || 3) * 1000),
                    },
                  })
                }
              />
            </div>
          </div>

          <div className="field" style={{ marginTop: 10 }}>
            <label>Maintenance Message</label>
            <input
              className="input"
              value={draft.maintenanceMessage}
              onChange={(e) => setDraft({ ...draft, maintenanceMessage: e.target.value })}
            />
          </div>
        </div>
      </div>

      {/* Economy & Premium Pricing */}
      <div className="card">
        <h3>Coins Economy &amp; Premium Subscription Plans</h3>
        <div className="grid-3">
          <div className="field">
            <label>Starting Coins (New Account)</label>
            <input
              type="number"
              className="input"
              value={draft.economy.startingCoins}
              onChange={(e) =>
                setDraft({
                  ...draft,
                  economy: { ...draft.economy, startingCoins: Number(e.target.value) || 0 },
                })
              }
            />
          </div>
          <div className="field">
            <label>Match Win Reward (Coins)</label>
            <input
              type="number"
              className="input"
              value={draft.economy.winRewardCoins}
              onChange={(e) =>
                setDraft({
                  ...draft,
                  economy: { ...draft.economy, winRewardCoins: Number(e.target.value) || 0 },
                })
              }
            />
          </div>
          <div className="field">
            <label>Match Participation Reward (Coins)</label>
            <input
              type="number"
              className="input"
              value={draft.economy.lossRewardCoins}
              onChange={(e) =>
                setDraft({
                  ...draft,
                  economy: { ...draft.economy, lossRewardCoins: Number(e.target.value) || 0 },
                })
              }
            />
          </div>
          <div className="field">
            <label>Premium Monthly Price (INR ₹)</label>
            <input
              type="number"
              className="input"
              value={draft.economy.premiumMonthlyPriceInr}
              onChange={(e) =>
                setDraft({
                  ...draft,
                  economy: { ...draft.economy, premiumMonthlyPriceInr: Number(e.target.value) || 0 },
                })
              }
            />
          </div>
          <div className="field">
            <label>Premium Yearly Price (INR ₹)</label>
            <input
              type="number"
              className="input"
              value={draft.economy.premiumYearlyPriceInr}
              onChange={(e) =>
                setDraft({
                  ...draft,
                  economy: { ...draft.economy, premiumYearlyPriceInr: Number(e.target.value) || 0 },
                })
              }
            />
          </div>
          <div className="field">
            <label>Monthly Premium Coins Gift</label>
            <input
              type="number"
              className="input"
              value={draft.economy.premiumMonthlyOrbsGrant}
              onChange={(e) =>
                setDraft({
                  ...draft,
                  economy: { ...draft.economy, premiumMonthlyOrbsGrant: Number(e.target.value) || 0 },
                })
              }
            />
          </div>
        </div>
      </div>

      {/* Leaderboard Seasons */}
      <div className="card">
        <h3>
          <Trophy size={17} style={{ verticalAlign: -3, marginRight: 8, color: '#eab308' }} />
          Leaderboard Seasons &amp; Prize Pools
        </h3>
        <div className="grid-3">
          <div className="field">
            <label>Season Title</label>
            <input
              className="input"
              value={draft.leaderboard.seasonName}
              onChange={(e) =>
                setDraft({
                  ...draft,
                  leaderboard: { ...draft.leaderboard, seasonName: e.target.value },
                })
              }
            />
          </div>
          <div className="field">
            <label>Weekly Prize Pool (Coins)</label>
            <input
              type="number"
              className="input"
              value={draft.leaderboard.weeklyPrizePoolOrbs}
              onChange={(e) =>
                setDraft({
                  ...draft,
                  leaderboard: {
                    ...draft.leaderboard,
                    weeklyPrizePoolOrbs: Number(e.target.value) || 0,
                  },
                })
              }
            />
          </div>
          <div className="field">
            <label>Monthly Prize Pool (Coins)</label>
            <input
              type="number"
              className="input"
              value={draft.leaderboard.monthlyPrizePoolOrbs}
              onChange={(e) =>
                setDraft({
                  ...draft,
                  leaderboard: {
                    ...draft.leaderboard,
                    monthlyPrizePoolOrbs: Number(e.target.value) || 0,
                  },
                })
              }
            />
          </div>
        </div>

        <div style={{ display: 'flex', gap: 10, marginTop: 6, flexWrap: 'wrap' }}>
          <button type="button" className="btn btn-blue" onClick={() => onResetSeason('weekly')}>
            Award Weekly Prizes &amp; Reset Sprint
          </button>
          <button type="button" className="btn btn-blue" onClick={() => onResetSeason('monthly')}>
            Award Monthly Prizes &amp; Reset Season
          </button>
        </div>
      </div>
    </div>
  );
};
