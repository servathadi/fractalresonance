import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import Ajv from 'ajv';
import { describe, expect, it } from 'vitest';
import downloads from '@/lib/book-downloads.json';
import catalog from '../../public/catalog.json';
import schema from '../../public/catalog.schema.json';
import { getBooks } from '@/lib/content';

const read = (file: string) => fs.readFileSync(path.join(process.cwd(), file), 'utf8');
const redirects = read('public/_redirects').split('\n').map(s => s.trim()).filter(s => s && !s.startsWith('#'));
const pdfPaths = (value: unknown) => [...JSON.stringify(value).matchAll(/\/(?:book-pdfs|books)\/[^"\s\\]+\.pdf/g)].map(m => m[0]);

describe('book downloads and catalog contract', () => {
  it.each(['papers', 'books'])('routes legacy %s PDFs before the page wildcard', namespace => {
    const specific = redirects.indexOf(`/${namespace}/:id.pdf  /${namespace === 'books' ? 'book' : 'paper'}-pdfs/:id.pdf  301`);
    expect(specific).toBeGreaterThanOrEqual(0);
    expect(redirects.indexOf(`/${namespace}/*  /en/${namespace}/:splat  301`)).toBeGreaterThan(specific);
  });

  it('keeps current links direct, generated, and backed by real PDF bytes', () => {
    const refs = [
      ...pdfPaths(downloads), ...pdfPaths(catalog),
      ...pdfPaths(JSON.parse(read('public/agent.json'))),
      ...['public/llms.txt', 'public/agent.md'].flatMap(file => pdfPaths(read(file))),
      ...['en', 'es', 'fa', 'fr'].flatMap(lang => getBooks(lang).flatMap(book => pdfPaths(book.frontmatter))),
    ];
    const aliases = Object.keys(downloads).map(id => `/book-pdfs/${id}.pdf`);
    expect(new Set(refs)).toEqual(new Set([...Object.values(downloads).map(d => d.pdfUrl), ...aliases]));
    for (const ref of refs) {
      expect(ref).toMatch(/^\/book-pdfs\//);
      const target = aliases.includes(ref) ? redirects.find(rule => rule.split(/\s+/)[0] === ref)!.split(/\s+/)[1] : ref;
      const bytes = fs.readFileSync(path.join(process.cwd(), 'public', target));
      expect(bytes.length).toBeGreaterThan(0);
      expect(bytes.subarray(0, 5).toString()).toBe('%PDF-');
    }
    for (const language of Object.values(catalog.content)) {
      for (const book of language.books) {
        if (book.id in downloads) expect(book).toMatchObject(downloads[book.id as keyof typeof downloads]);
      }
    }
    for (const file of ['src/components/pages/BooksIndex.tsx', 'src/app/[lang]/books/[id]/page.tsx']) {
      expect(read(file)).toContain("from '@/lib/book-downloads.json'");
      expect(read(file)).not.toMatch(/\/books\/[^'"\s]+\.pdf|\(v41\)/);
    }
    for (const download of Object.values(downloads)) {
      expect(read('public/llms.txt')).toContain(download.pdfUrl);
      expect(read('public/agent.md')).toContain(download.pdfUrl);
    }
  });

  it('preserves cited historical v41 and companion bytes outside the redirect namespace', () => {
    for (const [filename, sha256] of [
      ['the-open-system-v41.pdf', '049cac79a1309e2fa8528ef06506bd5015475619fcd23022cda86363f57bcb19'],
      ['the-mind-in-the-coupling-v3.13.pdf', 'd5df6f8f19724e6d9b5b0f054e6c23442c2f5f9965032b6325781ce965a7a477'],
    ]) {
      const bytes = fs.readFileSync(path.join(process.cwd(), 'public/book-pdfs', filename));
      expect(createHash('sha256').update(bytes).digest('hex')).toBe(sha256);
      expect(fs.existsSync(path.join(process.cwd(), 'public/books', filename))).toBe(false);
    }
  });

  it('extracts all 17 full sections and 55 objections without PUA or unfinished frontmatter', () => {
    const result = JSON.parse(execFileSync(process.execPath, ['scripts/verify-book-pdf.mjs'], { encoding: 'utf8' }));
    expect(result).toMatchObject({ sections: 17, objections: 55, pua: 0, replacementCharacters: 0 });
    expect(result.verifiedProseWords).toBeGreaterThan(32_000);
  });

  it('keeps covers in their existing media namespace', () => {
    for (const lang of ['en', 'es', 'fa', 'fr']) {
      for (const book of getBooks(lang).filter(book => book.frontmatter.id in downloads)) {
        const cover = String(book.frontmatter.cover);
        expect(cover).not.toMatch(/^\/books\//);
        expect(fs.existsSync(path.join(process.cwd(), 'public', cover))).toBe(true);
      }
    }
  });

  it('validates the actual catalog against its published JSON schema and rejects broken contracts', () => {
    const validate = new Ajv({ allErrors: true }).compile(schema);
    expect(validate(catalog), JSON.stringify(validate.errors)).toBe(true);
    expect(new Set(schema.required)).toEqual(new Set(Object.keys(catalog)));
    for (const key of schema.required) {
      const broken = JSON.parse(JSON.stringify(catalog));
      delete broken[key];
      expect(validate(broken)).toBe(false);
    }
    const broken = JSON.parse(JSON.stringify(catalog));
    broken.content.en.books[0].pdfUrl = '/books/broken.pdf';
    expect(validate(broken)).toBe(false);
    broken.content.en.books[0].pdfUrl = '/book-pdfs/book.pdf';
    delete broken.content.en.books[0].pdfVersion;
    expect(validate(broken)).toBe(false);
  });
});
