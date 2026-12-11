import { Router } from 'express';
import * as c from '../controllers/request.controller.js';
import { protect, authorize } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import { createRequestRules, updateRequestStatusRules, objectIdParam } from '../validators/index.js';

const r = Router();
r.use(protect);

r.get('/', authorize('buyer', 'farmer'), c.listRequests);
r.post('/', authorize('buyer'), validate(createRequestRules), c.createRequest);
r.patch('/:id/status', authorize('farmer'), validate(updateRequestStatusRules), c.updateRequestStatus);
r.patch('/:id/cancel', authorize('buyer'), validate([objectIdParam()]), c.cancelRequest);

export default r;
