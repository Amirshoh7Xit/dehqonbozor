import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';

export default function NotFound() {
  return (
    <div className="container-page flex min-h-[80vh] flex-col items-center justify-center pt-20 text-center">
      <motion.div className="text-8xl" animate={{ rotate: [0, -10, 10, 0], y: [0, -10, 0] }} transition={{ repeat: Infinity, duration: 3 }}>🥕</motion.div>
      <h1 className="mt-6 text-6xl font-extrabold text-gradient">404</h1>
      <p className="mt-3 text-lg text-ink-500">Bu sahifa daladan topilmadi.</p>
      <Link to="/" className="btn-primary btn-lg mt-8">Bosh sahifaga qaytish</Link>
    </div>
  );
}
