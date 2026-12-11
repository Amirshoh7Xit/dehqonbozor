import { useState } from 'react';
import { motion } from 'framer-motion';
import { Star } from 'lucide-react';

/** Read-only or interactive star rating / Yulduzli baho */
export default function StarRating({ value = 0, onChange, size = 16, showValue = false, count }) {
  const [hover, setHover] = useState(0);
  const interactive = typeof onChange === 'function';
  const display = hover || value;

  return (
    <div className="inline-flex items-center gap-1.5">
      <div className="flex items-center gap-0.5" onMouseLeave={() => setHover(0)}>
        {[1, 2, 3, 4, 5].map((n) => {
          const filled = display >= n - 0.25;
          const Comp = interactive ? motion.button : 'span';
          return (
            <Comp
              key={n}
              type={interactive ? 'button' : undefined}
              aria-label={interactive ? `${n} yulduz` : undefined}
              onMouseEnter={interactive ? () => setHover(n) : undefined}
              onClick={interactive ? () => onChange(n) : undefined}
              {...(interactive && { whileHover: { scale: 1.2 }, whileTap: { scale: 0.85 } })}
              className={interactive ? 'cursor-pointer p-0.5' : ''}
            >
              <Star
                style={{ width: size, height: size }}
                className={filled ? 'fill-sun-400 text-sun-400' : 'fill-ink-900/10 text-transparent'}
              />
            </Comp>
          );
        })}
      </div>
      {showValue && (
        <span className="text-sm font-semibold text-ink-700">
          {value ? value.toFixed(1) : '—'}
          {count !== undefined && <span className="font-normal text-ink-500"> ({count})</span>}
        </span>
      )}
    </div>
  );
}
