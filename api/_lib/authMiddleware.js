import jwt from 'jsonwebtoken';
import { getConfig } from './db.js';
import { User } from './models.js';

export class AppError extends Error {
  constructor(statusCode, message, details = null) {
    super(message);
    this.statusCode = statusCode;
    this.details = details;
  }
}

export function asyncHandler(fn) {
  return (req, res, next) => {
    Promise.resolve(fn(req, res, next)).catch(next);
  };
}

function extractToken(req) {
  const auth = req.headers.authorization;
  if (!auth || !auth.startsWith('Bearer ')) return null;
  return auth.slice(7).trim();
}

export const authenticate = asyncHandler(async (req, _res, next) => {
  const token = extractToken(req);
  if (!token) throw new AppError(401, 'Authentication required.');

  let decoded;
  try {
    decoded = jwt.verify(token, getConfig().jwtSecret);
  } catch {
    throw new AppError(401, 'Invalid or expired authentication token.');
  }

  const user = await User.findById(decoded.sub);
  if (!user) throw new AppError(401, 'User account not found.');

  req.user = user;
  next();
});

export const optionalAuth = asyncHandler(async (req, _res, next) => {
  const token = extractToken(req);
  if (!token) {
    req.user = null;
    return next();
  }
  try {
    const decoded = jwt.verify(token, getConfig().jwtSecret);
    req.user = await User.findById(decoded.sub);
  } catch {
    req.user = null;
  }
  next();
});

export function authorize(...roles) {
  return (req, _res, next) => {
    if (!req.user) return next(new AppError(401, 'Authentication required.'));
    if (!roles.includes(req.user.role)) {
      return next(
        new AppError(403, `Access denied. Required role: ${roles.join(' or ')}.`)
      );
    }
    next();
  };
}

export function requireApproved(req, _res, next) {
  if (!req.user) return next(new AppError(401, 'Authentication required.'));
  if (
    (req.user.role === 'educator' || req.user.role === 'legalExpert') &&
    !req.user.approved
  ) {
    return next(
      new AppError(
        403,
        'Your account is pending Admin approval before performing this action.'
      )
    );
  }
  next();
}
