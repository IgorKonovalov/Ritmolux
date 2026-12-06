# Spec — Ring seam + DSP determinism

The behavioral contract for the seam between the audio thread and the render thread, and for the
analysis that consumes it. It states what must be true, not how it is implemented.

> **Where it lives:** `rlx-ring/` (the lock-free SPSC ring, a zero-dependency workspace member so
> Miri can gate its `unsafe`), `core/src/audio.rs` (format validation and the producer/consumer
> handles) and `core/src/dsp/` (the analysis).
> **Governing ADRs:** [0001](../adrs/0001-rust-core-wgpu-cabi-foobar-shim.md) (the core owns the
> analysis and the audio/render split),
> [0049](../adrs/0049-analysis-v2-dual-resolution-axis-normalized-bands.md) (normalization is
> analysis-layer state),
> [0050](../adrs/0050-downbeat-and-phrase-tracking-with-confidence-fallback.md) (the beat clock and
> the gated bar trio) and
> [0139](../adrs/0139-the-waveform-is-levelled-at-the-analyzer-and-publishes-its-gain.md) (the
> waveform is levelled and its divisor published).
> **How the contract got here** is at the end, under *Provenance*.

## Invariants

- The audio thread MUST NOT block, heap-allocate, lock a contended mutex, log, or do file I/O.
  It hands samples to the ring and returns. An underrun is an audible click; a blocked callback
  is a stutter. ([principles](../principles.md#cross-cutting-non-negotiables))
- The seam between audio and render MUST be the lock-free **SPSC** ring buffer — exactly one
  producer (the audio thread) and one consumer (the render thread). Neither loop is driven
  directly off the other; the ring absorbs the cadence mismatch. ([principles](../principles.md))
- The ring MUST be **data-race-free** under concurrent single-producer/single-consumer access.
  It lives in `rlx-ring` — a workspace member with **no dependencies**, so Miri can interpret its
  `unsafe` without compiling the wgpu/naga graph — and the CI `miri` job proves it on every push.
  ([Plan 0005](../plans/done/0005-miri-ring-extraction.md), `.github/workflows/ci.yml`)
- DSP analysis (FFT bins, onset envelope, tempo/BPM estimate, the band axis, the normalized
  levels, the levelled waveform trace and its published gain, the levelled left/right waveform
  pair and its own published gain, the stereo field — `balance`, `spread` and the three per-band
  balances ([ADR-0215](../adrs/0215-the-analyzer-publishes-an-absolute-stereo-field.md)) — the beat/bar clock) MUST be a
  **pure function of the input stream**: no wall-clock reads, no unseeded randomness, no ambient
  state. The same sequence of hops fed to a freshly
  constructed `Analyzer` MUST produce a bit-identical sequence of analysis frames. ([principles](../principles.md),
  "determinism where it's testable")
- **That bit-identity is scoped to one build on one machine** ([ADR-0071](../adrs/0071-a-numeric-test-contract-states-a-property-or-names-its-machine.md), [Plan 0060](../plans/done/0060-a-test-number-states-a-property-or-names-its-machine.md)). It is exactly what `analysis_is_deterministic` asserts, and it asserts it by running both analyzers in a single process. Reproduction of the *same bits* across architectures, toolchains or optimization levels is deliberately **not** claimed: `f32::sin` lowers to the platform libm and `rustfft` dispatches NEON on aarch64 where it dispatches AVX/SSE on x86_64, so identical input legitimately lands tens of ULP apart — the `macos-26-arm64` runner reads within `2e-5` relative of the x86_64 `*_raw` levels. A test that freezes measured bits is therefore a measurement pinned to its architecture, not a consequence of this invariant.
- **The unit of determinism is the stream, not the window** ([Plan 0048](../plans/done/0048-analysis-v2-and-the-retune.md) / [ADR-0049](../adrs/0049-analysis-v2-dual-resolution-axis-normalized-bands.md) + [ADR-0050](../adrs/0050-downbeat-and-phrase-tracking-with-confidence-fallback.md)).
  The `*_raw` levels and BPM still resolve from their window, but `bass`/`mid`/`treb`/`onset`,
  the `spectrum` array, the `waveform` trace and the `waveform_pair` all divide by a running peak, and
  `beat_index`/`bar_index` count, so the *same* window read at two points in a stream
  legitimately yields different frames. `waveform_gain` is that divisor made readable: it is
  history-dependent by the same mechanism, and multiplying the trace by it recovers the window's
  own absolute amplitude. `waveform_pair_gain` is the same reading for the pair, and it is a
  **second** divisor rather than a copy of the first: the mono trace is the channel average and
  the pair is tracked over the larger of the two channels, so the two differ on a panned signal
  ([ADR-0199](../adrs/0199-a-converted-waveform-draws-the-sources-figure-at-the-hosts-scale.md)). History-dependence is the contract
  here; ambient nondeterminism is still forbidden, and the distinction is what
  `analysis_is_deterministic` asserts by running the whole signal through two fresh analyzers.
  **The stereo field is the exception that proves the rule**: `balance`, `spread` and the three
  per-band balances divide by nothing — no running peak, no normalizer, no gain to publish beside
  them ([ADR-0215](../adrs/0215-the-analyzer-publishes-an-absolute-stereo-field.md)). `balance` and
  `spread` are taken from the hop's own two channels and are therefore pure functions of that hop
  alone; the three per-band balances resolve from the same short window the bands do, so they see
  what that window sees and nothing further back. What all five share is that no track and no
  history can make `0` mean anything but centred.
- Any visual jitter or randomness, when wanted, MUST be **explicitly seeded** so a scene is
  reproducible from its seed. ([principles](../principles.md))
- Sample rate, channel count, and buffer size MUST be validated once where audio enters the
  core; the hot DSP path downstream trusts them. ([principles](../principles.md), "validate at the boundary")

## Scenarios

- WHEN the audio thread receives a block of PCM frames THEN it writes them into the ring and
  returns without allocating or locking; the render thread reads them on its own cadence.
- WHEN the render thread consumes faster than the audio thread produces (ring empties) THEN the
  consumer gets "no new data" and reuses the last analysis — it does not block the producer.
- WHEN the producer outruns the consumer (ring fills) THEN the overflow policy is applied at the
  ring (oldest samples dropped) rather than blocking the audio thread.
- WHEN a fixed sine-wave window is fed to the FFT path THEN the spectrum places energy in the
  expected bin(s) deterministically — the same window always yields the same bins (the
  behavioral claim the DSP tests defend).
- WHEN the same audio window is analyzed twice THEN the onset envelope, tempo/BPM estimate, and
  band energies are bit-for-bit identical (no wall-clock, no unseeded RNG in the path).
- WHEN `cargo +nightly miri test -p rlx-ring` runs (the CI `miri` job, [Plan 0005](../plans/done/0005-miri-ring-extraction.md)) THEN the SPSC
  ring's cross-thread test reports no undefined behavior.

## Known gaps / honest nulls

- ~~**Nothing crosses the whole seam in a test.**~~ **Closed** by
  [Plan 0032](../plans/done/0032-testing-strategy-e2e-coverage-and-pre-push.md) Phase 1
  ([ADR-0033](../adrs/0033-testing-strategy-coverage-ratchet-and-pre-push-gate.md)):
  `core/tests/suite/chain.rs` pushes synthetic PCM into a real `audio::intake` pair in
  capture-callback-sized bursts, drains it through `pop_samples`, feeds a real `Analyzer` and
  renders — so the ring-to-pixels claim above is assertion, not architecture. What that suite
  still does **not** cover is the **standalone's own** drain loop, which is shell code outside
  `core`.
- This spec does not contract the *tempo estimator's accuracy* (how close BPM is to ground
  truth) — only its **determinism**. Better tempo tracking is a named later roadmap item.
- The overflow/underrun policy is stated behaviorally here; the exact capacity (~100 ms at
  48 kHz per the ring's sizing) and drop mechanics live in `core/src/audio.rs`.

## Provenance

How this contract reached its current shape. None of it is a rule — the invariants above are — and
it is here so a reader who wants the history has it in one place rather than in the header.

**Reconciled 2026-08-28**, through five plans:

- **[Plan 0005](../plans/done/0005-miri-ring-extraction.md)** extracted the ring into `rlx-ring` and put the Miri UB gate in CI.
- **[Plan 0032](../plans/done/0032-testing-strategy-e2e-coverage-and-pre-push.md)** gave the ring-to-analyzer-to-renderer seam a test.
- **[Plan 0048](../plans/done/0048-analysis-v2-and-the-retune.md)** brought analysis v2 — the dual-resolution axis, running normalization and the
  beat/downbeat clock — which is what moved the determinism invariant from *window* to *stream*.
- **[Plan 0060](../plans/done/0060-a-test-number-states-a-property-or-names-its-machine.md)** scoped the bit-identity clause to one build on one machine, after a frozen-literal
  test read as though cross-architecture reproduction followed from it.
- **[Plan 0127](../plans/done/0127-the-picture-stops-depending-on-the-volume-slider.md)** brought the waveform into the levelled outputs, so the trace is history-dependent
  too and publishes its divisor.
