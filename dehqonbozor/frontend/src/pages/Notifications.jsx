import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { CheckCheck } from 'lucide-react';
import { EmptyState, PageHeader } from '../components/ui/misc';
import Skeleton from '../components/ui/Skeleton';
import { fadeUpItem, staggerContainer } from '../components/ui/Reveal';
import { NOTIF_ICON } from '../components/layout/NotificationBell';
import { notificationService } from '../services/request.service';
import { emitNotificationsChanged } from '../hooks/useUnreadCount';
import { timeAgo } from '../lib/format';

export default function Notifications() {
  const [items, setItems] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    notificationService.list().then((r) => setItems(r.items)).catch(() => setItems([]));
  }, []);

  const open = async (n) => {
    if (!n.isRead) {
      await notificationService.markRead(n._id).catch(() => {});
      emitNotificationsChanged();
    }
    if (n.link) navigate(n.link);
    else setItems((l) => l.map((x) => (x._id === n._id ? { ...x, isRead: true } : x)));
  };

  const readAll = async () => {
    await notificationService.markAllRead();
    setItems((l) => l.map((x) => ({ ...x, isRead: true })));
    emitNotificationsChanged();
  };

  return (
    <div className="container-page max-w-3xl pb-10 pt-28">
      <PageHeader title="Bildirishnomalar">
        {items?.some((n) => !n.isRead) && <button className="btn-secondary" onClick={readAll}><CheckCheck className="h-4 w-4" /> Hammasini o'qilgan qilish</button>}
      </PageHeader>
      {!items ? (
        <div className="space-y-3">{Array.from({ length: 5 }).map((_, i) => <Skeleton key={i} className="h-20 rounded-2xl" />)}</div>
      ) : items.length === 0 ? (
        <EmptyState emoji="🔔" title="Bildirishnoma yo'q" text="Yangi so'rovlar va javoblar shu yerda paydo bo'ladi." />
      ) : (
        <motion.div variants={staggerContainer(0.04)} initial="hidden" animate="show" className="space-y-2">
          {items.map((n) => (
            <motion.button key={n._id} variants={fadeUpItem} onClick={() => open(n)} className={`flex w-full gap-4 rounded-2xl p-4 text-left ring-1 transition hover:-translate-y-0.5 hover:shadow-soft ${n.isRead ? 'bg-white ring-ink-900/5' : 'bg-brand-50/70 ring-brand-100'}`}>
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-white text-xl shadow-sm">{NOTIF_ICON[n.type] || '🔔'}</span>
              <span className="min-w-0 flex-1">
                <span className="block font-semibold">{n.title}</span>
                {n.body && <span className="block text-sm text-ink-500">{n.body}</span>}
                <span className="mt-1 block text-xs text-ink-500/80">{timeAgo(n.createdAt)}</span>
              </span>
              {!n.isRead && <span className="mt-2 h-2.5 w-2.5 shrink-0 rounded-full bg-brand-500" />}
            </motion.button>
          ))}
        </motion.div>
      )}
    </div>
  );
}
