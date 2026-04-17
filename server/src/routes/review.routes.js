import { Router } from 'express';
import { submitReview, getProviderReviews } from '../controllers/review.controller.js';
import { protect } from '../middleware/auth.middleware.js';

const router = Router();

router.post('/', protect, submitReview);
router.get('/provider/:id', getProviderReviews); // open to public maybe

export default router;