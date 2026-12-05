import fs from 'node:fs';
import path from 'node:path';

/** Build-time lookup only; detail pages and metadata retain the original cover. */
export function resolveCoverThumbnail(cover?: string): string | undefined {
  if (!cover || !/^\/(?!\/).+\.[^/.]+$/.test(cover)) return undefined;
  const thumbnail = cover.replace(/\.[^/.]+$/, '-thumb.webp');
  const publicDir = path.join(process.cwd(), 'public');
  const file = path.resolve(publicDir, `.${thumbnail}`);
  return file.startsWith(`${publicDir}${path.sep}`) && fs.existsSync(file) ? thumbnail : undefined;
}
