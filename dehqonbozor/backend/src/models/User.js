import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import { ROLES, REGIONS, PHONE_REGEX } from '../constants.js';

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 80 },
    phone: { type: String, required: true, unique: true, match: PHONE_REGEX },
    password: { type: String, required: true, minlength: 6, select: false },
    role: { type: String, enum: Object.values(ROLES), default: ROLES.BUYER, index: true },
    region: { type: String, enum: REGIONS, required: true },
    // Farm name (farmer) or business name (buyer: restaurant, cafe...) / Xo'jalik yoki biznes nomi
    organization: { type: String, trim: true, maxlength: 120 },
    bio: { type: String, trim: true, maxlength: 600 },
    // Farmers must be approved by admin before listing / Fermer admin tasdig'idan keyin e'lon beradi
    isApproved: { type: Boolean, default: false },
    isBlocked: { type: Boolean, default: false },
    ratingAvg: { type: Number, default: 0 },
    ratingCount: { type: Number, default: 0 },
  },
  { timestamps: true }
);

userSchema.pre('save', async function hashPassword() {
  if (this.isNew && this.role !== ROLES.FARMER && this.isApproved === false) this.isApproved = true;
  if (!this.isModified('password')) return;
  this.password = await bcrypt.hash(this.password, 12);
});

userSchema.methods.comparePassword = function comparePassword(plain) {
  return bcrypt.compare(plain, this.password);
};

userSchema.set('toJSON', {
  transform: (_doc, ret) => {
    delete ret.password;
    delete ret.__v;
    return ret;
  },
});

export const User = mongoose.model('User', userSchema);
