import jwt from 'jsonwebtoken';
import env from '../config/env.js';

/**
 * Sign a JWT for the authenticated user.
 */
export function signToken(user) {
  return jwt.sign(
    {
      id: user._id.toString(),
      role: user.role,
      email: user.email,
    },
    env.jwtSecret,
    { expiresIn: env.jwtExpiresIn }
  );
}

/**
 * Verify a JWT token string.
 */
export function verifyToken(token) {
  return jwt.verify(token, env.jwtSecret);
}

/**
 * Build secure httpOnly cookie options for auth tokens.
 */
export function getAuthCookieOptions() {
  const isProd = env.nodeEnv === 'production';
  return {
    httpOnly: true,
    secure: isProd,
    sameSite: isProd ? 'none' : 'lax',
    maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
    path: '/',
  };
}
