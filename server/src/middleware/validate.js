import { ZodError } from 'zod';
import { AppError } from '../utils/AppError.js';

/**
 * Validate request body, query, and/or params using Zod schemas.
 */
export const validate = (schemas) => (req, _res, next) => {
  try {
    if (schemas.body) {
      req.body = schemas.body.parse(req.body);
    }
    if (schemas.query) {
      req.query = schemas.query.parse(req.query);
    }
    if (schemas.params) {
      req.params = schemas.params.parse(req.params);
    }
    next();
  } catch (err) {
    if (err instanceof ZodError) {
      const formatted = err.errors.map((issue) => ({
        field: issue.path.join('.'),
        message: issue.message,
      }));
      const firstMessage = formatted[0]?.message || 'Validation failed';
      return next(new AppError(firstMessage, 400, formatted));
    }
    return next(err);
  }
};
