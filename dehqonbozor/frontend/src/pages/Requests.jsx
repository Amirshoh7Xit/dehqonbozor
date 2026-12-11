import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import toast from 'react-hot-toast';
import { Check, MessageCircle, Phone, Star, Truck, X } from 'lucide-react';
import { Avatar, EmptyState, PageHeader, StatusBadge } from '../components/ui/misc';
import Skeleton from '../components/ui/Skeleton';
import Modal, { ConfirmModal } from '../components/ui/Modal';
import ProductImage from '../components/product/ProductImage';
import { requestService } from '../services/request.service';
import { useAuth } from '../context/AuthContext';
import { unitLabel } from '../lib/constants';
import { formatPrice, prettyPhone, timeAgo } from '../lib/format';
import { emitNotificationsChanged } from '../hooks/useUnreadCount';

const TABS = [
  { value: '', label: 'Hammasi' },
  { value: 'pending', label: 'Kutilmoqda' },
  { value: 'accepted', label: 'Qabul qilingan' },
  { value: 'completed', label: 'Yakunlangan' },
  { value: 'rejected', label: 'Rad etilgan' },
  { value: 'cancelled', label: 'Bekor qilingan' },
];

function RequestCard({ r, isFarmer, onAction }) {
  const snap = r.productSnapshot || {};
  const other = isFarmer ? r.buyer : r.farmer;
  const phone = isFarmer ? r.contactPhone || other?.phone : other?.phone;
  const unit = unitLabel(snap.unit);

  return (
    <motion.div layout initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, scale: 0.97 }} className="card p-5 sm:p-6">
      <div className="flex flex-col gap-5 sm:flex-row">
        <Link to={r.product ? `/products/${r.product._id}` : '#'} className="h-24 w-full shrink-0 overflow-hidden rounded-2xl sm:w-28">
          <ProductImage src={r.product?.photos?.[0] || snap.photo} category={r.product?.category} alt={snap.title} emojiSize="text-4xl" />
        </Link>
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <h3 className="text-lg font-semibold">{snap.title}</h3>
            <StatusBadge status={r.status} />
            {r.deliveryNeeded && <span className="chip bg-sky-50 text-sky-700"><Truck className="h-3.5 w-3.5" /> Yetkazish</span>}
          </div>
          <p className="mt-1 text-sm text-ink-500">
            <b className="text-ink-900">{r.quantity.toLocaleString('ru-RU')} {unit}</b> × {formatPrice(snap.price)} = <b className="text-brand-700">{formatPrice(r.quantity * snap.price)}</b>
          </p>

          <div className="mt-4 flex items-center gap-3">
            <Avatar name={other?.name} size="h-9 w-9" className="rounded-xl text-xs" />
            <div className="min-w-0 text-sm">
              <p className="truncate font-semibold">{other?.organization || other?.name}</p>
              <p className="text-xs text-ink-500">{isFarmer ? 'Xaridor' : 'Fermer'} · {timeAgo(r.createdAt)}</p>
            </div>
            {phone ? (
              <a href={`tel:${phone}`} className="chip ml-auto bg-brand-50 py-1.5 text-brand-700 hover:bg-brand-100"><Phone className="h-3.5 w-3.5" /> {prettyPhone(phone)}</a>
            ) : (
              <span className="ml-auto text-xs text-ink-500">📵 Raqam qabul qilingach ochiladi</span>
            )}
          </div>

          {r.message && <p className="mt-4 flex gap-2 rounded-xl bg-ink-900/[0.03] p-3 text-sm text-ink-700"><MessageCircle className="mt-0.5 h-4 w-4 shrink-0 text-ink-500" /> {r.message}</p>}
          {r.farmerReply && <p className="mt-2 rounded-xl bg-brand-50 p-3 text-sm text-brand-800"><b>Fermer javobi:</b> {r.farmerReply}</p>}

          <div className="mt-4 flex flex-wrap gap-2">
            {isFarmer && r.status === 'pending' && (
              <>
                <button className="btn-primary btn-sm" onClick={() => onAction(r, 'accepted')}><Check className="h-4 w-4" /> Qabul qilish</button>
                <button className="btn-danger btn-sm" onClick={() => onAction(r, 'rejected')}><X className="h-4 w-4" /> Rad etish</button>
              </>
            )}
            {isFarmer && r.status === 'accepted' && (
              <button className="btn-primary btn-sm" onClick={() => onAction(r, 'completed')}>🎉 Savdo yakunlandi</button>
            )}
            {!isFarmer && r.status === 'pending' && (
              <button className="btn-danger btn-sm" onClick={() => onAction(r, 'cancel')}>Bekor qilish</button>
            )}
            {!isFarmer && ['accepted', 'completed'].includes(r.status) && r.product && (
              <Link to={`/products/${r.product._id}#reviews`} className="btn-secondary btn-sm"><Star className="h-4 w-4 text-sun-500" /> Baho berish</Link>
            )}
          </div>
        </div>
      </div>
    </motion.div>
  );
}

export default function Requests() {
  const { user } = useAuth();
  const isFarmer = user.role === 'farmer';
  const [tab, setTab] = useState('');
  const [data, setData] = useState(null);
  const [action, setAction] = useState(null); // { r, type }
  const [reply, setReply] = useState('');
  const [busy, setBusy] = useState(false);

  const load = useCallback(() => {
    requestService.list(tab).then(setData).catch((e) => toast.error(e.message));
  }, [tab]);

  useEffect(() => {
    setData(null);
    load();
  }, [load]);

  const run = async () => {
    const { r, type } = action;
    setBusy(true);
    try {
      if (type === 'cancel') await requestService.cancel(r._id);
      else await requestService.updateStatus(r._id, type, reply || undefined);
      toast.success({ accepted: "So'rov qabul qilindi. Xaridor kontaktlari ochildi", rejected: "So'rov rad etildi", completed: 'Savdo yakunlandi 🎉', cancel: "So'rov bekor qilindi" }[type]);
      setAction(null);
      setReply('');
      load();
      emitNotificationsChanged();
    } catch (e) {
      toast.error(e.message);
    } finally {
      setBusy(false);
    }
  };

  const total = data ? Object.values(data.counts).reduce((a, b) => a + b, 0) : 0;

  return (
    <div className="container-page max-w-5xl pb-10 pt-28">
      <PageHeader eyebrow={isFarmer ? 'Kiruvchi' : 'Yuborilgan'} title={isFarmer ? "Xaridorlardan so'rovlar" : "Mening so'rovlarim"} text={isFarmer ? "So'rovni qabul qilsangiz, xaridor bilan kontaktlar almashinadi." : "Fermer javob berganda bildirishnoma olasiz."} />

      <div className="mb-6 flex gap-1 overflow-x-auto rounded-2xl bg-white p-1.5 ring-1 ring-ink-900/5">
        {TABS.map((t) => {
          const n = t.value ? data?.counts[t.value] || 0 : total;
          return (
            <button key={t.value} onClick={() => setTab(t.value)} className="relative shrink-0 rounded-xl px-4 py-2 text-sm font-medium">
              {tab === t.value && <motion.span layoutId="req-tab" className="absolute inset-0 rounded-xl bg-brand-600 shadow-glow" transition={{ type: 'spring', stiffness: 400, damping: 32 }} />}
              <span className={`relative ${tab === t.value ? 'text-white' : 'text-ink-700'}`}>{t.label} {data && <span className="opacity-70">({n})</span>}</span>
            </button>
          );
        })}
      </div>

      {!data ? (
        <div className="space-y-4">{Array.from({ length: 3 }).map((_, i) => <Skeleton key={i} className="h-44 rounded-3xl" />)}</div>
      ) : data.items.length === 0 ? (
        <EmptyState emoji={isFarmer ? '📭' : '🛒'} title="So'rovlar yo'q" text={isFarmer ? "Xaridorlar so'rov yuborganda shu yerda ko'rinadi." : "Mahsulot sahifasida \"So'rov yuborish\" tugmasini bosing."} action={!isFarmer && <Link to="/products" className="btn-primary">Mahsulotlarni ko'rish</Link>} />
      ) : (
        <div className="space-y-4">
          <AnimatePresence mode="popLayout">
            {data.items.map((r) => <RequestCard key={r._id} r={r} isFarmer={isFarmer} onAction={(req, type) => setAction({ r: req, type })} />)}
          </AnimatePresence>
        </div>
      )}

      {/* Farmer: accept/reject/complete with optional reply */}
      <Modal open={!!action && action.type !== 'cancel'} onClose={() => setAction(null)} title={{ accepted: "So'rovni qabul qilish", rejected: "So'rovni rad etish", completed: 'Savdoni yakunlash' }[action?.type] || ''} maxWidth="max-w-md">
        <label className="label" htmlFor="reply">Xaridorga xabar (ixtiyoriy)</label>
        <textarea id="reply" rows={3} className="input resize-none" maxLength={1000} placeholder={action?.type === 'rejected' ? 'Masalan: afsuski, hozir bu miqdor yo\'q' : 'Masalan: ertaga soat 9 da olib boraman'} value={reply} onChange={(e) => setReply(e.target.value)} />
        <div className="mt-5 flex justify-end gap-2">
          <button className="btn-secondary" onClick={() => setAction(null)}>Bekor</button>
          <button className={action?.type === 'rejected' ? 'btn bg-red-600 text-white hover:bg-red-700' : 'btn-primary'} onClick={run} disabled={busy}>{busy ? 'Kuting...' : 'Tasdiqlash'}</button>
        </div>
      </Modal>
      <ConfirmModal open={action?.type === 'cancel'} onClose={() => setAction(null)} onConfirm={run} loading={busy} danger title="So'rovni bekor qilasizmi?" confirmText="Ha, bekor qilish" />
    </div>
  );
}
