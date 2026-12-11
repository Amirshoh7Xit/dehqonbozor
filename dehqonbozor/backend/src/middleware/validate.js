import { validationResult } from 'express-validator';
import { ApiError } from '../utils/ApiError.js';

/** Run express-validator chains and return 422 with field errors */
export const validate = (chains) => [
  ...chains,
  (req, _res, next) => {
    const result = validationResult(req);
    if (result.isEmpty()) return next();
    const details = result.array().map((e) => ({ field: e.path, message: e.msg }));
    const err = new ApiError(422, details[0]?.message || "Ma'lumotlar noto'g'ri", details);
    next(err);
  },
];
