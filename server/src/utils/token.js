import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';


export const generateTokens = (userId, role, res) => {
  const accessToken = jwt.sign(
    { id: userId, role },
    env.JWT_ACCESS_SECRET,
    { expiresIn: env.JWT_ACCESS_EXPIRES_IN }
  );

  const refreshToken = jwt.sign(
    { id: userId },
    env.JWT_REFRESH_SECRET,
    { expiresIn: env.JWT_REFRESH_EXPIRES_IN }
  );

  // Set HTTP-only cookie for refresh token
  const refreshExpiresInDays = parseInt(env.JWT_REFRESH_EXPIRES_IN) || 7;
  res.cookie('refreshToken', refreshToken, {
    httpOnly: true,
    secure: env.NODE_ENV === 'production',
    sameSite: 'strict',
    maxAge: refreshExpiresInDays * 24 * 60 * 60 * 1000
  });

  return { accessToken, refreshToken };
};