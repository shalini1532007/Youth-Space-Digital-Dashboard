import crypto from 'node:crypto';
import fs from 'node:fs/promises';
import path from 'node:path';
import { jsonError, jsonOk } from '@/lib/api-helpers';

const MAX_BYTES = 2 * 1024 * 1024; // 2 MB

function detectSafeImageType(buf: Buffer): { ext: string; mime: string } | null {
  if (
    buf.length >= 8 &&
    buf[0] === 0x89 &&
    buf[1] === 0x50 &&
    buf[2] === 0x4e &&
    buf[3] === 0x47
  ) {
    return { ext: 'png', mime: 'image/png' };
  }
  if (
    buf.length >= 3 &&
    buf[0] === 0xff &&
    buf[1] === 0xd8 &&
    buf[2] === 0xff
  ) {
    return { ext: 'jpg', mime: 'image/jpeg' };
  }
  if (
    buf.length >= 12 &&
    buf.subarray(0, 4).toString('ascii') === 'RIFF' &&
    buf.subarray(8, 12).toString('ascii') === 'WEBP'
  ) {
    return { ext: 'webp', mime: 'image/webp' };
  }
  return null;
}

export async function POST(request: Request) {
  try {
    const formData = await request.formData();
    const file = formData.get('file');
    if (!(file instanceof File)) {
      return jsonError('Please attach an image file (PNG, JPG, or WEBP).', 400);
    }

    if (file.size === 0 || file.size > MAX_BYTES) {
      return jsonError('Image must be between 1 byte and 2 MB.', 400);
    }

    const arrayBuffer = await file.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);
    const detected = detectSafeImageType(buffer);
    if (!detected) {
      return jsonError(
        'Unsupported image format. Only PNG, JPG, and WEBP space sketches are permitted.',
        400,
      );
    }

    const uploadDir =
      process.env.UPLOAD_DIR?.trim() || path.join(process.cwd(), 'data', 'uploads');
    await fs.mkdir(uploadDir, { recursive: true });

    const filename = `sketch-${crypto.randomBytes(12).toString('hex')}.${detected.ext}`;
    await fs.writeFile(path.join(uploadDir, filename), buffer);

    return jsonOk(
      {
        path: `/api/uploads/${filename}`,
        mime: detected.mime,
      },
      201,
    );
  } catch (error) {
    console.error('Upload error:', error);
    return jsonError('Could not store sketch upload.', 500);
  }
}
