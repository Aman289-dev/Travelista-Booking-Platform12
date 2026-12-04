import 'server-only';
import fs from 'node:fs';
import path from 'node:path';

// Files the app's users upload while it runs: web/uploads, never committed, and
// served by app/api/uploads/[...path]/route.ts. UPLOAD_DIR moves it, as test
// runs do. Next runs the app from web/, so a relative path starts there. The
// build cannot follow a folder named at run time, so it is told not to try:
// otherwise it copies the whole project into the server's output.
export const UPLOADS_DIR: string = process.env.UPLOAD_DIR
  ? path.resolve(/* turbopackIgnore: true */ process.env.UPLOAD_DIR)
  : path.join(process.cwd(), 'uploads');

fs.mkdirSync(UPLOADS_DIR, { recursive: true });

// The file *name* names inside UPLOADS_DIR, or null when it would lead outside
// it. Pass every name that comes from a request through this.
export function uploadPath(name: string): string | null {
  const file = path.resolve(UPLOADS_DIR, name);
  return file.startsWith(UPLOADS_DIR + path.sep) ? file : null;
}
