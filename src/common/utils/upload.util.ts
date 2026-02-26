import { diskStorage } from 'multer';
import { extname, join } from 'path';
import { randomUUID } from 'crypto';
import { BadRequestException } from '@nestjs/common';

// ─── Constants ─────────────────────────────────────────────────────────────────

export const UPLOADS_DIR = join(process.cwd(), 'uploads');
export const IMAGES_DIR = join(UPLOADS_DIR, 'images');

/** Max file size: 5 MB */
export const MAX_FILE_SIZE = 5 * 1024 * 1024;

/** Allowed MIME types */
const ALLOWED_MIME = ['image/jpeg', 'image/png', 'image/webp', 'image/gif'];

// ─── Multer config ─────────────────────────────────────────────────────────────

export const imageStorage = diskStorage({
  destination: IMAGES_DIR,
  filename: (_req, file, cb) => {
    const ext = extname(file.originalname).toLowerCase();
    cb(null, `${randomUUID()}${ext}`);
  },
});

export function imageFileFilter(
  _req: any,
  file: Express.Multer.File,
  cb: (error: Error | null, acceptFile: boolean) => void,
) {
  if (!ALLOWED_MIME.includes(file.mimetype)) {
    return cb(
      new BadRequestException(
        `Unsupported file type. Allowed: ${ALLOWED_MIME.join(', ')}`,
      ),
      false,
    );
  }
  cb(null, true);
}

/** Return the public URL for a stored image filename */
export function imagePublicUrl(filename: string, baseUrl: string): string {
  return `${baseUrl}/uploads/images/${filename}`;
}
