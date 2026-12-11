import fs from 'node:fs';
import path from 'node:path';
import matter from 'gray-matter';
import { sortChapterFilenames } from '../../src/lib/book-order.mjs';

export const BOOK_SITE_URL = 'https://fractalresonance.com';

/** The download registry defines the current English distribution inventory. */
export function loadDistributionBooks(root) {
  const downloads = JSON.parse(fs.readFileSync(path.join(root, 'src/lib/book-downloads.json'), 'utf8'));
  return Object.entries(downloads).map(([id, download]) => {
    const directory = path.join(root, 'content/en/books', id);
    const { data, content } = matter(fs.readFileSync(path.join(directory, 'index.md'), 'utf8'));
    if (data.editionStatus !== 'current' || data.status !== 'published') throw new Error(`Not a current published book: ${id}`);
    if (!fs.existsSync(path.join(root, 'public', download.pdfUrl))) throw new Error(`Missing PDF for ${id}`);
    const positions = new Map((data.chapterOrder || []).map((slug, index) => [`${slug}.md`, index]));
    const chapters = fs.readdirSync(directory).filter((file) => file.endsWith('.md') && file !== 'index.md')
      .sort((a, b) => (positions.get(a) ?? Number.MAX_SAFE_INTEGER) - (positions.get(b) ?? Number.MAX_SAFE_INTEGER) || sortChapterFilenames(a, b))
      .map((filename) => {
        const parsed = matter(fs.readFileSync(path.join(directory, filename), 'utf8'));
        const slug = filename.replace(/\.md$/, '');
        return { slug, title: parsed.data.title || slug, body: parsed.content.trim(), url: `${BOOK_SITE_URL}/en/books/${id}/chapter/${slug}`, markdownUrl: `${BOOK_SITE_URL}/book-text/${id}/${slug}.md` };
      });
    return {
      id, title: data.title, author: data.author, version: data.version, license: data.license,
      body: content.trim(), url: `${BOOK_SITE_URL}/en/books/${id}`,
      markdownUrl: `${BOOK_SITE_URL}/book-text/${id}.md`, mapUrl: `${BOOK_SITE_URL}/book-text/${id}-map.md`,
      pdfUrl: `${BOOK_SITE_URL}/book-pdfs/${id}.pdf`, versionedPdfUrl: `${BOOK_SITE_URL}${download.pdfUrl}`, pdfVersion: download.pdfVersion, chapters,
    };
  });
}

export function bookDiscoveryLines(books) {
  return books.flatMap((book) => [
    `- ${book.title} (${book.version}): ${book.url}`,
    `  PDF (${book.pdfVersion}; stable latest URL): ${book.pdfUrl}`,
    `  Versioned PDF (${book.pdfVersion}): ${book.versionedPdfUrl}`,
    `  Full-book Markdown: ${book.markdownUrl}`,
    `  Argument & Chapter Map (editorial summary): ${book.mapUrl}`,
    ...book.chapters.map((chapter) => `  - ${chapter.title}: ${chapter.url} | Markdown: ${chapter.markdownUrl}`),
  ]);
}
