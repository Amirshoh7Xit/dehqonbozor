import { Link } from 'react-router-dom';
import Logo from './Logo';
import { CATEGORIES } from '../../lib/constants';

export default function Footer() {
  return (
    <footer className="relative mt-24 overflow-hidden bg-brand-950 text-brand-100/80">
      <div className="pointer-events-none absolute -top-40 left-1/2 h-80 w-[48rem] -translate-x-1/2 rounded-full bg-brand-500/20 blur-3xl" />
      <div className="container-page relative grid gap-10 py-14 md:grid-cols-4">
        <div className="md:col-span-2">
          <Logo light />
          <p className="mt-4 max-w-sm text-sm leading-relaxed">
            Fermerlar va xaridorlarni vositachisiz bog'laymiz. Fermerga — munosib narx, xaridorga — yangi va arzon mahsulot.
          </p>
        </div>
        <div>
          <p className="mb-3 font-display font-semibold text-white">Kategoriyalar</p>
          <ul className="space-y-2 text-sm">
            {CATEGORIES.slice(0, 5).map((c) => (
              <li key={c.value}><Link className="transition hover:text-white" to={`/products?category=${c.value}`}>{c.emoji} {c.label}</Link></li>
            ))}
          </ul>
        </div>
        <div>
          <p className="mb-3 font-display font-semibold text-white">Platforma</p>
          <ul className="space-y-2 text-sm">
            <li><Link className="transition hover:text-white" to="/products">Mahsulotlar</Link></li>
            <li><Link className="transition hover:text-white" to="/prices">Bugungi narxlar</Link></li>
            <li><Link className="transition hover:text-white" to="/register?role=farmer">Fermer bo'lib qo'shilish</Link></li>
          </ul>
        </div>
      </div>
      <div className="border-t border-white/10">
        <div className="container-page flex flex-col items-center justify-between gap-2 py-5 text-xs sm:flex-row">
          <p>© {new Date().getFullYear()} DehqonBozor. Barcha huquqlar himoyalangan.</p>
          <p>Daladan dasturxonga 🌱</p>
        </div>
      </div>
    </footer>
  );
}
