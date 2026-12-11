import { Review, Product, Request, notify } from '../models/index.js';
import { ApiError } from '../utils/ApiError.js';

// POST /reviews — only buyers with an accepted/completed deal may review
// Faqat kelishuv bo'lgan xaridor izoh qoldira oladi (soxta izohlarga qarshi)
export async function createReview(req, res) {
  const { product: productId, rating, comment } = req.body;
  const product = await Product.findById(productId);
  if (!product) throw ApiError.notFound('Mahsulot topilmadi');

  const hadDeal = await Request.exists({
    product: product._id,
    buyer: req.user._id,
    status: { $in: ['accepted', 'completed'] },
  });
  if (!hadDeal) throw ApiError.forbidden("Izoh qoldirish uchun avval fermer bilan kelishuv bo'lishi kerak");

  const review = await Review.create({ product: product._id, farmer: product.farmer, buyer: req.user._id, rating, comment });
  await Review.recalculate(product._id, product.farmer);
  await notify(product.farmer, {
    type: 'review_new',
    title: `Yangi baho: ${'★'.repeat(rating)}`,
    body: `${product.title}${comment ? ` — "${comment.slice(0, 100)}"` : ''}`,
    link: `/products/${product._id}`,
  });

  res.status(201).json({ success: true, review: await review.populate('buyer', 'name organization') });
}

// GET /reviews/can-review/:productId — UI helper / Izoh qoldira oladimi?
export async function canReview(req, res) {
  const [hadDeal, existing] = await Promise.all([
    Request.exists({ product: req.params.productId, buyer: req.user._id, status: { $in: ['accepted', 'completed'] } }),
    Review.exists({ product: req.params.productId, buyer: req.user._id }),
  ]);
  res.json({ success: true, canReview: Boolean(hadDeal && !existing), alreadyReviewed: Boolean(existing) });
}

// DELETE /reviews/:id — author or admin
export async function deleteReview(req, res) {
  const review = await Review.findById(req.params.id);
  if (!review) throw ApiError.notFound('Izoh topilmadi');
  if (req.user.role !== 'admin' && !review.buyer.equals(req.user._id)) throw ApiError.forbidden();
  await review.deleteOne();
  await Review.recalculate(review.product, review.farmer);
  res.json({ success: true });
}
