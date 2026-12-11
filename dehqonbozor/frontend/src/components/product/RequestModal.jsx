import { useState } from 'react';
import toast from 'react-hot-toast';
import { motion } from 'framer-motion';
import Modal from '../ui/Modal';
import { requestService } from '../../services/request.service';
import { useAuth } from '../../context/AuthContext';
import { unitLabel } from '../../lib/constants';
import { formatPrice, fromE164, toE164 } from '../../lib/format';

/** Buyer → farmer request form / So'rov yuborish oynasi */
export default function RequestModal({ open, onClose, product, onSent }) {
  const { user } = useAuth();
  const [form, setForm] = useState({
    quantity: product.minOrder || 1,
    message: '',
    phone: fromE164(user?.phone || ''),
    deliveryNeeded: false,
  });
  const [loading, setLoading] = useState(false);
  const total = (Number(form.quantity) || 0) * product.price;
  const unit = unitLabel(product.unit);

  const submit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await requestService.create({
        product: product._id,
        quantity: Number(form.quantity),
        message: form.message,
        contactPhone: form.phone ? toE164(form.phone) : undefined,
        deliveryNeeded: form.deliveryNeeded,
      });
      toast.success("So'rov yuborildi! Fermer javobini bildirishnomalarda ko'rasiz 🎉");
      onSent?.();
      onClose();
    } catch (err) {
      toast.error(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal open={open} onClose={onClose} title={`So'rov: ${product.title}`}>
      <form onSubmit={submit} className="space-y-4">
        <div>
          <label className="label" htmlFor="rq-qty">Miqdor ({unit})</label>
          <input
            id="rq-qty" type="number" required className="input text-lg font-semibold"
            min={product.minOrder || 0.01} max={product.quantity} step="any"
            value={form.quantity} onChange={(e) => setForm({ ...form, quantity: e.target.value })}
          />
          <p className="mt-1 text-xs text-ink-500">Minimal: {product.minOrder || 1} {unit} · Mavjud: {product.quantity.toLocaleString('ru-RU')} {unit}</p>
        </div>
        <div>
          <label className="label" htmlFor="rq-msg">Xabar (ixtiyoriy)</label>
          <textarea id="rq-msg" rows={3} maxLength={1000} className="input resize-none" placeholder="Masalan: har hafta kerak bo'ladi, qachon olib kelasiz?" value={form.message} onChange={(e) => setForm({ ...form, message: e.target.value })} />
        </div>
        <div>
          <label className="label" htmlFor="rq-phone">Aloqa telefoni</label>
          <div className="flex">
            <span className="flex items-center rounded-l-xl border border-r-0 border-ink-900/10 bg-ink-900/[0.03] px-3 text-sm text-ink-500">+998</span>
            <input id="rq-phone" className="input rounded-l-none" inputMode="numeric" maxLength={9} pattern="[0-9]{9}" placeholder="901234567" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value.replace(/[^0-9]/g, '') })} />
          </div>
          <p className="mt-1 text-xs text-ink-500">Fermer so'rovni qabul qilgandan keyingina raqamingizni ko'radi.</p>
        </div>
        {product.delivery && (
          <label className="flex cursor-pointer items-center gap-3 rounded-xl bg-brand-50 p-3 text-sm">
            <input type="checkbox" className="h-4 w-4 accent-brand-600" checked={form.deliveryNeeded} onChange={(e) => setForm({ ...form, deliveryNeeded: e.target.checked })} />
            Yetkazib berish kerak
          </label>
        )}
        <div className="flex items-center justify-between rounded-2xl bg-linear-to-br from-brand-50 to-white p-4 ring-1 ring-brand-100">
          <span className="text-sm text-ink-500">Taxminiy summa</span>
          <motion.span key={total} initial={{ scale: 1.15, color: '#12b76a' }} animate={{ scale: 1, color: '#027a48' }} className="font-display text-xl font-bold">
            {formatPrice(total)}
          </motion.span>
        </div>
        <button className="btn-primary btn-lg w-full" disabled={loading}>{loading ? 'Yuborilmoqda...' : "So'rov yuborish"}</button>
      </form>
    </Modal>
  );
}
