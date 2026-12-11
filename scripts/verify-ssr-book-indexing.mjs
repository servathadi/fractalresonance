#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert/strict';
import { fileURLToPath } from 'node:url';
import { JSDOM } from 'jsdom';
import { execFileSync } from 'node:child_process';
import { generateBookText } from './generate-book-text.mjs';
import { Parser } from 'htmlparser2';
import { verifyBookChapterPosters } from './verify-book-chapter-posters.mjs';

export const requiredRoutes = [
  'en/books/the-open-system/chapter/overture',
  'en/books/the-open-system/chapter/chapter-1-against-closure',
  'en/books/the-open-system',
  'en/books/the-mind-in-the-coupling',
  'en/papers/FRC-650-001',
  'en/papers/FRC-566-001',
];

export function inspectExport(root = process.cwd(), { baseline = false } = {}) {
  const pages = requiredRoutes.map((route) => {
    const file = `out/${route}.html`;
    const html = fs.readFileSync(path.join(root, file), 'utf8');
    // Remove script/style bytes before parsing, including serialized RSC prose.
    const stripped = html.replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, '').replace(/<style\b[^>]*>[\s\S]*?<\/style>/gi, '');
    const dom = new JSDOM(stripped);
    const doc = dom.window.document;
    const body = doc.querySelector('div.markdown-content');
    assert(body, `${file}: missing MarkdownContent`);
    const chars = body.textContent.replace(/\s+/g, ' ').trim().length;
    const result = { route, file, htmlCharacters: body.innerHTML.length, visibleCharacters: chars, paragraphs: body.querySelectorAll('p').length, math: body.querySelectorAll('math').length };
    if (!baseline) {
      assertSlashlessMetadata(stripped, `https://fractalresonance.com/${route}`);
      assert(chars > 100, `${file}: missing visible SSR prose`);
      assert(result.paragraphs > 0, `${file}: missing semantic paragraphs`);
      if (route.includes('/books/')) {
        const suffix = route.replace('en/books/', '').replace('/chapter/', '/');
        assert.equal(doc.head.querySelector('link[rel="alternate"][type="text/markdown"]')?.getAttribute('href'), `https://fractalresonance.com/book-text/${suffix}.md`);
      }
    }
    dom.window.close();
    return result;
  });
  return pages;
}

function walk(directory) {
  return fs.readdirSync(directory, { withFileTypes: true }).flatMap((entry) => {
    const file = path.join(directory, entry.name);
    return entry.isDirectory() ? walk(file) : [file];
  });
}

function urlMetadata(html) {
  const metadata = { canonical: [], openGraph: [], languages: [] };
  const end = html.indexOf('</head>');
  const parser = new Parser({ onopentag(name, attributes) {
    if (name === 'link' && attributes.rel === 'canonical') metadata.canonical.push(attributes.href);
    if (name === 'meta' && attributes.property === 'og:url') metadata.openGraph.push(attributes.content);
    if (name === 'link' && attributes.hreflang) metadata.languages.push(attributes.href);
  } });
  parser.end(end >= 0 ? html.slice(0, end + 7) : html);
  return metadata;
}

function assertMetadata(metadata, expected) {
  assert.deepEqual(metadata.canonical, [expected], `${expected}: canonical must match the slashless sitemap URL`);
  assert.deepEqual(metadata.openGraph, [expected], `${expected}: og:url must match canonical`);
  for (const url of [...metadata.canonical, ...metadata.openGraph, ...metadata.languages]) {
    assert(!url.endsWith('/'), `${url}: trailing slash in page metadata`);
  }
  return metadata;
}

export function assertSlashlessMetadata(html, expected) {
  return assertMetadata(urlMetadata(html), expected);
}

export function verifyCanonicalParity(root, locations, htmlFiles) {
  const byFile = new Map();
  let languageLinks = 0;
  let canonicalPages = 0;
  for (const file of htmlFiles) {
    const metadata = urlMetadata(fs.readFileSync(file, 'utf8'));
    for (const url of [...metadata.canonical, ...metadata.openGraph, ...metadata.languages]) {
      assert(!url.endsWith('/'), `${path.relative(root, file)}: trailing slash in ${url}`);
    }
    byFile.set(file, metadata);
    languageLinks += metadata.languages.length;
    if (metadata.canonical.length) canonicalPages++;
  }
  let sitemapPages = 0;
  let sitemapHtmlPages = 0;
  let canonicalDeclarationsMatched = 0;
  let openGraphDeclarationsMatched = 0;
  const missingSitemapPages = [];
  const missingCanonicalMetadata = [];
  const missingOpenGraphMetadata = [];
  for (const url of locations) {
    const pathname = new URL(url).pathname;
    // The root is a client redirect; structured JSON records have no head.
    if (pathname === '/' || pathname.endsWith('.json')) continue;
    const file = [pathname, decodeURIComponent(pathname)].map((part) => path.join(root, 'out', `${part}.html`)).find((candidate) => byFile.has(candidate));
    if (!file) { missingSitemapPages.push(url); continue; }
    sitemapHtmlPages++;
    const metadata = byFile.get(file);
    if (metadata.canonical.length) {
      assert.deepEqual(metadata.canonical, [url], `${url}: canonical does not match sitemap`);
      canonicalDeclarationsMatched++;
    }
    else missingCanonicalMetadata.push(url);
    if (metadata.openGraph.length) {
      assert.deepEqual(metadata.openGraph, [url], `${url}: og:url does not match sitemap`);
      openGraphDeclarationsMatched++;
    }
    else missingOpenGraphMetadata.push(url);
    if (metadata.canonical.length && metadata.openGraph.length) sitemapPages++;
  }
  // Report the existing missing-page inventory instead of silently treating it
  // as canonical evidence. These gaps predate this change and remain separate.
  return { slashlessCanonicalPages: canonicalPages, canonicalSitemapPages: sitemapPages, slashlessLanguageLinks: languageLinks, sitemapHtmlPages, canonicalDeclarationsMatched, openGraphDeclarationsMatched, missingSitemapPages, missingCanonicalMetadata, missingOpenGraphMetadata };
}

export function verifyDistribution(root = process.cwd()) {
  const { books, files } = generateBookText(root);
  for (const [relative, expected] of Object.entries(files)) {
    assert.equal(fs.readFileSync(path.join(root, relative.replace(/^public\//, 'out/')), 'utf8'), expected, `${relative}: exported Markdown drift`);
  }
  const outputFiles = walk(path.join(root, 'out'));
  const htmlFiles = outputFiles.filter((file) => file.endsWith('.html'));
  const chapterFiles = htmlFiles.filter((file) => /[/\\]books[/\\][^/\\]+[/\\]chapter[/\\][^/\\]+\.html$/.test(file));
  assert(chapterFiles.length > 0, 'No exported chapter pages');
  const sitemap = fs.readFileSync(path.join(root, 'out/sitemap.xml'), 'utf8');
  const locations = [...sitemap.matchAll(/<loc>(.*?)<\/loc>/g)].map((match) => match[1]);
  assert.equal(new Set(locations).size, locations.length, 'Duplicate sitemap URLs');
  for (const file of chapterFiles) {
    const route = path.relative(path.join(root, 'out'), file).split(path.sep).join('/').replace(/\.html$/, '');
    assert(locations.includes(`https://fractalresonance.com/${route}`), `${route}: missing sitemap chapter`);
  }
  let twins = 0;
  for (const book of books) {
    for (const item of [{ url: book.url, markdownUrl: book.markdownUrl }, ...book.chapters]) {
      const route = new URL(item.url).pathname;
      const html = fs.readFileSync(path.join(root, 'out', `${route}.html`), 'utf8');
      assertSlashlessMetadata(html, item.url);
      const dom = new JSDOM(html);
      assert.equal(dom.window.document.head.querySelector('link[rel="alternate"][type="text/markdown"]')?.getAttribute('href'), item.markdownUrl, `${route}: alternate twin`);
      assert(dom.window.document.querySelector(`a[href="${new URL(item.markdownUrl).pathname}"]`), `${route}: Markdown UI link`);
      twins++;
      dom.window.close();
    }
  }
  const machinePath = /\/(?:home|mnt)\//;
  let scannedFiles = 0;
  for (const file of outputFiles) {
    if (!/\.(?:html|txt|md|json|xml|js|css|map)$/.test(file) && !file.endsWith('_redirects')) continue;
    assert(!machinePath.test(fs.readFileSync(file, 'utf8')), `Machine-local path in ${path.relative(root, file)}`);
    scannedFiles++;
  }
  const changed = execFileSync('git', ['diff', '--name-only', '-z', 'origin/main'], { cwd: root, encoding: 'utf8' });
  const untracked = execFileSync('git', ['ls-files', '--others', '--exclude-standard', '-z'], { cwd: root, encoding: 'utf8' });
  for (const relative of new Set((changed + untracked).split('\0').filter(Boolean))) {
    const file = path.join(root, relative);
    if (fs.existsSync(file)) assert(!machinePath.test(fs.readFileSync(file, 'utf8')), `Machine-local path in modified file ${relative}`);
  }
  // Existing scientific prose, PDFs and media stay frozen. Only the exact
  // chapter poster additions in the pinned catalog may enter these namespaces.
  const catalog = JSON.parse(fs.readFileSync(path.join(root, 'src/lib/book-chapter-posters.json'), 'utf8'));
  const posterAdditions = new Set(Object.values(catalog).flatMap((chapters) => Object.values(chapters).flatMap((poster) => [`public${poster.jpeg}`, `public${poster.webp}`])));
  const protectedChanges = execFileSync('git', ['diff', '--name-status', 'origin/main', '--', 'content', 'public/paper-pdfs', 'public/book-pdfs', 'public/book-text', 'public/media'], { cwd: root, encoding: 'utf8' }).trim();
  for (const entry of protectedChanges.split('\n').filter(Boolean)) {
    const [status, relative] = entry.split('\t');
    assert(status === 'A' && posterAdditions.has(relative), `Protected manuscript or media bytes changed: ${entry}`);
  }
  const protectedAssets = [
    ...walk(path.join(root, 'public/paper-pdfs')),
    ...walk(path.join(root, 'public/book-pdfs')),
    ...walk(path.join(root, 'public/media')).filter((file) => /cover[^/\\]*\.[^/\\]+$/i.test(file)),
  ];
  for (const file of protectedAssets) {
    const relative = path.relative(path.join(root, 'public'), file);
    assert(fs.readFileSync(file).equals(fs.readFileSync(path.join(root, 'out', relative))), `Changed exported asset: ${relative}`);
  }
  return { exportedHtmlPages: htmlFiles.length, sitemapEntries: locations.length, exportedChapters: chapterFiles.length, markdownExports: Object.keys(files).length, markdownTwins: twins, scannedOutputFiles: scannedFiles, machineLocalPathHits: 0, protectedPathsChanged: 0, byteIdenticalExportedAssets: protectedAssets.length, ...verifyCanonicalParity(root, locations, htmlFiles), ...verifyBookChapterPosters(root) };
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const baseline = process.argv.includes('--baseline');
  const pages = inspectExport(process.cwd(), { baseline });
  console.log(JSON.stringify(baseline ? pages : { pages, distribution: verifyDistribution() }, null, 2));
}
