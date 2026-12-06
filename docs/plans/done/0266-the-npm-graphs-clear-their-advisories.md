# 0266 — The npm graphs clear their advisories

> **Status:** done (2026-12-06). Phases 1-4 in 9d4eb865, 2ea194b9, 54eb9430, 5f1ef94e. Mode 4: no blockers, no majors, two minors (one accepted, one filed as backlog 0298), one nit (open). The close re-ran the whole gate on the lane tip, the studio gates and both audits. Version 0.178.1.
> **Created:** 2026-12-06
> **Owner skill(s):** dev, studio-builder
> **Related ADRs:** [ADR-0244](../../adrs/0244-the-npm-graphs-are-gated-like-the-cargo-graph-and-an-install-script-runs-by-name.md) (the gate and its lines, unchanged)

## TL;DR

A dependency chore. It turns `scripts/check-npm-audit.mjs` green again and takes every fix the two
npm graphs can take today. `site/` moves to astro 7.4.14 and refreshes its lockfile. `studio/` takes
its in-range bumps (electron 44.12.1, vite 8.4.1, vitest 5.1.2, typescript-eslint 8.74.0, plus a
lockfile refresh) and migrates from zod 3.23.8 to zod 4.6.7, because zod has no fixed 3.x release.
Nothing changes for a user. What changes is that the CI `npm audit` job exits 0, and the advisories
it prints below its line drop from about 40 to the few with no upstream fix.

## Context & problem

The owner asked for the npm-audit advisories in `site/` and `studio/` to be fixed. A reading taken
on 2026-12-06 (`node scripts/check-npm-audit.mjs`, npm 11.21.3, Node 26.14.0) shows:

- **The gate is red on two advisories:**
  - `GHSA-mrhx-c7xc-m3w5`, zod (high), in the studio's **shipped** graph, where the line is `high`.
    Its fixed range starts at 4.6.6, and the 3.x line has no fixed release, so no bump within 3.x
    clears it.
  - `GHSA-ghv9-86vm-4v8m`, cross-spawn 7.0.6 (critical), in the studio's full graph, reached through
    `cross-env` and `electron-builder`'s `builder-util`. Both ask for `^7.0.6`, and 7.1.2 is
    published, so a lockfile refresh clears it.
- **site/ has 13 advisories under the line: 3 low, 3 moderate, 7 high.** Every one is fixable. The
  direct one is astro (7.3.1 → 7.4.14, minor). The rest are transitive: devalue, dompurify, katex
  through mermaid, postcss-selector-parser, sharp, smol-toml, source-map-js, undici, vite and zod.
- **studio/ has 29 under or at the line.** The fixable ones are electron 44.4.3 → 44.12.1, vite
  8.3.0 → 8.4.1, vitest 5.0.1 → 5.1.2, `@typescript-eslint/*` 8.70.1 → 8.74.0, zod (above), and
  transitive packages a lockfile refresh reaches: cross-spawn, brace-expansion, fast-uri,
  follow-redirects, joi, source-map-js, tar and undici. The electron-builder chain (`@electron/asar`,
  `@electron/universal`, `glob`, `minimatch`, `rimraf`, `temp`, `electron-winstaller`) has **no
  upstream fix**: npm's only offer is a downgrade to electron-builder 25.1.0, which is not a fix.

## Decision

Take every fix the registry offers. Clear zod with a real migration to zod 4. Leave the
no-fix electron-builder chain printed below the gate's line, where ADR-0244 already puts a moderate
in the full graph. We rejected **an allow-list entry for zod**, which costs nothing now but leaves a
high advisory in the one graph that ships, behind a pin that grows harder to move with each zod
release. We rejected **allow-list entries for every leftover advisory** (a zero-print audit): that
spends the allow file's reviewed reasons on advisories that already pass the gate, and it hides the
day an upstream fix appears.

## Architecture diagram

```mermaid
flowchart LR
    subgraph site["site/ (never shipped)"]
        A[astro 7.4.14 + lockfile refresh]
    end
    subgraph studio["studio/ (ships in the studio zip)"]
        B[in-range bumps + lockfile refresh]
        C[zod 3 -> 4 in 5 files]
    end
    G{{scripts/check-npm-audit.mjs<br/>CI job, ADR-0244}}
    A --> G
    B --> G
    C --> G
```

## Implementation phases

### Phase 1 — The site takes astro 7.4 and a fresh lockfile

- **Owner skill:** dev
- **What:** Bump `site/package.json`'s `astro` pin to 7.4.14, along with `@astrojs/starlight`,
  `@astrojs/markdown-remark` and `rehype-mermaid` wherever astro 7.4.14's peer range requires it. Then
  regenerate `site/package-lock.json` with `npm --prefix site install`, which lets the transitive
  fixes (devalue, dompurify, katex, mermaid, sharp, smol-toml, source-map-js, undici, vite, zod,
  postcss-selector-parser) resolve within their ranges. Pins stay exact, as they are now.
- **Files touched:** `site/package.json`, `site/package-lock.json`.
- **Done when:**
  - `npm --prefix site audit` reports 0 vulnerabilities. If an advisory has no fix in any published
    version, the log names it with its GHSA id and it stays below the line.
  - `npm --prefix site ci && npm --prefix site run build` succeeds, and the built site still
    renders its mermaid diagrams as inline SVG (ADR-0171). Spot-check `how-it-works` in `site/dist/`.
  - `node scripts/check-site-links.mjs` and `node scripts/check-site-routes.mjs` exit 0.

### Phase 2 — The studio takes its in-range bumps and a fresh lockfile

- **Owner skill:** studio-builder
- **What:** Bump the exact pins `electron` 44.4.3 → 44.12.1, `vite` 8.3.0 → 8.4.1, `vitest` 5.0.1
  → 5.1.2, and `@typescript-eslint/eslint-plugin` and `@typescript-eslint/parser` 8.70.1 → 8.74.0.
  Then regenerate `studio/package-lock.json` so that cross-spawn (≥ 7.1.1), brace-expansion,
  fast-uri, follow-redirects, joi, source-map-js, tar and undici resolve to fixed releases. Bumping
  electron strands its `allowScripts` entry, so re-approve it as `electron@44.12.1` and drop the
  `electron@44.4.3` entry (`docs/developing.md`, "npm 11 runs a dependency's install script only when `allowScripts` names
  it"). Move `electron-builder` to 26.18.0 **only if** that clears an advisory in
  `npm --prefix studio audit`. Otherwise leave it at 26.15.3: a packager bump that fixes nothing is
  a release risk for no gain.
- **Files touched:** `studio/package.json`, `studio/package-lock.json`.
- **Done when:**
  - `node scripts/check-npm-audit.mjs` lists exactly one blocking reading, zod
    `GHSA-mrhx-c7xc-m3w5`, and the cross-spawn critical is gone.
  - `npm --prefix studio audit` shows no advisory with a fix available except zod's.
  - `npm --prefix studio run typecheck`, `npm --prefix studio run lint` and
    `npm --prefix studio test` exit 0.
  - `npx --prefix studio electron --version` prints `v44.12.1`, and
    `npm --prefix studio install-scripts ls` prints *No packages with unreviewed install scripts.*
    In a lane, the Electron binary follows the lane-electron-stub workaround the orchestrator already
    uses, if the download fails there.

### Phase 3 — The studio moves to zod 4

> Amended 2026-12-06 by the orchestrator at the readiness read (ADR-0248): line refs corrected
> (121, 86), and the third zod error site, `electron/player/schema.ts`, added to the prefixes kept.

- **Owner skill:** studio-builder
- **What:** Pin `zod` to 4.6.7. Move the five importing files to the zod 4 API:
  `shared/protocol.ts`, `shared/schema.ts`, `shared/judging.ts`, `shared/render.ts` and
  `electron/render/job.ts`. Zod 4 changes some semantics, and each needs reading where the studio
  relies on it: `.strict()` objects, `z.record` (now two arguments), `.default()` and `.optional()`
  interplay, and the wording of issue messages. `shared/render.ts:121`,
  `electron/render/job.ts:86` and `electron/player/schema.ts:47-49` (which parses through
  `shared/schema.ts`'s `schemaDocumentSchema` without importing zod itself) build user-facing
  errors from `issues[0].path` and `.message`. Keep their prefixes unchanged; the zod-authored tail
  may read differently.
- **Files touched:** `studio/package.json`, `studio/package-lock.json`, the five files above,
  `electron/player/schema.ts` if its issue handling needs a change, and any test under
  `studio/test/` that asserts a zod-authored message or covers a prefix below.
- **Done when:**
  - `node scripts/check-npm-audit.mjs` exits 0. Nothing in the studio's shipped graph is high, and
    nothing in any graph is critical.
  - `npm --prefix studio run typecheck`, `lint` and `test` exit 0, and no test was deleted or
    loosened to get there. Each test whose expected message changed is named in the log.
  - A malformed render job, a malformed bar grid and a malformed schema document are still
    rejected with their existing `the job file is not one this studio reads:`,
    `the bar grid is not one the studio reads:` and `the schema document is not one this studio
    reads:` prefixes and the failing path. A test covers each if none does today.
  - `npm --prefix studio run build` succeeds.

### Phase 4 — The studio still edits a preset

> Amended 2026-12-06 by the orchestrator on the owner's decision: the check runs unattended under
> a virtual X display (`xorg-server-xvfb`, now in the Arch package list), so it moves from `human`
> to `studio-builder` and puts no window on the owner's desktop.
>
> Amended again 2026-12-06 on the owner's answer: the player drops a preset whose on-screen
> expression stops parsing, so the error surfaces in the problems list, not in the editor; and the
> studio never removes a reported problem, so "the error clears" became "the restored preset is
> back with no new error". The walk forks first and gains the X11 platform switch.

- **Owner skill:** studio-builder
- **What:** Extend the `ui-shots` walk (`studio/scripts/ui-shots.mjs`) with one expression step on
  the fixture preset. First fork it, since an edit to a preset the studio did not create opens the
  fork prompt (ADR-0189). Then type an expression that cannot parse into one param's expression
  editor, wait for that preset's `preset_error` to appear in the problems list or modal, and
  capture that state. Then restore the original expression and wait for the restored preset to be
  back on screen with no new error after its reload. The step fails by name if either state is
  not reached, like every other step. Also make the walk pass `--ozone-platform=x11` to Electron
  whenever `DISPLAY` is set: this session exports `OZONE_PLATFORM=wayland`, so Electron under
  `xvfb-run` otherwise looks for Wayland and exits. Then build the studio and run the whole walk
  off-screen against a windowless player built from this tree:
  `env -u WAYLAND_DISPLAY xvfb-run -a npm --prefix studio run ui-shots`, under the lane's GPU lock.
  The walk already loads a shipped preset, moves a slider and opens the problems modal; with the
  new step it covers the Electron 44.12 and zod 4 changes on a live studio.
- **Files touched:** `studio/scripts/ui-shots.mjs`.
- **Done when:**
  - The `xvfb-run` command above exits 0 with no step failure, and no window opened on the
    owner's desktop.
  - The PNGs under `studio/target/ui-audit/` were read: the preset view shows the fixture preset with a
    live preview, the slider state differs from the one before it, and the expression-error
    capture shows the error in the problems list or modal. The log names the run's output directory.
  - `npm --prefix studio run typecheck`, `lint` and `test` still exit 0.

## Risks & open questions

- **astro 7.4 and Starlight 0.42 may not agree.** If astro 7.4.14 needs a newer Starlight, the
  phase takes the matching one, and the risk becomes Starlight's config and CSS drifting. The site
  gates and the build catch structural breaks. A visual regression on the live site is caught
  after the push, as with every site change.
- **Zod 4 may change a parse result, not just a message.** `.default()` inside `.optional()` and
  `z.record` key handling changed meaning between 3 and 4. A protocol message the studio accepted
  could be rejected, or the reverse. The protocol tests (`shared/protocol.ts` against
  `docs/specs/0003`) are the guard. A divergence the tests do not cover is a gap to close in this
  phase, not a followup.
- **The audit reading moves without a commit.** A new advisory can appear between the draft and the
  phase. The done-whens are written against "a fix available"; they are not an exact count, so a
  newly published fixable advisory is taken in the same phase, and a new no-fix one is logged.
- **Electron 44.12.1 downloads a new binary.** A lane on Node 26 has hit electron's extract-zip
  failure before. The workaround is the orchestrator's, and it is not a reason to skip the bump.

## What this plan does NOT do

- It does not replace electron-builder or work around its `glob`/`minimatch`/`asar` chain. That
  waits for an upstream release, and the gate does not fail on it.
- It does not add allow-list entries. `npm-audit.allow.json` stays empty.
- It does not change the gate's lines, which ADR-0244 holds. It also does not move the gate onto the
  pre-push roster.
- It does not take major bumps no advisory requires: React 19, TypeScript 6, ESLint 10 and the like.

## Implementation log

**Lane:** plan-0266

| phase | owner | state | commit |
|---|---|---|---|
| 1 — The site takes astro 7.4 and a fresh lockfile | dev | done | 9d4eb865 |
| 2 — The studio takes its in-range bumps and a fresh lockfile | studio-builder | done | 2ea194b9 |
| 3 — The studio moves to zod 4 | studio-builder | done | 54eb9430 |
| 4 — The studio still edits a preset | studio-builder | done | 5f1ef94e |

### Notes

**Phase 1 (dev).** Only `astro` moved, 7.3.1 -> 7.4.14: its one peer, `@astrojs/markdown-remark`
^7.3.0, fits the 7.3.0 pin, and starlight 0.42.0 (peer astro ^7.2.10) and rehype-mermaid 3.0.0
(peer playwright 1) needed nothing. A bare `npm --prefix site install` kept the stale transitive
locks (6 advisories left), so the lockfile was refreshed with `npm --prefix site update`, which
re-resolves the whole tree inside the exact top-level pins. Resolved: vite 8.4.1, zod 4.6.7,
devalue 6.0.4, dompurify 3.5.1, sharp 0.35.6, smol-toml 1.9.1, undici 8.14.1,
postcss-selector-parser 7.2.1, source-map-js 1.3.0.

- `npm --prefix site audit`: 13 advisories -> 3 low, all one advisory with **no reachable fix**:
  **GHSA-238p-pmpm-9mq7**, katex < 0.18.2 (low), reported three times as katex, mermaid and
  mermaid-isomorphic. katex 0.18.2 is published, but no published dependent reaches it:
  mermaid-isomorphic 3.1.0 (latest, under rehype-mermaid 3.0.0, also latest) asks for katex ^0.16
  and mermaid ^11, and mermaid moves to katex ^0.18 only at 12.x. npm prints "fix available via
  `npm audit fix`" but the dry run changes nothing. It is the electron-builder chain's shape, so it
  stays printed below the line; an `overrides` forcing mermaid 12 under mermaid-isomorphic would be
  the workaround this plan does not take. katex was already 0.16.47 at the base, so the draft's
  "katex through mermaid" was never fixable by a refresh.
- `npm --prefix site ci && npm --prefix site run build`: ok, 262 pages. The two build WARNs
  (no `i18n` collection, `docs -> 404` entry) are Starlight content notes, not new errors.
  `site/dist/engine/how-it-works/index.html` carries 4 flowchart-v2 SVGs (2 diagrams x
  light/dark, the img-svg strategy), no mermaid syntax error.
- `node scripts/check-site-links.mjs`: exit 0 (no local dist/api/, as always off Pages).
  `node scripts/check-site-routes.mjs`: exit 0, 260 routes.
- Lane gate: `cargo fmt --all --check` ok, `cargo clippy --workspace --all-targets -D warnings` ok,
  `cargo nextest run --workspace -P fast` 2011 passed, 111 skipped, 0 failed.

**Phase 2 (studio-builder).** Pins moved: electron 44.4.3 -> 44.12.1, vite 8.3.0 -> 8.4.1,
vitest 5.0.1 -> 5.1.2, `@typescript-eslint/eslint-plugin` and `/parser` 8.70.1 -> 8.74.0;
`allowScripts` now names `electron@44.12.1` and the `electron@44.4.3` entry is gone. The lockfile
was refreshed with `npm --prefix studio update` (as Phase 1 did for the site). Resolved:
cross-spawn 7.0.6 -> 7.1.2, brace-expansion 1.1.22 / 2.1.8 / 5.1.2, fast-uri 3.1.9,
follow-redirects 1.16.3, joi 18.3.2, source-map-js 1.3.0, undici 6.29.2 / 7.30.5 / 8.14.1.
electron-builder stays at 26.15.3: 26.18.0's app-builder-lib carries the same `tar` ^7.5.7,
`minimatch` ^10.2.5, `@electron/asar` 3.4.1 and `@electron/universal` 2.0.3, so it clears nothing.
The Electron binary downloaded on Node 26 with no stub workaround (on first launch).

- `node scripts/check-npm-audit.mjs`: exactly one blocking reading, zod `GHSA-mrhx-c7xc-m3w5`
  (studio shipped, high); the cross-spawn critical is gone. Exit 1 until Phase 3, as planned.
- `npm --prefix studio audit`: 13 (11 moderate, 2 high). Besides zod: the electron-builder chain
  (fix offered only as the electron-builder 25.1.0 downgrade), and **tar 7.5.24 (high, full graph
  only, 20 advisories), which has no reachable fix**. Every 7.x is inside the advisories' ranges
  (the last fixed release is 8.0.2) and every app-builder-lib 26.x asks for `tar` ^7.5.7, so the
  refresh moved it only 7.5.22 -> 7.5.24. npm labels it "fix available via `npm audit fix`", but
  the dry run changes nothing: the same false label Phase 1 met on katex. It is the
  electron-builder chain's shape and stays printed below the full graph's critical line. The
  draft's list counted tar among the refresh's fixes; at the 2026-12-06 reading it never was.
- `npx --prefix studio electron --version`: `v44.12.1`. `npm --prefix studio install-scripts ls`:
  No packages with unreviewed install scripts.
- typecheck, lint: exit 0. test: 49 files, 443 passed.

**Phase 3 (studio-builder).** `zod` 3.23.8 -> 4.6.7; the lockfile dedupes eslint-plugin-react-hooks'
own zod onto the same 4.6.7. **No source change was needed**: the five files typecheck unchanged
on zod 4, and none of them uses an API whose meaning moved (no `z.record`, no `.default()`, no
`.passthrough()`/`.merge()`, no error maps or `ZodError` formatting). The changes that do apply
were read against the call sites: `.strict()` still refuses an unknown key (now as one issue,
path empty, naming the key); `z.number()` now refuses Infinity, which JSON cannot carry anyway;
`.int()` now means a safe integer, which every count and index on the wire already is;
`.catch('modal')` on a param's `kind` behaves as before.

- The three refusals keep their prefix and path; only the zod-authored tail moved, e.g.
  `the bar grid is not one the studio reads: bar_starts.1 Too small: expected number to be >=0`,
  `the job file is not one this studio reads: fps a rate is a whole number ...` (the studio's own
  regex message), `the schema document is not one this studio reads: systems.0.params.0.group
  Invalid option: expected one of ...`.
- **No existing test's expected message changed**; none asserted a zod-authored tail. Tests added,
  each holding the prefix and the failing path and leaving the tail free:
  `electron/render/job.test.ts` "names the field it refused after its own prefix" (fps, and a stray
  key), `electron/player/schema.test.ts` "names the path it refused after its own prefix", and the
  new `shared/render.test.ts` (the bar grid had no test: a good grid, two malformed ones, a stray
  key).
- `node scripts/check-npm-audit.mjs`: exit 0. studio shipped 0 readings; studio full 23 below the
  critical line (the electron-builder chain and tar, Phase 2); site full 1 (katex, Phase 1).
  `npm --prefix studio audit`: 12 (11 moderate, 1 high = tar).
- typecheck, lint: exit 0. test: 50 files, 448 passed (443 + 5). build: ok; the renderer chunk is
  623.56 kB (gzip 196.74 kB) and vite prints its over-500-kB advisory; the size against zod 3
  was not measured.

**Phase 4 (studio-builder).** First read (before the second amendment, ed2ddea0): the command
as first written exited 1 before any window existed, because the session exports
`OZONE_PLATFORM=wayland` and Electron went to Wayland with `WAYLAND_DISPLAY` unset; and a prototype
showed the player drops a fork whose on-screen expression stops parsing and the studio never removes
a reported problem. The owner chose the amended step.

What landed in `studio/scripts/ui-shots.mjs`:
- `--ozone-platform=x11` whenever `DISPLAY` is set on Linux, not only beside `WAYLAND_DISPLAY`.
- The fork-prompt state's slider gesture is now `holdFork`, shared with the new step.
- The `expression` step, run once after both sizes, at the default size, into
  `expression/`: hold a fork and save it as `Phosphor copy`, wait for it on screen and in the file
  tab, type the document with `phase = "mod(time * 0.035 +, 1)"` into the editor and save it with
  Ctrl+S (real key events and `insertText`), then open the problems modal until an `error` row names
  `phosphor_copy.toml` and capture it. The repair is written to the file directly, atomically, since
  the player has moved off the refused copy and the file tab with it; the walk then waits for
  `Phosphor copy` back in the library, selects it, waits for it in the header, lets the watcher poll
  again (3 s), and fails if a newer problem names the file or the count of rows naming it grew.

The run: `env -u WAYLAND_DISPLAY xvfb-run -a npm --prefix studio run ui-shots` under the GPU lock,
against `target/debug/ritmolux`, exit 0, all 16 states plus the two expression captures, nothing on
the owner's desktop (the X display was xvfb's). Output directory: `studio/target/ui-audit/`
(log `live/p4-uishots.log`). The player's refusal, as the walk printed it: `parameter 'phase' has an
invalid expression: unexpected token ','`.

PNGs read:
- `1280x800/editor-parameters.png`: Phosphor in the header, a live Lissajous preview
  (stream 640x360 @ 30 rgba8, 30.6 fps), `curve_phosphor.toml` open.
- `1280x800/fork-prompt.png`: `d` moved 4.000 -> 12.000, a different figure in the preview, the
  "save a copy as Phosphor copy" prompt up.
- `expression/expression-error.png`: the problems modal (7 problems) with the ERROR row for
  `phosphor_copy.toml`, parameter 'phase' invalid expression; the header reads Unknown Param, where
  the player went when it refused the copy.
- `expression/expression-restored.png`: `Phosphor copy` back in the header with a live preview;
  the banner's newest problem is the fixture's `zz_unknown_param.toml` warning, not the copy.

Gates: typecheck, lint exit 0; test 50 files, 448 passed.

### Close triggers

- **`presets/` touched:** none
- **Plan header `Closes:`** none
- **What shipped:** fix-only (dependency bumps: site astro and lockfile; studio electron, vite, vitest, typescript-eslint, zod 4 and lockfile), plus tests and the ui-shots walk step
- **Operator docs touched:** none in the implementer phases (`docs/developing.md` moved in the orchestrator's amendment 5801b6ec)
- **Backlog probes (`node scripts/check-backlog-claims.mjs`):** exit 0, 48 reductions hold across 23 live entries (3 unprobeable)
- **Full suite:** at 5f1ef94e: `cargo fmt --all --check` 0, clippy `-D warnings` 0, `nextest -P fast` 2011 passed, 111 skipped; `lane-check.sh 12 16G golden,attractor,reaction_diffusion,background_composite,ink,reactivity,animation,sanity,distinctness full` exit 0, 117 passed, 3 skipped (on lavapipe). Studio: typecheck, lint 0; test 50 files, 448 passed
- **Outstanding `human` phases:** none

## Close review

Round 1, 2026-12-06, a fresh `architect` agent in the lane, on `26f06123` (main at `85c5b3ac`, the
lane's base, so the merge of main was a no-op). **No blockers, no majors, two minors, one nit.**

**Verified at the close, not taken from the log:** `cargo fmt --all --check` 0, clippy `--workspace --all-targets -D warnings` 0, `RUSTDOCFLAGS=-D warnings cargo doc --workspace --no-deps` 0, `cargo nextest run --workspace -P fast` exit 0, and `lane-check.sh 12 16G` over the nine GPU suites exit 0, 117 passed, 3 skipped, on lavapipe. Studio: typecheck and lint exit 0,
test 50 files, 448 passed; `npx electron --version` v44.12.1; `install-scripts ls` clean.
`node scripts/check-npm-audit.mjs` exit 0 (studio shipped 0 readings; studio full: the
electron-builder chain and tar; site full: katex). `check-site-routes.mjs` exit 0, 260 routes.
The two `expression/` captures were read: the refusal row for `phosphor_copy.toml`, and the copy
back on screen with a live preview. `npm view` confirms both no-fix claims: app-builder-lib 26.18.0
(latest) asks `tar` ^7.5.7 while every fixed tar is 8.x, and mermaid-isomorphic 3.1.0 (latest,
under rehype-mermaid 3.0.0, latest) asks `katex` ^0.16.

**Judgements.**

1. **Phase 1's "audit reports 0" (minor, accepted).** Literally unmet: one low advisory,
   GHSA-238p-pmpm-9mq7 (katex < 0.18.2), stays. The done-when's escape clause says "no fix in any
   published version", and katex 0.18.2 is published, so the letter does not cover it either. The
   clause's intent does: it names the case where no `npm` resolution of the pinned graph reaches a
   fix, which is this case, and the plan's only other route (an `overrides` forcing mermaid 12
   under mermaid-isomorphic) is exactly the workaround "What this plan does NOT do" refuses for the
   electron-builder chain. The log names the GHSA, as the clause asks. Nothing is owed: the gate
   prints it below the site's critical line at every run, which is the watch.
2. **tar 7.5.24 below the line: consistent.** It sits only in the studio's full graph, under
   electron-builder's app-builder-lib, where ADR-0244's line is critical, and the shipped graph
   reads 0. It is the electron-builder chain the plan's NOT-do section leaves for upstream; that
   the draft's Context listed tar among the refresh's fixes was a misreading, which Phase 2's log
   corrected.
3. **Phase 4's restore by direct file write: acceptable.** The amended done-when asks the walk to
   restore the expression and see the preset back with no new error; it does not name the editor.
   The break goes through the editor (typed, saved with Ctrl+S), which is the path Electron 44.12
   and zod 4 could have changed. The restore cannot: once the player refuses the copy, the file tab
   follows the player off it. The write is atomic (temp then rename), as the studio's own writer is.
4. **The renderer chunk: a growth, not a new warning (nit, open).** Measured at the close from
   `git archive main studio` with `npm ci --ignore-scripts`: main's chunk is 590.76 kB (gzip
   184.76 kB), the lane's 623.56 kB (gzip 196.74 kB), so zod 4 adds 32.8 kB (+5.5 %). Main was
   already past vite's 500 kB advisory, and the studio is a desktop app loading from disk. If it
   matters later, `zod/mini` or a split chunk is the lever; not filed.

**Minor 2 (filed as backlog 0298).** Phase 4 found that the studio never retires a reported
problem (`usePlayerEvents` prepends and caps at 32, and removes nothing). It predates this plan
and needs a retirement rule, possibly a protocol event, so it is an architect question, not a fix
pass. The Followups bullet below is that entry.

**Lenses 2-5.** No Rust, C++, C ABI or protocol change; `docs/specs/0003` is untouched and the
zod 4 read of `shared/protocol.ts` changes no accepted message (`.strict()` still refuses an
unknown key; `.int()` now means a safe integer, which every wire count is). The three new tests
hold the prefix and the path and leave the zod tail free, as Phase 3 asked. Operator docs:
`docs/developing.md` gained `xorg-server-xvfb` in the amendment; nothing else a user sees moved.
Translation advisory: `docs/how-it-works.ru.md` and `docs/running.ru.md`, neither moved by this
plan. Upstream CI: red on `npm-audit` only (run 47626903933 on `eb506fa`), which this plan repairs.

## Followups (after this lands)

- **The studio never retires a reported problem.** `usePlayerEvents` keeps up to 32 problems and a
  clean reload of the same preset removes none, so a fixed preset still shows its old error. Found
  by Phase 4 (2026-12-06); a candidate studio plan for the architect. Filed as backlog 0298 at the close.
