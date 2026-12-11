import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowDownRight, ArrowUpRight, Info, Minus } from 'lucide-react';
import { EmptyState, PageHeader } from '../components/ui/misc';
import Skeleton from '../components/ui/Skeleton';
import { fadeUpItem, staggerContainer } from '../components/ui/Reveal';
import { publicService } from '../services/public.service';
import { CATEGORIES, categoryOf, unitLabel } from '../lib/constants';
import { formatDate, formatPrice } from '../lib/format';

function Trend({ avg, weekAgoAvg }) {
  if (!weekAgoAvg) return <span className="chip bg-ink-900/5 text-ink-500"><Minus className="h-3 w-3" /> yangi</span>;
  const pct = Math.round(((avg - weekAgoAvg) / weekAgoAvg) * 100);
  if (pct === 0) return <span className="chip bg-ink-900/5 text-ink-500"><Minus className="h-3 w-3" /> 0%</span>;
  const up = pct > 0;
  return (
    <span className={`chip ${up ? 'bg-red-50 text-red-600' : 'bg-brand-50 text-brand-700'}`}>
      {up ? <ArrowUpRight className="h-3.5 w-3.5" /> : <ArrowDownRight className="h-3.5 w-3.5" />} {Math.abs(pct)}%
    </span>
  );
}

/** Visual min–max range with avg marker / Narx oralig'i */
function RangeBar({ min, max, avg }) {
  const pos = max === min ? 50 : ((avg - min) / (max - min)) * 100;
  return (
    <div>
      <div className="relative h-2 rounded-full bg-linear-to-r from-brand-200 via-sun-300 to-red-300">
        <motion.span
          className="absolute top-1/2 h-4 w-4 -translate-x-1/2 -translate-y-1/2 rounded-full border-[3px] border-white bg-ink-900 shadow"
          initial={{ left: '0%' }}
          whileInView={{ left: `${pos}%` }}
          viewport={{ once: true }}
          transition={{ duration: 1, ease: [0.22, 1, 0.36, 1] }}
        />
      </div>
      <div className="mt-1.5 flex justify-between text-[11px] text-ink-500">
        <span>{formatPrice(min, false)}</span>
        <span>{formatPrice(max, false)}</span>
      </div>
    </div>
  );
}

export default function Prices() {
  const [data, setData] = useState(null);
  const [cat, setCat] = useState('');

  useEffect(() => {
    publicService.todayPrices(50).then(setData).catch(() => setData({ items: [] }));
  }, []);

  const items = useMemo(() => (data?.items || []).filter((i) => !cat || i.category === cat), [data, cat]);

  return (
    <div className="container-page pb-10 pt-28">
      <PageHeader eyebrow={`📅 ${formatDate(new Date())}`} title="Bugungi narxlar" text="Platformadagi faol e'lonlar asosida o'rtacha, eng past va eng yuqori narxlar. Har bir e'lon o'zgarganda yangilanadi." />

      <div className="mb-6 flex gap-2 overflow-x-auto pb-2">
        {[{ value: '', label: 'Hammasi', emoji: '✨' }, ...CATEGORIES].map((c) => (
          <button key={c.value} onClick={() => setCat(c.value)} className={`chip shrink-0 px-4 py-2 text-sm ring-1 transition ${cat === c.value ? 'bg-brand-600 text-white ring-brand-600 shadow-glow' : 'bg-white text-ink-700 ring-ink-900/10 hover:ring-brand-300'}`}>
            {c.emoji} {c.label}
          </button>
        ))}
      </div>

      {!data ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{Array.from({ length: 6 }).map((_, i) => <Skeleton key={i} className="h-52 rounded-3xl" />)}</div>
      ) : items.length === 0 ? (
        <EmptyState emoji="📊" title="Ma'lumot yo'q" text="Bu kategoriyada hozircha faol e'lonlar yo'q." />
      ) : (
        <motion.div key={cat} variants={staggerContainer(0.05)} initial="hidden" animate="show" className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {items.map((p) => {
            const c = categoryOf(p.category);
            return (
              <motion.div key={p.name + p.unit} variants={fadeUpItem} whileHover={{ y: -4 }} className="card p-6 transition-shadow hover:shadow-lift">
                <div className="flex items-start gap-4">
                  <span className={`flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl text-3xl ${c.ring}`}>{c.emoji}</span>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-lg font-semibold">{p.title}</p>
                    <p className="text-xs text-ink-500">{p.offers} ta taklif · {p.regions.length} ta hudud</p>
                  </div>
                  <Trend avg={p.avg} weekAgoAvg={p.weekAgoAvg} />
                </div>
                <div className="my-5">
                  <p className="text-xs text-ink-500">O'rtacha narx</p>
                  <p className="font-display text-3xl font-bold text-brand-700">{formatPrice(p.avg, false)} <span className="text-base font-medium text-ink-500">so'm/{unitLabel(p.unit)}</span></p>
                </div>
                <RangeBar min={p.min} max={p.max} avg={p.avg} />
                <Link to={`/products?q=${encodeURIComponent(p.title)}&sort=price_asc`} className="btn-ghost btn-sm mt-4 w-full">Eng arzon takliflar →</Link>
              </motion.div>
            );
          })}
        </motion.div>
      )}

      <p className="mt-8 flex items-start gap-2 text-xs text-ink-500">
        <Info className="mt-0.5 h-4 w-4 shrink-0" /> Narxlar fermerlar e'lonlaridan avtomatik hisoblanadi va ma'lumot uchun berilgan. Haftalik o'zgarish 7 kundan eski e'lonlar bilan solishtiriladi.
      </p>
    </div>
  );
}
