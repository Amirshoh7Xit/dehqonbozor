import { motion } from 'framer-motion';
import Logo from './layout/Logo';

/** Split-screen layout for login/register / Kirish sahifalari uchun shablon */
export default function AuthShell({ title, subtitle, children, side }) {
  return (
    <div className="container-page grid min-h-screen items-center gap-10 pb-12 pt-24 lg:grid-cols-2">
      <motion.div initial={{ opacity: 0, x: -24 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.5 }} className="mx-auto w-full max-w-md">
        <h1 className="text-3xl font-bold sm:text-4xl">{title}</h1>
        <p className="mb-8 mt-2 text-ink-500">{subtitle}</p>
        {children}
      </motion.div>

      <motion.div
        initial={{ opacity: 0, scale: 0.96 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.6, delay: 0.1 }}
        className="relative hidden h-[36rem] overflow-hidden rounded-[2rem] bg-linear-to-br from-brand-500 via-brand-700 to-brand-950 p-10 text-white shadow-glow lg:flex lg:flex-col lg:justify-between"
      >
        <div className="bg-grid absolute inset-0 opacity-20" />
        <motion.div className="absolute -bottom-10 -right-10 text-[14rem] opacity-20" animate={{ rotate: [0, 6, 0] }} transition={{ repeat: Infinity, duration: 10 }}>🌿</motion.div>
        <div className="relative"><Logo light /></div>
        <div className="relative">{side}</div>
      </motion.div>
    </div>
  );
}
