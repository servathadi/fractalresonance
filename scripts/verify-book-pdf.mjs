#!/usr/bin/env node
import fs from 'node:fs';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
export function verifyBookPdf(file = path.join(root, 'public/book-pdfs/the-open-system-v42.pdf')) {
  const bytes = fs.readFileSync(file);
  assert.equal(bytes.subarray(0, 5).toString(), '%PDF-');
  const text = execFileSync('pdftotext', ['-layout', '-enc', 'UTF-8', file, '-'], { encoding: 'utf8' });
  assert(!/[\uE000-\uF8FF\u{F0000}-\u{10FFFF}\uFFFD]/u.test(text), 'PUA or replacement glyph');
  const pages = text.split('\f');
  const furniture = pages.slice(0, 3).join('\n') + pages.slice(3).map(p => p.trim().split('\n')[0]).join('\n');
  assert(!/\b(?:pending|TBD|TODO|PLACEHOLDER)\b/i.test(furniture), 'unfinished frontmatter/header wording');
  assert(!/^#{1,6}\s|\{#[^}]+\}|\[[^\]]+\]\([^)]+\)|<\/?(?:div|span|p|h[1-6])\b|\$\$|\\(?:frac|subset|ln|begin)\b/m.test(text), 'unrendered markup');
  const flat = text.replace(/-\s*\n\s*/g, '-').replace(/\s+/g, ' ').trim();
  for (const phrase of [
    'Two-Register / Philosophy Register Notice',
    'Fractal Resonance Cognition (Philosophy Register). Philosophical argument and world-model synthesis; distinct from falsifiable physical claims in the Fractal Resonance Coherence physics corpus, which remain governed by status-labeled papers and empirical falsification gates.',
    'Edition v42 (December 2026) · Author: Hadi Servat (ORCID 0009-0004-7412-5129)',
    'Typesetting & verification assisted by Codex (gpt-6.1-sol) and River on Antigravity (Gemini 4 Carbon High) under author stewardship.',
    'https://fractalresonance.com/en/books/the-open-system',
    'Gemini 4 Carbon (High)',
  ]) assert(flat.includes(phrase), `Missing notice: ${phrase}`);

  const dir = path.join(root, 'content/en/books/the-open-system');
  const index = fs.readFileSync(path.join(dir, 'index.md'), 'utf8');
  const slugs = index.match(/chapterOrder:\n((?:- [^\n]+\n)+)/)[1].trim().split('\n').map(s => s.slice(2));
  assert.equal(slugs.length, 17);
  const sources = slugs.map(slug => fs.readFileSync(path.join(dir, `${slug}.md`), 'utf8').split('---').slice(2).join('---').trim());
  const plain = s => s.replace(/\{#[^}]+\}/g, '').replace(/\[([^\]]+)\]\([^)]+\)/g, '$1').replace(/[*_`#]/g, '').trim();
  const titles = sources.map(s => plain(s.split('\n')[0]));
  // Locate actual reading sections after the contents, then verify every prose
  // word in order inside its own section. Math is rendered independently by Pandoc.
  const starts = titles.map(title => flat.lastIndexOf(title));
  for (let i = 0; i < starts.length; i++) {
    assert(starts[i] >= 0 && (i === 0 || starts[i] > starts[i - 1]), `Missing/out-of-order ${titles[i]}`);
  }
  const words = s => s.normalize('NFKC').toLowerCase().match(/[\p{L}\p{N}]+/gu) || [];
  let verifiedWords = 0;
  for (let i = 0; i < sources.length; i++) {
    const expected = words(plain(sources[i].replace(/\$\$[\s\S]*?\$\$|\$[^$\n]+\$/g, ' ')));
    const actual = words(flat.slice(starts[i], starts[i + 1] ?? flat.length));
    let cursor = 0;
    for (const [n, word] of expected.entries()) {
      const found = actual.indexOf(word, cursor);
      assert(found >= 0, `${slugs[i]}: missing prose near ${expected.slice(Math.max(0, n - 4), n + 5).join(' ')}; word ${word} after ${actual.slice(Math.max(0, cursor - 8), cursor).join(' ')}`);
      cursor = found + 1;
    }
    verifiedWords += expected.length;
  }
  const doubts = [...sources.at(-1).matchAll(/^### (B\.\d+\.\d+ — [^\n]+)/gm)].map(m => plain(m[1]));
  assert.equal(doubts.length, 55);
  for (const doubt of doubts) assert(flat.includes(doubt), `Missing objection ${doubt}`);
  const info = execFileSync('pdfinfo', [file], { encoding: 'utf8' });
  assert.match(info, /^Title:\s+The Open System/m);
  assert.match(info, /^Author:\s+Hadi Servat\s*$/m);
  assert.match(info, /^Subject:\s+Fractal Resonance Cognition/m);
  assert.match(info, /^Keywords:.*philosophy/m);
  assert(bytes.length >= 100_000 && bytes.length <= 2_500_000, 'unexpected PDF size');
  return { sections: 17, objections: doubts.length, verifiedProseWords: verifiedWords, pua: 0, replacementCharacters: 0,
    pages: Number(info.match(/^Pages:\s+(\d+)/m)[1]), bytes: bytes.length,
    sha256: createHash('sha256').update(bytes).digest('hex') };
}
if (process.argv[1] === fileURLToPath(import.meta.url)) console.log(JSON.stringify(verifyBookPdf(process.argv[2]), null, 2));
