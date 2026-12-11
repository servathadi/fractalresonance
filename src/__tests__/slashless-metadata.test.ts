import { describe, expect, it } from 'vitest';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import config from '../../next.config';
import sitemap from '@/app/sitemap';
import { generateMetadata as bookMetadata } from '@/app/[lang]/books/[id]/page';
import { generateMetadata as chapterMetadata } from '@/app/[lang]/books/[id]/chapter/[chapter]/page';
import { assertSlashlessMetadata, verifyCanonicalParity } from '../../scripts/verify-ssr-book-indexing.mjs';

describe('Slashless canonical metadata', () => {
  it('keeps the established flat HTML export and slashless URL policy', () => {
    expect(config.trailingSlash).not.toBe(true);
  });

  it('rejects a trailing slash in each exported metadata field against a sitemap URL', () => {
    const url = 'https://fractalresonance.com/en/papers/FRC-566-001';
    const head = (canonical: string, og: string, language: string) => `<head><link rel="canonical" href="${canonical}"><meta property="og:url" content="${og}"><link rel="alternate" hreflang="en" href="${language}"></head>`;
    expect(() => assertSlashlessMetadata(head(url, url, url), url)).not.toThrow();
    expect(() => assertSlashlessMetadata(head(`${url}/`, url, url), url)).toThrow('canonical');
    expect(() => assertSlashlessMetadata(head(url, `${url}/`, url), url)).toThrow('og:url');
    expect(() => assertSlashlessMetadata(head(url, url, `${url}/`), url)).toThrow('trailing slash');
  });

  it('reports absent declarations separately and rejects every mismatched declaration', () => {
    const root = fs.mkdtempSync(path.join(os.tmpdir(), 'frc-canonical-test-'));
    try {
      const file = path.join(root, 'out/en/about.html');
      const url = 'https://fractalresonance.com/en/about';
      fs.mkdirSync(path.dirname(file), { recursive: true });
      fs.writeFileSync(file, '<html><head><title>About</title></head></html>');
      expect(verifyCanonicalParity(root, [url], [file])).toMatchObject({ canonicalSitemapPages: 0, missingCanonicalMetadata: [url], missingOpenGraphMetadata: [url] });
      fs.writeFileSync(file, `<head><link rel="canonical" href="${url}/"></head>`);
      expect(() => verifyCanonicalParity(root, [url], [file])).toThrow('trailing slash');
      fs.writeFileSync(file, '<head><link rel="canonical" href="https://fractalresonance.com/en/books"></head>');
      expect(() => verifyCanonicalParity(root, [url], [file])).toThrow('canonical does not match sitemap');
    } finally {
      fs.rmSync(root, { recursive: true, force: true });
    }
  });

  it('matches book canonical, Open Graph and language URLs to slashless sitemap entries', async () => {
    const urls = new Set(sitemap().map((entry) => entry.url));
    for (const id of ['the-open-system', 'the-mind-in-the-coupling']) {
      const pages = [await bookMetadata({ params: Promise.resolve({ lang: 'en', id }) })];
      if (id === 'the-open-system') pages.push(await chapterMetadata({ params: Promise.resolve({ lang: 'en', id, chapter: 'overture' }) }));
      for (const metadata of pages) {
        const canonical = String(metadata.alternates?.canonical);
        expect(urls.has(canonical), canonical).toBe(true);
        expect(canonical.endsWith('/')).toBe(false);
        expect(String(metadata.openGraph?.url)).toBe(canonical);
        for (const alternate of Object.values(metadata.alternates?.languages || {})) {
          expect(urls.has(String(alternate)), String(alternate)).toBe(true);
          expect(String(alternate).endsWith('/')).toBe(false);
        }
      }
    }
  }, 60000);
});
