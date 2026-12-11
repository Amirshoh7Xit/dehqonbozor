import { Notification } from '../models/index.js';

// GET /notifications
export async function listNotifications(req, res) {
  const [items, unread] = await Promise.all([
    Notification.find({ user: req.user._id }).sort({ createdAt: -1 }).limit(50),
    Notification.countDocuments({ user: req.user._id, isRead: false }),
  ]);
  res.json({ success: true, items, unread });
}

// GET /notifications/unread-count — cheap endpoint for polling
export async function unreadCount(req, res) {
  const unread = await Notification.countDocuments({ user: req.user._id, isRead: false });
  res.json({ success: true, unread });
}

// PATCH /notifications/:id/read
export async function markRead(req, res) {
  await Notification.updateOne({ _id: req.params.id, user: req.user._id }, { isRead: true });
  res.json({ success: true });
}

// PATCH /notifications/read-all
export async function markAllRead(req, res) {
  await Notification.updateMany({ user: req.user._id, isRead: false }, { isRead: true });
  res.json({ success: true });
}
