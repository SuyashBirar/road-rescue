
import jwt from 'jsonwebtoken';
import { AppError } from '../utils/AppError.js';
import { env } from '../config/env.js';
import { User } from '../models/User.model.js';
import { asyncHandler } from '../utils/asyncHandler.js';

// Extend Express Request interface to include user








export const protect = asyncHandler(async (req, res, next) => {
  let token;

  if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
    token = req.headers.authorization.split(' ')[1];
  } else if (req.cookies?.accessToken) {// In case token is in cookies
    token = req.cookies.accessToken;
  }

  if (!token) {
    return next(new AppError('Not authorized to access this route', 401));
  }

  try {
    const decoded = jwt.verify(token, env.JWT_ACCESS_SECRET);

    // We use .lean() only in get queries, here we want the mongoose object or just basic info
    // But since req.user is widely used, maybe findById is fine
    const user = await User.findById(decoded.id).select('+password'); // select password if needed for some checks, usually not needed. Let's not.
    const userWithoutPassword = await User.findById(decoded.id);

    if (!userWithoutPassword) {
      return next(new AppError('The user belonging to this token does no longer exist.', 401));
    }

    if (userWithoutPassword.isBanned) {
      return next(new AppError('Your account has been banned.', 403));
    }

    req.user = userWithoutPassword;
    next();
  } catch (err) {
    return next(new AppError('Not authorized to access this route', 401));
  }
});

export const authorize = (...roles) => {
  return (req, res, next) => {
    if (!req.user || !roles.includes(req.user.role)) {
      return next(new AppError(`User role ${req.user?.role || 'Guest'} is not authorized to access this route`, 403));
    }
    next();
  };
};