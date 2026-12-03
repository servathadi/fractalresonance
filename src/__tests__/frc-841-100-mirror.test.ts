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
const VERSION_DOI = '10.5281/zenodo.24763781';
const CONCEPT_DOI = '10.5281/zenodo.24760114';
const PRIOR_VERSION_DOI = '10.5281/zenodo.24760115';
const ALPHAXIV_URL = 'https://www.alphaxiv.org/abs/2612.frc-841-100-phase-coupled-coordination-discrete-governance';
// Byte-identical to servathadi/frc-program releases/FRC-841-100-v0.1.1/ at 674a465782f09194aa7c59c3e62d99ce1077671a.
const PDF_SHA256 = 'c933beb650174cf413450ed57075e8a2c2aa4294fd852b583d31754b8799064c';
const FIGURES = [
  'fig1_groupthink_architecture.svg',
  'fig2_regime_phase_diagram.svg',
  'fig3_telemetry_ablation.svg',
] as const;

function sha256File(filePath: string): string {
  return crypto.createHash('sha256').update(fs.readFileSync(filePath)).digest('hex');
}

describe('FRC 841.100 v0.1.1 working-paper mirror', () => {
  const paper = getPaper('en', ID);

  it('mirrors v0.1.1 frontmatter as a working paper pending independent peer review, in the physics register', () => {
    expect(paper).not.toBeNull();
    const fm = paper!.frontmatter;
    expect(fm.title).toBe(
      'Phase-Coupled Coordination Under Discrete Governance: Anti-Phase Pacing, Convergence Telemetry, and the Groupthink Obstruction in Multi-Agent Swarms',
    );
    expect(fm.version).toBe('v0.1.1');
    expect(fm.supersedes).toBe('FRC 841.100 v0.1');
    expect(fm.date).toBe('2026-11-28');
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

  it('wires the v0.1.1 version DOI, the concept DOI, the v0.1 DOI and the live alphaXiv URL', () => {
    const fm = paper!.frontmatter;
    expect(fm.doi).toBe(VERSION_DOI);
    expect(fm.conceptDoi).toBe(CONCEPT_DOI);
    expect(fm.priorVersionDoi).toBe(PRIOR_VERSION_DOI);
    for (const doi of [VERSION_DOI, CONCEPT_DOI, PRIOR_VERSION_DOI]) expect(fm.statusNote).toContain(doi);
    expect(fm.alphaxivUrl).toBe(ALPHAXIV_URL);
    expect(fm.statusNote).toContain('live on alphaXiv');
    expect(fm.statusNote).not.toContain('not yet submitted');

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
    expect(raw).not.toMatch(/^# alphaxivUrl:/m);
    expect(raw).not.toContain('Not yet submitted');
    expect(raw).toContain(`> - **alphaXiv Preprint (Live):** [${ALPHAXIV_URL}](${ALPHAXIV_URL})`);
    const alphaxivLinks = raw.match(/https:\/\/www\.alphaxiv\.org\/abs\/[^\s)\]"]+/g) ?? [];
    expect(new Set(alphaxivLinks)).toEqual(new Set([ALPHAXIV_URL]));
    expect(raw).not.toContain('no DOI assigned yet');
    expect(raw).toContain(`> - **Zenodo Version DOI (v0.1.1, Live):** [https://doi.org/${VERSION_DOI}]`);
    expect(raw).toContain(`> - **Zenodo Concept DOI:** [https://doi.org/${CONCEPT_DOI}](https://doi.org/${CONCEPT_DOI}) (prior published \`v0.1\`: \`${PRIOR_VERSION_DOI}\`)`);
    expect(raw).toContain('> - **Changelog:** v0.1.1 (2026-12-02): corrected publication-status wording; no change to mathematics, data, results or claims.');
  });

  it('serves the byte-identical v0.1.1 PDF and the three SVG figures from the site media path', () => {
    expect(sha256File(path.join(root, 'public', 'paper-pdfs', `${ID}.pdf`))).toBe(PDF_SHA256);
    const raw = fs.readFileSync(path.join(root, 'content', 'en', 'papers', `${ID}.md`), 'utf8');
    for (const fig of FIGURES) {
      const rel = `/media/en/papers/${ID}/${fig}`;
      expect(raw).toContain(`](${rel})`);
      expect(fs.existsSync(path.join(root, 'public', rel))).toBe(true);
    }
  });

  it('registers the paper in the frontier route of catalog, AI entrypoints, and English search index', () => {
    const agentJson = JSON.parse(fs.readFileSync(path.join(root, 'public/agent.json'), 'utf8'));
    const entry = agentJson.frontier_route.find((p: { id: string }) => p.id === ID);
    expect(entry).toBeDefined();
    expect(entry.version).toBe('v0.1.1');
    expect(entry.doi).toBe(VERSION_DOI);
    expect(entry.concept_doi).toBe(CONCEPT_DOI);
    expect(entry.prior_version_doi).toBe(PRIOR_VERSION_DOI);
    expect(entry.alphaxiv_url).toBe(ALPHAXIV_URL);
    expect(entry.pdf_url).toBe(`/paper-pdfs/${ID}.pdf`);
    expect(entry.publication_state).toContain('pending independent peer review');

    const catalog = JSON.parse(fs.readFileSync(path.join(root, 'public/catalog.json'), 'utf8'));
    const catalogEntry = catalog.content.en.papers.find((p: { id: string }) => p.id === ID);
    expect(catalogEntry?.epistemicStatus).toBe('frontier');
    expect(catalogEntry?.alphaxivUrl).toBe(ALPHAXIV_URL);

    const enSearch = JSON.parse(fs.readFileSync(path.join(root, 'public/search-index-en.json'), 'utf8'));
    expect(enSearch.documents.some((d: { id: string }) => d.id === ID)).toBe(true);

    const llms = fs.readFileSync(path.join(root, 'public/llms.txt'), 'utf8');
    expect(llms).toContain(`Version DOI: ${VERSION_DOI}`);
    expect(llms).toContain(`Concept DOI: ${CONCEPT_DOI}`);
  });

  it('passes physics-register governance and carries no persona or internal-agent names', () => {
    const raw = fs.readFileSync(path.join(root, 'content', 'en', 'papers', `${ID}.md`), 'utf8');
    const info = { register: 'physics', isCharterOverview: false };
    const text = raw.split(/\r?\n##+\s+(?:\d+\.\s*)?References\b/i)[0];
    expect(checkActiveTextForStaleClaims(text, `content/en/papers/${ID}.md`, info)).toEqual([]);
    expect(raw).not.toMatch(/\b(?:kasra|river|athena|codex|claude|loom|mumega|mupot)\b/i);
    expect(raw).not.toMatch(/\bPLACEHOLDER\b/);
  });
});
