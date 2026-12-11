import { Product, User, Request } from '../models/index.js';
import { ROLES } from '../constants.js';

/**
 * GET /prices/today — "Bugungi narxlar"
 * Aggregates active listings by product name & unit: avg/min/max price and offer count.
 * Faol e'lonlar bo'yicha o'rtacha, eng past va eng yuqori narx.
 */
export async function todayPrices(req, res) {
  const limit = Math.min(50, Number(req.query.limit) || 20);
  const blocked = await User.find({ role: ROLES.FARMER, isBlocked: true }).distinct('_id');
  const weekAgo = new Date(Date.now() - 7 * 24 * 3600 * 1000);

  const items = await Product.aggregate([
    { $match: { status: 'active', farmer: { $nin: blocked } } },
    {
      $group: {
        _id: { name: '$nameKey', unit: '$unit' },
        title: { $first: '$title' },
        category: { $first: '$category' },
        avg: { $avg: '$price' },
        min: { $min: '$price' },
        max: { $max: '$price' },
        offers: { $sum: 1 },
        regions: { $addToSet: '$region' },
        updatedAt: { $max: '$updatedAt' },
        // Avg of listings older than a week — for a simple trend / Haftalik o'zgarish
        oldSum: { $sum: { $cond: [{ $lt: ['$createdAt', weekAgo] }, '$price', 0] } },
        oldCount: { $sum: { $cond: [{ $lt: ['$createdAt', weekAgo] }, 1, 0] } },
      },
    },
    { $sort: { offers: -1, title: 1 } },
    { $limit: limit },
    {
      $project: {
        _id: 0,
        name: '$_id.name',
        unit: '$_id.unit',
        title: 1, category: 1, offers: 1, regions: 1, updatedAt: 1,
        avg: { $round: ['$avg', 0] },
        min: 1,
        max: 1,
        weekAgoAvg: { $cond: [{ $gt: ['$oldCount', 0] }, { $round: [{ $divide: ['$oldSum', '$oldCount'] }, 0] }, null] },
      },
    },
  ]);

  res.json({ success: true, date: new Date().toISOString(), items });
}

// GET /stats — public counters for landing page / Bosh sahifa statistikasi
export async function publicStats(_req, res) {
  const [products, farmers, buyers, deals, byCategory] = await Promise.all([
    Product.countDocuments({ status: 'active' }),
    User.countDocuments({ role: ROLES.FARMER, isApproved: true, isBlocked: false }),
    User.countDocuments({ role: ROLES.BUYER }),
    Request.countDocuments({ status: { $in: ['accepted', 'completed'] } }),
    Product.aggregate([{ $match: { status: 'active' } }, { $group: { _id: '$category', n: { $sum: 1 } } }]),
  ]);
  res.json({
    success: true,
    stats: { products, farmers, buyers, deals, byCategory: Object.fromEntries(byCategory.map((c) => [c._id, c.n])) },
  });
}
