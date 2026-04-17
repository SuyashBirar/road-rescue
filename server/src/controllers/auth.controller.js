
import { User } from '../models/User.model.js';
import { AppError } from '../utils/AppError.js';
import { ApiResponse } from '../utils/apiResponse.js';
import { generateTokens } from '../utils/token.js';
import { sendEmail } from '../config/nodemailer.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';

export const registerUser = asyncHandler(async (req, res) => {
  const { name, email, password, phone } = req.body;

  const userExists = await User.findOne({ email });
  if (userExists) throw new AppError('User already exists', 400);

  const salt = await bcrypt.genSalt(10);
  const hashedPassword = await bcrypt.hash(password, salt);

  const user = await User.create({
    name, email, password: hashedPassword, phone, role: 'user'
  });

  const { accessToken, refreshToken } = generateTokens(user._id.toString(), user.role, res);
  user.refreshToken = refreshToken;
  await user.save({ validateBeforeSave: false });

  await sendEmail(email, 'Welcome to RoadRescue Connect', '<h1>Welcome aboard!</h1><p>Your roadside assistance companion.</p>');

  res.status(201).json(new ApiResponse(201, 'User registered', {
    id: user._id, name: user.name, email: user.email, role: user.role, accessToken
  }));
});

export const registerProvider = asyncHandler(async (req, res) => {
  const {
    name,
    email,
    password,
    phone,
    services,
    serviceRadius,
    vehicleTypes,
    location // 👈 expect from frontend
  } = req.body;

  const userExists = await User.findOne({ email });
  if (userExists) throw new AppError('Provider already exists', 400);

  const salt = await bcrypt.genSalt(10);
  const hashedPassword = await bcrypt.hash(password, salt);

  // ✅ SAFE LOCATION HANDLING
  let safeLocation = undefined;

  if (
    location &&
    location.coordinates &&
    Array.isArray(location.coordinates) &&
    location.coordinates.length === 2
  ) {
    safeLocation = {
      type: 'Point',
      coordinates: location.coordinates
    };
  }

  const user = await User.create({
    name,
    email,
    password: hashedPassword,
    phone,
    role: 'provider',
    providerProfile: {
      services: services || [],
      serviceRadius: serviceRadius || 10,
      vehicleTypes: vehicleTypes || [],
      isAvailable: true,
      ...(safeLocation && { location: safeLocation }) // ✅ only add if valid
    }
  });

  const { accessToken, refreshToken } = generateTokens(
    user._id.toString(),
    user.role,
    res
  );

  user.refreshToken = refreshToken;
  await user.save({ validateBeforeSave: false });

  await sendEmail(
    email,
    'Welcome Provider',
    '<h1>Welcome to RoadRescue!</h1><p>Start helping people.</p>'
  );

  res.status(201).json(
    new ApiResponse(201, 'Provider registered', {
      id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
      accessToken
    })
  );
});

export const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;
  const user = await User.findOne({ email }).select('+password');

  if (!user || !(await bcrypt.compare(password, user.password))) {
    throw new AppError('Invalid email or password', 401);
  }

  if (user.isBanned) throw new AppError('Account banned', 403);

  const { accessToken, refreshToken } = generateTokens(user._id.toString(), user.role, res);
  user.refreshToken = refreshToken;
  await user.save({ validateBeforeSave: false });

  res.status(200).json(new ApiResponse(200, 'Logged in', {
    id: user._id, name: user.name, email: user.email, role: user.role, accessToken
  }));
});

export const refresh = asyncHandler(async (req, res) => {
  const token = req.cookies.refreshToken;
  if (!token) throw new AppError('No refresh token, please login', 401);

  const decoded = jwt.verify(token, env.JWT_REFRESH_SECRET);
  const user = await User.findById(decoded.id).select('+refreshToken');

  if (!user || user.refreshToken !== token) {
    throw new AppError('Invalid refresh token', 401);
  }

  const { accessToken, refreshToken } = generateTokens(user._id.toString(), user.role, res);
  user.refreshToken = refreshToken;
  await user.save({ validateBeforeSave: false });

  res.status(200).json(new ApiResponse(200, 'Token refreshed', { accessToken }));
});

export const logout = asyncHandler(async (req, res) => {
  res.clearCookie('refreshToken');
  res.status(200).json(new ApiResponse(200, 'Logged out successfully'));
});

export const getMe = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user.id);
  res.status(200).json(new ApiResponse(200, 'Success', user));
});