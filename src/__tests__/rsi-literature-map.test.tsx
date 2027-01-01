import fs from 'node:fs';
import path from 'node:path';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import sitemap from '../app/sitemap';
import { RsiAtlas, type RsiMap } from '../components/RsiAtlas';
import { getPaper, getTopic, getTopics, isCurrentReadingContent } from '../lib/content';

const root = process.cwd();
const read = (rel: string) => fs.readFileSync(path.join(root, rel), 'utf8');
const LANGS = ['en', 'es', 'fa', 'fr'];
const ID = 'recursive-self-improvement';
const DIAGRAM = '/media/topics/rsi-open-bath-loop.svg';
const PAPER_COUNT = 67;

const raw = read('public/rsi-literature-map.json');
const map = JSON.parse(raw) as RsiMap;
const arxivIds = map.papers.map((p) => p.arxiv_id);

const PRIVATE_PATTERNS = [/frc-program/i, /\/home\//, /\/mnt\//, /HC_Volume/i, /\bseq[ #:=]+\d+/i, /mupot/i];

/** A root-relative URL is live only if a route, content file or public file backs it. */
function resolves(url: string): boolean {
  const clean = url.split('#')[0];
  const [, lang, rest] = clean.match(/^\/(en|es|fa|fr)\/(.+)$/) || [];
  const targets = lang
    ? [path.join('content', lang, `${rest}.md`), path.join('src/app/[lang]', rest, 'page.tsx')]
    : [path.join('public', clean)];
  return targets.some((t) => fs.existsSync(path.join(root, t)));
}

afterEach(cleanup);

describe('RSI literature map feed', () => {
  it('carries every verified paper exactly once in the seven declared clusters', () => {
    expect(map.schema).toBe('frc.rsi-literature-map/v1');
    expect(map.papers).toHaveLength(PAPER_COUNT);
    expect(map.paper_count).toBe(PAPER_COUNT);
    expect(new Set(arxivIds).size).toBe(PAPER_COUNT);
    expect(map.clusters).toHaveLength(7);
    for (const cluster of map.clusters) {
      expect(map.papers.some((p) => p.cluster === cluster.id), cluster.id).toBe(true);
    }
    for (const paper of map.papers) {
      expect(map.clusters.map((c) => c.id)).toContain(paper.cluster);
    }
  });

  it('formats every arXiv and alphaXiv URL exactly from the arXiv ID', () => {
    for (const p of map.papers) {
      expect(p.arxiv_id).toMatch(/^(\d{4}\.\d{5}|[a-z-]+\/\d{7})$/);
      expect(p.arxiv_url).toBe(`https://arxiv.org/abs/${p.arxiv_id}`);
      expect(p.alphaxiv_url).toBe(`https://www.alphaxiv.org/abs/${p.arxiv_id}`);
      expect(p.authors_short).toBe(p.authors_short.trim());
      for (const field of [p.title, p.published, p.verifier, p.frc_lens]) expect(field).toBeTruthy();
    }
  });

  it('contains no private repository links, host paths or internal sequence numbers', () => {
    for (const pattern of PRIVATE_PATTERNS) expect(raw).not.toMatch(pattern);
  });

  it('keeps the six corpus anchors identical to their published records', () => {
    expect(map.frc_corpus_anchors).toHaveLength(6);
    const frc = map.frc_corpus_anchors.filter((a) => a.id.startsWith('FRC '));
    expect(frc).toHaveLength(5);
    for (const anchor of frc) {
      const [, series, number, version] = anchor.id.match(/^FRC (\d{3})\.(\d{3}) (v[\d.]+)$/)!;
      const paper = getPaper('en', `FRC-${series}-${number}`)!.frontmatter;
      expect(anchor.url).toBe(`/en/papers/FRC-${series}-${number}`);
      expect(anchor.doi, anchor.id).toBe(paper.doi);
      expect(version).toBe(paper.version);
      expect(paper.title, anchor.id).toContain(anchor.title);
      expect(resolves(anchor.url)).toBe(true);
    }
    const mumega = map.frc_corpus_anchors.find((a) => a.id === 'Mumega 300.001 v1.0')!;
    expect(mumega.doi).toBe('10.5281/zenodo.25851505');
    expect(mumega.url).toBe('https://zenodo.org/records/25851505');
  });
});

describe('RSI topic pages', () => {
  it.each(LANGS)('publishes a current, listed, well-linked %s topic', (lang) => {
    const topic = getTopic(lang, ID);
    expect(topic, `content/${lang}/topics/${ID}.md`).not.toBeNull();
    const fm = topic!.frontmatter;
    expect(fm.lang).toBe(lang);
    expect(isCurrentReadingContent('topic', fm)).toBe(true);
    expect(getTopics(lang).map((t) => t.frontmatter.id)).toContain(ID);
    expect(fm.short_answer).toContain(String(PAPER_COUNT));

    const body = topic!.body;
    expect(body).toContain(DIAGRAM);
    for (const id of [
      '2305.17493', '2612.39507', 'cs/0309048', '2412.02674', '2506.13131', '2611.02216', '2611.18856',
      '2611.13524', '2612.06167', '2605.15219', '2612.46053', '2612.39353', '2612.46851',
    ]) {
      expect(body, `${lang} cites ${id}`).toContain(`https://arxiv.org/abs/${id}`);
    }
    // Prose may only cite papers that are in the verified feed.
    for (const [, cited] of body.matchAll(/arxiv\.org\/abs\/([a-z-]+\/\d+|[\d.]+\d)/g)) {
      expect(arxivIds).toContain(cited);
    }
    for (const [, url] of body.matchAll(/\]\((\/[^)\s]+)\)/g)) {
      expect(resolves(url), `${lang}: ${url}`).toBe(true);
    }
    expect(body).toContain('0.6218');
    const source = read(`content/${lang}/topics/${ID}.md`);
    for (const pattern of PRIVATE_PATTERNS) expect(source).not.toMatch(pattern);
  });

  it('is in the sitemap for all four languages', () => {
    const urls = sitemap().map((e) => e.url);
    for (const lang of LANGS) expect(urls).toContain(`https://fractalresonance.com/${lang}/topics/${ID}`);
  }, 60_000);

  it('is listed in the llms-full digest with every arXiv ID', () => {
    const full = read('public/llms-full.txt');
    expect(full).toContain(`https://fractalresonance.com/en/topics/${ID}`);
    expect(full).toContain('https://fractalresonance.com/rsi-literature-map.json');
    for (const id of arxivIds) expect(full).toContain(`https://arxiv.org/abs/${id}`);
  });

  it('draws the diagram flat, in three inks on the obsidian ground', () => {
    const svg = read(`public${DIAGRAM}`);
    const colors = new Set((svg.match(/#[0-9a-fA-F]{6}\b|#[0-9a-fA-F]{3}\b/g) || []).map((c) => c.toUpperCase()));
    expect([...colors].sort()).toEqual(['#0D1114', '#6CB4AF', '#C45B43', '#C6A769']);
    expect(svg).not.toMatch(/gradient|filter|opacity|\brx=|<script|<image/i);
  });
});

describe('RsiAtlas', () => {
  const visible = (container: HTMLElement) => container.querySelectorAll('li[data-arxiv]:not([hidden])').length;

  it('server-renders every paper and anchor for zero-JS readers', () => {
    const html = renderToStaticMarkup(<RsiAtlas lang="en" data={map} />);
    for (const p of map.papers) {
      expect(html).toContain(`href="${p.arxiv_url}"`);
      expect(html).toContain(`href="${p.alphaxiv_url}"`);
    }
    for (const a of map.frc_corpus_anchors) expect(html).toContain(a.doi);
    expect(html).toContain('href="/en/falsifications"');
    const french = renderToStaticMarkup(<RsiAtlas lang="fr" data={map} />);
    for (const a of map.frc_corpus_anchors) expect(french).toContain(`href="${a.url}"`);
    expect(html).toContain('href="/rsi-literature-map.json"');
    expect(html).not.toMatch(/<li[^>]*\shidden/);
  });

  it('filters by cluster, year band and text, and restores the full list', () => {
    const { container } = render(<RsiAtlas lang="en" data={map} />);
    expect(visible(container)).toBe(PAPER_COUNT);

    const cluster = screen.getByLabelText('Cluster');
    fireEvent.change(cluster, { target: { value: 'memory' } });
    expect(visible(container)).toBe(map.papers.filter((p) => p.cluster === 'memory').length);
    fireEvent.change(cluster, { target: { value: 'all' } });

    const year = screen.getByLabelText('Year');
    fireEvent.change(year, { target: { value: 'early' } });
    expect(visible(container)).toBe(map.papers.filter((p) => p.year <= 2024).length);
    fireEvent.change(year, { target: { value: '2025' } });
    expect(visible(container)).toBe(map.papers.filter((p) => p.year === 2025).length);
    fireEvent.change(year, { target: { value: 'all' } });

    const search = screen.getByLabelText('Search');
    for (const query of ['2305.17493', 'shumailov', 'Curse of Recursion', 'Distribution audit', 'closed-bath crystal']) {
      fireEvent.change(search, { target: { value: query } });
      expect(visible(container), query).toBe(1);
    }
    fireEvent.change(search, { target: { value: 'no-such-paper-zzz' } });
    expect(visible(container)).toBe(0);
    fireEvent.change(search, { target: { value: '' } });
    expect(visible(container)).toBe(PAPER_COUNT);
    expect(container.querySelectorAll('li[data-arxiv]')).toHaveLength(PAPER_COUNT);
  });
});
