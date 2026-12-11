import mongoose from 'mongoose';
import { REQUEST_STATUS, PHONE_REGEX } from '../constants.js';

// Buyer → farmer purchase request / Xaridorning fermerga so'rovi
const requestSchema = new mongoose.Schema(
  {
    product: { type: mongoose.Schema.Types.ObjectId, ref: 'Product', required: true, index: true },
    farmer: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    buyer: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    // Snapshot so history survives product edits/deletion / E'lon o'chsa ham tarix qoladi
    productSnapshot: {
      title: String,
      price: Number,
      unit: String,
      photo: String,
    },
    quantity: { type: Number, required: true, min: 0.01 },
    message: { type: String, trim: true, maxlength: 1000 },
    contactPhone: { type: String, match: PHONE_REGEX },
    deliveryNeeded: { type: Boolean, default: false },
    status: { type: String, enum: REQUEST_STATUS, default: 'pending', index: true },
    farmerReply: { type: String, trim: true, maxlength: 1000 },
  },
  { timestamps: true }
);

requestSchema.set('toJSON', {
  transform: (_doc, ret) => {
    delete ret.__v;
    return ret;
  },
});

export const Request = mongoose.model('Request', requestSchema);
