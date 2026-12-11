import { Router } from 'express';
import * as c from '../controllers/product.controller.js';
import { protect, authorize, optionalAuth, requireApprovedFarmer } from '../middleware/auth.js';
import { uploadProductPhotos } from '../middleware/upload.js';
import { validate } from '../middleware/validate.js';
import { createProductRules, updateProductRules, listProductRules, objectIdParam } from '../validators/index.js';

const r = Router();

r.get('/', validate(listProductRules), c.listProducts);
r.get('/mine', protect, authorize('farmer'), c.myProducts);
r.get('/:id', validate([objectIdParam()]), optionalAuth, c.getProduct);

// multer must run before validators so req.body is populated from multipart
r.post('/', protect, authorize('farmer'), requireApprovedFarmer, uploadProductPhotos, validate(createProductRules), c.createProduct);
r.patch('/:id', protect, authorize('farmer', 'admin'), uploadProductPhotos, validate(updateProductRules), c.updateProduct);
r.delete('/:id', protect, authorize('farmer', 'admin'), validate([objectIdParam()]), c.deleteProduct);

export default r;
