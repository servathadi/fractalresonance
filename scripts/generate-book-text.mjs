#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { loadDistributionBooks, BOOK_SITE_URL } from './lib/book-sources.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const absoluteLinks = (text) => text.replace(/\]\(\//g, `](${BOOK_SITE_URL}/`);

function header(book, title, canonical) {
  return `# ${title}\n\nTitle: ${title}\nAuthor: ${book.author} (ORCID: 0009-0004-7412-5129)\nVersion: ${book.version}\nRegister: Philosophy register / Fractal Resonance Cognition\nLicense: ${book.license}\nCanonical URL: ${canonical}\nPDF URL: ${book.pdfUrl}\nVersioned PDF URL: ${book.versionedPdfUrl}\n`;
}

export function generateBookText(root = ROOT) {
  const books = loadDistributionBooks(root);
  const maps = JSON.parse(fs.readFileSync(path.join(root, 'src/lib/book-argument-maps.json'), 'utf8'));
  const files = {};
  for (const book of books) {
    const toc = book.chapters.map((chapter) => `- [${chapter.title}](${chapter.url}) · [Markdown](${chapter.markdownUrl})`).join('\n');
    files[`public/book-text/${book.id}.md`] = `${header(book, book.title, book.url)}\n## Contents\n\n${toc}\n\n${absoluteLinks(book.body)}\n\n${book.chapters.map((chapter) => absoluteLinks(chapter.body)).join('\n\n')}\n`;
    for (const chapter of book.chapters) {
      const heading = chapter.body.match(/^#\s+([^\n]+)(?:\n+|$)/);
      const headingTitle = heading?.[1].replace(/\s*\{#[^}]+\}\s*$/, '').replace(/[*`]/g, '').trim();
      const prose = heading && headingTitle === chapter.title ? chapter.body.slice(heading[0].length) : chapter.body;
      files[`public/book-text/${book.id}/${chapter.slug}.md`] = `${header(book, chapter.title, chapter.url)}\nBook: [${book.title}](${book.url}) · [Full Markdown](${book.markdownUrl}) · [Argument Map](${book.mapUrl})\n\n${absoluteLinks(prose)}\n`;
    }
    const map = maps[book.id];
    if (map.version !== book.version) throw new Error(`Argument map needs review for ${book.id} ${book.version}`);
    if (Object.keys(map.chapters).sort().join() !== book.chapters.map((ch) => ch.slug).sort().join()) throw new Error(`Argument map chapter inventory drift: ${book.id}`);
    const sections = book.chapters.map((chapter, index) => `### ${index + 1}. ${chapter.title}\n\n[Read chapter](${chapter.url}) · [Chapter Markdown](${chapter.markdownUrl})\n\n${map.chapters[chapter.slug]}`);
    let objections = '';
    const appendix = book.chapters.find((chapter) => chapter.slug === 'appendix-b-the-doubts');
    if (appendix) {
      const entries = [...appendix.body.matchAll(/^### (.*?)\s*\{#([^}]+)\}\s*$/gm)];
      objections = `\n\n## Appendix B objection index\n\nEach entry names the source objection and links to its exact HTML anchor. Read the full discussion before treating a short heading as a concession or a claim.\n\n${entries.map(([, title, anchor]) => `- [${title}](${appendix.url}#${anchor})`).join('\n')}`;
    }
    files[`public/book-text/${book.id}-map.md`] = `${header(book, `${book.title} — Argument & Chapter Map`, book.url)}\nAI-assisted editorial summary of ${book.version}; this map is a navigation aid, separate from the verbatim manuscript exports. The author named above is the book's author; this summary is not an additional statement by that author. It supplies no independent scientific evidence and does not change the book's claims or license.\n\n[Full-book Markdown](${book.markdownUrl}) · [PDF](${book.pdfUrl})\n\n## Overall thesis and argument\n\n${map.thesis}\n\n## Chapter map\n\n${sections.join('\n\n')}${objections}\n`;
  }
  return { books, files };
}

export function writeBookText(root = ROOT, check = false) {
  const { books, files } = generateBookText(root);
  const redirectPath = path.join(root, 'public/_redirects');
  const redirects = fs.readFileSync(redirectPath, 'utf8');
  const start = '# BEGIN generated latest-book aliases';
  const end = '# END generated latest-book aliases';
  const block = new RegExp(`${start}\\n[\\s\\S]*?${end}\\n`);
  if (!block.test(redirects)) throw new Error('Missing managed latest-book redirect block');
  const remainingRules = redirects.replace(block, '').split('\n').map((line) => line.trim()).filter((line) => line && !line.startsWith('#'));
  for (const book of books) {
    const source = new URL(book.pdfUrl).pathname;
    for (const rule of remainingRules) {
      const pattern = rule.split(/\s+/)[0];
      const matcher = new RegExp(`^${pattern.replace(/[.+?^${}()|[\]\\]/g, '\\$&').replace(/:\w+/g, '[^/]+').replace(/\*/g, '.*')}$`);
      if (matcher.test(source)) throw new Error(`Latest-book redirect collision: ${source}`);
    }
  }
  const expectedRedirects = redirects.replace(block, `${start}\n${books.map((book) => `${new URL(book.pdfUrl).pathname}  ${new URL(book.versionedPdfUrl).pathname}  302`).join('\n')}\n${end}\n`);
  if (check && expectedRedirects !== redirects) throw new Error('Latest-book redirect drift');
  if (!check) fs.writeFileSync(redirectPath, expectedRedirects);
  const directory = path.join(root, 'public/book-text');
  if (fs.existsSync(directory)) {
    for (const relative of fs.readdirSync(directory, { recursive: true }).filter((file) => file.endsWith('.md'))) {
      const key = `public/book-text/${relative.split(path.sep).join('/')}`;
      if (!(key in files)) {
        if (check) throw new Error(`Stale book export: ${key}`);
        fs.unlinkSync(path.join(directory, relative));
      }
    }
  }
  for (const [relative, text] of Object.entries(files)) {
    const destination = path.join(root, relative);
    if (check) {
      if (!fs.existsSync(destination) || fs.readFileSync(destination, 'utf8') !== text) throw new Error(`Book export drift: ${relative}`);
    } else {
      fs.mkdirSync(path.dirname(destination), { recursive: true });
      fs.writeFileSync(destination, text);
    }
  }
  return Object.keys(files);
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const files = writeBookText(ROOT, process.argv.includes('--check'));
  console.log(`✓ ${process.argv.includes('--check') ? 'Verified' : 'Generated'} ${files.length} book Markdown exports and argument maps.`);
}
