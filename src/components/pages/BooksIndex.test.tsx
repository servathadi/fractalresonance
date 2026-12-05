import fs from 'node:fs';
import path from 'node:path';
import { render } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { getBooks } from '@/lib/content';
import { resolveCoverThumbnail } from '@/lib/cover-thumbnails';
import { BooksIndex } from './BooksIndex';

const publicDir = path.join(process.cwd(), 'public');

// Next's test runtime uses an optimizer URL; static export serves the same source directly.
function imageSource(img: HTMLImageElement) {
  const src = img.getAttribute('src')!;
  return new URL(src, 'https://fractalresonance.com').searchParams.get('url') ?? src;
}

function expectBookThumbnail(cover: string) {
  const thumbnail = cover.replace(/\.[^/.]+$/, '-thumb.webp');
  const file = path.join(publicDir, thumbnail);
  expect(fs.existsSync(file), `Missing thumbnail for ${cover}`).toBe(true);
  const data = fs.readFileSync(file);
  expect(data.length, thumbnail).toBeLessThan(35_000);
  expect(data.toString('ascii', 0, 4)).toBe('RIFF');
  expect(data.toString('ascii', 8, 12)).toBe('WEBP');
  expect(resolveCoverThumbnail(cover)).toBe(thumbnail);
  return thumbnail;
}

describe('Book list thumbnails', () => {
  it('commits a WebP under 35 KB for every book cover, including unlisted/localized media', () => {
    const files = fs.readdirSync(path.join(publicDir, 'media'), { recursive: true }) as string[];
    const covers = files.filter((file) => /\/books\/.*\/cover\.(png|jpe?g|webp)$/i.test(`/${file}`));
    expect(covers.length).toBeGreaterThan(0);
    for (const cover of covers) expectBookThumbnail(`/media/${cover}`);
    for (const lang of ['en', 'fa', 'es', 'fr']) {
      for (const book of getBooks(lang)) {
        if (book.frontmatter.cover) expectBookThumbnail(book.frontmatter.cover);
      }
    }
  });

  it.each(['en', 'fa', 'es', 'fr'])('renders lazy WebPs with dimensions on the %s index, including English fallback cards', (lang) => {
    const { container } = render(<BooksIndex lang={lang} basePath={`/${lang}`} view="kasra" />);
    const images = container.querySelectorAll('img');
    expect(images.length).toBeGreaterThan(0);
    for (const img of images) {
      expect(imageSource(img)).toMatch(/-thumb\.webp$/);
      expect(img).toHaveAttribute('width', '320');
      expect(img).toHaveAttribute('height', '480');
      expect(img).toHaveAttribute('loading', 'lazy');
      expect(img).toHaveAttribute('decoding', 'async');
    }
  });

  it('falls back to original covers if a thumbnail is unavailable', () => {
    const cover = '/media/en/books/the-open-system/cover.png';
    const exists = fs.existsSync.bind(fs);
    const spy = vi.spyOn(fs, 'existsSync').mockImplementation((file) =>
      String(file).endsWith('-thumb.webp') ? false : exists(file));
    try {
      const { container } = render(<BooksIndex lang="en" basePath="/en" view="kasra" />);
      expect([...container.querySelectorAll('img')].map(imageSource)).toContain(cover);
      expect(resolveCoverThumbnail('/media/missing/cover.png')).toBeUndefined();
      expect(resolveCoverThumbnail('https://example.com/cover.png')).toBeUndefined();
      expect(resolveCoverThumbnail('/../outside/cover.png')).toBeUndefined();
      expect(resolveCoverThumbnail()).toBeUndefined();
    } finally {
      spy.mockRestore();
    }
  });
});
