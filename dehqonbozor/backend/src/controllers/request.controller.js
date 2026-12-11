import { Request, Product, notify } from '../models/index.js';
import { ApiError } from '../utils/ApiError.js';
import { ROLES } from '../constants.js';

const STATUS_LABEL = {
  accepted: 'qabul qilindi ✅',
  rejected: 'rad etildi',
  completed: 'yakunlandi 🎉',
};

// POST /requests — buyer sends a request / Xaridor so'rov yuboradi
export async function createRequest(req, res) {
  const { product: productId, quantity, message, contactPhone, deliveryNeeded } = req.body;
  const product = await Product.findById(productId).populate('farmer', 'isBlocked');
  if (!product || product.status !== 'active' || product.farmer?.isBlocked) {
    throw ApiError.badRequest("Bu e'lon hozir faol emas");
  }
  if (product.minOrder && quantity < product.minOrder) {
    throw ApiError.badRequest(`Minimal buyurtma: ${product.minOrder} ${product.unit}`);
  }
  if (quantity > product.quantity) {
    throw ApiError.badRequest(`Mavjud miqdor: ${product.quantity} ${product.unit}`);
  }

  const duplicate = await Request.exists({ product: product._id, buyer: req.user._id, status: 'pending' });
  if (duplicate) throw ApiError.conflict("Bu mahsulotga yuborilgan so'rovingiz hali ko'rib chiqilmoqda");

  const request = await Request.create({
    product: product._id,
    farmer: product.farmer._id,
    buyer: req.user._id,
    productSnapshot: { title: product.title, price: product.price, unit: product.unit, photo: product.photos[0] },
    quantity,
    message,
    contactPhone: contactPhone || req.user.phone,
    deliveryNeeded: Boolean(deliveryNeeded),
  });

  await notify(product.farmer._id, {
    type: 'request_new',
    title: `Yangi so'rov: ${product.title}`,
    body: `${req.user.organization || req.user.name} — ${quantity} ${product.unit}`,
    link: '/requests',
  });

  res.status(201).json({ success: true, request });
}

/**
 * Contacts are revealed only after the farmer accepts.
 * Kontaktlar faqat so'rov qabul qilingandan keyin ko'rinadi.
 */
function serialize(doc, viewerRole) {
  const r = doc.toJSON();
  const open = ['accepted', 'completed'].includes(r.status);
  if (viewerRole === ROLES.BUYER && r.farmer && !open) delete r.farmer.phone;
  if (viewerRole === ROLES.FARMER && !open) delete r.contactPhone;
  if (viewerRole === ROLES.FARMER && r.buyer && !open) delete r.buyer.phone;
  return r;
}

// GET /requests?status= — buyer: sent, farmer: incoming
export async function listRequests(req, res) {
  const role = req.user.role;
  const filter = role === ROLES.FARMER ? { farmer: req.user._id } : { buyer: req.user._id };
  if (req.query.status) filter.status = String(req.query.status);

  const items = await Request.find(filter)
    .sort({ createdAt: -1 })
    .limit(200)
    .populate('product', 'title photos price unit status category')
    .populate('farmer', 'name organization region phone ratingAvg')
    .populate('buyer', 'name organization region phone');

  // Counters for tabs / Tablar uchun sanoq
  const base = role === ROLES.FARMER ? { farmer: req.user._id } : { buyer: req.user._id };
  const countsAgg = await Request.aggregate([{ $match: base }, { $group: { _id: '$status', n: { $sum: 1 } } }]);
  const counts = Object.fromEntries(countsAgg.map((c) => [c._id, c.n]));

  res.json({ success: true, items: items.map((d) => serialize(d, role)), counts });
}

const TRANSITIONS = { pending: ['accepted', 'rejected'], accepted: ['completed', 'rejected'] };

// PATCH /requests/:id/status — farmer accepts/rejects/completes
export async function updateRequestStatus(req, res) {
  const request = await Request.findOne({ _id: req.params.id, farmer: req.user._id });
  if (!request) throw ApiError.notFound("So'rov topilmadi");

  const { status, farmerReply } = req.body;
  if (!TRANSITIONS[request.status]?.includes(status)) {
    throw ApiError.badRequest(`"${request.status}" holatidan "${status}" ga o'tib bo'lmaydi`);
  }

  request.status = status;
  if (farmerReply !== undefined) request.farmerReply = farmerReply;
  await request.save();

  await notify(request.buyer, {
    type: 'request_status',
    title: `So'rovingiz ${STATUS_LABEL[status]}`,
    body: `${request.productSnapshot?.title || 'Mahsulot'}${farmerReply ? ` — "${farmerReply.slice(0, 120)}"` : ''}`,
    link: '/requests',
  });

  res.json({ success: true, request });
}

// PATCH /requests/:id/cancel — buyer cancels a pending request
export async function cancelRequest(req, res) {
  const request = await Request.findOne({ _id: req.params.id, buyer: req.user._id });
  if (!request) throw ApiError.notFound("So'rov topilmadi");
  if (request.status !== 'pending') throw ApiError.badRequest("Faqat kutilayotgan so'rovni bekor qilish mumkin");

  request.status = 'cancelled';
  await request.save();
  await notify(request.farmer, {
    type: 'request_cancelled',
    title: "So'rov bekor qilindi",
    body: request.productSnapshot?.title,
    link: '/requests',
  });
  res.json({ success: true, request });
}
