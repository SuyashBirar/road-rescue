import { Router } from 'express';
import { getNearbyProviders, getProviderProfile, toggleAvailability, updateLocation, getDashboardStats } from '../controllers/provider.controller.js';
import { protect } from '../middleware/auth.middleware.js';

// Note: authorize doesn't exist yet properly, let's import it from role.middleware
import { authorize as roleAuthorize } from '../middleware/role.middleware.js';

const router = Router();

router.get('/nearby', getNearbyProviders);
router.get('/:id', getProviderProfile);

router.use(protect);
router.use(roleAuthorize('provider'));

router.put('/availability', toggleAvailability);
router.put('/location', updateLocation);
router.get('/dashboard/stats', getDashboardStats);

export default router;