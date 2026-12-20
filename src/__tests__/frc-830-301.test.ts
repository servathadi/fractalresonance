import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { getPaper, isCurrentReadingContent } from '../lib/content';
import { buildResearchMap } from '../lib/research-map';
import { renderMarkdown } from '../lib/markdown';

const id = 'FRC-830-301';
const read = (file: string) => fs.readFileSync(path.join(process.cwd(), 'public', file));
const hash = (file: string) => crypto.createHash('sha256').update(read(file)).digest('hex');

describe('FRC 830.301 published working preprint', () => {
  it('preserves the immutable PDF, official portrait cover, and frozen WebP derivative', () => {
    expect(hash(`paper-pdfs/${id}.pdf`)).toBe('b6ccc5bf887ba5ea9679995be4a8f4fb8790367e6861cdc20b3f5ce9905a2dde');
    expect(hash(`media/en/papers/${id}/cover.png`)).toBe('5cb9b7dfff39e3e77446dbaa9eb944516130c692d7a2950ea9a98a0cf100d557');
    expect(hash(`media/en/papers/${id}/cover-thumb.webp`)).toBe('9381cf8876fa7d31c9aca313bbbfef25af79341e78f2cbf69fb9841cf4f739f5');
    const png = read(`media/en/papers/${id}/cover.png`);
    expect([png.readUInt32BE(16), png.readUInt32BE(20)]).toEqual([1200, 1800]);
  });

  it('exposes publication and full model disclosures while retaining formal scope and negative results', () => {
    const paper = getPaper('en', id)!;
    expect(isCurrentReadingContent('paper', paper.frontmatter)).toBe(true);
    expect(paper.frontmatter).toMatchObject({
      title: 'Multi-Way Coherence Blindness, Metric Cut Bounds, and Multi-Boundary Open-Ledger Accounting',
      version: 'v0.1', date: '2026-12-12', publicationDate: '2026-12-12',
      status: 'published', canonStatus: 'frontier', register: 'physics',
      doi: '10.5281/zenodo.25137558', conceptDoi: '10.5281/zenodo.25137557',
      zenodoUrl: 'https://zenodo.org/records/25137558', license: 'CC-BY-4.0',
      cover: `/media/en/papers/${id}/cover.png`,
    });
    expect(paper.frontmatter.publicationState).toContain('published on Zenodo');
    for (const model of ['gpt-6.1-sol', 'claude-opus-5-5', 'google-ai-ultra/gemini-4-carbon']) {
      expect(paper.frontmatter.aiDisclosure).toContain(model);
      expect(paper.body).toContain(model);
    }
    for (const scope of ['ln(2/q)', 'outside the kernel formalization', 'not physical reciprocity']) {
      expect(paper.frontmatter.abstract).toContain(scope);
    }
    for (const scope of ['## 8. Negative Results / Staircase Obstructions', '## 9. What Is NOT Machine-Checked', 'No empirical coherence-channel validity', 'AI review is not human mathematical peer review', 'FRC.Multi.xor_nonmodular']) {
      expect(paper.body).toContain(scope);
    }
    expect(paper.raw).toContain('codeLicense: "MIT"');
    const html = renderMarkdown(paper.body, 'en');
    expect(html).toContain('href="/paper-pdfs/FRC-830-301.pdf"');
    expect(html).toContain('https://doi.org/10.5281/zenodo.25137558');
    expect(html).not.toContain('github.com/servathadi/frc-program');
    expect(html).not.toMatch(/href="(?:\.\.\/|FRC-\d+-\d+\.md)/);
  });

  it('includes the paper and correct license in discovery and generated AI records', () => {
    const paper = buildResearchMap('en', '/en').reciprocityMathematics.papers.find(p => p.id === id)!;
    expect(paper).toMatchObject({ href: `/en/papers/${id}`, pdfHref: `/paper-pdfs/${id}.pdf`, doi: '10.5281/zenodo.25137558', statusCategory: 'exact-mathematics' });
    const agent = JSON.parse(read('agent.json').toString());
    const record = agent.reciprocity_mathematics_route.find((p: { id: string }) => p.id === id);
    expect(record).toMatchObject({ id, doi: '10.5281/zenodo.25137558', license: 'CC-BY-4.0', pdf_url: `/paper-pdfs/${id}.pdf` });
    for (const file of ['llms.txt', 'llms-full.txt', 'agent.md', 'catalog.json', 'search-index.json']) {
      expect(read(file).toString()).toContain(id);
    }
  });
});
