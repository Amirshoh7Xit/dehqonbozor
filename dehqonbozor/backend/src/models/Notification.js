import mongoose from 'mongoose';

const notificationSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    type: {
      type: String,
      enum: ['request_new', 'request_status', 'request_cancelled', 'review_new', 'farmer_approved', 'farmer_pending', 'system'],
      default: 'system',
    },
    title: { type: String, required: true, maxlength: 160 },
    body: { type: String, maxlength: 500 },
    link: { type: String, maxlength: 200 }, // frontend route
    isRead: { type: Boolean, default: false },
  },
  { timestamps: true }
);

notificationSchema.index({ user: 1, isRead: 1, createdAt: -1 });

notificationSchema.set('toJSON', {
  transform: (_doc, ret) => {
    delete ret.__v;
    return ret;
  },
});

export const Notification = mongoose.model('Notification', notificationSchema);

/** Fire-and-forget helper; notifications must never break the main flow */
export async function notify(userIds, payload) {
  const ids = Array.isArray(userIds) ? userIds : [userIds];
  try {
    await Notification.insertMany(ids.map((user) => ({ user, ...payload })));
  } catch (err) {
    console.error('notify failed:', err.message);
  }
}
