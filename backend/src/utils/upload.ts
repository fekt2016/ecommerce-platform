import multer from 'multer';
import path from 'path';

const ALLOWED_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'image/gif', 'image/avif'];
const MAX_FILE_SIZE = 5 * 1024 * 1024; // 5MB

export const upload = multer({
  dest: '/tmp/',
  limits: { fileSize: MAX_FILE_SIZE, files: 10 },
  fileFilter: (_req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase();
    if (!ALLOWED_TYPES.includes(file.mimetype) && !['.jpg', '.jpeg', '.png', '.webp', '.gif', '.avif'].includes(ext)) {
      return cb(new Error('Only image files (JPEG, PNG, WebP, GIF, AVIF) are allowed'));
    }
    cb(null, true);
  },
});
