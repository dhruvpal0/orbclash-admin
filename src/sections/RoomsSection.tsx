import React from 'react';
import { RefreshCw, XOctagon } from 'lucide-react';
import type { RoomSnapshot } from '@orbclash/shared';

interface Props {
  rooms: RoomSnapshot[];
  onRefresh: () => void;
  onForceClose: (code: string) => Promise<void>;
}

export const RoomsSection: React.FC<Props> = ({ rooms, onRefresh, onForceClose }) => {
  return (
    <div>
      <div className="page-header">
        <div>
          <h2>Live Multiplayer Rooms ({rooms.length})</h2>
          <p className="page-sub">
            Monitor active Quick Matches, Public Rooms &amp; Private 6-letter lobbies in real time.
          </p>
        </div>
        <button type="button" className="btn btn-sm" onClick={onRefresh}>
          <RefreshCw size={14} /> Refresh Rooms
        </button>
      </div>

      <div className="card">
        {rooms.length === 0 ? (
          <p style={{ margin: 0, color: '#64748b' }}>
            No active multiplayer rooms right now. Create one in the Mobile App or Web Arena to see it live here.
          </p>
        ) : (
          <div className="table-wrap">
            <table className="table">
              <thead>
                <tr>
                  <th>Code</th>
                  <th>Type / Mode</th>
                  <th>Clock</th>
                  <th>Players</th>
                  <th>Moves</th>
                  <th>Status</th>
                  <th>Control</th>
                </tr>
              </thead>
              <tbody>
                {rooms.map((r) => (
                  <tr key={r.code}>
                    <td style={{ fontFamily: 'JetBrains Mono, monospace', fontWeight: 700 }}>{r.code}</td>
                    <td>
                      <span className="badge badge-blue">{r.mode}</span>{' '}
                      <span className="badge badge-gray">{r.gameMode}</span>
                    </td>
                    <td>{r.timeControl.shortLabel} · {r.wallsPerPlayer}w</td>
                    <td>
                      {r.players
                        .filter(Boolean)
                        .map((p) => p!.username)
                        .join(' vs ')}
                    </td>
                    <td>{r.game.history.length}</td>
                    <td>
                      <span
                        className={`badge ${
                          r.status === 'playing'
                            ? 'badge-green'
                            : r.status === 'waiting'
                            ? 'badge-amber'
                            : 'badge-gray'
                        }`}
                      >
                        {r.status}
                      </span>
                    </td>
                    <td>
                      <button
                        type="button"
                        className="btn btn-sm btn-danger"
                        onClick={() => void onForceClose(r.code)}
                      >
                        <XOctagon size={13} /> Force Close
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};
