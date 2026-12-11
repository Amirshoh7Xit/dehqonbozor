import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import multer from 'multer';
import { ApiError } from '../utils/ApiError.js';

/**
 * Photo storage has two modes / Rasmlar ikki xil saqlanadi:
 *  - local disk (backend/uploads) — dev, VPS
 *  - Vercel Blob — when BLOB_READ_WRITE_TOKEN is set (serverless disk is read-only)
 */
export const useBlob = Boolean(process.env.BLOB_READ_WRITE_TOKEN);

export const UPLOAD_DIR = path.resolve(process.cwd(), 'uploads');
if (!useBlob) {
  try {
    fs.mkdirSync(UPLOAD_DIR, { recursive: true });
  } catch {
    // read-only filesystem (e.g. serverless without Blob) — uploads will fail with a clear error
  }
}

const ALLOWED = { 'image/jpeg': '.jpg', 'image/png': '.png', 'image/webp': '.webp' };

// Random name — never trust the original filename / Asl nomga ishonmaymiz
const randomName = (mimetype) => `${Date.now()}-${crypto.randomBytes(8).toString('hex')}${ALLOWED[mimetype]}`;

const storage = useBlob
  ? multer.memoryStorage()
  : multer.diskStorage({
      destination: UPLOAD_DIR,
      filename: (_req, file, cb) => cb(null, randomName(file.mimetype)),
    });

export const MAX_PHOTOS = 5;

export const uploadProductPhotos = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024, files: MAX_PHOTOS },
  fileFilter: (_req, file, cb) => {
    if (ALLOWED[file.mimetype]) return cb(null, true);
    cb(ApiError.badRequest('Faqat JPG, PNG yoki WEBP rasm yuklash mumkin'));
  },
}).array('photos', MAX_PHOTOS);

/** Local paths of files multer already wrote to disk (for cleanup on errors) */
export const diskPathsOf = (files = []) => files.filter((f) => f.filename).map((f) => `/uploads/${f.filename}`);

/**
 * Persist uploaded files and return their public URLs.
 * Yuklangan rasmlarni saqlab, ularning manzillarini qaytaradi.
 */
export async function saveUploads(files = []) {
  if (!files.length) return [];
  if (!useBlob) return diskPathsOf(files);
  const { put } = await import('@vercel/blob');
  const saved = await Promise.all(
    files.map((f) => put(`products/${randomName(f.mimetype)}`, f.buffer, { access: 'public', contentType: f.mimetype }))
  );
  return saved.map((b) => b.url);
}

const BLOB_URL = /^https:\/\/[^/]+\.blob\.vercel-storage\.com\//;

/** Delete stored photos: local (/uploads/x.jpg) or Vercel Blob URLs */
export async function removeFiles(paths = []) {
  const valid = paths.filter((p) => typeof p === 'string');
  const local = valid.filter((p) => p.startsWith('/uploads/'));
  const remote = valid.filter((p) => BLOB_URL.test(p));

  await Promise.all(local.map((p) => fs.promises.unlink(path.join(UPLOAD_DIR, path.basename(p))).catch(() => {})));
  if (remote.length && useBlob) {
    const { del } = await import('@vercel/blob');
    await del(remote).catch((err) => console.error('blob delete failed:', err.message));
  }
}
