
import { Review } from '../models/Review.model.js';
import { User } from '../models/User.model.js';
import { ServiceRequest } from '../models/ServiceRequest.model.js';
import { AppError } from '../utils/AppError.js';
import { ApiResponse } from '../utils/apiResponse.js';
import { asyncHandler } from '../utils/asyncHandler.js';

export const submitReview = asyncHandler(async (req, res) => {
  const { providerId, requestId, rating, comment } = req.body;

  const request = await ServiceRequest.findById(requestId);
  if (!request) throw new AppError('Service request not found', 404);
  if (request.status !== 'completed') throw new AppError('Can only review completed requests', 400);

  const existingReview = await Review.findOne({ user: req.user._id, request: requestId });
  if (existingReview) throw new AppError('You have already reviewed this request', 400);

  const review = await Review.create({
    user: req.user._id,
    provider: providerId,
    request: requestId,
    rating,
    comment
  });

  // Calculate new average rating
  const reviews = await Review.find({ provider: providerId });
  const totalReviews = reviews.length;
  const avgRating = reviews.reduce((acc, curr) => acc + curr.rating, 0) / totalReviews;

  await User.findByIdAndUpdate(providerId, {
    'providerProfile.rating': avgRating,
    'providerProfile.totalReviews': totalReviews
  });

  res.status(201).json(new ApiResponse(201, 'Review submitted successfully', review));
});

export const getProviderReviews = asyncHandler(async (req, res) => {
  const providerId = req.params.id;
  const page = parseInt(req.query.page) || 1;
  const limit = parseInt(req.query.limit) || 10;

  const reviews = await Review.find({ provider: providerId }).
  populate('user', 'name avatar').
  skip((page - 1) * limit).
  limit(limit).
  sort({ createdAt: -1 }).
  lean();

  const total = await Review.countDocuments({ provider: providerId });

  res.status(200).json(new ApiResponse(200, 'Reviews fetched', {
    reviews,
    total,
    page,
    pages: Math.ceil(total / limit)
  }));
});