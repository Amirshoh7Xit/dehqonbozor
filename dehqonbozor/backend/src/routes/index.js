import { Router } from 'express';
import authRoutes from './auth.routes.js';
import productRoutes from './product.routes.js';
import requestRoutes from './request.routes.js';
import reviewRoutes from './review.routes.js';
import notificationRoutes from './notification.routes.js';
import adminRoutes from './admin.routes.js';
import { getFarmer } from '../controllers/farmer.controller.js';
import { todayPrices, publicStats } from '../controllers/stats.controller.js';
import { validate } from '../middleware/validate.js';
import { objectIdParam } from '../validators/index.js';
import { CATEGORIES, REGIONS, UNITS } from '../constants.js';

const api = Router();

api.get('/health', (_req, res) => res.json({ success: true, status: 'ok', time: new Date().toISOString() }));
api.get('/meta', (_req, res) => res.json({ success: true, categories: CATEGORIES, regions: REGIONS, units: UNITS }));
api.get('/stats', publicStats);
api.get('/prices/today', todayPrices);
api.get('/farmers/:id', validate([objectIdParam()]), getFarmer);

api.use('/auth', authRoutes);
api.use('/products', productRoutes);
api.use('/requests', requestRoutes);
api.use('/reviews', reviewRoutes);
api.use('/notifications', notificationRoutes);
api.use('/admin', adminRoutes);

export default api;
