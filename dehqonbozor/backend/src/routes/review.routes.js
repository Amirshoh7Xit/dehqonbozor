import { Router } from 'express';
import * as c from '../controllers/review.controller.js';
import { protect, authorize } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import { createReviewRules, objectIdParam } from '../validators/index.js';

const r = Router();
r.use(protect);

r.post('/', authorize('buyer'), validate(createReviewRules), c.createReview);
r.get('/can-review/:productId', authorize('buyer'), validate([objectIdParam('productId')]), c.canReview);
r.delete('/:id', validate([objectIdParam()]), c.deleteReview);

export default r;
