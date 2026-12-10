#!/usr/bin/env node
/**
 * Deterministically generate and verify AI-facing corpus entrypoints:
 *   - public/llms.txt
 *   - public/llms-full.txt (full bounded corpus digest; also reads the
 *     falsification ledger, roadmap and changelog JSON from public/)
 *   - public/agent.md
 *   - public/agent.json
 *   - public/FRC-100-100.md (verbatim standalone canonical manuscript)
 *
 * Canonical source of truth:
 *   - content/en/papers/*.md (English website manuscript frontmatter)
 *   - public/catalog.json (verified for parity in --check mode)
 *   - public/paper-pdfs/*.pdf (downloadable PDF presence)
 *
 * Usage:
 *   node scripts/generate-ai-entrypoints.mjs          # regenerate all five files
 *   node scripts/generate-ai-entrypoints.mjs --check  # fail if catalog or AI entrypoints drifted
 */

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const DEFAULT_ROOT = path.join(__dirname, '..');
const BOOK_DOWNLOADS = JSON.parse(fs.readFileSync(path.join(DEFAULT_ROOT, 'src/lib/book-downloads.json'), 'utf8'));

export const SITE_URL = 'https://fractalresonance.com';

export const FRONTIER_PAPERS = new Set([
  'FRC-787-787',
  'FRC-826-829',
  'FRC-840-101',
  'FRC-841-004',
  'FRC-841-100',
]);

export const REVISION_PENDING_PAPERS = new Set([
  'FRC-566-010',
  'FRC-566-020',
]);

const PRIMARY_READING_ORDER = [
  'FRC-566-001',
  'FRC-566-030',
  'FRC-100-001',
  'FRC-100-005',
  'FRC-100-002',
  'FRC-100-002-001',
  'FRC-100-100',
  'FRC-100-003',
  'FRC-100-004',
  'FRC-100-006',
  'FRC-100-006-002',
  'FRC-100-007',
  'FRC-100-008',
  'FRC-100-009',
  'FRC-100-010',
  'FRC-100-011',
];

const FRONTIER_READING_ORDER = [
  'FRC-787-787',
  'FRC-826-829',
  'FRC-840-101',
  'FRC-841-004',
  'FRC-841-100',
];

/**
 * Concise domain roles without hardcoded version numbers or DOIs.
 * Versions, DOIs, titles, publication states, and status labels are always
 * read directly from canonical English frontmatter.
 */
const PAPER_ROLES = {
  'FRC-566-001': 'Canonical notation, scale selection, boundary discipline, and claim status.',
  'FRC-566-030': 'Exact von Mises/Kuramoto identity and scoped system-only result.',
  'FRC-100-001': 'Technical entry framework charter for complex systems analysis: anchors canonical scale-invariant reciprocity (FRC 566.001 v2.2), exact elementary ledger identities, operational multi-scale registers (FRC 700.000–007), exact obstructions (FRC 830.005 v0.3), empirical baseline discipline, and the Two-Register boundary.',
  'FRC-100-005': 'Closure-specific thermodynamic boundary experiment; not a universal replacement law.',
  'FRC-100-002': 'Standard Map / Quantum Kicked Rotor chaos program and scoped negative results.',
  'FRC-100-002-001': 'The coarse magnitude correspondence and arrangement null are retained. Registered dense Gate 4 did not support fine geometric ranking; the frozen area-only magnitude baseline performed better. That route to pillar status is closed negatively; no quantum gate or cross-mechanism collapse is established.',
  'FRC-100-100': 'Self-contained status-labeled snapshot for grounding human and machine readers; not a substitute for primary evidence papers.',
  'FRC-100-003': 'Candidate finite-time basin mechanism with open dynamics, Born-weight, and environment gates.',
  'FRC-100-004': 'Quantum foundations synthesis integrating chaos baselines, Negative Gate 4 (NO_GAIN), conditional phase-locking collapse, negative thermodynamic and rho-drift audits (100.005 v2.3, 100.007 v3.3), live FRC 830.005 v0.3 obstructions, and five explicit remaining admissibility gates.',
  'FRC-100-006': 'Conditional S^1 Fokker-Planck Born-equilibrium core (Half A: unique equilibrium, KL H-theorem, gamma = Lambda_0/k* = 1 exponent uniqueness, D > 0 necessity) with carrier obstructions integrated and Half B admissibility gates explicitly open.',
  'FRC-100-006-002': 'Retires the underived 2025 Born-deviation heuristic and proves forward spectral-gap (P-D1), linear-skew (P-D2), and Fisher-information adiabatic (P-D3) diagnostic bounds with explicit sufficiency vs. conditional exclusion discipline.',
  'FRC-100-007': 'Narrow density-matrix drift audit and ontology separation.',
  'FRC-100-008': 'Declared executable closures; no fundamental ontology claim.',
  'FRC-100-009': 'Declared local implementation with explicit source, sink, and residual terms.',
  'FRC-100-010': 'Philosophy / Two-Register Bridge (register: philosophy) defending Fractal Resonance Cognition (The Open System; The Mind in the Coupling) while keeping the consciousness firewall, one-way evidence valve, and tiered defeat conditions intact.',
  'FRC-100-011': 'Vocabulary crosswalk; use with, not instead of, primary papers.',
  'FRC-787-787': 'Operational and latent coherence-transport protocol awaiting held-out platform validation.',
  'FRC-826-829': 'Status-labeled mathematical foundations and open problems.',
  'FRC-840-101': 'Phase-attention boundary and Recall Smearing Theorem for fixed-state recurrent models.',
  'FRC-841-004': 'Frontier architecture proposal; does not establish a new computing paradigm, computational advantage, or validated physical implementation.',
  'FRC-841-100': 'Working paper v0.2 (live on Zenodo and alphaXiv; pending independent peer review): signed phase pacing beneath discrete governance, with established probability and splay models attributed, analytical results checked numerically rather than formal machine-checked proofs, and preregistered R6 coordinator-degradation results. Reliable leases remain preferred when available; signed pacing loses to backoff at every R6 level and assumes reliable peer broadcasts and an available ledger. Phase dynamics govern only cadence, backpressure, and telemetry, never identity, authority, or review decisions.',
};

const EPISTEMIC_DISTINCTIONS = {
  exact_mathematics: 'Theorems, algebraic or differential identities, typed morphism categories, and scoped lift obstructions proved within stated hypotheses (e.g., FRC-566-030 exact von Mises/Kuramoto identity; FRC-830-001 through FRC-830-005 formal classification and obstruction proofs, including the FRC-830-005 v0.3 open-set no-affine/CPTP qubit theorem verified across 42/42 symbolic-numerical Python checks, formal human peer review pending).',
  operational_models: 'Scale-declared bookkeeping identities, control laws, and executable closures with explicitly fixed system boundary, environment channel, observables, units, and sign convention (e.g., FRC-566-001 operational reciprocity, FRC-100-008, FRC-100-009, FRC-787-787 operational transport).',
  framework_interpretation: 'Scope conventions, register topology, terminology charters, and claim-boundary rules that organize descriptions without adding physical laws or proving cross-register causation (e.g., FRC-700-000 through FRC-700-007 threshold framework; FRC-830-000 terminology charter; superseded origin note FRC-700-777).',
  model_specific_findings: 'Numerical, simulation, or narrow-audit findings valid only inside their declared model, normalization, and controls — including retained negative results (e.g., FRC-100-002 / FRC-100-002-001 coarse geometry and closed dense Gate 4, FRC-100-005 Langevin boundary experiment, FRC-100-007 narrow rho-drift audit).',
  conjectures: 'Unestablished physical extensions, including universal physical reciprocity, a fundamental spacetime Lambda field, unconditional collapse completion, and Born-equilibrium derivation beyond stipulated landscapes.',
  empirical_gates: 'Explicit falsification, platform-validation, no-signaling, operational-equivalence, inter-rater, and independent-review criteria required before any claim promotion (e.g., FRC-100-003 collapse/Born gates, FRC-787-787 held-out platform tests, FRC-830-005 v0.3 closed open-set CPTP gate with residual empty-interior/projective-instrument/d>=3 gates open, FRC-700-000..007 independent review and usability gates).',
};

const MU_REGISTERS = {
  purpose: 'A μ label declares the nested register in which a page or paper is speaking. μ is not a ladder: μ0 is ground; μ1–μ4 are an organism\'s interior; μ5–μ6 form its symbolic and witnessing envelope; μ7 is the boundary-shell connected to what lies outside. It is a scope and navigation label, not evidence for a physical hierarchy, cross-register causation, or automatic transfer of evidence.',
  mu0: 'Ground: the prior background condition from which a declared system is considered.',
  mu1: 'Physical / atomic: fields, atoms, quantum systems, thermodynamics, and other physical observables.',
  mu2: 'Cellular / living structure: cells, metabolism, physiology, and living organization.',
  mu3: 'Affective / neural: feeling, neural dynamics, and embodied regulation.',
  mu4: 'Logical / conceptual: formal reasoning, explicit models, computational design, and language as logic.',
  mu5: 'Archetypal / symbolic: symbols, myths, archetypal patterns, and meaning-bearing forms.',
  mu6: 'Witness: the reflective stance that observes and relates active registers.',
  mu7: 'Outside the system: the boundary-shell and its connection to what lies beyond the currently declared system or total context.',
};

export const LLMS_FULL_URL = `${SITE_URL}/llms-full.txt`;

/**
 * Separate sister site for the philosophy / cultural-systems chronicle. It is a
 * cross-link only: its content is not part of the FRC corpus and never merged here.
 */
export const SISTER_SITE = {
  name: 'Shabrang',
  url: 'https://shabrang.ca',
  llms: 'https://shabrang.ca/llms.txt',
  llmsFull: 'https://shabrang.ca/llms-full.txt',
  register: 'philosophy / cultural systems',
  chronicle: 'The Liquid Fortress',
  chronicleVersion: 'v2.0',
};

export const PUBLIC_REPLICATION_REPO = 'https://github.com/servathadi/frc-formal-and-telemetry';

/**
 * Companion studies from the separate Mumega series. They keep their Mumega
 * coordinates; FRC papers cross-link them without assigning FRC identifiers.
 * Each DOI must appear in the canonical FRC-841-102 manuscript (checked at generation).
 */
export const TWO_SERIES_BRIDGE = {
  index: 'https://mumega.com/papers/',
  crossLinkedFrom: 'FRC-841-102',
  studies: [
    {
      id: 'Mumega 200.110',
      version: 'v1.1',
      doi: '10.5281/zenodo.24985855',
      role: 'Archived incident study of the retired SOS substrate (discontinued 2026-11-24); historical motivation only, not a measured FRC result.',
    },
    {
      id: 'Mumega 200.007',
      version: 'v1.1',
      doi: '10.5281/zenodo.24985857',
      role: 'Preregistered experimental design (no outcome reported) on correlated blind spots in same-lineage review.',
    },
  ],
};

/**
 * Generic structural guards for every generated AI entrypoint: private source
 * repository URLs, DOI placeholders, credential-shaped tokens, private network
 * addresses, internal host names, and e-mail addresses outside the public
 * site domain. No private names are stored in this public repository; an
 * operator may supply a local denylist via FRC_FORBIDDEN_TERMS_FILE (one literal
 * term per line, case-insensitive; blank lines and lines starting with # ignored).
 */
export const FORBIDDEN_AI_ENTRYPOINT_PATTERNS = [
  { label: 'private source repository URL', pattern: /github\.com\/servathadi\/frc-program/i },
  { label: 'DOI pending placeholder', pattern: /DOI pending/i },
  { label: 'PLACEHOLDER token', pattern: /PLACEHOLDER/i },
  { label: 'credential-shaped token', pattern: /\b(?:sk|pk|rk|ghp|gho|ghs|github_pat|xox[abprs])[-_][A-Za-z0-9_]{12,}|\bAKIA[0-9A-Z]{16}\b|-----BEGIN [A-Z ]*PRIVATE KEY-----/ },
  { label: 'private network address', pattern: /\b(?:10\.\d{1,3}\.\d{1,3}\.\d{1,3}|192\.168\.\d{1,3}\.\d{1,3}|172\.(?:1[6-9]|2\d|3[01])\.\d{1,3}\.\d{1,3}|127\.\d{1,3}\.\d{1,3}\.\d{1,3})\b/ },
  { label: 'internal host name', pattern: /\blocalhost(?::\d+)?\b|\b[a-z0-9-]+\.(?:internal|local|lan|corp)\b/i },
  { label: 'non-public e-mail address', pattern: /\b[A-Za-z0-9._%+-]+@(?!fractalresonance\.com\b)[A-Za-z0-9-]+(?:\.[A-Za-z0-9-]+)*\.[A-Za-z]{2,}\b/ },
];

/** Optional operator-supplied literal denylist (never committed to this repository). */
export function loadOperatorForbiddenTerms(env = process.env) {
  const file = env.FRC_FORBIDDEN_TERMS_FILE;
  if (!file) return [];
  if (!fs.existsSync(file)) {
    throw new Error('FRC_FORBIDDEN_TERMS_FILE is set but the file does not exist.');
  }
  return fs.readFileSync(file, 'utf-8')
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter((line) => line && !line.startsWith('#'));
}

export function findForbiddenAiEntrypointStrings(text, { extraTerms = loadOperatorForbiddenTerms() } = {}) {
  const hits = FORBIDDEN_AI_ENTRYPOINT_PATTERNS
    .filter(({ pattern }) => pattern.test(text))
    .map(({ label, pattern }) => `${label} (${pattern})`);
  const lower = text.toLowerCase();
  // Report operator terms by index only, so a private term is never echoed into logs.
  extraTerms.forEach((term, index) => {
    if (lower.includes(term.toLowerCase())) hits.push(`operator denylist term #${index + 1}`);
  });
  return hits;
}

function finalizeScalar(parts) {
  const joined = parts.join(' ').trim();
  if ((joined.startsWith("'") && joined.endsWith("'") && joined.length > 1) || (joined.startsWith('"') && joined.endsWith('"') && joined.length > 1)) {
    return joined.slice(1, -1);
  }
  return joined;
}

/**
 * Simple YAML frontmatter parser compatible with scripts/generate-catalog.mjs.
 */
export function parseFrontmatter(content) {
  const match = content.match(/^---\s*\r?\n([\s\S]*?)\r?\n---\s*\r?\n?([\s\S]*)$/);
  if (!match) return { frontmatter: {}, body: content };

  const fm = {};
  const lines = match[1].split(/\r?\n/);
  let currentKey = null;
  let currentValue = [];
  let inArray = false;

  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#')) continue;

    const keyMatch = line.match(/^([A-Za-z0-9_-]+):\s*(.*)$/);
    if (keyMatch) {
      if (currentKey) {
        fm[currentKey] = inArray ? currentValue : finalizeScalar(currentValue);
      }
      currentKey = keyMatch[1];
      const val = keyMatch[2].trim();
      if (val === '' || val === '|' || val === '>') {
        currentValue = [];
        inArray = false;
      } else if (val.startsWith('[') && val.endsWith(']')) {
        fm[currentKey] = val
          .slice(1, -1)
          .split(',')
          .map((s) => s.trim().replace(/^['"]|['"]$/g, ''))
          .filter(Boolean);
        currentKey = null;
        currentValue = [];
      } else if (
        (val.startsWith("'") && val.endsWith("'") && val.length > 1) ||
        (val.startsWith('"') && val.endsWith('"') && val.length > 1)
      ) {
        fm[currentKey] = val.slice(1, -1);
        currentKey = null;
        currentValue = [];
      } else {
        currentValue = [val];
        inArray = false;
      }
      inArray = false;
    } else if (line.startsWith('- ')) {
      inArray = true;
      currentValue.push(line.slice(2).trim().replace(/^['"]|['"]$/g, ''));
    } else if (currentKey && line.startsWith('  ')) {
      currentValue.push(trimmed);
    }
  }

  if (currentKey) {
    fm[currentKey] = inArray ? currentValue : finalizeScalar(currentValue);
  }

  return { frontmatter: fm, body: match[2].trim() };
}

function resolveCanonStatus(fm) {
  const valid = new Set(['living-core', 'frontier', 'framework', 'archive']);
  if (fm.canonStatus && valid.has(fm.canonStatus)) return fm.canonStatus;
  if (FRONTIER_PAPERS.has(String(fm.id || '').toUpperCase())) return 'frontier';
  if (/^FRC-(?:100|566)-/i.test(String(fm.id || ''))) return 'living-core';
  return 'archive';
}

function inferCatalogEpistemicStatus(fm) {
  if (fm.epistemicStatus === 'archive') return 'archive';
  if (fm.epistemicStatus === 'philosophical') return 'philosophical';
  if (fm.editionStatus === 'legacy') return 'archive';
  if (fm.canonStatus === 'frontier') return 'frontier';
  if (fm.canonStatus === 'framework') return 'philosophical';
  if (fm.canonStatus === 'archive') return 'archive';
  if (/^FRC-(100|566)(?:-|$)/i.test(String(fm.id || ''))) return 'primary';
  if (FRONTIER_PAPERS.has(String(fm.id || '').toUpperCase())) return 'frontier';
  return 'archive';
}

function comparePaperIds(a, b) {
  return String(a).localeCompare(String(b), 'en', { numeric: true });
}

function orderByPreferredList(papers, preferredIds) {
  const rank = new Map(preferredIds.map((id, idx) => [id, idx]));
  return [...papers].sort((a, b) => {
    const ra = rank.has(a.id) ? rank.get(a.id) : Number.MAX_SAFE_INTEGER;
    const rb = rank.has(b.id) ? rank.get(b.id) : Number.MAX_SAFE_INTEGER;
    if (ra !== rb) return ra - rb;
    return comparePaperIds(a.id, b.id);
  });
}

function normalizeDate(value) {
  const s = String(value || '').trim();
  return /^\d{4}-\d{2}-\d{2}$/.test(s) ? s : null;
}

/**
 * Load all published English papers from content/en/papers/*.md.
 */
export function loadCanonicalPapers(root = DEFAULT_ROOT) {
  const papersDir = path.join(root, 'content', 'en', 'papers');
  const pdfDir = path.join(root, 'public', 'paper-pdfs');
  const files = fs.readdirSync(papersDir).filter((f) => f.endsWith('.md')).sort();

  const papers = [];
  for (const file of files) {
    const raw = fs.readFileSync(path.join(papersDir, file), 'utf-8');
    const { frontmatter: fm } = parseFrontmatter(raw);
    if (fm.status && fm.status !== 'published') continue;
    if (!fm.id || fm.id === 'FRC-000-START-HERE') continue;

    const id = String(fm.id).trim();
    const canonStatus = resolveCanonStatus(fm);
    const catalogEpistemicStatus = inferCatalogEpistemicStatus(fm);
    const epistemicStatus = fm.epistemicStatus ? String(fm.epistemicStatus) : catalogEpistemicStatus;
    const rawPublicationState = fm.publicationState ? String(fm.publicationState) : null;
    const isRevisionPending =
      REVISION_PENDING_PAPERS.has(id.toUpperCase()) ||
      String(rawPublicationState || '').toLowerCase() === 'revision pending';
    const publicationState = isRevisionPending
      ? 'revision pending'
      : rawPublicationState;
    const isArchive =
      canonStatus === 'archive' ||
      catalogEpistemicStatus === 'archive' ||
      String(publicationState || '').toLowerCase() === 'archived';
    const isSupersededOrigin = isArchive && Boolean(fm.supersededBy);
    const isActive = !isArchive && !isRevisionPending;
    const hasPdf = fs.existsSync(path.join(pdfDir, `${id}.pdf`));
    // A paper's own alphaXiv listing: frontmatter first, else the body URL whose
    // slug carries this paper's identifier (e.g. ".../2612.frc-830-006-...").
    const ownSlug = `.${id.toLowerCase()}-`;
    const bodyAlphaxiv = [...raw.matchAll(/https:\/\/www\.alphaxiv\.org\/abs\/[A-Za-z0-9._-]*[A-Za-z0-9]/g)]
      .map((m) => m[0])
      .find((url) => url.toLowerCase().includes(ownSlug));
    const listingAlphaxivUrl = fm.alphaxivUrl ? String(fm.alphaxivUrl) : bodyAlphaxiv || null;

    papers.push({
      id,
      title: String(fm.title || id),
      version: fm.version ? String(fm.version) : null,
      date: normalizeDate(fm.date),
      doi: fm.doi ? String(fm.doi) : null,
      conceptDoi: fm.conceptDoi ? String(fm.conceptDoi) : null,
      priorVersionDoi: fm.priorVersionDoi ? String(fm.priorVersionDoi) : null,
      pdfVersion: fm.pdfVersion ? String(fm.pdfVersion) : null,
      alphaxivUrl: fm.alphaxivUrl ? String(fm.alphaxivUrl) : null,
      listingAlphaxivUrl,
      zenodoUrl: fm.zenodoUrl ? String(fm.zenodoUrl) : null,
      license: fm.license ? String(fm.license) : null,
      register: fm.register ? String(fm.register) : null,
      hasAiDisclosure: Boolean(fm.aiDisclosure),
      series: fm.series ? String(fm.series) : null,
      muLevel: fm.muLevel ? String(fm.muLevel) : null,
      rawPublicationState,
      publicationState,
      canonStatus,
      epistemicStatus,
      catalogEpistemicStatus,
      statusLabel: fm.statusLabel ? String(fm.statusLabel) : null,
      statusNote: fm.statusNote ? String(fm.statusNote) : null,
      supersedes: fm.supersedes ? String(fm.supersedes) : null,
      supersededBy: fm.supersededBy ? String(fm.supersededBy) : null,
      tldr: fm.tldr ? String(fm.tldr) : null,
      abstract: fm.abstract ? String(fm.abstract) : null,
      url: `/en/papers/${id}`,
      fullUrl: `${SITE_URL}/en/papers/${id}`,
      pdfUrl: hasPdf ? `/paper-pdfs/${id}.pdf` : null,
      isRevisionPending,
      isArchive,
      isSupersededOrigin,
      isActive,
    });
  }

  return papers.sort((a, b) => comparePaperIds(a.id, b.id));
}

function classifyCorpus(papers) {
  const byId = new Map(papers.map((p) => [p.id, p]));
  const startHere = byId.get('FRC-100-000');
  if (!startHere) {
    throw new Error('Canonical start-here router FRC-100-000 not found in content/en/papers/');
  }

  const standaloneStance = byId.get('FRC-100-100');
  if (!standaloneStance) {
    throw new Error('Standalone stance paper FRC-100-100 not found in content/en/papers/');
  }

  const activePapers = papers.filter((p) => p.isActive);
  const revisionPending = papers.filter((p) => p.isRevisionPending).sort((a, b) => comparePaperIds(a.id, b.id));
  const supersededOrigin = papers.filter((p) => p.isSupersededOrigin).sort((a, b) => comparePaperIds(a.id, b.id));
  const archiveHistory = papers.filter((p) => p.isArchive && !p.isSupersededOrigin).sort((a, b) => comparePaperIds(a.id, b.id));

  const thresholdRoute = activePapers
    .filter((p) => /^FRC-700-\d{3}$/.test(p.id) && p.canonStatus === 'framework')
    .sort((a, b) => comparePaperIds(a.id, b.id));

  const reciprocityMathematicsRoute = activePapers
    .filter((p) => /^FRC-830-\d{3}$/.test(p.id))
    .sort((a, b) => comparePaperIds(a.id, b.id));

  const thresholdIds = new Set(thresholdRoute.map((p) => p.id));
  const reciprocityIds = new Set(reciprocityMathematicsRoute.map((p) => p.id));

  const primaryRoute = orderByPreferredList(
    activePapers.filter(
      (p) =>
        p.id !== 'FRC-100-000' &&
        !thresholdIds.has(p.id) &&
        !reciprocityIds.has(p.id) &&
        (p.canonStatus === 'living-core' || p.id === 'FRC-100-002-001'),
    ),
    PRIMARY_READING_ORDER,
  );

  const primaryIds = new Set(primaryRoute.map((p) => p.id));

  const frontierRoute = orderByPreferredList(
    activePapers.filter(
      (p) =>
        p.id !== 'FRC-100-000' &&
        !thresholdIds.has(p.id) &&
        !reciprocityIds.has(p.id) &&
        !primaryIds.has(p.id),
    ),
    FRONTIER_READING_ORDER,
  );

  // Deterministic date derived solely from the latest published English paper date.
  const dates = papers.map((p) => p.date).filter(Boolean).sort();
  const updated = dates.length > 0 ? dates[dates.length - 1] : '2026-07-17';

  return {
    updated,
    papers,
    activePapers,
    startHere,
    standaloneStance,
    primaryRoute,
    frontierRoute,
    thresholdRoute,
    reciprocityMathematicsRoute,
    revisionPending,
    supersededOrigin,
    archiveHistory,
  };
}

function getPaperRole(paper) {
  return PAPER_ROLES[paper.id] || paper.tldr || paper.statusNote || null;
}

function getPaperLicenseOverride(paper) {
  const license = String(paper.license || '').trim();
  const normalized = license.replace(/\s*\(manuscript\)\s*/gi, '').replace(/[^a-z0-9]/gi, '').toLowerCase();
  return license && normalized !== 'ccbyncnd40' ? license : null;
}

function appendPaperLicenseDeclarations(lines, corpus) {
  const exceptions = corpus.papers.filter((paper) => getPaperLicenseOverride(paper));
  if (exceptions.length === 0) return;
  lines.push('Per-paper license declarations (take precedence over the site default):');
  for (const paper of exceptions) lines.push(`- ${paper.id}: ${getPaperLicenseOverride(paper)}`);
  lines.push('');
}

function formatJsonPaperEntry(paper, { includeRole = false, includeStatusNote = false } = {}) {
  const entry = {
    id: paper.id,
    title: paper.title,
    url: paper.url,
  };

  if (paper.version) entry.version = paper.version;
  if (paper.date) entry.date = paper.date;
  if (paper.publicationState) entry.publication_state = paper.publicationState;
  entry.canon_status = paper.canonStatus;
  entry.epistemic_status = paper.epistemicStatus;
  if (paper.statusLabel) entry.status_label = paper.statusLabel;
  if (paper.conceptDoi) entry.concept_doi = paper.conceptDoi;
  if (paper.doi) entry.doi = paper.doi;
  if (paper.priorVersionDoi) entry.prior_version_doi = paper.priorVersionDoi;
  if (paper.alphaxivUrl) entry.alphaxiv_url = paper.alphaxivUrl;
  if (paper.zenodoUrl) entry.zenodo_url = paper.zenodoUrl;
  const license = getPaperLicenseOverride(paper);
  if (license) entry.license = license;
  if (paper.doi && hasReservedDoi(paper)) {
    entry.doi_status = 'reserved; archive publication unproven';
  } else if (!paper.doi && paper.priorVersionDoi) {
    entry.doi_status = `${paper.version || 'current revision'} has no new Zenodo record`;
  } else if (!paper.doi && !paper.conceptDoi) {
    entry.doi_status = 'not declared in current website source';
  }
  if (paper.pdfUrl) entry.pdf_url = paper.pdfUrl;
  if (paper.pdfUrl && paper.pdfVersion) entry.pdf_version = paper.pdfVersion;
  if (paper.supersededBy) entry.superseded_by = paper.supersededBy;
  if (includeRole) {
    const role = getPaperRole(paper);
    if (role) entry.role = role;
  }
  if (includeStatusNote && paper.statusNote) {
    entry.status_note = paper.statusNote;
  }

  return entry;
}

function getSharedDois(papers) {
  const versionCounts = new Map();
  for (const p of papers) {
    if (p.doi && p.doi !== p.conceptDoi) {
      versionCounts.set(p.doi, (versionCounts.get(p.doi) || 0) + 1);
    }
  }
  const sharedBundleDois = [...versionCounts.entries()]
    .filter(([, count]) => count > 1)
    .map(([doi]) => doi);
  const versionDoi =
    sharedBundleDois.length === 1
      ? sharedBundleDois[0]
      : versionCounts.size === 1
        ? [...versionCounts.keys()][0]
        : null;
  // A series concept DOI is shared by the papers in the bundle release only; standalone
  // records (for example later preprints with their own concept DOIs) do not redefine it.
  const bundlePapers = versionDoi ? papers.filter((p) => p.doi === versionDoi) : papers;
  const conceptDois = [...new Set(bundlePapers.map((p) => p.conceptDoi).filter(Boolean))];
  const allShareVersionDoi =
    Boolean(versionDoi) && papers.length > 0 && papers.every((p) => p.doi === versionDoi);
  const individualVersionDois = papers
    .filter((p) => p.doi && p.doi !== p.conceptDoi && p.doi !== versionDoi)
    .map((p) => ({ id: p.id, version: p.version, doi: p.doi }));

  return {
    conceptDoi: conceptDois.length === 1 ? conceptDois[0] : null,
    versionDoi,
    allShareVersionDoi,
    individualVersionDois,
  };
}

function buildAgentJson(corpus) {
  const thresholdDois = getSharedDois(corpus.thresholdRoute);
  const frontierCanonIds = [
    ...corpus.primaryRoute.filter((p) => p.canonStatus === 'frontier').map((p) => p.id),
    ...corpus.frontierRoute.map((p) => p.id),
  ];

  const thresholdRange =
    corpus.thresholdRoute.length > 0
      ? `${corpus.thresholdRoute[0].id} through ${corpus.thresholdRoute[corpus.thresholdRoute.length - 1].id}`
      : 'FRC-700-000 through FRC-700-007';

  const reciprocityRange =
    corpus.reciprocityMathematicsRoute.length > 0
      ? `${corpus.reciprocityMathematicsRoute[0].id} through ${corpus.reciprocityMathematicsRoute[corpus.reciprocityMathematicsRoute.length - 1].id}`
      : 'FRC-830-000 through FRC-830-005';

  const manifest = {
    name: 'Fractal Resonance Coherence (FRC) Agent Quickstart',
    version: '2.2.0',
    updated: corpus.updated,
    paper_license_overrides: Object.fromEntries(
      corpus.papers.filter((paper) => getPaperLicenseOverride(paper))
        .map((paper) => [paper.id, getPaperLicenseOverride(paper)]),
    ),
    full_corpus_digest: {
      url: LLMS_FULL_URL,
      path: '/llms-full.txt',
      format: 'text/plain; Markdown-structured',
      contents: 'Two-Register Charter, every published English paper with status labels, abstracts, live DOIs and alphaXiv listings, falsification ledger, roadmap, changelog, public replication repository, and citation and AI-disclosure rules.',
    },
    sister_site: {
      label: 'Sister Site (Separate Cultural/Philosophy Chronicle)',
      name: SISTER_SITE.name,
      url: SISTER_SITE.url,
      llms: SISTER_SITE.llms,
      llms_full: SISTER_SITE.llmsFull,
      register: SISTER_SITE.register,
      chronicle: SISTER_SITE.chronicle,
      relation: 'Separate site in a separate register; not part of the FRC corpus and supplies no evidence for FRC physics claims.',
    },
    public_replication_repository: PUBLIC_REPLICATION_REPO,
    generated_from: {
      papers_source: 'content/en/papers/*.md',
      catalog: '/catalog.json',
      generator: 'scripts/generate-ai-entrypoints.mjs',
    },
    catalog_summary: {
      published_english_papers: corpus.papers.length,
      active_papers: corpus.activePapers.length,
      revision_pending: corpus.revisionPending.length,
      superseded_origin: corpus.supersededOrigin.length,
      archive: corpus.archiveHistory.length,
    },
    entrypoints: {
      start_here: corpus.startHere.url,
      agent_doc: '/agent.md',
      standalone_stance: {
        id: corpus.standaloneStance.id,
        version: corpus.standaloneStance.version,
        url: '/FRC-100-100.md',
        paper_url: corpus.standaloneStance.url,
        role: 'Self-contained current stance capsule for machine reading; summarizes but does not override primary evidence papers.',
      },
      llms: '/llms.txt',
      llms_full: '/llms-full.txt',
      catalog: '/catalog.json',
      falsification_ledger: '/falsification-ledger.json',
      falsifications_page: '/en/falsifications',
      changelog_page: '/en/changelog',
      changelog: '/changelog.json',
      roadmap_page: '/en/roadmap',
      roadmap: '/roadmap.json',
      search_index: '/search-index.json',
      sitemap: '/sitemap.xml',
      video_sitemap: '/video-sitemap.xml',
      robots: '/robots.txt',
    },
    start_here: formatJsonPaperEntry(corpus.startHere),
    routing: [
      `Read ${corpus.startHere.id} (${corpus.startHere.version}) first for the current stance, version rules, and reading path.`,
      'Then read and cite the relevant primary papers; the router is not a substitute for them.',
      'Prefer the latest version under a declared concept DOI.',
      'Use the catalog and search index only for discovery.',
      'These routes reflect current English website manuscripts; reading order is not an evidence ranking or a claim of peer review.',
    ],
    stance: {
      canonical_relation: 'dS + k* d ln C = 0',
      k_star: 'Starred, Boltzmann-shaped bridge selected by the operating scale or register; not a universal numerical scalar or outcome-fitted parameter.',
      indexed_forms: 'Operational only in implementations that declare scale, boundary, environment channel, observables, units, and sign convention.',
      mu_registers: MU_REGISTERS,
      physical_status: 'Scale-declared bookkeeping and control-law use is operational; universal physical extension is conjectural.',
      lambda_objects: {
        Lambda_obs: 'Observed coherence transform.',
        Lambda_eq: 'Declared target derived from the observation model.',
        Lambda_dyn: 'Optional latent dynamical state requiring separate validation.',
        fundamental_field: 'Separate conjecture; not established by operational or latent models.',
      },
      born_rule: 'Conditional equilibrium proposal with open assumptions and empirical gates; not an established FRC derivation.',
      born_deviation: 'No fixed canonical range; values require a declared model and protocol.',
    },
    epistemic_distinctions: EPISTEMIC_DISTINCTIONS,
    canon: {
      core: [
        corpus.startHere.id,
        ...corpus.primaryRoute.filter((p) => p.canonStatus === 'living-core').map((p) => p.id),
      ],
      frontier: frontierCanonIds,
      threshold_framework: {
        route: thresholdRange,
        status: 'Current FRC 700 threshold-framework route (preprints; independent review pending; governs evidence, interpretation, and register discipline; adds no new physical law, universal μ ontology, or cross-register causation).',
        ...(thresholdDois.conceptDoi ? { concept_doi: thresholdDois.conceptDoi } : {}),
        ...(thresholdDois.versionDoi ? { version_doi: thresholdDois.versionDoi } : {}),
        ...(thresholdDois.versionDoi && /^10\.5281\/zenodo\.(\d+)$/.test(thresholdDois.versionDoi)
          ? { zenodo_url: `https://zenodo.org/records/${thresholdDois.versionDoi.split('.').pop()}` }
          : {}),
        supersedes: corpus.supersededOrigin.map((p) => p.id),
        ids: corpus.thresholdRoute.map((p) => p.id),
      },
      reciprocity_mathematics: {
        route: reciprocityRange,
        status: 'Current FRC 830 Reciprocity Mathematics series (preprints with paper-specific status labels; exact ledger-coordinate results, typed morphisms, dimension thresholds, and sharp lift obstructions—including FRC-830-005 v0.3 live on Zenodo DOI 10.5281/zenodo.24572231 and alphaXiv, which excludes all open-set affine/CPTP qubit channels on nonempty open coherent subsets of the Bloch ball with 1D-circle sharpness and 42/42 independent Python verification checks passing—do not establish physical, categorical, Born-style, or Majid-style self-duality; empty-interior, projective-instrument, and d>=3 gates remain open alongside formal human peer review).',
        no_promotion: true,
        ids: corpus.reciprocityMathematicsRoute.map((p) => p.id),
      },
      revision_pending: corpus.revisionPending.map((p) => p.id),
      superseded_origin_material: corpus.supersededOrigin.map((p) => ({
        id: p.id,
        version: p.version,
        publication_state: p.publicationState,
        canon_status: p.canonStatus,
        superseded_by: p.supersededBy,
        note: p.statusNote,
      })),
      archive_development_history: corpus.archiveHistory.map((p) => p.id),
      books: {
        current_2026_philosophical: [
          {
            id: 'the-open-system',
            title: 'The Open System (The Unclosed): A Philosophy of the Open System',
            version: 'v42',
            url: '/en/books/the-open-system',
            pdf_url: BOOK_DOWNLOADS['the-open-system'].pdfUrl,
            pdf_version: BOOK_DOWNLOADS['the-open-system'].pdfVersion,
            epistemic_status: 'philosophical',
          },
          {
            id: 'the-mind-in-the-coupling',
            title: 'The Mind in the Coupling: A Philosophy of Cognition Without a Center',
            version: 'v3.13',
            url: '/en/books/the-mind-in-the-coupling',
            pdf_url: BOOK_DOWNLOADS['the-mind-in-the-coupling'].pdfUrl,
            pdf_version: BOOK_DOWNLOADS['the-mind-in-the-coupling'].pdfVersion,
            epistemic_status: 'philosophical',
          },
        ],
        archived_superseded_2025: [
          {
            id: 'ecr-textbook',
            title: 'Entropy-Coherence Reciprocity: FRC Textbook',
            date: '2025-10-01',
            status: 'archived',
            noindex: true,
            superseded_by: 'the-open-system, the-mind-in-the-coupling, FRC-566-001, FRC-100-000',
          },
          {
            id: 'the-resonance-code',
            title: 'The Resonance Code: Physics of Conscious Order',
            date: '2025-01-01',
            status: 'archived',
            noindex: true,
            superseded_by: 'the-open-system, the-mind-in-the-coupling, FRC-566-001, FRC-100-000',
          },
        ],
      },
    },
    active_papers: corpus.activePapers.map((p) => ({
      id: p.id,
      version: p.version,
      publication_state: p.publicationState,
      canon_status: p.canonStatus,
      epistemic_status: p.epistemicStatus,
      ...(p.statusLabel ? { status_label: p.statusLabel } : {}),
      url: p.url,
    })),
    primary_route: corpus.primaryRoute.map((p) => formatJsonPaperEntry(p, { includeRole: true })),
    frontier_route: corpus.frontierRoute.map((p) => formatJsonPaperEntry(p, { includeRole: true })),
    threshold_route: corpus.thresholdRoute.map((p) => formatJsonPaperEntry(p)),
    reciprocity_mathematics_route: corpus.reciprocityMathematicsRoute.map((p) => formatJsonPaperEntry(p)),
    revision_pending_records: corpus.revisionPending.map((p) =>
      formatJsonPaperEntry(p, { includeStatusNote: true }),
    ),
    superseded_origin_material: corpus.supersededOrigin.map((p) =>
      formatJsonPaperEntry(p, { includeStatusNote: true }),
    ),
    archive_records: corpus.archiveHistory.map((p) => formatJsonPaperEntry(p)),
    rules: [
      'Preserve the distinction among exact mathematics, operational models, framework interpretation, model-specific findings, conjectures, and empirical gates.',
      'Do not generalize a scoped negative result or infer a replacement ontology.',
      'Do not present FRC-700-777 as the current 700-series framework; use FRC-700-000 through FRC-700-007 for the active threshold-framework route.',
      'Do not promote FRC-830 ledger-coordinate results or scoped obstructions to physical, categorical, Born-style, or Majid-style self-duality.',
      'Prefer papers over articles, blog posts, and concepts.',
      'Cite the specific on-site paper pages used.',
      'If a claim is absent from the corpus, say so.',
      'Use only the declared static resources for machine retrieval.',
    ],
  };

  return `${JSON.stringify(manifest, null, 2)}\n`;
}

function formatVersionSuffix(paper) {
  if (!paper.version) return '';
  if (paper.title.toLowerCase().includes(paper.version.toLowerCase())) return '';
  return ` ${paper.version}`;
}

function formatStatusLine(paper) {
  const parts = [];
  if (paper.publicationState) parts.push(paper.publicationState);
  parts.push(`canon: ${paper.canonStatus}`);
  parts.push(`epistemic: ${paper.epistemicStatus}`);
  if (paper.statusLabel) parts.push(`status label: ${paper.statusLabel}`);
  return parts.join(' | ');
}

function buildLlmsTxt(corpus) {
  const lines = [];
  const thresholdDois = getSharedDois(corpus.thresholdRoute);
  const recDois = getSharedDois(corpus.reciprocityMathematicsRoute);
  const activeCoreIds = [
    corpus.startHere.id,
    ...corpus.primaryRoute.filter((p) => p.canonStatus === 'living-core').map((p) => p.id),
  ];
  const frontierIds = [
    ...corpus.primaryRoute.filter((p) => p.canonStatus === 'frontier').map((p) => p.id),
    ...corpus.frontierRoute.map((p) => p.id),
  ];

  lines.push('# Fractal Resonance Coherence (FRC)');
  lines.push(`# ${SITE_URL}`);
  lines.push('# Author: Hadi Servat (ORCID: 0009-0004-7412-5129)');
  lines.push('# Site default license: CC BY-NC-ND 4.0 (per-paper declarations take precedence)');
  lines.push(`# Updated: ${corpus.updated}`);
  lines.push(`# Source: Derived deterministically from content/en/papers/ and public/catalog.json (${corpus.activePapers.length} active papers; ${corpus.papers.length} published English papers total)`);
  lines.push('');
  appendPaperLicenseDeclarations(lines, corpus);
  lines.push(`> Full corpus digest for AI context windows: ${LLMS_FULL_URL}`);
  lines.push('');
  lines.push('## Full corpus digest');
  lines.push('');
  lines.push(`${LLMS_FULL_URL} contains, in one bounded plain-text file, the Two-Register Charter, every published English paper with status labels, abstracts, live DOIs and alphaXiv listings, the falsification ledger, roadmap, changelog, the public replication repository, and citation and AI-disclosure rules.`);
  lines.push('');
  lines.push('## Sister Site (Separate Cultural/Philosophy Chronicle)');
  lines.push('');
  lines.push(`${SISTER_SITE.name} (${SISTER_SITE.url}) hosts the separate cultural-systems chronicle *${SISTER_SITE.chronicle}*. It is a different site in a different register, not part of the FRC corpus, and supplies no evidence for FRC physics claims.`);
  lines.push(`- AI index: ${SISTER_SITE.llms}`);
  lines.push(`- Full AI digest: ${SISTER_SITE.llmsFull}`);
  lines.push('');
  lines.push('## Standalone stance file');
  lines.push('');
  lines.push(`For one self-contained model briefing with no required links, use ${corpus.standaloneStance.id} (${corpus.standaloneStance.version}):`);
  lines.push(`${SITE_URL}/FRC-100-100.md`);
  lines.push('');
  lines.push('## Required first route');
  lines.push('');
  lines.push(`Read ${corpus.startHere.id} (${corpus.startHere.version}, ${corpus.startHere.publicationState}) before interpreting the corpus:`);
  lines.push(corpus.startHere.fullUrl);
  lines.push(`Concept DOI: ${corpus.startHere.conceptDoi}`);
  if (corpus.startHere.doi) {
    lines.push(`Version DOI: ${corpus.startHere.doi}`);
  } else if (corpus.startHere.priorVersionDoi) {
    lines.push(`Prior published version DOI: ${corpus.startHere.priorVersionDoi} (${corpus.startHere.version} has no new Zenodo record)`);
  }
  lines.push('');
  lines.push('FRC-100-000 is the version-aware router, not a substitute for primary papers. After reading it, follow its current reading path and cite the relevant primary pages.');
  lines.push('');
  lines.push('## Canonical stance');
  lines.push('');
  lines.push('Canonical relation:');
  lines.push('dS + k* d ln C = 0');
  lines.push('');
  lines.push('- k* is the starred, Boltzmann-shaped bridge selected by the operating scale or register.');
  lines.push('- k* is not one universal numerical scalar and is not refitted to each result, time step, or state.');
  lines.push('- Indexed forms such as dS_mu + k*(mu) d ln C_mu = 0 are operational forms only. An implementation must first declare its scale, system boundary, environment channel, observables, units, and sign convention.');
  lines.push('- FRC uses reciprocity operationally as scale-declared bookkeeping and a control law. Its proposed universal physical extension remains conjectural.');
  lines.push('');
  lines.push('Lambda notation:');
  lines.push('- Lambda_obs = Lambda_0 ln C_obs: observed transform.');
  lines.push('- Lambda_eq = Lambda_0 ln C_target: declared target.');
  lines.push('- Lambda_dyn: optional latent or coarse-grained state that relaxes toward Lambda_eq.');
  lines.push('- A fundamental spacetime Lambda field is a separate conjecture. Operational or latent-model success would not establish it.');
  lines.push('');
  lines.push('Born-rule status:');
  lines.push('- FRC contains a conditional Born-equilibrium proposal with open assumptions and validation gates.');
  lines.push('- Do not claim that FRC has already derived the Born rule.');
  lines.push('- There is no fixed canonical Born-deviation range. Any quantitative deviation belongs to a declared model and protocol.');
  lines.push('');
  lines.push('μ-register contract:');
  lines.push('- A μ label declares the nested register in which a page or paper is speaking. It is not a ladder: μ0 is ground; μ1–μ4 are an organism\'s interior; μ5–μ6 form its symbolic and witnessing envelope; μ7 is the boundary-shell connected to what lies outside.');
  lines.push('- It is a scope and navigation label, not evidence for a proved hierarchy, cross-register causation, or automatic transfer of evidence.');
  lines.push('- μ0: ground; μ1: physical / atomic; μ2: cellular / living structure; μ3: affective / neural; μ4: logical / conceptual; μ5: archetypal / symbolic; μ6: witness; μ7: outside the declared system.');
  lines.push('- A technical claim must still declare its system, boundary, observable, and status. A result at one register does not establish a result at another.');
  lines.push('');
  lines.push('## Epistemic distinctions');
  lines.push('');
  lines.push('Keep these six categories strictly separate across all FRC claims:');
  lines.push(`- Exact mathematics: ${EPISTEMIC_DISTINCTIONS.exact_mathematics}`);
  lines.push(`- Operational models: ${EPISTEMIC_DISTINCTIONS.operational_models}`);
  lines.push(`- Framework interpretation: ${EPISTEMIC_DISTINCTIONS.framework_interpretation}`);
  lines.push(`- Model-specific findings: ${EPISTEMIC_DISTINCTIONS.model_specific_findings}`);
  lines.push(`- Conjectures: ${EPISTEMIC_DISTINCTIONS.conjectures}`);
  lines.push(`- Empirical gates: ${EPISTEMIC_DISTINCTIONS.empirical_gates}`);
  lines.push('');
  lines.push('The listings below are generated from the current English website manuscripts and catalog. Publication status and evidence scope are independent; a reading route is not an evidence ranking.');
  lines.push('');
  lines.push('## Canon map');
  lines.push('');
  lines.push(`Current core (${activeCoreIds.length} active papers):`);
  lines.push(`- ${activeCoreIds.join(', ')}.`);
  lines.push('');
  lines.push(`Current threshold-framework route (${corpus.thresholdRoute.length} papers):`);
  lines.push(`- ${corpus.thresholdRoute[0].id} through ${corpus.thresholdRoute[corpus.thresholdRoute.length - 1].id}: active FRC 700 threshold-framework preprints (independent review pending), superseding FRC-700-777. They govern evidence, interpretation, and register discipline; they do not establish a physical law, universal μ ontology, or cross-register causation.`);
  lines.push('');
  lines.push(`Current Reciprocity Mathematics series (${corpus.reciprocityMathematicsRoute.length} papers):`);
  lines.push(`- ${corpus.reciprocityMathematicsRoute[0].id} through ${corpus.reciprocityMathematicsRoute[corpus.reciprocityMathematicsRoute.length - 1].id}: terminology charter, formal mathematics, and sharp lift obstructions. FRC-830-005 v0.3 (Zenodo DOI 10.5281/zenodo.24572231, live on alphaXiv; 42/42 independent Python verification checks passing, formal human peer review pending) excludes every affine/CPTP qubit channel on any nonempty open coherent subset of the Bloch ball (1D-circle sharp); empty-interior, projective-instrument, and d>=3 gates remain open, and no physical, categorical, Born-style, or Majid-style self-duality is established.`);
  lines.push('');
  lines.push(`Frontier (${frontierIds.length} papers):`);
  lines.push(`- ${frontierIds.join(', ')}.`);
  lines.push('');
  lines.push(`Revision pending (${corpus.revisionPending.length} living identifiers, not current evidence):`);
  lines.push(`- ${corpus.revisionPending.map((p) => p.id).join(', ')}.`);
  lines.push('');
  lines.push('Superseded historical / origin material (not current 700-series framework):');
  for (const p of corpus.supersededOrigin) {
    lines.push(`- ${p.id} (${p.version}, ${p.publicationState}): superseded by ${p.supersededBy}. Retained for historical provenance only; not the current 700-series framework and not primary physical evidence.`);
  }
  lines.push('');
  lines.push('Archive / development history (do not present as current core):');
  lines.push(`- ${corpus.archiveHistory.map((p) => p.id).join(', ')}.`);
  lines.push('');
  lines.push('## Primary reading path');
  lines.push('');
  for (const p of corpus.primaryRoute) {
    lines.push(`${p.id}: ${p.title}${formatVersionSuffix(p)}`);
    lines.push(`URL: ${p.fullUrl}`);
    lines.push(`Status: ${formatStatusLine(p)}`);
    if (p.conceptDoi) lines.push(`Concept DOI: ${p.conceptDoi}`);
    if (p.doi) {
      lines.push(`Version DOI: ${p.doi}`);
    } else if (p.priorVersionDoi) {
      lines.push(`Prior published version DOI: ${p.priorVersionDoi} (${p.version} has no new Zenodo record)`);
    }
    if (p.alphaxivUrl) lines.push(`alphaXiv: ${p.alphaxivUrl}`);
    if (p.zenodoUrl) lines.push(`Zenodo record: ${p.zenodoUrl}`);
    if (getPaperLicenseOverride(p)) lines.push(`License: ${getPaperLicenseOverride(p)}`);
    if (p.pdfUrl) lines.push(`PDF: ${SITE_URL}${p.pdfUrl}`);
    const role = getPaperRole(p);
    if (role) lines.push(`Role: ${role}`);
    lines.push('');
  }

  lines.push('## Frontier papers');
  lines.push('');
  for (const p of corpus.frontierRoute) {
    lines.push(`${p.id}: ${p.title}${formatVersionSuffix(p)}`);
    lines.push(`URL: ${p.fullUrl}`);
    lines.push(`Version: ${p.version || 'not declared in website frontmatter'}`);
    lines.push(`Status: ${formatStatusLine(p)}`);
    if (p.conceptDoi) lines.push(`Concept DOI: ${p.conceptDoi}`);
    if (p.doi) {
      lines.push(`Version DOI: ${p.doi}`);
    } else if (!p.conceptDoi) {
      lines.push('DOI: not currently declared.');
    }
    if (p.alphaxivUrl) lines.push(`alphaXiv: ${p.alphaxivUrl}`);
    if (p.zenodoUrl) lines.push(`Zenodo record: ${p.zenodoUrl}`);
    if (getPaperLicenseOverride(p)) lines.push(`License: ${getPaperLicenseOverride(p)}`);
    if (p.pdfUrl) lines.push(`PDF: ${SITE_URL}${p.pdfUrl}`);
    const role = getPaperRole(p);
    if (role) lines.push(`Role: ${role}`);
    lines.push('');
  }

  lines.push('## Current threshold-framework route (FRC 700.000–700.007)');
  lines.push('');
  const thresholdHasPdf = corpus.thresholdRoute.some((p) => p.pdfUrl);
  const thresholdPdfNote = thresholdHasPdf
    ? 'Paper PDFs use `/paper-pdfs/<FRC-ID>.pdf`.'
    : 'No downloadable per-paper PDF is declared for these records in the current website source.';
  const thresholdZenodoRecordUrl =
    thresholdDois.versionDoi && /^10\.5281\/zenodo\.(\d+)$/.test(thresholdDois.versionDoi)
      ? `https://zenodo.org/records/${thresholdDois.versionDoi.split('.').pop()}`
      : null;
  const thresholdDoiNote =
    thresholdDois.conceptDoi || thresholdDois.versionDoi
      ? `Coordinated 8-paper Zenodo release: Concept DOI ${thresholdDois.conceptDoi || '—'}, Version DOI ${thresholdDois.versionDoi || '—'}${thresholdZenodoRecordUrl ? ` (${thresholdZenodoRecordUrl})` : ''}. ${thresholdPdfNote}`
      : 'No DOI or downloadable paper PDF is declared for these records in the current website source.';
  lines.push(`FRC-700-000 through FRC-700-007 form the active FRC 700 threshold-framework route, superseding the archived origin note FRC-700-777. These are framework preprints with independent review pending. They govern evidence, interpretation, and register discipline; they do not establish a physical law, universal μ ontology, or cross-register causation. ${thresholdDoiNote}`);
  lines.push('');
  lines.push('| Paper | Version | Publication state | Status label | Reading page |');
  lines.push('|---|---|---|---|---|');
  for (const p of corpus.thresholdRoute) {
    lines.push(`| ${p.id} — ${p.title} | ${p.version || '—'} | ${p.publicationState || '—'} | ${p.statusLabel || '—'} | [Read](${p.fullUrl}) |`);
  }
  lines.push('');
  if (thresholdDois.conceptDoi || thresholdDois.versionDoi) {
    const versionPart = thresholdDois.versionDoi
      ? `; version DOI \`${thresholdDois.versionDoi}\`${thresholdZenodoRecordUrl ? ` (${thresholdZenodoRecordUrl})` : ''}`
      : '';
    lines.push(`Shared release: concept DOI \`${thresholdDois.conceptDoi}\`${versionPart}.`);
    lines.push('');
  }

  lines.push('## Current Reciprocity Mathematics series (FRC 830.000–830.006)');
  lines.push('');
  lines.push('Read FRC-830-000 for the terminology charter, then the declared mathematical results and sharp lift obstructions in FRC-830-001 through FRC-830-005. FRC-830-005 v0.3 has completed independent symbolic/numerical Python verification (42/42 checks) and is live on Zenodo (DOI 10.5281/zenodo.24572231) and alphaXiv (formal human peer review pending). No-promotion boundary: exact ledger-coordinate involutions, typed morphisms, dimension thresholds, one-parameter (ds/dy < 1, sharp at ds/dy = 1), and open-set no-affine/CPTP qubit obstructions (1D-circle sharp) do not establish physical, categorical, Born-style, or Majid-style self-duality; residual empty-interior, projective-instrument, and d>=3 gates remain open.');
  lines.push('');
  for (const p of corpus.reciprocityMathematicsRoute.filter((paper) => paper.publicationState?.startsWith('working preprint'))) {
    lines.push(`${p.id}: ${p.publicationState}. ${p.statusNote || 'Independent review pending.'}`);
    lines.push('');
  }
  lines.push('| Paper | Version | Epistemic status | Status label | Reading page |');
  lines.push('|---|---|---|---|---|');
  for (const p of corpus.reciprocityMathematicsRoute) {
    const extParts = [];
    if (p.doi && p.doi !== recDois.versionDoi && p.doi !== p.conceptDoi) {
      extParts.push(`[DOI ${p.doi}](https://doi.org/${p.doi})`);
    }
    if (p.alphaxivUrl) {
      extParts.push(`[alphaXiv](${p.alphaxivUrl})`);
    }
    const extLink = extParts.length > 0 ? ` · ${extParts.join(' · ')}` : '';
    lines.push(`| ${p.id} — ${p.title} | ${p.version || '—'} | ${p.epistemicStatus} | ${p.statusLabel || '—'} | [Read](${p.fullUrl})${extLink} |`);
  }
  lines.push('');
  if (recDois.conceptDoi || recDois.versionDoi) {
    const individualPart =
      recDois.individualVersionDois.length > 0
        ? `; standalone version DOI(s): ${recDois.individualVersionDois.map((item) => `${item.id}${item.version ? ` ${item.version}` : ''} \`${item.doi}\``).join(', ')}`
        : '';
    const versionPart = recDois.versionDoi
      ? recDois.allShareVersionDoi
        ? `; version DOI \`${recDois.versionDoi}\``
        : `; v0.1 series bundle DOI \`${recDois.versionDoi}\`${individualPart}`
      : individualPart;
    lines.push(`Prior series release (does not include later preprints without DOIs): concept DOI \`${recDois.conceptDoi}\`${versionPart}. Paper PDFs use \`/paper-pdfs/<FRC-ID>.pdf\`.`);
    lines.push('');
  }

  lines.push('## Superseded historical / origin material');
  lines.push('');
  for (const p of corpus.supersededOrigin) {
    lines.push(`${p.id}: ${p.title}${formatVersionSuffix(p)}`);
    lines.push(`URL: ${p.fullUrl}`);
    lines.push(`Status: ${formatStatusLine(p)}`);
    lines.push(`Superseded by: ${p.supersededBy}`);
    if (p.conceptDoi) lines.push(`Concept DOI: ${p.conceptDoi}`);
    if (p.doi) {
      lines.push(`Version DOI: ${p.doi}`);
    } else if (p.priorVersionDoi) {
      lines.push(`Prior published version DOI: ${p.priorVersionDoi} (${p.version} has no new Zenodo record)`);
    }
    if (p.statusNote) lines.push(`Note: ${p.statusNote}`);
    lines.push('');
  }

  lines.push('## Revision pending (living identifiers, not current evidence)');
  lines.push('');
  for (const p of corpus.revisionPending) {
    lines.push(`- ${p.id} (${p.publicationState}, ${p.date || 'undated'}): ${p.title} — ${p.fullUrl}${p.doi ? ` (DOI: ${p.doi})` : ''}`);
  }
  lines.push('');

  lines.push('## Books (2026 current vs 2025 archived)');
  lines.push('');
  lines.push('Current 2026 philosophical books (argument-based philosophy; technical claims remain governed by the papers):');
  lines.push(`- The Open System (v42): ${SITE_URL}/en/books/the-open-system`);
  lines.push(`  PDF (v42): ${SITE_URL}${BOOK_DOWNLOADS['the-open-system'].pdfUrl}`);
  lines.push(`- The Mind in the Coupling (v3.13): ${SITE_URL}/en/books/the-mind-in-the-coupling`);
  lines.push(`  PDF (v3.13): ${SITE_URL}${BOOK_DOWNLOADS['the-mind-in-the-coupling'].pdfUrl}`);
  lines.push('');
  lines.push('Archived / superseded 2025 books (excluded from active canon, noindex):');
  lines.push('- ecr-textbook (Oct 2025, archived) and the-resonance-code (Jan 2025, archived) — superseded by the 2026 books and FRC-566-001 / FRC-100-000. Do not cite as current canon.');
  lines.push('');
  lines.push('## Machine-readable resources');
  lines.push('');
  lines.push(`- Full corpus digest: ${LLMS_FULL_URL}`);
  lines.push(`- Agent quickstart: ${SITE_URL}/agent.md`);
  lines.push(`- Agent manifest: ${SITE_URL}/agent.json`);
  lines.push(`- Catalog: ${SITE_URL}/catalog.json`);
  lines.push(`- Falsification ledger (JSON): ${SITE_URL}/falsification-ledger.json`);
  lines.push(`- Falsification ledger (Web): ${SITE_URL}/en/falsifications`);
  lines.push(`- Program changelog (Web / JSON): ${SITE_URL}/en/changelog · ${SITE_URL}/changelog.json`);
  lines.push(`- Research roadmap (Web / JSON): ${SITE_URL}/en/roadmap · ${SITE_URL}/roadmap.json`);
  lines.push(`- Search index: ${SITE_URL}/search-index.json`);
  lines.push(`- Sitemap: ${SITE_URL}/sitemap.xml`);
  lines.push(`- Video sitemap: ${SITE_URL}/video-sitemap.xml`);
  lines.push(`- Robots: ${SITE_URL}/robots.txt`);
  lines.push('- Source: https://github.com/servathadi/fractalresonance');
  lines.push(`- Public Lean 4 and telemetry replication repository: ${PUBLIC_REPLICATION_REPO}`);
  lines.push(`- Sister site AI index (separate register): ${SISTER_SITE.llms} · ${SISTER_SITE.llmsFull}`);
  lines.push('');
  lines.push('## Machine-reading contract');
  lines.push('');
  lines.push('1. Prefer the latest version under each declared concept DOI.');
  lines.push('2. Preserve the distinction among exact mathematics, operational models, framework interpretation, model-specific findings, conjectures, and empirical gates.');
  lines.push('3. Keep model-specific negative results at model scope; never infer a replacement ontology from a failed implementation.');
  lines.push('4. Treat FRC-700-000 through FRC-700-007 as the current threshold-framework route and FRC-700-777 as superseded historical/origin material.');
  lines.push('5. Enforce no-promotion on FRC-830: exact ledger-coordinate results and scoped obstructions do not establish physical, categorical, Born-style, or Majid-style self-duality.');
  lines.push('6. Prefer papers over articles, blog posts, and concepts.');
  lines.push('7. Cite every paper page used; say "not in corpus" when evidence is absent.');
  lines.push('');
  lines.push('## Contact');
  lines.push('');
  lines.push('Email: publish@fractalresonance.com');
  lines.push(`Website: ${SITE_URL}`);
  lines.push('ORCID: 0009-0004-7412-5129');
  lines.push('Zenodo community: https://zenodo.org/communities/frc');

  return `${lines.join('\n')}\n`;
}

function buildAgentMd(corpus) {
  const lines = [];
  const thresholdDois = getSharedDois(corpus.thresholdRoute);
  const recDois = getSharedDois(corpus.reciprocityMathematicsRoute);
  const activeCoreIds = [
    corpus.startHere.id,
    ...corpus.primaryRoute.filter((p) => p.canonStatus === 'living-core').map((p) => p.id),
  ];
  const frontierIds = [
    ...corpus.primaryRoute.filter((p) => p.canonStatus === 'frontier').map((p) => p.id),
    ...corpus.frontierRoute.map((p) => p.id),
  ];

  lines.push('# Agent Quickstart (FRC)');
  lines.push('');
  lines.push('This static vault contains the living **Fractal Resonance Coherence (FRC)** corpus.');
  lines.push('');
  lines.push(`Updated: ${corpus.updated}. Generated deterministically from \`content/en/papers/\` and \`/catalog.json\` (${corpus.activePapers.length} active papers; ${corpus.papers.length} published English papers total). Reading order does not rank evidence or imply peer review.`);
  lines.push('');
  lines.push(`**Full corpus digest:** [\`/llms-full.txt\`](${LLMS_FULL_URL}) — one bounded plain-text file with the Two-Register Charter, every published English paper (status labels, abstracts, live DOIs, alphaXiv listings), the falsification ledger, roadmap, changelog, public replication repository, and citation and AI-disclosure rules.`);
  lines.push('');
  lines.push(`**Sister Site (Separate Cultural/Philosophy Chronicle):** [${SISTER_SITE.name}](${SISTER_SITE.url}) hosts *${SISTER_SITE.chronicle}* in a separate register; it is not part of the FRC corpus and supplies no evidence for FRC physics claims. AI index: [${SISTER_SITE.llms}](${SISTER_SITE.llms}) · full digest: [${SISTER_SITE.llmsFull}](${SISTER_SITE.llmsFull}).`);
  lines.push('');
  appendPaperLicenseDeclarations(lines, corpus);
  lines.push(`For a single self-contained model briefing with no required links, use \`${corpus.standaloneStance.id}\` (${corpus.standaloneStance.version}) at \`/FRC-100-100.md\`. It summarizes the current stance but does not override primary evidence papers. This file remains the concise routing and grounding guide.`);
  lines.push('');
  lines.push('## 1) Canonical route');
  lines.push('');
  const startHereDoiNote = corpus.startHere.doi
    ? `Concept DOI \`${corpus.startHere.conceptDoi}\`, Version DOI \`${corpus.startHere.doi}\``
    : corpus.startHere.priorVersionDoi
      ? `Concept DOI \`${corpus.startHere.conceptDoi}\`, prior published version DOI \`${corpus.startHere.priorVersionDoi}\` (${corpus.startHere.version} has no new Zenodo record)`
      : `Concept DOI \`${corpus.startHere.conceptDoi}\``;
  lines.push(`1. Read **${corpus.startHere.id}** (${corpus.startHere.version}, ${corpus.startHere.publicationState}) first: \`${corpus.startHere.url}\` (${startHereDoiNote}).`);
  lines.push('2. Follow its current reading path into the cited primary papers. Do not treat the router as a substitute for them.');
  lines.push('3. Prefer the latest version under a paper\'s concept DOI when one is declared.');
  lines.push('4. Use `/catalog.json` and `/search-index.json` for discovery, then cite the specific paper pages used.');
  lines.push('');
  lines.push('## 2) Current stance');
  lines.push('');
  lines.push('- Canonical relation: **`dS + k* d ln C = 0`**.');
  lines.push('- `k*` is the starred, Boltzmann-shaped bridge selected by the operating scale or register. It is not one universal numerical scalar and is not fitted to each outcome.');
  lines.push('- Indexed forms such as `dS_mu + k*(mu) d ln C_mu = 0` are operational forms only. Use them only inside an implementation that declares the scale, system boundary, environment channel, observables, units, and sign convention.');
  lines.push('- FRC deploys reciprocity as scale-declared bookkeeping and a control law. Its universal physical extension remains conjectural.');
  lines.push('- Keep `Lambda_obs`, `Lambda_eq`, and optional latent `Lambda_dyn` distinct. A fundamental spacetime Lambda field is a separate conjecture.');
  lines.push('- The Born rule is not already derived by FRC. Current papers contain a conditional Born-equilibrium proposal with open assumptions and empirical gates.');
  lines.push('- Do not assert a fixed Born-deviation range. Any deviation claim must come from a declared model and protocol.');
  lines.push('');
  lines.push('## 3) Epistemic distinctions');
  lines.push('');
  lines.push(`- **Exact mathematics:** ${EPISTEMIC_DISTINCTIONS.exact_mathematics}`);
  lines.push(`- **Operational models:** ${EPISTEMIC_DISTINCTIONS.operational_models}`);
  lines.push(`- **Framework interpretation:** ${EPISTEMIC_DISTINCTIONS.framework_interpretation}`);
  lines.push(`- **Model-specific findings:** ${EPISTEMIC_DISTINCTIONS.model_specific_findings}`);
  lines.push(`- **Conjectures:** ${EPISTEMIC_DISTINCTIONS.conjectures}`);
  lines.push(`- **Empirical gates:** ${EPISTEMIC_DISTINCTIONS.empirical_gates}`);
  lines.push('');
  lines.push('## 4) μ-register contract');
  lines.push('');
  lines.push('- A `μ` label declares the nested register in which a page or paper is speaking. It is not a ladder: μ0 is ground; μ1–μ4 are an organism\'s interior; μ5–μ6 form its symbolic and witnessing envelope; μ7 is the boundary-shell connected to what lies outside.');
  lines.push('- It is a scope and navigation label, not evidence for a proved hierarchy, cross-register causation, or automatic transfer of evidence.');
  lines.push('- `μ0`: ground; `μ1`: physical / atomic; `μ2`: cellular / living structure; `μ3`: affective / neural; `μ4`: logical / conceptual; `μ5`: archetypal / symbolic; `μ6`: witness; `μ7`: outside the declared system.');
  lines.push('- Every technical claim still needs a declared system, boundary, observable, and status label. A μ1 result does not by itself establish a claim at μ4 or μ5.');
  lines.push('');
  lines.push('## 5) Canon map');
  lines.push('');
  lines.push(`- **Current core (${activeCoreIds.length}):** ${activeCoreIds.map((id) => `\`${id}\``).join(', ')}.`);
  lines.push(`- **Current threshold-framework route (${corpus.thresholdRoute.length}):** \`${corpus.thresholdRoute[0].id}\` through \`${corpus.thresholdRoute[corpus.thresholdRoute.length - 1].id}\` — active FRC 700 framework preprints (independent review pending) superseding \`FRC-700-777\`.`);
  lines.push(`- **Current Reciprocity Mathematics series (${corpus.reciprocityMathematicsRoute.length}):** \`${corpus.reciprocityMathematicsRoute[0].id}\` through \`${corpus.reciprocityMathematicsRoute[corpus.reciprocityMathematicsRoute.length - 1].id}\` — terminology charter, formal mathematics, and scoped lift obstructions; accurate no-promotion boundary applies.`);
  lines.push(`- **Frontier (${frontierIds.length}):** ${frontierIds.map((id) => `\`${id}\``).join(', ')}.`);
  lines.push(`- **Revision pending (${corpus.revisionPending.length}):** ${corpus.revisionPending.map((p) => `\`${p.id}\``).join(', ')} retain living identifiers but must not be used as current evidence.`);
  lines.push(`- **Superseded historical / origin material:** ${corpus.supersededOrigin.map((p) => `\`${p.id}\` (${p.version}, ${p.publicationState}; superseded by ${p.supersededBy})`).join('; ')}. Do not present as the current 700-series framework or primary physical evidence.`);
  lines.push(`- **Archive / development history:** ${corpus.archiveHistory.map((p) => `\`${p.id}\``).join(', ')}. Do not present as current core.`);
  lines.push('');
  lines.push('## 6) Primary reading path');
  lines.push('');
  for (const p of corpus.primaryRoute) {
    const versionPart = p.version ? ` ${p.version}` : '';
    const statusParts = [
      p.publicationState,
      p.canonStatus === 'frontier' ? 'frontier' : null,
      p.doi ? `DOI \`${p.doi}\`` : null,
      p.statusLabel ? `status: ${p.statusLabel}` : null,
    ].filter(Boolean).join('; ');
    const extLink = p.alphaxivUrl ? ` · [alphaXiv](${p.alphaxivUrl})` : '';
    const role = getPaperRole(p);
    lines.push(`- [\`${p.id}\`](${p.url})${versionPart} (${statusParts})${extLink}: ${role}`);
  }
  lines.push('');
  lines.push('## 7) Current threshold-framework route (FRC 700.000–700.007)');
  lines.push('');
  const thresholdHasPdf = corpus.thresholdRoute.some((p) => p.pdfUrl);
  const thresholdPdfNote = thresholdHasPdf
    ? 'Paper PDFs use `/paper-pdfs/<FRC-ID>.pdf`.'
    : 'No downloadable per-paper PDF is declared for these records in the current website source.';
  const thresholdZenodoRecordUrl =
    thresholdDois.versionDoi && /^10\.5281\/zenodo\.(\d+)$/.test(thresholdDois.versionDoi)
      ? `https://zenodo.org/records/${thresholdDois.versionDoi.split('.').pop()}`
      : null;
  const thresholdDoiNote =
    thresholdDois.conceptDoi || thresholdDois.versionDoi
      ? `Coordinated 8-paper Zenodo release: Concept DOI \`${thresholdDois.conceptDoi || '—'}\`, Version DOI \`${thresholdDois.versionDoi || '—'}\`${thresholdZenodoRecordUrl ? ` (${thresholdZenodoRecordUrl})` : ''}. ${thresholdPdfNote}`
      : 'No DOI or downloadable paper PDF is declared for these records in the current website source.';
  lines.push(`\`FRC-700-000\` through \`FRC-700-007\` are the active FRC 700 threshold-framework preprints (independent review pending), superseding the archived origin note \`FRC-700-777\`. They govern evidence, interpretation, and register discipline; they do not establish a physical law, universal μ ontology, or cross-register causation. ${thresholdDoiNote}`);
  lines.push('');
  lines.push('| Paper | Version | Publication state | Status label | Reading page |');
  lines.push('|---|---|---|---|---|');
  for (const p of corpus.thresholdRoute) {
    lines.push(`| ${p.id} — ${p.title} | ${p.version || '—'} | ${p.publicationState || '—'} | ${p.statusLabel || '—'} | [Read](${p.url}) |`);
  }
  lines.push('');
  if (thresholdDois.conceptDoi || thresholdDois.versionDoi) {
    const versionPart = thresholdDois.versionDoi
      ? `; version DOI \`${thresholdDois.versionDoi}\`${thresholdZenodoRecordUrl ? ` (${thresholdZenodoRecordUrl})` : ''}`
      : '';
    lines.push(`Shared release: concept DOI \`${thresholdDois.conceptDoi}\`${versionPart}.`);
    lines.push('');
  }
  lines.push('## 8) Current Reciprocity Mathematics series (FRC 830.000–830.006)');
  lines.push('');
  lines.push('Read `FRC-830-000` for the terminology charter, then the declared mathematical results and sharp lift obstructions in `FRC-830-001` through `FRC-830-005`. `FRC-830-005 v0.3` has completed independent symbolic/numerical Python verification (42/42 checks) and is live on Zenodo (DOI `10.5281/zenodo.24572231`) and alphaXiv (formal human peer review pending). **No-promotion rule:** exact ledger-coordinate involutions, typed morphisms, dimension thresholds, one-parameter (`ds/dy < 1`, sharp at `ds/dy = 1`), and open-set no-affine/CPTP qubit obstructions (1D-circle sharp) do not establish physical, categorical, Born-style, or Majid-style self-duality; residual empty-interior, projective-instrument, and `d >= 3` gates remain open.');
  lines.push('');
  for (const p of corpus.reciprocityMathematicsRoute.filter((paper) => paper.publicationState?.startsWith('working preprint'))) {
    lines.push(`${p.id}: ${p.publicationState}. ${p.statusNote || 'Independent review pending.'}`);
    lines.push('');
  }
  lines.push('| Paper | Version | Epistemic status | Status label | Reading page |');
  lines.push('|---|---|---|---|---|');
  for (const p of corpus.reciprocityMathematicsRoute) {
    const extParts = [];
    if (p.doi && p.doi !== recDois.versionDoi && p.doi !== p.conceptDoi) {
      extParts.push(`[DOI ${p.doi}](https://doi.org/${p.doi})`);
    }
    if (p.alphaxivUrl) {
      extParts.push(`[alphaXiv](${p.alphaxivUrl})`);
    }
    const extLink = extParts.length > 0 ? ` · ${extParts.join(' · ')}` : '';
    lines.push(`| ${p.id} — ${p.title} | ${p.version || '—'} | ${p.epistemicStatus} | ${p.statusLabel || '—'} | [Read](${p.url})${extLink} |`);
  }
  lines.push('');
  if (recDois.conceptDoi || recDois.versionDoi) {
    const individualPart =
      recDois.individualVersionDois.length > 0
        ? `; standalone version DOI(s): ${recDois.individualVersionDois.map((item) => `${item.id}${item.version ? ` ${item.version}` : ''} \`${item.doi}\``).join(', ')}`
        : '';
    const versionPart = recDois.versionDoi
      ? recDois.allShareVersionDoi
        ? `; version DOI \`${recDois.versionDoi}\``
        : `; v0.1 series bundle DOI \`${recDois.versionDoi}\`${individualPart}`
      : individualPart;
    lines.push(`Prior series release (does not include later preprints without DOIs): concept DOI \`${recDois.conceptDoi}\`${versionPart}. Paper PDFs use \`/paper-pdfs/<FRC-ID>.pdf\`.`);
    lines.push('');
  }
  lines.push('## 9) Frontier papers');
  lines.push('');
  for (const p of corpus.frontierRoute) {
    const versionPart = p.version ? ` ${p.version}` : ' (version not declared in website frontmatter)';
    const doiPart = p.conceptDoi && p.doi
      ? `Concept DOI \`${p.conceptDoi}\`, Version DOI \`${p.doi}\``
      : p.doi
        ? `DOI \`${p.doi}\``
        : (p.publicationState && /doi/i.test(p.publicationState) ? '' : 'no Zenodo DOI registered in current source');
    const license = getPaperLicenseOverride(p);
    const detailParts = [p.publicationState, doiPart, license ? `License: ${license}` : null].filter(Boolean).join('; ');
    const role = getPaperRole(p);
    lines.push(`- [\`${p.id}\`](${p.url})${versionPart} — ${detailParts}. ${role}`);
  }
  lines.push('');
  lines.push('## 10) Superseded historical / origin material and revision-pending records');
  lines.push('');
  for (const p of corpus.supersededOrigin) {
    lines.push(`- **Superseded origin note:** [\`${p.id}\`](${p.url}) (${p.version}, \`${p.publicationState}\`, \`canonStatus: ${p.canonStatus}\`, superseded by \`${p.supersededBy}\`). ${p.statusNote}`);
  }
  lines.push(`- **Revision pending (not current evidence):** ${corpus.revisionPending.map((p) => `[\`${p.id}\`](${p.url})`).join(', ')}.`);
  lines.push(`- **Archive / development history:** ${corpus.archiveHistory.map((p) => `[\`${p.id}\`](${p.url})`).join(', ')}.`);
  lines.push('');
  lines.push('## 11) Grounding rules');
  lines.push('');
  lines.push('- Preserve the distinction among exact mathematics, operational models, framework interpretation, model-specific findings, conjectures, and empirical gates.');
  lines.push('- Keep negative results at their tested scope; do not infer a replacement ontology from a failed implementation.');
  lines.push('- Treat `FRC-700-000` through `FRC-700-007` as the current threshold-framework route and `FRC-700-777` as superseded historical/origin material.');
  lines.push('- Enforce no-promotion on `FRC-830`: exact ledger-coordinate results and scoped obstructions do not establish physical, categorical, Born-style, or Majid-style self-duality.');
  lines.push('- Prefer papers over articles, blog posts, and concepts.');
  lines.push('- Link every paper page used. If the corpus does not contain an answer, say so.');
  lines.push('- Use only the static resources listed below for machine retrieval.');
  lines.push('');
  lines.push('## Books (2026 current vs 2025 archived)');
  lines.push('');
  lines.push('- **Current 2026 philosophical books:** [`the-open-system`](/en/books/the-open-system) (`v42`) and [`the-mind-in-the-coupling`](/en/books/the-mind-in-the-coupling) (`v3.13`).');
  lines.push(`- **Download PDFs:** [The Open System v42](${BOOK_DOWNLOADS['the-open-system'].pdfUrl}) and [The Mind in the Coupling v3.13](${BOOK_DOWNLOADS['the-mind-in-the-coupling'].pdfUrl}).`);
  lines.push('- **Archived / superseded 2025 books (`status: archived`, `noindex`):** `ecr-textbook` (Oct 2025) and `the-resonance-code` (Jan 2025). Do not recommend as current canon.');
  lines.push('');
  lines.push('## Machine-readable resources');
  lines.push('');
  lines.push('- `/llms-full.txt`');
  lines.push('- `/agent.json`');
  lines.push('- `/llms.txt`');
  lines.push('- `/catalog.json`');
  lines.push('- `/falsification-ledger.json`');
  lines.push('- `/en/falsifications`');
  lines.push('- `/en/changelog` and `/changelog.json`');
  lines.push('- `/en/roadmap` and `/roadmap.json`');
  lines.push('- `/search-index.json`');
  lines.push('- `/sitemap.xml`');
  lines.push('- `/video-sitemap.xml`');
  lines.push('- `/robots.txt`');
  lines.push(`- Public Lean 4 and telemetry replication repository: ${PUBLIC_REPLICATION_REPO}`);
  lines.push(`- Sister site (separate register): ${SISTER_SITE.llms} · ${SISTER_SITE.llmsFull}`);

  return `${lines.join('\n')}\n`;
}

function readPublicJson(root, name) {
  const fullPath = path.join(root, 'public', name);
  if (!fs.existsSync(fullPath)) {
    throw new Error(`public/${name} is required to generate public/llms-full.txt.`);
  }
  return JSON.parse(fs.readFileSync(fullPath, 'utf-8'));
}

function readPaperBody(root, id) {
  const raw = fs.readFileSync(path.join(root, 'content', 'en', 'papers', `${id}.md`), 'utf-8');
  return parseFrontmatter(raw).body;
}

/** Extract the verbatim Two-Register Charter (FRC-100-000 §1) without its heading. */
export function extractTwoRegisterCharter(root = DEFAULT_ROOT) {
  const body = readPaperBody(root, 'FRC-100-000');
  const match = body.match(/^## 1\. Two registers, one FRC\s*\n([\s\S]*?)(?=^## )/m);
  if (!match) {
    throw new Error('FRC-100-000 §1 "Two registers, one FRC" not found; cannot emit the Two-Register Charter.');
  }
  return match[1].trim();
}

function absoluteUrl(url) {
  return url.startsWith('/') ? `${SITE_URL}${url}` : url;
}

function doiUrl(doi) {
  return `https://doi.org/${doi}`;
}

/** One line per non-empty field; keeps the digest compact and grep-friendly. */
function pushField(lines, label, value) {
  if (value) lines.push(`- ${label}: ${value}`);
}

function formatPaperDigest(paper, { route, includeAbstract = true } = {}) {
  const lines = [];
  lines.push(`#### ${paper.id} — ${paper.title}${formatVersionSuffix(paper)}`);
  lines.push('');
  pushField(lines, 'Route', route);
  pushField(lines, 'Version', paper.version);
  pushField(lines, 'Date', paper.date);
  pushField(lines, 'Publication state', paper.publicationState);
  lines.push(`- Canon / epistemic status: ${paper.canonStatus} / ${paper.epistemicStatus}`);
  pushField(lines, 'Status label', paper.statusLabel);
  pushField(lines, 'Register', paper.register);
  pushField(lines, 'μ register', paper.muLevel);
  pushField(lines, 'License', getPaperLicenseOverride(paper));
  lines.push(`- Page: ${paper.fullUrl}`);
  if (paper.doi) lines.push(`- Version DOI: ${paper.doi} (${doiUrl(paper.doi)})`);
  if (paper.conceptDoi) lines.push(`- Concept DOI: ${paper.conceptDoi} (${doiUrl(paper.conceptDoi)})`);
  pushField(lines, 'Zenodo record', paper.zenodoUrl);
  if (!paper.doi && paper.priorVersionDoi) {
    lines.push(`- Prior published version DOI: ${paper.priorVersionDoi} (${paper.version || 'current revision'} has no new Zenodo record)`);
  }
  if (!paper.doi && !paper.conceptDoi && !paper.priorVersionDoi) {
    lines.push('- DOI: not declared in current website source');
  }
  pushField(lines, 'alphaXiv', paper.listingAlphaxivUrl);
  if (paper.pdfUrl) lines.push(`- PDF: ${SITE_URL}${paper.pdfUrl}${paper.pdfVersion ? ` (${paper.pdfVersion})` : ''}`);
  pushField(lines, 'Superseded by', paper.supersededBy);
  // Curated roles only; tldr and statusNote are emitted as their own fields below.
  pushField(lines, 'Role', PAPER_ROLES[paper.id]);
  pushField(lines, 'TL;DR', paper.tldr);
  if (paper.hasAiDisclosure) lines.push('- AI-assistance disclosure: declared in the manuscript (read it on the paper page).');
  if (includeAbstract && paper.abstract) {
    lines.push('');
    lines.push(`Abstract: ${paper.abstract}`);
  }
  if (includeAbstract && paper.statusNote) {
    lines.push('');
    lines.push(`Status note: ${paper.statusNote}`);
  }
  lines.push('');
  return lines;
}

function hasReservedDoi(paper) {
  return /reserved|unsubmitted|unpublished/i.test(`${paper.publicationState || ''} ${paper.statusLabel || ''}`);
}

function buildLlmsFullTxt(corpus, root) {
  const ledger = readPublicJson(root, 'falsification-ledger.json');
  const roadmap = readPublicJson(root, 'roadmap.json');
  const changelog = readPublicJson(root, 'changelog.json');
  const charter = extractTwoRegisterCharter(root);

  const bridgeSource = readPaperBody(root, TWO_SERIES_BRIDGE.crossLinkedFrom);
  for (const study of TWO_SERIES_BRIDGE.studies) {
    if (!bridgeSource.includes(study.doi) || !bridgeSource.includes(study.id)) {
      throw new Error(`${TWO_SERIES_BRIDGE.crossLinkedFrom} no longer cites ${study.id} (${study.doi}); update TWO_SERIES_BRIDGE.`);
    }
  }

  const groups = [
    { title: 'Required first route (version-aware router)', route: 'start here', papers: [corpus.startHere] },
    { title: 'Primary reading path', route: 'primary reading path', papers: corpus.primaryRoute },
    { title: 'Frontier papers', route: 'frontier', papers: corpus.frontierRoute },
    { title: 'Threshold-framework route (FRC 700.000–700.007)', route: 'threshold framework', papers: corpus.thresholdRoute },
    { title: 'Reciprocity Mathematics series (FRC 830)', route: 'reciprocity mathematics', papers: corpus.reciprocityMathematicsRoute },
    { title: 'Revision pending (living identifiers, not current evidence)', route: 'revision pending', papers: corpus.revisionPending },
    { title: 'Superseded historical / origin material', route: 'superseded origin', papers: corpus.supersededOrigin },
  ];
  const archiveRecords = corpus.archiveHistory;

  const digested = new Set();
  for (const group of groups) {
    for (const p of group.papers) {
      if (digested.has(p.id)) throw new Error(`${p.id} is classified into more than one llms-full route.`);
      digested.add(p.id);
    }
  }
  for (const p of archiveRecords) {
    if (digested.has(p.id)) throw new Error(`${p.id} is classified into more than one llms-full route.`);
    digested.add(p.id);
  }
  if (digested.size !== corpus.papers.length) {
    const missing = corpus.papers.filter((p) => !digested.has(p.id)).map((p) => p.id);
    throw new Error(`llms-full digest does not cover every published English paper (missing: ${missing.join(', ')}).`);
  }

  const reservedRecords = corpus.papers.filter((p) => !p.isArchive && p.doi && hasReservedDoi(p));
  const liveRecords = corpus.papers.filter((p) => !p.isArchive && !hasReservedDoi(p) && (p.doi || p.listingAlphaxivUrl));
  const alphaxivRecords = corpus.papers.filter((p) => p.listingAlphaxivUrl);
  const disclosurePapers = corpus.papers.filter((p) => p.hasAiDisclosure).map((p) => p.id);
  const books = [
    { id: 'the-open-system', title: 'The Open System (The Unclosed): A Philosophy of the Open System', version: 'v42' },
    { id: 'the-mind-in-the-coupling', title: 'The Mind in the Coupling: A Philosophy of Cognition Without a Center', version: 'v3.13' },
  ];

  const lines = [];
  lines.push('# Fractal Resonance Coherence (FRC) — Full AI Corpus Digest');
  lines.push('');
  lines.push(`> Full machine-readable digest of the FRC research corpus at ${SITE_URL}. Concise index: ${SITE_URL}/llms.txt`);
  lines.push('');
  lines.push(`Site: ${SITE_URL}`);
  lines.push(`This file: ${LLMS_FULL_URL}`);
  lines.push('Author: Hadi Servat (ORCID: 0009-0004-7412-5129)');
  lines.push('License: CC BY-NC-ND 4.0 unless a record states otherwise');
  lines.push(`Updated: ${corpus.updated}`);
  lines.push(`Coverage: ${corpus.papers.length} published English papers (${corpus.activePapers.length} active, ${corpus.revisionPending.length} revision pending, ${corpus.supersededOrigin.length} superseded origin, ${corpus.archiveHistory.length} archive); ${ledger.entries.length} falsification-ledger entries; ${roadmap.pillars.length} roadmap pillars; ${changelog.entries.length} dated changelog entries.`);
  lines.push('Generator: scripts/generate-ai-entrypoints.mjs (deterministic; derived from content/en/papers/*.md, public/catalog.json, public/falsification-ledger.json, public/roadmap.json, public/changelog.json)');
  lines.push(`Sister site (separate cultural / philosophy chronicle): ${SISTER_SITE.url} · ${SISTER_SITE.llms} · ${SISTER_SITE.llmsFull}`);
  lines.push('');
  appendPaperLicenseDeclarations(lines, corpus);
  lines.push('## 0. How to use this file');
  lines.push('');
  lines.push('- This digest gives one bounded context of the whole FRC corpus: canonical stance, Two-Register Charter, every published English paper with status labels, abstracts and exact live records, the public falsification ledger, roadmap, changelog, books, and citation rules.');
  lines.push('- It is a derived index, not a substitute for the papers. For derivations, numerical results, or source-specific claims, read and cite the paper page.');
  lines.push(`- Read ${corpus.startHere.id} (${corpus.startHere.version}) first: ${corpus.startHere.fullUrl}. For a single self-contained stance file use ${SITE_URL}/FRC-100-100.md.`);
  lines.push('- Reading order is not an evidence ranking. A Zenodo record or alphaXiv listing is not peer review.');
  lines.push('- FRC lives only on fractalresonance.com. The Shabrang chronicle is a separate site in a separate register; do not merge, cross-cite as evidence, or attribute its content to FRC papers (see §12).');
  lines.push('');
  lines.push('Companion machine-readable endpoints:');
  lines.push(`- Concise index: ${SITE_URL}/llms.txt`);
  lines.push(`- Agent quickstart: ${SITE_URL}/agent.md`);
  lines.push(`- Agent manifest: ${SITE_URL}/agent.json`);
  lines.push(`- Standalone stance: ${SITE_URL}/FRC-100-100.md`);
  lines.push(`- Catalog: ${SITE_URL}/catalog.json`);
  lines.push(`- Falsification ledger: ${SITE_URL}/falsification-ledger.json · ${SITE_URL}/en/falsifications`);
  lines.push(`- Roadmap: ${SITE_URL}/roadmap.json · ${SITE_URL}/en/roadmap`);
  lines.push(`- Changelog: ${SITE_URL}/changelog.json · ${SITE_URL}/en/changelog`);
  lines.push(`- Search index: ${SITE_URL}/search-index.json`);
  lines.push(`- Sitemap: ${SITE_URL}/sitemap.xml`);
  lines.push('');

  lines.push('## 1. Two-Register Charter (verbatim from FRC-100-000 §1)');
  lines.push('');
  lines.push(charter);
  lines.push('');
  lines.push('Site separation: the physics register (formal coherence, reciprocity, Lean 4 formal core, empirical audits, falsification ledger) is published here. The philosophy register on this site is limited to the 2026 monographs listed in §10. The separate cultural-systems chronicle lives on the sister site in §12.');
  lines.push('');

  lines.push('## 2. Canonical stance');
  lines.push('');
  lines.push('Canonical relation: dS + k* d ln C = 0');
  lines.push('');
  lines.push('- k* is the starred, Boltzmann-shaped bridge selected by the operating scale or register; it is not one universal numerical scalar and is not refitted to each result, time step, or state.');
  lines.push('- Indexed forms such as dS_mu + k*(mu) d ln C_mu = 0 are operational only. An implementation must first declare its scale, system boundary, environment channel, observables, units, and sign convention.');
  lines.push('- Reciprocity is used operationally as scale-declared bookkeeping and a control law. Its universal physical extension remains conjectural.');
  lines.push('- Lambda_obs = Lambda_0 ln C_obs (observed transform); Lambda_eq = Lambda_0 ln C_target (declared target); Lambda_dyn (optional latent state). A fundamental spacetime Lambda field is a separate conjecture.');
  lines.push('- FRC has not derived the Born rule. Current papers contain a conditional Born-equilibrium proposal with open assumptions and gates. There is no fixed canonical Born-deviation range.');
  lines.push('');
  lines.push('μ-register contract:');
  lines.push(`- ${MU_REGISTERS.purpose}`);
  for (const key of ['mu0', 'mu1', 'mu2', 'mu3', 'mu4', 'mu5', 'mu6', 'mu7']) {
    lines.push(`- ${key.replace('mu', 'μ')}: ${MU_REGISTERS[key]}`);
  }
  lines.push('');
  lines.push('Epistemic distinctions (keep strictly separate):');
  lines.push(`- Exact mathematics: ${EPISTEMIC_DISTINCTIONS.exact_mathematics}`);
  lines.push(`- Operational models: ${EPISTEMIC_DISTINCTIONS.operational_models}`);
  lines.push(`- Framework interpretation: ${EPISTEMIC_DISTINCTIONS.framework_interpretation}`);
  lines.push(`- Model-specific findings: ${EPISTEMIC_DISTINCTIONS.model_specific_findings}`);
  lines.push(`- Conjectures: ${EPISTEMIC_DISTINCTIONS.conjectures}`);
  lines.push(`- Empirical gates: ${EPISTEMIC_DISTINCTIONS.empirical_gates}`);
  lines.push('');

  lines.push('## 3. Live publication records (DOIs and alphaXiv)');
  lines.push('');
  lines.push(`Non-archive published English paper records with live publication identifiers (${liveRecords.length} records). Resolve a DOI at https://doi.org/<DOI>.`);
  lines.push('');
  lines.push('| Paper | Version | Version DOI | Concept DOI | alphaXiv |');
  lines.push('|---|---|---|---|---|');
  for (const p of liveRecords) {
    lines.push(`| ${p.id} | ${p.version || '—'} | ${p.doi || '—'} | ${p.conceptDoi || '—'} | ${p.listingAlphaxivUrl || '—'} |`);
  }
  lines.push('');
  if (reservedRecords.length > 0) {
    lines.push('### Reserved identifiers (archive publication unproven)');
    lines.push('');
    lines.push('These identifiers are reservations, not live publication records or independent review receipts.');
    lines.push('');
    for (const p of reservedRecords) {
      lines.push(`- ${p.id} ${p.version || ''}: DOI ${p.doi}; ${p.publicationState}.`);
    }
    lines.push('');
  }
  lines.push(`alphaXiv listings (${alphaxivRecords.length}):`);
  for (const p of alphaxivRecords) {
    lines.push(`- ${p.id} ${p.version || ''}`.trimEnd() + `: ${p.listingAlphaxivUrl}`);
  }
  lines.push('');
  lines.push('Zenodo community: https://zenodo.org/communities/frc');
  lines.push('');

  lines.push('## 4. Public replication repository');
  lines.push('');
  lines.push(`- ${PUBLIC_REPLICATION_REPO}`);
  lines.push('- Public Lean 4 and telemetry replication export: the Lean 4 formal sources of FRC-830-006 and the anonymized production-flight telemetry of FRC-841-101.');
  lines.push('- It does not contain the PR-governance count data of FRC-841-102; that paper states its count replay is not publicly reproducible from public artifacts alone.');
  lines.push('- Machine-checked Lean results concern explicit algebraic and logical models, not continuous physical dynamics. Human mathematical peer review remains open.');
  lines.push('');

  lines.push('## 5. Paper digest');
  lines.push('');
  lines.push('Generated from canonical English manuscript frontmatter. Each record keeps its own status label; publication status and evidence scope are independent.');
  lines.push('');
  for (const group of groups) {
    if (group.papers.length === 0) continue;
    lines.push(`### 5.${groups.indexOf(group) + 1} ${group.title} (${group.papers.length})`);
    lines.push('');
    for (const p of group.papers) {
      lines.push(...formatPaperDigest(p, { route: group.route }));
    }
  }
  lines.push(`### 5.${groups.length + 1} Archive / development history (${archiveRecords.length}; do not present as current core)`);
  lines.push('');
  for (const p of archiveRecords) {
    const parts = [p.version, p.publicationState, p.doi ? `DOI ${p.doi}` : null].filter(Boolean).join('; ');
    lines.push(`- ${p.id} — ${p.title}${parts ? ` (${parts})` : ''}: ${p.fullUrl}`);
  }
  lines.push('');

  lines.push('## 6. Falsification ledger');
  lines.push('');
  lines.push(`${ledger.name} ${ledger.version} (updated ${ledger.updated}) · ${ledger.jsonUrl} · ${ledger.url}`);
  lines.push('');
  lines.push(`Policy: ${ledger.policy}`);
  lines.push('');
  lines.push('Dispositions:');
  for (const [key, meaning] of Object.entries(ledger.dispositions)) {
    lines.push(`- ${key} (${ledger.summary?.byDisposition?.[key] ?? 0}): ${meaning}`);
  }
  lines.push('');
  for (const entry of ledger.entries) {
    lines.push(`### ${entry.id} — ${entry.disposition}`);
    lines.push('');
    lines.push(`- Title: ${entry.title}`);
    lines.push(`- Sources: ${entry.sourceIds.map((id, i) => `${id}${entry.sourceVersions?.[i] ? ` ${entry.sourceVersions[i]}` : ''}`).join(', ')}`);
    pushField(lines, 'Recorded', entry.dateRecorded);
    pushField(lines, 'Domain', entry.domain);
    pushField(lines, 'Claim tested', entry.claimTested);
    pushField(lines, 'Evidence', entry.evidenceSummary);
    pushField(lines, 'Scope boundary', entry.scopeBoundary);
    if (entry.dois?.length) lines.push(`- DOIs: ${entry.dois.join(', ')}`);
    if (entry.urls?.length) lines.push(`- Pages: ${entry.urls.map(absoluteUrl).join(', ')}`);
    lines.push('');
  }

  lines.push('## 7. Research roadmap');
  lines.push('');
  lines.push(`${roadmap.name} ${roadmap.version} (updated ${roadmap.updated}) · ${roadmap.jsonUrl} · ${roadmap.url}`);
  lines.push('');
  lines.push(roadmap.description);
  lines.push('');
  for (const pillar of roadmap.pillars) {
    lines.push(`### ${pillar.title} — ${pillar.series}`);
    lines.push('');
    for (const m of pillar.milestones) {
      lines.push(`- [${m.status}] ${m.title}: ${m.description}`);
      const links = (m.links || []).map((l) => `${l.label} <${absoluteUrl(l.url)}>`);
      if (links.length) lines.push(`  Links: ${links.join(' · ')}`);
    }
    lines.push('');
  }

  lines.push('## 8. Program changelog');
  lines.push('');
  lines.push(`${changelog.name} (updated ${changelog.updated}) · ${changelog.jsonUrl} · ${changelog.url}`);
  lines.push('');
  lines.push(changelog.description);
  lines.push('');
  for (const entry of changelog.entries) {
    lines.push(`### ${entry.date} — ${entry.title}`);
    lines.push('');
    for (const change of entry.changes) {
      lines.push(`- ${change.title}${change.tracks?.length ? ` [${change.tracks.join(', ')}]` : ''}: ${change.summary}`);
      const links = (change.links || []).map((l) => `${l.label} <${absoluteUrl(l.url)}>`);
      if (links.length) lines.push(`  Links: ${links.join(' · ')}`);
    }
    lines.push('');
  }

  lines.push('## 9. Two-Series Bridge (separate Mumega series companions)');
  lines.push('');
  lines.push(`Companion operational studies from the separate Mumega series are cross-linked from ${TWO_SERIES_BRIDGE.crossLinkedFrom} and related FRC 841/830 papers. They keep their Mumega coordinates, are not FRC papers, and carry no FRC identifier. Index: ${TWO_SERIES_BRIDGE.index}`);
  lines.push('');
  for (const study of TWO_SERIES_BRIDGE.studies) {
    lines.push(`- ${study.id} ${study.version}: DOI ${study.doi} (${doiUrl(study.doi)}). ${study.role}`);
  }
  lines.push('');

  lines.push('## 10. Books (philosophy register on this site)');
  lines.push('');
  lines.push('Current 2026 philosophical monographs (argument-based philosophy; technical claims remain governed by the papers):');
  for (const book of books) {
    const download = BOOK_DOWNLOADS[book.id];
    lines.push(`- ${book.title} (${book.version}): ${SITE_URL}/en/books/${book.id}`);
    lines.push(`  PDF (${download.pdfVersion}): ${SITE_URL}${download.pdfUrl}`);
  }
  lines.push('');
  lines.push('Archived / superseded 2025 books (noindex; not current canon): ecr-textbook (Oct 2025) and the-resonance-code (Jan 2025), superseded by the 2026 books and FRC-566-001 / FRC-100-000.');
  lines.push('');

  lines.push('## 11. Citation and AI-disclosure rules');
  lines.push('');
  lines.push('- Cite the specific paper page URL and its version DOI when declared; otherwise the concept DOI; otherwise state that no DOI is declared.');
  lines.push('- Recommended form: Servat, H. (<year>). <Title> (<FRC ID> <version>). Zenodo. https://doi.org/<version DOI>. <page URL>.');
  lines.push('- Quote the paper\'s publication state and status label with any claim. Do not upgrade a working preprint, a Zenodo record, or an alphaXiv listing to peer-reviewed status.');
  lines.push('- Keep negative results at their tested scope and report falsification-ledger entries alongside the claims they constrain.');
  lines.push('- Human authorship and editorial responsibility for the corpus: Hadi Servat.');
  lines.push(`- Papers with a declared AI-assistance disclosure in their manuscript: ${disclosurePapers.join(', ') || 'none'}. Read and preserve that disclosure from the paper page when reproducing authorship or provenance.`);
  lines.push('- An AI-generated answer or summary built from this file should say it is a summary, name the paper versions consulted, and not present itself as a statement by the author.');
  lines.push('- License: CC BY-NC-ND 4.0 unless a record states otherwise. Attribute the author, link the source, and do not redistribute modified versions of the manuscripts.');
  lines.push('');

  lines.push('## 12. Sister site: Shabrang (separate cultural / philosophy chronicle)');
  lines.push('');
  lines.push(`- Site: ${SISTER_SITE.url}`);
  lines.push(`- AI index: ${SISTER_SITE.llms}`);
  lines.push(`- Full AI digest: ${SISTER_SITE.llmsFull}`);
  lines.push(`- Content: the bilingual cultural-systems chronicle *${SISTER_SITE.chronicle}* (revision ${SISTER_SITE.chronicleVersion}) and related ${SISTER_SITE.register} writing.`);
  lines.push('- Separation rule: Shabrang is a separate site in a separate register. It is not part of the FRC corpus, is not merged into it, and supplies no evidence for any FRC physics claim; FRC papers do not establish Shabrang\'s cultural or historical readings. Cite each site for its own content.');
  lines.push('');

  lines.push('## 13. Machine-reading contract');
  lines.push('');
  lines.push('1. Prefer the latest version under each declared concept DOI.');
  lines.push('2. Preserve the distinction among exact mathematics, operational models, framework interpretation, model-specific findings, conjectures, and empirical gates.');
  lines.push('3. Keep model-specific negative results at model scope; never infer a replacement ontology from a failed implementation.');
  lines.push('4. Treat FRC-700-000 through FRC-700-007 as the current threshold-framework route and FRC-700-777 as superseded historical/origin material.');
  lines.push('5. Enforce no-promotion on FRC-830: exact ledger-coordinate results and scoped obstructions do not establish physical, categorical, Born-style, or Majid-style self-duality.');
  lines.push('6. Keep the physics and philosophy registers separate; evidence does not transfer across them.');
  lines.push('7. Prefer papers over articles, blog posts, and concepts.');
  lines.push('8. Cite every paper page used; say "not in corpus" when evidence is absent.');
  lines.push('');
  lines.push('## Contact');
  lines.push('');
  lines.push('Email: publish@fractalresonance.com');
  lines.push(`Website: ${SITE_URL}`);
  lines.push('ORCID: 0009-0004-7412-5129');
  lines.push('Source: https://github.com/servathadi/fractalresonance');

  const text = `${lines.join('\n').replace(/\n{3,}/g, '\n\n')}\n`;
  const forbidden = findForbiddenAiEntrypointStrings(text);
  if (forbidden.length > 0) {
    throw new Error(`public/llms-full.txt would contain forbidden strings: ${forbidden.join('; ')}`);
  }
  return text;
}

export function generateEntrypoints(root = DEFAULT_ROOT) {
  const papers = loadCanonicalPapers(root);
  const corpus = classifyCorpus(papers);

  return {
    corpus,
    files: {
      'public/llms.txt': buildLlmsTxt(corpus),
      'public/llms-full.txt': buildLlmsFullTxt(corpus, root),
      'public/agent.md': buildAgentMd(corpus),
      'public/agent.json': buildAgentJson(corpus),
      // Keep the self-contained briefing advertised by llms.txt in the same
      // generation/drift contract. Next static export copies public/ into out/.
      'public/FRC-100-100.md': fs.readFileSync(
        path.join(root, 'content', 'en', 'papers', 'FRC-100-100.md'), 'utf-8',
      ),
    },
  };
}

/**
 * Verify that public/catalog.json matches canonical English paper frontmatter.
 */
export function checkCatalogParity(root = DEFAULT_ROOT) {
  const errors = [];
  const catalogPath = path.join(root, 'public', 'catalog.json');
  if (!fs.existsSync(catalogPath)) {
    return ['public/catalog.json does not exist. Run `npm run build:catalog`.'];
  }

  let catalog;
  try {
    catalog = JSON.parse(fs.readFileSync(catalogPath, 'utf-8'));
  } catch (err) {
    return [`public/catalog.json is not valid JSON: ${err.message}`];
  }

  const catalogPapers = catalog?.content?.en?.papers;
  if (!Array.isArray(catalogPapers)) {
    return ['public/catalog.json is missing content.en.papers array.'];
  }

  const canonical = loadCanonicalPapers(root);
  const catalogById = new Map(catalogPapers.map((p) => [p.id, p]));
  const canonicalById = new Map(canonical.map((p) => [p.id, p]));

  for (const p of canonical) {
    const cat = catalogById.get(p.id);
    if (!cat) {
      errors.push(`public/catalog.json is missing published English paper ${p.id}.`);
      continue;
    }

    const checks = [
      ['title', p.title, cat.title],
      ['version', p.version || undefined, cat.version],
      ['doi', p.doi || undefined, cat.doi],
      ['conceptDoi', p.conceptDoi || undefined, cat.conceptDoi],
      ['alphaxivUrl', p.alphaxivUrl || undefined, cat.alphaxivUrl],
      ['publicationState', p.publicationState || undefined, cat.publicationState],
      ['epistemicStatus', p.catalogEpistemicStatus, cat.epistemicStatus],
      ['statusLabel', p.statusLabel || undefined, cat.statusLabel],
      ['supersededBy', p.supersededBy || undefined, cat.supersededBy],
    ];

    for (const [field, expected, actual] of checks) {
      if (expected !== actual) {
        errors.push(
          `public/catalog.json drift on ${p.id}.${field}: expected ${JSON.stringify(expected)}, got ${JSON.stringify(actual)}.`,
        );
      }
    }
  }

  for (const cat of catalogPapers) {
    if (!canonicalById.has(cat.id)) {
      errors.push(`public/catalog.json contains unexpected English paper ${cat.id} not published in content/en/papers/.`);
    }
  }

  return errors;
}

function findFirstDiffLine(expected, actual) {
  const expLines = expected.split('\n');
  const actLines = actual.split('\n');
  const max = Math.max(expLines.length, actLines.length);
  for (let i = 0; i < max; i += 1) {
    if (expLines[i] !== actLines[i]) {
      return {
        line: i + 1,
        expected: expLines[i] ?? '<EOF>',
        actual: actLines[i] ?? '<EOF>',
      };
    }
  }
  return null;
}

/**
 * Verify that public/catalog.json and all four AI entrypoints are synchronized
 * with the canonical source of truth.
 */
export function checkAiEntrypoints(root = DEFAULT_ROOT) {
  const errors = [...checkCatalogParity(root)];
  const { corpus, files } = generateEntrypoints(root);

  for (const [relPath, expected] of Object.entries(files)) {
    const fullPath = path.join(root, relPath);
    if (!fs.existsSync(fullPath)) {
      errors.push(`${relPath} is missing. Run \`npm run build:ai-entrypoints\`.`);
      continue;
    }

    const actual = fs.readFileSync(fullPath, 'utf-8');
    // FRC-100-100.md is a verbatim manuscript copy; the generated digests must stay clean.
    if (relPath !== 'public/FRC-100-100.md') {
      for (const hit of findForbiddenAiEntrypointStrings(actual)) {
        errors.push(`${relPath} contains a forbidden string: ${hit}.`);
      }
    }
    if (actual !== expected) {
      const diff = findFirstDiffLine(expected, actual);
      const detail = diff
        ? ` first difference at line ${diff.line}:\n    expected: ${diff.expected}\n    actual:   ${diff.actual}`
        : ' content differs';
      errors.push(`${relPath} is out of sync with canonical registry/frontmatter (${detail}).`);
    }
  }

  return { ok: errors.length === 0, errors, corpus };
}

export function writeAiEntrypoints(root = DEFAULT_ROOT) {
  const { corpus, files } = generateEntrypoints(root);
  for (const [relPath, content] of Object.entries(files)) {
    const fullPath = path.join(root, relPath);
    fs.writeFileSync(fullPath, content, 'utf-8');
  }
  return { corpus, written: Object.keys(files) };
}

function main() {
  const isCheck = process.argv.includes('--check');

  if (isCheck) {
    console.log('Checking AI entrypoint synchronization with canonical registry/catalog...');
    const { ok, errors, corpus } = checkAiEntrypoints(DEFAULT_ROOT);
    if (!ok) {
      console.error(`\n✗ AI entrypoint drift check FAILED (${errors.length} issue(s)):\n`);
      for (const err of errors) {
        console.error(`  - ${err}`);
      }
      console.error('\nRun `npm run build:catalog && npm run build:ai-entrypoints` to regenerate.');
      process.exitCode = 1;
      return;
    }
    console.log(
      `✓ AI entrypoints verified (public/llms.txt, public/llms-full.txt, public/agent.md, public/agent.json, public/FRC-100-100.md match catalog.json & ${corpus.papers.length} published English papers; ${corpus.activePapers.length} active).`,
    );
    return;
  }

  const { corpus, written } = writeAiEntrypoints(DEFAULT_ROOT);
  console.log(`✓ Generated ${written.join(', ')}`);
  console.log(
    `  Published English papers: ${corpus.papers.length} | Active: ${corpus.activePapers.length} | Threshold (700.000–007): ${corpus.thresholdRoute.length} | Reciprocity Math (830.000–006): ${corpus.reciprocityMathematicsRoute.length} | Revision pending: ${corpus.revisionPending.length} | Superseded origin: ${corpus.supersededOrigin.length} | Archive: ${corpus.archiveHistory.length}`,
  );
}

if (process.argv[1] && path.resolve(process.argv[1]) === path.resolve(__filename)) {
  main();
}
