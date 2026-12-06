# ADR-0273 — An orchestrator session runs approved plans, and the agent harness lives outside the repository

> **Status:** accepted 2026-12-06 (Plan 0265)
> **Date:** 2026-12-06
> **Related plan(s):** [0265](../plans/done/0265-the-orchestrator-replaces-the-conductor.md)
> **Supersedes:** ADR-0205, ADR-0207, ADR-0210 (on acceptance). **Amends:** ADR-0188, ADR-0248.

## Context

The conductor (ADR-0205) runs an approved plan as a sequence of headless sessions, one per
same-owner run of phases, and parks the plan on every judgement it cannot make. It is about 16k
lines of Node under `tools/conductor/`, with a suite ledger (ADR-0207), a readiness pass
(ADR-0248) and a gate that exists only because a headless session cannot edit `.claude/`
(ADR-0210, `scripts/check-claude-declarations.mjs`).

The record since it shipped argues against the trade it makes. The 2026-10-01 workflow audit found
plans parked for 89 % of their life and nextest taking about 55 % of the machine's time; the
2026-09-24 shortfall audit found 6 of 10 parks avoidable. Ritmolux work is look-heavy: of the six
plans active on 2026-12-06, four are mostly `human`. When the owner's eye is the bottleneck,
running unattended buys little, and parking on every question costs a session per question. The
conductor also has no control of machine load: lanes build and test in parallel with no job, memory
or GPU limit.

The sibling project at `../voxel-engine` replaced the same kind of machinery with an `orchestrate`
skill. One interactive session starts a `dev` subagent per approved plan in its own worktree. It
routes an unmeetable done-when to the owner as one batched question, whose answer becomes an
amendment. It runs the close review through a fresh agent and merges. Machine load is held by
scripts and hooks rather than by prose: a build-slot lock, a memory-capped scope per command, one
exclusive GPU lock, and a live-session runner that holds that lock while the owner judges a
window. That project also keeps `.claude/` and `CLAUDE.md` out of its public repository, in a
nested repository of their own.

The harness here carries machine-specific and owner-specific material (absolute paths, the box's
CPU and GPU, dated owner rulings) that has no reader in a public repository. Every edit to it also
rides `main`'s CI and the release.

## Decision

We will run approved plans from an **orchestrator session**: the owner's interactive session loads
an `orchestrate` skill, written for this repository and not copied from `../voxel-engine`. It
starts one implementer subagent per approved plan in a worktree under `.claude/worktrees/`
(ADR-0182 stands), amends a plan through `architect` when a done-when cannot be met, and runs each
close review in a fresh agent that wrote none of the code. It merges into `main` and **tags a
release at every plan close**, as the close ceremony already does. The orchestrator replaces the
automatic `dev` ↔ `studio-builder` handoff of ADR-0188: it starts whichever lane the next phase's
owner tag names. The machine is protected by scripts and hooks, not by convention: build slots, a
memory cap per command, one GPU lock, and the live-session runner. **The approval is still the
"go"**, and a `human` phase with `**Blocks merge:** no` (ADR-0249) is still owed after the merge.
The conductor is deleted once one plan has run end to end under the orchestrator.

We will also move the agent harness **out of the public repository** into the owner's private
`LLM_Skills` repository, which holds the harnesses of all the owner's projects
(`projects/<name>/`) and the user-level skills (`shared/`). It is cloned once, at
`~/Work/LLM_Skills`. In this repository `.claude/` stays a real, ignored directory for runtime
state only: lane worktrees, `settings.local.json` and lock files. `skills/`, `hooks/` and
`settings.json` in it, and the root `CLAUDE.md`, are symlinks into
`LLM_Skills/projects/ritmolux/`, made by that repository's `link.sh`. A lane worktree has no
harness of its own, because the harness is not tracked here. The orchestrator wires every new
worktree with `link.sh` before starting a lane in it. The main repository ignores `.claude/` and
`CLAUDE.md`, and its history keeps every earlier version. The project's
cross-cutting non-negotiables, which public specs and code comments cite, move to a public
`docs/principles.md` first, so no tracked file cites a document a reader cannot open.

## Consequences

### Positive
- A judgement no longer parks a plan for a session: the orchestrator asks, the architect amends,
  the lane resumes. The owner's attention goes to decisions and windows, batched.
- Lanes in parallel stop fighting over the machine: the slot lock, the memory cap and the GPU lock
  are enforced, and the owner's window holds the GPU while it is open.
- About 16k lines of conductor code, its ledger, its readiness command and the `.claude/`
  declaration gate leave the repository.
- Harness edits no longer touch `main`, CI or a release; the public repository holds the product.

### Negative
- **The orchestrator needs a live session.** If it ends, lanes stop. Lane state must survive in
  the plan's implementation log and the worktree, and a long-running subagent needs a checkpoint
  and a fresh start. Nothing runs overnight unattended the way the conductor could.
- **Most of the rules are prose.** Only the hooks and the lock scripts are mechanical. A rulebook
  that grows a dated clause per incident becomes the accretion it replaced; it has to be pruned.
- **Some decisions are made without the owner.** A merge does not wait on an open question with a
  recommended answer: the orchestrator takes it and reports it in the merge digest.
- **The harness loses CI and its tie to code history.** Hook tests run only locally, and a harness
  commit in `LLM_Skills` no longer lines up with the code commit it was written against.
- **A checkout without `LLM_Skills` has no harness.** A fresh clone, or a worktree nobody ran
  `link.sh` on, runs agents with no skills, no hooks and no `CLAUDE.md`, and nothing warns.
  A lane worktree is the case that matters, because it used to get the harness for free.
- Parallel implementer agents and fresh reviewers cost more tokens per plan than headless
  sessions did.

### Neutral
- ADR-0156's scoped per-phase gate and once-per-plan full suite are unchanged; they move from the
  conductor's prompts into the lane rules.
- Accepted ADRs and closed plans keep their mentions of `CLAUDE.md` and the conductor as history.

## Alternatives considered

### Alternative A — keep the conductor and add load control
Build slots and a GPU lock could be added to the conductor. It would still park on every judgement,
and the parks, not the load, are where 89 % of a plan's life went. That is the trade this ADR
reverses.

### Alternative B — copy `../voxel-engine`'s harness as it stands
Its lane rules name that repository's test tiers (`test-changed.mjs`, the `gate` and `soak`
profiles), its paths and its incidents, and run to about 450 lines of dated clauses. Copied, most
of it would be wrong here and the rest unpruned. The scripts and hooks are adapted; the prose is
rewritten for this repository and starts small.

### Alternative C — adopt the orchestrator but keep `.claude/` in the public repository
This keeps CI on the hooks and harness history next to code history. It also keeps
machine-specific rules and owner rulings in a public repository, and keeps every harness edit on
`main`'s CI and release path. The owner chose the private harness.

### Alternative D — a nested repository per project, as `../voxel-engine` has it
`.claude/` becomes its own git repository in each project. That needs no symlinks, but it means one
remote per project, or a subtree sync of each into one shared remote. The owner wants one
repository for every project's harness and the shared skills, and runtime state (lane worktrees
with their `target/` directories) would sit inside the versioned tree, kept out only by a
`.gitignore`.
