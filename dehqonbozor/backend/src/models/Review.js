import mongoose from 'mongoose';
import { Product } from './Product.js';
import { User } from './User.js';

const reviewSchema = new mongoose.Schema(
  {
    product: { type: mongoose.Schema.Types.ObjectId, ref: 'Product', required: true, index: true },
    farmer: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    buyer: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    rating: { type: Number, required: true, min: 1, max: 5 },
    comment: { type: String, trim: true, maxlength: 1000 },
  },
  { timestamps: true }
);

// One review per buyer per product / Bitta xaridor — bitta mahsulotga bitta izoh
reviewSchema.index({ product: 1, buyer: 1 }, { unique: true });

async function averageFor(match) {
  const [res] = await mongoose.model('Review').aggregate([
    { $match: match },
    { $group: { _id: null, avg: { $avg: '$rating' }, count: { $sum: 1 } } },
  ]);
  return { ratingAvg: res ? Math.round(res.avg * 10) / 10 : 0, ratingCount: res?.count || 0 };
}

/** Recalculate cached ratings on product and farmer / Reytinglarni qayta hisoblash */
reviewSchema.statics.recalculate = async function recalculate(productId, farmerId) {
  const [p, f] = await Promise.all([averageFor({ product: productId }), averageFor({ farmer: farmerId })]);
  await Promise.all([Product.updateOne({ _id: productId }, p), User.updateOne({ _id: farmerId }, f)]);
};

reviewSchema.set('toJSON', {
  transform: (_doc, ret) => {
    delete ret.__v;
    return ret;
  },
});

export const Review = mongoose.model('Review', reviewSchema);
