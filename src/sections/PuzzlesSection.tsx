import React, { useState } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import { createInitialGameState, DailyPuzzle } from '@orbclash/shared';

interface Props {
  puzzles: DailyPuzzle[];
  todayDateKey: string;
  todayIds: string[];
  onCreate: (puzzle: DailyPuzzle) => Promise<void>;
  onUpdate: (id: string, patch: Partial<DailyPuzzle>) => Promise<void>;
  onDelete: (id: string) => Promise<void>;
}

export const PuzzlesSection: React.FC<Props> = ({
  puzzles,
  todayDateKey,
  todayIds,
  onCreate,
  onUpdate,
  onDelete,
}) => {
  const [showNew, setShowNew] = useState(false);
  const [filterMode, setFilterMode] = useState<'all' | 'today'>('all');
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('Reach the top goal row in 1 winning leap!');
  const [hint, setHint] = useState('Tap the winning goal square.');
  const [solutions, setSolutions] = useState('e9');
  const [rewardCoins, setRewardCoins] = useState(75);
  const [difficulty, setDifficulty] = useState<'easy' | 'medium' | 'hard'>('medium');
  const [scheduleDate, setScheduleDate] = useState<string>('rotation');

  const todaySet = new Set(todayIds);
  const visiblePuzzles =
    filterMode === 'today' ? puzzles.filter((pz) => todaySet.has(pz.id)) : puzzles;

  const handleCreate = async () => {
    if (!title.trim()) return;
    const state = createInitialGameState(10, 'classic_1v1', 2);
    state.players[0].position = { row: 1, col: 4 };
    state.players[1].position = { row: 5, col: 4 };

    await onCreate({
      id: `puzzle-${Date.now()}`,
      title: title.trim(),
      description: description.trim(),
      difficulty,
      rewardCoins,
      activeDate: scheduleDate.trim() || 'rotation',
      enabled: true,
      initialState: state,
      hint: hint.trim(),
      solutionNotations: solutions
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean),
    });
    setShowNew(false);
    setTitle('');
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h2>Daily Puzzles Rotation Pool ({puzzles.length})</h2>
          <p className="page-sub">
            4 fresh puzzles rotate automatically every midnight ({todayDateKey}). Pin a date (YYYY-MM-DD) or set &ldquo;rotation&rdquo; to cycle automatically.
          </p>
        </div>
        <div style={{ display: 'flex', gap: 8 }}>
          <button
            type="button"
            className={`btn btn-sm ${filterMode === 'today' ? 'btn-primary' : ''}`}
            onClick={() => setFilterMode((m) => (m === 'today' ? 'all' : 'today'))}
          >
            {filterMode === 'today'
              ? `Showing Today (${todayIds.length})`
              : `Filter Today's ${todayIds.length}`}
          </button>
          <button type="button" className="btn btn-primary btn-sm" onClick={() => setShowNew(true)}>
            <Plus size={14} /> New Daily Puzzle
          </button>
        </div>
      </div>

      <div className="grid-2">
        {visiblePuzzles.map((pz) => {
          const isToday = todaySet.has(pz.id);
          return (
            <div
              key={pz.id}
              className="card"
              style={isToday ? { borderColor: '#22c55e', boxShadow: '0 0 0 1px #22c55e33' } : undefined}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
                <div>
                  <h3 style={{ margin: 0 }}>{pz.title}</h3>
                  {isToday && (
                    <span className="badge badge-green" style={{ marginTop: 4 }}>
                      ★ LIVE TODAY
                    </span>
                  )}{' '}
                  <span className="badge badge-amber" style={{ marginTop: 4 }}>{pz.difficulty}</span>{' '}
                  <span className="badge badge-green">🪙 {pz.rewardCoins}</span>
                </div>
                <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                  <label style={{ fontSize: '0.8rem', display: 'flex', gap: 5, alignItems: 'center' }}>
                    <input
                      type="checkbox"
                      checked={pz.enabled}
                      onChange={(e) => onUpdate(pz.id, { enabled: e.target.checked })}
                    />
                    Active
                  </label>
                  <button
                    type="button"
                    className="btn btn-sm btn-danger"
                    onClick={() => void onDelete(pz.id)}
                  >
                    <Trash2 size={13} />
                  </button>
                </div>
              </div>
              <p style={{ fontSize: '0.86rem', color: '#475569', margin: '0 0 10px' }}>{pz.description}</p>
              <div style={{ fontSize: '0.8rem', color: '#64748b', marginBottom: 10 }}>
                <strong>Hint:</strong> {pz.hint}
              </div>
              <div className="grid-2" style={{ gap: 8 }}>
                <div className="field" style={{ marginBottom: 0 }}>
                  <label>Accepted Moves</label>
                  <input
                    className="input"
                    defaultValue={pz.solutionNotations.join(', ')}
                    onBlur={(e) => {
                      const next = e.target.value
                        .split(',')
                        .map((s) => s.trim())
                        .filter(Boolean);
                      if (next.length) void onUpdate(pz.id, { solutionNotations: next });
                    }}
                  />
                </div>
                <div className="field" style={{ marginBottom: 0 }}>
                  <label>Reward Coins</label>
                  <input
                    type="number"
                    className="input"
                    defaultValue={pz.rewardCoins}
                    onBlur={(e) => void onUpdate(pz.id, { rewardCoins: Number(e.target.value) || 50 })}
                  />
                </div>
              </div>
              <div className="field" style={{ marginTop: 8, marginBottom: 0 }}>
                <label>Schedule (rotation OR YYYY-MM-DD)</label>
                <div style={{ display: 'flex', gap: 6 }}>
                  <input
                    className="input"
                    defaultValue={pz.activeDate}
                    onBlur={(e) =>
                      void onUpdate(pz.id, { activeDate: e.target.value.trim() || 'rotation' })
                    }
                  />
                  <button
                    type="button"
                    className="btn btn-sm"
                    onClick={() => void onUpdate(pz.id, { activeDate: todayDateKey })}
                  >
                    Pin Today
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {showNew && (
        <div className="modal-bg" onClick={() => setShowNew(false)}>
          <div className="modal-box" onClick={(e) => e.stopPropagation()}>
            <h3 style={{ marginTop: 0 }}>Create Daily Puzzle</h3>
            <div className="field">
              <label>Title</label>
              <input className="input" value={title} onChange={(e) => setTitle(e.target.value)} placeholder="e.g. Endgame Gate" />
            </div>
            <div className="field">
              <label>Description</label>
              <textarea className="textarea" rows={2} value={description} onChange={(e) => setDescription(e.target.value)} />
            </div>
            <div className="grid-2">
              <div className="field">
                <label>Difficulty</label>
                <select className="select" value={difficulty} onChange={(e) => setDifficulty(e.target.value as 'easy' | 'medium' | 'hard')}>
                  <option value="easy">Easy</option>
                  <option value="medium">Medium</option>
                  <option value="hard">Hard</option>
                </select>
              </div>
              <div className="field">
                <label>Reward Coins</label>
                <input type="number" className="input" value={rewardCoins} onChange={(e) => setRewardCoins(Number(e.target.value))} />
              </div>
            </div>
            <div className="field">
              <label>Accepted Solution Notations (e.g. e9, d9)</label>
              <input className="input" value={solutions} onChange={(e) => setSolutions(e.target.value)} />
            </div>
            <div className="field">
              <label>Schedule (&ldquo;rotation&rdquo; OR specific YYYY-MM-DD date)</label>
              <div style={{ display: 'flex', gap: 8 }}>
                <input className="input" value={scheduleDate} onChange={(e) => setScheduleDate(e.target.value)} />
                <button type="button" className="btn btn-sm" onClick={() => setScheduleDate(todayDateKey)}>
                  Today ({todayDateKey})
                </button>
                <button type="button" className="btn btn-sm" onClick={() => setScheduleDate('rotation')}>
                  Auto Rotate
                </button>
              </div>
            </div>
            <div className="field">
              <label>Hint Text</label>
              <input className="input" value={hint} onChange={(e) => setHint(e.target.value)} />
            </div>
            <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end' }}>
              <button type="button" className="btn" onClick={() => setShowNew(false)}>Cancel</button>
              <button type="button" className="btn btn-primary" onClick={handleCreate}>Create Puzzle</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
