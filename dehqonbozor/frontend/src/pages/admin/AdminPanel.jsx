import { useCallback, useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import toast from 'react-hot-toast';
import { Ban, Check, LayoutGrid, Package, Search, ShieldCheck, Trash2, Users, X } from 'lucide-react';
import { Avatar, CountUp, EmptyState, PageHeader, Pagination, StatusBadge } from '../../components/ui/misc';
import Skeleton from '../../components/ui/Skeleton';
import { ConfirmModal } from '../../components/ui/Modal';
import ProductImage from '../../components/product/ProductImage';
import { adminService } from '../../services/public.service';
import { useDebounce } from '../../hooks/useDebounce';
import { regionLabel } from '../../lib/constants';
import { formatPrice, prettyPhone, timeAgo } from '../../lib/format';

const TABS = [
  { value: 'overview', label: 'Umumiy', icon: LayoutGrid },
  { value: 'farmers', label: 'Fermer tasdig\'i', icon: ShieldCheck },
  { value: 'users', label: 'Foydalanuvchilar', icon: Users },
  { value: 'products', label: "E'lonlar", icon: Package },
];
const ROLE = { farmer: '🧑‍🌾 Fermer', buyer: '🛒 Xaridor', admin: '🛡️ Admin' };

/* ---------- Overview ---------- */
function Overview({ onGo }) {
  const [s, setS] = useState(null);
  useEffect(() => { adminService.stats().then((r) => setS(r.stats)).catch((e) => toast.error(e.message)); }, []);
  if (!s) return <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">{Array.from({ length: 8 }).map((_, i) => <Skeleton key={i} className="h-28 rounded-3xl" />)}</div>;

  const cards = [
    { label: 'Fermerlar', value: s.users.farmer || 0, emoji: '🧑‍🌾' },
    { label: 'Xaridorlar', value: s.users.buyer || 0, emoji: '🛒' },
    { label: "Faol e'lonlar", value: s.products.active || 0, emoji: '🧺' },
    { label: 'Izohlar', value: s.reviews, emoji: '⭐' },
    { label: "Kutilayotgan so'rovlar", value: s.requests.pending || 0, emoji: '⏳' },
    { label: 'Qabul qilingan', value: s.requests.accepted || 0, emoji: '🤝' },
    { label: 'Yakunlangan savdolar', value: s.requests.completed || 0, emoji: '🎉' },
    { label: "To'xtatilgan e'lonlar", value: (s.products.paused || 0) + (s.products.sold || 0), emoji: '⏸️' },
  ];
  return (
    <>
      {s.pendingFarmers > 0 && (
        <motion.button initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} onClick={() => onGo('farmers')} className="mb-6 flex w-full items-center gap-4 rounded-3xl bg-linear-to-r from-sun-100 to-amber-50 p-5 text-left ring-1 ring-sun-300/60 transition hover:shadow-soft">
          <span className="text-3xl">🧑‍🌾</span>
          <span className="flex-1"><b>{s.pendingFarmers} ta fermer</b> tasdiqni kutmoqda</span>
          <span className="btn-primary btn-sm">Ko'rish →</span>
        </motion.button>
      )}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {cards.map((c, i) => (
          <motion.div key={c.label} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.04 }} className="card p-5">
            <span className="text-2xl">{c.emoji}</span>
            <p className="mt-2 font-display text-3xl font-bold"><CountUp to={c.value} duration={0.9} /></p>
            <p className="text-sm text-ink-500">{c.label}</p>
          </motion.div>
        ))}
      </div>
    </>
  );
}

/* ---------- Users (pending farmers / all users) ---------- */
function UsersTab({ pendingOnly }) {
  const [q, setQ] = useState('');
  const [role, setRole] = useState('');
  const [page, setPage] = useState(1);
  const [data, setData] = useState(null);
  const dq = useDebounce(q);

  const load = useCallback(() => {
    const params = pendingOnly ? { status: 'pending', page } : { q: dq || undefined, role: role || undefined, page };
    adminService.users(params).then(setData).catch((e) => toast.error(e.message));
  }, [pendingOnly, dq, role, page]);

  useEffect(() => { load(); }, [load]);
  useEffect(() => { setPage(1); }, [dq, role, pendingOnly]);

  const act = async (fn, msg) => {
    try { await fn(); toast.success(msg); load(); } catch (e) { toast.error(e.message); }
  };

  return (
    <>
      {!pendingOnly && (
        <div className="mb-4 flex flex-col gap-2 sm:flex-row">
          <div className="relative flex-1">
            <Search className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-500" />
            <input className="input pl-10" placeholder="Ism, telefon yoki tashkilot..." value={q} onChange={(e) => setQ(e.target.value)} />
          </div>
          <select className="input sm:w-48" value={role} onChange={(e) => setRole(e.target.value)} aria-label="Rol">
            <option value="">Barcha rollar</option><option value="farmer">Fermerlar</option><option value="buyer">Xaridorlar</option><option value="admin">Adminlar</option>
          </select>
        </div>
      )}
      {!data ? (
        <div className="space-y-3">{Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} className="h-20 rounded-2xl" />)}</div>
      ) : data.items.length === 0 ? (
        <EmptyState emoji={pendingOnly ? '✅' : '👤'} title={pendingOnly ? 'Hammasi tasdiqlangan' : 'Foydalanuvchi topilmadi'} />
      ) : (
        <div className="space-y-2">
          <AnimatePresence mode="popLayout">
            {data.items.map((u) => (
              <motion.div key={u._id} layout initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0, x: 40 }} className="card flex flex-col gap-3 p-4 sm:flex-row sm:items-center">
                <Avatar name={u.name} size="h-11 w-11" className="rounded-xl text-xs" />
                <div className="min-w-0 flex-1">
                  <p className="flex flex-wrap items-center gap-2 font-semibold">
                    {u.name}
                    <span className="text-xs font-normal text-ink-500">{ROLE[u.role]}</span>
                    {u.isBlocked && <span className="chip bg-red-50 text-red-600">Bloklangan</span>}
                    {u.role === 'farmer' && !u.isApproved && <span className="chip bg-amber-50 text-amber-700">Tasdiqlanmagan</span>}
                  </p>
                  <p className="truncate text-sm text-ink-500">{prettyPhone(u.phone)} · {regionLabel(u.region)}{u.organization ? ` · ${u.organization}` : ''} · {timeAgo(u.createdAt)}</p>
                </div>
                <div className="flex gap-2">
                  {u.role === 'farmer' && !u.isApproved && (
                    <button className="btn-primary btn-sm" onClick={() => act(() => adminService.approve(u._id), `${u.name} tasdiqlandi`)}><Check className="h-4 w-4" /> Tasdiqlash</button>
                  )}
                  {u.role === 'farmer' && u.isApproved && !pendingOnly && (
                    <button className="btn-secondary btn-sm" onClick={() => act(() => adminService.approve(u._id, false), 'Tasdiq bekor qilindi')}><X className="h-4 w-4" /> Tasdiqni olish</button>
                  )}
                  {u.role !== 'admin' && (
                    u.isBlocked
                      ? <button className="btn-secondary btn-sm" onClick={() => act(() => adminService.block(u._id, false), 'Blokdan chiqarildi')}>Blokdan chiqarish</button>
                      : <button className="btn-danger btn-sm" onClick={() => act(() => adminService.block(u._id, true), 'Bloklandi')}><Ban className="h-4 w-4" /> Bloklash</button>
                  )}
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      )}
      <Pagination page={page} pages={data?.pages || 1} onChange={setPage} />
    </>
  );
}

/* ---------- Products moderation ---------- */
function ProductsTab() {
  const [q, setQ] = useState('');
  const [page, setPage] = useState(1);
  const [data, setData] = useState(null);
  const [toDelete, setToDelete] = useState(null);
  const [busy, setBusy] = useState(false);
  const dq = useDebounce(q);

  const load = useCallback(() => {
    adminService.products({ q: dq || undefined, page }).then(setData).catch((e) => toast.error(e.message));
  }, [dq, page]);
  useEffect(() => { load(); }, [load]);
  useEffect(() => { setPage(1); }, [dq]);

  const remove = async () => {
    setBusy(true);
    try { await adminService.deleteProduct(toDelete._id); toast.success("E'lon o'chirildi"); setToDelete(null); load(); }
    catch (e) { toast.error(e.message); }
    finally { setBusy(false); }
  };

  return (
    <>
      <div className="relative mb-4">
        <Search className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-500" />
        <input className="input pl-10" placeholder="E'lon nomi bo'yicha qidirish..." value={q} onChange={(e) => setQ(e.target.value)} />
      </div>
      {!data ? (
        <div className="space-y-3">{Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} className="h-20 rounded-2xl" />)}</div>
      ) : data.items.length === 0 ? (
        <EmptyState emoji="🧺" title="E'lon topilmadi" />
      ) : (
        <div className="space-y-2">
          {data.items.map((p) => (
            <motion.div key={p._id} layout className="card flex items-center gap-4 p-3">
              <Link to={`/products/${p._id}`} className="h-16 w-16 shrink-0 overflow-hidden rounded-xl"><ProductImage src={p.photos[0]} category={p.category} alt={p.title} emojiSize="text-2xl" /></Link>
              <div className="min-w-0 flex-1">
                <Link to={`/products/${p._id}`} className="font-semibold hover:text-brand-700">{p.title}</Link>
                <p className="truncate text-sm text-ink-500">{formatPrice(p.price)} · {p.farmer?.organization || p.farmer?.name} · {timeAgo(p.createdAt)}</p>
              </div>
              <StatusBadge status={p.status} type="product" />
              <button className="rounded-xl p-2.5 text-ink-500 transition hover:bg-red-50 hover:text-red-600" onClick={() => setToDelete(p)} aria-label="O'chirish"><Trash2 className="h-4 w-4" /></button>
            </motion.div>
          ))}
        </div>
      )}
      <Pagination page={page} pages={data?.pages || 1} onChange={setPage} />
      <ConfirmModal open={!!toDelete} onClose={() => setToDelete(null)} onConfirm={remove} loading={busy} danger title="E'lonni o'chirish" text={`"${toDelete?.title}" platformadan butunlay o'chiriladi.`} confirmText="O'chirish" />
    </>
  );
}

export default function AdminPanel() {
  const [params, setParams] = useSearchParams();
  const tab = TABS.some((t) => t.value === params.get('tab')) ? params.get('tab') : 'overview';
  const go = (t) => setParams(t === 'overview' ? {} : { tab: t }, { replace: true });

  return (
    <div className="container-page max-w-6xl pb-10 pt-28">
      <PageHeader eyebrow="Administrator" title="Boshqaruv paneli" text="Fermerlarni tasdiqlang, foydalanuvchilar va e'lonlarni nazorat qiling." />
      <div className="mb-8 flex gap-1 overflow-x-auto rounded-2xl bg-white p-1.5 ring-1 ring-ink-900/5">
        {TABS.map((t) => (
          <button key={t.value} onClick={() => go(t.value)} className="relative flex shrink-0 items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-medium">
            {tab === t.value && <motion.span layoutId="admin-tab" className="absolute inset-0 rounded-xl bg-brand-600 shadow-glow" transition={{ type: 'spring', stiffness: 400, damping: 32 }} />}
            <t.icon className={`relative h-4 w-4 ${tab === t.value ? 'text-white' : 'text-ink-500'}`} />
            <span className={`relative ${tab === t.value ? 'text-white' : 'text-ink-700'}`}>{t.label}</span>
          </button>
        ))}
      </div>
      <motion.div key={tab} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
        {tab === 'overview' && <Overview onGo={go} />}
        {tab === 'farmers' && <UsersTab pendingOnly />}
        {tab === 'users' && <UsersTab />}
        {tab === 'products' && <ProductsTab />}
      </motion.div>
    </div>
  );
}
