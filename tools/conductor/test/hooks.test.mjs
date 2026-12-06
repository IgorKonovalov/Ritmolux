// Bite checks for the two PreToolUse hooks the conductor depends on. Each case runs the hook the
// way the harness does — a child process fed the tool-call JSON on stdin — and reads its decision.
// A hook that stopped denying shows up as a named case going red, and so does one that started
// denying a near miss.
//
// The hooks live in the private harness repository, reached through the `.claude/hooks` link. A
// checkout without the link (CI, an unwired worktree) skips every case here rather than failing.

import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { existsSync, readFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { test as nodeTest } from "node:test";
import { fileURLToPath } from "node:url";

import { tmp } from "./helpers.mjs";

const REPO = resolve(dirname(fileURLToPath(import.meta.url)), "..", "..", "..");
const SUITE_HOOK = join(REPO, ".claude", "hooks", "conductor-suite-lock.js");
const BACKGROUND_HOOK = join(REPO, ".claude", "hooks", "conductor-no-background.js");
const WIRED = existsSync(SUITE_HOOK) && existsSync(BACKGROUND_HOOK);
const test = (name, fn) => nodeTest(name, { skip: !WIRED && "no .claude/hooks link in this checkout" }, fn);

/** Runs a hook the way the harness does — a child process fed the tool-call JSON on stdin. */
function decideCall(hook, call, env = {}) {
  const base = { ...process.env };
  delete base.RLX_CONDUCTOR;
  const r = spawnSync(process.execPath, [hook], {
    input: JSON.stringify(call),
    env: { ...base, ...env },
    encoding: "utf8",
  });
  assert.equal(r.status, 0, `hook exited ${r.status}: ${r.stderr}`);
  const out = JSON.parse(r.stdout);
  return out.hookSpecificOutput?.permissionDecision ?? "allow";
}

function decision(hook, command, env = {}) {
  return decideCall(hook, { tool_name: "Bash", tool_input: { command } }, env);
}

const CONDUCTOR = { RLX_CONDUCTOR: "1" };

const SUITE_DENIED_UNDER_CONDUCTOR = [
  "cargo nextest run --workspace",
  "cargo nextest run --workspace -P fast",
  "cargo test -p rlx-core",
  "cargo +nightly test",
  "cd core && cargo nextest run",
  "cargo llvm-cov nextest --workspace",
  "node tools/conductor/with-lock.mjs close -- cargo nextest run --workspace",
  "cargo nextest run -p rlx-core",
  "cargo nextest list --workspace && cargo nextest run",
  "cargo nextest list -p rlx-core; cargo test -p rlx-core",
];

const SUITE_ALLOWED_UNDER_CONDUCTOR = [
  "node tools/conductor/with-lock.mjs suite -- cargo nextest run --workspace",
  'node "C:/Users/Some One/WORK/Ritmolux/tools/conductor/with-lock.mjs" suite -- cargo nextest run -P fast',
  "cargo clippy --workspace --all-targets -- -D warnings",
  "cargo fmt --all --check",
  "echo cargo test",
  'git commit -m "test(core): cargo nextest run is green"',
  "cargo nextest list -p rlx-core",
  "cargo nextest list --workspace",
  "node tools/conductor/with-lock.mjs suite -- cargo nextest list -p rlx-core",
];

for (const command of SUITE_DENIED_UNDER_CONDUCTOR) {
  test(`suite hook denies under RLX_CONDUCTOR=1: ${JSON.stringify(command)}`, () => {
    assert.equal(decision(SUITE_HOOK, command, CONDUCTOR), "deny");
  });
  test(`suite hook allows outside the conductor: ${JSON.stringify(command)}`, () => {
    assert.equal(decision(SUITE_HOOK, command), "allow");
  });
}

for (const command of SUITE_ALLOWED_UNDER_CONDUCTOR) {
  test(`suite hook allows under RLX_CONDUCTOR=1: ${JSON.stringify(command)}`, () => {
    assert.equal(decision(SUITE_HOOK, command, CONDUCTOR), "allow");
  });
}

// A conductor session that backgrounds a command and ends its turn loses that work: nothing
// re-invokes a headless session. The hook is the layer that refuses it before it starts.

const BACKGROUND_CALLS = [
  { tool_name: "Bash", tool_input: { command: "cargo nextest run --workspace", run_in_background: true } },
  { tool_name: "PowerShell", tool_input: { command: "npm --prefix studio run build", run_in_background: true } },
  // The CLI accepts the string form of the flag as well as the boolean.
  { tool_name: "Bash", tool_input: { command: "node scripts/toc.mjs", run_in_background: "true" } },
];

const FOREGROUND_CALLS = [
  { tool_name: "Bash", tool_input: { command: "cargo nextest run --workspace" } },
  { tool_name: "Bash", tool_input: { command: "cargo nextest run --workspace", run_in_background: false } },
  { tool_name: "PowerShell", tool_input: { command: "git status" } },
  // The words in a commit message are not a request to background anything.
  { tool_name: "Bash", tool_input: { command: 'git commit -m "docs: never run_in_background in a session"' } },
];

for (const call of BACKGROUND_CALLS) {
  test(`background hook denies under RLX_CONDUCTOR=1: ${JSON.stringify(call.tool_input.command)}`, () => {
    assert.equal(decideCall(BACKGROUND_HOOK, call, CONDUCTOR), "deny");
  });
  test(`background hook allows it outside the conductor: ${JSON.stringify(call.tool_input.command)}`, () => {
    assert.equal(decideCall(BACKGROUND_HOOK, call), "allow");
  });
}

for (const call of FOREGROUND_CALLS) {
  test(`background hook allows the foreground call: ${JSON.stringify(call.tool_input.command)}`, () => {
    assert.equal(decideCall(BACKGROUND_HOOK, call, CONDUCTOR), "allow");
  });
}

test("the background hook's denial says why, so the session runs it in the foreground instead", () => {
  const r = spawnSync(process.execPath, [BACKGROUND_HOOK], {
    input: JSON.stringify(BACKGROUND_CALLS[0]),
    env: { ...process.env, ...CONDUCTOR },
    encoding: "utf8",
  });
  const reason = JSON.parse(r.stdout).hookSpecificOutput.permissionDecisionReason;
  assert.match(reason, /cargo nextest run --workspace/);
  assert.match(reason, /foreground/);
  assert.match(reason, /ADR-0205/);
});

test("the suite hook logs every call to RLX_HOOK_LOG under the conductor, whatever it decides, and nothing outside it", () => {
  const dir = tmp("rlx-hooklog-");
  const log = join(dir, "0101-01-implement.log");
  assert.equal(decision(SUITE_HOOK, "git status", { ...CONDUCTOR, RLX_HOOK_LOG: log }), "allow");
  assert.equal(decision(SUITE_HOOK, "cargo test -p rlx-core", { ...CONDUCTOR, RLX_HOOK_LOG: log }), "deny");
  const lines = readFileSync(log, "utf8").trim().split("\n").map((l) => JSON.parse(l));
  assert.deepEqual(lines.map((l) => [l.hook, l.tool, l.decision]), [
    ["conductor-suite-lock", "Bash", "allow"],
    ["conductor-suite-lock", "Bash", "deny"],
  ]);

  const outside = join(dir, "outside.log");
  assert.equal(decision(SUITE_HOOK, "git status", { RLX_HOOK_LOG: outside }), "allow");
  assert.equal(existsSync(outside), false, "no RLX_CONDUCTOR, no log");
  // An unwritable log path never changes the decision.
  assert.equal(decision(SUITE_HOOK, "cargo test", { ...CONDUCTOR, RLX_HOOK_LOG: join(dir, "missing-dir", "x.log") }), "deny");
});
