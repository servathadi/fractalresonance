import fs from 'node:fs';
import path from 'node:path';
import { createHash } from 'node:crypto';
import { act } from 'react';
import { renderToString } from 'react-dom/server';
import { hydrateRoot } from 'react-dom/client';
import { describe, expect, it, vi } from 'vitest';
import BookChapterPage, { generateMetadata, generateStaticParams } from '@/app/[lang]/books/[id]/chapter/[chapter]/page';
import { BookChapterPoster } from '@/components/BookChapterPoster';
import { MarkdownContent } from '@/components/MarkdownContent';
import { bookChapterPoster } from '@/lib/book-chapter-posters';
import catalog from '@/lib/book-chapter-posters.json';
import { getBookChapters, getGlossary } from '@/lib/content';
import { renderMarkdown } from '@/lib/markdown';
import { schemaBook } from '@/lib/schema';
import { jpegDimensions, verifyBookChapterPosters } from '../../scripts/verify-book-chapter-posters.mjs';

vi.mock('next/navigation', () => ({ usePathname: () => '/en/books', notFound: () => { throw new Error('Not Found'); } }));

const site = 'https://fractalresonance.com';
const posters = Object.entries(catalog).flatMap(([bookId, chapters]) => Object.entries(chapters).map(([slug, poster]) => ({ bookId, slug, poster })));
const read = (asset: string) => fs.readFileSync(path.join(process.cwd(), 'public', asset));
const glossary = getGlossary('en', { basePath: '/en', view: 'kasra' });

describe('Verified 2026 chapter posters', () => {
  it('maps exactly the 17 + 14 real chapter routes, including overture, interlude and appendices', async () => {
    expect(Object.keys(catalog['the-open-system'])).toHaveLength(17);
    expect(Object.keys(catalog['the-mind-in-the-coupling'])).toHaveLength(14);
    const routes = await generateStaticParams();
    for (const [id, chapters] of Object.entries(catalog)) {
      expect(Object.keys(chapters).sort()).toEqual(getBookChapters('en', id).map((ch) => ch.filename.replace(/\.md$/, '')).sort());
      for (const chapter of Object.keys(chapters)) expect(routes).toContainEqual({ lang: 'en', id, chapter });
    }
  });

  it.each(posters)('pins JPEG bytes, dimensions and lightweight WebP for $bookId/$slug', ({ bookId, slug, poster }) => {
    expect(bookChapterPoster('en', bookId, slug)).toEqual(poster);
    expect(poster.jpeg).toBe(`/media/en/books/${bookId}/chapters/${slug}-poster.jpg`);
    expect(poster.webp).toBe(poster.jpeg.replace(/\.jpg$/, '.webp'));
    const jpeg = read(poster.jpeg);
    expect(createHash('sha256').update(jpeg).digest('hex')).toBe(poster.sha256);
    expect(jpegDimensions(jpeg)).toEqual({ width: 832, height: 1248 });
    expect([poster.width, poster.height]).toEqual([832, 1248]);
    const webp = read(poster.webp);
    expect(webp.toString('ascii', 0, 4)).toBe('RIFF');
    expect(webp.toString('ascii', 8, 12)).toBe('WEBP');
    expect(webp.length).toBeLessThan(200_000);
    expect(webp.length).toBeLessThan(jpeg.length);
    expect(poster.alt).toContain(poster.title);
  });

  it.each(posters)('renders the exact picture and social metadata with complete SSR prose: $bookId/$slug', async ({ bookId, slug, poster }) => {
    const params = Promise.resolve({ lang: 'en', id: bookId, chapter: slug });
    const meta = await generateMetadata({ params });
    const canonical = `${site}/en/books/${bookId}/chapter/${slug}`;
    expect(meta.alternates?.canonical).toBe(canonical);
    expect(meta.openGraph).toMatchObject({ url: canonical, images: [{ url: `${site}${poster.jpeg}`, width: 832, height: 1248, alt: poster.alt }] });
    expect(meta.twitter).toMatchObject({ card: 'summary_large_image', images: [{ url: `${site}${poster.jpeg}`, alt: poster.alt }] });
    const html = renderToString(await BookChapterPage({ params }));
    const doc = new DOMParser().parseFromString(html, 'text/html');
    const picture = doc.querySelector('figure picture');
    expect(picture?.querySelector('source')?.getAttribute('srcset')).toBe(poster.webp);
    expect(picture?.querySelector('source')?.getAttribute('type')).toBe('image/webp');
    expect(picture?.querySelector('img')?.getAttribute('src')).toBe(poster.jpeg);
    expect(picture?.querySelector('img')?.getAttribute('alt')).toBe(poster.alt);
    expect(doc.querySelector('figure a[download]')?.getAttribute('href')).toBe(poster.jpeg);
    expect(doc.querySelector('figure a[download]')?.textContent).toBe('Download poster (JPG)');
    const chapter = getBookChapters('en', bookId).find((ch) => ch.filename === `${slug}.md`)!;
    const body = chapter.body.trim().replace(/^#{1,6}\s+[^\n]+(?:\n|$)/, '').trim();
    const expected = new DOMParser().parseFromString(renderToString(<MarkdownContent html={renderMarkdown(body, 'en', glossary, '/en')} glossary={glossary} />), 'text/html');
    expect(doc.querySelectorAll('div.markdown-content')).toHaveLength(1);
    expect(doc.querySelector('div.markdown-content')?.outerHTML).toBe(expected.querySelector('div.markdown-content')?.outerHTML);
    expect(doc.querySelector('div.markdown-content picture')).toBeNull();
    for (const image of doc.querySelectorAll('img[src], source[srcset]')) {
      const asset = image.getAttribute('src') || image.getAttribute('srcset')!;
      if (asset.startsWith('/')) expect(fs.existsSync(path.join('public', asset)), asset).toBe(true);
    }
  });

  it.each(posters)('hydrates the poster and full prose without warnings: $bookId/$slug', async ({ bookId, slug, poster }) => {
    const chapter = getBookChapters('en', bookId).find((ch) => ch.filename === `${slug}.md`)!;
    const body = chapter.body.trim().replace(/^#{1,6}\s+[^\n]+(?:\n|$)/, '').trim();
    const tree = <><BookChapterPoster poster={poster} /><MarkdownContent html={renderMarkdown(body, 'en', glossary, '/en')} glossary={glossary} /></>;
    const container = document.createElement('div');
    container.innerHTML = renderToString(tree);
    document.body.appendChild(container);
    const before = container.querySelector('.markdown-content')!.textContent;
    const errors: unknown[] = [];
    vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true);
    const consoleError = vi.spyOn(console, 'error').mockImplementation((...args) => errors.push(args));
    let root: ReturnType<typeof hydrateRoot> | undefined;
    try {
      await act(async () => { root = hydrateRoot(container, tree, { onRecoverableError: (e) => errors.push(e) }); });
      // Existing effects add formula hover attributes after hydration.
      // Full SSR HTML is compared above; effects must preserve all prose/math.
      expect(container.querySelector('.markdown-content')!.textContent).toBe(before);
      expect(errors).toEqual([]);
    } finally {
      await act(async () => root?.unmount());
      container.remove();
      consoleError.mockRestore();
      vi.unstubAllGlobals();
    }
  }, 15000);

  it.each(Object.keys(catalog))('includes the exact chapter images in Book hasPart: %s', (id) => {
    const chapters = getBookChapters('en', id).map((ch, idx) => ({ id: ch.filename.replace(/\.md$/, ''), bookId: id, lang: 'en', title: ch.title, position: idx + 1 }));
    const schema = schemaBook({ id, title: id, author: 'Hadi Servat', description: '', lang: 'en', chapters });
    const parts = schema.hasPart as Array<{ image: string; url: string }>;
    for (const [idx, chapter] of chapters.entries()) {
      expect(parts[idx].image).toBe(`${site}${bookChapterPoster('en', id, chapter.id)!.jpeg}`);
      expect(parts[idx].url.endsWith('/')).toBe(false);
    }
    const translated = schemaBook({ id, title: id, author: 'Hadi Servat', description: '', lang: 'fr', chapters: chapters.map((ch) => ({ ...ch, lang: 'fr' })) });
    for (const part of translated.hasPart as Array<Record<string, unknown>>) expect(part.image).toBeUndefined();
  });

  it('guards translated, archived, unknown and inherited object keys', async () => {
    for (const lang of ['fa', 'es', 'fr']) expect(bookChapterPoster(lang, 'the-open-system', 'overture')).toBeNull();
    for (const id of ['ecr-textbook', 'the-resonance-code', 'unknown', '__proto__', 'constructor']) expect(bookChapterPoster('en', id, 'overture')).toBeNull();
    for (const slug of ['unknown', '__proto__', 'constructor']) expect(bookChapterPoster('en', 'the-open-system', slug)).toBeNull();
    for (const params of [{ lang: 'fr', id: 'ecr-textbook', chapter: 'chapter-1-re-examining-the-second-law' }, { lang: 'en', id: 'the-resonance-code', chapter: 'chapter-1-the-quantum-riddle' }]) {
      const promise = Promise.resolve(params);
      const html = renderToString(await BookChapterPage({ params: promise }));
      expect(html).not.toContain('-poster.');
      expect(JSON.stringify(await generateMetadata({ params: promise }))).not.toContain('-poster.');
    }
  });

  // A normal pre-build CI run has no export. Run the suite again after build
  // to exercise Next's actual serialized meta tags and exported asset bytes.
  it.skipIf(!fs.existsSync('out/sitemap.xml'))('verifies all 31 exported pictures, OG/Twitter tags, schema images and asset bytes', () => {
    expect(verifyBookChapterPosters()).toMatchObject({ chapterPosterRoutes: 31, byteIdenticalJpegPosters: 31, chapterSocialCards: 31, chapterSchemaImages: 31 });
  }, 60000);
});
