import { useEffect, useRef, useState } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { ChevronDown, LayoutDashboard, LogOut, Menu, MessageSquareText, Shield, User, X } from 'lucide-react';
import Logo from './Logo';
import NotificationBell from './NotificationBell';
import { Avatar } from '../ui/misc';
import { useAuth } from '../../context/AuthContext';

const LINKS = [
  { to: '/', label: 'Bosh sahifa', end: true },
  { to: '/products', label: 'Mahsulotlar' },
  { to: '/prices', label: 'Bugungi narxlar' },
];

/** Role-specific menu items / Rolga qarab menyu */
function roleLinks(user) {
  if (!user) return [];
  const items = [];
  if (user.role === 'farmer') items.push({ to: '/dashboard', label: 'Mening panelim', icon: LayoutDashboard });
  if (user.role !== 'admin') items.push({ to: '/requests', label: "So'rovlar", icon: MessageSquareText });
  if (user.role === 'admin') items.push({ to: '/admin', label: 'Admin panel', icon: Shield });
  items.push({ to: '/profile', label: 'Profil', icon: User });
  return items;
}

export default function Navbar() {
  const { user, logout } = useAuth();
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef(null);
  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    setMobileOpen(false);
    setMenuOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    if (!menuOpen) return;
    const onClick = (e) => !menuRef.current?.contains(e.target) && setMenuOpen(false);
    document.addEventListener('mousedown', onClick);
    return () => document.removeEventListener('mousedown', onClick);
  }, [menuOpen]);

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const items = roleLinks(user);

  return (
    <header className={`fixed inset-x-0 top-0 z-50 transition-all duration-300 ${scrolled || mobileOpen ? 'glass border-b border-ink-900/5 shadow-sm' : 'bg-transparent'}`}>
      <nav className="container-page flex h-16 items-center justify-between gap-4 lg:h-18">
        <Logo />

        {/* Desktop links with animated active pill */}
        <div className="hidden items-center gap-1 md:flex">
          {LINKS.map((l) => (
            <NavLink key={l.to} to={l.to} end={l.end} className="relative rounded-xl px-4 py-2 text-sm font-medium">
              {({ isActive }) => (
                <>
                  {isActive && (
                    <motion.span layoutId="nav-pill" className="absolute inset-0 rounded-xl bg-brand-50 ring-1 ring-brand-100" transition={{ type: 'spring', stiffness: 380, damping: 30 }} />
                  )}
                  <span className={`relative ${isActive ? 'text-brand-700' : 'text-ink-700 hover:text-ink-900'}`}>{l.label}</span>
                </>
              )}
            </NavLink>
          ))}
        </div>

        <div className="flex items-center gap-1.5">
          {user ? (
            <>
              <NotificationBell />
              <div className="relative hidden md:block" ref={menuRef}>
                <button onClick={() => setMenuOpen((o) => !o)} className="flex items-center gap-2 rounded-2xl py-1 pl-1 pr-2.5 transition hover:bg-brand-50">
                  <Avatar name={user.name} size="h-9 w-9" className="rounded-xl text-xs" />
                  <span className="max-w-32 truncate text-sm font-semibold">{user.name.split(' ')[0]}</span>
                  <ChevronDown className={`h-4 w-4 text-ink-500 transition ${menuOpen ? 'rotate-180' : ''}`} />
                </button>
                <AnimatePresence>
                  {menuOpen && (
                    <motion.div
                      initial={{ opacity: 0, y: 8, scale: 0.97 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: 8, scale: 0.97 }}
                      transition={{ duration: 0.16 }}
                      className="absolute right-0 top-13 w-60 origin-top-right rounded-2xl border border-ink-900/5 bg-white p-2 shadow-lift"
                    >
                      <div className="mb-1 border-b border-ink-900/5 px-3 pb-3 pt-2">
                        <p className="truncate font-semibold">{user.name}</p>
                        <p className="text-xs text-ink-500">{{ farmer: 'Fermer', buyer: 'Xaridor', admin: 'Administrator' }[user.role]}</p>
                      </div>
                      {items.map(({ to, label, icon: Icon }) => (
                        <Link key={to} to={to} className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-sm text-ink-700 transition hover:bg-brand-50 hover:text-brand-700">
                          <Icon className="h-4 w-4" /> {label}
                        </Link>
                      ))}
                      <button onClick={handleLogout} className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-sm text-red-600 transition hover:bg-red-50">
                        <LogOut className="h-4 w-4" /> Chiqish
                      </button>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </>
          ) : (
            <div className="hidden items-center gap-2 md:flex">
              <Link to="/login" className="btn-ghost">Kirish</Link>
              <Link to="/register" className="btn-primary">Ro'yxatdan o'tish</Link>
            </div>
          )}

          <button className="rounded-xl p-2.5 text-ink-700 hover:bg-brand-50 md:hidden" onClick={() => setMobileOpen((o) => !o)} aria-label="Menyu">
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </nav>

      {/* Mobile menu */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.25 }}
            className="overflow-hidden border-t border-ink-900/5 md:hidden"
          >
            <div className="container-page space-y-1 py-4">
              {[...LINKS, ...items].map((l, i) => (
                <motion.div key={l.to} initial={{ opacity: 0, x: -12 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.04 }}>
                  <NavLink to={l.to} end={l.end} className={({ isActive }) => `block rounded-xl px-4 py-3 font-medium ${isActive ? 'bg-brand-50 text-brand-700' : 'text-ink-700'}`}>
                    {l.label}
                  </NavLink>
                </motion.div>
              ))}
              {user ? (
                <button onClick={handleLogout} className="block w-full rounded-xl px-4 py-3 text-left font-medium text-red-600">Chiqish</button>
              ) : (
                <div className="grid grid-cols-2 gap-2 pt-2">
                  <Link to="/login" className="btn-secondary">Kirish</Link>
                  <Link to="/register" className="btn-primary">Ro'yxatdan o'tish</Link>
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
