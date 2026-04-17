import { Router } from 'express';
import { getProfile, updateProfile, getRequestsHistory, getOwnNotifications } from '../controllers/user.controller.js';
import { protect } from '../middleware/auth.middleware.js';
import { upload } from '../middleware/upload.middleware.js';

const router = Router();

router.use(protect);

router.get('/profile', getProfile);
router.put('/profile', upload.single('avatar'), updateProfile);
router.get('/requests/history', getRequestsHistory);
router.get('/notifications', getOwnNotifications);

export default router;