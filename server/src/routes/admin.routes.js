import { Router } from 'express';
import { getStats, getUsers, verifyProvider, banUser, getAllRequests } from '../controllers/admin.controller.js';
import { protect } from '../middleware/auth.middleware.js';
import { authorize as roleAuthorize } from '../middleware/role.middleware.js';

const router = Router();

router.use(protect);
router.use(roleAuthorize('admin'));

router.get('/stats', getStats);
router.get('/users', getUsers);
router.put('/users/:id/verify-provider', verifyProvider);
router.put('/users/:id/ban', banUser);
router.get('/requests', getAllRequests);

export default router;