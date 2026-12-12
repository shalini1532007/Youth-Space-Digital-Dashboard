import fs from 'node:fs/promises';
import path from 'node:path';
import { NextResponse } from 'next/server';

const FILENAME_REGEX = /^sketch-[a-f0-9]{24}\.(png|jpg|webp)$/;

export async function GET(
  _request: Request,
  context: { params: Promise<{ filename: string }> },
) {
  const { filename } = await context.params;
  if (!FILENAME_REGEX.test(filename)) {
    return NextResponse.json({ error: 'Not found' }, { status: 404 });
  }

  const uploadDir =
    process.env.UPLOAD_DIR?.trim() || path.join(process.cwd(), 'data', 'uploads');
  const fullPath = path.join(uploadDir, filename);

  try {
    const file = await fs.readFile(fullPath);
    const ext = filename.split('.').pop();
    const contentType =
      ext === 'png'
        ? 'image/png'
        : ext === 'jpg'
          ? 'image/jpeg'
          : 'image/webp';

    return new NextResponse(file, {
      status: 200,
      headers: {
        'Content-Type': contentType,
        'X-Content-Type-Options': 'nosniff',
        'Cache-Control': 'public, max-age=86400',
      },
    });
  } catch {
    return NextResponse.json({ error: 'Not found' }, { status: 404 });
  }
}
