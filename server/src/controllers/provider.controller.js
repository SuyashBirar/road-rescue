
import { User } from '../models/User.model.js';
import { ServiceRequest } from '../models/ServiceRequest.model.js';
import { AppError } from '../utils/AppError.js';
import { ApiResponse } from '../utils/apiResponse.js';
import { asyncHandler } from '../utils/asyncHandler.js';

export const getNearbyProviders = asyncHandler(async (req, res) => {
  const { lat, lng, radius = 50, serviceType } = req.query; // radius in km

  if (!lat || !lng) throw new AppError('Latitude and Longitude are required', 400);

  const query = {
    role: 'provider',
    'providerProfile.isAvailable': true,
    'providerProfile.location': {
      $nearSphere: {
        $geometry: {
          type: 'Point',
          coordinates: [Number(lng), Number(lat)]
        },
        $maxDistance: Number(radius) * 1000 // Convert km to meters
      }
    }
  };

  if (serviceType) {
    query['providerProfile.services'] = serviceType;
  }

  const providers = await User.find(query).select('-password').lean();
  res.status(200).json(new ApiResponse(200, 'Nearby providers fetched', providers));
});

export const getProviderProfile = asyncHandler(async (req, res) => {
  const provider = await User.findById(req.params.id).select('-password').lean();
  if (!provider || provider.role !== 'provider') {
    throw new AppError('Provider not found', 404);
  }
  res.status(200).json(new ApiResponse(200, 'Provider profile fetched', provider));
});

export const toggleAvailability = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id);
  if (!user || user.role !== 'provider') throw new AppError('Unauthorized', 401);

  user.providerProfile.isAvailable = !user.providerProfile.isAvailable;
  await user.save();

  res.status(200).json(new ApiResponse(200, 'Availability updated', { isAvailable: user.providerProfile.isAvailable }));
});

export const updateLocation = asyncHandler(async (req, res) => {
  const { lat, lng } = req.body;
  if (lat === undefined || lng === undefined) throw new AppError('Lat and lng required', 400);

  const updated = await User.findByIdAndUpdate(
    req.user._id,
    {
      'providerProfile.location': {
        type: 'Point',
        coordinates: [Number(lng), Number(lat)]
      }
    },
    { new: true }
  ).lean();

  res.status(200).json(new ApiResponse(200, 'Location updated', { location: updated?.providerProfile?.location }));
});

export const getDashboardStats = asyncHandler(async (req, res) => {
  const providerId = req.user._id;

  // ✅ Completed jobs
  const totalJobs = await ServiceRequest.countDocuments({
    provider: providerId,
    status: 'completed'
  });

  // ✅ Active jobs (accepted + inProgress)
  const pendingRequests = await ServiceRequest.countDocuments({
    provider: providerId,
    status: { $in: ['accepted', 'inProgress'] }
  });

  // ✅ Earnings
  const revenueResult = await ServiceRequest.aggregate([
    {
      $match: {
        provider: providerId,
        status: 'completed'
      }
    },
    {
      $group: {
        _id: null,
        totalEarnings: { $sum: "$finalCost" }
      }
    }
  ]);

  const earnings =
    revenueResult.length > 0 ? revenueResult[0].totalEarnings : 0;

  // ✅ Rating
  const user = await User.findById(providerId).lean();
  const avgRating = user?.providerProfile?.avgRating || 0;

  res.status(200).json(
    new ApiResponse(200, 'Dashboard stats', {
      totalJobs,
      pendingRequests,
      earnings,
      avgRating
    })
  );
});