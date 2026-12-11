import multer from 'multer';
import { env } from '../config/env.js';
import { ApiError } from '../utils/ApiError.js';
import { removeFiles, diskPathsOf } from './upload.js';

export function notFound(req, _res, next) {
  next(ApiError.notFound(`Route topilmadi: ${req.method} ${req.originalUrl}`));
}

// eslint-disable-next-line no-unused-vars
export function errorHandler(err, req, res, _next) {
  // Clean up uploaded files if the request failed / Xato bo'lsa yuklangan rasmlarni o'chiramiz
  if (req.files?.length) removeFiles(diskPathsOf(req.files));

  let status = err.status || 500;
  let message = err.message || 'Server xatosi';
  let details = err.details;

  if (err instanceof multer.MulterError) {
    status = 400;
    message = err.code === 'LIMIT_FILE_SIZE' ? 'Rasm hajmi 5MB dan oshmasligi kerak'
      : err.code === 'LIMIT_FILE_COUNT' || err.code === 'LIMIT_UNEXPECTED_FILE' ? "Ko'pi bilan 5 ta rasm" : err.message;
  } else if (err.name === 'CastError') {
    status = 400;
    message = "Noto'g'ri ID";
  } else if (err.name === 'ValidationError') {
    status = 422;
    details = Object.values(err.errors).map((e) => ({ field: e.path, message: e.message }));
    message = details[0]?.message || 'Validatsiya xatosi';
  } else if (err.code === 11000) {
    status = 409;
    const field = Object.keys(err.keyValue || {})[0];
    message = field === 'phone' ? "Bu telefon raqam allaqachon ro'yxatdan o'tgan" : 'Bunday yozuv allaqachon mavjud';
  } else if (err.type === 'entity.parse.failed') {
    status = 400;
    message = "JSON formati noto'g'ri";
  }

  if (status >= 500) {
    console.error(err);
    if (env.isProd) message = 'Server xatosi';
  }

  res.status(status).json({ success: false, message, ...(details && { details }) });
}
