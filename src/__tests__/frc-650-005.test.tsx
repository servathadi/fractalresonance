import crypto from 'node:crypto';
import fs from 'node:fs';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { MarkdownContent } from '@/components/MarkdownContent';
import ChangelogPage from '@/app/[lang]/changelog/page';
import RoadmapPage from '@/app/[lang]/roadmap/page';
import FalsificationsPage from '@/app/[lang]/falsifications/page';
import { generateStaticParams } from '@/app/[lang]/papers/[id]/page';
import { getPaper } from '@/lib/content';
import { renderMarkdown } from '@/lib/markdown';

const id = 'FRC-650-005';
const doi = '10.5281/zenodo.25875411';
const concept = '10.5281/zenodo.25875410';
const hash = (file: string) => crypto.createHash('sha256').update(fs.readFileSync(`public/${file}`)).digest('hex');
const privateStrings = /github\.com\/servathadi\/frc-program|\/home\/mumega|\/mnt\/HC_Volume/i;

describe('FRC 650.005 v0.1 release carrier', () => {
  it('pins the frozen PDF, covers and figures byte for byte', () => {
    expect(hash(`paper-pdfs/${id}.pdf`)).toBe('d58f73c43f73989ce20f6ec5bde6c5894611136392d24bd5b05f88370d1edd86');
    expect(hash(`media/en/papers/${id}/cover.png`)).toBe('9d322eec6b0c090157eff829f9db0d9bb8e5ca42473d14f2a6736712144d1ded');
    expect(hash(`media/en/papers/${id}/cover-thumb.webp`)).toBe('b88679b53d027982e9ea9e6704e3210a9e9a12813a5ca4c55d87c33343e8853b');
    expect(hash(`media/en/papers/${id}/fig1_escaping_cloud_separation.svg`)).toBe('0dcfc1f36cf26effe8852912280aaf54a50df031a962f9bbf5b01e0338b820c8');
    expect(hash(`media/en/papers/${id}/fig2_horizon_noncommutativity.svg`)).toBe('2c8a0bf09034dd5babda8153b81220c2e8f01618451d6a0ce4af1a3c2e00efa5');
  });

  it('carries the published identity, exact disclosure and scope boundaries', async () => {
    const paper = getPaper('en', id)!;
    expect(paper.frontmatter).toMatchObject({
      status: 'published', version: 'v0.1', date: '2027-01-01', doi, conceptDoi: concept,
      author: 'Hadi Servat', orcid: '0009-0004-7412-5129', license: 'CC-BY-4.0',
    });
    expect(paper.body).toContain(`> **AI disclosure.** ${paper.frontmatter.aiDisclosure}`);
    for (const value of ['claude-sonnet-5-6 (effort medium)', 'Antigravity Gemini Neon (High)', 'Antigravity Gemini Neon (Medium)']) {
      expect(paper.frontmatter.aiDisclosure).toContain(value);
    }
    for (const value of ['FRC 700.000 §3', 'is not universal', 'Comparator-only audit', 'not locally compiled', 'MIT']) {
      expect(paper.body).toContain(value);
    }
    expect(paper.raw).not.toMatch(privateStrings);
    expect(await generateStaticParams()).toContainEqual({ lang: 'en', id });
  });

  it('renders equations and local figures without errors', () => {
    const html = renderToStaticMarkup(<MarkdownContent html={renderMarkdown(getPaper('en', id)!.body, 'en')} />);
    expect(html).toContain('class="katex"');
    expect(html).not.toContain('katex-error');
    const node = document.createElement('div');
    node.innerHTML = html;
    const images = [...node.querySelectorAll('img')];
    expect(images).toHaveLength(2);
    for (const img of images) expect(fs.existsSync(`public${img.getAttribute('src')}`)).toBe(true);
  });

  it.each(['en', 'es', 'fa', 'fr'])('appears in the %s program records', async (lang) => {
    for (const Page of [ChangelogPage, RoadmapPage, FalsificationsPage]) {
      const html = renderToStaticMarkup(await Page({ params: Promise.resolve({ lang }) }));
      expect(html).toContain(`/en/papers/${id}`);
      expect(html).toContain(doi);
      expect(html).not.toContain('github.com/servathadi/frc-program');
    }
  });
});
