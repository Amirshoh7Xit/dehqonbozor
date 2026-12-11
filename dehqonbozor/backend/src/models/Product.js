import mongoose from 'mongoose';
import { CATEGORIES, REGIONS, UNITS, PRODUCT_STATUS } from '../constants.js';

const productSchema = new mongoose.Schema(
  {
    farmer: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    title: { type: String, required: true, trim: true, maxlength: 100 },
    // Normalized name, used to group "today's prices" / Narxlarni guruhlash uchun
    nameKey: { type: String, index: true },
    category: { type: String, enum: CATEGORIES, required: true, index: true },
    description: { type: String, trim: true, maxlength: 2000 },
    quantity: { type: Number, required: true, min: 0 }, // available amount
    unit: { type: String, enum: UNITS, default: 'kg' },
    price: { type: Number, required: true, min: 0 }, // so'm per unit
    minOrder: { type: Number, min: 0, default: 1 },
    region: { type: String, enum: REGIONS, required: true, index: true },
    district: { type: String, trim: true, maxlength: 80 },
    photos: { type: [String], default: [] },
    delivery: { type: Boolean, default: false },
    harvestDate: { type: Date },
    status: { type: String, enum: PRODUCT_STATUS, default: 'active', index: true },
    ratingAvg: { type: Number, default: 0 },
    ratingCount: { type: Number, default: 0 },
    views: { type: Number, default: 0 },
  },
  { timestamps: true }
);

productSchema.index({ status: 1, createdAt: -1 });
productSchema.index({ status: 1, price: 1 });

productSchema.pre('validate', function setNameKey(next) {
  if (this.title) this.nameKey = this.title.trim().toLowerCase().replace(/\s+/g, ' ');
  next();
});

productSchema.set('toJSON', {
  transform: (_doc, ret) => {
    delete ret.__v;
    return ret;
  },
});

export const Product = mongoose.model('Product', productSchema);
