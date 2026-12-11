import { Router } from 'express';
import rateLimit from 'express-rate-limit';
import * as c from '../controllers/auth.controller.js';
import { protect } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import { registerRules, loginRules, updateMeRules } from '../validators/index.js';

const r = Router();

// Brute-force protection / Parol tanlashga qarshi
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 30,
  standardHeaders: 'draft-8',
  legacyHeaders: false,
  message: { success: false, message: "Juda ko'p urinish. 15 daqiqadan keyin qayta urinib ko'ring" },
});

r.post('/register', authLimiter, validate(registerRules), c.register);
r.post('/login', authLimiter, validate(loginRules), c.login);
r.get('/me', protect, c.me);
r.patch('/me', protect, validate(updateMeRules), c.updateMe);

export default r;
