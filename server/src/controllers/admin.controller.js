
import { User } from '../models/User.model.js';
import { ServiceRequest } from '../models/ServiceRequest.model.js';
import { AppError } from '../utils/AppError.js';
import { ApiResponse } from '../utils/apiResponse.js';
import { asyncHandler } from '../utils/asyncHandler.js';

export const getStats = asyncHandler(async (req, res) => {
  const totalUsers = await User.countDocuments({ role: 'user' });
  const totalProviders = await User.countDocuments({ role: 'provider' });

  const requests = await ServiceRequest.aggregate([
  { $group: { _id: "$status", count: { $sum: 1 } } }]
  );

  const totalRequests = requests.reduce((acc, curr) => acc + curr.count, 0);

  const revenueResult = await ServiceRequest.aggregate([
  { $match: { status: 'completed' } },
  { $group: { _id: null, totalEarnings: { $sum: "$finalCost" } } }]
  );
  const revenue = revenueResult.length > 0 ? revenueResult[0].totalEarnings : 0;

  res.status(200).json(new ApiResponse(200, 'Stats fetched', {
    totalUsers,
    totalProviders,
    totalRequests,
    requestsByStatus: requests.reduce((acc, curr) => ({ ...acc, [curr._id]: curr.count }), {}),
    revenue
  }));
});

export const getUsers = asyncHandler(async (req, res) => {
  const page = parseInt(req.query.page) || 1;
  const limit = parseInt(req.query.limit) || 10;
  const { role, search } = req.query;

  let query = {};
  if (role) query.role = role;
  if (search) {
    query.$or = [
    { name: { $regex: search, $options: 'i' } },
    { email: { $regex: search, $options: 'i' } }];

  }

  const users = await User.find(query).
  select('-password').
  skip((page - 1) * limit).
  limit(limit).
  sort({ createdAt: -1 }).
  lean();

  const total = await User.countDocuments(query);

  res.status(200).json(new ApiResponse(200, 'Users fetched', {
    users, total, page, pages: Math.ceil(total / limit)
  }));
});

export const verifyProvider = asyncHandler(async (req, res) => {
  const user = await User.findById(req.params.id);
  if (!user || user.role !== 'provider') throw new AppError('Provider not found', 404);

  user.isVerified = true;
  await user.save();

  res.status(200).json(new ApiResponse(200, 'Provider verified successfully', user));
});

export const banUser = asyncHandler(async (req, res) => {
  const user = await User.findById(req.params.id);
  if (!user) throw new AppError('User not found', 404);

  user.isBanned = !user.isBanned;
  await user.save();

  res.status(200).json(new ApiResponse(200, `User ${user.isBanned ? 'banned' : 'unbanned'} successfully`, user));
});

export const getAllRequests = asyncHandler(async (req, res) => {
  const page = parseInt(req.query.page) || 1;
  const limit = parseInt(req.query.limit) || 10;
  const { status, problemType } = req.query;

  let query = {};
  if (status) query.status = status;
  if (problemType) query.problemType = problemType;

  const requests = await ServiceRequest.find(query).
  populate('user', 'name email').
  populate('provider', 'name email').
  skip((page - 1) * limit).
  limit(limit).
  sort({ createdAt: -1 }).
  lean();

  const total = await ServiceRequest.countDocuments(query);

  res.status(200).json(new ApiResponse(200, 'All requests fetched', {
    requests, total, page, pages: Math.ceil(total / limit)
  }));
});