
import { Notification } from '../models/Notification.model.js';
import { ApiResponse } from '../utils/apiResponse.js';
import { asyncHandler } from '../utils/asyncHandler.js';

export const getNotifications = asyncHandler(async (req, res) => {
  const notifications = await Notification.find({ recipient: req.user._id }).
  sort({ createdAt: -1 }).
  lean();
  res.status(200).json(new ApiResponse(200, 'Notifications fetched', notifications));
});

export const markRead = asyncHandler(async (req, res) => {
  const notification = await Notification.findOneAndUpdate(
    { _id: req.params.id, recipient: req.user._id },
    { isRead: true },
    { new: true }
  );
  res.status(200).json(new ApiResponse(200, 'Notification marked read', notification));
});

export const markAllRead = asyncHandler(async (req, res) => {
  await Notification.updateMany(
    { recipient: req.user._id, isRead: false },
    { isRead: true }
  );
  res.status(200).json(new ApiResponse(200, 'All notifications marked read', {}));
});