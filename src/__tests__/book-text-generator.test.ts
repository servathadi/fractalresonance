import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { generateBookText, writeBookText } from '../../scripts/generate-book-text.mjs';
import { getBookChapters } from '@/lib/content';

describe('Deterministic book export generator', () => {
  it('produces identical bytes and matches the HTML chapter inventory and order', () => {
    const first = generateBookText();
    expect(generateBookText()).toEqual(first);
    expect(Object.keys(first.files)).toHaveLength(35);
    for (const book of first.books) {
      const chapters = getBookChapters('en', book.id);
      expect(book.chapters.map((ch) => `${ch.slug}.md`)).toEqual(chapters.map((ch) => ch.filename));
      expect(book.chapters.map((ch) => ch.body)).toEqual(chapters.map((ch) => ch.body));
    }
    for (const [file, text] of Object.entries(first.files)) {
      expect(fs.readFileSync(file, 'utf8'), file).toBe(text);
      expect(text).not.toMatch(/<script\b|<style\b|\/(?:home|mnt)\//);
    }
  });

  it('detects changed, missing and stale exports and repairs them without altering sources', () => {
    const root = fs.mkdtempSync(path.join(os.tmpdir(), 'frc-book-text-test-'));
    try {
      for (const directory of ['content', 'src', 'public']) {
        fs.mkdirSync(path.join(root, directory));
      }
      fs.symlinkSync(path.join(process.cwd(), 'content/en'), path.join(root, 'content/en'));
      fs.symlinkSync(path.join(process.cwd(), 'src/lib'), path.join(root, 'src/lib'));
      fs.symlinkSync(path.join(process.cwd(), 'public/book-pdfs'), path.join(root, 'public/book-pdfs'));
      fs.copyFileSync(path.join(process.cwd(), 'public/_redirects'), path.join(root, 'public/_redirects'));
      writeBookText(root);
      expect(() => writeBookText(root, true)).not.toThrow();
      const file = path.join(root, 'public/book-text/the-open-system.md');
      fs.appendFileSync(file, 'changed');
      expect(() => writeBookText(root, true)).toThrow('Book export drift');
      fs.unlinkSync(file);
      expect(() => writeBookText(root, true)).toThrow('Book export drift');
      const stale = path.join(root, 'public/book-text/stale.md');
      fs.writeFileSync(stale, 'stale');
      expect(() => writeBookText(root, true)).toThrow('Stale book export');
      writeBookText(root);
      expect(fs.existsSync(stale)).toBe(false);
      expect(() => writeBookText(root, true)).not.toThrow();
      const redirects = path.join(root, 'public/_redirects');
      fs.writeFileSync(redirects, fs.readFileSync(redirects, 'utf8').replace('the-open-system-v42.pdf', 'the-open-system-v41.pdf'));
      expect(() => writeBookText(root, true)).toThrow('Latest-book redirect drift');
      writeBookText(root);
      expect(() => writeBookText(root, true)).not.toThrow();
      fs.appendFileSync(redirects, '/book-pdfs/*  /wrong/:splat  302\n');
      expect(() => writeBookText(root)).toThrow('Latest-book redirect collision');
    } finally {
      fs.rmSync(root, { recursive: true, force: true });
    }
  });
});
