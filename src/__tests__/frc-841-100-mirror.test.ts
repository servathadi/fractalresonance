import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { getPaper, isCurrentReadingContent } from '@/lib/content';
import { generateCitationMetadata } from '@/lib/metadata';
import {
  checkActiveTextForStaleClaims,
  resolveContentRegister,
} from '../../scripts/validate-governance.mjs';

const root = process.cwd();
const ID = 'FRC-841-100';
const VERSION_DOI = '10.5281/zenodo.24867488';
const CONCEPT_DOI = '10.5281/zenodo.24760114';
const PRIOR_VERSION_DOI = '10.5281/zenodo.24763781';
const ALPHAXIV_URL = 'https://www.alphaxiv.org/abs/2612.frc-841-100-phase-coupled-coordination-discrete-governance';
// Byte-identical to servathadi/frc-program releases/FRC-841-100-v0.2/ at a53b6205ef6bb88fde5d5a10a911c277ebc1c377.
const PDF_SHA256 = '8c6de7e0e7945fde2a64e3b21185ec3f1f7007f55a0a1a86df6124cfad1207a1';
const AI_DISCLOSURE = '> - **AI assistance:** AI disclosure: idea human; literature, experiments, analysis and writing mixed human/AI. Models: v0.1/v0.1.1 baseline — Claude Opus 5.5 (`claude-opus-5-5`, Claude Code via Orca), OpenAI `gpt-6.1-sol` (Codex CLI via Orca), Google Antigravity (model not recorded); v0.2 revision, prior-art integration, R6 benchmark and PDF build — OpenAI `gpt-6.1-sol` (Codex CLI via Orca); v0.2 independent review gate and release orchestration — Google Antigravity (`Gemini 4 Neon`). Human author and editorial responsibility: Hadi Servat (ORCID 0009-0004-7412-5129).';
const MANUSCRIPT_BODY_SHA256 = '03719d653f4e569a31b8af58c7f146e52cd936347a8ae253ee9bd3fe5cbe141a';
const FIGURES = [
  'fig1_groupthink_architecture.svg',
  'fig2_regime_phase_diagram.svg',
  'fig3_telemetry_ablation.svg',
] as const;

function sha256File(filePath: string): string {
  return crypto.createHash('sha256').update(fs.readFileSync(filePath)).digest('hex');
}

describe('FRC 841.100 v0.2 working-paper mirror', () => {
  const paper = getPaper('en', ID);

  it('mirrors v0.2 frontmatter as a working paper pending independent peer review, in the physics register', () => {
    expect(paper).not.toBeNull();
    const fm = paper!.frontmatter;
    expect(fm.title).toBe(
      'Phase-Coupled Coordination Under Discrete Governance: Anti-Phase Pacing, Convergence Telemetry, and the Groupthink Obstruction in Multi-Agent Swarms',
    );
    expect(fm.version).toBe('v0.2');
    expect(fm.supersedes).toBe('FRC 841.100 v0.1.1');
    expect(fm.date).toBe('2026-12-05');
    expect(fm.status).toBe('published');
    expect(fm.canonStatus).toBe('frontier');
    expect(fm.publicationState).toMatch(/^working paper\b/);
    expect(fm.publicationState).toContain('pending independent peer review');
    expect(fm.statusNote).toContain('pending independent peer review');
    expect(fm.register).toBe('physics');
    expect(isCurrentReadingContent('paper', fm)).toBe(true);

    expect(
      resolveContentRegister({ type: 'papers', id: ID, rel: `content/en/papers/${ID}.md`, frontmatter: fm }),
    ).toEqual({ register: 'physics', isCharterOverview: false });
  });

  it('wires live Zenodo v0.2 and the published alphaXiv new version', () => {
    const fm = paper!.frontmatter;
    expect(fm.doi).toBe(VERSION_DOI);
    expect(fm.conceptDoi).toBe(CONCEPT_DOI);
    expect(fm.priorVersionDoi).toBe(PRIOR_VERSION_DOI);
    for (const doi of [VERSION_DOI, CONCEPT_DOI, PRIOR_VERSION_DOI]) expect(fm.statusNote).toContain(doi);
    expect(fm.alphaxivUrl).toBe(ALPHAXIV_URL);
    expect(fm.statusNote).toContain('Live on Zenodo (v0.2)');
    expect(fm.statusNote).toContain('live on alphaXiv (new version)');
    expect(fm.publicationState).toBe('working paper (v0.2, pending independent peer review)');

    const cite = generateCitationMetadata({
      title: fm.title,
      author: fm.author || 'Hadi Servat',
      date: fm.date,
      doi: fm.doi,
      id: fm.id,
      lang: 'en',
      url: `https://fractalresonance.com/en/papers/${ID}`,
    });
    expect(cite.citation_doi).toBe(VERSION_DOI);

    const raw = fs.readFileSync(path.join(root, 'content', 'en', 'papers', `${ID}.md`), 'utf8');
    expect(raw).toContain('zenodoDepositStatus: "published"');
    expect(raw).not.toMatch(/^# alphaxivUrl:/m);
    expect(raw).toContain(`> - **alphaXiv Preprint (Live):** [${ALPHAXIV_URL}](${ALPHAXIV_URL}) (new version, published).`);
    const alphaxivLinks = raw.match(/https:\/\/www\.alphaxiv\.org\/abs\/[^\s)\]"]+/g) ?? [];
    expect(new Set(alphaxivLinks)).toEqual(new Set([ALPHAXIV_URL]));
    expect(raw).not.toContain('no DOI assigned yet');
    expect(raw).toContain(`Live version DOI [${VERSION_DOI}](https://doi.org/${VERSION_DOI})`);
    expect(raw).toContain(`concept DOI [${CONCEPT_DOI}](https://doi.org/${CONCEPT_DOI})`);
    expect(raw).toContain(`prior v0.1.1 DOI [${PRIOR_VERSION_DOI}](https://doi.org/${PRIOR_VERSION_DOI})`);
    expect(raw).toContain('> - **Changelog:** v0.2 (2026-12-05): expanded prior art, corrected novelty and benchmark scope, and added preregistered R6 coordinator-degradation experiments.');
  });

  it('serves the byte-identical v0.2 PDF and the three SVG figures from the site media path', () => {
    expect(sha256File(path.join(root, 'public', 'paper-pdfs', `${ID}.pdf`))).toBe(PDF_SHA256);
    const raw = fs.readFileSync(path.join(root, 'content', 'en', 'papers', `${ID}.md`), 'utf8');
    for (const fig of FIGURES) {
      const rel = `/media/en/papers/${ID}/${fig}`;
      expect(raw).toContain(`](${rel})`);
      expect(fs.existsSync(path.join(root, 'public', rel))).toBe(true);
    }
  });

  it('preserves pinned v0.2 research content while updating publication status and site assets', () => {
    const raw = fs.readFileSync(path.join(root, 'content', 'en', 'papers', `${ID}.md`), 'utf8');
    const body = raw.slice(raw.indexOf('\n---\n') + '\n---\n'.length)
      .replace(/## Research Poster \(A0 Landscape\)[\s\S]*?(?=## 1\. Introduction)/, '')
      .replace(/^> - \*\*(?:Document|Zenodo Status|alphaXiv Preprint \(Live\)):\*\*.*\n/gm, '')
      .replace(/The final v0\.2 A4 PDF,[^\n]+/, '');
    expect(crypto.createHash('sha256').update(body).digest('hex')).toBe(MANUSCRIPT_BODY_SHA256);
    expect(raw).toContain('Poster v2 is a single-page visual summary of the v0.1.1 Phase 1/1.5 results');
    expect(paper!.frontmatter.cover).toBe('/media/en/papers/FRC-841-100/cover.png');
  });

  it('registers the paper in the frontier route of catalog, AI entrypoints, and English search index', () => {
    const agentJson = JSON.parse(fs.readFileSync(path.join(root, 'public/agent.json'), 'utf8'));
    const entry = agentJson.frontier_route.find((p: { id: string }) => p.id === ID);
    expect(entry).toBeDefined();
    expect(entry.version).toBe('v0.2');
    expect(entry.doi).toBe(VERSION_DOI);
    expect(entry.concept_doi).toBe(CONCEPT_DOI);
    expect(entry.prior_version_doi).toBe(PRIOR_VERSION_DOI);
    expect(entry.alphaxiv_url).toBe(ALPHAXIV_URL);
    expect(entry.pdf_url).toBe(`/paper-pdfs/${ID}.pdf`);
    expect(entry.publication_state).toContain('pending independent peer review');
    expect(entry.role).toContain('Working paper v0.2 (live on Zenodo and alphaXiv; pending independent peer review)');
    expect(entry.role).toContain('signed pacing loses to backoff at every R6 level');
    expect(entry.role).not.toContain('machine-verified');

    const catalog = JSON.parse(fs.readFileSync(path.join(root, 'public/catalog.json'), 'utf8'));
    const catalogEntry = catalog.content.en.papers.find((p: { id: string }) => p.id === ID);
    expect(catalogEntry?.epistemicStatus).toBe('frontier');
    expect(catalogEntry?.alphaxivUrl).toBe(ALPHAXIV_URL);

    const enSearch = JSON.parse(fs.readFileSync(path.join(root, 'public/search-index-en.json'), 'utf8'));
    expect(enSearch.documents.some((d: { id: string }) => d.id === ID)).toBe(true);

    const llms = fs.readFileSync(path.join(root, 'public/llms.txt'), 'utf8');
    expect(llms).toContain(`Version DOI: ${VERSION_DOI}`);
    expect(llms).toContain(`Concept DOI: ${CONCEPT_DOI}`);
    // This release-status invariant belongs to 841.100; other papers may retain
    // source-branch reservations or genuinely unpublished companion material.
    const search = JSON.parse(fs.readFileSync(path.join(root, 'public/search-index.json'), 'utf8'));
    const agentMd = fs.readFileSync(path.join(root, 'public/agent.md'), 'utf8');
    const paperRecords = [
      JSON.stringify(entry),
      JSON.stringify(catalogEntry),
      JSON.stringify(enSearch.documents.find((d: { id: string }) => d.id === ID)),
      JSON.stringify(search.documents.find((d: { id: string }) => d.id === ID)),
      llms.match(/^FRC-841-100:[\s\S]*?(?=\n\n)/m)?.[0],
      agentMd.split('\n').find((line) => line.startsWith('- [`FRC-841-100`]')),
    ];
    for (const record of paperRecords) {
      expect(record).toBeTruthy();
      expect(record).not.toMatch(/\breserved\b|unpublished(?:[- ]draft)?|release[- ]candidate|not yet published|unsubmitted|no v0\.2 submission/i);
    }
    expect(paper!.raw).not.toMatch(/\breserved\b|unpublished(?:[- ]draft)?|release[- ]candidate|not yet published|unsubmitted|no v0\.2 submission/i);
  });

  it('passes physics-register governance and limits model names to the exact AI disclosure', () => {
    const raw = fs.readFileSync(path.join(root, 'content', 'en', 'papers', `${ID}.md`), 'utf8');
    const info = { register: 'physics', isCharterOverview: false };
    const text = raw.split(/\r?\n##+\s+(?:\d+\.\s*)?References\b/i)[0];
    expect(checkActiveTextForStaleClaims(text, `content/en/papers/${ID}.md`, info)).toEqual([]);
    expect(raw.replace(AI_DISCLOSURE, '')).not.toMatch(/\b(?:kasra|river|athena|codex|claude|loom|mumega|mupot)\b/i);
    expect(raw.split('\n').filter((line) => line.startsWith('> - **AI assistance:**'))).toEqual([AI_DISCLOSURE]);
    expect(raw).not.toMatch(/\bPLACEHOLDER\b/);
  });
});
