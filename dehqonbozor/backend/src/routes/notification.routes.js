import { Router } from 'express';
import * as c from '../controllers/notification.controller.js';
import { protect } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import { objectIdParam } from '../validators/index.js';

const r = Router();
r.use(protect);

r.get('/', c.listNotifications);
r.get('/unread-count', c.unreadCount);
r.patch('/read-all', c.markAllRead);
r.patch('/:id/read', validate([objectIdParam()]), c.markRead);

export default r;
