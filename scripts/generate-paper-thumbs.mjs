/**
 * Regenerate committed paper-list thumbnails: npm run images:paper-thumbs
 * Requires ImageMagick 7 with WebP support (`magick`). Not part of CI/build.
 * Originals remain untouched; identical output is never rewritten.
 */
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import matter from 'gray-matter';

const root = fileURLToPath(new URL('../', import.meta.url));
const publicDir = path.join(root, 'public');
const contentDir = path.join(root, 'content');
const sources = new Set();

// Include unreferenced covers too, ready for future paper frontmatter.
for (const dir of fs.readdirSync(path.join(publicDir, 'media/en/papers'), { withFileTypes: true })) {
  if (!dir.isDirectory()) continue;
  for (const name of ['cover.png', 'summary.png']) {
    const source = `/media/en/papers/${dir.name}/${name}`;
    if (fs.existsSync(path.join(publicDir, source))) sources.add(source);
  }
}

// Also support custom cover filenames and localized covers.
for (const lang of fs.readdirSync(contentDir)) {
  const papersDir = path.join(contentDir, lang, 'papers');
  if (!fs.existsSync(papersDir)) continue;
  for (const file of fs.readdirSync(papersDir).filter((name) => name.endsWith('.md'))) {
    const { cover } = matter(fs.readFileSync(path.join(papersDir, file), 'utf8')).data;
    if (cover) sources.add(cover);
  }
}

try {
  execFileSync('magick', ['-version'], { stdio: 'ignore' });
} catch {
  throw new Error('Install ImageMagick 7 with WebP support to regenerate paper thumbnails. Builds use the committed WebP files.');
}

let originalBytes = 0;
let thumbnailBytes = 0;
let changed = 0;
for (const source of [...sources].sort()) {
  if (typeof source !== 'string' || !/^\/(?!\/).+\.[^/.]+$/.test(source)) {
    throw new Error(`Paper cover must be a local public image path: ${source}`);
  }
  const input = path.resolve(publicDir, `.${source}`);
  if (!input.startsWith(`${publicDir}${path.sep}`)) throw new Error(`Cover outside public/: ${source}`);
  const output = input.replace(/\.[^/.]+$/, '-thumb.webp');
  const [width, height] = execFileSync('magick', ['identify', '-format', '%w %h', input], { encoding: 'utf8' })
    .trim().split(/\s+/).map(Number);
  const targetWidth = width > height ? 320 : 240;
  const data = execFileSync('magick', [
    input, '-auto-orient', '-resize', `${targetWidth}x>`, '-strip',
    '-quality', '82', '-define', 'webp:method=6', 'webp:-',
  ]);
  if (!fs.existsSync(output) || !fs.readFileSync(output).equals(data)) {
    fs.writeFileSync(output, data);
    changed += 1;
  }
  originalBytes += fs.statSync(input).size;
  thumbnailBytes += data.length;
  console.log(`${path.relative(publicDir, output)}: ${data.length} bytes`);
}

console.log(`${sources.size} thumbnails (${changed} changed): ${originalBytes} -> ${thumbnailBytes} bytes (${(100 * (1 - thumbnailBytes / originalBytes)).toFixed(2)}% smaller)`);
