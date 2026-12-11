import { RotateCcw, Truck } from 'lucide-react';
import { CATEGORIES, REGIONS } from '../../lib/constants';

/** Filter panel; values come from URL params / Filtrlar paneli */
export default function Filters({ values, onChange, onReset }) {
  const set = (key, val) => onChange({ [key]: val });

  return (
    <div className="space-y-7">
      <div>
        <p className="label">Kategoriya</p>
        <div className="flex flex-wrap gap-2">
          <button onClick={() => set('category', '')} className={`chip ring-1 transition ${!values.category ? 'bg-brand-600 text-white ring-brand-600' : 'bg-white text-ink-700 ring-ink-900/10 hover:ring-brand-300'}`}>
            Hammasi
          </button>
          {CATEGORIES.map((c) => {
            const active = values.category === c.value;
            return (
              <button
                key={c.value}
                onClick={() => set('category', active ? '' : c.value)}
                className={`chip ring-1 transition active:scale-95 ${active ? 'bg-brand-600 text-white ring-brand-600 shadow-glow' : 'bg-white text-ink-700 ring-ink-900/10 hover:ring-brand-300'}`}
              >
                {c.emoji} {c.label}
              </button>
            );
          })}
        </div>
      </div>

      <div>
        <label className="label" htmlFor="f-region">Hudud</label>
        <select id="f-region" className="input" value={values.region || ''} onChange={(e) => set('region', e.target.value)}>
          <option value="">Butun O'zbekiston</option>
          {REGIONS.map((r) => <option key={r.value} value={r.value}>{r.label}</option>)}
        </select>
      </div>

      <div>
        <p className="label">Narx (so'm)</p>
        <div className="flex items-center gap-2">
          <input type="number" min="0" inputMode="numeric" className="input" placeholder="dan" value={values.minPrice || ''} onChange={(e) => set('minPrice', e.target.value)} aria-label="Minimal narx" />
          <span className="text-ink-500">—</span>
          <input type="number" min="0" inputMode="numeric" className="input" placeholder="gacha" value={values.maxPrice || ''} onChange={(e) => set('maxPrice', e.target.value)} aria-label="Maksimal narx" />
        </div>
      </div>

      <label className="flex cursor-pointer items-center justify-between rounded-2xl bg-white p-4 ring-1 ring-ink-900/10 transition hover:ring-brand-300">
        <span className="flex items-center gap-2 text-sm font-medium"><Truck className="h-4 w-4 text-brand-600" /> Yetkazib berish bor</span>
        <span className="relative">
          <input type="checkbox" className="peer sr-only" checked={values.delivery === 'true'} onChange={(e) => set('delivery', e.target.checked ? 'true' : '')} />
          <span className="block h-6 w-11 rounded-full bg-ink-900/15 transition peer-checked:bg-brand-600" />
          <span className="absolute left-0.5 top-0.5 h-5 w-5 rounded-full bg-white shadow transition peer-checked:translate-x-5" />
        </span>
      </label>

      <button onClick={onReset} className="btn-ghost w-full">
        <RotateCcw className="h-4 w-4" /> Filtrlarni tozalash
      </button>
    </div>
  );
}
