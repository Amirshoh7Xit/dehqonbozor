import { useEffect, useRef, useState } from 'react';
import { motion, useInView, animate } from 'framer-motion';
import { ChevronLeft, ChevronRight, Loader2 } from 'lucide-react';
import { REQUEST_STATUS, PRODUCT_STATUS } from '../../lib/constants';
import { initials } from '../../lib/format';

export function Spinner({ className = 'h-5 w-5' }) {
  return <Loader2 className={`animate-spin text-brand-600 ${className}`} />;
}

export function PageLoader() {
  return (
    <div className="flex min-h-[60vh] items-center justify-center">
      <motion.div
        className="flex h-14 w-14 items-center justify-center rounded-2xl bg-linear-to-br from-brand-400 to-brand-700 text-2xl shadow-glow"
        animate={{ rotate: [0, 8, -8, 0], scale: [1, 1.06, 1] }}
        transition={{ repeat: Infinity, duration: 1.4 }}
      >
        🌱
      </motion.div>
    </div>
  );
}

export function EmptyState({ emoji = '🧺', title, text, action }) {
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.96 }}
      animate={{ opacity: 1, scale: 1 }}
      className="card flex flex-col items-center px-6 py-16 text-center"
    >
      <motion.div className="mb-4 text-6xl" animate={{ y: [0, -8, 0] }} transition={{ repeat: Infinity, duration: 3 }}>
        {emoji}
      </motion.div>
      <h3 className="text-lg font-semibold">{title}</h3>
      {text && <p className="mt-1 max-w-sm text-sm text-ink-500">{text}</p>}
      {action && <div className="mt-6">{action}</div>}
    </motion.div>
  );
}

export function StatusBadge({ status, type = 'request' }) {
  const map = type === 'product' ? PRODUCT_STATUS : REQUEST_STATUS;
  const s = map[status] || { label: status, cls: 'bg-stone-100 text-stone-600 ring-stone-200' };
  return <span className={`chip ring-1 ring-inset ${s.cls}`}>{s.label}</span>;
}

export function Avatar({ name, size = 'h-11 w-11', className = '' }) {
  return (
    <div className={`flex shrink-0 items-center justify-center rounded-2xl bg-linear-to-br from-brand-400 to-brand-700 font-display text-sm font-semibold text-white ${size} ${className}`}>
      {initials(name) || '?'}
    </div>
  );
}

export function PageHeader({ eyebrow, title, text, children }) {
  return (
    <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}>
        {eyebrow && <p className="mb-2 text-sm font-semibold text-brand-600">{eyebrow}</p>}
        <h1 className="text-3xl font-bold sm:text-4xl">{title}</h1>
        {text && <p className="mt-2 max-w-2xl text-ink-500">{text}</p>}
      </motion.div>
      {children && <div className="flex shrink-0 gap-2">{children}</div>}
    </div>
  );
}

export function Pagination({ page, pages, onChange }) {
  if (pages <= 1) return null;
  const nums = Array.from({ length: pages }, (_, i) => i + 1).filter((n) => n === 1 || n === pages || Math.abs(n - page) <= 1);
  return (
    <nav className="mt-10 flex items-center justify-center gap-1.5" aria-label="Sahifalar">
      <button className="btn-secondary btn-sm" disabled={page <= 1} onClick={() => onChange(page - 1)} aria-label="Oldingi">
        <ChevronLeft className="h-4 w-4" />
      </button>
      {nums.map((n, i) => (
        <span key={n} className="flex items-center gap-1.5">
          {i > 0 && n - nums[i - 1] > 1 && <span className="px-1 text-ink-500">…</span>}
          <button
            onClick={() => onChange(n)}
            className={`h-9 min-w-9 rounded-lg px-3 text-sm font-semibold transition ${n === page ? 'bg-brand-600 text-white shadow-glow' : 'bg-white text-ink-700 hover:bg-brand-50'}`}
          >
            {n}
          </button>
        </span>
      ))}
      <button className="btn-secondary btn-sm" disabled={page >= pages} onClick={() => onChange(page + 1)} aria-label="Keyingi">
        <ChevronRight className="h-4 w-4" />
      </button>
    </nav>
  );
}

/** Animated number that counts up when visible / Raqam sanab chiqadi */
export function CountUp({ to = 0, duration = 1.6, suffix = '' }) {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true });
  const [val, setVal] = useState(0);
  useEffect(() => {
    if (!inView) return;
    const controls = animate(0, to, { duration, ease: 'easeOut', onUpdate: (v) => setVal(Math.round(v)) });
    return () => controls.stop();
  }, [inView, to, duration]);
  return <span ref={ref}>{val.toLocaleString('ru-RU')}{suffix}</span>;
}
