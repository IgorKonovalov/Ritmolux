# Principles

The rules every part of the project is held to, and the mistakes that have already shipped once.
They exist because this is **real-time audio + graphics**, where the usual "just allocate and log
it" habits cause glitches. Code comments, specs and gates cite this page; the decisions behind each
rule live in [`adrs/`](adrs/README.md).

## Cross-cutting non-negotiables

- **The audio callback is sacred.** The thread that receives capture / `visualisation_stream`
  data must never block, allocate on the heap, lock a contended mutex, log, or do file I/O.
  Hand samples to the core through a lock-free ring buffer (SPSC) and return immediately.
  An underrun is an audible click; a blocked callback is a stutter.
- **Render and audio are decoupled.** Audio arrives at the device's cadence; frames render
  at the display's. Never drive one loop directly off the other — the ring buffer is the seam.
- **Determinism where it's testable.** DSP math (FFT bins, onset envelope, beat estimate)
  is a pure function of its input window. No wall-clock reads, no unseeded randomness inside
  analysis. Visual jitter/randomness, when wanted, is explicitly seeded so a scene is reproducible.
- **The core stays source-agnostic and GPU-abstract.** No WASAPI / ScreenCaptureKit / foobar types
  in `core/`. No raw Metal/DX/Vulkan calls outside the wgpu layer. The whole point of the split is
  swappability; a leak here forfeits it.
- **The C ABI is a contract.** The `extern "C"` surface the plugin links against is versioned
  and minimal, and **[`specs/0001-c-abi.md`](specs/0001-c-abi.md) is the authority on its shape**
  — not this page. **Never restate the function roster or its size elsewhere**: a paraphrase of it
  drifted twice before being retired, because a count is falsified by every ABI change and nothing
  gates one written in prose. Changing that shape is an ADR-worthy event, not a casual edit: the
  C++ side is compiled separately, so a mismatch fails at link time or, worse, at runtime.
- **Validate at the boundary, trust inside.** Sample-rate, channel count, and buffer sizes get
  checked once where audio enters the core; the hot path downstream assumes them valid.
- **Every setting has a file, and the in-app menu edits that file.** A setting is defined by a key
  in a user-editable file — `config.toml` for the standalone and for any plugin setting,
  `settings.json` for the studio — and the settings menu, the hotkeys and the studio panels are
  **editors of that file**, never the only way to reach a value. A flag or an environment variable
  is second priority: it overrides the file for one run, it is added only where a run genuinely
  needs to override the rig, and it never writes the file. **A choice reachable only from inside a
  running window is the bug**, in whichever of the three applications it appears. Momentary view
  state — a browser filter, which preset is on screen, an A/B hold — is not a setting and owes no
  key; state that outlives the session without being a choice gets its own file (`marks.toml`).
  [ADR-0240](adrs/0240-a-setting-lives-in-a-file-and-the-menu-edits-that-file.md).
- **Lightweight is a feature.** Small binaries, few dependencies, low idle CPU/GPU. Every new
  crate is a cost — justify it. Pin direct dependencies to exact versions in `Cargo.toml`.
- **Write counts out of prose.** A sentence that says how many systems, functions or gates there
  are goes stale whether or not it is right today; say "the whole embedded set", not a number.
  `scripts/check-system-counts.mjs` gates the systems roster
  ([ADR-0202](adrs/0202-a-written-count-of-the-systems-is-refused-by-a-gate.md)).
- **A comment carries the mechanism; the decision record stays in `docs/`.** A comment states what
  the code does, the invariant it holds, the trap that would bite whoever changes it, and any
  formula or constant a reader cannot re-derive. Why an approach beat the alternative, what was
  measured, and what a threshold was argued from belong in the ADR or plan — cited by **bare
  number** (`ADR-0046`, `Plan 0045 Phase 3`), never by a relative link, which rots on the next
  `plans/done/` move and does not resolve in rustdoc anyway. Rustdoc intra-doc links stay; `rustc`
  resolves those. **No plan-relative narration** — describe the code as it is (*"the phase is
  locked, not free-running"*), never as a history (*"used to be free-running until Plan 0095"*).
  `scripts/check-comment-hygiene.mjs` gates those two mechanical classes at pre-push and in CI;
  `hygiene-allow: <reason>` in a comment escapes a false positive. Length is not gated — see
  [ADR-0127](adrs/0127-a-comment-carries-the-mechanism-and-the-decision-record-stays-in-docs.md).
  The published reader pages are the one exception: there a citation sits inside a link
  (`scripts/check-reader-prose.mjs`).

## Pitfalls to avoid

- **Don't put audio-source or platform code in `core/`.** It breaks the one abstraction the
  whole design rests on.
- **Don't allocate or block in the audio callback.** See the non-negotiables — this is the
  #1 source of real-time audio bugs.
- **Don't take an aspect ratio from an internal grid.** An internal render grid (a trail
  accumulation, a post stage's offscreen, a simulation field) is a **resolution, not a shape**:
  it is quantized and capped, so its aspect is *not* the target's, and every present is a plain
  normalized stretch. Any pass computing screen-destined geometry — a projection, a fold, a
  distance — takes its aspect from the **render target**, so the grid's own aspect cancels out.
  A `f32` aspect derived from a grid size is the bug. This has shipped twice
  ([Plan 0029](plans/done/0029-attractor-resize-cost-and-ink-followups.md) Phase 5 on the
  attractor, [Plan 0033](plans/done/0033-internal-resolution-and-preset-surface.md) Phase 6 on the
  composite), both times invisible at 1920x1080 and glaring at 1280x800 — see
  [ADR-0037](adrs/0037-internal-grid-is-a-resolution-not-a-shape.md).
- **Don't skip the ADR for cross-cutting decisions.** New dependency, C ABI change, a second
  GPU backend, a new capture mechanism → ADR, even if the edit feels small.
- **Don't implement without a plan for non-trivial work**, and don't review your own work in
  the same session that wrote it — the fresh-context review is where drift gets caught.
- **Trust `git` over stale docs.** If a plan or ADR names a module that isn't there (or vice
  versa), surface the drift rather than papering over it.
