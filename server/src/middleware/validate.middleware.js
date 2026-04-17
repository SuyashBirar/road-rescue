
import { validationResult } from 'express-validator';
import { sendError } from '../utils/response.util.js';

export const validate = (req, res, next) => {
  const errors = validationResult(req);

  if (!errors.isEmpty()) {
    const formattedErrors = {};

    errors.array().forEach((err) => {
      const field = err.type === 'field' ? err.path : 'general';
      if (!formattedErrors[field]) {
        formattedErrors[field] = [];
      }
      formattedErrors[field].push(err.msg);
    });

    sendError(res, 'Validation failed', 400, formattedErrors);
    return;
  }

  next();
};