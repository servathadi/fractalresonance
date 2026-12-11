import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import sitemap from '@/app/sitemap';
import { getBookChapters, getBooks, getLanguages, matchesPerspectiveView } from '@/lib/content';
import { generateMetadata as bookMetadata } from '@/app/[lang]/books/[id]/page';
import { generateMetadata as chapterMetadata } from '@/app/[lang]/books/[id]/chapter/[chapter]/page';
import { schemaBook } from '@/lib/schema';
import downloads from '@/lib/book-downloads.json';

const site = 'https://fractalresonance.com';
const ids = Object.keys(downloads) as Array<keyof typeof downloads>;
const read = (file: string) => fs.readFileSync(path.join(process.cwd(), file), 'utf8');

describe('Book distribution and discovery', () => {
  it('includes every exported chapter route exactly once in a deterministic sitemap', () => {
    const urls = sitemap().map((entry) => entry.url);
    expect(new Set(urls).size).toBe(urls.length);
    for (const lang of getLanguages()) {
      for (const book of getBooks(lang).filter((b) => matchesPerspectiveView(b.frontmatter.perspective, 'kasra'))) {
        for (const chapter of getBookChapters(lang, book.frontmatter.id)) {
          const url = `${site}/${lang}/books/${book.frontmatter.id}/chapter/${chapter.filename.replace(/\.md$/, '')}`;
          expect(urls.filter((candidate) => candidate === url), url).toHaveLength(1);
        }
      }
    }
  }, 60000);

  it.each(ids)('publishes complete clean Markdown and a bounded argument map for %s', (id) => {
    const full = read(`public/book-text/${id}.md`);
    expect(full).toContain('0009-0004-7412-5129');
    expect(full).toContain('Philosophy register / Fractal Resonance Cognition');
    expect(full).toContain('CC BY-NC-ND 4.0');
    expect(full).toContain(`${site}/book-pdfs/${id}.pdf`);
    expect(full).toContain('## Contents');
    const map = read(`public/book-text/${id}-map.md`);
    const words = map.trim().split(/\s+/).length;
    expect(words).toBeGreaterThanOrEqual(1500);
    expect(words).toBeLessThanOrEqual(2500);
    for (const chapter of getBookChapters('en', id)) {
      const slug = chapter.filename.replace(/\.md$/, '');
      const single = read(`public/book-text/${id}/${slug}.md`);
      const prose = chapter.body.trim().replace(/\]\(\//g, `](${site}/`);
      expect(single.match(/^#\s+.+$/gm), slug).toHaveLength(1);
      expect(single).toContain(prose.replace(/^#\s+[^\n]+(?:\n+|$)/, ''));
      expect(full).toContain(prose);
      expect(map).toContain(`${site}/en/books/${id}/chapter/${slug}`);
      expect(map).toContain(`${site}/book-text/${id}/${slug}.md`);
    }
  });

  it('indexes all 55 Appendix B objections with exact anchors', () => {
    const map = read('public/book-text/the-open-system-map.md');
    const appendix = getBookChapters('en', 'the-open-system').find((ch) => ch.filename === 'appendix-b-the-doubts.md')!;
    const ids = [...appendix.body.matchAll(/^### .*?\{#([^}]+)\}/gm)].map((m) => m[1]);
    expect(ids).toHaveLength(55);
    for (const anchor of ids) expect(map).toContain(`/appendix-b-the-doubts#${anchor}`);
  });

  it.each(ids)('advertises exact Markdown twins in book/chapter metadata for %s', async (id) => {
    const meta = await bookMetadata({ params: Promise.resolve({ lang: 'en', id }) });
    expect(meta.alternates?.types?.['text/markdown']).toBe(`${site}/book-text/${id}.md`);
    for (const ch of getBookChapters('en', id)) {
      const chapter = ch.filename.replace(/\.md$/, '');
      const meta = await chapterMetadata({ params: Promise.resolve({ lang: 'en', id, chapter }) });
      expect(meta.alternates?.types?.['text/markdown']).toBe(`${site}/book-text/${id}/${chapter}.md`);
    }
  });

  it('does not advertise English Markdown as a translated book twin', async () => {
    const meta = await bookMetadata({ params: Promise.resolve({ lang: 'fa', id: 'the-open-system' }) });
    expect(meta.alternates?.types?.['text/markdown']).toBeUndefined();
  });

  it.each(ids)('has one collision-free stable redirect to the existing PDF for %s', (id) => {
    const rules = read('public/_redirects').split('\n').map((line) => line.trim()).filter((line) => line && !line.startsWith('#')).map((line) => line.split(/\s+/));
    const source = `/book-pdfs/${id}.pdf`;
    const matching = rules.filter(([pattern]) => new RegExp(`^${pattern.replace(/[.+?^${}()|[\]\\]/g, '\\$&').replace(/:\w+/g, '[^/]+').replace(/\*/g, '.*')}$`).test(source));
    expect(matching).toEqual([[source, downloads[id].pdfUrl, '302']]);
    expect(fs.existsSync(path.join('public', downloads[id].pdfUrl))).toBe(true);
  });

  it.each(ids)('exposes all machine-reading resources in both indexes and agent.json for %s', (id) => {
    const paths = [`/book-pdfs/${id}.pdf`, `/book-text/${id}.md`, `/book-text/${id}-map.md`, ...getBookChapters('en', id).map((ch) => `/book-text/${id}/${ch.filename}`)];
    for (const file of ['public/llms.txt', 'public/llms-full.txt', 'public/agent.json']) {
      const text = read(file);
      for (const url of paths) expect(text, `${file}: ${url}`).toContain(url);
    }
  });

  it.each(ids)('encodes chapters, PDF, Markdown and ORCID in Book schema for %s', (id) => {
    const chapters = getBookChapters('en', id).map((ch, index) => ({ id: ch.filename.replace(/\.md$/, ''), bookId: id, title: ch.title, position: index + 1, lang: 'en' }));
    const schema = schemaBook({ id, title: id, description: '', author: 'Hadi Servat', lang: 'en', chapters });
    expect(schema.author).toMatchObject({ sameAs: 'https://orcid.org/0009-0004-7412-5129' });
    expect(schema.hasPart).toHaveLength(chapters.length);
    expect(schema.encoding).toEqual(expect.arrayContaining([
      expect.objectContaining({ encodingFormat: 'application/pdf', contentUrl: `${site}/book-pdfs/${id}.pdf` }),
      expect.objectContaining({ encodingFormat: 'text/markdown', contentUrl: `${site}/book-text/${id}.md` }),
    ]));
  });
});
