---
title: "Recursive Self-Improvement (RSI)"
id: recursive-self-improvement
type: topic
author: "FRC"
date: 2027-01-01
status: published
perspective: both
lang: en
tags: [recursive-self-improvement, ai, multi-agent-systems, verification, open-systems]
abstract: "A literature map of recursive self-improvement with an FRC open-bath reading: what grounds the acceptance test, what the loop costs, and what it forgets. A diagnostic and governance lens, not a theory of AI."
question: "What keeps a recursively self-improving system from merely agreeing with itself?"
short_answer: "67 verified arXiv papers · 7 clusters · Open-bath FRC lens. A self-improvement loop needs an acceptance test it cannot rewrite at will, grounded in signal it did not generate, with its costs and rejections on record."
authorities:
  - name: "arXiv cs/0309048"
    title: "Goedel Machines: Self-Referential Universal Problem Solvers Making Provably Optimal Self-Improvements"
    url: "https://arxiv.org/abs/cs/0309048"
  - name: "arXiv 2305.17493"
    title: "The Curse of Recursion: Training on Generated Data Makes Models Forget"
    url: "https://arxiv.org/abs/2305.17493"
  - name: "arXiv 2412.02674"
    title: "Mind the Gap: Examining the Self-Improvement Capabilities of Large Language Models"
    url: "https://arxiv.org/abs/2412.02674"
answers:
  - lens: "frc"
    by: "FRC"
    role: "Diagnostic and governance lens"
    stance: "status-labeled"
    answer: "Ask of any RSI loop: what outside signal does the acceptance test consume, who may edit that test, what does one accepted improvement cost, and where do the rejections go? These are governance questions. Thermodynamic and ledger results in FRC do not prove claims about AI."
---

# Recursive Self-Improvement: the Open-Bath Lens

A system improves recursively when it changes the procedure that produces its next improvement. The literature below does this with proofs, code rewriting, self-play, synthetic data, harness edits and agent swarms. The FRC reading asks one thing of each: **where does the signal that accepts a change come from?** We call an outside source of that signal the *bath*.

**Scope of this page.** This is a diagnostic and governance lens. Under the evidence-direction rule of [FRC 700.000 §3](/en/papers/FRC-700-000), independently established results may restrict an FRC interpretation; the interpretation cannot supply missing evidence. Nothing here claims that thermodynamics proves a theory of AI, and the von Mises value $C \approx 0.6218$ is **not** a universal threshold, for AI or anything else. Each link between an external paper and an FRC record is our editorial reading.

## Closed loop and open-bath loop

![Closed self-grading RSI loop compared with an open-bath verifier-grounded loop](/media/topics/rsi-open-bath-loop.svg)

## Five structural failure modes

### 1. Closed-box crystal death and the Goodhart mirage

Training generative models on model-generated data can erase the tails of the original distribution, which is named [model collapse](https://arxiv.org/abs/2305.17493). A proxy can also be optimized away from its target: an [audit of 20 agent benchmarks](https://arxiv.org/abs/2612.39507) found that best-of-32 selection raised one model's official pass rate from 68% to 97% while its reference-oracle accuracy rose from 21% to 25%. [FRC 650.004](/en/papers/FRC-650-004) studies the swarm analogue, proxy-preserving echo lock-in, in a synthetic benchmark. There ordinary security counters win the sandbox comparison; a coherence band adds one narrow detector and has its own recorded miss.

### 2. The external verifier bath

The [Gödel machine](https://arxiv.org/abs/cs/0309048) rewrites itself only after proving the rewrite useful; the guarantee is relative to the axioms and utility it was given. For language models, one [controlled study](https://arxiv.org/abs/2412.02674) finds self-improvement largely governed by a generation-verification gap. [AlphaEvolve](https://arxiv.org/abs/2506.13131) iterates on feedback from evaluators. Our analogy is to [FRC 566.030](/en/papers/FRC-566-030), where a system-only ledger does not stay constant and no bath is modeled, and [FRC 650.005](/en/papers/FRC-650-005), where purity alone cannot bound a closed-box ledger on a declared distribution family. Neither paper proves anything about AI verifiers.

### 3. Memory plasticity, sleep and negative transfer

Persistent agents accumulate drift and stored errors; one paper argues that [agents need sleep](https://arxiv.org/abs/2611.02216) and states this as a falsifiable prediction. Memory of *why* edits were made can help: [Self-Improvement Memory](https://arxiv.org/abs/2611.18856) reports higher final scores when harness optimization continues across benchmarks and models. Transfer is not automatic. The first blind replay in [Mumega 300.001](https://zenodo.org/records/25851505), a single-case feasibility test with an out-of-domain debrief card, scored 0/15 strict catches in every arm and showed no lift.

### 4. The RSI tax and the second-order ceiling

Improvement has a bill. In one study a [bounded-note baseline matched or exceeded](https://arxiv.org/abs/2611.13524) three RSI methods, and verification was 74.8–93.6% of their self-improvement token cost. Doing better is also not the same as getting better at improving: [self-modified editors did not consistently produce better edits](https://arxiv.org/abs/2612.06167). A mathematical model of [recursive discovery](https://arxiv.org/abs/2605.15219) finds that unanchored feedback can lock onto early discoveries and that imperfect verification can accumulate invalid artifacts. The open bath is therefore not free. [FRC 650.004](/en/papers/FRC-650-004) models cheap fixed-size triage that wakes expensive audits only when needed; its savings figures are modeled and exclude collection and operations.

### 5. Liveness, two-tempo gating and swarm synchronization

A gate must be fixed somewhere. [Cadence](https://arxiv.org/abs/2612.46053) keeps the exam, seeds and promotion rule outside the coach's edit scope; [Multivac-RSI](https://arxiv.org/abs/2612.39353) puts execution behind a unified gate. Swarms add timing: [LLM agents can synchronize when they act](https://arxiv.org/abs/2612.46851). [FRC 841.100](/en/papers/FRC-841-100) studies pacing beneath discrete governance, and records that signed pacing loses to backoff in its degraded-coordinator benchmark. [FRC 841.101](/en/papers/FRC-841-101) audits a live system, where most failures were stalled reaps: admission did not guarantee liveness.

## A checklist before trusting a loop

- The acceptance test reads at least one signal the proposer did not generate, such as a proof checker, an executable test or an untouched holdout.
- The proposer cannot edit the test, the holdout or the promotion rule.
- Verification cost is counted against the measured gain.
- Rejected changes and negative results are kept, and memory is pruned.
- Stalls are detected separately from wrong answers.

Negative results retained by this program are listed in the [Falsification Ledger](/en/falsifications). The full map below is also available as [JSON](/rsi-literature-map.json).
