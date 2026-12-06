# Architecture Decision Records

Numbered, append-only records of decisions that have a rejected alternative worth
remembering. Accepted ADRs are never edited in place — to change a decision, write a new
ADR that supersedes the old one and update the status here.

Rule of thumb: if you can't name an option you're *not* taking, you don't need an ADR —
you need a code comment.

**Next free number: 0274.** *(0120 was reserved for
[Plan 0111](../plans/done/0111-the-milkdrop-import-stops-washing-out.md) Phase 3 and returned to the
pool when that phase did not run, on Phase 2's stop condition. It was then claimed **twice** on
2026-08-25 by two parallel plan lanes; 0120 stayed with Plan 0112's close brief, and Plan 0106's
sidecar ADR renumbered to 0122 at its close. **0160 was then claimed twice as well**, on 2026-09-01 by Plan 0149's lane and on 2026-09-02 by Plan 0150 in the main checkout; 0160 stayed with Plan 0149, whose number is cited from Rust doc comments, and the rename ADR took 0162 at Plan 0149's close. **0181 was then claimed twice**, on 2026-09-10 by Plan 0165 in the main checkout and by Plan 0159's lane; 0181 stayed with Plan 0165, whose number is cited by bare number from `.github/workflows/ci.yml` and from `docs/design-backlog-archive.md`, which is append-only and closed, and the studio ADR renumbered to 0183. **0183 was then claimed twice in turn**, on 2026-09-10 by Plan 0159's lane and by Plan 0166 in the main checkout; 0183 stayed with Plan 0159, whose ADR was written first that morning and is cited from [spec 0003](../specs/0003-studio-control-protocol.md), from [`docs/capturing.md`](../capturing.md) and from a live backlog probe naming its filename, and Plan 0166's translation ADR renumbered to 0185 at Plan 0159's close. The sequence is dense again and nothing is held.)*

An index row is a pointer, not an abstract: the link, the title as the ADR body's `H1` writes it,
and the status. `scripts/check-index-rows.mjs` holds every row below to 320 bytes
([ADR-0116](0116-an-index-row-is-a-pointer-and-a-gate-holds-it-to-one.md)).

<!-- roster:begin cap=320 -->

| ADR  | Title                                                      | Status   |
|------|------------------------------------------------------------|----------|
| [0001](0001-rust-core-wgpu-cabi-foobar-shim.md) | Rust core, wgpu rendering, C ABI with a C++ foobar shim | accepted |
| [0002](0002-layered-preset-architecture.md) | Layered preset architecture: data + expressions + optional script | accepted (supplemented by 0020) |
| [0003](0003-c-abi-v1-surface.md) | C ABI v1 surface | accepted (extended by 0006, 0008, 0013 — the shipped surface is **v4**) |
| [0004](0004-living-behavioral-spec-layer.md) | Living behavioral-spec layer: seed two contracts, no gate, no ritual yet | accepted |
| [0005](0005-versioning-and-release-cadence.md) | App versioning: SemVer 0.x, one workspace-inherited version, cargo-release as the single bump authority run at plan close | accepted |
| [0006](0006-c-abi-v2-preset-loading.md) | C ABI v2: add a preset-loading entry point | accepted |
| [0007](0007-line-geometry-generators.md) | Line-geometry generators: a cached-build built-in category + instanced-quad line rendering | accepted |
| [0008](0008-c-abi-v3-diagnostics.md) | C ABI v3: diagnostics query + debug-overlay toggle | accepted |
| [0009](0009-glyphon-text-rendering.md) | Adopt glyphon for standalone on-canvas text (feature-gated) | accepted |
| [0010](0010-accept-gpu-driver-memory-floor.md) | Accept the DX12/wgpu driver-stack memory floor; retarget the runtime-memory NFR | accepted |
| [0011](0011-image-crate-for-capture-tooling.md) | Use the `image` crate (dev-dependency only) for headless-capture PNG I/O and golden compare | accepted |
| [0012](0012-stateful-feedback-render-system.md) | Stateful feedback render system: ping-pong offscreen simulation with a fixed-timestep accumulator (Gray-Scott first) | accepted |
| [0013](0013-c-abi-v4-render-dt.md) | C ABI v4: add lmv_render_dt (injected real dt); bump to v4 | accepted |
| [0014](0014-preset-dir-override-for-dev-iteration.md) | Preset-directory override (`LMV_PRESET_DIR`) with a shared resolver, polling over a watcher | accepted |
| [0015](0015-gpu-compute-particle-idiom.md) | GPU compute pipelines for particle scenes; the four render-idiom catalogue | accepted |
| [0016](0016-gpu-tests-opt-in-ci-scope.md) | Headless GPU-capture tests skip when no adapter is present (keep GPU out of the CI contract) | accepted |
| [0017](0017-preset-author-skill-lane.md) | A third skill lane: `preset-author` (preset content, not engine code) | accepted, extended by 0170 |
| [0018](0018-engine-wide-scene-compositing.md) | Engine-wide scene compositing: shared view transform, background pre-pass, feedback trails, and screen-space post-effects (fixed order, not a render graph) | accepted |
| [0019](0019-eased-parameters.md) | Eased (smoothed) parameters: render-layer one-pole filtering on injected `dt`, expression layer stays pure | accepted |
| [0020](0020-preset-grammar-v2-branching-functions-tempo.md) | Preset expression grammar v2: branching, math functions, a tempo variable, and soft typo warnings | accepted |
| [0021](0021-shared-palette-system.md) | Shared preset-controllable palette system: baked gradient LUT, named + custom stops, bindable modulation | accepted, superseded in part by 0151 |
| [0022](0022-build-time-preset-embedding.md) | Build-time embedding of the preset library (generated, not hand-maintained) | accepted |
| [0023](0023-golden-drift-guard-uses-frozen-fixtures.md) | The golden drift guard renders frozen per-system fixtures, not shipped presets | accepted |
| [0024](0024-cross-preset-transitions.md) | Cross-preset transitions: a two-input blend stage over the engine composite, adaptive dual-live/freeze, engine-default policy | accepted |
| [0025](0025-foobar-component-version-single-sourced.md) | Single-source the foobar component version from the workspace version (generated header) | accepted |
| [0026](0026-full-composite-coverage-fullscreen-scenes.md) | Full composite coverage: background + view transform for the fullscreen/accumulating scenes (reaction-diffusion, attractor) | accepted; extended by 0201 |
| [0027](0027-scene-rotation-constant-default-calmer-cadence.md) | Scene rotation: hold one scene by default, calmer cadence, softened drop bias | accepted |
| [0028](0028-final-stage-ink-tone-remap.md) | Final-stage duotone "ink" tone-remap (paper/ink), generalizing invert | accepted |
| [0029](0029-parametric-curve-shape-params.md) | Enrich the Maurer curve family via named shape params (radial offset + phase), not new families or a superformula | accepted |
| [0030](0030-scene-target-size-hot-path-hook.md) | Third `Scene` widening: a per-frame target-size hook; hot-path notifications are now in scope | accepted |
| [0031](0031-post-stage-trait-instantiable-composite-chain.md) | Post-composite stages behind a `PostStage` trait; the composite becomes an instantiable ordered chain | accepted (membership revised by 0032) |
| [0032](0032-ink-leaves-the-chain-blend-between-chain-and-ink.md) | Ink leaves the `PostChain`: a terminal engine post-pass, with the transition blend between chain and ink | accepted |
| [0033](0033-testing-strategy-coverage-ratchet-and-pre-push-gate.md) | Testing strategy: named tiers, a core-only coverage ratchet, and a local pre-push gate | accepted, superseded in part by 0237 |
| [0034](0034-internal-resolution-follows-the-target.md) | Internal render resolutions follow the target (quantized and capped); the reaction-diffusion **simulation** grid does not | accepted (Plan 0033; Outcome) |
| [0035](0035-asymmetric-attack-release-easing.md) | Asymmetric easing: `[smoothing]` accepts an `{ attack, release }` pair (supplements ADR-0019) | accepted |
| [0037](0037-internal-grid-is-a-resolution-not-a-shape.md) | An internal grid is a **resolution**, not a **shape**: aspect comes from the render target | accepted (Plan 0035) |
| [0036](0036-preset-reachable-spectrum.md) | Preset-reachable spectrum: a scalar `bin(x)` function, an N-element spectrum scene, and per-element evaluation as a bounded third step | accepted 2026-07-27 (Outcome) |
| [0038](0038-tag-driven-release-unsigned-universal-mac-app.md) | Distribution: a tag-driven GitHub Release carrying an unsigned, ad-hoc-signed universal macOS `.app`; standalone binaries only | accepted (Plan 0036; Outcome; extended by 0115) |
| [0039](0039-verify-easing-with-a-transient-probe-not-a-committed-clip.md) | 0039 — Verify easing with a deterministic transient probe, not a committed audio clip | accepted |
| [0040](0040-spectrum-level-curve-applies-before-the-easing.md) | The spectrum level curve applies *before* the per-element easing, and is a bindable exponent rather than a named mode | accepted (Plan 0038; Outcome) |
| [0041](0041-line-joins-are-per-endpoint-on-the-segment-instance.md) | Line joins are a per-endpoint flag on the segment instance, not a global cap rule | accepted (Plan 0039; Outcome) |
| [0042](0042-reachability-measured-on-the-expression-tree.md) | Preset reachability is measured on the expression tree, not inferred from frames; `--report` reads at two levels | accepted (Plan 0041; Outcome) |
| [0043](0043-reachability-reports-comparison-nodes.md) | Reachability reports comparison nodes, suppressed only where a `select()` already names them | accepted |
| [0044](0044-swarm-world-is-a-25d-torus-sized-from-the-target.md) | The swarm's world is a 2.5D torus sized from the render target, and additive blending is why the depth axis is nearly free | accepted, superseded in part by 0259 |
| [0045](0045-quality-tiers-floor-and-rich.md) | Quality tiers: a `Rich` tier beside the iGPU `Floor`, auto-selected with a manual pin | accepted |
| [0046](0046-linear-light-hdr-composite-bloom-tonemap.md) | The composite accumulates in linear-light `Rgba16Float`, with a bloom stage and one engine-fixed tonemap at present | accepted 2026-07-31 (Plan 0045; Outcome) |
| [0047](0047-kaleidoscope-fold-domain-disc-with-falloff.md) | The kaleidoscope folds a disc: radius clamped to the inscribed extent with a radial falloff, and a bindable fold centre | accepted 2026-07-31 (Plan 0045; Outcome) |
| [0048](0048-transformed-feedback.md) | Transformed feedback: the accumulation buffers resample the past through a bindable affine + curated-warp transform, with a selectable deposit blend | accepted (Plan 0046; Outcome) |
| [0049](0049-analysis-v2-dual-resolution-axis-normalized-bands.md) | Analysis v2: a dual-resolution low end makes the band axis truly logarithmic, and `bass`/`mid`/`treb` become normalized (with `*_raw` escapes) | accepted (Plan 0048; Outcome) |
| [0050](0050-downbeat-and-phrase-tracking-with-confidence-fallback.md) | Downbeat and phrase tracking: bar-aware time variables, gated by a measured confidence with a deterministic counter fallback | accepted (Plan 0048; Outcome) |
| [0051](0051-seeded-grammar-randomness-with-per-run-opt-in.md) | `hash(x)` and `noise(x)` in the grammar, seeded per preset; an opt-in per-run seed that capture paths always pin | accepted |
| [0052](0052-analysis-diagnostics-are-native-only.md) | The analysis diagnostics surface is native-only and does not cross the C ABI | accepted (Plan 0049; Outcome) |
| [0053](0053-plan-lanes-run-in-git-worktrees.md) | Plan lanes run in git worktrees, and a close merges main *into* the branch before fast-forwarding main | accepted, amended by 0141 (revoked by 0147), supplemented by 0182, amended by 0205; Outcome |
| [0054](0054-runtime-tier-switching-rebuilds-on-the-live-context.md) | A runtime quality-tier change rebuilds the engine's GPU resources on the live context | accepted 2026-08-04 (Plan 0050; Outcome) |
| [0055](0055-backdrop-leaves-the-post-chain.md) | The backdrop leaves the post chain: the composite carries premultiplied alpha and the backdrop is composited underneath | accepted 2026-07-31 (Plan 0045) |
| [0056](0056-additive-scenes-emit-premultiplied-alpha.md) | A scene that draws into the chain emits premultiplied alpha equal to its own coverage, and the alpha blend saturates rather than sums | accepted 2026-08-01 (Plan 0051; Outcome) |
| [0057](0057-emitter-scene-analytic-ballistics-seeded-individuation.md) | Objects that spawn, fall and die live in a new emitter scene, on analytic ballistics with seeded per-object individuation | accepted 2026-08-04 |
| [0058](0058-bind-group-layout-collisions-carry-evidence.md) | Two bind-group layouts that can be live in one frame may not share a shape unless an allowlist carries per-pair evidence | accepted 2026-08-09 (Plan 0053; Outcome) |
| [0059](0059-line-scenes-colour-along-their-generator-axis.md) | Every line scene honours the palette and colours along its own generator's axis | accepted (Plan 0054; Outcome) |
| [0060](0060-star-pattern-variants-interpolate.md) | `star_pattern` builds its rosette at a continuous contact angle, so `variant` interpolates instead of cutting | accepted (Plan 0054; Outcome) |
| [0061](0061-kaleidoscope-edge-treatment-is-a-per-preset-choice.md) | What the fold does outside its disc is a per-preset choice, selected by one stepped param inside a single pipeline | accepted 2026-08-04 (Outcome) |
| [0062](0062-clamp-occupancy-is-the-saturation-instrument.md) | Clamp occupancy is the saturation instrument, and it is a gate | accepted (Plan 0056; Outcome) |
| [0063](0063-address-the-spectrum-by-frequency.md) | A preset addresses the spectrum by frequency, not by array position | accepted — half built (Plan 0056; Outcome) |
| [0064](0064-a-capture-may-pin-the-rich-tier.md) | A capture may pin the `Rich` tier: `shot --tier` | accepted (Outcome) |
| [0065](0065-the-attractor-deposit-is-normalized-by-particle-count.md) | The attractor's additive deposit is normalized by particle count: a tier buys smoothness, not brightness | accepted (Outcome) |
| [0066](0066-a-reseed-disturbs-the-cloud-rather-than-replacing-it.md) | A reseed disturbs the cloud rather than replacing it | accepted (Outcome) |
| [0067](0067-coverage-measures-the-scene-not-the-backdrop.md) | Coverage measures the scene, not the backdrop | accepted (Outcome) |
| [0068](0068-the-projection-basis-is-a-per-family-property.md) | The 3-D projection basis is a per-family property: Lorenz renders x–z | accepted (Plan 0059) |
| [0069](0069-the-attractor-trades-sample-count-for-trace-length.md) | The attractor trades sample count for trace length: `[particles] density` and the continuous-flow streak | accepted (Plan 0059; Outcome) |
| [0070](0070-a-feedback-pass-addresses-its-own-target-in-framebuffer-space.md) | A feedback pass addresses its own target in framebuffer space | accepted (Plan 0059) |
| [0071](0071-a-numeric-test-contract-states-a-property-or-names-its-machine.md) | A numeric test contract states a property, or names the machine it was measured on | accepted, supplemented by 0172 |
| [0072](0072-the-c-abi-ships-from-its-own-crate.md) | The C ABI ships from its own crate | accepted (Outcome) |
| [0073](0073-the-windows-ci-critical-path.md) | The Windows CI critical path: the sweep gets one owner, and a shape claim stops sweeping | accepted (Outcome) |
| [0074](0074-a-ratio-against-an-in-run-control-is-not-automatically-portable.md) | A ratio against an in-run control is not automatically portable | accepted (Outcome) |
| [0075](0075-ifs-family-morphs-in-singular-value-space.md) | The IFS family is parameterized by its singular values, and morphs there | accepted (Plan 0062; Outcome) |
| [0076](0076-the-attractor-keeps-the-depth-it-already-computes.md) | The attractor keeps the depth it already computes | accepted (Outcome); amended by 0260 |
| [0077](0077-the-symmetry-stage-owns-one-coordinate-map.md) | The symmetry stage owns one coordinate map, applied at one sample | accepted 2026-08-09 (Plan 0064; Outcome) |
| [0078](0078-banding-is-a-palette-coordinate-operation.md) | Banding is an operation on the palette coordinate, not on the baked LUT | accepted 2026-08-09 (Plan 0064) |
| [0079](0079-the-mandala-interior-is-rings-of-motifs-inside-star-pattern.md) | The mandala interior is rings of motifs, and it lives inside `star_pattern` | accepted (Outcome) |
| [0080](0080-the-attractor-owns-its-level-and-bloom-thresholds-exposed-light.md) | The attractor owns its level, and the bright-pass thresholds exposed light | accepted 2026-08-05 (Plan 0066; Outcome) |
| [0081](0081-the-content-lane-lands-presets-and-architect-curates-the-set.md) | The content lane lands presets; `architect` curates the shipped set | accepted 2026-08-09 (Plan 0067; Outcome) |
| [0082](0082-the-downbeat-gate-holds-and-the-estimator-is-diagnosed-first.md) | The downbeat gate holds, and the estimator is diagnosed before it is tuned | accepted (Plan 0068; Outcome) |
| [0083](0083-in-frame-geometry-is-measured-at-the-line-renderers-draw-seam.md) | In-frame geometry is measured at the line renderer's draw seam | accepted (Plan 0069; Outcome) |
| [0084](0084-a-particle-marks-silhouette-is-a-signed-distance-function.md) | A particle mark's silhouette is a signed-distance function | accepted 2026-08-05 (Plan 0070; Outcome) |
| [0085](0085-how-much-a-scene-occludes-the-backdrop-is-one-number.md) | How much a scene occludes the backdrop is one number, at one seam | accepted 2026-08-09 (Plan 0071; Outcome); extended by 0201 |
| [0086](0086-the-backdrop-colours-through-the-preset-palette.md) | The backdrop colours through the preset's palette | accepted (Outcome) |
| [0087](0087-the-ifs-particle-carries-its-age-and-its-last-map.md) | The IFS particle carries its age and its last map, and respawns onto the attractor | accepted 2026-08-06 (Plan 0073; Outcome) |
| [0088](0088-the-ifs-colours-by-distance-from-its-own-skeleton.md) | The IFS colours by distance from its own skeleton, and the age channel is retired | accepted 2026-08-08 (Plan 0074; Outcome) |
| [0089](0089-the-library-renews-by-replacement-cohorts.md) | 0089 — The library renews by replacement cohorts, never by a delete-all reset | accepted 2026-08-09; amended by 0253 (proposed) |
| [0090](0090-a-preset-composes-two-scene-layers.md) | 0090 — A preset composes two scene layers: a per-preset join point, linear-light blend at the `over` join, per-layer scene instances | accepted 2026-08-09 |
| [0091](0091-the-animation-gate-scores-motion-against-the-figures-footprint.md) | The animation gate scores motion against the figure's own footprint | accepted 2026-08-11 (Plan 0077; Outcome) |
| [0092](0092-the-ink-remap-gains-a-contrast-exponent.md) | The ink remap gains a contrast exponent | accepted 2026-08-11 (Plan 0078; Outcome) |
| [0093](0093-attractor-tuples-are-content-with-per-tuple-framing.md) | Attractor tuples are content: a curated roster with per-tuple framing, and morph paths only where measured | accepted 2026-08-11 (Plan 0079; Outcome) |
| [0094](0094-the-backdrop-paints-a-directional-ramp.md) | The backdrop paints a directional ramp through the preset's palette | accepted 2026-08-12 (Plan 0080; Outcome) |
| [0095](0095-the-backdrop-paints-a-curved-band.md) | The backdrop paints a curved band under the scene | accepted 2026-08-12 (Plan 0081; Outcome) |
| [0096](0096-the-display-write-dithers.md) | The display write dithers, in the encoded domain, from an integer hash | accepted 2026-08-12 (Plan 0082; Outcome) |
| [0097](0097-the-downbeat-cue-is-chosen-against-per-beat-evidence.md) | the downbeat cue is chosen against per-beat evidence, not against the ladder argument | accepted 2026-08-13 (Outcome) |
| [0098](0098-the-line-renderer-draws-arcs-as-per-pixel-distance-fields.md) | the line renderer draws arcs as per-pixel distance fields | accepted 2026-08-13 |
| [0099](0099-the-show-length-horizon-is-a-spot-check-and-it-splits-in-two.md) | the show-length horizon is a spot-check, and it splits in two | accepted 2026-08-13 (Outcome) |
| [0100](0100-documentation-images-are-committed-headless-renders.md) | Documentation images are committed headless renders | accepted 2026-08-13 (Outcome) |
| [0101](0101-the-preset-docs-gain-a-tutorial-layer-rather-than-a-merge.md) | The preset docs gain a tutorial layer rather than a merge | accepted 2026-08-13 |
| [0102](0102-a-palette-coordinates-edge-is-a-per-preset-choice.md) | a palette coordinate's edge is a per-preset choice | accepted — decided, unbuilt |
| [0103](0103-the-ifs-fit-frames-a-figure-that-does-not-turn.md) | the IFS fit frames a figure that does not turn, and says so | accepted (Outcome) |
| [0104](0104-the-emitters-source-is-authorable-geometry.md) | the emitter's source is authorable geometry, and the pool can start warm | accepted (Outcome) |
| [0105](0105-the-mark-roster-becomes-a-fullscreen-distance-field.md) | The mark roster becomes a fullscreen distance field | accepted 2026-08-13 (Outcome) |
| [0106](0106-two-tone-graphics-come-from-a-multiply-layer.md) | Two-tone graphics come from a multiply layer, not a composite redesign | accepted 2026-08-13 (Outcome) |
| [0107](0107-an-authored-path-is-inline-svg-data-and-it-morphs-by-resampling.md) | An authored path is inline SVG data, and it morphs by resampling | accepted 2026-08-13 |
| [0108](0108-a-backlog-claim-about-the-repo-carries-an-executable-probe.md) | a backlog claim about the repo carries an executable probe | accepted 2026-08-15 |
| [0109](0109-the-beat-clock-counts-onsets-not-beats.md) | the beat clock counts onsets, not beats, and Layer 2 gets its own grid | accepted 2026-08-25 (Plan 0095), Outcome |
| [0110](0110-now-playing-is-a-shell-supplied-string-and-the-core-owns-the-banner.md) | Now-playing metadata is a shell-supplied string, and the core owns the banner | accepted 2026-08-16 (Outcome) |
| [0111](0111-the-shape-field-gains-a-scaled-copy-coordinate.md) | The shape field gains a scaled-copy coordinate beside its distance one | accepted 2026-08-27 (Plan 0098), Outcome |
| [0112](0112-a-blender-model-enters-as-inline-mesh-data-and-the-gpu-scatters-its-points.md) | A Blender model enters as inline mesh data, and the GPU scatters its points | proposed |
| [0113](0113-milkdrop-presets-are-translated-ahead-of-time-onto-a-warp-mesh-idiom.md) | MilkDrop presets are translated ahead of time onto a warp-mesh idiom | accepted 2026-08-16 (Outcome) |
| [0114](0114-the-engine-renders-video-offline-and-delegates-encoding.md) | The engine renders video offline and delegates encoding to a pipe | accepted 2026-08-16 (Outcome) |
| [0115](0115-the-foobar-component-is-a-released-artifact-with-a-parameterized-sdk.md) | The foobar2000 component is a released artifact, and the SDK is a build parameter | accepted 2026-08-16 (Plan 0102; Outcome) |
| [0116](0116-an-index-row-is-a-pointer-and-a-gate-holds-it-to-one.md) | An index row is a pointer, and a gate holds it to one | accepted 2026-08-16 (Plan 0105; Outcome), supplemented by 0127 |
| [0117](0117-c-abi-v6-the-host-reads-the-roster-and-selects-a-preset.md) | C ABI v6: the host reads the roster and selects a preset | accepted 2026-08-18 (Plan 0107; Outcome) |
| [0118](0118-the-milkdrop-feedback-field-quantizes-in-the-encoded-domain.md) | The MilkDrop feedback field quantizes in the encoded domain, per bundle | accepted 2026-08-17 (Plan 0108), three Outcome |

| [0119](0119-the-video-echo-blends-toward-its-copy-rather-than-adding-it.md) | The video echo blends toward its copy rather than adding it | accepted 2026-08-19 (Plan 0109) |
| [0120](0120-the-close-brief-is-a-section-of-the-plan.md) | The close brief is a section of the plan, written as the phases land | accepted 2026-08-25 (0112), amended by 0205 |
| [0121](0121-the-diffusion-filter-is-an-offline-stage-with-profiles-and-it-interpolates-its-own-stride.md) | The diffusion filter is an offline stage with profiles, and it interpolates its own stride | accepted 2026-08-25 (Plan 0106), one Outcome |
| [0122](0122-a-sidecar-tool-documents-itself-in-one-place.md) | A sidecar tool documents itself in one place, and a gate keeps its numbers from spreading | accepted 2026-08-25 (Plan 0106) |
| [0123](0123-a-flat-graphic-scene-paints-its-own-paper-and-composites-opaque-elements-in-one-pass.md) | A flat-graphic scene paints its own paper and composites opaque elements in one distance-field pass | accepted 2026-08-26 (Plan 0113), Outcome |
| [0124](0124-the-line-stroke-carries-a-solid-core-and-a-pixel-wide-edge.md) | The line stroke carries a solid core and a pixel-wide edge, and its softness is authorable | accepted 2026-08-26 (Plan 0114), Outcome |
| [0125](0125-the-live-video-out-is-a-spout-sender-fed-by-a-frame-tap.md) | The live video-out is a Spout sender fed by a headless frame tap | accepted 2026-08-30 (Plan 0115), Outcome, refined by 0146 |
| [0126](0126-the-sanity-lens-measures-departure-from-the-frames-own-ground.md) | The sanity lens measures departure from the frame's own ground, not from black | accepted 2026-08-26 (Plan 0116), Outcome; residue routed to 0128 |
| [0127](0127-a-comment-carries-the-mechanism-and-the-decision-record-stays-in-docs.md) | A comment carries the mechanism, and the decision record stays in `docs/` | accepted 2026-08-27 (Plan 0118) |
| [0128](0128-a-tonally-flat-picture-is-a-blot-only-if-it-is-also-structureless.md) | A tonally flat picture is a blot only if it is also structureless | accepted 2026-08-26 (Plan 0119), two Outcomes; completed by 0129, implemented by 0130, falsified by 0161, repaired by 0200 |
| [0129](0129-the-structural-term-is-measured-at-composition-scale-not-pixel-scale.md) | The structural term is measured at composition scale, not at pixel scale | accepted 2026-08-26 (Plan 0119), Outcome - Decision superseded by 0130, its stop condition stands |
| [0130](0130-the-structural-term-is-boundary-density-and-conditioning-the-population-is-what-made-it-work.md) | The structural term is boundary density, and conditioning the population is what made it work | accepted 2026-08-26 (Plan 0119), default floor arm falsified by 0161, re-derived by 0200 |
| [0131](0131-the-linux-standalone-captures-through-pulseaudios-simple-api.md) | The Linux standalone captures system audio through PulseAudio's simple API, on a third platform arm | accepted 2026-09-22 (Plan 0120) |
| [0132](0132-a-rate-parameter-integrates-a-phase.md) | A rate parameter integrates a phase; multiplying scene time makes an audio-bound rate a teleport | accepted 2026-08-27 (Plan 0121), Outcome, extended by 0153 |
| [0133](0133-the-band-contour-fires-where-the-ink-changes.md) | The band contour fires where the ink changes, and equality is the test | accepted 2026-08-27 (Plan 0121), Outcome |
| [0134](0134-motion-is-two-readings-and-anchoring-is-why-neither-can-be-a-threshold.md) | Motion is two readings, and anchoring is why neither can be a threshold | accepted 2026-08-27 (Plan 0121) |
| [0135](0135-every-scene-rate-integrates-through-one-shared-phase.md) | Every scene rate integrates through one shared `Phase`, and a guard asserts it | accepted 2026-08-28 (Plan 0122), extended by 0152 |
| [0136](0136-the-animation-gate-asks-its-question-in-both-readings.md) | The animation gate asks its question in both readings | accepted 2026-08-28 (Plan 0123), Outcome |
| [0137](0137-a-latch-is-render-layer-state-and-its-name-resolves-to-a-slot-at-load.md) | A latch is render-layer state, and its name resolves to a slot at load | accepted 2026-08-28 (Plan 0123) |
| [0138](0138-limited-ink-is-a-supported-palette-class-defined-at-the-draw-seam.md) | Limited ink is a supported palette class, defined at the draw seam | accepted 2026-08-28 (Plan 0123), Outcome |
| [0139](0139-the-waveform-is-levelled-at-the-analyzer-and-publishes-its-gain.md) | The waveform is levelled at the analyzer, and it publishes the gain it removed | accepted 2026-08-28 (Plan 0127) |
| [0140](0140-a-sample-budget-is-a-density-against-the-render-target.md) | An attractor's sample budget is a density against the render target, capped live and uncapped offline | accepted 2026-08-28 (Plan 0128), amended by 0195, Outcome |
| [0141](0141-one-artifact-store-serves-every-lane.md) | One artifact store serves every lane, and its config lives above the repo | accepted 2026-08-29 (Plan 0129), Outcome, superseded in part by 0147 |
| [0142](0142-the-audio-input-is-switched-live-and-the-shell-owns-the-policy.md) | The audio input is switched live, and the shell owns the policy | accepted 2026-08-28 (Plan 0130), Outcome |
| [0143](0143-the-operator-console-is-a-second-surface-and-the-shell-owns-its-meaning.md) | The operator console is a second surface on the render device, and the shell owns every pixel's meaning | accepted 2026-08-30 (Plan 0131), two Outcomes, supplemented by 0172 |
| [0144](0144-the-lighting-feed-is-a-resolved-ndi-sender-and-a-fixed-osc-telemetry-set.md) | The lighting feed is a resolved NDI sender and a fixed OSC telemetry set | accepted 2026-08-29 (Plan 0132), Outcome, superseded in part by 0145 |
| [0145](0145-the-engine-drives-the-fixtures-directly-over-art-net.md) | The engine drives the fixtures directly over Art-Net | proposed 2026-08-29 (Plan 0133), supersedes 0144 in part |
| [0146](0146-one-name-selects-the-gpu-and-each-side-matches-its-own-roster.md) | One name selects the GPU, and each side matches its own roster | accepted 2026-08-30 (Plan 0115), Outcome, refines 0125, supplemented by 0246 |
| [0147](0147-the-shared-artifact-store-is-revoked-and-the-linker-stays.md) | The shared artifact store is revoked, and the linker stays | accepted 2026-08-30 (Plan 0134), Outcome, supersedes 0141 in part |
| [0148](0148-the-cli-refuses-an-argument-no-scanner-claimed.md) | The CLI refuses an argument no scanner claimed, against one gated roster | accepted 2026-08-30 (Plan 0135) |
| [0149](0149-a-backlog-reference-is-a-bare-number-and-a-file-link.md) | A backlog reference is a bare number and a file link, never a fragment | accepted 2026-09-02 (Plan 0136), extends 0127, Outcome |
| [0150](0150-the-level-question-is-asked-in-linear-light.md) | The level question is asked in linear light, over the lit set | accepted 2026-09-01 (Plan 0137), Outcome |
| [0151](0151-palette-stops-are-authored-in-srgb-and-converted-at-load.md) | Palette stops are authored in sRGB and converted at load | accepted 2026-09-04 (Plan 0138), supersedes 0021 in part |
| [0152](0152-the-frame-delta-is-sanitized-at-the-scene-seam.md) | The frame delta is sanitized once, at the scene seam | accepted 2026-09-08 (Plan 0140; Outcome; extends 0135), amended by 0191 |
| [0153](0153-a-per-element-rate-integrates-per-element.md) | A per-element rate integrates per element | accepted 2026-09-08 (Plan 0140; extends 0132) |
| [0154](0154-the-reader-facing-docs-publish-as-a-site.md) | The reader-facing docs publish as a site, and `docs/` stays the single source | accepted 2026-09-05 (Plan 0143), Outcome; extended by 0166, 0169, 0171, narrowed by 0167 |
| [0155](0155-the-window-takes-the-adapter-and-the-preset-the-operator-names.md) | The window takes the adapter and the preset the operator names | accepted 2026-08-31 (Plan 0144), refines 0146 + 0148, amended by 0246 |
| [0156](0156-the-per-phase-gate-is-scoped-and-the-suite-is-owed-once-per-plan.md) | The per-phase gate is scoped, and the whole suite is owed once per plan | accepted 2026-08-31 (Plan 0145), extends 0033, Outcome; extended by 0204, 0205; amended by 0207 |
| [0157](0157-the-preset-sweeps-split-per-preset-and-the-phase-tier-samples-a-declared-representative.md) | The preset sweeps split per preset, and the per-phase tier samples a declared representative | accepted 2026-08-31 (Plan 0146), extends 0156, Outcome; amended by 0222 |
| [0158](0158-a-joined-end-carries-its-own-miter-length.md) | A joined end carries its own miter length, not a flag the shader expands by a half-width | accepted 2026-09-02 (Plan 0149), supersedes the geometry half of 0041, unblocked by 0160, Decision corrected before acceptance |
| [0159](0159-the-component-gets-its-own-size-cap-and-the-recipe-carries-it.md) | The component gets its own size cap, and the recipe that builds it is what carries it | accepted 2026-09-02 (Plan 0148), Outcome, amends nfr.md 4 |
| [0160](0160-the-stroke-is-measured-where-the-screen-is-isotropic.md) | The stroke is measured where the screen is isotropic, not in NDC | accepted 2026-09-02 (Plan 0149), supersedes the metric half of 0041, unblocks 0158 |
| [0161](0161-the-blot-anchor-becomes-a-defect-record-because-term-two-reads-the-fringe.md) | The blot anchor becomes a defect record, because term two reads the fringe | accepted 2026-09-02 (Plan 0149), falsifies 0130's default floor arm; superseded in part by 0200 |
| [0162](0162-the-application-is-renamed-to-ritmolux.md) | The application is renamed to Ritmolux, and the record keeps the old name | accepted 2026-09-02 (Plan 0150), Outcome |
| [0163](0163-a-long-document-carries-a-generated-contents-block.md) | A long document carries a generated contents block, and spent prose archives at the close | accepted 2026-09-04 (Plan 0151), extends 0116, extended by 0170 |
| [0164](0164-the-osc-address-root-becomes-rlx-in-one-break.md) | The OSC address root becomes `/rlx`, in one break, and `/v1` does not move | accepted 2026-09-05 (Plan 0152), extends 0144 |
| [0165](0165-dependencies-compile-without-debug-info-and-one-line-buys-it-back.md) | Dependencies compile without debug info, and one line buys it back | accepted 2026-09-07 (Plan 0153); extended by 0204 |
| [0166](0166-a-published-document-splits-into-routes-by-size.md) | A published document splits into routes by size, and a fragment map is the contract | accepted 2026-09-05 (Plan 0154), Outcome; extends 0154; extended by 0247 |
| [0167](0167-the-site-owns-its-entrance-and-the-install-page-is-the-testers-own-file.md) | The site owns its entrance, and the install page is the tester's own file | accepted 2026-09-05 (Plan 0154), narrows 0154, extended by 0169 |
| [0168](0168-the-reader-documents-address-a-reader-and-the-record-stays-a-link.md) | The reader documents address a reader, and the working record stays a link | accepted 2026-09-05 (Plan 0154), prose half landed in Plan 0155 |
| [0169](0169-the-site-is-organised-by-reader-task-and-the-readme-stops-being-a-reference.md) | The site is organised by reader task, and the README stops being a reference | accepted 2026-09-06 (Plan 0156), extends 0154 and 0167 |
| [0170](0170-a-parameters-reference-row-is-generated-from-the-declaration-the-engine-reads.md) | A parameter's reference row is generated from the declaration the engine reads | accepted 2026-09-06 (Plan 0156), Outcome; extends 0017 and 0163 |
| [0171](0171-a-diagram-is-mermaid-in-the-source-and-the-site-renders-it-at-build.md) | A diagram is mermaid in the source, and the site renders it at build | accepted 2026-09-06 (Plan 0156), Outcome; extends 0154 |
| [0172](0172-a-null-cost-measurement-names-the-witness-that-the-thing-ran.md) | A null-cost measurement names the witness that the thing ran | accepted 2026-09-06 (Plan 0147), supplements 0071 and 0143 |
| [0173](0173-a-cost-probe-takes-the-best-of-each-duration-not-the-best-difference.md) | A cost probe takes the best of each duration, not the best difference | accepted 2026-09-07 (Plan 0157), extends 0071 and 0016 |
| [0174](0174-the-art-net-path-is-verified-against-a-simulated-rig.md) | The Art-Net path is verified against a simulated rig | proposed 2026-09-08 (Plan 0133) |
| [0175](0175-the-studio-is-a-separate-application-that-never-draws-a-frame.md) | The studio is a separate application that never draws a frame, and the player stays the only renderer | accepted 2026-09-10 (Plans 0158, 0159), extends 0143, Outcome, revised by 0183 |
| [0176](0176-the-player-is-driven-over-osc-control-in-and-reports-on-its-standard-streams.md) | The player is driven over OSC control-in, and reports on its standard streams | accepted 2026-09-10 (Plan 0158), extends 0164 |
| [0177](0177-a-fourth-skill-lane-builds-the-studio.md) | A fourth skill lane, `studio-builder`, builds the studio and never touches the engine | accepted 2026-09-10 (Plan 0159), extends 0017; amended by 0188 |
| [0178](0178-the-studio-shell-conventions.md) | The studio shell conventions: three processes, a mirrored protocol, and the same security defaults as the sibling repository | accepted 2026-09-10 (Plan 0159); Outcome |
| [0179](0179-a-precondition-is-checked-at-load-or-it-is-written-down.md) | A precondition on a figure is checked at load, or it is written down | accepted 2026-09-17 (Plan 0160), extends 0107, 0111, Outcome |
| [0180](0180-a-mathematical-world-joins-a-system-as-a-family-and-a-structural-parameter-is-held.md) | A mathematical world joins a system as a family, and a structural parameter is quantized and held | accepted 2026-09-10, fully built 2026-09-11 (Plans 0161-0164), extends 0007, 0015, Outcome |
| [0181](0181-the-gate-compiles-every-feature-a-release-ships.md) | The per-push gate compiles every feature a release ships | accepted 2026-09-10 (Plan 0165); Outcome |
| [0182](0182-a-plan-lane-may-live-inside-the-repository.md) | A plan lane may live inside the repository, and a tool that enumerates from git already knows it | accepted 2026-09-10 (Plan 0165), supplements 0053 |
| [0183](0183-the-studio-drives-one-player-and-the-show-loop-is-extracted.md) | The studio drives one player, and the show loop is extracted so every mode runs it | accepted 2026-09-10 (Plan 0159), revises 0175; Outcome |
| [0184](0184-the-player-reports-what-it-loaded-and-the-studio-re-derives-nothing.md) | The player reports what it loaded, and the studio re-derives nothing | accepted 2026-09-10 (Plan 0159), extends 0176 |
| [0185](0185-the-docs-translate-a-slice-and-a-stamp-makes-staleness-visible.md) | The documentation translates a slice, and a stamp makes staleness visible | accepted 2026-09-17 (Plan 0166), extends 0154, 0167; amended by 0213 |
| [0186](0186-the-studios-player-mode-is-a-per-machine-setting.md) | The studio's player mode is a per-machine setting, and the windowless path is a peer | accepted 2026-09-11 (Plan 0167), amends 0183 |
| [0187](0187-the-preview-pipe-has-a-fixed-shape-and-names-its-true-format.md) | The preview pipe has a fixed shape and names the format it actually carries | accepted 2026-09-11 (Plan 0167), revises 0176, Outcome |
| [0188](0188-the-two-implementer-lanes-hand-off-automatically.md) | The two implementer lanes hand off to each other automatically, and every other seam stays manual | accepted 2026-09-10 (no plan), amends 0177; superseded in part by 0205; amended by 0273 |
| [0189](0189-an-edit-forks-the-preset-and-the-studio-holds-rotation.md) | An edit forks the preset on first touch, and the studio holds rotation while attached | accepted 2026-09-10 (Plan 0168), revises 0184 |
| [0190](0190-preset-toml-is-checked-by-the-loader-and-never-reformatted.md) | Preset TOML is checked by the engine's own loader and never reformatted | accepted 2026-09-13 (Plan 0169) |
| [0191](0191-a-frame-delta-is-replaced-at-every-entry-and-nothing-below-keeps-a-policy.md) | A frame delta is replaced at every entry that takes one, and nothing below keeps a policy of its own | accepted 2026-09-14 (Plan 0171; Outcome), amends 0152 |
| [0192](0192-a-preset-warning-names-its-parameter.md) | A preset warning names the parameter it is about | accepted 2026-09-14 (Plan 0172; Outcome), extends 0176 |
| [0193](0193-a-test-that-reads-the-clock-runs-alone.md) | A test that reads the clock runs alone, and the lint exemption that marks it is what selects it | accepted 2026-09-14 (Plan 0174), Outcome; extends 0173; extended by 0204, 0205 |
| [0194](0194-a-family-dependent-range-travels-in-the-schema-and-the-player-reports-the-family.md) | A family-dependent range travels in the schema, and the player reports the family | accepted 2026-09-16 (Plan 0179) |
| [0195](0195-a-low-density-is-a-trace-count-and-the-law-scales-only-a-cloud.md) | A low `density` is a trace count, and the density law scales only a cloud | accepted 2026-09-17 (Plan 0183), amends 0140 |
| [0196](0196-the-report-hears-the-musical-clock-in-a-column-of-its-own.md) | The report hears the musical clock in a column of its own, and every existing column keeps its stimulus | accepted 2026-09-15 (Plan 0182; Outcome), supplements 0134 |
| [0197](0197-the-contour-can-be-an-ink-and-the-warp-field-can-be-coloured-by-its-level.md) | The band contour can be a hard ink, and the warp field can be coloured by its own level | accepted 2026-09-17 (Plan 0184), Outcome; supplements 0133; extended by 0224 |
| [0198](0198-a-scene-advances-after-its-frames-bindings.md) | A scene advances after its frame's bindings, and a shared scene is never evaluated twice in a frame | accepted 2026-09-15 (Plan 0181), Outcome; extends 0135 |
| [0199](0199-a-converted-waveform-draws-the-sources-figure-at-the-hosts-scale.md) | A converted waveform draws the released source's figure at the scale its host renders, from a stereo pair the analyzer already receives | accepted 2026-09-16 (Plan 0180), extends 0139, Outcome; extended by 0223 |
| [0200](0200-the-flatness-conjunctions-second-term-reads-the-reference-a-role-classifier-assigns.md) | The flatness conjunction's second term reads the reference a role classifier assigns | accepted 2026-09-17 (Plan 0186), supersedes 0161 in part; extends 0128, 0129, 0130 |
| [0201](0201-a-fullscreen-scene-presents-premultiplied-over-the-backdrop.md) | A fullscreen scene presents premultiplied over the backdrop, and the chain's occlude value is the only switch | accepted 2026-09-15 (Plan 0185), extends 0026, 0085 |
| [0202](0202-a-written-count-of-the-systems-is-refused-by-a-gate.md) | A written-out count of the systems is refused by a gate, and the threshold is five | accepted 2026-09-18 (Plan 0178), Outcome; extends 0168 |
| [0203](0203-a-release-tag-is-annotated-and-origin-is-what-is-checked.md) | A release tag is annotated, and what gets checked is whether origin has it | accepted 2026-09-14 (Plan 0176), extends 0038 |
| [0204](0204-a-cheap-integration-test-shares-one-binary-and-a-test-that-needs-its-own-stays-its-own.md) | A cheap integration test shares one binary per package, and a test that needs its own binary keeps one | accepted 2026-09-15 (Plan 0177), Outcome; extends 0156, 0165, 0193 |
| [0205](0205-an-approved-plan-runs-under-a-conductor-and-every-judgement-it-cannot-make-parks-the-plan.md) | An approved plan runs under a conductor, and every judgement it cannot make parks the plan | accepted 2026-09-14 (Plan 0187), Outcome; superseded by 0273 |
| [0206](0206-a-promoted-backlog-entry-leaves-the-live-file.md) | A promoted backlog entry leaves the live file, and the ledger lives in the archive | accepted 2026-09-15, amends 0108, 0116 |
| [0207](0207-a-suite-run-the-conductor-observed-green-is-not-run-again-on-the-same-tree.md) | A suite run the conductor observed green is not run again on the same tree | accepted 2026-09-16 (Plan 0189), Outcome; superseded by 0273 |
| [0208](0208-a-patch-cli-update-runs-with-a-warning-and-every-session-proves-the-hooks-ran.md) | A patch CLI update runs with a warning, and every session proves the hooks ran | accepted 2026-09-16 (Plan 0189), amends 0205, Outcome |
| [0209](0209-a-conductor-close-repairs-the-prose-and-comments-its-findings-name.md) | A conductor close repairs the prose and comments its findings name | accepted 2026-09-16 (Plan 0189), amends 0205, Outcome; superseded in part by 0210, amended by 0216 |
| [0210](0210-a-claude-repair-is-the-owners-and-a-session-that-needs-one-parks-with-the-edit.md) | A `.claude/` repair is the owner's, and a session that needs one parks with the edit | accepted 2026-09-16 (Plan 0190); superseded by 0273 |
| [0211](0211-a-green-suite-record-serves-a-later-tree-when-no-deferred-suite-can-read-the-diff.md) | A green suite record serves a later tree when no deferred suite can read the diff | accepted 2026-09-16 (Plan 0191), amends 0207 |
| [0212](0212-a-converted-preset-gets-its-own-vertex-module-and-the-pipeline-is-chosen-not-branched.md) | A converted preset gets its own vertex module, and the pipeline is chosen rather than branched | accepted 2026-09-16 (Plan 0180), Outcome |
| [0213](0213-the-russian-slice-stays-a-section-and-gets-a-header-control.md) | The Russian slice stays a section, and gets a header control | accepted 2026-09-30 (Plan 0230), amends 0185, Outcome |
| [0214](0214-the-digest-is-a-current-state-page-and-history-is-regenerated-on-demand.md) | The digest is a current-state page, and history is regenerated on demand | accepted 2026-09-18 (Plan 0193), amends 0205; amended by 0216 |
| [0215](0215-the-analyzer-publishes-an-absolute-stereo-field.md) | The analyzer publishes an absolute stereo field, and the mono path does not move | accepted 2026-09-19, Plan 0194, extends 0199 |
| [0216](0216-a-review-finding-is-closed-by-the-owner-and-the-page-stops-carrying-it.md) | A review finding is closed by the owner, and the page stops carrying it | accepted 2026-09-19 (Plan 0195), amends 0214 + 0209 |
| [0217](0217-the-node-gate-roster-is-one-manifest-and-a-checker-holds-every-carrier-to-it.md) | The Node gate roster is one manifest, and a checker holds every carrier to it | accepted 2026-09-19 (Plan 0196) |
| [0218](0218-a-lane-makes-its-plans-preconditions-true-and-a-skipped-check-says-so.md) | A lane makes its plan's preconditions true, and a skipped check says so | accepted 2026-09-19 (Plan 0196), Outcome |
| [0219](0219-the-conductor-can-be-asked-to-finish-and-stop-and-the-ask-does-not-outlive-the-run.md) | The conductor can be asked to finish and stop, and the ask does not outlive the run | accepted 2026-09-19 (Plan 0197), amends 0205 |
| [0220](0220-the-committed-queue-stands-alone-and-a-merged-plan-is-skipped-with-a-notice.md) | The committed queue stands alone, and a merged plan is skipped with a notice | accepted 2026-09-19 (Plan 0197), amends 0205 |
| [0221](0221-the-control-path-reports-what-it-did-not-do.md) | The control path reports what it did not do | accepted 2026-09-19 (Plan 0198; Outcome), extends 0176 |
| [0222](0222-a-preset-sweeps-fixed-cost-is-paid-per-process-so-the-lever-is-the-batch.md) | A preset sweep's fixed cost is paid per process, so the lever is the batch | accepted 2026-09-19 (Plan 0199), amends 0157, Outcome |
| [0223](0223-the-figure-contract-reaches-a-custom-wave-because-the-source-applies-it-there.md) | The figure contract reaches a custom wave, because the source applies it there | accepted 2026-09-20 (Plan 0201), extends 0199 |
| [0224](0224-level-mode-gets-a-coverage-threshold-and-the-ink-class-stays-this-scenes.md) | Level mode gets a coverage threshold, and the ink class stays this scene's | accepted 2026-09-20 (Plan 0201), extends 0197 |
| [0225](0225-the-backdrop-ramp-gets-an-angular-coordinate-and-the-floor-stays-out-of-the-chain.md) | The backdrop ramp gets an angular coordinate, and the floor stays out of the chain | accepted 2026-09-20, Plan 0203, Outcome |
| [0226](0226-the-mark-roster-travels-by-blending-its-fields-and-an-integer-index-is-an-identity.md) | The mark roster travels by blending its fields, and an integer index is an identity | accepted 2026-09-20, Plan 0203, Outcome |
| [0227](0227-a-borrowed-look-is-authored-natively-and-the-reference-never-enters-the-repository.md) | A borrowed look is authored natively, and the reference never enters the repository | accepted 2026-10-01, Plan 0204, Outcome |
| [0228](0228-a-preset-mark-is-user-state-keyed-by-name-in-its-own-file.md) | A preset mark is user state, keyed by name, in its own file | accepted 2026-09-20, Plan 0205 |
| [0229](0229-the-studio-marks-a-preset-over-the-control-protocol.md) | The studio marks a preset over the control protocol, never by opening the file | accepted 2026-09-20, Plan 0205 |
| [0230](0230-thumbnails-are-rendered-by-a-subprocess-of-the-player-itself.md) | Thumbnails are rendered by a subprocess of the player itself | accepted 2026-09-26, Plan 0206, Outcome |
| [0231](0231-the-standalone-size-cap-is-re-derived-from-what-it-carries-and-the-build-reports-it.md) | The standalone's size cap is re-derived from what it carries, and the build reports it | accepted 2026-09-23, Plan 0207, amends NFR §4, Outcome |
| [0232](0232-a-presets-frame-cost-is-measured-and-reported-never-asserted.md) | A preset's frame cost is measured and reported, never asserted | accepted 2026-09-23, Plan 0207, Outcome |
| [0233](0233-a-session-allowlist-safety-claim-is-asserted-against-a-transcript.md) | A session-allowlist safety claim is asserted against a transcript, not a model | accepted 2026-09-27, Plan 0208, Outcome |
| [0234](0234-an-instruments-system-roster-is-derived-from-the-enum-the-engine-reads.md) | An instrument's system roster is derived from the enum the engine reads | accepted 2026-09-26 (Plan 0209) |
| [0235](0235-a-gallery-cards-hop-is-chosen-per-family-and-the-signal-outlasts-it.md) | A gallery card's hop is chosen per family, and the signal outlasts it | accepted 2026-09-22 (Plan 0210) |
| [0236](0236-a-diffused-render-varies-by-prompt-on-bar-boundaries-and-the-seed-stays-fixed.md) | A diffused render varies by prompt on bar boundaries, and the seed stays fixed | accepted 2026-09-28 (Plan 0212) |
| [0237](0237-the-hook-runs-cargo-only-when-the-push-moved-rust-and-serves-the-rest-from-the-ledger.md) | The hook runs cargo only when the push moved Rust, and serves the rest from the ledger | accepted 2026-09-22 (Plan 0213), supersedes 0033 in part |
| [0238](0238-a-scene-declares-a-capability-and-the-engine-stops-enumerating-kinds.md) | A scene declares a capability, and the engine stops enumerating kinds | accepted 2026-09-23, Plan 0215 |
| [0239](0239-rotation-carries-two-orders-and-the-shuffles-seed-varies-per-launch.md) | Rotation carries two orders, and the shuffle's seed varies per launch | accepted 2026-09-23 (Plan 0216) |
| [0240](0240-a-setting-lives-in-a-file-and-the-menu-edits-that-file.md) | A setting lives in a file, and the in-app menu edits that file | accepted 2026-09-20, Plan 0217 |
| [0241](0241-linux-leads-and-windows-is-a-peer.md) | Linux leads, and Windows stays a peer | accepted 2026-09-20, Plan 0218 |
| [0242](0242-the-software-reference-rasterizer-is-lavapipe-and-a-warp-claim-is-re-measured.md) | The software reference rasterizer is lavapipe, and a WARP claim is re-measured rather than renamed | accepted 2026-09-20, Plan 0218; extends 0023, 0071 |
| [0243](0243-the-reference-boxs-hardware-adapter-is-its-discrete-gpu-and-a-reading-names-it.md) | The reference box's hardware adapter is its discrete GPU, and a reading names it | accepted 2026-10-06, Plan 0218, Outcome |
| [0244](0244-the-npm-graphs-are-gated-like-the-cargo-graph-and-an-install-script-runs-by-name.md) | The npm graphs are gated like the cargo graph, and an install script runs by name | accepted 2026-09-24, Plan 0220, Outcome |
| [0245](0245-an-internal-grid-is-a-fraction-of-the-target-resolved-per-tier-and-adapter-class.md) | An internal grid is a fraction of the render target, resolved per tier and adapter class, and the sample budget counts against the grid | accepted 2026-09-26 (Plan 0223), Outcome; supplements 0034, 0140 |
| [0246](0246-the-adapter-is-a-setting-and-the-window-prefers-high-performance.md) | The adapter is a setting, not a launch constant: the window prefers high performance, a file key holds the choice, and it moves without a restart | accepted 2026-09-23, Plan 0224; amends 0155 |
| [0247](0247-the-split-recurses-and-the-ceiling-is-an-assertion-about-the-corpus.md) | The split recurses, and the ceiling is an assertion about the corpus | accepted 2026-09-24 (Plan 0225), Outcome; extends 0166 |
| [0248](0248-the-pipeline-repairs-before-it-parks.md) | The pipeline repairs before it parks: a readiness check at the front, one repair per red, and a close split from its review | accepted 2026-09-24, Plan 0226; amends 0205; amended by 0273 |
| [0249](0249-a-human-phase-may-be-owed-after-the-merge.md) | A human phase marked as not blocking the merge is owed after it, not waited for | accepted 2026-09-24, Plan 0226; amends 0205 |
| [0250](0250-the-conductor-stays-up-and-resumes-what-the-repository-shows-settled.md) | The conductor stays up, waits instead of stopping, and resumes what the repository shows settled | accepted 2026-09-24, Plan 0226; amends 0205, 0214, 0219 |
| [0251](0251-a-gated-compile-path-has-a-named-job-and-the-upstream-reading-is-advisory.md) | A gated compile path has a named job, and the upstream reading is advisory | accepted 2026-09-24, Plan 0227; generalises 0181 |
| [0252](0252-the-interfaces-look-is-declared-once-in-the-core-and-the-studios-stylesheet-is-generated-from-it.md) | The interface's look is declared once in the core, and the studio's stylesheet is generated from it | accepted 2026-09-30, Plan 0231, Outcome |
| [0253](0253-a-retirement-may-land-ahead-of-its-replacement-when-a-walk-convicts-it.md) | A retirement may land ahead of its replacement when a walk convicts it | accepted 2026-10-01, Plan 0232; amends 0089 |
| [0254](0254-the-release-artifact-count-runs-on-every-release-run-and-proves-it-refuses.md) | The release artifact count runs on every release run, and proves it refuses | proposed 2026-09-28, Plan 0214 |
| [0255](0255-a-conductor-session-writes-inside-its-lane-and-the-os-temp-directory.md) | A conductor session writes inside its lane and the OS temp directory | accepted 2026-09-29, Plan 0234, Outcome |
| [0256](0256-a-parameter-declares-its-group-and-whether-it-is-main.md) | A parameter declares its group and whether it is main | accepted 2026-09-30, Plan 0231 |
| [0257](0257-a-shared-camera-projects-3d-primitives-and-depth-of-field-is-a-per-endpoint-circle-of-confusion.md) | A shared camera projects 3D primitives, and depth of field is a per-endpoint circle of confusion | accepted 2026-10-01, Plan 0235; amended by 0260 |
| [0258](0258-a-system-takes-depth-through-one-shared-camera-block-and-its-3d-mode-forgoes-what-seg3d-does-not-draw.md) | A system takes depth through one shared camera block, and its 3D mode forgoes what `seg3d` does not draw | accepted 2026-10-02, Plan 0236; Plans 0237-0240 |
| [0259](0259-the-swarm-projects-through-the-shared-camera-in-a-frustum-shaped-torus.md) | The swarm projects through the shared camera, in a frustum-shaped torus | accepted 2026-10-06 (Plan 0239), Outcome; supersedes 0044 in part |
| [0260](0260-the-attractors-3d-families-project-through-the-shared-camera-and-perspective-retires.md) | The attractor's 3D families project through the shared camera, and `perspective` retires | accepted 2026-10-06, Plan 0240, Outcome; amends 0076, 0257 |
| [0261](0261-the-conductor-parks-only-on-what-the-owner-must-settle.md) | The conductor parks only on what the owner must settle | accepted 2026-10-01, Plan 0241; amends 0207, 0209, 0248 |
| [0262](0262-the-studio-renders-a-clip-by-piping-three-children-and-transcodes-what-the-player-cannot-read.md) | The studio renders a clip by piping three children, and transcodes what the player cannot read | accepted 2026-10-02, Plan 0247; amends 0175 |
| [0263](0263-a-3d-stroke-may-be-solid-by-a-back-to-front-sort-and-depth-cues-ride-the-shared-camera.md) | A 3D stroke may be solid by a back-to-front sort, and the depth cues ride the shared camera | accepted 2026-10-05, Plan 0248 |
| [0264](0264-a-warp-baseline-is-blessed-by-a-dispatched-ci-job-until-the-reference-moves-to-lavapipe.md) | A WARP baseline is blessed by a dispatched CI job, by name, until the reference moves to lavapipe | accepted 2026-10-06, Plan 0249 |
| [0265](0265-a-preset-ask-carries-a-request-id-and-the-player-answers-it-at-the-drain.md) | A preset ask carries a request id and the player answers it at the drain | accepted 2026-10-07, Plan 0252 |
| [0266](0266-the-maze-route-is-a-double-sweep-relaxed-on-the-gpu-against-a-frozen-snapshot.md) | The maze route is found in the quiet stretches by a double sweep on the GPU against a frozen snapshot | accepted 2026-10-07, Plan 0253, Outcome |
| [0267](0267-judging-a-preset-set-is-a-studio-session-over-an-isolated-player.md) | Judging a preset set is a studio session over an isolated player | accepted 2026-10-07, Plan 0254 |
| [0268](0268-a-3d-automaton-is-a-voxel-system-marched-as-an-emitting-absorbing-volume.md) | A 3D automaton is a voxel system marched as an emitting, absorbing volume, and its rules are a roster indexed by one held parameter | accepted 2026-10-09, Plan 0255, Outcome |
| [0269](0269-a-solid-voxel-is-lit-by-one-key-light-and-its-own-occlusion-and-its-light-blooms-like-any-other.md) | A solid voxel is lit by one key light and its own occlusion, and its light blooms like any other | accepted 2026-10-11, Plan 0256 |
| [0270](0270-a-paper-backdrop-is-painted-after-the-tonemap-and-the-scene-lies-over-it-by-coverage.md) | A paper backdrop is painted after the tonemap, and the scene lies over it by coverage | accepted 2026-10-11, Plan 0257 |
| [0271](0271-a-voxel-is-opened-by-one-section-plane-held-in-the-cubes-own-frame.md) | A voxel is opened by one section plane, held in the cube's own frame | accepted 2026-10-11, Plan 0258 |
| [0272](0272-a-solid-voxel-takes-light-from-its-neighbours-through-a-coarse-field-rebuilt-each-generation.md) | A solid voxel takes light from its neighbours through a coarse field rebuilt each generation | accepted 2026-10-11, Plan 0263 |
| [0273](0273-an-orchestrator-session-runs-approved-plans-and-the-agent-harness-lives-outside-the-repository.md) | An orchestrator session runs approved plans, and the agent harness lives outside the repository | accepted 2026-12-06 (Plan 0265); supersedes 0205, 0207, 0210; amends 0188, 0248 |
<!-- roster:end -->
