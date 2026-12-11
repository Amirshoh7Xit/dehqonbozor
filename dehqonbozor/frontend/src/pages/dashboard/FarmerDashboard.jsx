import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import toast from 'react-hot-toast';
import { Clock, Eye, MessageSquareText, Package, Pencil, Plus, Star, Trash2 } from 'lucide-react';
import { CountUp, EmptyState, PageHeader } from '../../components/ui/misc';
import Skeleton from '../../components/ui/Skeleton';
import { ConfirmModal } from '../../components/ui/Modal';
import ProductImage from '../../components/product/ProductImage';
import { fadeUpItem, staggerContainer } from '../../components/ui/Reveal';
import { productService } from '../../services/product.service';
import { requestService } from '../../services/request.service';
import { useAuth } from '../../context/AuthContext';
import { PRODUCT_STATUS, unitLabel } from '../../lib/constants';
import { formatPrice, timeAgo } from '../../lib/format';

export default function FarmerDashboard() {
  const { user } = useAuth();
  const [products, setProducts] = useState(null);
  const [pending, setPending] = useState(0);
  const [toDelete, setToDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    productService.mine().then((r) => setProducts(r.items)).catch((e) => { toast.error(e.message); setProducts([]); });
    requestService.list('pending').then((r) => setPending(r.counts.pending || 0)).catch(() => {});
  }, []);

  const changeStatus = async (p, status) => {
    const prev = products;
    setProducts((list) => list.map((x) => (x._id === p._id ? { ...x, status } : x))); // optimistic
    try {
      await productService.setStatus(p._id, status);
      toast.success(`Holat: ${PRODUCT_STATUS[status].label}`);
    } catch (e) {
      setProducts(prev);
      toast.error(e.message);
    }
  };

  const remove = async () => {
    setDeleting(true);
    try {
      await productService.remove(toDelete._id);
      setProducts((list) => list.filter((x) => x._id !== toDelete._id));
      toast.success("E'lon o'chirildi");
      setToDelete(null);
    } catch (e) {
      toast.error(e.message);
    } finally {
      setDeleting(false);
    }
  };

  const active = products?.filter((p) => p.status === 'active').length || 0;
  const views = products?.reduce((s, p) => s + p.views, 0) || 0;
  const stats = [
    { icon: Package, label: "Faol e'lonlar", value: active, color: 'from-brand-400 to-brand-600' },
    { icon: Eye, label: "Jami ko'rishlar", value: views, color: 'from-sky-400 to-sky-600' },
    { icon: MessageSquareText, label: "Yangi so'rovlar", value: pending, color: 'from-sun-400 to-sun-500', link: '/requests' },
    { icon: Star, label: `Reyting (${user.ratingCount} izoh)`, value: user.ratingAvg, color: 'from-rose-400 to-rose-600', raw: true },
  ];

  return (
    <div className="container-page pb-10 pt-28">
      <PageHeader eyebrow="Fermer paneli" title={`Salom, ${user.name.split(' ')[0]}! 👋`} text="E'lonlaringiz va so'rovlaringiz bir joyda.">
        {user.isApproved && <Link to="/dashboard/products/new" className="btn-primary btn-lg"><Plus className="h-5 w-5" /> Yangi e'lon</Link>}
      </PageHeader>

      {!user.isApproved && (
        <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} className="mb-8 flex items-start gap-4 rounded-3xl bg-linear-to-r from-sun-100 to-amber-50 p-6 ring-1 ring-sun-300/50">
          <motion.span animate={{ rotate: [0, 15, -15, 0] }} transition={{ repeat: Infinity, duration: 2.5 }}><Clock className="h-7 w-7 text-amber-600" /></motion.span>
          <div>
            <p className="font-semibold text-amber-900">Hisobingiz tekshirilmoqda</p>
            <p className="mt-1 text-sm text-amber-800">Admin tasdiqlagach, mahsulot e'lon qila olasiz. Bu odatda 24 soat ichida bo'ladi. Tasdiqlanganda bildirishnoma keladi.</p>
          </div>
        </motion.div>
      )}

      <motion.div variants={staggerContainer(0.07)} initial="hidden" animate="show" className="mb-10 grid grid-cols-2 gap-4 lg:grid-cols-4">
        {stats.map((s) => {
          const body = (
            <>
              <span className={`flex h-11 w-11 items-center justify-center rounded-2xl bg-linear-to-br ${s.color} text-white shadow-md`}><s.icon className="h-5 w-5" /></span>
              <p className="mt-4 font-display text-3xl font-bold">{s.raw ? (s.value ? s.value.toFixed(1) : '—') : <CountUp to={s.value} duration={1} />}</p>
              <p className="text-sm text-ink-500">{s.label}</p>
            </>
          );
          return (
            <motion.div key={s.label} variants={fadeUpItem}>
              {s.link ? <Link to={s.link} className="card block p-5 transition hover:-translate-y-1 hover:shadow-lift">{body}</Link> : <div className="card p-5">{body}</div>}
            </motion.div>
          );
        })}
      </motion.div>

      <h2 className="mb-4 text-xl font-bold">Mening e'lonlarim</h2>
      {!products ? (
        <div className="space-y-3">{Array.from({ length: 3 }).map((_, i) => <Skeleton key={i} className="h-24 rounded-3xl" />)}</div>
      ) : products.length === 0 ? (
        <EmptyState emoji="🌱" title="Hali e'lon yo'q" text="Birinchi mahsulotingizni joylang — xaridorlar sizni kutmoqda!" action={user.isApproved && <Link to="/dashboard/products/new" className="btn-primary"><Plus className="h-4 w-4" /> E'lon qo'shish</Link>} />
      ) : (
        <div className="space-y-3">
          <AnimatePresence>
            {products.map((p) => (
              <motion.div key={p._id} layout initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, x: -40 }} className="card flex flex-col gap-4 p-4 sm:flex-row sm:items-center">
                <Link to={`/products/${p._id}`} className="h-20 w-full shrink-0 overflow-hidden rounded-2xl sm:w-24">
                  <ProductImage src={p.photos[0]} category={p.category} alt={p.title} emojiSize="text-3xl" />
                </Link>
                <div className="min-w-0 flex-1">
                  <Link to={`/products/${p._id}`} className="font-semibold hover:text-brand-700">{p.title}</Link>
                  <p className="text-sm text-ink-500">
                    <b className="text-brand-700">{formatPrice(p.price)}</b>/{unitLabel(p.unit)} · {p.quantity.toLocaleString('ru-RU')} {unitLabel(p.unit)} · <Eye className="inline h-3.5 w-3.5" /> {p.views} · {timeAgo(p.updatedAt)}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <select value={p.status} onChange={(e) => changeStatus(p, e.target.value)} className={`rounded-full px-3 py-1.5 text-xs font-semibold ring-1 ring-inset outline-none ${PRODUCT_STATUS[p.status].cls}`} aria-label="Holat">
                    {Object.entries(PRODUCT_STATUS).map(([k, v]) => <option key={k} value={k}>{v.label}</option>)}
                  </select>
                  <Link to={`/dashboard/products/${p._id}/edit`} className="rounded-xl p-2.5 text-ink-500 transition hover:bg-brand-50 hover:text-brand-700" aria-label="Tahrirlash"><Pencil className="h-4 w-4" /></Link>
                  <button onClick={() => setToDelete(p)} className="rounded-xl p-2.5 text-ink-500 transition hover:bg-red-50 hover:text-red-600" aria-label="O'chirish"><Trash2 className="h-4 w-4" /></button>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      )}

      <ConfirmModal open={!!toDelete} onClose={() => setToDelete(null)} onConfirm={remove} loading={deleting} danger title="E'lonni o'chirasizmi?" text={`"${toDelete?.title}" butunlay o'chiriladi. Bu amalni qaytarib bo'lmaydi.`} confirmText="O'chirish" />
    </div>
  );
}
