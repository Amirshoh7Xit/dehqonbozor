import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Sprout } from 'lucide-react';

export default function Logo({ light = false }) {
  return (
    <Link to="/" className="group flex items-center gap-2.5" aria-label="DehqonBozor bosh sahifa">
      <motion.span
        whileHover={{ rotate: -12, scale: 1.08 }}
        className="flex h-9 w-9 items-center justify-center rounded-xl bg-linear-to-br from-brand-400 to-brand-700 text-white shadow-glow"
      >
        <Sprout className="h-5 w-5" />
      </motion.span>
      <span className={`font-display text-lg font-bold tracking-tight ${light ? 'text-white' : 'text-ink-900'}`}>
        Dehqon<span className={light ? 'text-brand-300' : 'text-brand-600'}>Bozor</span>
      </span>
    </Link>
  );
}
