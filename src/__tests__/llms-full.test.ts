import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import {
  extractTwoRegisterCharter,
  findForbiddenAiEntrypointStrings,
  generateEntrypoints,
  loadCanonicalPapers,
  loadOperatorForbiddenTerms,
} from '../../scripts/generate-ai-entrypoints.mjs';

const root = process.cwd();
const read = (name: string) => fs.readFileSync(path.join(root, 'public', name), 'utf8');

const WAVE4_LIVE_DOIS = [
  '10.5281/zenodo.24985849', // FRC 830.006 v0.2
  '10.5281/zenodo.24985853', // FRC 841.101 v0.1
  '10.5281/zenodo.24985861', // FRC 841.102 v0.1
  '10.5281/zenodo.24985855', // Mumega 200.110 v1.1 (companion)
  '10.5281/zenodo.24985857', // Mumega 200.007 v1.1 (companion)
];

const ALPHAXIV_URLS = [
  'https://www.alphaxiv.org/abs/2611.frc-100-006-born-rule-equilibrium-admissibility-gates',
  'https://www.alphaxiv.org/abs/2611.frc-830-005-quantum-born-reciprocity-obstruction',
  'https://www.alphaxiv.org/abs/2612.frc-830-006-machine-checked-formal-core-lean4',
  'https://www.alphaxiv.org/abs/2612.frc-841-100-phase-coupled-coordination-discrete-governance',
  'https://www.alphaxiv.org/abs/2612.frc-841-101-live-system-multi-agent-coordination-audit',
  'https://www.alphaxiv.org/abs/2612.frc-841-102-simulated-commons-to-production-governance',
];

const PUBLIC_REPO = 'https://github.com/servathadi/frc-formal-and-telemetry';
const SHABRANG_LLMS = 'https://shabrang.ca/llms.txt';
const SHABRANG_LLMS_FULL = 'https://shabrang.ca/llms-full.txt';
const LLMS_FULL_URL = 'https://fractalresonance.com/llms-full.txt';

describe('/llms-full.txt full AI corpus digest', () => {
  const full = read('llms-full.txt');

  it('is generated deterministically, non-empty and bounded for AI context windows', () => {
    const first = generateEntrypoints(root).files['public/llms-full.txt'];
    const second = generateEntrypoints(root).files['public/llms-full.txt'];
    expect(second).toBe(first);
    expect(full).toBe(first);
    expect(full.startsWith('# Fractal Resonance Coherence (FRC) — Full AI Corpus Digest\n')).toBe(true);
    expect(full.endsWith('\n')).toBe(true);
    const bytes = Buffer.byteLength(full, 'utf8');
    expect(bytes).toBeGreaterThan(50_000);
    expect(bytes).toBeLessThan(400_000);
    // Plain text / Markdown, not HTML noise.
    expect(full).not.toMatch(/<(?:div|span|script|html|body)\b/i);
  });

  it('digests every published English paper exactly once with its canonical page URL', () => {
    const papers = loadCanonicalPapers(root);
    for (const paper of papers) {
      const heading = new RegExp(`^#### ${paper.id} — `, 'm');
      const archiveBullet = new RegExp(`^- ${paper.id} — `, 'm');
      const occurrences = (full.match(new RegExp(`^(?:#### |- )${paper.id} — `, 'gm')) || []).length;
      expect(heading.test(full) || archiveBullet.test(full), `${paper.id} missing from digest`).toBe(true);
      expect(occurrences, `${paper.id} digested more than once`).toBe(1);
      expect(full).toContain(`https://fractalresonance.com/en/papers/${paper.id}`);
      if (paper.version) expect(full).toContain(paper.version);
    }
    const nonArchive = papers.filter((p) => !p.isArchive || p.isSupersededOrigin);
    expect((full.match(/^#### FRC-/gm) || []).length).toBe(nonArchive.length);
    expect(full).toContain(`Coverage: ${papers.length} published English papers`);
  });

  it('contains every Wave 4 live DOI, the alphaXiv listings and the public replication repository', () => {
    for (const doi of WAVE4_LIVE_DOIS) expect(full, doi).toContain(doi);
    for (const url of ALPHAXIV_URLS) expect(full, url).toContain(url);
    expect(full).toContain(PUBLIC_REPO);
    expect(full).toContain('#### FRC-830-006 — ');
    for (const id of ['FRC-841-100', 'FRC-841-101', 'FRC-841-102']) expect(full).toContain(`#### ${id} — `);
    expect(full).toContain('Mumega 200.110 v1.1');
    expect(full).toContain('Mumega 200.007 v1.1');
    expect(full).toContain('https://mumega.com/papers/');
    expect(full).toMatch(/not FRC papers/);
  });

  it('includes the full falsification ledger and the verbatim Two-Register Charter', () => {
    const ledger = JSON.parse(read('falsification-ledger.json'));
    expect(full).toContain('## 6. Falsification ledger');
    expect(full).toContain(ledger.policy);
    for (const entry of ledger.entries) {
      expect(full).toContain(`### ${entry.id} — ${entry.disposition}`);
      expect(full).toContain(entry.claimTested);
    }
    for (const key of Object.keys(ledger.dispositions)) expect(full).toContain(`- ${key} (`);

    expect(full).toContain('## 1. Two-Register Charter (verbatim from FRC-100-000 §1)');
    const charter = extractTwoRegisterCharter(root);
    expect(charter).toContain('Strict non-conflation rule');
    expect(full).toContain(charter);
    expect(full).toContain('dS + k* d ln C = 0');
  });

  it('carries roadmap, changelog, Open System v42 PDF and citation / AI-disclosure rules', () => {
    const roadmap = JSON.parse(read('roadmap.json'));
    const changelog = JSON.parse(read('changelog.json'));
    for (const pillar of roadmap.pillars) {
      for (const milestone of pillar.milestones) expect(full).toContain(`[${milestone.status}] ${milestone.title}`);
    }
    for (const entry of changelog.entries) expect(full).toContain(`### ${entry.date} — ${entry.title}`);
    expect(full).toContain('https://fractalresonance.com/book-pdfs/the-open-system-v42.pdf');
    expect(full).toContain('## 11. Citation and AI-disclosure rules');
    expect(full).toContain('A Zenodo record or alphaXiv listing is not peer review.');
  });

  it('cross-links the separate Shabrang sister site without merging it into FRC', () => {
    expect(full).toContain(SHABRANG_LLMS);
    expect(full).toContain(SHABRANG_LLMS_FULL);
    expect(full).toContain('## 12. Sister site: Shabrang (separate cultural / philosophy chronicle)');
    expect(full).toMatch(/not part of the FRC corpus, is not merged into it, and supplies no evidence for any FRC physics claim/);
    // Shabrang chronicle content stays on its own site.
    expect(full).not.toMatch(/Anti-Capture Covenant|Museum of Coherence|qanat/i);
  });

  it('contains zero private-repo links, DOI placeholders or forbidden private strings', () => {
    expect(full).not.toContain('github.com/servathadi/frc-program');
    expect(full).not.toMatch(/DOI pending/i);
    expect(full).not.toMatch(/PLACEHOLDER/i);
    expect(findForbiddenAiEntrypointStrings(full)).toEqual([]);
    for (const name of ['llms.txt', 'agent.md', 'agent.json']) {
      expect(findForbiddenAiEntrypointStrings(read(name)), name).toEqual([]);
    }
  });

  it('flags each generic forbidden pattern class so the generator guard cannot silently pass', () => {
    for (const sample of [
      'see https://github.com/servathadi/frc-program/pull/61',
      'Version DOI pending',
      'token sk-abcdefghijklmnop1234',
      'host 192.168.1.20 answered',
      'served from api.internal',
      'contact someone@example.org',
    ]) {
      expect(findForbiddenAiEntrypointStrings(sample, { extraTerms: [] }), sample).not.toEqual([]);
    }
    // Public contact address, DOIs and version numbers stay allowed.
    expect(
      findForbiddenAiEntrypointStrings('publish@fractalresonance.com · 10.5281/zenodo.24985849 · Lean 4.36.0', { extraTerms: [] }),
    ).toEqual([]);
  });

  it('applies an operator-supplied denylist file without echoing its terms', () => {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'frc-denylist-'));
    try {
      const file = path.join(dir, 'terms.txt');
      fs.writeFileSync(file, '# local only\nsynthetic-denylist-term\n\n');
      const terms = loadOperatorForbiddenTerms({ FRC_FORBIDDEN_TERMS_FILE: file });
      expect(terms).toEqual(['synthetic-denylist-term']);
      const hits = findForbiddenAiEntrypointStrings('mentions Synthetic-Denylist-Term here', { extraTerms: terms });
      expect(hits).toEqual(['operator denylist term #1']);
      expect(findForbiddenAiEntrypointStrings(full, { extraTerms: terms })).toEqual([]);
      expect(loadOperatorForbiddenTerms({})).toEqual([]);
    } finally {
      fs.rmSync(dir, { recursive: true, force: true });
    }
  });
});

describe('/llms.txt, /agent.md and /agent.json advertise the digest and the sister site', () => {
  it('puts /llms-full.txt and the Shabrang pointer at the top of /llms.txt', () => {
    const head = read('llms.txt').split('\n').slice(0, 25).join('\n');
    expect(head).toContain(`> Full corpus digest for AI context windows: ${LLMS_FULL_URL}`);
    expect(head).toContain('## Sister Site (Separate Cultural/Philosophy Chronicle)');
    expect(head).toContain(SHABRANG_LLMS);
    expect(head).toContain(SHABRANG_LLMS_FULL);
    expect(read('llms.txt')).toContain(PUBLIC_REPO);
  });

  it('puts /llms-full.txt and the Shabrang pointer at the top of /agent.md', () => {
    const head = read('agent.md').split('\n').slice(0, 12).join('\n');
    expect(head).toContain(`**Full corpus digest:** [\`/llms-full.txt\`](${LLMS_FULL_URL})`);
    expect(head).toContain('**Sister Site (Separate Cultural/Philosophy Chronicle):**');
    expect(head).toContain(SHABRANG_LLMS_FULL);
    expect(read('agent.md')).toContain('- `/llms-full.txt`');
  });

  it('declares the digest, sister site and public repository near the top of /agent.json', () => {
    const agent = JSON.parse(read('agent.json'));
    const keys = Object.keys(agent);
    expect(keys.indexOf('full_corpus_digest')).toBeLessThan(5);
    expect(agent.full_corpus_digest.url).toBe(LLMS_FULL_URL);
    expect(agent.entrypoints.llms_full).toBe('/llms-full.txt');
    expect(agent.sister_site.label).toBe('Sister Site (Separate Cultural/Philosophy Chronicle)');
    expect(agent.sister_site.llms).toBe(SHABRANG_LLMS);
    expect(agent.sister_site.llms_full).toBe(SHABRANG_LLMS_FULL);
    expect(agent.public_replication_repository).toBe(PUBLIC_REPO);
  });

  it('lists the digest on /for-ai, in robots.txt and in the Dataset schema distribution', () => {
    expect(fs.readFileSync(path.join(root, 'src/app/for-ai/page.tsx'), 'utf8')).toContain("path: '/llms-full.txt'");
    expect(read('robots.txt')).toContain(LLMS_FULL_URL);
    expect(fs.readFileSync(path.join(root, 'src/lib/schema.ts'), 'utf8')).toContain('`${SITE_URL}/llms-full.txt`');
  });
});
