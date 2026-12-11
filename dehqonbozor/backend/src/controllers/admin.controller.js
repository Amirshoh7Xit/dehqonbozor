import { User, Product, Request, Review, notify } from '../models/index.js';
import { ApiError } from '../utils/ApiError.js';
import { escapeRegex, getPagination, paginated } from '../utils/helpers.js';
import { ROLES } from '../constants.js';

// GET /admin/stats
export async function adminStats(_req, res) {
  const [users, pendingFarmers, products, requests, reviews] = await Promise.all([
    User.aggregate([{ $group: { _id: '$role', n: { $sum: 1 } } }]),
    User.countDocuments({ role: ROLES.FARMER, isApproved: false }),
    Product.aggregate([{ $group: { _id: '$status', n: { $sum: 1 } } }]),
    Request.aggregate([{ $group: { _id: '$status', n: { $sum: 1 } } }]),
    Review.countDocuments(),
  ]);
  const toMap = (arr) => Object.fromEntries(arr.map((x) => [x._id, x.n]));
  res.json({ success: true, stats: { users: toMap(users), pendingFarmers, products: toMap(products), requests: toMap(requests), reviews } });
}

// GET /admin/users?role=&status=pending|blocked&q=
export async function listUsers(req, res) {
  const { role, status, q } = req.query;
  const { page, limit, skip } = getPagination(req.query, { defaultLimit: 20 });
  const filter = {};
  if (role) filter.role = String(role);
  if (status === 'pending') Object.assign(filter, { role: ROLES.FARMER, isApproved: false });
  if (status === 'blocked') filter.isBlocked = true;
  if (q) {
    const rx = new RegExp(escapeRegex(String(q)), 'i');
    filter.$or = [{ name: rx }, { phone: rx }, { organization: rx }];
  }
  const [items, total] = await Promise.all([
    User.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limit),
    User.countDocuments(filter),
  ]);
  res.json({ success: true, ...paginated(items, total, page, limit) });
}

// PATCH /admin/users/:id/approve  { approved: boolean }
export async function setApproval(req, res) {
  const user = await User.findOne({ _id: req.params.id, role: ROLES.FARMER });
  if (!user) throw ApiError.notFound('Fermer topilmadi');
  user.isApproved = req.body.approved !== false;
  await user.save();
  if (user.isApproved) {
    await notify(user._id, {
      type: 'farmer_approved',
      title: 'Hisobingiz tasdiqlandi 🎉',
      body: "Endi mahsulot e'lon qilishingiz mumkin",
      link: '/dashboard/products/new',
    });
  }
  res.json({ success: true, user });
}

// PATCH /admin/users/:id/block  { blocked: boolean }
export async function setBlocked(req, res) {
  const user = await User.findById(req.params.id);
  if (!user) throw ApiError.notFound('Foydalanuvchi topilmadi');
  if (user.role === ROLES.ADMIN) throw ApiError.badRequest('Adminni bloklab bo\'lmaydi');
  user.isBlocked = req.body.blocked !== false;
  await user.save();
  res.json({ success: true, user });
}

// GET /admin/products?q=&status=
export async function listAllProducts(req, res) {
  const { q, status } = req.query;
  const { page, limit, skip } = getPagination(req.query, { defaultLimit: 20 });
  const filter = {};
  if (status) filter.status = String(status);
  if (q) filter.title = new RegExp(escapeRegex(String(q)), 'i');
  const [items, total] = await Promise.all([
    Product.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limit).populate('farmer', 'name phone organization'),
    Product.countDocuments(filter),
  ]);
  res.json({ success: true, ...paginated(items, total, page, limit) });
}
