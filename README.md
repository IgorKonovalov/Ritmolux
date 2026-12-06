# Ritmolux

[![CI](https://github.com/IgorKonovalov/Ritmolux/actions/workflows/ci.yml/badge.svg)](https://github.com/IgorKonovalov/Ritmolux/actions/workflows/ci.yml)
[![License: MIT OR Apache-2.0](https://img.shields.io/badge/license-MIT%20OR%20Apache--2.0-blue.svg)](#license)
[![Release](https://img.shields.io/github/v/release/IgorKonovalov/Ritmolux)](https://github.com/IgorKonovalov/Ritmolux/releases)

![A neon kaleidoscopic mandala: a deep violet eight-lobed core ringed by cyan and magenta
petals, with pale swept arcs opening outward into black](docs/images/hero.png)

A lightweight, real-time music visualizer built around one **shared Rust core** that turns a
stream of PCM audio samples into GPU-rendered visuals. Two frontends consume that core:

- **Standalone app** (Windows, macOS and Linux) — pure Rust (`winit` + `wgpu`), fed by the OS's
  system-audio capture.
- **foobar2000 plugin** (Windows-first) — a thin **C++ shim** over the core's **C ABI**, fed by
  foobar's own `visualisation_stream` (no loopback needed on that path).

The core is **source-agnostic**: it takes interleaved/mono PCM frames and does not care whether
they came from loopback capture or foobar. That single abstraction is what lets one visual
codebase serve both frontends.

| | | |
|---|---|---|
| [![A luminous sea-green rosette of fine particle filaments on black](docs/images/gallery/attractor.png)](docs/preset-guide.md) | [![A radial spectrum readout: coloured spokes radiating from a dark centre](docs/images/gallery/spectrum.png)](docs/preset-guide.md) | [![A bold gold rose window of nested twelve-pointed stars](docs/images/gallery/star_pattern.png)](docs/preset-guide.md) |
| `attractor` | `spectrum` | `star_pattern` |

Every built-in rendering system is driven by editable text presets —
**[see them, and how to write one](docs/preset-guide.md)**.

**Documentation site: [igorkonovalov.github.io/Ritmolux](https://igorkonovalov.github.io/Ritmolux/)**
— the same documents this repository holds, with search, plus a
[gallery](https://igorkonovalov.github.io/Ritmolux/gallery/) of one frame from every
preset that ships.

> Every picture in this repository is a **headless render of the engine**, captured by the `shot`
> CLI under a synthesized audio clip — not a screenshot of the application window. There is no
> picture anywhere of the preset browser, the settings menu or the `F3` overlay.

> **Status: pre-1.0, in active development.** Both frontends run **and both ship**: the standalone
> app renders live system audio on Linux through PipeWire and on Windows through WASAPI loopback
> (and ships for macOS beside them), and the foobar2000 component links the core's C ABI
> and is attached to every `v*` tag since `v0.70.0`. The preset format and the C ABI may still
> change between releases — stability begins at 1.0.0. See [`docs/plans/`](docs/plans/) for what's
> in flight.

## Download

Prebuilt binaries are attached to each tag on the
[Releases page](https://github.com/IgorKonovalov/Ritmolux/releases). One archive per artifact, each
carrying a `READ-ME-FIRST.txt`:

| Archive | What's in it |
|-----|--------------|
| `ritmolux-…-macos-universal.zip` | `Ritmolux.app` — universal (Apple Silicon + Intel), **macOS 13+** |
| `ritmolux-…-windows-x64.zip` | `ritmolux.exe` — Windows x64 |
| `ritmolux-…-linux-x64.tar.gz` | `ritmolux` — Linux x86_64, **Ubuntu 24.04 or newer**, needs PipeWire or PulseAudio |
| `ritmolux-…-foobar2000-component.zip` | `foo_ritmolux.fb2k-component` — foobar2000 v2, **x64 only** |
| `ritmolux-studio-…-macos-universal.zip` | `Ritmolux Studio.app` — the editor, universal, **macOS 13+** |
| `ritmolux-studio-…-windows-x64.zip` | `Ritmolux Studio.exe` — the editor, Windows x64 |

The standalone archives also carry a reference copy of the presets. There is no Linux studio.

The **studio** is the window where you change what the visualizer draws while it is drawing it: it
starts a player and edits a preset live. Each studio zip carries its own copy of that player, so it
is the download you take *instead of* the standalone app rather than beside it — and
[`packaging/studio/READ-ME-FIRST.md`](packaging/studio/READ-ME-FIRST.md) is the file that ships
inside it, with the rest. It is much younger than the player it drives.

Every one of them is **unsigned**, so each host objects once. On Windows, SmartScreen says "Windows
protected your PC" → More info → Run anyway. On macOS, the app is ad-hoc signed only, so either
right-click it and choose **Open**, or strip the quarantine attribute first:

```sh
xattr -dr com.apple.quarantine Ritmolux.app
```

The macOS build then asks for the **Screen Recording** permission — that is the only first-party
way to tap system audio — and needs a **relaunch** after you grant it. The Linux build is a
tarball: unpack it and run `./ritmolux`; it hears the default output's monitor through PipeWire's
or PulseAudio's server, and will not start at all without `libpulse.so.0`. Releases are marked
prerelease while the app is `0.x`. The `READ-ME-FIRST.txt` in each archive has the rest.

### The foobar2000 component

Unzip, then in foobar2000: **File → Preferences → Components → Install…**, pick
`foo_ritmolux.fb2k-component`, **Apply**, and let it restart. Open it from **View → Light Music
Visualizer**, or dock it into the layout as a *Playback visualisation* element. `Space` cycles
scenes; **right-click** for the menu: **Preset ▸** picks one by name (the choice is remembered
across restarts), **Reload presets** picks up a file you just dropped into the preset folder, and
**Open presets folder** takes you there.

It needs **64-bit foobar2000 v2 on Windows** — there is no 32-bit build and no macOS component
([ADR-0001](docs/adrs/0001-rust-core-wgpu-cabi-foobar-shim.md); the SDK is Windows-centric). A
32-bit install will simply not list it.

Because it reads what foobar2000 is already decoding, there is no audio capture to permit and no
output device to route — it is the path with the fewest ways to go wrong. If you run both, the
component and the standalone app **share one preset folder**, so a preset edited in either shows
up in both — the standalone hot-reloads it on save, the component on **Reload presets**.

## Architecture

Two frontends over one shared Rust engine. The standalone app taps OS loopback audio; the
foobar2000 component is handed samples by the player it lives in. Neither fact reaches the engine —
it takes PCM frames and does not know where they came from, which is what lets one visual codebase
serve both. The seam between audio and picture is a **lock-free ring buffer**: audio arrives at the
device's cadence, frames render at the display's, and neither loop drives the other.

**[How it works](https://igorkonovalov.github.io/Ritmolux/engine/how-it-works/)** has the diagram,
and what happens to a sample on its way to a shape on screen. The same split, told from the
outside as one story — why a single engine serves two players, and what that bought — is
**[Ritmolux: one core, two frontends](https://igorkonovalov.github.io/projects/2026/09/10/ritmolux_one_core_two_frontends/)**
on the author's blog.


## Repository layout

```
core/                # Rust library crate — the shared brain: DSP + render engine + scenes.
                     #   Native Rust API (standalone) + C ABI (foobar plugin). No audio-source code.
core-cabi/           # The C ABI and nothing else — the only crate emitting a cdylib/staticlib,
                     #   plus include/rlx_core.h. Outside `default-members`, so a bare `cargo build`
                     #   never emits it; `--workspace` and `-p rlx-core-cabi` do. See ADR-0072.
rlx-ring/            # The lock-free SPSC ring, split out zero-dependency so Miri can check it in CI.
standalone/          # Rust binary + lib — winit window, wgpu surface, loopback capture, the shot example.
plugin-foobar/       # C++ shim: foobar2000 SDK integration, links the core's C ABI. Windows-first.
studio/              # The Electron studio (ADR-0175, ADR-0178): a third application that edits a
                     #   preset by driving the player and never draws a frame itself. TypeScript
                     #   only; nothing shipped depends on it, and no cargo command builds it — but
                     #   a `v*` tag ships it as two more zips, each carrying a player inside.
milkconv/            # The MilkDrop `.milk` -> preset converter (ADR-0113, Plan 0100). Never ships,
                     #   nothing shipped depends on it, so it is outside `default-members` too.
presets/             # The curated preset library (*.toml) — embedded at build time, seeded on first run.
                     #   schema/ and preset.schema.json are GENERATED editor schemas, selected per file
                     #   by the generated root .taplo.toml (ADR-0190). Never embedded, never shipped.
scripts/             # Repo maintenance: the Node gates the pre-push hook and CI's `links` job
                     #   run (see "Developing" below), plus check-site-links.mjs and
                     #   check-site-routes.mjs, which run in neither because they
                     #   need a built site — both live in the Pages workflow. Among the gates,
                     #   check-release-tag.mjs reads the current version's annotated tag: offline at
                     #   pre-push, `--remote` against origin in CI on main, and at the close; and
                     #   check-translations.mjs reads every `.ru.md`'s `translated-from` stamp,
                     #   failing on a missing one and reporting drift as an advisory (ADR-0185); and
                     #   check-system-counts.mjs refuses a written-out count of the systems outside
                     #   the dated records, because a count goes stale whether or not it is right
                     #   today (ADR-0202).
                     #   And scripts/fixtures/ seeded bite checks. scripts/README.md says which
                     #   gate runs where, and names every .mjs that is not a gate.
tools/               # Developer tooling. Neither half is a cargo crate, and neither ever ships.
├── sd-filter/       #   Python sidecar for the diffusion-filter pass (ADR-0122).
└── conductor/       #   Zero-dependency Node that runs approved plans from a committed queue
                     #   through headless `claude -p` sessions in worktree lanes to a
                     #   fast-forwarded main, and never pushes (ADR-0205). It refuses to start
                     #   without the gitignored local.json of spend caps. Its README is the
                     #   operator guide; state/ and digest.md are the runtime record.
site/                # The documentation site: an Astro Starlight front end publishing the
                     #   reader-facing subset of docs/ with search, at igorkonovalov.github.io/Ritmolux/.
                     #   Never shipped. `docs/` stays the single source — it is read in place, never
                     #   copied, and links are rewritten at build time. See ADR-0154.
packaging/           # What a `v*` tag ships, one recipe per artifact, each doing its own verification
                     #   so a local run is held to CI's bar: macos/bundle.sh (build, lipo, sign, zip,
                     #   verify), linux/stage.sh (build, stage, tar, verify), foobar/ (fetch the
                     #   pinned SDK, build, stamp, package, verify) and studio/ (the same recipe per
                     #   platform for the studio zip).
                     #   Plus the READ-ME-FIRST.md testers get in each archive. See ADR-0038,
                     #   ADR-0115, ADR-0131.
docs/
├── running.md       # What the app does once it is open: keys, menus, console, tiers, displays.
├── configuration.md # Every flag, environment variable and config.toml key, with defaults and precedence.
├── developing.md    # Building from a checkout, and every step the pre-push gate runs.
├── nfr.md           # Quantified v1 non-functional requirements (the numbers behind "lightweight").
├── principles.md    # The cross-cutting non-negotiables and known pitfalls every change is held to.
├── preset-guide.md  # START HERE for presets: the illustrated entrance — the systems, one
│                    #   picture each, and the loop you work in.
├── preset-tuning-walkthrough.md  # One preset tuned over five steps, with the picture AND the
│                    #   --report row that changed at each one.
├── presets.md       # Preset authoring guide: the expression language, loading, and where files live.
├── preset-palettes.md  # The colour surface: built-in palettes, custom stops, the A/B crossfade.
├── how-it-works.md  # The explanation: two frontends, one engine, what happens each frame.
├── embedding.md     # Embedding the core in another host: the C ABI lifecycle, walked through.
├── capturing.md     # Headless capture: the shot CLI, --render (video), and the --stream video-out.
├── testing.md       # The core/tests/ visual-QA harness and what a green gate is evidence of.
├── milkdrop-conversion.md  # Reading what milkconv produced, and judging it.
├── releasing.md     # The version-bump / release procedure (one bump per plan close).
├── on-device-validation.md  # The manual checklist for what CI cannot run: real GPUs, live loopback,
│                    #   and installing the foobar2000 component (no runner can load foobar2000).
├── design-backlog.md  # Captured friction not yet promoted to an ADR or a plan (…-archive.md holds retired entries).
├── roadmap-visual-richness.md  # The visual-capability roadmap the recent plans are sequenced against.
├── generative-techniques-catalogue.md  # The technique survey behind the scene families.
├── content-brief.md # What the shipped preset set is for — the curation brief behind the library.
├── diffusion-filter.md  # The diffusion filter's cost figures, held to one page by a gate (ADR-0122).
├── images/          # The committed documentation renders — stills from scripts/docs-shots.mjs,
│                    #   the demo clip and social preview from scripts/docs-clip.mjs.
├── examples/        # Teaching presets for the guide + walkthrough. Never shipped, never seeded.
├── adrs/            # Architecture Decision Records + rejected alternatives. Append-only.
├── specs/           # Living behavioral contracts per core subsystem (C ABI, ring/DSP determinism).
└── plans/           # Phased implementation plans (what's in flight); done/ holds completed plans.
```

The per-system parameter tables live in [`presets/README.md`](presets/README.md), beside the
preset files they document.

Running an approved plan with nobody at the keyboard is the conductor's job, and
[`tools/conductor/README.md`](tools/conductor/README.md) is its operator guide: the first run, the
commands, what to read the next morning, and how it stays safe.

A Russian slice publishes beside the English: `docs/running.ru.md`, `docs/how-it-works.ru.md` and
three of the `packaging/*/READ-ME-FIRST.md` (Windows, macOS and the foobar2000 component). Each carries a `translated-from` stamp naming the
commit it was made from, so staleness is visible rather than assumed
([ADR-0185](docs/adrs/0185-the-docs-translate-a-slice-and-a-stamp-makes-staleness-visible.md)).

## Running it

From a source checkout, `cargo run -p standalone --release` builds and launches `ritmolux`. **It
captures whatever is already playing** — WASAPI loopback on Windows, ScreenCaptureKit on macOS, the
default sink's monitor through PulseAudio's protocol on Linux — so start some music, and the
visuals react. A Linux build needs pkg-config and libpulse's headers.

| Key       | Action                                                      |
|-----------|-------------------------------------------------------------|
| `?`       | The help sheet: every key, for wherever you are             |
| `Space`   | Next preset — dissolves (and restarts the auto-rotate timer) |
| `A`       | Toggle auto-rotate on/off (off by default)                  |
| `R`       | Switch the rotation order — shuffled (default) or alphabetical |
| `L`       | Switch what rotation draws from — the whole library or your favourites |
| `Tab`     | Open/close the preset browser                               |
| `S`       | Open/close the settings menu                                |
| `C`       | Open/close the operator console on a second display         |
| `[` / `]` | Drop / raise the quality tier live                          |
| `F`       | Toggle fullscreen                                           |
| `D`       | Cycle to the next display/monitor                           |
| `F3`      | Toggle the diagnostics overlay                              |

That table is the one operator fact this file keeps, because a stranger should learn `Space` without
leaving. Everything else it used to carry now lives on the documentation site, which has search:

- **[Running the app](https://igorkonovalov.github.io/Ritmolux/use/running/)** — the two menus, the
  operator console, the now-playing banner, quality tiers, displays.
- **[Configuration](https://igorkonovalov.github.io/Ritmolux/use/configuration/)** — every flag,
  every environment variable, every `config.toml` key with its default, the precedence between
  them, and the OSC address table.

## Design principles

This is real-time audio + graphics, so a few rules are non-negotiable:

- **The audio callback is sacred.** The capture / `visualisation_stream` thread never blocks,
  allocates, locks, or logs — it hands samples to the core through the ring buffer and returns.
- **The core stays source-agnostic and GPU-abstract.** No WASAPI / ScreenCaptureKit / foobar
  types in `core/`; no raw Metal/DX/Vulkan outside the wgpu layer. Swappability is the point.
- **Determinism where it's testable.** DSP math is a pure function of its input window; visual
  randomness, when wanted, is explicitly seeded.
- **The C ABI is a versioned contract**, and [`docs/specs/0001-c-abi.md`](docs/specs/0001-c-abi.md)
  is the authority on its shape — not this list, which paraphrased five functions long enough for
  the real surface to outgrow the paraphrase. A count written here is falsified by every ABI
  change and nothing gates one written in prose. Changing that shape is an ADR-worthy event.
- **Lightweight is a feature.** Small binaries, few dependencies, low idle CPU/GPU.

## Presets

Visuals are driven by **presets** — small TOML files that bind a built-in
rendering system's parameters to short expressions over the live audio analysis
(no Rust, no rebuild). The whole curated set ships across every built-in
system, seeded into a per-user directory that both the standalone app and the
foobar plugin share. The roster is not written out here, because a list of them
goes stale exactly the way a count does:
[`presets/README.md`](presets/README.md) carries one generated section per
system, and [`docs/preset-guide.md`](docs/preset-guide.md) has a picture of
each.

**Start with [`docs/preset-guide.md`](docs/preset-guide.md)** — the illustrated
entrance: a complete preset in ten lines, what each built-in system looks
like and when to reach for it, and the loop you work in. Then
[`docs/preset-tuning-walkthrough.md`](docs/preset-tuning-walkthrough.md) tunes
one preset over five steps, showing the picture **and the `--report` row** that
changed at each one.

The three references the guide links into, each owning one surface:

| Document | Owns |
|---|---|
| [`presets/README.md`](presets/README.md) | every parameter each system takes, plus the structural, smoothing and engine-stage tables |
| [`docs/presets.md`](docs/presets.md) | the expression grammar — variables, functions, `select()`, and how a bad preset is reported |
| [`docs/preset-palettes.md`](docs/preset-palettes.md) | the colour surface — palettes, custom stops, the A/B crossfade |

Set **`RLX_PRESET_DIR`** to run against a custom preset folder instead of the
per-user one — `RLX_PRESET_DIR=./presets cargo run -p standalone` points the app
at the repo's own presets and hot-reloads an edit within ~150 ms.

## Rendering a music video

The engine renders a track to a video file **offline** — not by recording the
window. From a source checkout, one command walks a WAV end to end and produces
an MP4 with the audio muxed in:

```bash
cargo run -p standalone --example shot -- \
  --preset "Supernova" --render track.wav --fps 30 --size 1920x1080 \
  --ffmpeg ffmpeg --out track.mp4
```

Because the render is offline it is **decoupled from real time**: every frame is
drawn at an exact `1/fps` step regardless of how long it took, so the result is
deterministic and never drops a frame the way a screen recorder does. It is also
the mode where `--tier rich` is most worth paying for — there is no 60 Hz
deadline for the frame-time governor to miss.

**`ffmpeg` is a prerequisite and no encoder ships with this project.** A static
`ffmpeg` is larger than the application's entire size budget
([NFR §4](docs/nfr.md#4-size-and-dependencies)), so `shot` streams Y4M frames to whichever `ffmpeg` you
point it at and lets it own the container
([ADR-0114](docs/adrs/0114-the-engine-renders-video-offline-and-delegates-encoding.md)).
Without `--ffmpeg` the raw frame stream goes to stdout for any encoder to read.

**The default is archival, not shareable, and `--crf <0-51>` is the lever.**
At `-crf 18` a four-minute track at 1080p60 is several gigabytes; `--crf 23`
cuts that to roughly half and `--crf 28` to a quarter, with the colour tags
untouched. The default does not move, because a capture is evidence first and
re-encoding down from a master is possible while the reverse is not.

A `--preset` that names nothing costs nothing: the name is checked before the
encoder is spawned and before a GPU device is built, so a typo exits 1, lists
the roster's keys, and writes no file. The roster is keyed on a preset's
`name` field, not its filename.

See **[`docs/capturing.md`](docs/capturing.md#--render-a-music-video-from-a-track)**
for the frame-rate rules, the exact `ffmpeg` command line it generates, the size
lever's measured anchors, and what it reports about a long render.

### Through a diffusion model

Because the render is a pipe, a stage can sit in the middle of it.
**[`tools/sd-filter/`](tools/sd-filter/README.md)** is one: an img2img pass with
ControlNet holding the render's geometry, so the attractor becomes canyon rock
and the mandala becomes a rose window while the shape keeps tracking the music.

It is **creator tooling you build yourself, and none of it ships** — no model, no
weights, no Python runtime in the release zip. It needs a CUDA GPU, a Python
environment and a first-run download of several gigabytes of weights.

<!-- figures:orientation --> A four-minute track takes about **1.4 hours** at the `fast` profile, on the machine named beside that figure — the one thing worth knowing before you start.

**[`docs/diffusion-filter.md`](docs/diffusion-filter.md) is the whole of it** —
setup, the one canonical command, the flags, and what it costs everywhere else.

## Visual QA / headless capture

Scenes render **with no window** — the core draws into an offscreen texture and returns raw RGBA,
the same path [the video renderer](#rendering-a-music-video) runs on. A `shot` CLI writes PNGs and a
metrics report, and a differential harness in `core/tests/` hard-tests every preset for reactivity,
animation, shape sanity and beat response. It is dev tooling: the `image` crate is a
dev-dependency only, so the shipped binary is untouched.

See **[Headless capture and video](https://igorkonovalov.github.io/Ritmolux/engine/capturing/)**
for the runnable commands.


## Developing

A checked-in `.githooks/pre-push` runs the fast subset of CI before a push. It is **opt-in per
clone** — `git config core.hooksPath .githooks` — and an uninstalled clone has no gate.
**[Developing](https://igorkonovalov.github.io/Ritmolux/contribute/developing/)** has the build
commands and every step the hook runs.

A plan's close also reads `origin/main`'s CI through the GitHub CLI and reports it, without ever
refusing to merge
([ADR-0251](docs/adrs/0251-a-gated-compile-path-has-a-named-job-and-the-upstream-reading-is-advisory.md)).
That reading is **opt-in per machine** — `gh auth login` — in the same way the hook is opt-in per
clone. What it buys: a failing job on `main`, such as the macOS build, is named at the next close
instead of going unnoticed across two releases. A machine without it still builds and still closes. It prints
`upstream CI: skipped: not read (...)` rather than passing silently, so a close that went ahead
unread says so.

Approved plans can also run unattended, under [the conductor](tools/conductor/README.md).


## Architecture decisions

Key decisions are recorded as ADRs in [`docs/adrs/`](docs/adrs/). Start with
[ADR-0001](docs/adrs/0001-rust-core-wgpu-cabi-foobar-shim.md) — the founding decision (Rust core,
wgpu rendering, C ABI, C++ foobar shim), with the rejected alternatives (C++ core, Electron,
OpenGL) recorded.

## Platform notes

- **Loopback capture is not symmetric.** Windows has first-class WASAPI loopback and needs no
  permission; macOS has no equivalent, so the Mac path goes through **ScreenCaptureKit** (macOS
  13+) and a user-granted Screen Recording permission. Both are implemented; the Mac one has
  never been exercised on real hardware. A virtual device (BlackHole) remains the fallback if
  the SCK route disappoints — set it as the output and no capture code is needed. Linux has no
  kernel-level answer: recording what the machine plays is a sound-server concept, so the Linux
  path opens the default sink's **monitor** source through PulseAudio's protocol, which
  `pipewire-pulse` also serves
  ([ADR-0131](docs/adrs/0131-the-linux-standalone-captures-through-pulseaudios-simple-api.md)). It
  has no device picker. The foobar plugin sidesteps capture entirely, which is part of why plugin
  parity is valuable on Mac.
- **Linux leads and Windows is a peer**
  ([ADR-0241](docs/adrs/0241-linux-leads-and-windows-is-a-peer.md)). The project is developed,
  judged and hand-validated on an Arch box on PipeWire, and its golden baselines are blessed on
  that box's lavapipe
  ([ADR-0242](docs/adrs/0242-the-software-reference-rasterizer-is-lavapipe-and-a-warp-claim-is-re-measured.md)).
  A Windows box re-checks each claim for its own platform and is the only host of the foobar2000
  component. Release artifacts are still built by CI, never on either box: the tarball on
  `ubuntu-latest`, the zip on `windows-latest`. Which machine a reading is taken on is in
  [NFR §9](docs/nfr.md#9-test-hardware-matrix-what-the-user-has).
- **The Mac build is made by CI, not here.** Neither the Arch box nor the Windows box can link a
  Mach-O binary, so a macOS runner is the only build host — which is why the `.app` arrives through a
  tag-driven release rather than from anyone's machine
  ([ADR-0038](docs/adrs/0038-tag-driven-release-unsigned-universal-mac-app.md)). `packaging/macos/bundle.sh`
  is checked in and runs standalone on any Mac, so that is not a permanent condition.
- **wgpu targets differ per OS** — Metal on macOS, DX12 on Windows, Vulkan on Linux. Scene code
  writes to wgpu and does not branch on the backend.

## License

Licensed under either of

- Apache License, Version 2.0 ([LICENSE-APACHE](LICENSE-APACHE) or
  <http://www.apache.org/licenses/LICENSE-2.0>)
- MIT license ([LICENSE-MIT](LICENSE-MIT) or <http://opensource.org/licenses/MIT>)

at your option.

Unless you explicitly state otherwise, any contribution intentionally submitted for inclusion in
this project by you, as defined in the Apache-2.0 license, shall be dual licensed as above,
without any additional terms or conditions.
