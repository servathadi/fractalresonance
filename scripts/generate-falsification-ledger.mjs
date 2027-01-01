#!/usr/bin/env node
/**
 * Deterministically generate and verify public/falsification-ledger.json
 *
 * Usage:
 *   node scripts/generate-falsification-ledger.mjs          # write public/falsification-ledger.json
 *   node scripts/generate-falsification-ledger.mjs --check  # verify parity and schema
 */

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const DEFAULT_ROOT = path.join(__dirname, '..');

export const SITE_URL = 'https://fractalresonance.com';

export const VALID_DISPOSITIONS = [
  'NO_GAIN',
  'CONTRADICTED',
  'UNDERPOWERED',
  'STRUCTURAL_OBSTRUCTION',
  'DEMOTED',
];

const DISPOSITION_SET = new Set(VALID_DISPOSITIONS);

const DISPOSITION_DEFINITIONS = {
  NO_GAIN: 'Tested model or predictor did not outperform frozen baseline(s) at its registered empirical gate.',
  CONTRADICTED: 'Tested claim, bound, or implementation was directly refuted by measurement, audit, or preregistered test within its declared scope.',
  UNDERPOWERED: 'Benchmark yielded a non-promotion point estimate accompanied by low sample power or design confounds, preventing both promotion and decisive cross-platform rejection.',
  STRUCTURAL_OBSTRUCTION: 'Mathematical no-go theorem or present-structure obstruction blocks lifting or promoting a coordinate result without new independent structure.',
  DEMOTED: 'Earlier claim, origin note, or book edition superseded by the 2026 status-labeled corpus and quarantined to historical archive (noindex).',
};

const LEDGER_ENTRIES = [
  {
    id: 'FL-650-005-CLOSED-BOX-PURITY',
    title: 'Escaping Cloud: Finite Purity Does Not Bound Tail Entropy',
    sourceIds: ['FRC-650-005'],
    sourceVersions: ['v0.1'],
    dateRecorded: '2027-01-01',
    disposition: 'STRUCTURAL_OBSTRUCTION',
    domain: 'Entropy–Coherence Accounting / Declared Discrete Distributions',
    claimTested: 'That a closed-box, system-only law with finite constant k* keeps S + k* ln C bounded when C is taken to be purity.',
    evidenceSummary: 'FRC 650.005 v0.1 §§3,7: with one atom of weight 1-eps and N atoms of weight eps/N, purity stays above (1-eps)^2 while Shannon entropy is H_2(eps) + eps ln N, so the residual is unbounded for every finite k*>0. Dependency-free Lean 4.36.0 checks an integer bit form; the real-constant step is on paper. The benchmark passes 72/72 checks and 4 unit tests.',
    metrics: { benchmark_checks_passed: 72, unit_tests_passed: 4, residual_nats_eps_0_30_k_40: 8.215281 },
    scopeBoundary: 'Applies to purity with Shannon/von Neumann entropy in a closed-box, constant-k* law. It does not address other coherence functionals or S_2, is not a time evolution, and is not derived from Newtonian dynamics. Classical in substance; no novelty or physical claim. Zenodo publication is separate from scientific validation.',
    urls: ['/en/papers/FRC-650-005'],
    dois: ['10.5281/zenodo.25875411'],
    externalLinks: [{ label: 'Published version DOI', url: 'https://doi.org/10.5281/zenodo.25875411' }],
  },
  {
    id: 'FL-650-005-UNIFORM-TRUNCATION',
    title: 'Conditional: No Uniform Computable Mass-Truncation Certificate for a Non-Computable Limit',
    sourceIds: ['FRC-650-005'],
    sourceVersions: ['v0.1'],
    dateRecorded: '2027-01-01',
    disposition: 'STRUCTURAL_OBSTRUCTION',
    domain: 'Computability / Mass-Truncation Certification',
    claimTested: 'That a single computable radius selector certifies 0 <= p - D_0(R(eps)) < eps for every eps when D_0 is computable and p is not.',
    evidenceSummary: 'FRC 650.005 v0.1 §5: such a selector would yield a computable approximation of p. Lean treats computability as an abstract predicate with a stated closure property (selector_gives_scheme, no_computable_selector), so the formal content is deliberately thin.',
    metrics: { toy_limit_p: 0.7, lean_selector_theorems: 2 },
    scopeBoundary: 'Conditional and about truncation of mass, not entropy closure. A single eps always has a constant-program radius. Applying it to a halting probability additionally needs the uncompiled upstream openai/math proofs, a common launch law, uniform computability of D_0 and Chaitin non-computability; it is not a result about the six-body problem. Zenodo publication is separate from scientific validation.',
    urls: ['/en/papers/FRC-650-005'],
    dois: ['10.5281/zenodo.25875411'],
  },
  {
    id: 'FL-650-002-SCALAR-ORDER',
    title: 'Non-Normal OU: Scalar Order Does Not Identify Oscillator Phase Locking',
    sourceIds: ['FRC-650-002'],
    sourceVersions: ['v0.1'],
    dateRecorded: '2026-12-20',
    disposition: 'CONTRADICTED',
    domain: 'Non-Normal Stochastic Dynamics / Scalar Diagnostic',
    claimTested: 'That a large scalar Kuramoto-like order alone establishes oscillator phase locking.',
    evidenceSummary: 'FRC 650.002 §7 staircase loss 1 retains a rank-one positive-sign spatial lift with common extracted phase and scalar order one, despite real negative drift eigenvalues and a nonperiodic stochastic signal. Under uncorrelated forcing the stationary reaction-mode PSD has no interior positive-frequency maximum. Sixteen rational Lean theorem reports, 25 Python tests and 144 exact parameter cases support the bounded identities and controls.',
    metrics: { lean_theorem_reports: 16, python_tests: 25, exact_parameter_cases: 144, exact_identity_residual: 0 },
    scopeBoundary: 'The kinematic control does not reproduce Troude and Sornette arXiv:2603.07206v1 simulations or phase extraction. Stationary ensemble PSD and finite-window periodogram maxima are distinct; the theorem does not exclude the latter. Lean proves rational identities and sign criteria, not real calculus, Gaussian probability or stochastic stationarity. Zenodo publication is separate from scientific validation.',
    urls: ['/en/papers/FRC-650-002'],
    dois: ['10.5281/zenodo.25462397'],
    externalLinks: [{ label: 'Published version DOI', url: 'https://doi.org/10.5281/zenodo.25462397' }],
  },
  {
    id: 'FL-650-002-SYSTEM-ONLY-LEDGER',
    title: 'Non-Normal OU: Apparent Order and State Entropy Increase Together',
    sourceIds: ['FRC-650-002'],
    sourceVersions: ['v0.1'],
    dateRecorded: '2026-12-20',
    disposition: 'STRUCTURAL_OBSTRUCTION',
    domain: 'Non-Normal Stochastic Dynamics / System-Only Entropy Accounting',
    claimTested: 'That apparent order forces an entropy decrease or closes a bath-free system-only ledger.',
    evidenceSummary: 'FRC 650.002 §7 staircase loss 2 uses the declared isotropic uncorrelated amplification path, kappa=2 to 100: Delta S_state, Delta ln C_app, Delta Q_sys and Delta EPR are all positive. The scale-invariant bridge k*_{mu_nat} = 1 is predeclared, not fitted. The volume identity uses a noise-and-spectrum reference; non-normal drift can have zero inflation under matched noise imbalance, and rank-one trace concentration does not imply perfect Pearson correlation.',
    metrics: { predeclared_bridge_nats: 1, amplification_start: 2, amplification_end: 100, squared_correlation_limit: '1/(2-delta^2) < 1' },
    scopeBoundary: 'Confirms the bath-free limitation in FRC 566.030 v1.3 and FRC 826.829 v1.5; it does not refute the canonical bridge or supply a closed total-ledger identity. State differences and EPR rates require a time/accounting convention before combination. The logarithm, real limits and stochastic correspondence remain handwritten; mechanism evidence is required for the T4 classifier. Zenodo publication is separate from scientific validation.',
    urls: ['/en/papers/FRC-650-002', '/en/papers/FRC-566-030', '/en/papers/FRC-826-829'],
    dois: ['10.5281/zenodo.25462397'],
  },
  {
    id: 'FL-650-004-ORDINARY-SECURITY',
    title: 'Synthetic Sandbox: Ordinary Security Beats Full Coherence Monitoring',
    sourceIds: ['FRC-650-004'],
    sourceVersions: ['v0.1'],
    dateRecorded: '2026-12-20',
    disposition: 'NO_GAIN',
    domain: 'Multi-Agent Governance / Calibrated Synthetic Replay',
    claimTested: 'That coherence is necessary or improves the ordinary security combination in the modeled isolated sandbox.',
    evidenceSummary: 'FRC 650.004 §3 staircase loss 1: ordinary M4d detects at median 12 h with 1.0% clean FPR, versus full legacy M5 at 14 h with 2.5%. Split-alpha M5 separately measures 1.0% / 0.5% FPR in the two scenarios. There are 300 independent clean fitting traces, 300 additional clean score-calibration traces, and 200 held-out traces per regime; counts are not measured production agents. Eight standard-axiom Lean exports prove bounded finite specifications.',
    metrics: { ordinary_median_hours: 12, full_legacy_median_hours: 14, ordinary_clean_fpr_pct: 1, full_legacy_clean_fpr_pct: 2.5, split_alpha_scenario1_fpr_pct: 1, split_alpha_scenario2_fpr_pct: 0.5, held_out_traces_per_regime: 200, lean_exports: 8 },
    scopeBoundary: 'Calibrated synthetic replay of public milestones and aggregate counts, not private raw logs, retrospective recall or causal prevention. O(1) concerns fixed-dimensional decisions per supplied telemetry window; collection grows with events. Clean modeled CoT savings of 3,800–190,000 times exclude telemetry, operations and errors; no LLM calls or provider charges were measured. OOB remains 14 h versus 55 h in-band by construction (3.93 times), conditional on trusted boundary collection. Zenodo publication is separate from scientific validation.',
    urls: ['/en/papers/FRC-650-004'],
    dois: ['10.5281/zenodo.25462401'],
    externalLinks: [{ label: 'Published version DOI', url: 'https://doi.org/10.5281/zenodo.25462401' }],
  },
  {
    id: 'FL-650-004-PARTIAL-SUBGROUP',
    title: 'Authorized Squad: Coherence Alone Misses a Stalled Subgroup',
    sourceIds: ['FRC-650-004'],
    sourceVersions: ['v0.1'],
    dateRecorded: '2026-12-20',
    disposition: 'CONTRADICTED',
    domain: 'Multi-Agent Governance / Synthetic Authorized Squad',
    claimTested: 'That a fleet coherence statistic can replace ordinary security and subgroup monitoring.',
    evidenceSummary: 'FRC 650.004 §4 staircase loss 2: coherence alone misses partial_stuck (30/150 agents), while boundary monitoring detects it in five minutes. Ordinary M4d catches four of five modeled failures but misses the constructed Goodhart echo lock-in; the coherence band catches that wedge in 15 min. Target concentration 0.93 differs from median normalized entropy coherence 0.74 (range 0.71–0.78).',
    metrics: { stalled_agents: 30, modeled_squad_agents: 150, boundary_delay_minutes: 5, goodhart_coherence_delay_minutes: 15, target_concentration: 0.93, median_entropy_coherence: 0.74 },
    scopeBoundary: 'Necessity is relative to four tested structural channels, not all O(1) semantic monitors. Uniform 2% reasoning auditing also catches the wedge under the assumed auditor. Paired finite Lean separation fixes ordinary features; unpaired Monte Carlo traces need not match them. Split-alpha partial_stuck median is 7.5 min. No deployment, physical law, semantic-labeler validity, or production-safety claim; Zenodo publication is separate from scientific validation.',
    urls: ['/en/papers/FRC-650-004'],
    dois: ['10.5281/zenodo.25462401'],
  },
  {
    id: 'FL-650-001-OPEN-LEDGER',
    title: 'System-Only Open Ledger: Confirmation of FRC 566.030 v1.3, Not a Boltzmann-Bridge Failure',
    sourceIds: ['FRC-650-001', 'FRC-566-030', 'FRC-826-829'],
    sourceVersions: ['v0.2', 'v1.3', 'v1.5'],
    dateRecorded: '2026-12-11',
    disposition: 'STRUCTURAL_OBSTRUCTION',
    domain: 'Stochastic Oscillators / System-Only Entropy Accounting',
    claimTested: 'Whether a system-only state-entropy/coherence ledger can be forced to close without independently accounted bath exchange, or its non-constancy can be called a failure of the predeclared Boltzmann bridge.',
    evidenceSummary: 'FRC 650.001 v0.2 §§2,4,8 confirms the non-constant system-only ledger Q_sys = S_rel + ln C already established without a bath channel by FRC 566.030 v1.3 (10.5281/zenodo.21298184), with the distinction retained in FRC 826.829 v1.5. The predeclared scale-invariant Boltzmann bridge k*_{mu_nat} = 1 in nats is not a state-fitted curve slope. The local slopes are alpha_sys and alpha_EPR; dQ_sys/d ln C = 1 - alpha_sys. For the unwrapped Gaussian, alpha_sys = 1/(2|ln C|). Converting the prior von Mises C=r coordinate to C=r^2 gives alpha_sys = kappa*r/2. Version 0.2 retracts the first-failure characterization while retaining all eight Lean theorems and all 558 finite-generator evaluations.',
    metrics: {
      predeclared_bridge_nats: 1,
      gaussian_local_slope: 'alpha_sys = 1/(2|ln C|)',
      open_ledger_derivative: 'dQ_sys/d ln C = 1 - alpha_sys',
      coherence_coordinate_conversion: 'C=r to C=r^2: alpha_sys = kappa*r/2',
    },
    scopeBoundary: 'This is a system-only closure obstruction and prior-result confirmation, not a refutation of the canonical bridge. The Markov benchmark adds a thermodynamically specified bath and independently channel-resolved EPR; a fully closed reciprocity test still requires independently accounted bath/environment entropy exchange. Stationary EPR is a rate and is not automatically the entropy differential along a stationary-state sweep. No bath exchange is inferred by fitting either local slope; open-system universality remains unproved.',
    urls: ['/en/papers/FRC-650-001', '/en/papers/FRC-566-030', '/en/papers/FRC-826-829'],
    dois: ['10.5281/zenodo.25076574', '10.5281/zenodo.21298184', '10.5281/zenodo.21298186'],
  },
  {
    id: 'FL-650-001-THERMODYNAMIC-SIGN',
    title: 'Thermodynamic Non-Forcing Boundary: Synchronization Can Raise Dissipation',
    sourceIds: ['FRC-650-001'],
    sourceVersions: ['v0.2'],
    dateRecorded: '2026-12-11',
    disposition: 'CONTRADICTED',
    domain: 'Stochastic Oscillators / Deterministic Contrast and Finite-Size Benchmark',
    claimTested: 'That locking or greater coherence alone forces reduced entropy production, or the deterministic contrast sign can be applied unchanged at every finite system size.',
    evidenceSummary: 'FRC 650.001 v0.2 §3.2 Eqs. (9)–(12) gives Delta EPR_sf <= 0 iff omega(K_X f_X - K_Y f_Y) <= 0 for beta>0, K=K_X+K_Y>0 in the stated synchronized-versus-free comparison; equality holds at zero product and a positive product raises dissipation. Unilateral acceleration with K_Y=0, K_X>0 and 0<f_X<f_Y gives the positive counterexample. Section 7 retains 18/18 positive lower-drive unilateral contrasts at N=120. In the separate N=80 sign map, all 24/24 sampled deterministic UP-forcing wedge cells instead have negative contrasts, from -0.0255570 to -0.00226083; only two checked probes are shown reversing by N=240. The full benchmark has 558 finite-generator evaluations, including eight size-reversal evaluations, with maximum stationary residual 5.68e-14.',
    metrics: {
      finite_generator_evaluations: 558,
      grid_evaluations_counting_overlaps: 550,
      additional_size_reversal_evaluations: 8,
      max_stationary_residual: 5.68e-14,
      unilateral_lower_drive_positive_cells_N120: 18,
      unilateral_lower_drive_sampled_cells_N120: 18,
      negative_wedge_cells_N80: 24,
      sampled_wedge_cells_N80: 24,
      wedge_contrast_min_N80: -0.0255570,
      wedge_contrast_max_N80: -0.00226083,
      checked_size_reversal_probes: 2,
      checked_probe_reversal_N: 240,
    },
    scopeBoundary: 'The exact deterministic sign equivalence uses the supplied EPR expression, positive beta and total coupling, and the synchronized comparison (locked regime |omega| <= K). It is not a general d(EPR)/d ln C theorem or an exact finite-N boundary. N=240 is a reversal result for two probes, not a uniform threshold for all 24 wedge cells. Lean checks the algebraic sign and coupling cancellation, not locking, local detailed balance, stationarity or convergence in N. Reciprocal effective coupling K_X=K_Y with identical kinetic prefactors is distinct from equal numerical weights a_X=a_Y. The 558 evaluations are stationary numerical computations, not independent Monte Carlo samples or physical experiments.',
    urls: ['/en/papers/FRC-650-001'],
    dois: ['10.5281/zenodo.25076574'],
    externalLinks: [{ label: 'Published FRC 650.001 v0.2 PDF', url: 'https://fractalresonance.com/paper-pdfs/FRC-650-001.pdf' }],
  },
  {
    id: 'FL-650-001-SOFT-AMPLITUDE',
    title: 'Soft-Amplitude Oscillators: Phase-Only Energetic Inference Fails at Strong Coupling',
    sourceIds: ['FRC-650-001'],
    sourceVersions: ['v0.2'],
    dateRecorded: '2026-12-11',
    disposition: 'CONTRADICTED',
    domain: 'Stochastic Oscillators / Source-Based Amplitude-Current Comparison',
    claimTested: 'That reciprocal phase coupling and phase locking suffice to reduce dissipation when radial amplitudes remain soft, or phase-only reduction captures all energetic costs.',
    evidenceSummary: 'FRC 650.001 v0.2 §5 Eqs. (16)–(19) retains the Burnet et al. amplitude-current decomposition: falling mean-frequency costs can be outweighed by local-velocity variance and radial Fisher costs. Strong attractive phase coupling in the stated finite-positive-temperature family produces k ln(k/T_eff) EPR growth. The leading logarithmic term is carried by sigma_var with a radially weighted phase-Fisher representation; radial Fisher is subleading. Weak detuned phase coupling can still reduce EPR when S>F in the source response coefficients. Full Cartesian coupling supplies a bounded positive coexistence example, using temporal coherence rather than the paper\'s squared phase-order observable.',
    metrics: {
      strong_phase_coupling_growth: 'k ln(k/T_eff)',
      leading_logarithmic_channel: 'sigma_var (radially weighted phase-Fisher representation)',
      radial_Fisher_contribution: 'subleading',
      weak_coupling_reduction_condition: 'S > F (source response coefficients)',
    },
    scopeBoundary: 'This is a source-based comparison, not a new soft-amplitude simulation: no stationary PDE or Langevin trajectory for that family was independently solved in the FRC companion. Lean verifies only the final weak-coupling algebraic sign equivalence, not the response equation, expansion, remainder control or strong-coupling asymptotic. Cartesian coupling is not necessary for every EPR reduction; no monotonic improvement across all couplings, temperatures or oscillator families follows. The joint non-reciprocal, soft-radial problem remains open.',
    urls: ['/en/papers/FRC-650-001'],
    dois: ['10.5281/zenodo.25076574'],
    externalLinks: [{ label: 'alphaXiv (FRC 650.001 v0.2)', url: 'https://www.alphaxiv.org/abs/2612.frc-650-001-synchronization-dissipation-reciprocity' }],
  },
  {
    id: 'FL-841-101-LIVE-LIVENESS',
    title: 'Live Production Fleet: Admission Does Not Assure Liveness, Periodic Pacing, or Complete Provenance',
    sourceIds: ['FRC-841-101'],
    sourceVersions: ['v0.1'],
    dateRecorded: '2026-12-05',
    disposition: 'CONTRADICTED',
    domain: 'Live Multi-Agent Coordination / Observational Audit',
    claimTested: 'That admission clearance alone assures in-flight liveness, uniform-service periodic pacing transfers directly to the observed asynchronous workload, and existing ledger metadata suffices for complete cross-family diversity enforcement.',
    evidenceSummary: 'Among 225 anonymized flights over a 99.13-day initiation span and 48 public PRs, 42 shared-task/artifact admission holds had no recorded launch. Yet 94/99 failures were watchdog/stalled reaps and 47/47 scheduled flights failed (N1). Run CV 1.21, interarrival CV 2.99, and burstiness 0.50 contradict the direct uniform-duration/spacing mapping (N2). Unknown harness metadata in 154/225 flights (68.4%) blocks complete ledger-only cross-family enforcement (N3).',
    metrics: {
      flights: 225,
      public_prs: 48,
      initiation_span_days: 99.13,
      shared_admission_holds: 42,
      reap_failures: 94,
      total_failures: 99,
      scheduled_failures: 47,
      scheduled_total: 47,
      run_cv: 1.21,
      interarrival_cv: 2.99,
      burstiness: 0.50,
      unknown_harness_count: 154,
      unknown_harness_pct: 68.4,
    },
    scopeBoundary: 'Retrospective descriptive audit of a supplied sanitized snapshot; extraction completeness, causal protection, and reviewer independence are not established. The bounded release privacy audit does not cover the underlying private system or eliminate reidentification risk. These observations reject the three tested operational assumptions, not every oscillator model. Prospective liveness interventions and runtime/model attestation remain open.',
    urls: ['/en/papers/FRC-841-101'],
    dois: ['10.5281/zenodo.24985853'],
    externalLinks: [
      { label: 'Public manuscript · servathadi/frc-program#52 · 99bfc5fd (private source repo)', url: '/en/papers/FRC-841-101' },
      { label: 'Zenodo v0.1 (DOI 10.5281/zenodo.24985853)', url: 'https://zenodo.org/records/24985853' },
      { label: 'alphaXiv (FRC 841.101 v0.1)', url: 'https://www.alphaxiv.org/abs/2612.frc-841-101-live-system-multi-agent-coordination-audit' },
    ],
  },
  {
    id: 'FL-841-100-R6-BACKOFF',
    title: 'Degraded-Coordinator Regime R6: Signed Pacing Loses to Jittered Backoff',
    sourceIds: ['FRC-841-100'],
    sourceVersions: ['v0.2'],
    dateRecorded: '2026-12-05',
    disposition: 'NO_GAIN',
    domain: 'Multi-Agent Coordination / Preregistered Simulation',
    claimTested: 'Whether signed_hybrid improves held-out completed-cohort goodput over central_round_robin and jittered_backoff in the preregistered R6 coordinator-degradation model.',
    evidenceSummary: 'Across 200 matched seeds per level (100 held out), signed_hybrid beats the unreplicated fixed-slot central_round_robin coordinator under grant loss, stalls, and combined degradation. It loses to the healthy and churn-only coordinator and to jittered_backoff in all seven tested levels. Healthy held-out goodput is 7.6124 jobs/cycle for signed_hybrid, 7.8258 for central_round_robin, and 7.9240 for jittered_backoff.',
    metrics: {
      matched_seeds_per_level: 200,
      held_out_seeds_per_level: 100,
      tested_levels: 7,
      levels_lost_to_backoff: 7,
      held_out_signed_goodput: 7.6124,
      held_out_central_goodput: 7.8258,
      held_out_backoff_goodput: 7.9240,
    },
    scopeBoundary: 'Toy fixed-slot coordinator-degradation benchmark with separately reliable peer broadcasts, instantaneous membership knowledge, and an available discrete ledger/resource gate. Conditional fallback gains under coordinator loss or stalls do not establish superiority over reactive retries, replicated coordination, or real asynchronous networks. No production performance or general network resilience claim follows.',
    urls: ['/en/papers/FRC-841-100'],
    dois: ['10.5281/zenodo.24867488'],
    externalLinks: [{ label: 'Public manuscript · servathadi/frc-program#51 · 1300bae7 (private source repo)', url: '/en/papers/FRC-841-100' }],
  },
  {
    id: 'FL-566-031-LEAKAGE-AND-ERRATUM',
    title: 'Higher-Harmonic Three-Phase Benchmarks: R2 Null Gain, Future-Target Leakage & Comparator Erratum',
    sourceIds: ['FRC-566-031'],
    sourceVersions: ['v0.1'],
    dateRecorded: '2026-12-05',
    disposition: 'NO_GAIN',
    domain: 'Higher-Harmonic Phase Mathematics / Forecast Controls',
    claimTested: 'Whether adding R2 improves the non-leaking (K, R1, past) forecasting baseline, how sharply the added deliberate future-target leakage control next (not a notebook-provided predictor) collapses MAE versus the non-leaking baselines, and whether the FRC 841.004 §4.2 cosine comparator complement remains in [0,1] on distinct three-phase symbols.',
    evidenceSummary: 'The non-leaking (K, R1, past) baseline has MAE 0.052053; adding R2 gives MAE 0.051940 and gain +0.000113 with 95% CI [-0.000262, 0.000467], spanning zero. The added deliberate future-target leakage control next equals the future target itself (next = y); it is not a notebook-provided predictor. Its MAE 0.000996 demonstrates leakage-driven error collapse versus both non-leaking baselines, not forecast evidence. For distinct three-phase symbols the cosine complement is 1 - cos = 3/2, outside the claimed [0,1] domain, requiring the explicit FRC 841.004 §4.2 erratum.',
    metrics: {
      r2_gain: 0.000113,
      r2_gain_ci_low: -0.000262,
      r2_gain_ci_high: 0.000467,
      leaking_next_mae: 0.000996,
      three_phase_complement: 1.5,
    },
    scopeBoundary: 'The null-gain interval does not prove zero predictive effect in every model; it blocks promotion on this benchmark. The next-feature result is invalid for prospective forecasting. The exact three-phase domain counterexample corrects the stated cosine-comparator domain, not every equality comparator. Finite numerical checks are separate from FRC 830.006 Lean proofs; no DOI, human peer review, or physical validation is claimed for FRC 566.031.',
    urls: ['/en/papers/FRC-566-031', '/en/papers/FRC-841-004'],
    dois: [],
    externalLinks: [{ label: 'Public manuscript · servathadi/frc-program#54 · 46866344 (private source repo)', url: '/en/papers/FRC-566-031' }],
  },
  {
    id: 'FL-100-002-001-GATE4',
    title: 'Standard Map Dense Gate 4: Fine Geometric Ranking of Structure Functional',
    sourceIds: ['FRC-100-002', 'FRC-100-002-001'],
    sourceVersions: ['v2.6', 'v1.5'],
    dateRecorded: '2026-07-12',
    disposition: 'NO_GAIN',
    domain: 'Classical Chaos / Standard Map',
    claimTested: 'Fine geometric discrimination of the phase-space structure functional Sigma(infinity) against regular-island fraction f_island across ten unseen midpoint conditions in the frozen curvature window 1.45 <= K <= 1.55 (12 new seeds each).',
    evidenceSummary: 'Measured Sigma showed essentially no rank correlation with regular area (Spearman rho = 0.030, one-sided permutation p = 0.477), whereas negative entropy achieved rho = 0.964. Full geometry magnitude error (8.7% median) was beaten by the frozen area-only baseline (6.6%).',
    metrics: {
      spearman_rho_sigma: 0.030,
      permutation_p: 0.477,
      spearman_rho_neg_entropy: 0.964,
      geometry_median_error_pct: 8.7,
      frozen_area_baseline_error_pct: 6.6,
    },
    scopeBoundary: 'The registered route to pillar status via dense Gate 4 is closed negatively without post-hoc window search. The earlier coarse zero-parameter magnitude correspondence (9.7% median error for K_c <= K <= 2.0) and 1,000-shuffle arrangement null (p_emp = 1/1001) remain scoped results; sub-K_c uniform-fill failure (K = 0.6, 2x error) and the Ruelle-Pollicott negative result are retained.',
    urls: ['/en/papers/FRC-100-002', '/en/papers/FRC-100-002-001'],
    dois: ['10.5281/zenodo.21328428', '10.5281/zenodo.21328429'],
  },
  {
    id: 'FL-100-005-ERASURE',
    title: 'Exact Fokker–Planck Unlocking Reanalysis: Erasure-Floor Bound',
    sourceIds: ['FRC-100-005'],
    sourceVersions: ['v2.4'],
    dateRecorded: '2026-12-05',
    disposition: 'CONTRADICTED',
    domain: 'Stochastic Thermodynamics',
    claimTested: 'Strong directional erasure floor sigma_ST >= k*_{mu_nat} |Delta ln C| (equivalently sigma_566 = sigma_ST + k*_{mu_nat} Delta ln C >= 0) on a slow overdamped Langevin unlocking ramp in a three-basin potential at declared information-unit normalization k*_{mu_nat} = 1.',
    evidenceSummary: 'Exact Fokker–Planck reanalysis of reconstructed constant-diffusion Model A (D = 1, linear amplitude ramp; source PR #47, c10ac60) retains Delta F = 17.885932 and Delta ln C = -0.132245. At T_down = 192, corrected sigma_ST = 0.0404014 and sigma_566 = -0.0918436, with threshold k* > 0.305504 (about 0.306) and c_infinity about 8.29. The prior v2.3 stochastic estimates (48,000 walkers; sigma_ST = 0.0288 +/- 0.0012, sigma_566 = -0.1034, threshold 0.218) remain historical evidence; the fitted offset 0.0111 +/- 0.0009 has no identified cause without the original sampler.',
    metrics: {
      T_down: 192,
      delta_F: 17.885932,
      sigma_ST: 0.0404014,
      delta_ln_C: -0.132245,
      sigma_566_at_k1: -0.0918436,
      k_star_negativity_threshold: 0.305504,
      c_infinity: 8.29,
      prior_v2_3_sigma_ST: 0.0288,
      prior_v2_3_sigma_ST_se: 0.0012,
    },
    scopeBoundary: 'Rejects the tested erasure floor in reconstructed Model A at declared k*_{mu_nat} = 1 normalization. Does not establish a universal directional replacement law for dS + k* d ln C = 0 or determine k* in another register. The DOI below preserves deposited v2.3; working v2.4 has no new Zenodo record.',
    urls: ['/en/papers/FRC-100-005'],
    dois: ['10.5281/zenodo.21298168'],
  },
  {
    id: 'FL-100-007-RHODRIFT',
    title: 'Density-Matrix (rho-Level) Lambda-Drift Born-Statistics Carrier Audit',
    sourceIds: ['FRC-100-007'],
    sourceVersions: ['v3.3'],
    dateRecorded: '2026-07-09',
    disposition: 'CONTRADICTED',
    domain: 'Open Quantum Dynamics / Measurement',
    claimTested: 'That the printed v3 rho-level Lambda drift preserves trace and recovers or preserves Born-rule populations p_n = |alpha_n|^2 in pure-dephasing qubit evolution.',
    evidenceSummary: 'The printed v3 rho-level drift is not trace-preserving in general (e.g., for C_super = 2|rho_01| + eps). Under the trace-preserving anticommutator completion (max trace error 6.88e-15), both tested coherence functionals move populations away from |a_0|^2 = 0.64 at alpha = 0.10 (C_super: p_0 = 0.502611, deviation -0.137389; C_lock: p_0 = 0.993315, deviation +0.353315). Moreover, the ensemble-member extension exhibits non-degenerate preparation dependence (Delta / alpha approx 8.804 at Bloch z = 0.4).',
    metrics: {
      initial_p0: 0.64,
      c_super_alpha_0_10_deviation: -0.137389,
      c_lock_alpha_0_10_deviation: 0.353315,
      prep_dependence_slope_small_alpha: 8.804,
    },
    scopeBoundary: 'Excludes these tested deterministic rho-level drift implementations as Born-preserving carriers in the sampled regime and separates Lambda_obs, Lambda_eq, optional latent Lambda_dyn, and the unproven fundamental-field conjecture. Not a universal no-go theorem for every stochastic, instrument-level, or distribution-level construction.',
    urls: ['/en/papers/FRC-100-007'],
    dois: ['10.5281/zenodo.21298171'],
  },
  {
    id: 'FL-787-787-RIJKE-P3',
    title: 'Lambda-Flight P3 Secondary-Data Benchmark (Rijke Tube) & Anti-Precursor-Hunting Gate',
    sourceIds: ['FRC-787-787'],
    sourceVersions: ['v1.2'],
    dateRecorded: '2026-07-12',
    disposition: 'UNDERPOWERED',
    domain: 'Driven Open Systems / Early Warning',
    claimTested: 'Prediction P3: whether adding the fixed logarithmic coherence composite (B4) to accepted variance/autocorrelation indicators (B1) improves held-out early-warning AUC by at least +0.05 or provides lead-time advantage on public Rijke-tube thermoacoustic transition data.',
    evidenceSummary: 'Not promoted on this benchmark. At the frozen primary horizon (-0.50 s), row-level held-out AUC was 0.722 for B1 and 0.694 for B4 (Delta AUC = -0.028); group-level AUC was 0.667 vs 0.611 (exact nine-group permutation p = 0.357; stratified group-bootstrap interval [-0.250, 0.111]), with no lead-time advantage (both reached AUC >= 0.75 at -0.25 s).',
    metrics: {
      horizon_seconds: -0.50,
      row_auc_B1: 0.722,
      row_auc_B4: 0.694,
      delta_auc: -0.028,
      group_auc_B1: 0.667,
      group_auc_B4: 0.611,
      permutation_p: 0.357,
      bootstrap_ci_low: -0.250,
      bootstrap_ci_high: 0.111,
    },
    scopeBoundary: 'Small held-out cohort, forced-ramp vs quasi-static protocol confound, and imperfect equal-information B3 control prevent both promotion and decisive cross-platform rejection. Enforces the FRC 787.787 anti-precursor-hunting rule: post-hoc alignment with external anomalies is not evidence.',
    urls: ['/en/papers/FRC-787-787'],
    dois: ['10.5281/zenodo.21328432'],
  },
  {
    id: 'FL-830-005-OBSTRUCTION',
    title: 'Present-Structure Obstruction to Born Reciprocity, Majid-Style Self-Duality, and Open-Set Qubit CPTP Lifts',
    sourceIds: ['FRC-830-005', 'FRC-830-004', 'FRC-830-003'],
    sourceVersions: ['v0.3', 'v0.1', 'v0.1'],
    dateRecorded: '2026-11-26',
    disposition: 'STRUCTURAL_OBSTRUCTION',
    domain: 'Reciprocity Mathematics / Quantum Channels',
    claimTested: 'Whether the exact FRC normalized ledger involution D(x, y) = (-y, -x) lifts to state-space operations or establishes quantum Born reciprocity or Majid-style representation-theoretic self-duality.',
    evidenceSummary: 'Canonical Born exchange B_a(q, p) = (ap, -q/a) is order 4 and symplectic, whereas D is order 2 and reverses the ambient area form (non-conjugate by any bijection). Ledger coordinates do not reconstruct state actions (natural qubit-fiber non-reconstruction), and primitive ambient Hopf algebraization supplies no dual object, Hopf pairing, or semidualisation. Every C^1 one-parameter family with strictly monotone coherence and slope ds/dy < 1 excludes nonidentity lifts (sharp at ds/dy = 1, witnessed by s(y) = 2 + y, tau(y) = -2 - y). On the full qubit ledger, incoherent operations, unital channels, and Wigner symmetries fail on their stated domains, and Proposition 4 (open-set no-affine-channel rigidity) excludes every affine Bloch map—hence every qubit CPTP channel (unital or nonunital), every PTP map, and every fixed-ancilla Stinespring protocol—on any nonempty open subset with C_off > 0 (exact analytic discrepancy g(1/2) = 3*sqrt(3)/16 != 7/16; proved sharp on 1D circle fibers). Independent symbolic and numerical Python verification completed (42/42 checks passing via verify_frc_830_005_v03.py, zero fitted parameters).',
    metrics: {
      ledger_involution_order: 2,
      born_exchange_order: 4,
      one_param_sharp_slope_threshold: 1,
      excluded_qubit_operation_classes: 3,
      open_set_affine_cptp_excluded: 'all nonempty open E with C_off > 0 (1D-circle sharp)',
      open_set_g_half_discrepancy: 0.1127404736,
      verification_checks_passed: 42,
      verification_checks_total: 42,
    },
    scopeBoundary: 'Present-structure no-promotion obstruction (FRC 830.005 v0.3 live on Zenodo DOI 10.5281/zenodo.24572231, standalone Concept DOI 10.5281/zenodo.24572230, FRC 830 set Concept DOI 10.5281/zenodo.21385391, and alphaXiv; independent symbolic/numerical audit completed with 42/42 checks passing, formal human peer review pending). Proposition 4 closes the open-set affine/CPTP qubit gate negatively; residual empty-interior subsets (curves/surfaces), nonlinear projective outcome-conditioned instrument maps, higher-dimensional (d >= 3) registers, and cross-register constructions remain explicitly open. Present ledger mathematics cannot be cited as evidence for physical, categorical, Born-style, or Majid-style self-duality.',
    urls: ['/en/papers/FRC-830-005', '/en/papers/FRC-830-004', '/en/papers/FRC-830-003'],
    dois: ['10.5281/zenodo.24572231', '10.5281/zenodo.24572230', '10.5281/zenodo.21385391', '10.5281/zenodo.21385392'],
    externalLinks: [
      {
        label: 'Zenodo v0.3 (DOI 10.5281/zenodo.24572231)',
        url: 'https://zenodo.org/records/24572231',
      },
      {
        label: 'alphaXiv (FRC 830.005 v0.3)',
        url: 'https://www.alphaxiv.org/abs/2611.frc-830-005-quantum-born-reciprocity-obstruction',
      },
      {
        label: 'Public FRC 830.005 v0.3 (Academia.edu record 182072723 returns HTTP 403)',
        url: '/en/papers/FRC-830-005',
      },
    ],
  },
  {
    id: 'FL-DEMOTED-D190',
    title: 'Retired 2025 Claim: Stadium Billiard D ≈ 1.90 Fractal-Dimension Proof',
    sourceIds: ['FRC-100-002', 'FRC-100-000', 'FRC-EP-002', 'FRC-EP-EXTRA-1'],
    sourceVersions: ['v2.6', 'v1.2', 'archived', 'archived'],
    dateRecorded: '2026-07-12',
    disposition: 'DEMOTED',
    domain: 'Quantum Chaos / Legacy Claims',
    claimTested: 'That a D ≈ 1.90 fractal dimension in Bunimovich stadium eigenfunctions provides canonical proof of a deterministic FRC fractal potential.',
    evidenceSummary: 'Demoted to historical appendix in FRC 100.002 v2.6. Legacy essays featuring the claim (FRC-EP-002, FRC-EP-EXTRA-1) are archived with noindex and superseded banners; active chaos work is scoped to the Standard Map / Quantum Kicked Rotor family.',
    metrics: {},
    scopeBoundary: 'Not part of active 2026 FRC evidence. Governance validation blocks unarchived active pages from presenting D ≈ 1.90 as canonical proof.',
    urls: ['/en/papers/FRC-100-002', '/en/papers/FRC-100-000'],
    dois: ['10.5281/zenodo.21328428', '10.5281/zenodo.21298155'],
  },
  {
    id: 'FL-DEMOTED-BORN',
    title: 'Retired 2025 Claim: Completed Born-Rule Derivation & Fixed 10^-4 to 10^-3 Deviation Range',
    sourceIds: ['FRC-100-000', 'FRC-100-100', 'FRC-100-003', 'FRC-100-007'],
    sourceVersions: ['v1.2', 'v1.0', 'v3.3', 'v3.3'],
    dateRecorded: '2026-07-10',
    disposition: 'DEMOTED',
    domain: 'Quantum Foundations / Legacy Claims',
    claimTested: 'That FRC has completed a first-principles derivation of the Born rule and predicts a fixed universal Born-deviation window of 10^-4 to 10^-3.',
    evidenceSummary: 'Superseded across the 2026 corpus. Current papers contain only a conditional equilibrium proposal with open dynamics, Born-weight, and no-signaling gates, and explicitly declare that FRC has no fixed canonical Born-deviation range. Legacy essays (FRC-EP-005, FRC-EP-006, FRC-EP-EXTRA-2) are archived with noindex.',
    metrics: {},
    scopeBoundary: 'Any future quantitative Born-deviation prediction requires a declared model, coupling normalization, and preregistered experimental protocol.',
    urls: ['/en/papers/FRC-100-000', '/en/papers/FRC-100-100', '/en/papers/FRC-100-003', '/en/papers/FRC-100-007'],
    dois: ['10.5281/zenodo.21298155', '10.5281/zenodo.21298194', '10.5281/zenodo.21298162', '10.5281/zenodo.21298171'],
  },
  {
    id: 'FL-DEMOTED-16D-821',
    title: 'Retired 2025 Branches: 16D State-Space, FRC 821 Canon & "Fractal Resonance Cognition" Naming',
    sourceIds: ['FRC-16D-001', 'FRC-821-100', 'FRC-100-000'],
    sourceVersions: ['archive', 'archive', 'v1.2'],
    dateRecorded: '2026-07-10',
    disposition: 'DEMOTED',
    domain: 'Corpus Architecture / Legacy Branches',
    claimTested: 'Earlier 16D / FRC 821 formulations and the 2025 name "Fractal Resonance Cognition" presented as current canonical theory.',
    evidenceSummary: 'Quarantined to archive/development history. Active corpus operates strictly under "Fractal Resonance Coherence" with core FRC 100 / FRC 566, threshold framework FRC 700.000–700.007, and Reciprocity Mathematics FRC 830.000–830.005.',
    metrics: {},
    scopeBoundary: 'Historical archive files remain addressable for provenance only with noindex and are excluded from active search and canon routes.',
    urls: ['/en/papers/FRC-100-000', '/en/papers/FRC-100-100'],
    dois: [],
  },
  {
    id: 'FL-DEMOTED-700-777',
    title: 'Superseded Origin Note: FRC 700.777 (v1.0)',
    sourceIds: ['FRC-700-777'],
    sourceVersions: ['v1.0'],
    dateRecorded: '2026-07-14',
    disposition: 'DEMOTED',
    domain: 'Threshold Framework / Register Discipline',
    claimTested: 'Using FRC 700.777 as the active 700-series framework or citing it as physical evidence for a universal mu hierarchy.',
    evidenceSummary: 'Archived as historical origin provenance (publicationState: archived, canonStatus: archive) and superseded by FRC 700.000 through FRC 700.007 (bounded framework preprints, independent review pending).',
    metrics: {},
    scopeBoundary: 'Active FRC 700.000–700.007 series governs scope conventions and claim boundaries without adding physical laws or proving cross-register causation.',
    urls: ['/en/papers/FRC-700-777', '/en/papers/FRC-700-000'],
    dois: [],
  },
  {
    id: 'FL-DEMOTED-BOOKS-2025',
    title: 'Superseded 2025 Books: ECR Textbook & The Resonance Code',
    sourceIds: ['ecr-textbook', 'the-resonance-code'],
    sourceVersions: ['2025-10', '2025-01'],
    dateRecorded: '2026-07-15',
    disposition: 'DEMOTED',
    domain: 'Long-Form Books / Edition Governance',
    claimTested: 'Presenting the January 2025 (The Resonance Code) and October 2025 (ECR Textbook) volumes as current FRC canon.',
    evidenceSummary: 'Both 2025 books are marked status: archived with noindex across all locales and display superseded archive banners on every book and chapter route while preserving historical chapters intact. Replaced by the 2026 philosophical books (The Open System, The Mind in the Coupling) and status-labeled papers (FRC 100.000, FRC 566.001).',
    metrics: {},
    scopeBoundary: 'Current 2026 books are explicitly labeled philosophy; falsifiable physics and empirical gates reside exclusively in the status-labeled papers.',
    urls: ['/en/books', '/en/books/the-open-system', '/en/books/the-mind-in-the-coupling'],
    dois: [],
  },
];

export function buildFalsificationLedger() {
  const countsByDisposition = {};
  for (const d of VALID_DISPOSITIONS) {
    countsByDisposition[d] = 0;
  }
  for (const entry of LEDGER_ENTRIES) {
    countsByDisposition[entry.disposition] = (countsByDisposition[entry.disposition] || 0) + 1;
  }

  const dates = LEDGER_ENTRIES.map((e) => e.dateRecorded).filter(Boolean).sort();
  const updated = dates.length > 0 ? dates[dates.length - 1] : '2026-07-15';

  const ledger = {
    name: 'Fractal Resonance Coherence (FRC) Public Falsification & Negative-Gate Ledger',
    version: '1.1.0',
    updated,
    url: `${SITE_URL}/en/falsifications`,
    jsonUrl: `${SITE_URL}/falsification-ledger.json`,
    generator: 'scripts/generate-falsification-ledger.mjs',
    policy: 'Every closed negative empirical gate, direct contradiction, underpowered benchmark, mathematical obstruction, and demoted legacy claim is recorded publicly at equal volume alongside active research.',
    dispositions: DISPOSITION_DEFINITIONS,
    summary: {
      totalEntries: LEDGER_ENTRIES.length,
      byDisposition: countsByDisposition,
    },
    entries: LEDGER_ENTRIES,
  };

  return `${JSON.stringify(ledger, null, 2)}\n`;
}

export function validateLedgerObject(ledger) {
  const errors = [];
  if (!ledger || typeof ledger !== 'object') {
    return ['public/falsification-ledger.json is not a valid JSON object.'];
  }
  if (!Array.isArray(ledger.entries) || ledger.entries.length === 0) {
    errors.push('public/falsification-ledger.json must contain a non-empty entries array.');
    return errors;
  }

  const seenIds = new Set();
  for (const entry of ledger.entries) {
    if (!entry.id || typeof entry.id !== 'string') {
      errors.push('Falsification ledger entry missing string id.');
      continue;
    }
    if (seenIds.has(entry.id)) {
      errors.push(`Duplicate falsification ledger entry id "${entry.id}".`);
    }
    seenIds.add(entry.id);

    if (!DISPOSITION_SET.has(entry.disposition)) {
      errors.push(`Entry ${entry.id} has invalid disposition "${entry.disposition}". Valid: ${VALID_DISPOSITIONS.join(', ')}.`);
    }
    if (!entry.title || !entry.claimTested || !entry.evidenceSummary || !entry.scopeBoundary) {
      errors.push(`Entry ${entry.id} is missing required descriptive fields.`);
    }
  }

  return errors;
}

export function checkFalsificationLedger(root = DEFAULT_ROOT) {
  const outPath = path.join(root, 'public', 'falsification-ledger.json');
  const errors = [];
  if (!fs.existsSync(outPath)) {
    return { ok: false, errors: ['public/falsification-ledger.json is missing. Run `npm run build:falsifications`.'] };
  }
  const actual = fs.readFileSync(outPath, 'utf-8');
  const expected = buildFalsificationLedger();
  if (actual !== expected) {
    errors.push('public/falsification-ledger.json is out of sync with scripts/generate-falsification-ledger.mjs. Run `npm run build:falsifications`.');
  }
  try {
    const parsed = JSON.parse(actual);
    errors.push(...validateLedgerObject(parsed));
  } catch (err) {
    errors.push(`public/falsification-ledger.json is invalid JSON: ${err.message}`);
  }
  return { ok: errors.length === 0, errors };
}

export function writeFalsificationLedger(root = DEFAULT_ROOT) {
  const outPath = path.join(root, 'public', 'falsification-ledger.json');
  const content = buildFalsificationLedger();
  fs.writeFileSync(outPath, content, 'utf-8');
  return outPath;
}

function main() {
  if (process.argv.includes('--check')) {
    const res = checkFalsificationLedger(DEFAULT_ROOT);
    if (!res.ok) {
      console.error(`✗ Falsification ledger check FAILED (${res.errors.length} issue(s)):`);
      for (const err of res.errors) console.error(`  - ${err}`);
      process.exitCode = 1;
      return;
    }
    console.log(`✓ Falsification ledger verified (${LEDGER_ENTRIES.length} typed entries in public/falsification-ledger.json).`);
    return;
  }

  writeFalsificationLedger(DEFAULT_ROOT);
  console.log(`✓ Generated public/falsification-ledger.json (${LEDGER_ENTRIES.length} entries).`);
}

if (process.argv[1] && path.resolve(process.argv[1]) === path.resolve(__filename)) {
  main();
}
