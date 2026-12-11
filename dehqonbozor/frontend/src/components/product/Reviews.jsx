import { useState } from 'react';
import toast from 'react-hot-toast';
import { AnimatePresence, motion } from 'framer-motion';
import StarRating from '../ui/StarRating';
import { Avatar } from '../ui/misc';
import { reviewService } from '../../services/request.service';
import { timeAgo } from '../../lib/format';

export function ReviewList({ reviews, showProduct }) {
  if (!reviews.length) {
    return <p className="rounded-2xl bg-white p-6 text-center text-sm text-ink-500 ring-1 ring-ink-900/5">Hali izoh yo'q. Birinchi bo'lib baho bering! ⭐</p>;
  }
  return (
    <div className="space-y-3">
      <AnimatePresence initial={false}>
        {reviews.map((r) => (
          <motion.div key={r._id} layout initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} className="rounded-2xl bg-white p-5 ring-1 ring-ink-900/5">
            <div className="flex items-center gap-3">
              <Avatar name={r.buyer?.name} size="h-10 w-10" className="rounded-xl text-xs" />
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-semibold">{r.buyer?.organization || r.buyer?.name || 'Xaridor'}</p>
                <p className="text-xs text-ink-500">{timeAgo(r.createdAt)}{showProduct && r.product ? ` · ${r.product.title}` : ''}</p>
              </div>
              <StarRating value={r.rating} size={14} />
            </div>
            {r.comment && <p className="mt-3 text-sm leading-relaxed text-ink-700">{r.comment}</p>}
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
}

export function ReviewForm({ productId, onCreated }) {
  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState('');
  const [loading, setLoading] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    if (!rating) return toast.error('Yulduzcha bilan baho bering');
    setLoading(true);
    try {
      const r = await reviewService.create({ product: productId, rating, comment });
      toast.success('Rahmat! Bahoingiz qabul qilindi');
      onCreated?.(r.review);
    } catch (err) {
      toast.error(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <motion.form initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} onSubmit={submit} className="mb-4 rounded-2xl bg-linear-to-br from-brand-50 to-white p-5 ring-1 ring-brand-100">
      <p className="mb-2 font-semibold">Fermer bilan ishlash qanday bo'ldi?</p>
      <StarRating value={rating} onChange={setRating} size={28} />
      <textarea rows={3} maxLength={1000} className="input mt-3 resize-none" placeholder="Sifat, yetkazish, muomala haqida yozing..." value={comment} onChange={(e) => setComment(e.target.value)} />
      <button className="btn-primary mt-3" disabled={loading}>{loading ? 'Yuborilmoqda...' : 'Baho berish'}</button>
    </motion.form>
  );
}
