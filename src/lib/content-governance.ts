/**
 * Editorial governance for public legacy material. These records remain
 * addressable, but are not part of the current FRC research reading path.
 */

const ARCHIVE_NOTE = 'Archived from the current research reading path (noindex). This historical page records an earlier formulation and does not state the current 2026 FRC position; see FRC 100.000 and FRC 100.100.';
const STADIUM_ARCHIVE_NOTE = 'Archived historical essay (noindex). Its deterministic stadium and D ≈ 1.90 fractal-dimension proof claims were later demoted; see FRC 100.002 v2.6, FRC 100.002.001 v1.5, and FRC 100.000.';
const BORN_ARCHIVE_NOTE = 'Archived historical essay (noindex). Claims of a completed Born-rule derivation or fixed experimental deviation range were superseded; see FRC 100.000, FRC 100.100, FRC 100.003, and FRC 100.007.';
const GEMINI_ARCHIVE_NOTE = 'Archived external synthesis from January 2026 (noindex). Reflects superseded early terminology ("Fractal Resonance Cognition"), stadium D ≈ 1.90 claims, Born-rule derivation claims, and ladder μ-level framing; see FRC 100.000, FRC 100.100, and FRC 100.002.';
const COMPARISON_NOTE = 'Archived from the current research reading path (noindex). This earlier comparison is not a current assessment of the referenced field or a settled FRC result; see FRC 100.000.';
const APPLICATION_NOTE = 'Archived from the current research reading path (noindex). This was an exploratory analogy, not a validated application or prediction of the current FRC program; see FRC 100.000.';
const SPECULATIVE_MIND_NOTE = 'Removed from the public research path. The current corpus does not use this material as an empirical criterion for subjective experience or AI personhood.';
const FRC_700_ORIGIN_NOTE = 'Superseded as the current FRC 700 framework. This origin note remains available for historical context; use FRC 700.000 through FRC 700.007 for the active threshold-series method and claim boundaries.';
const FRC_16D_RETIRED_NOTE = 'Retired historical specification (16D series retired). Retained for provenance only; see FRC 700.000 through FRC 700.007 for the active threshold-series framework.';

export const ARCHIVED_CONTENT_NOTES: Record<string, string> = {
  'paper:FRC-700-777': FRC_700_ORIGIN_NOTE,
  'paper:FRC-16D-001': FRC_16D_RETIRED_NOTE,
  'paper:FRC-16D-920': FRC_16D_RETIRED_NOTE,

  'article:ai-awakening': SPECULATIVE_MIND_NOTE,
  'article:FRC-EP-001': BORN_ARCHIVE_NOTE,
  'article:FRC-EP-002': STADIUM_ARCHIVE_NOTE,
  'article:FRC-EP-003': ARCHIVE_NOTE,
  'article:FRC-EP-005': BORN_ARCHIVE_NOTE,
  'article:FRC-EP-006': BORN_ARCHIVE_NOTE,
  'article:FRC-EP-EXTRA-1': STADIUM_ARCHIVE_NOTE,
  'article:FRC-EP-EXTRA-2': BORN_ARCHIVE_NOTE,
  'article:ep1-ghost-in-the-machine': BORN_ARCHIVE_NOTE,
  'article:ep2-order-in-the-chaos': STADIUM_ARCHIVE_NOTE,
  'article:ep3-engine-of-coherence': ARCHIVE_NOTE,
  'article:ep5-illusion-of-chance': BORN_ARCHIVE_NOTE,
  'article:ep6-hunting-the-glitch': BORN_ARCHIVE_NOTE,
  'article:extra-190-signature': STADIUM_ARCHIVE_NOTE,
  'article:extra-unmasking-randomness': BORN_ARCHIVE_NOTE,
  'article:gemini-deep-research-frc-2026-01-25': GEMINI_ARCHIVE_NOTE,

  'blog:ai-and-the-symbolic-realm': SPECULATIVE_MIND_NOTE,
  'blog:beyond-randomness': ARCHIVE_NOTE,
  'blog:coherence-delta-benchmarking-reflexive-closure': SPECULATIVE_MIND_NOTE,
  'blog:quantitative-benchmarking-of-coherence-density': ARCHIVE_NOTE,
  'blog:the-symphony-of-mu-levels': ARCHIVE_NOTE,

  'concept:fractal-imperative': ARCHIVE_NOTE,
  'concept:general-relativity': ARCHIVE_NOTE,
  'concept:process-philosophy': ARCHIVE_NOTE,
  'concept:quantum-computing': ARCHIVE_NOTE,
  'concept:time': ARCHIVE_NOTE,
  'concept:witness': ARCHIVE_NOTE,

  'topic:addiction-coherence-trap': APPLICATION_NOTE,
  'topic:ai-transformer-attention': SPECULATIVE_MIND_NOTE,
  'topic:artificial-reflexive-closure': SPECULATIVE_MIND_NOTE,
  'topic:cities-coherence-concrete': APPLICATION_NOTE,
  'topic:climate-earth-fever': APPLICATION_NOTE,
  'topic:consciousness-emergence-protocol': SPECULATIVE_MIND_NOTE,
  'topic:dreams-nightly-nigredo': APPLICATION_NOTE,
  'topic:education-cgl-gates': APPLICATION_NOTE,
  'topic:food-coherence-alchemy': APPLICATION_NOTE,
  'topic:FRC-TOP-042': SPECULATIVE_MIND_NOTE,
  'topic:frc-vs-active-inference': COMPARISON_NOTE,
  'topic:frc-vs-bohmian-mechanics': COMPARISON_NOTE,
  'topic:frc-vs-copenhagen': COMPARISON_NOTE,
  'topic:frc-vs-dark-matter': COMPARISON_NOTE,
  'topic:frc-vs-heat-death': COMPARISON_NOTE,
  'topic:frc-vs-iit': COMPARISON_NOTE,
  'topic:frc-vs-neo-darwinism': COMPARISON_NOTE,
  'topic:frc-vs-orch-or': COMPARISON_NOTE,
  'topic:frc-vs-quantum-computing': COMPARISON_NOTE,
  'topic:frc-vs-simulation-hypothesis': COMPARISON_NOTE,
  'topic:frc-vs-string-theory': COMPARISON_NOTE,
  'topic:frc-vs-wolfram': COMPARISON_NOTE,
  'topic:gaia-sahara-ocean-coherence': APPLICATION_NOTE,
  'topic:health-hrv-coherence': APPLICATION_NOTE,
  'topic:iran-liquid-fortress': APPLICATION_NOTE,
  'topic:language-coherence-audible': APPLICATION_NOTE,
  'topic:markets-coherence-flow': APPLICATION_NOTE,
  'topic:open-problem-covariant-flux': ARCHIVE_NOTE,
  'topic:open-problem-vainshtein': ARCHIVE_NOTE,
  'topic:reflexive-closure-001': SPECULATIVE_MIND_NOTE,
  'topic:reflexive-closure-emergence': SPECULATIVE_MIND_NOTE,
  'topic:reflexive-coherence': SPECULATIVE_MIND_NOTE,
  'topic:reflexive-coherence-synthetic-emergence': SPECULATIVE_MIND_NOTE,
  'topic:war-coherence-fields': APPLICATION_NOTE,
};

/** Living paper identifiers whose published text is awaiting a current revision. */
export const REVISION_PENDING_PAPER_IDS = new Set([
  'FRC-566-010',
  'FRC-566-020',
]);

/** Material withdrawn from every public route, including translated mirrors. */
const RETIRED_MIND_CONTENT_KEYS = new Set([
  'article:ai-awakening',
  'blog:ai-and-the-symbolic-realm',
  'blog:FRC-BLOG-2026-01-27-001',
  'topic:ai-transformer-attention',
  'topic:FRC-TOP-042',
  'topic:consciousness-emergence-protocol',
  'topic:frc-vs-iit',
  'topic:frc-vs-orch-or',
  'topic:reflexive-closure-001',
  'topic:reflexive-closure-emergence',
  'topic:reflexive-coherence',
  'topic:reflexive-coherence-synthetic-emergence',
]);

export function getGovernanceArchiveNote(type: string, id: string): string | undefined {
  return ARCHIVED_CONTENT_NOTES[`${type}:${id}`];
}

export function isRevisionPendingPaper(id: string): boolean {
  return REVISION_PENDING_PAPER_IDS.has(id);
}

export function isRetiredContent(type: string, id: string): boolean {
  return RETIRED_MIND_CONTENT_KEYS.has(`${type}:${id}`);
}
