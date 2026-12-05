import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';

const root = process.cwd();

function missingMediaLinks(file: string): string[] {
  const markdown = fs.readFileSync(file, 'utf8');
  // Includes inline images, HTML images, cover frontmatter and supplementary media.
  const links = [...markdown.matchAll(/\/media\/[^\s"'()<>]+/g)].map(([link]) => link.split(/[?#]/)[0]);
  return links.filter((link) => !fs.existsSync(path.join(root, 'public', decodeURIComponent(link))));
}

describe('Paper media integrity', () => {
  it('has zero broken local /media/ links in every English paper', () => {
    const dir = path.join(root, 'content/en/papers');
    const broken = fs.readdirSync(dir).filter((file) => file.endsWith('.md'))
      .flatMap((file) => missingMediaLinks(path.join(dir, file)).map((link) => `${file}: ${link}`));
    expect(broken).toEqual([]);
  });

  it('has no unresolved hierarchy or boundary figure embeds in FRC-840-101, including translations', () => {
    for (const lang of fs.readdirSync(path.join(root, 'content'))) {
      const file = path.join(root, 'content', lang, 'papers/FRC-840-101.md');
      if (!fs.existsSync(file)) continue;
      expect(missingMediaLinks(file), lang).toEqual([]);
      expect(fs.readFileSync(file, 'utf8'), lang).not.toMatch(/frc_840_101_(hierarchy|boundary)\.png/);
    }
  });
});
