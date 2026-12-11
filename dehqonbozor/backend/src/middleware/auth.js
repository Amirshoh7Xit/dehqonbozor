import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';
import { User } from '../models/index.js';
import { ApiError } from '../utils/ApiError.js';
import { ROLES } from '../constants.js';

export const signToken = (user) =>
  jwt.sign({ sub: user._id.toString(), role: user.role }, env.jwtSecret, { expiresIn: env.jwtExpiresIn });

/** Require a valid JWT (Authorization: Bearer <token>) / Login talab qiladi */
export async function protect(req, _res, next) {
  const header = req.headers.authorization || '';
  const token = header.startsWith('Bearer ') ? header.slice(7) : null;
  if (!token) throw ApiError.unauthorized();

  let payload;
  try {
    payload = jwt.verify(token, env.jwtSecret);
  } catch {
    throw ApiError.unauthorized('Sessiya muddati tugagan, qayta kiring');
  }

  const user = await User.findById(payload.sub);
  if (!user) throw ApiError.unauthorized('Foydalanuvchi topilmadi');
  if (user.isBlocked) throw ApiError.forbidden('Hisobingiz bloklangan');

  req.user = user;
  next();
}

/** Restrict to roles / Faqat ko'rsatilgan rollar uchun */
export const authorize = (...roles) => (req, _res, next) => {
  if (!roles.includes(req.user?.role)) throw ApiError.forbidden();
  next();
};

/** Farmer must be approved by admin / Fermer tasdiqlangan bo'lishi kerak */
export function requireApprovedFarmer(req, _res, next) {
  if (req.user.role === ROLES.FARMER && !req.user.isApproved) {
    throw ApiError.forbidden("Hisobingiz hali admin tomonidan tasdiqlanmagan");
  }
  next();
}

/** Attach user if a valid token is present, otherwise continue as guest */
export async function optionalAuth(req, res, next) {
  if (!req.headers.authorization) return next();
  try {
    await protect(req, res, () => {});
  } catch {
    // ignore invalid token for public routes / Ommaviy sahifalarda xatoni e'tiborsiz qoldiramiz
  }
  next();
}
