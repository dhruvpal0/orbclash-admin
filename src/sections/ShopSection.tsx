import React, { useState } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import type { ShopCategory, ShopItem } from '@orbclash/shared';

interface Props {
  items: ShopItem[];
  onCreate: (item: Partial<ShopItem>) => Promise<void>;
  onUpdate: (id: string, patch: Partial<ShopItem>) => Promise<void>;
  onDelete: (id: string) => Promise<void>;
}

const CATS: Array<'all' | ShopCategory> = [
  'all',
  'orbs',
  'walls',
  'boards',
  'cards',
  'avatars',
  'frames',
  'saves',
];

export const ShopSection: React.FC<Props> = ({ items, onCreate, onUpdate, onDelete }) => {
  const [cat, setCat] = useState<'all' | ShopCategory>('all');
  const [showNew, setShowNew] = useState(false);
  const [form, setForm] = useState({
    name: '',
    sku: '',
    category: 'orbs' as ShopCategory,
    subGroup: 'FEATURED',
    priceCoins: 300,
    isPremiumOnly: false,
    previewColor: '#2563eb',
    previewEmoji: '',
  });

  const filtered = items.filter((i) => cat === 'all' || i.category === cat);

  return (
    <div>
      <div className="page-header">
        <div>
          <h2>Shop &amp; Cosmetics Catalog ({items.length})</h2>
          <p className="page-sub">
            Control Country Flag Orbs, Board Themes, Wall Skins, Frames, Flame Saves &amp; Coin prices.
          </p>
        </div>
        <button type="button" className="btn btn-primary btn-sm" onClick={() => setShowNew(true)}>
          <Plus size={14} /> Add Shop Item
        </button>
      </div>

      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 14 }}>
        {CATS.map((c) => (
          <button
            key={c}
            type="button"
            className={`btn btn-sm ${cat === c ? 'btn-primary' : ''}`}
            onClick={() => setCat(c)}
          >
            {c.toUpperCase()}
          </button>
        ))}
      </div>

      <div className="card">
        <div className="table-wrap">
          <table className="table">
            <thead>
              <tr>
                <th>Item</th>
                <th>Category</th>
                <th>Price (Coins)</th>
                <th>Tier</th>
                <th>Enabled</th>
                <th>Delete</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((item) => (
                <tr key={item.id}>
                  <td>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                      <span
                        style={{
                          width: 30,
                          height: 30,
                          borderRadius: 999,
                          background: item.previewColor,
                          display: 'grid',
                          placeItems: 'center',
                          border: '2px solid rgba(15,23,42,0.12)',
                          fontSize: '0.95rem',
                        }}
                      >
                        {item.previewEmoji ?? ''}
                      </span>
                      <div>
                        <strong>{item.name}</strong>
                        <div style={{ fontSize: '0.75rem', color: '#64748b' }}>
                          {item.subGroup} · <code>{item.sku}</code>
                        </div>
                      </div>
                    </div>
                  </td>
                  <td><span className="badge badge-gray">{item.category}</span></td>
                  <td>
                    <input
                      type="number"
                      className="input"
                      style={{ width: 92, padding: '5px 8px' }}
                      defaultValue={item.priceCoins}
                      onBlur={(e) => {
                        const v = Number(e.target.value);
                        if (!Number.isNaN(v) && v !== item.priceCoins) {
                          void onUpdate(item.id, { priceCoins: v });
                        }
                      }}
                    />
                  </td>
                  <td>
                    <button
                      type="button"
                      className={`btn btn-sm ${item.isPremiumOnly ? 'btn-blue' : ''}`}
                      onClick={() => onUpdate(item.id, { isPremiumOnly: !item.isPremiumOnly })}
                    >
                      {item.isPremiumOnly ? '💎 Members' : 'Standard'}
                    </button>
                  </td>
                  <td>
                    <input
                      type="checkbox"
                      checked={item.enabled}
                      onChange={(e) => onUpdate(item.id, { enabled: e.target.checked })}
                      style={{ width: 18, height: 18, accentColor: '#579d2b' }}
                    />
                  </td>
                  <td>
                    <button
                      type="button"
                      className="btn btn-sm btn-danger"
                      onClick={() => void onDelete(item.id)}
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
            <h3 style={{ marginTop: 0 }}>Create Shop Item</h3>
            <div className="grid-2">
              <div className="field">
                <label>Item Name</label>
                <input
                  className="input"
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  placeholder="e.g. Royal Jade Orb"
                />
              </div>
              <div className="field">
                <label>SKU</label>
                <input
                  className="input"
                  value={form.sku}
                  onChange={(e) => setForm({ ...form, sku: e.target.value })}
                  placeholder="orb_royal_jade"
                />
              </div>
              <div className="field">
                <label>Category</label>
                <select
                  className="select"
                  value={form.category}
                  onChange={(e) => setForm({ ...form, category: e.target.value as ShopCategory })}
                >
                  <option value="orbs">Orbs</option>
                  <option value="walls">Walls</option>
                  <option value="boards">Boards</option>
                  <option value="cards">Card Themes</option>
                  <option value="avatars">Avatars</option>
                  <option value="frames">Frames</option>
                  <option value="saves">Flame Saves</option>
                </select>
              </div>
              <div className="field">
                <label>Sub-group</label>
                <input
                  className="input"
                  value={form.subGroup}
                  onChange={(e) => setForm({ ...form, subGroup: e.target.value })}
                />
              </div>
              <div className="field">
                <label>Price (Coins)</label>
                <input
                  type="number"
                  className="input"
                  value={form.priceCoins}
                  onChange={(e) => setForm({ ...form, priceCoins: Number(e.target.value) })}
                />
              </div>
              <div className="field">
                <label>Preview Color</label>
                <input
                  type="color"
                  className="input"
                  style={{ height: 40, padding: 4 }}
                  value={form.previewColor}
                  onChange={(e) => setForm({ ...form, previewColor: e.target.value })}
                />
              </div>
            </div>
            <div className="field">
              <label>Optional Flag / Icon Emoji</label>
              <input
                className="input"
                value={form.previewEmoji}
                onChange={(e) => setForm({ ...form, previewEmoji: e.target.value })}
                placeholder="e.g. 🇮🇳 or 💎"
              />
            </div>
            <div className="switch-row">
              <strong>Premium Members Only</strong>
              <input
                type="checkbox"
                checked={form.isPremiumOnly}
                onChange={(e) => setForm({ ...form, isPremiumOnly: e.target.checked })}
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
                  await onCreate({
                    ...form,
                    sku: form.sku.trim() || `item_${Date.now()}`,
                    previewEmoji: form.previewEmoji || undefined,
                  });
                  setShowNew(false);
                  setForm({ ...form, name: '', sku: '' });
                }}
              >
                Create Item
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
