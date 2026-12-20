import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { MarkdownContent } from '@/components/MarkdownContent';
import ChangelogPage from '@/app/[lang]/changelog/page';
import RoadmapPage from '@/app/[lang]/roadmap/page';
import FalsificationsPage from '@/app/[lang]/falsifications/page';
import { generateMetadata, generateStaticParams } from '@/app/[lang]/papers/[id]/page';
import { getContentsByTag, getPaper } from '@/lib/content';
import { renderMarkdown } from '@/lib/markdown';
import { resolvePaperThumbnail } from '@/lib/paper-thumbnails';

const read = (file: string) => fs.readFileSync(path.join(process.cwd(), 'public', file));
const hash = (file: string) => crypto.createHash('sha256').update(read(file)).digest('hex');
const papers = [
  {
    id: 'FRC-650-002', doi: '10.5281/zenodo.25462397', concept: '10.5281/zenodo.25462396',
    cover: '278753664de8e2b6a14d3c43f644ff8ddb5ed4024327af3a642ec57b6eb703ae',
    thumb: 'd50ef223b88fc52e7b705f7f4f31772bb635d9fffdea5e9ee0433ea9268c847d',
    pdf: '8d06033db1f95d5c670a0c2511f304a17a9202a82d4eececf9d3b7d34d51891c',
    md5: '0ecf4d3d82638c694b475b7633782f2e',
    alpha: 'https://www.alphaxiv.org/abs/2612.frc-650-002-volume-inflation-and-pseudo-coherence',
  },
  {
    id: 'FRC-650-004', doi: '10.5281/zenodo.25462401', concept: '10.5281/zenodo.25462400',
    cover: '15db5f78d1b871e66e5be67d1e194c633a95e9b3badc3d70f061da63b11bdc90',
    thumb: '8859e145c5064cf42e22a5551893e4f69b1aa0d6d2820052e15a03069a274e58',
    pdf: '2f5dfa8947e58afbc71db1f35dffc83f98c774ec15be71596b79686456bbda13',
    md5: '0333fdd1f0c0acb8a79a518497432359',
    alpha: 'https://www.alphaxiv.org/abs/2612.frc-650-004-when-boring-security-beats-coherence',
  },
];

describe.each(papers)('$id v0.1 release carrier', (record) => {
  const { id, doi, concept } = record;
  it('pins supplied cover/thumbnail and Zenodo-published PDF bytes and metadata', () => {
    expect(hash(`media/en/papers/${id}/cover.png`)).toBe(record.cover);
    expect(hash(`media/en/papers/${id}/cover-thumb.webp`)).toBe(record.thumb);
    expect(hash(`paper-pdfs/${id}.pdf`)).toBe(record.pdf);
    expect(crypto.createHash('md5').update(read(`paper-pdfs/${id}.pdf`)).digest('hex')).toBe(record.md5);
    const text = execFileSync('pdftotext', [`public/paper-pdfs/${id}.pdf`, '-'], { encoding: 'utf8' });
    expect(text).not.toMatch(/DOI status:\s*draft|\bpending\b/i);
    expect(text).toContain(doi);
    expect(text).toContain(concept);
    const png = read(`media/en/papers/${id}/cover.png`);
    expect([png.readUInt32BE(16), png.readUInt32BE(20)]).toEqual([832, 1248]);
    expect(resolvePaperThumbnail(`/media/en/papers/${id}/cover.png`)).toBe(`/media/en/papers/${id}/cover-thumb.webp`);
  });

  it('records live archive publication separately from independent site and manuscript review', () => {
    const paper = getPaper('en', id)!;
    expect(paper.frontmatter).toMatchObject({
      status: 'published', version: 'v0.1', date: '2026-12-20', doi, conceptDoi: concept,
      author: 'Hadi Servat', orcid: '0009-0004-7412-5129', license: 'CC-BY-4.0',
      publicationDate: '2026-12-20',
      zenodoUrl: `https://zenodo.org/records/${doi.split('.').pop()}`, alphaxivUrl: record.alpha,
      cover: `/media/en/papers/${id}/cover.png`,
    });
    expect(paper.frontmatter.publicationState).toContain('published on Zenodo');
    expect(paper.frontmatter.statusNote).toContain('accepted in zenodo.org/communities/frc');
    expect(paper.raw).toContain('codeLicense: "MIT"');
    expect(paper.raw).not.toMatch(/\b(?:pending|draft|reserved|unproven)\b|github\.com\/servathadi\/frc-program/i);
    for (const value of ['gpt-6.1-sol', 'Codex CLI 0.177.1', 'claude-opus-5-5', 'Claude Code 2.1.337', 'effort high', 'GREEN', 'Antigravity / Gemini 4 Neon']) {
      expect(paper.frontmatter.aiDisclosure).toContain(value);
      expect(paper.body.replace(/\*\*|`/g, '')).toContain(value);
    }
    const disclosure = paper.body.match(/^> \*\*AI disclosure\.\*\* (.+)$/m)![1].replace(/\*\*|`/g, '');
    expect(disclosure).toBe(paper.frontmatter.aiDisclosure);
    expect(disclosure).toContain(id.endsWith('002') ? 'a5937418d602c1ccc3ff5326e2b5f64c1230864d' : '0faa3c144c29e1453e45d14e50cd21de53161c1f');
    expect(disclosure).toContain(id.endsWith('002') ? 'coordination and cover design' : 'prior synthetic bench design, coordination and cover design');
    if (id.endsWith('004')) expect(disclosure).toContain('P2=0');
    expect(paper.body).toContain('not human mathematical peer review');
  });

  it('renders equations and routes every body link and figure to an actual public destination', () => {
    const html = renderToStaticMarkup(<MarkdownContent html={renderMarkdown(getPaper('en', id)!.body, 'en')} />);
    expect(html).toContain('class="katex"');
    expect(html).not.toContain('katex-error');
    expect(html).not.toContain('github.com/servathadi/frc-program');
    expect(html).toContain(`href="https://doi.org/${doi}"`);
    expect(html).toContain(`href="/paper-pdfs/${id}.pdf"`);
    const node = document.createElement('div');
    node.innerHTML = html;
    expect(node.querySelectorAll('img').length).toBe(id.endsWith('002') ? 1 : 3);
    for (const img of node.querySelectorAll('img')) {
      expect(img.getAttribute('src')).toMatch(new RegExp(`^/media/en/papers/${id}/`));
      expect(fs.existsSync(path.join('public', img.getAttribute('src')!))).toBe(true);
    }
    for (const a of node.querySelectorAll('a')) {
      const href = a.getAttribute('href')!;
      expect(href).toMatch(/^(?:https:\/\/|\/en\/papers\/|\/paper-pdfs\/|#)/);
      if (href.startsWith('/en/papers/')) expect(getPaper('en', href.split('/').pop()!)).not.toBeNull();
    }
  });

  it('uses the existing English paper, series and social-cover routes', async () => {
    expect(await generateStaticParams()).toContainEqual({ lang: 'en', id });
    expect(getContentsByTag('en', 'frc-650').map((p) => p.content.frontmatter.id)).toContain(id);
    const metadata = await generateMetadata({ params: Promise.resolve({ lang: 'en', id }) });
    expect(JSON.stringify(metadata.openGraph)).toContain(`/media/en/papers/${id}/cover.png`);
  });

  it('projects live DOI, mirror and license into generated discovery records and start-here', () => {
    const catalog = JSON.parse(read('catalog.json').toString()).content.en.papers.find((p: { id: string }) => p.id === id);
    expect(catalog).toMatchObject({ doi, conceptDoi: concept, version: 'v0.1' });
    expect(catalog.taxons).toContain('frc-650');
    const agent = JSON.parse(read('agent.json').toString());
    const entry = agent.frontier_route.find((p: { id: string }) => p.id === id);
    expect(entry).toMatchObject({ doi, concept_doi: concept, license: 'CC-BY-4.0', pdf_url: `/paper-pdfs/${id}.pdf`, alphaxiv_url: record.alpha });
    expect(entry.doi_status).toBeUndefined();
    for (const file of ['llms.txt', 'llms-full.txt', 'agent.md', 'search-index-en.json']) expect(read(file).toString()).toContain(id);
    const digest = read('llms-full.txt').toString();
    const liveTable = digest.split('Non-archive published English paper records with live publication identifiers')[1].split('## 4.')[0];
    expect(liveTable).toContain(`| ${id} | v0.1 | ${doi} | ${concept} | ${record.alpha} |`);
    const guide = fs.readFileSync('content/en/site/start-here.md', 'utf8');
    for (const value of [id, doi, concept, record.alpha]) expect(guide).toContain(value);
  });

  it('retains two source-specific losses in the ledger with matching version and DOI', () => {
    const entries = JSON.parse(read('falsification-ledger.json').toString()).entries.filter((e: { sourceIds: string[] }) => e.sourceIds.includes(id));
    expect(entries).toHaveLength(2);
    for (const e of entries) {
      expect(e.sourceVersions).toEqual(['v0.1']);
      expect(e.dois).toEqual([doi]);
      expect(e.dateRecorded).toBe('2026-12-20');
      expect(e.scopeBoundary).toContain('Zenodo publication is separate from scientific validation');
      expect(JSON.stringify(e)).not.toMatch(/\b(?:reserved|unproven)\b/i);
    }
  });

  it('preserves the frozen scientific sections after figure-route normalization', () => {
    // Computed independently from each canonical source manuscript; only image
    // destinations are normalized. Release/disclosure and reproduction prose
    // sit outside these scientific sections.
    const body = getPaper('en', id)!.body;
    const end = id.endsWith('002') ? '## 9.' : '## 8.';
    const scientific = body.slice(body.indexOf('## 1.'), body.indexOf(end))
      .replace(/!\[([^\]]*)\]\([^)]*\/([^/)]+)\)/g, '![$1]($2)').trim();
    const expected = id.endsWith('002')
      ? '0040b2dd479ae52b1136195df89b6b4fb7ca58d01e75a1a0f843fc44cf0d9bf1'
      : '94f8d341ec5e96bcdc50d18258dc61cb15294a0a588614b8b4152527783b80d3';
    expect(crypto.createHash('sha256').update(scientific).digest('hex')).toBe(expected);
  });
});

it('preserves both papers scientific limits and the measured quantities without promoting the models', () => {
  const ou = getPaper('en', papers[0].id)!.body;
  for (const value of ['Staircase Loss 1', 'Staircase Loss 2', '25 tests', '144 parameter combinations', 'arXiv:2603.07206v1', 'lean-650-002/', 'finite-window', 'not fitted to a curve', 'sign-only non-identifiability']) expect(ou).toContain(value);
  const swarm = getPaper('en', papers[1].id)!.body;
  for (const value of ['Staircase loss 1', 'Staircase loss 2', 'calibrated synthetic replay', '**0.74**', '0.93', '**1.0%**', '**0.5%**', '3,800–190,000-fold', '55/14', 'eight exports', 'lean-650-004/', 'no LLM was called', 'not physical laws']) expect(swarm).toContain(value);
});

it.each(['en', 'es', 'fa', 'fr'])('keeps the canonical English program records available in %s', async (lang) => {
  for (const Page of [ChangelogPage, RoadmapPage, FalsificationsPage]) {
    const html = renderToStaticMarkup(await Page({ params: Promise.resolve({ lang }) }));
    for (const { id, doi } of papers) {
      expect(html).toContain(`/en/papers/${id}`);
      expect(html).toContain(doi);
    }
    expect(html).not.toContain('github.com/servathadi/frc-program');
  }
});
