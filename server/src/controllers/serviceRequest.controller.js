import { ServiceRequest } from '../models/ServiceRequest.model.js';
import { Notification } from '../models/Notification.model.js';
import { AppError } from '../utils/AppError.js';
import { ApiResponse } from '../utils/apiResponse.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { cloudinary } from '../config/cloudinary.js';
import { io } from '../config/socket.js';

/* =========================
   CREATE REQUEST
========================= */
export const createRequest = asyncHandler(async (req, res) => {
  const { providerId, location, problemType, description } = req.body;

  if (
    !location ||
    location.lat === undefined ||
    location.lng === undefined
  ) {
    throw new AppError("Valid location required", 400);
  }

  const files = req.files || [];
  const images = [];

  for (const file of files) {
    const result = await cloudinary.uploader.upload(file.path, {
      folder: 'roadrescue/requests'
    });

    images.push({
      url: result.secure_url,
      publicId: result.public_id
    });
  }

  const newRequest = await ServiceRequest.create({
    user: req.user._id,
    provider: providerId || null,
    problemType,
    description,
    images,
    location: {
      type: 'Point',
      coordinates: [
        parseFloat(location.lng),
        parseFloat(location.lat)
      ],
      address: location.address || ""
    }
  });

  if (providerId) {
    io.to(providerId).emit('notification:new', newRequest);
  } else {
    io.to('providers').emit('request:new', newRequest);
  }

  res.status(201).json(
    new ApiResponse(201, 'Request created', newRequest)
  );
});


/* =========================
   GET REQUESTS
========================= */
export const getRequests = asyncHandler(async (req, res) => {
  const { role, _id } = req.user;

  let requests = [];

  if (role === 'user') {
    requests = await ServiceRequest.find({ user: _id })
      .populate('user provider')
      .sort({ createdAt: -1 })
      .lean();
  }

  if (role === 'provider') {
    const assigned = await ServiceRequest.find({
      provider: _id,
      status: { $in: ['accepted', 'inProgress'] }
    }).populate('user').lean();

    const nearby = await ServiceRequest.find({
      status: 'pending',
      provider: null
    }).populate('user').lean();

    requests = [...assigned, ...nearby];

    requests.sort((a, b) =>
      new Date(b.createdAt) - new Date(a.createdAt)
    );
  }

  res.status(200).json(
    new ApiResponse(200, 'Requests fetched', requests)
  );
});


/* =========================
   ACCEPT REQUEST (FIXED)
========================= */
export const acceptRequest = asyncHandler(async (req, res) => {

  // 🔥 ATOMIC UPDATE (prevents double acceptance)
  const request = await ServiceRequest.findOneAndUpdate(
    {
      _id: req.params.id,
      status: 'pending',
      provider: null
    },
    {
      $set: {
        status: 'accepted',
        provider: req.user._id,
        acceptedAt: new Date()
      }
    },
    { new: true }
  );

  if (!request) {
    throw new AppError('Request already taken or not available', 400);
  }

  await Notification.create({
    recipient: request.user,
    type: 'request_accepted',
    title: 'Request Accepted',
    message: 'A provider has accepted your request.',
    relatedRequest: request._id
  });

  // notify user
  io.to(request.user.toString()).emit('request:statusUpdate', request);

  // remove from all providers
  io.to('providers').emit('request:accepted', request);

  res.status(200).json(
    new ApiResponse(200, 'Request accepted', request)
  );
});


/* =========================
   UPDATE STATUS (Generic)
========================= */
export const updateStatus = asyncHandler(async (req, res) => {
  const { status } = req.body;
  const { id } = req.params;

  const request = await ServiceRequest.findById(id);
  if (!request) throw new AppError('Request not found', 404);

  // Authorization check: only assigned provider can update status
  if (request.provider.toString() !== req.user._id.toString()) {
    throw new AppError('Not authorized to update this request', 401);
  }

  request.status = status;
  await request.save();

  // Notify user
  io.to(request.user.toString()).emit('request:statusUpdate', request);

  res.status(200).json(
    new ApiResponse(200, `Status updated to ${status}`, request)
  );
});


/* =========================
   DECLINE REQUEST
========================= */
export const declineRequest = asyncHandler(async (req, res) => {
  const request = await ServiceRequest.findById(req.params.id);

  if (!request) throw new AppError('Request not found', 404);

  request.provider = null;
  await request.save();

  res.status(200).json(
    new ApiResponse(200, 'Request declined', request)
  );
});


/* =========================
   COMPLETE REQUEST
========================= */
export const completeRequest = asyncHandler(async (req, res) => {
  const { finalCost } = req.body;

  const request = await ServiceRequest.findById(req.params.id);

  if (!request) throw new AppError('Request not found', 404);

  request.status = 'completed';
  request.completedAt = new Date();

  if (finalCost) request.finalCost = finalCost;

  await request.save();

  io.to(request.user.toString()).emit(
    'request:statusUpdate',
    request
  );

  io.to('providers').emit('request:completed', request);

  res.status(200).json(
    new ApiResponse(200, 'Request completed', request)
  );
});

export const cancelRequest = asyncHandler(async (req, res) => {
  const request = await ServiceRequest.findById(req.params.id);

  if (!request) throw new AppError('Request not found', 404);

  // Only user who created request can cancel
  if (request.user.toString() !== req.user._id.toString()) {
    throw new AppError('Not authorized to cancel this request', 401);
  }

  request.status = 'cancelled';
  await request.save();

  io.to(request.provider?.toString()).emit(
    'request:cancelled',
    request
  );

  res.status(200).json(
    new ApiResponse(200, 'Request cancelled', request)
  );
});

export const getSingleRequest = asyncHandler(async (req, res) => {
  const request = await ServiceRequest.findById(req.params.id)
    .populate('user provider');

  if (!request) {
    throw new AppError('Request not found', 404);
  }

  res.status(200).json(
    new ApiResponse(200, 'Request fetched', request)
  );
});

export const uploadRequestImages = asyncHandler(async (req, res) => {
  const request = await ServiceRequest.findById(req.params.id);

  if (!request) {
    throw new AppError('Request not found', 404);
  }

  const files = req.files || [];
  const images = [];

  for (const file of files) {
    const result = await cloudinary.uploader.upload(file.path, {
      folder: 'roadrescue/requests'
    });

    images.push({
      url: result.secure_url,
      publicId: result.public_id
    });
  }

  request.images.push(...images);
  await request.save();

  res.status(200).json(
    new ApiResponse(200, 'Images uploaded successfully', request)
  );
});