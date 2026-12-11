import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { Bell, CheckCheck } from 'lucide-react';
import { notificationService } from '../../services/request.service';
import { useUnreadCount } from '../../hooks/useUnreadCount';
import { timeAgo } from '../../lib/format';
import { Spinner } from '../ui/misc';

export const NOTIF_ICON = {
  request_new: '📩', request_status: '🤝', request_cancelled: '↩️', review_new: '⭐',
  farmer_approved: '✅', farmer_pending: '🧑‍🌾', system: '🔔',
};

export default function NotificationBell() {
  const { count, refresh } = useUnreadCount(true);
  const [open, setOpen] = useState(false);
  const [items, setItems] = useState(null);
  const ref = useRef(null);
  const navigate = useNavigate();

  useEffect(() => {
    if (!open) return;
    setItems(null);
    notificationService.list().then((r) => setItems(r.items.slice(0, 8))).catch(() => setItems([]));
    const onClick = (e) => !ref.current?.contains(e.target) && setOpen(false);
    document.addEventListener('mousedown', onClick);
    return () => document.removeEventListener('mousedown', onClick);
  }, [open]);

  const openItem = async (n) => {
    setOpen(false);
    if (!n.isRead) await notificationService.markRead(n._id).catch(() => {});
    refresh();
    if (n.link) navigate(n.link);
  };

  const readAll = async () => {
    await notificationService.markAllRead();
    setItems((list) => list?.map((n) => ({ ...n, isRead: true })));
    refresh();
  };

  return (
    <div className="relative" ref={ref}>
      <motion.button
        whileTap={{ scale: 0.9 }}
        onClick={() => setOpen((o) => !o)}
        className="relative rounded-xl p-2.5 text-ink-700 transition hover:bg-brand-50 hover:text-brand-700"
        aria-label={`Bildirishnomalar${count ? `: ${count} ta yangi` : ''}`}
      >
        <motion.span className="block" animate={count ? { rotate: [0, -14, 12, -8, 0] } : {}} transition={{ duration: 0.6 }} key={count}>
          <Bell className="h-5 w-5" />
        </motion.span>
        <AnimatePresence>
          {count > 0 && (
            <motion.span
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              exit={{ scale: 0 }}
              transition={{ type: 'spring', stiffness: 500, damping: 18 }}
              className="absolute right-1 top-1 flex h-4.5 min-w-4.5 items-center justify-center rounded-full bg-red-500 px-1 text-[10px] font-bold text-white ring-2 ring-white"
            >
              {count > 9 ? '9+' : count}
            </motion.span>
          )}
        </AnimatePresence>
      </motion.button>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: 8, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 8, scale: 0.97 }}
            transition={{ duration: 0.18 }}
            className="fixed inset-x-3 top-[4.5rem] z-50 origin-top-right overflow-hidden rounded-2xl border border-ink-900/5 bg-white shadow-lift sm:absolute sm:inset-x-auto sm:right-0 sm:top-12 sm:w-96"
          >
            <div className="flex items-center justify-between border-b border-ink-900/5 px-4 py-3">
              <p className="font-semibold">Bildirishnomalar</p>
              <button onClick={readAll} className="flex items-center gap-1 text-xs font-semibold text-brand-600 hover:text-brand-800">
                <CheckCheck className="h-4 w-4" /> Hammasini o'qish
              </button>
            </div>
            <div className="max-h-96 overflow-y-auto">
              {!items && <div className="flex justify-center py-8"><Spinner /></div>}
              {items?.length === 0 && <p className="px-4 py-10 text-center text-sm text-ink-500">Hozircha bildirishnoma yo'q 🌿</p>}
              {items?.map((n) => (
                <button
                  key={n._id}
                  onClick={() => openItem(n)}
                  className={`flex w-full gap-3 px-4 py-3 text-left transition hover:bg-brand-50/60 ${n.isRead ? '' : 'bg-brand-50/40'}`}
                >
                  <span className="text-xl">{NOTIF_ICON[n.type] || '🔔'}</span>
                  <span className="min-w-0 flex-1">
                    <span className="block text-sm font-semibold text-ink-900">{n.title}</span>
                    {n.body && <span className="line-clamp-2 block text-xs text-ink-500">{n.body}</span>}
                    <span className="mt-1 block text-[11px] text-ink-500/80">{timeAgo(n.createdAt)}</span>
                  </span>
                  {!n.isRead && <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-brand-500" />}
                </button>
              ))}
            </div>
            <Link to="/notifications" onClick={() => setOpen(false)} className="block border-t border-ink-900/5 py-3 text-center text-sm font-semibold text-brand-700 hover:bg-brand-50">
              Barchasini ko'rish
            </Link>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
