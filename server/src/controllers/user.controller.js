
import { User } from '../models/User.model.js';
import { ServiceRequest } from '../models/ServiceRequest.model.js';
import { Notification } from '../models/Notification.model.js';

import { ApiResponse } from '../utils/apiResponse.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { cloudinary } from '../config/cloudinary.js';

export const getProfile = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id).lean();
  res.status(200).json(new ApiResponse(200, 'Profile fetched', user));
});

export const updateProfile = asyncHandler(async (req, res) => {
  const { name, phone } = req.body;
  let updateData = { name, phone };

  if (req.file) {
    // upload to cloudinary
    const result = await cloudinary.uploader.upload(req.file.path, {
      folder: 'roadrescue/avatars'
    });
    updateData.avatar = { url: result.secure_url, publicId: result.public_id };
  }

  const updatedUser = await User.findByIdAndUpdate(req.user._id, updateData, { new: true, runValidators: true });
  res.status(200).json(new ApiResponse(200, 'Profile updated', updatedUser));
});

export const getRequestsHistory = asyncHandler(async (req, res) => {
  const page = parseInt(req.query.page) || 1;
  const limit = parseInt(req.query.limit) || 10;

  const requests = await ServiceRequest.find({ user: req.user._id }).
  populate('provider', 'name avatar providerProfile.avgRating phone').
  skip((page - 1) * limit).
  limit(limit).
  sort({ createdAt: -1 }).
  lean();

  const total = await ServiceRequest.countDocuments({ user: req.user._id });

  res.status(200).json(new ApiResponse(200, 'Requests history', {
    requests, total, page, pages: Math.ceil(total / limit)
  }));
});

export const getOwnNotifications = asyncHandler(async (req, res) => {
  const notifications = await Notification.find({ recipient: req.user._id }).
  sort({ createdAt: -1 }).
  lean();

  res.status(200).json(new ApiResponse(200, 'Notifications fetched', notifications));
});