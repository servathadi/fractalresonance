import fs from 'node:fs';
import crypto from 'node:crypto';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { getPaper } from '@/lib/content';
import { generateCitationMetadata } from '@/lib/metadata';

const root = process.cwd();

const WAVE1_LIVE_DOIS = [
  {
    id: 'FRC-100-000',
    version: 'v1.3',
    doi: '10.5281/zenodo.24575211',
    conceptDoi: '10.5281/zenodo.21284061',
    priorVersionDoi: '10.5281/zenodo.21298155',
  },
  {
    id: 'FRC-100-100',
    version: 'v1.1',
    doi: '10.5281/zenodo.24575216',
    conceptDoi: '10.5281/zenodo.21298193',
    priorVersionDoi: '10.5281/zenodo.21298194',
  },
  {
    id: 'FRC-100-011',
    version: 'v1.3',
    doi: '10.5281/zenodo.24575217',
    conceptDoi: '10.5281/zenodo.21284063',
    priorVersionDoi: '10.5281/zenodo.21298180',
  },
] as const;

const FRC_700_SERIES_DOI = '10.5281/zenodo.24575404';
const FRC_700_SERIES_CONCEPT_DOI = '10.5281/zenodo.24575403';
const FRC_100_006_ALPHAXIV_URL =
  'https://www.alphaxiv.org/abs/2611.frc-100-006-born-rule-equilibrium-admissibility-gates';

const WAVE2_LIVE_DOIS = [
  { id: 'FRC-100-001', doi: '10.5281/zenodo.24874058', conceptDoi: '10.5281/zenodo.15073055', priorVersionDoi: '10.5281/zenodo.15073056', sha256: '348bfa442bdea7734cad4f60618309fed73907325b752362798942d82d756472', locales: ['en', 'es', 'fa', 'fr'] },
  { id: 'FRC-100-004', doi: '10.5281/zenodo.24874059', conceptDoi: '10.5281/zenodo.17438173', priorVersionDoi: '10.5281/zenodo.17438174', sha256: 'a3be05088d5b671ea63bedd3e6e4fea9af5d07506fee26aa343ef5fc13b2f3f1', locales: ['en', 'es', 'fa', 'fr'] },
  { id: 'FRC-100-006', doi: '10.5281/zenodo.24874061', conceptDoi: '10.5281/zenodo.17438359', priorVersionDoi: '10.5281/zenodo.17438360', sha256: 'fe95893f2a1e56d8934ef5875bcc3f5c65896582b1868f7f89396a055d820f66', locales: ['en', 'es', 'fa', 'fr'] },
  { id: 'FRC-100-006-002', doi: '10.5281/zenodo.24874062', conceptDoi: '10.5281/zenodo.17438409', priorVersionDoi: '10.5281/zenodo.17526499', sha256: '6e5ebc6a0fc291e9a9c4da1cbb0174c32940b73b8ec81de995a9a9774978df41', locales: ['en'] },
  { id: 'FRC-100-010', doi: '10.5281/zenodo.24874069', conceptDoi: '10.5281/zenodo.17982554', priorVersionDoi: '10.5281/zenodo.17982555', sha256: '71aaba7ece66ce0f463939819b099461ef6d66a080b62005b827baef1ad9dfd7', locales: ['en', 'es', 'fa', 'fr'] },
] as const;

describe('Live FRC v3 Zenodo DOIs & FRC 100.006 v2.0 alphaXiv sync', () => {
  it('publishes live Wave 1 charter Zenodo DOIs and emits exact citation_doi metadata', () => {
    for (const item of WAVE1_LIVE_DOIS) {
      const paper = getPaper('en', item.id);
      expect(paper, `${item.id} should exist`).not.toBeNull();
      expect(paper!.frontmatter.version).toBe(item.version);
      expect(paper!.frontmatter.doi).toBe(item.doi);
      expect(paper!.frontmatter.conceptDoi).toBe(item.conceptDoi);
      expect(paper!.frontmatter.priorVersionDoi).toBe(item.priorVersionDoi);
      expect(paper!.body).toContain(item.doi);
      expect(paper!.body).not.toContain('PLACEHOLDER');

      const cite = generateCitationMetadata({
        title: paper!.frontmatter.title,
        author: paper!.frontmatter.author || 'Hadi Servat',
        date: paper!.frontmatter.date,
        doi: paper!.frontmatter.doi,
        id: paper!.frontmatter.id,
        lang: 'en',
        url: `https://fractalresonance.com/en/papers/${item.id}`,
      });
      expect(cite.citation_doi).toBe(item.doi);
    }

    // Preserve 1-Slide Visual Abstract embed on FRC-100-000 from PR #328
    const p000 = getPaper('en', 'FRC-100-000');
    expect(p000!.body).toContain('/visuals/frc-v3-visual-abstract.png');
    expect(p000!.body).toContain('/visuals/frc-v3-visual-abstract.pdf');
    expect(p000!.body).toContain('/visuals/frc-v3-implications-and-ai-7slides.pdf');
  });

  it('publishes the coordinated 8-paper Zenodo series DOI on FRC-700-000 through FRC-700-007', () => {
    for (let i = 0; i <= 7; i += 1) {
      const id = `FRC-700-${String(i).padStart(3, '0')}`;
      const paper = getPaper('en', id);
      expect(paper, `${id} should exist`).not.toBeNull();
      expect(paper!.frontmatter.doi).toBe(FRC_700_SERIES_DOI);
      expect(paper!.frontmatter.conceptDoi).toBe(FRC_700_SERIES_CONCEPT_DOI);
    }
  });

  it('preserves the live alphaXiv URL and publishes exact Wave 2 record and concept DOIs across every existing locale', () => {
    for (const lang of ['en', 'es', 'fa', 'fr']) {
      const p006 = getPaper(lang, 'FRC-100-006');
      expect(p006, `${lang}/FRC-100-006 should exist`).not.toBeNull();
      expect(p006!.frontmatter.alphaxivUrl).toBe(FRC_100_006_ALPHAXIV_URL);
      expect(p006!.frontmatter.doi).toBe('10.5281/zenodo.24874061');
      expect(p006!.frontmatter.priorVersionDoi).toBe('10.5281/zenodo.17438360');
    }

    const p006En = getPaper('en', 'FRC-100-006');
    expect(p006En!.body).toContain(FRC_100_006_ALPHAXIV_URL);
    expect(p006En!.body).toContain('10.5281/zenodo.24874061');

    for (const item of WAVE2_LIVE_DOIS) {
      const pdf = fs.readFileSync(path.join(root, 'public/paper-pdfs', `${item.id}.pdf`));
      expect(crypto.createHash('sha256').update(pdf).digest('hex')).toBe(item.sha256);
      for (const lang of item.locales) {
        const paper = getPaper(lang, item.id);
        expect(paper, `${lang}/${item.id} should exist`).not.toBeNull();
        expect(paper!.frontmatter.version).toBe('v2.0');
        expect(paper!.frontmatter.doi).toBe(item.doi);
        expect(paper!.frontmatter.conceptDoi).toBe(item.conceptDoi);
        expect(paper!.frontmatter.priorVersionDoi).toBe(item.priorVersionDoi);
        expect(paper!.body).toContain(`https://zenodo.org/records/${item.doi.split('.').at(-1)}`);
        expect(paper!.body).not.toMatch(/deposit pending|prepared-pending-zenodo/i);
        expect(paper!.frontmatter.statusNote).not.toMatch(/deposit pending|prepared-pending-zenodo/i);
        expect(paper!.frontmatter.abstract).not.toMatch(/deposit pending|prepared-pending-zenodo/i);

        const cite = generateCitationMetadata({
          title: paper!.frontmatter.title,
          author: paper!.frontmatter.author || 'Hadi Servat',
          date: paper!.frontmatter.date,
          doi: paper!.frontmatter.doi,
          id: paper!.frontmatter.id,
          lang,
          url: `https://fractalresonance.com/${lang}/papers/${item.id}`,
        });
        expect(cite.citation_doi).toBe(item.doi);
      }
    }
  });

  it('syncs live Wave 1, Wave 2 and FRC 700 DOIs and the alphaXiv URL across discovery artifacts', () => {
    const discoveryFiles = [
      'catalog.json',
      'agent.json',
      'agent.md',
      'llms.txt',
      'search-index-en.json',
    ];

    const requiredDois = [
      '10.5281/zenodo.24575211',
      '10.5281/zenodo.24575216',
      '10.5281/zenodo.24575217',
      FRC_700_SERIES_DOI,
      ...WAVE2_LIVE_DOIS.map((item) => item.doi),
    ];

    for (const file of discoveryFiles) {
      const content = fs.readFileSync(path.join(root, 'public', file), 'utf8');
      expect(content, `public/${file} must not contain PLACEHOLDER`).not.toMatch(/PLACEHOLDER/i);
      expect(content).not.toMatch(/deposit pending|prepared-pending-zenodo/i);
      for (const doi of requiredDois) {
        expect(content, `public/${file} must contain live DOI ${doi}`).toContain(doi);
      }
    }

    for (const id of ['FRC-100-000', 'FRC-100-100']) {
      const paper = getPaper('en', id);
      expect(paper!.body).not.toMatch(/deposit pending|prepared-pending-zenodo/i);
      for (const item of WAVE2_LIVE_DOIS) {
        expect(paper!.body).toContain(item.doi);
      }
    }
    expect(getPaper('en', 'FRC-100-011')!.body).not.toMatch(/deposit pending|prepared-pending-zenodo/i);

    for (const file of ['catalog.json', 'agent.json', 'agent.md', 'llms.txt']) {
      const content = fs.readFileSync(path.join(root, 'public', file), 'utf8');
      expect(content, `public/${file} must contain FRC-100-006 live alphaXiv URL`).toContain(
        FRC_100_006_ALPHAXIV_URL,
      );
    }

    const catalog = JSON.parse(fs.readFileSync(path.join(root, 'public', 'catalog.json'), 'utf8'));
    for (const lang of ['en', 'es', 'fa', 'fr']) {
      const entry006 = (catalog.content?.[lang]?.papers || []).find(
        (p: { id: string }) => p.id === 'FRC-100-006',
      );
      expect(entry006?.alphaxivUrl).toBe(FRC_100_006_ALPHAXIV_URL);
      expect(entry006?.doi).toBe('10.5281/zenodo.24874061');
    }

    const agentJson = JSON.parse(fs.readFileSync(path.join(root, 'public', 'agent.json'), 'utf8'));
    expect(agentJson.start_here?.doi).toBe('10.5281/zenodo.24575211');
    expect(agentJson.canon?.threshold_framework?.concept_doi).toBe(FRC_700_SERIES_CONCEPT_DOI);
    expect(agentJson.canon?.threshold_framework?.version_doi).toBe(FRC_700_SERIES_DOI);
    const agent006 = agentJson.primary_route.find((p: { id: string }) => p.id === 'FRC-100-006');
    expect(agent006?.alphaxiv_url).toBe(FRC_100_006_ALPHAXIV_URL);
    expect(agent006?.doi).toBe('10.5281/zenodo.24874061');

    for (const item of WAVE2_LIVE_DOIS) {
      for (const lang of item.locales) {
        const entry = catalog.content[lang].papers.find((p: { id: string }) => p.id === item.id);
        expect(entry?.doi).toBe(item.doi);
        expect(entry?.conceptDoi).toBe(item.conceptDoi);
        const search = JSON.parse(fs.readFileSync(path.join(root, 'public', `search-index-${lang}.json`), 'utf8'));
        const document = search.documents.find((p: { id: string }) => p.id === item.id);
        expect(document?.doi).toBe(item.doi);
        expect(document?.conceptDoi).toBe(item.conceptDoi);
        expect(JSON.stringify(document)).not.toMatch(/deposit pending|prepared-pending-zenodo/i);
      }
      const entry = agentJson.primary_route.find((p: { id: string }) => p.id === item.id);
      expect(entry?.doi).toBe(item.doi);
      expect(entry?.concept_doi).toBe(item.conceptDoi);
      expect(entry?.prior_version_doi).toBe(item.priorVersionDoi);
      expect(entry?.doi_status).toBeUndefined();
    }
  });
});
