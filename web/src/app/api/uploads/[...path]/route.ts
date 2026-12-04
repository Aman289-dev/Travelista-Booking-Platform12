import { createReadStream } from 'node:fs';
import { stat } from 'node:fs/promises';
import path from 'node:path';
import { Readable } from 'node:stream';
import { uploadPath } from '@/server/uploads';

// Shown in the page; anything else is sent as a download.
const INLINE: Record<string, string> = {
  '.avif': 'image/avif',
  '.gif': 'image/gif',
  '.jpeg': 'image/jpeg',
  '.jpg': 'image/jpeg',
  '.png': 'image/png',
  '.webp': 'image/webp',
};

/**
 * A file the app's users uploaded, at /api/uploads/<name>. Public, like the rest
 * of the app: where uploads are private, check the session here before reading.
 * An upload is never served as a page or a script (no SVG or HTML inline, and
 * nosniff), so it cannot run in the app's origin.
 */
export async function GET(_request: Request, { params }: { params: Promise<{ path: string[] }> }) {
  const { path: parts } = await params;
  const file = uploadPath(parts.join('/'));
  const info = file ? await stat(file).catch(() => null) : null;
  if (!file || !info?.isFile()) {
    return new Response('Not found', { status: 404 });
  }
  const type = INLINE[path.extname(file).toLowerCase()];
  const body = Readable.toWeb(createReadStream(file)) as ReadableStream<Uint8Array>;
  return new Response(body, {
    headers: {
      'Content-Type': type ?? 'application/octet-stream',
      'Content-Length': String(info.size),
      'Content-Disposition': type
        ? 'inline'
        : `attachment; filename="${encodeURIComponent(path.basename(file))}"`,
      'X-Content-Type-Options': 'nosniff',
    },
  });
}
