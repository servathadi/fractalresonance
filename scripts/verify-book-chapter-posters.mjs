import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { JSDOM } from 'jsdom';

const site = 'https://fractalresonance.com';

export function jpegDimensions(bytes) {
  assert.equal(bytes.readUInt16BE(0), 0xffd8, 'Invalid JPEG signature');
  for (let offset = 2; offset < bytes.length;) {
    assert.equal(bytes[offset++], 0xff, 'Invalid JPEG marker');
    while (bytes[offset] === 0xff) offset++;
    const marker = bytes[offset++];
    if ([0xc0, 0xc1, 0xc2].includes(marker)) {
      return { width: bytes.readUInt16BE(offset + 5), height: bytes.readUInt16BE(offset + 3) };
    }
    if (marker === 0xda || marker === 0xd9) break;
    offset += bytes.readUInt16BE(offset);
  }
  throw new Error('JPEG has no supported frame header');
}

export function verifyBookChapterPosters(root = process.cwd()) {
  const catalog = JSON.parse(fs.readFileSync(path.join(root, 'src/lib/book-chapter-posters.json'), 'utf8'));
  assert.deepEqual(Object.entries(catalog).map(([id, chapters]) => [id, Object.keys(chapters).length]), [
    ['the-open-system', 17], ['the-mind-in-the-coupling', 14],
  ]);
  let verified = 0;
  for (const [bookId, chapters] of Object.entries(catalog)) {
    const bookDom = new JSDOM(fs.readFileSync(path.join(root, `out/en/books/${bookId}.html`), 'utf8'));
    const bookSchemas = [...bookDom.window.document.querySelectorAll('script[type="application/ld+json"]')].flatMap((el) => {
      const schema = JSON.parse(el.textContent);
      return schema['@graph'] || [schema];
    });
    const book = bookSchemas.find((schema) => schema['@type'] === 'Book');
    assert(book, `${bookId}: missing Book schema`);
    for (const [slug, poster] of Object.entries(chapters)) {
      const expectedPath = `/media/en/books/${bookId}/chapters/${slug}-poster.jpg`;
      assert.equal(poster.jpeg, expectedPath);
      assert.equal(poster.webp, expectedPath.replace(/\.jpg$/, '.webp'));
      const original = fs.readFileSync(path.join(root, 'public', poster.jpeg));
      assert.equal(createHash('sha256').update(original).digest('hex'), poster.sha256, `${slug}: source hash`);
      assert.deepEqual(jpegDimensions(original), { width: 832, height: 1248 });
      for (const asset of [poster.jpeg, poster.webp]) {
        assert(fs.readFileSync(path.join(root, 'public', asset)).equals(fs.readFileSync(path.join(root, 'out', asset))), `${slug}: exported asset drift`);
      }
      const route = `/en/books/${bookId}/chapter/${slug}`;
      const dom = new JSDOM(fs.readFileSync(path.join(root, 'out', `${route}.html`), 'utf8'));
      const doc = dom.window.document;
      const content = (selector) => doc.head.querySelector(selector)?.getAttribute('content');
      for (const selector of ['meta[property="og:image"]', 'meta[name="twitter:image"]']) {
        assert.equal(content(selector), `${site}${poster.jpeg}`, `${route}: ${selector}`);
        assert.equal(doc.head.querySelectorAll(selector).length, 1);
      }
      assert.equal(content('meta[property="og:image:width"]'), '832');
      assert.equal(content('meta[property="og:image:height"]'), '1248');
      assert.equal(content('meta[property="og:image:alt"]'), poster.alt);
      assert.equal(content('meta[name="twitter:card"]'), 'summary_large_image');
      assert.equal(content('meta[property="og:url"]'), `${site}${route}`);
      assert.equal(doc.head.querySelector('link[rel="canonical"]')?.getAttribute('href'), `${site}${route}`);
      const picture = doc.querySelector('figure picture');
      assert.equal(picture?.querySelector('source[type="image/webp"]')?.getAttribute('srcset'), poster.webp);
      const img = picture?.querySelector('img');
      assert.equal(img?.getAttribute('src'), poster.jpeg);
      assert.equal(img?.getAttribute('alt'), poster.alt);
      assert.equal(img?.getAttribute('width'), '832');
      assert.equal(img?.getAttribute('height'), '1248');
      assert.equal(doc.querySelector('figure a[download]')?.getAttribute('href'), poster.jpeg);
      const prose = doc.querySelector('div.markdown-content');
      assert(prose && prose.querySelectorAll('p').length > 0 && prose.textContent.trim().length > 100, `${route}: missing static prose`);
      assert(!prose.querySelector('picture'), `${route}: poster must remain outside prose`);
      const part = book.hasPart.find((chapter) => chapter.url === `${site}${route}`);
      assert.equal(part?.image, `${site}${poster.jpeg}`, `${route}: missing chapter image in Book schema`);
      for (const el of doc.querySelectorAll('img[src], source[srcset]')) {
        const asset = el.getAttribute('src') || el.getAttribute('srcset');
        if (asset.startsWith('/') && !asset.startsWith('//')) assert(fs.existsSync(path.join(root, 'out', asset)), `${route}: broken image ${asset}`);
      }
      dom.window.close();
      verified++;
    }
    bookDom.window.close();
  }
  return { chapterPosterRoutes: verified, byteIdenticalJpegPosters: verified, byteIdenticalWebpPosters: verified, chapterSocialCards: verified, chapterSchemaImages: verified };
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  console.log(JSON.stringify(verifyBookChapterPosters(), null, 2));
}
