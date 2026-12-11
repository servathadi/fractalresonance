#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert/strict';
import { fileURLToPath } from 'node:url';
import { JSDOM } from 'jsdom';
import { execFileSync } from 'node:child_process';
import { generateBookText } from './generate-book-text.mjs';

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
    const directoryFile = `out/${route}/index.html`;
    const file = fs.existsSync(path.join(root, directoryFile)) ? directoryFile : `out/${route}.html`;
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

export function verifyDistribution(root = process.cwd()) {
  const { books, files } = generateBookText(root);
  for (const [relative, expected] of Object.entries(files)) {
    assert.equal(fs.readFileSync(path.join(root, relative.replace(/^public\//, 'out/')), 'utf8'), expected, `${relative}: exported Markdown drift`);
  }
  const outputFiles = walk(path.join(root, 'out'));
  const htmlFiles = outputFiles.filter((file) => file.endsWith('.html'));
  const chapterFiles = htmlFiles.filter((file) => /[/\\]books[/\\][^/\\]+[/\\]chapter[/\\][^/\\]+[/\\]index\.html$/.test(file));
  assert(chapterFiles.length > 0, 'No exported chapter pages');
  const sitemap = fs.readFileSync(path.join(root, 'out/sitemap.xml'), 'utf8');
  const locations = [...sitemap.matchAll(/<loc>(.*?)<\/loc>/g)].map((match) => match[1]);
  assert.equal(new Set(locations).size, locations.length, 'Duplicate sitemap URLs');
  for (const file of chapterFiles) {
    const route = path.relative(path.join(root, 'out'), file).split(path.sep).join('/').replace(/\/index\.html$/, '');
    assert(locations.includes(`https://fractalresonance.com/${route}`), `${route}: missing sitemap chapter`);
  }
  let twins = 0;
  for (const book of books) {
    for (const item of [{ url: book.url, markdownUrl: book.markdownUrl }, ...book.chapters]) {
      const route = new URL(item.url).pathname;
      const dom = new JSDOM(fs.readFileSync(path.join(root, 'out', route, 'index.html'), 'utf8'));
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
  // These namespaces include all frozen scientific prose, PDFs and covers.
  const protectedChanges = execFileSync('git', ['diff', '--name-only', 'origin/main', '--', 'content', 'public/paper-pdfs', 'public/book-pdfs', 'public/media'], { cwd: root, encoding: 'utf8' }).trim();
  assert.equal(protectedChanges, '', 'Protected manuscript or media bytes changed');
  const protectedAssets = [
    ...walk(path.join(root, 'public/paper-pdfs')),
    ...walk(path.join(root, 'public/book-pdfs')),
    ...walk(path.join(root, 'public/media')).filter((file) => /cover[^/\\]*\.(?:png|webp)$/i.test(file)),
  ];
  for (const file of protectedAssets) {
    const relative = path.relative(path.join(root, 'public'), file);
    assert(fs.readFileSync(file).equals(fs.readFileSync(path.join(root, 'out', relative))), `Changed exported asset: ${relative}`);
  }
  return { exportedHtmlPages: htmlFiles.length, sitemapEntries: locations.length, exportedChapters: chapterFiles.length, markdownExports: Object.keys(files).length, markdownTwins: twins, scannedOutputFiles: scannedFiles, machineLocalPathHits: 0, protectedPathsChanged: 0, byteIdenticalExportedAssets: protectedAssets.length };
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const baseline = process.argv.includes('--baseline');
  const pages = inspectExport(process.cwd(), { baseline });
  console.log(JSON.stringify(baseline ? pages : { pages, distribution: verifyDistribution() }, null, 2));
}
