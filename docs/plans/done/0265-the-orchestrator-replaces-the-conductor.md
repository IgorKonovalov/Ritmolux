# 0265 — The orchestrator replaces the conductor

> **Status:** done 2026-12-06. Phases 1-6 landed (26ce6229, 976d42e4, b40280f5, 8152697b; LLM_Skills c29cda5, c152a5b, 4edc6ae, cc959fd, c742c49, 8d65ce8); Phase 5 was Plan 0266 (v0.178.1). Mode 4: no blockers, one major (local link, owner repair), three minors. Version: none.
> **Created:** 2026-12-06
> **Owner skill(s):** dev, human
> **Related ADRs:** [ADR-0273](../../adrs/0273-an-orchestrator-session-runs-approved-plans-and-the-agent-harness-lives-outside-the-repository.md) (supersedes 0205, 0207, 0210; amends 0188, 0248), ADR-0182 (lanes under `.claude/worktrees/`, unchanged), ADR-0156 (the per-phase gate, unchanged), ADR-0249 (`Blocks merge: no`, unchanged)
> **Run:** human-started, not under the conductor. Phases 2 to 4 edit the harness, which a headless session cannot (ADR-0210).

## TL;DR

Approved plans stop running under `tools/conductor/` and run from an orchestrator session instead:
the owner's interactive session, with an `orchestrate` skill written for this repository from the
one in `../voxel-engine`. It starts an implementer per plan in a worktree, routes questions to the
owner in batches, has a fresh agent review each close, merges and tags. Lanes run under enforced
build slots, memory caps and one GPU lock. The harness (`.claude/`, `CLAUDE.md`) leaves the public
repository for the owner's private `LLM_Skills` repository, which serves every project; this
repository links to it. The non-negotiables the public docs cite move to
`docs/principles.md` first. The conductor is deleted after one plan has run end to end the new way.

## Context & problem

ADR-0273 carries the argument: plans parked 89 % of their life under the conductor, most parks were
avoidable, nothing limits machine load, and the conductor plus its ledger, readiness pass and
`.claude/` declaration gate run to about 16k lines. The owner reviewed `../voxel-engine`'s
orchestrator on 2026-12-06 and chose to migrate by adapting it, not by copying it. The owner's
rulings from that session:

1. Delete `tools/conductor/`, after a shake-down plan has run under the orchestrator.
2. Keep tagging a release at every plan close.
3. Move the non-negotiables to a public document and repoint every citation.
4. The harness goes to the private `IgorKonovalov/LLM_Skills` repository, which is to hold every
   project's harness under `projects/<name>/` and the user-level skills under `shared/`. Ritmolux
   goes first; `../voxel-engine` follows outside this plan. Each project's `.claude/` stays a real
   directory for runtime state, and the versioned parts are symlinks into the clone at
   `~/Work/LLM_Skills`. Agents in any project read that repository's README to wire themselves.

Today 25-odd tracked files cite `CLAUDE.md` (specs 0001 to 0003, Rust module comments,
`clippy.toml`, CI and pre-push comments, gate scripts). Untracking it without phase 1 would leave
every one of them pointing at a file a reader cannot open.

## Decision

Six phases. Phase 1 makes the principles public, so the move breaks nothing. Phase 2 moves the
harness into `LLM_Skills` and removes every tracked dependency on it, with the conductor still in
place. Phases 3 and 4 build the orchestrator in `LLM_Skills`: first the scripts and
hooks, then the prose. Phase 5 is the owner's shake-down. Phase 6 deletes the conductor. We rejected
deleting the conductor in phase 2, because the owner wanted a working replacement proven first.
We rejected copying `../voxel-engine` wholesale for the reason ADR-0273 Alternative B gives.

## Architecture diagram

```mermaid
flowchart LR
    subgraph public["main repository (public)"]
        principles["docs/principles.md"]
        plans["docs/plans/ + docs/adrs/"]
        code["core/ standalone/ studio/ ..."]
    end
    subgraph harness["~/Work/LLM_Skills/projects/ritmolux (private repository)"]
        claudemd["CLAUDE.md"]
        orch["skills/orchestrate/<br/>SKILL.md + lane-rules.md"]
        scripts["lane-run.sh / lane-check.sh<br/>live-runner-lib.sh / quiet-gate.sh"]
        hooks["hooks/ + hooks.test.mjs"]
    end
    subgraph local[".claude/ (real dir, ignored by main)"]
        links["skills, hooks, settings.json<br/>= symlinks into LLM_Skills"]
        lanes["worktrees/plan-NNNN<br/>(each wired by link.sh)"]
    end
    links -.-> harness
    owner((owner)) -->|approve = go, answer batches, judge windows| orch
    orch -->|start one implementer per plan| lanes
    lanes -->|every build and test through| scripts
    orch -->|fresh close review, merge, tag| public
    claudemd -->|cites| principles
```

## Implementation phases

### Phase 1 — The non-negotiables become a public document
- **Owner skill:** dev
- **What:** `docs/principles.md` holds the cross-cutting non-negotiables and the pitfalls from
  `CLAUDE.md`, verbatim in substance, and every tracked citation of `CLAUDE.md` outside the history
  set points at it. `CLAUDE.md` keeps a one-line pointer to `docs/principles.md` in place of the
  text, so there is one copy.
- **Files touched:** `docs/principles.md` (new), `docs/README.md` (layout row), `CLAUDE.md`,
  `docs/specs/0001-c-abi.md`, `docs/specs/0002-ring-determinism.md`,
  `docs/specs/0003-studio-control-protocol.md`, `docs/specs/README.md`, `clippy.toml`,
  `core/src/lib.rs`, `core/src/render/capture.rs`, `core/src/render/mod.rs`,
  `core/src/render/metrics/tests.rs`, `core/tests/reactivity.rs`, `core/tests/sanity.rs`,
  `core/tests/suite/{capture_advance,chain,downbeat_probe,hygiene}.rs`,
  `standalone/tests/suite/shot_cli.rs`, `.githooks/pre-push`, `.github/workflows/ci.yml`,
  `scripts/check-reader-prose.mjs`, `scripts/check-system-counts.mjs`.
- **Done when:**
  - `git grep -n "CLAUDE.md" -- . ':!docs/adrs' ':!docs/plans/done' ':!docs/plans/README-archive.md' ':!docs/design-backlog-archive.md' ':!CLAUDE.md' ':!.claude' ':!tools/conductor' ':!docs/plans/0265-*'`
    prints nothing. The history set keeps its mentions, and `tools/conductor/` goes in phase 6.
  - Every pre-push Node gate passes, `check-reader-prose` included, which reads the new page.
  - `cargo fmt --all --check` passes. The Rust edits are comment-only, so no test run is owed for them.

### Phase 2 — The harness moves to LLM_Skills
- **Owner skill:** dev
- **What:** The versioned harness moves into `~/Work/LLM_Skills/projects/ritmolux/`, and this
  repository links to it. The main repository stops tracking `.claude/` and `CLAUDE.md` and
  ignores both. Every tracked file that needs `.claude/` to exist stops needing it, while the
  conductor still runs.

  `LLM_Skills` is set up before this plan, on 2026-12-06, outside this repository. It has a README,
  `ADOPTING.md` (the move, step by step, for an agent in any project), `link.sh`,
  `link-shared.sh`, and the shared `llm-skills` skill. This phase follows `ADOPTING.md`, and every
  step it misses is fixed there, so `../voxel-engine` inherits the fix.

  The order is fixed: the files are committed in `LLM_Skills` **before** `git rm --cached` runs
  here, so no file is ever only in a working tree.
  1. Copy the tracked harness (`git ls-files .claude`, plus `CLAUDE.md`) into
     `projects/ritmolux/`. Move `~/.claude/skills/handoff` into `shared/handoff`. Commit,
     naming the Ritmolux commit the copy was taken from.
  2. Move `tools/conductor/test/hooks.test.mjs`'s cases for the three harness hooks
     (attribution, broad add, push) to `projects/ritmolux/hooks/hooks.test.mjs` and commit there.
     The two conductor hooks' cases stay with the conductor until phase 4.
  3. In this repository: `git rm -r --cached .claude CLAUDE.md`, delete the working copies of
     the moved files, and run `link.sh ritmolux ~/Work/Ritmolux` and `link-shared.sh`.
     `settings.local.json` stays a real, untracked file. Replace `.gitignore`'s
     `.claude/settings.local.json` and `.claude/worktrees/` lines with `.claude/` and `CLAUDE.md`.
  4. Delete `scripts/check-claude-declarations.mjs`, its `scripts/fixtures/claude-declarations/`
     tree, its README rows and its CI and pre-push steps.
  5. Turn the two markdown links into `.claude/` and `CLAUDE.md` into plain code spans: ADR-0120
     line 12 and the design-backlog archive. This is the only edit to an accepted ADR, and it
     changes link syntax, not content.
  6. Remove `CLAUDE.md` and `.claude/` mentions from the CI and pre-push comments that phase 1
     did not already repoint.
- **Files touched:** `~/Work/LLM_Skills/projects/ritmolux/**` and `shared/handoff/` (outside this
  repository), `.claude/skills`, `.claude/hooks`, `.claude/settings.json` (each now a link;
  `.claude/` keeps only local state), `CLAUDE.md` (now a symlink, untracked),
  `.gitignore`, `scripts/check-claude-declarations.mjs` (deleted),
  `scripts/fixtures/claude-declarations/` (deleted), `scripts/README.md`,
  `scripts/fixtures/README.md`, `.githooks/pre-push`, `.github/workflows/ci.yml`,
  `tools/conductor/test/hooks.test.mjs`,
  `docs/adrs/0120-the-close-brief-is-a-section-of-the-plan.md`, `docs/design-backlog-archive.md`,
  `scripts/check-index-rows.mjs` (comment only).
- **Done when:**
  - `git ls-files .claude CLAUDE.md` prints nothing here.
  - `git -C ~/Work/LLM_Skills ls-files projects/ritmolux | wc -l` is at least the pre-move count of
    `git ls-files .claude`, plus one for `CLAUDE.md`.
  - `readlink CLAUDE.md` and `readlink .claude/skills` point into
    `~/Work/LLM_Skills/projects/ritmolux/`. A new Claude Code session in the main checkout lists
    the four project skills, `handoff` and `llm-skills`, and the push hook still answers `ask`.
  - **CI's view, simulated:** in a throwaway worktree of the phase's commit outside `.claude/`
    (`git worktree add /tmp/rlx-0265-p2 HEAD`), which has no `.claude/` and no `CLAUDE.md`, every
    Node gate the pre-push hook runs passes, and so does `node --test "tools/conductor/test/*.test.mjs"`.
    The worktree is removed afterwards.
  - `node --test ~/Work/LLM_Skills/projects/ritmolux/hooks/hooks.test.mjs` passes.
  - Pushing `LLM_Skills` is the owner's, as with every push.

### Phase 3 — The machine is guarded: lane scripts and hooks
- **Owner skill:** dev
- **What:** The mechanical half of the orchestrator, adapted from `../voxel-engine`'s
  `skills/orchestrate/references/` and `hooks/`, renamed and re-aimed at this repository. Lock
  files are `.git/rlx-build-slot-<n>` and `.git/rlx-perf.lock`.
  - `lane-run.sh <jobs> <mem> <command>`: three build slots, a `systemd-run --user --scope` with
    MemoryMax, MemorySwapMax and IOWeight=10, and `CARGO_BUILD_JOBS`.
  - `lane-check.sh`: runs the GPU suites a phase names under the perf lock. The build happens
    outside the lock. It refuses with exit 75 while a live-session runner is up, and fails rather
    than skips when lavapipe is missing, using the adapter selection the golden suites already
    use.
  - `live-runner-lib.sh`: the owner's windowed checks, each a `ritmolux --preset <name>` run that
    holds the perf lock for the session. Name order follows the sequential rotation, so judging
    order matches what the owner sees.
  - `quiet-gate.sh` and `archive-live.sh`, with paths changed.
  - Hooks, registered in `.claude/settings.json`: `block-kill-by-pattern.js`,
    `block-self-matching-wait.js`, `block-compositor-window-close.js` and
    `block-windowed-runs.js`. The last allows a windowed `ritmolux` only when it is started by a
    `live/session*.sh` runner. The push hook keeps its current rule (`ask` in a human-started
    session).
- **Files touched:** `.claude/skills/orchestrate/references/{lane-run,lane-check,live-runner-lib,quiet-gate,archive-live}.sh`,
  `.claude/hooks/{block-kill-by-pattern,block-self-matching-wait,block-compositor-window-close,block-windowed-runs}.js`,
  `.claude/hooks/hooks.test.mjs`, `.claude/settings.json`. All of them are in
  `LLM_Skills/projects/ritmolux/` (reached through the links), so this repository has no commit
  for this phase. The implementation log row names the `LLM_Skills` SHA.
- **Done when:**
  - `hooks.test.mjs` has a deny case and a near-miss allow case for each new hook, and passes.
  - With three `lane-run.sh 4 6G sleep 30` holding the slots, a fourth prints
    `all 3 build slots busy, waiting`, then runs once one slot frees up.
  - `lane-run.sh 4 6G cargo build -q -p standalone` runs inside a transient scope:
    `systemctl --user list-units --type=scope` lists it while it runs.
  - `lane-check.sh` exits 75 while a `bash live/session1.sh` runner holds the lock.

### Phase 4 — The orchestrate skill, and the lanes lose the conductor
- **Owner skill:** dev
- **What:** The prose half, written for this repository rather than translated.
  - `skills/orchestrate/SKILL.md` covers:
    - starting a lane (`.claude/worktrees/plan-NNNN`, then `link.sh ritmolux <worktree>`
      before the agent starts; stacked lanes; the lane count in every prompt)
    - routing a done-when to the owner as one batched question, and amending through `architect`
      in the lane's worktree
    - the owner's windows: a rehearsal first, then the runner; preset judging in display-name
      order
    - checkpoints for a long-running subagent
    - reading CI before a merge
    - the close: a fresh architect agent, the review, then the close ceremony with its version bump
      and tag, as today
    - merging into `main` from the main checkout
    - owing a `Blocks merge: no` phase after the merge
    - pruning `target/`
  - `skills/orchestrate/references/lane-rules.md` covers:
    - scope (one worktree, no merges, no pushes)
    - the ADR-0156 per-phase scoped gate, plus the once-per-plan full suite at the last phase
    - goldens blessed on this box's lavapipe
    - every build through `lane-run.sh`, every GPU run through `lane-check.sh` or the perf lock
    - the context budget
    - stopping and checkpoints
  - **The two files together stay under 300 lines.** `../voxel-engine`'s pair runs to about 450.
    A rule earns a line here only by naming the incident it answers.
  - In the other skills:
    - Every conductor-mode section comes out of `architect` (the readiness mode, the allowlist
      rule for done-whens, the conductor half of `references/review-and-close.md`), `dev`,
      `studio-builder` and `preset-author`.
    - ADR-0188's automatic handoff becomes "the orchestrator starts the next owner's lane". A
      human-started session restates and waits, as now.
    - Plan readiness (ADR-0248) becomes an `architect` read the orchestrator runs on a fresh
      agent at approval, with no conductor command.
  - Remove `conductor-suite-lock.js`, `conductor-no-background.js`, their registrations and their
    test cases.
  - Remove the vendored `skills/skill-creator/`, which the plugin already provides.
  - Rewrite `CLAUDE.md`'s "How we work" and its conductor paragraph to describe the orchestrator.
- **Files touched:** `.claude/skills/orchestrate/SKILL.md`,
  `.claude/skills/orchestrate/references/lane-rules.md`, `.claude/skills/{architect,dev,studio-builder,preset-author}/**`,
  `.claude/skills/architect/references/templates/plan.md`, `.claude/skills/skill-creator/`
  (deleted), `.claude/hooks/conductor-*.js` (deleted), `.claude/hooks/hooks.test.mjs`,
  `.claude/settings.json`, `.claude/CLAUDE.md`, `tools/conductor/test/hooks.test.mjs` (deleted
  from the main repository, since its remaining cases now have no hook to test).
- **Done when:**
  - `git -C ~/Work/LLM_Skills grep -n -i conductor -- projects/ritmolux` prints nothing.
  - `wc -l` of `SKILL.md` and `lane-rules.md` together is under 300.
  - `node --test .claude/hooks/hooks.test.mjs` passes.
  - A fresh session that loads `orchestrate` can name the lane it would start for each approved
    plan in `docs/plans/README.md` without reading `tools/conductor/`.

### Phase 5 — Shake-down: one plan, end to end, under the orchestrator
- **Owner skill:** human
- **What:** The owner opens an orchestrator session and runs one small approved plan through every
  step: lane, phases, a question or amendment if one arises, a fresh close review, the merge into
  `main` and the tag. The suggested candidate is a chore fixing the `npm-audit` advisories that
  turned CI red on 2026-12-06; any approved plan with at least one `dev` phase serves. Each rule
  that proves wrong or missing is fixed in `LLM_Skills` as it is found.
- **Files touched:** whatever the chosen plan touches; `.claude/skills/orchestrate/**` for fixes.
- **Done when:** a plan has merged into `main` and been tagged by the orchestrator, and the owner
  says the orchestrator is fit to replace the conductor. Phase 6 does not start without that
  verdict.

### Phase 6 — The conductor retires
- **Owner skill:** dev
- **What:** Delete everything that existed only for the conductor:
  - `tools/conductor/`, including its ignored `state/` and `local.json`
  - the pre-push hook's suite-record block (ADR-0207) and every conductor reference in it
  - CI's conductor test step
  - the conductor rows and mentions in `scripts/README.md`, `docs/developing.md`, `docs/README.md`
    and `README.md`
  - the queue and readiness conventions in `docs/plans/README.md`
  - `CLAUDE.md`'s layout row (in `LLM_Skills`)

  Then flip ADR-0273 to accepted and mark ADR-0205, ADR-0207 and ADR-0210 "superseded by
  ADR-0273" in their status lines and in `docs/adrs/README.md`.
- **Files touched:** `tools/conductor/` (deleted), `.githooks/pre-push`,
  `.github/workflows/ci.yml`, `scripts/README.md`, `scripts/push-scope.manifest.mjs` (if it names
  the conductor), `docs/developing.md`, `docs/README.md`, `README.md`, `docs/plans/README.md`,
  `docs/adrs/README.md`, `docs/adrs/0205-*.md`, `docs/adrs/0207-*.md`, `docs/adrs/0210-*.md`,
  `docs/adrs/0273-*.md`, `.claude/CLAUDE.md`.
- **Done when:**
  - `git grep -n -i conductor -- . ':!docs/adrs' ':!docs/plans/done' ':!docs/plans/README-archive.md' ':!docs/design-backlog-archive.md' ':!docs/plans/0265-*'`
    prints nothing.
  - The pre-push hook passes on the phase's push.
  - The CI run of that push is green except for any `npm-audit` red that Phase 5's chore has not
    yet fixed, named in the log.

## Risks & open questions

- **A file in `.claude/` lost between the two repositories.** Phase 2's order (commit in
  `LLM_Skills` first, then `rm --cached`) and its file-count check prevent it.
- **A Claude Code session that does not follow a symlinked `skills/`, `settings.json` or
  `CLAUDE.md`.** The user-level skills already load through symlinks
  (`~/.claude/skills/omarchy`). Phase 2 checks the project-level links directly.
- **A lane agent running with no harness.** A worktree is a checkout of tracked files, so after
  phase 2 it has no `.claude/` until `link.sh` runs. The lane-start rule in phase 4 is the guard.
  If one slips, the agent has no hooks, so the push and history hooks do not protect it.
- **Running the conductor after phase 2.** Its headless lanes would start without a harness. The
  queue is empty and stays empty until phase 6 deletes it.
- **Rules that grow back to conductor size.** The 300-line cap in phase 4 is the brake. A rule
  that can be a hook or a script should become one instead of a sentence.
- **A lane started before phase 2 lands.** None is open (the conductor queue is empty, and
  `../rlx-0243` is outside `.claude/` on a postponed plan), so nothing has to be migrated.

## What this plan does NOT do

- It does not change ADR-0156's gate tiers, the release cadence (a tag per close stays), or how a
  plan is written, beyond removing conductor wording.
- It does not port `../voxel-engine`'s weekly independent review, its exploration mode or its
  profiler rules. They can be added later, each when an incident here calls for it.
- It does not fix the `npm-audit` advisories. That is the suggested phase 5 candidate, as its own
  plan.
- It does not move `../voxel-engine` or any other project into `LLM_Skills`. Each is a follow-up
  in its own repository, using `ADOPTING.md`.

## Implementation log

**Lane:** `main` directly (human-started; phases 3 and 4 commit only in `~/Work/LLM_Skills`).

| phase | owner | state | commit |
|---|---|---|---|
| 1 — The non-negotiables become a public document | dev | done | 26ce6229 |
| 2 — The harness moves to LLM_Skills | dev | done | 976d42e4; LLM_Skills c29cda5, c152a5b, 4edc6ae |
| 3 — The machine is guarded: lane scripts and hooks | dev | done | LLM_Skills cc959fd |
| 4 — The orchestrate skill, and the lanes lose the conductor | dev | done | b40280f5; LLM_Skills c742c49, 8d65ce8 |
| 5 — Shake-down | human | done | Plan 0266, merged and tagged v0.178.1 by the orchestrator |
| 6 — The conductor retires | dev | done | committed with this row |

### Notes

- Phase 4, after the commit: on the owner's ask, `block-windowed-runs.js` answers `ask` rather than
  `deny` for a windowed player or the studio, so an agent opens one only through the owner's
  approval of the prompt (LLM_Skills 8d65ce8).
- Phase 6: the done-when grep still prints lines, none of them code: the active plans 0214, 0243,
  0246 and 0264, the dated sequencing notes in `docs/plans/README.md`, `docs/design-backlog.md`
  (entry 0267 and the 0190 note), and `docs/testing.md`'s link to ADR-0261, whose file name
  carries the word. Those are records a `dev` session does not edit.
- Phase 6: `check-backlog-claims` is red: backlog 0267's two probes name files under
  `tools/conductor/`. The owner ruled it an architect session's to resolve, so the pre-push gate
  fails until then and this phase's push waits for it.
- Phase 6: also touched, outside the file list: `scripts/gates.manifest.mjs` and
  `scripts/check-gate-carriers.mjs` (the `conductor` carrier leaves the roster), their fixtures under
  `scripts/fixtures/gate-carriers/`, `scripts/fixtures/push-scope/cases.json` (a case path),
  `scripts/check-upstream-ci.mjs` (comment), `.config/nextest.toml` and `docs/testing.md` (the
  ledger's FLAKY note), `docs/releasing.md` (where an upstream reading is reported), `.gitignore`
  (the conductor's lines). `docs/README.md` does not exist; the root `README.md` row went instead.
  The conductor's ignored runtime record moved to `~/Work/.harness-archive/ritmolux-conductor-runtime/`
  rather than being deleted.

- Phase 1: the done-when grep still prints three lines, all in plan records a `dev` session does not
  edit: `docs/plans/0214-the-linux-arm-reports-back.md` lines 190 and 480 (a phase's file list and
  its log) and `docs/plans/README.md` line 606 (a dated narrative). Left as they are.
- Phase 1: the plan names `docs/README.md` for the layout row; no such file exists, and the row went
  into the root `README.md`'s "Repository layout" instead. `docs/principles.md` is not added to
  `check-reader-prose.mjs`'s list or to the site, so the gate does not read it; its citations are
  links anyway.
- Phase 2: `tools/conductor/test/hooks.test.mjs` held cases for the push hook only; the attribution
  and broad-add hooks had none. The moved `hooks.test.mjs` keeps the push cases and adds a deny and
  a near-miss set for each of the other two. The two conductor hooks' cases that stay now skip in a
  checkout with no `.claude/hooks` link (CI), rather than fail.
- Phase 2: also touched, outside the file list: `scripts/gates.manifest.mjs` (the removed gate's two
  roster entries, or `check-gate-carriers` goes red) and `docs/developing.md` (its two rows in the
  pre-push table).
- Phase 2: the "new session lists the skills" check was read from this session after the relink
  (the project skills and `llm-skills` listed; `handoff` is `disable-model-invocation`, so it is
  user-invocable only and never listed to an agent), not from a newly started session.
- Phase 3: `lane-check.sh` runs `cargo nextest run --workspace -E 'binary(a) | binary(b)'`; there is
  no `test-changed.mjs` here. The tests have no switch that fails on a missing adapter, so it fails
  on a missing lavapipe ICD before the run and on a `skipped:` off-baseline or no-adapter line in
  the log after it. Lock files live in the git common dir, found per worktree. A rehearsal renders
  each `--preset` run through the `shot` example. A `golden` run through it passed 5 of 5.
- Phase 4: also touched, outside the file list: `.gitignore` gains `/live/`, where `lane-check.sh`
  and the session runners write. `CLAUDE.md` loses its `tools/conductor/` layout row now, not in
  Phase 6, because this phase's grep over `projects/ritmolux` must print nothing. The push hook
  drops its conductor branch: a push asks the owner in every session. The `dev <-> studio-builder`
  Skill-tool handoff is gone in a human-started session too; a lane stops at the sibling's phase.
- Phase 4: the fresh-session check was a separate agent given only `SKILL.md`, `lane-rules.md` and
  the plans index. It named a lane, or why there is none, for each approved plan. Its five gaps
  (resuming on an existing branch, a plan whose next phase is `human`, a timing plan running alone,
  a wrong rule number, readiness for a plan approved before the skill) were fixed before the commit.
- Phase 1: `docs/principles.md` adds one bullet not in `CLAUDE.md`'s list, "Write counts out of
  prose", because `check-system-counts.mjs` and the pre-push hook cite the written rules for it.

### Close triggers

- **`presets/` touched:** no.
- **Plan header `Closes:`** none.
- **What shipped:** docs-chore-only in this repository (Rust edits are comment-only); the harness
  changes live in LLM_Skills.
- **Operator docs touched:** `docs/developing.md`, `docs/releasing.md`, `docs/testing.md`,
  `README.md`, `scripts/README.md`, `scripts/fixtures/README.md`, new `docs/principles.md`.
- **Backlog probes (`node scripts/check-backlog-claims.mjs`):** exit 1, entry 0267 (see Notes).
- **Full suite:** run as its two halves through the lane scripts, on the Phase 6 tree:
  `lane-run.sh 12 16G cargo nextest run --workspace -P fast`, exit 0, 2011 passed, 111 skipped;
  then `lane-check.sh 12 16G golden,attractor,reaction_diffusion,background_composite,ink,reactivity,animation,sanity,distinctness`
  (the nine binaries `-P fast` defers, under the perf lock on lavapipe), exit 0, 117 passed,
  3 skipped, no off-baseline skip line.
- **Outstanding `human` phases:** none.

## Close review

Fresh architect session, 2026-12-06, on `main` at 8203bdee. **No blockers, one major, three minors.**
Version: **none** (docs and chore in this repository; the Rust edits are comment-only).

Verified against the tree: Phase 1's and Phase 6's done-when greps print only the plan records the log
names; `git ls-files .claude CLAUDE.md` is empty; `tools/` holds only `sd-filter/`;
`check-claude-declarations` and its fixtures are gone; `git -C ~/Work/LLM_Skills grep -i conductor --
projects/ritmolux` prints nothing; `SKILL.md` plus `lane-rules.md` is 225 lines; the moved
`hooks.test.mjs` passes 103 of 103; `settings.json` registers all seven hooks; ADR-0205, 0207 and 0210
read superseded by 0273. `check-doc-links`, `check-backlog-claims`, `check-index-rows`,
`check-translations` and `toc --check` exit 0. The full suite was not re-run at this close, on the
owner's instruction; the log's `**Full suite:**` bullet is the record and the pre-push run is owed.

- **major: the main checkout's `CLAUDE.md` is a real file again, not the link Phase 2's done-when
  names.** `link.sh --check ritmolux ~/Work/Ritmolux` refuses on it. Its text has drifted from
  `projects/ritmolux/CLAUDE.md` (it lacks 8d65ce8's windowed-run wording), so a session in the main
  checkout reads a stale map. The likeliest cause is an edit tool writing through the link and
  replacing it. Repair is the owner's, since it is local and untracked: move the file aside, run
  `~/Work/LLM_Skills/link.sh ritmolux ~/Work/Ritmolux`. The one hunk only the stray copy carries is
  the `tools/` tree's box drawing (`sd-filter` is the last child, so no `│` continuation lines).
  Worth one line in LLM_Skills' guide: edit a linked file through its real path.
- **minor: ADR-0188's and ADR-0248's index rows lacked `amended by 0273`.** Fixed at this close.
- **minor: `docs/plans/README.md`'s execution sequence still describes queue, lanes and
  `queue.json` as live.** This close adds a dated note that the conductor retired and moves the
  2026-09-16 stand-down note, which this plan falsified, to the archive; the older notes are dated
  history and stay.
- **minor: the plan named `docs/README.md` twice for a file that does not exist.** The log records it
  and the root `README.md` took the rows; no action.
- Upstream CI at the close: red on `npm-audit` only (run 47631493423 on b40280f), which 0266 repairs
  on main, not yet pushed. Translation advisory: `docs/how-it-works.ru.md` and `docs/running.ru.md`, neither moved
  by this plan. `presets/` untouched: no curation verdict owed. No `Closes:` header.

**After the close (2026-12-06):** the owed pre-push run passed on e1b40b6f (fmt, clippy, rustdoc,
the Node gates, the studio steps; nextest 2011 run, 2011 passed, 111 skipped) and `main` went up
40226d40..e1b40b6f. The major is repaired: the owner moved the stray `CLAUDE.md` aside and re-ran
`link.sh`, which `--check` now passes. LLM_Skills 0092970 replaces "edit through the link" with
"edit the real path in LLM_Skills" in its README, the `llm-skills` skill and this repository's
`CLAUDE.md`, and 3985785 fixes the `tools/` tree's box drawing.

## Followups (after this lands)
