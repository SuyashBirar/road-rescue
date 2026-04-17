import { Router } from 'express';

import {
  createRequest,
  getRequests,
  getSingleRequest,
  acceptRequest,
  declineRequest,
  completeRequest,
  cancelRequest,
  uploadRequestImages,
  updateStatus
} from '../controllers/serviceRequest.controller.js';

import { protect } from '../middleware/auth.middleware.js';
import { authorize as roleAuthorize } from '../middleware/role.middleware.js';
import { upload } from '../middleware/upload.middleware.js';

// (Optional but recommended)
// import { validate } from '../middleware/validate.middleware.js';
// import { createRequestSchema } from '../validators/serviceRequest.validator.js';

const router = Router();

/* =========================
   GLOBAL MIDDLEWARE
========================= */
router.use(protect);

/* =========================
   USER ROUTES
========================= */

// Create service request
router.post(
  '/',
  upload.array('images', 5),
  // validate(createRequestSchema),
  createRequest
);

// Get all requests (user/provider)
router.get('/', getRequests);

// Get single request
router.get('/:id', getSingleRequest);

// Cancel request (only user)
router.put(
  '/:id/cancel',
  roleAuthorize('user'),
  cancelRequest
);

/* =========================
   PROVIDER ROUTES
========================= */

// Accept request
router.put(
  '/:id/accept',
  roleAuthorize('provider'),
  acceptRequest
);

// Decline request
router.put(
  '/:id/decline',
  roleAuthorize('provider'),
  declineRequest
);

// Update status (inProgress, etc.)
router.put(
  '/:id/status',
  roleAuthorize('provider'),
  updateStatus
);

// Complete request
router.put(
  '/:id/complete',
  roleAuthorize('provider'),
  completeRequest
);

/* =========================
   IMAGE UPLOAD
========================= */

// Upload additional images to request
router.post(
  '/:id/images',
  upload.array('images', 5),
  uploadRequestImages
);

export default router;