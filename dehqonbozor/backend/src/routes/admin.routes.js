import { Router } from 'express';
import * as c from '../controllers/admin.controller.js';
import { deleteProduct } from '../controllers/product.controller.js';
import { protect, authorize } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import { objectIdParam } from '../validators/index.js';

const r = Router();
r.use(protect, authorize('admin'));

r.get('/stats', c.adminStats);
r.get('/users', c.listUsers);
r.patch('/users/:id/approve', validate([objectIdParam()]), c.setApproval);
r.patch('/users/:id/block', validate([objectIdParam()]), c.setBlocked);
r.get('/products', c.listAllProducts);
r.delete('/products/:id', validate([objectIdParam()]), deleteProduct);

export default r;
