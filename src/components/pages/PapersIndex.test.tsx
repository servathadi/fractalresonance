import fs from 'node:fs';
import path from 'node:path';
import { render } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { getPapers, isPaperCatalogEntry, matchesPerspectiveView } from '@/lib/content';
import { resolvePaperThumbnail } from '@/lib/paper-thumbnails';
import { PapersIndex } from './PapersIndex';

vi.mock('next/navigation', () => ({
  usePathname: () => '/en/papers',
  useSearchParams: () => new URLSearchParams('scope=all'),
}));

const publicDir = path.join(process.cwd(), 'public');

function expectTinyWebP(cover: string) {
  const thumbnail = cover.replace(/\.[^/.]+$/, '-thumb.webp');
  const file = path.join(publicDir, thumbnail);
  expect(fs.existsSync(file), `Missing thumbnail for ${cover}`).toBe(true);
  const data = fs.readFileSync(file);
  expect(data.length, thumbnail).toBeLessThan(60_000);
  expect(data.toString('ascii', 0, 4), thumbnail).toBe('RIFF');
  expect(data.toString('ascii', 8, 12), thumbnail).toBe('WEBP');
  expect(resolvePaperThumbnail(cover)).toBe(thumbnail);
  return thumbnail;
}

describe('Paper list thumbnail assets and server wiring', () => {
  it('commits a small WebP for every English cover/summary, including unlisted media', () => {
    const papersDir = path.join(publicDir, 'media/en/papers');
    let count = 0;
    for (const dir of fs.readdirSync(papersDir, { withFileTypes: true })) {
      if (!dir.isDirectory()) continue;
      for (const name of ['cover.png', 'summary.png']) {
        const cover = `/media/en/papers/${dir.name}/${name}`;
        if (!fs.existsSync(path.join(publicDir, cover))) continue;
        expectTinyWebP(cover);
        count += 1;
      }
    }
    expect(count).toBeGreaterThan(0);
  });

  it.each(['en', 'fa', 'es', 'fr'])('uses tiny lazy WebPs for every covered paper in the %s list', (lang) => {
    const enPapers = new Map(getPapers('en').map((paper) => [paper.frontmatter.id, paper]));
    const papers = getPapers(lang).filter((paper) => isPaperCatalogEntry(paper.frontmatter)
      && matchesPerspectiveView(paper.frontmatter.perspective, 'river'));
    const { container } = render(<PapersIndex lang={lang} basePath={`/${lang}`} view="river" />);
    let covered = 0;
    for (const paper of papers) {
      const { id } = paper.frontmatter;
      const cover = paper.frontmatter.cover || enPapers.get(id)?.frontmatter.cover;
      if (!cover) continue;
      const thumbnail = expectTinyWebP(cover);
      const img = container.querySelector(`a[href="/${lang}/papers/${id}"] img`);
      expect(img, id).not.toBeNull();
      expect(img).toHaveAttribute('src', thumbnail);
      expect(img).toHaveAttribute('loading', 'lazy');
      expect(img).toHaveAttribute('decoding', 'async');
      expect(img).toHaveAttribute('data-cover-fit', /\/summary\.png$/i.test(cover) ? 'contain' : 'cover');
      covered += 1;
    }
    expect(covered).toBeGreaterThan(0);
    expect(container.querySelectorAll('img')).toHaveLength(covered);
  });

  it('leaves fallback selection to the client when a thumbnail is missing or the cover is remote', () => {
    expect(resolvePaperThumbnail('/media/en/papers/missing/cover.png')).toBeUndefined();
    expect(resolvePaperThumbnail('https://example.com/cover.png')).toBeUndefined();
    expect(resolvePaperThumbnail()).toBeUndefined();
  });
});
