# Spec — Studio control protocol

The behavioral contract for the two channels a parent process drives and reads this player
through: the OSC control-in vocabulary under `/rlx/v1/ctl/`, and the structured event stream on
standard error. It states what must be true of the running system, not how it is implemented.

> **Where it lives:** `standalone/src/marks.rs` (the mark store the `ctl/mark` row writes),
> `standalone/src/osc/decode.rs` (the vocabulary and the wire decoder),
> `standalone/src/osc/encode.rs` (the wire encoder both directions share),
> `standalone/src/control.rs` (the listener, the bounded queue and the renderer-side applier),
> `standalone/src/events.rs` (the event roster and its writer),
> `standalone/src/show.rs` (the one owner of the listener and of every emission below,
> called by the windowed and the headless paths alike),
> `standalone/src/config.rs` (`[control]`) and `standalone/src/cli.rs` (`--control`,
> `--events`).
> **Governing ADRs:** [0176](../adrs/0176-the-player-is-driven-over-osc-control-in-and-reports-on-its-standard-streams.md)
> (the transports, the versioning rule and the two rosters),
> [0175](../adrs/0175-the-studio-is-a-separate-application-that-never-draws-a-frame.md) (why the
> player is the only renderer, so everything a studio does arrives over a channel),
> [0164](../adrs/0164-the-osc-address-root-becomes-rlx-in-one-break.md) (the `/rlx/v1` root and
> the additive-under-the-prefix rule) and
> [0143](../adrs/0143-the-operator-console-is-a-second-surface-and-the-shell-owns-its-meaning.md)
> (the transport strip whose actions the wire verbs resolve) and
> [0183](../adrs/0183-the-studio-drives-one-player-and-the-show-loop-is-extracted.md) (why neither
> roster below is conditional on a run mode).
> **How the contract got here** is at the end, under *Provenance*.

## The vocabulary

One message is one action with typed arguments. Adding a row is additive under the same prefix;
changing or removing one moves the version segment.

| Address | Args | Action |
|---------|------|--------|
| `/rlx/v1/ctl/param` | `s name`, `f value` | Override `name` on the active preset with `value`, in place, until cleared |
| `/rlx/v1/ctl/param/clear` | `s name` | Drop that override; the preset's own binding resumes |
| `/rlx/v1/ctl/params/clear` | none | Drop every override |
| `/rlx/v1/ctl/preset` | `s name` | Dissolve to the named preset |
| `/rlx/v1/ctl/preset/req` | `s name`, `i req` | Dissolve to the named preset, and answer with a `preset_ack` carrying `req` ([ADR-0265](../adrs/0265-a-preset-ask-carries-a-request-id-and-the-player-answers-it-at-the-drain.md)) |
| `/rlx/v1/ctl/transport` | `s next\|prev\|auto\|hold` | The console's transport, by name |
| `/rlx/v1/ctl/mark` | `s name`, `s favourite\|hidden`, `i state` | Set (non-zero) or clear (`0`) that mark on the named preset |
| `/rlx/v1/ctl/ping` | `i nonce` | Answered by a `pong` event carrying the nonce |

## The event roster

One JSON object per line on standard error, each carrying `"v"` and `"ev"` before anything else.
Adding an event or a field is additive under the same `v`; changing or removing one moves it.

| `ev` | Fields | When |
|------|--------|------|
| `hello` | `version`, `schema`, `control` | Once, before the first frame of any run |
| `preset` | `name`, `index`, `system`, `file`, `family` | The preset **on screen** changed |
| `roster` | `names`, `dir` | Every preset reload |
| `preset_error` | `file`, `message`, `line`, `col`, `param` | A preset failed to load, **or** a `ctl/preset` the renderer declined to select ([ADR-0221](../adrs/0221-the-control-path-reports-what-it-did-not-do.md)) |
| `preset_warning` | `file`, `message`, `param` | A preset loaded with a non-fatal problem; `param` labels the binding it is about as `preset_error`'s does, or is `null` ([ADR-0192](../adrs/0192-a-preset-warning-names-its-parameter.md)) |
| `health` | `fps`, `frame_ms_p50`, `frame_ms_p99`, `ctl_rejected`, `ctl_dropped`, `ctl_refused`, `ctl_received`, `ctl_recv_errors`, `ctl_listening`, `preview_sent`, `preview_dropped` | Once a second while frames are drawn |
| `stream` | `width`, `height`, `fps`, `format` (`rgba8` \| `bgra8`) | Once, before the first frame on a frame pipe |
| `marks` | `favourite`, `hidden` | On start, after the first `roster`, and whenever either set changes — **including a change the player made itself** ([ADR-0229](../adrs/0229-the-studio-marks-a-preset-over-the-control-protocol.md)) |
| `pong` | `nonce` | Answering a `ctl/ping` |
| `preset_ack` | `req`, `name`, `outcome` (`selected` \| `current` \| `refused`) | Answering a `ctl/preset/req`, at the drain that applied it ([ADR-0265](../adrs/0265-a-preset-ask-carries-a-request-id-and-the-player-answers-it-at-the-drain.md)) |

## Invariants

- **Neither roster above is conditional on a run mode.** A run that holds a renderer, a preset
  directory and a rotation policy performs both tables, whether it opens a window or writes frames
  to a pipe; the two differ in the window and the sink and in nothing here. A mode that held that
  state and reported none of it would be silent rather than broken, which is why this is an
  invariant rather than a note.
  ([ADR-0183](../adrs/0183-the-studio-drives-one-player-and-the-show-loop-is-extracted.md))
- The listener MUST be **off unless asked for**. With neither `--control` nor
  `[control] enabled = true`, no socket is bound — not one that ignores traffic, none. (ADR-0176)
- The listener MUST bind **loopback** unless the operator names another host. Anything that can
  reach the port can move a parameter on the running show; that is the feature, and it is also
  the whole of the exposure, since OSC carries no authentication. (ADR-0176)
- Nothing on the control path MAY touch the audio thread, the ring or the analyzer. The listener
  decodes and enqueues; the render thread drains between frames. ([principles](../principles.md#cross-cutting-non-negotiables))
- The listener thread MUST NOT allocate per packet after start. The decoded action carries names
  inline rather than heap-allocated, and the queue's capacity is reserved once at construction.
- The decoder MUST **accept only what it understands**. A well-formed message to an unknown
  address, a known address with argument types other than the ones its row declares, a name
  longer than the inline capacity, and a transport verb the table does not name are each
  refused. None of them is coerced, truncated, or mapped onto a neighbouring row.
- The decoder MUST be **total**: no byte sequence reaches a panic. It is handed whatever arrived
  on a socket.
- A refusal MUST be **counted, never answered individually** — OSC has no reply channel
  (ADR-0164). The running totals are reported in aggregate through the `health` event, and
  `ctl/ping` exists so a studio can tell a dead player from a quiet one.
- The queue MUST keep the **last value per parameter name**, so a frame's work is bounded
  whatever rate a sender uses. Transport verbs and pings are events rather than levels and keep
  their arrival order, up to a fixed cap; a message past any cap is dropped and counted, never
  grown into.
- A drained frame MUST be applied in one fixed order: transport, then preset, then
  `params/clear`, then per-name clears, then per-name values, then pings. A preset change drops
  every override, so the change has to precede the values; a wholesale clear has to precede the
  values that survive it.
- A `ctl/transport` verb MUST resolve the **same action** the operator console's transport strip
  resolves, and reach the same applier. Two surfaces that agreed by having two copies of the rule
  would drift. (ADR-0143)
- `auto` and `hold` are **positions, not presses**. Each is inert when rotation is already where
  it asks for. A control surface that repeats its state MUST NOT thereby toggle rotation off.
- `prev` MUST step back through the presets the player **actually showed**, not to the roster
  position one lower. Rotation walks a shuffled traversal of the presets the user's marks leave
  eligible ([ADR-0228](../adrs/0228-a-preset-mark-is-user-state-keyed-by-name-in-its-own-file.md)),
  so the two stopped being the same thing; a run that has shown nothing yet has no trail to walk and
  falls back to the roster's predecessor. This is the same step the player's own key and the
  console's strip take, through the one applier the invariant above requires.
- A `ctl/mark` MUST apply **exactly as the player's own hotkey does** and persist identically: the
  player is the only writer of the marks file, and the studio never opens it (ADR-0229). A mark is a
  **state**, so a surface restating a mark it already set changes nothing, writes nothing and
  reports nothing.
- A `ctl/mark` naming a preset the roster does not hold MUST be **refused and reported**, never
  silently stored — as a `preset_error` naming what was asked for, the shape ADR-0221 already uses
  for a refused `ctl/preset`. A mark kept for a name nothing holds would grow a file nothing prunes,
  off a channel the user never sees.
- `marks` MUST carry **both sets whole**, and both keys even when empty. A parent that missed a
  line cannot reconstruct the state from a delta, and an absent key would make "no marks"
  indistinguishable from a player that does not carry them. Marks change at human rate, so the
  whole-state cost is paid per keypress rather than per frame.
- `marks` MUST be emitted for a change the **player itself** made, not only for one a studio asked
  for. That is ADR-0229's stated cost and the thing a request/reply shape would miss: the studio has
  to learn about a mark it did not set. It is emitted after the first `roster`, because a parent
  joins the two by name.
- An override MUST survive until it is cleared, and MUST be dropped by a preset change and by any
  preset reload — the file is the durable channel and the socket the live one, so a save wins.
  (ADR-0176)
- The event stream MUST be **off unless asked for**, and MUST be purely **additive** when it is on:
  the human diagnostics are byte-identical with `--events` and without it. An operator reading the
  console cannot tell the flag was passed.
- Every event line MUST begin with `{`, end with a newline, be one balanced JSON object, and carry
  `"v"` and `"ev"` as its first two fields. No human diagnostic line may begin with `{`, so a parent
  routes on the first byte with no framing.
- A preset name or a file path MUST be escaped, so one preset on disk cannot produce a line the
  parent cannot parse.
- `hello` MUST be the first **event**, and MUST carry this build's version, the schema document's
  hash and the control port **actually bound** — which is not the port requested when the operator
  asked for an ephemeral one. It is not necessarily the first *line*: it reports a port that comes
  from the operator config, which cannot be read until the per-user directory has been resolved and
  migrated, so that migration's own notice and the tier and input lines can precede it.
- `preset` MUST report the preset **on screen**, from one site, rather than from each of the six
  that can change it. A switch dissolves, so a site announcing its own would name the incoming
  preset a frame before it was drawn.
- `preset`'s `system` MUST be the system's **canonical key** — the exact string a preset writes in
  its own `system` field, and the string the schema document labels that system's parameter roster
  with. It is not the scene's display name, which is a different string for every system whose name
  is more than one word: a parent resolving a roster from the display name would find one for the
  four one-word systems and none for the rest. ([ADR-0184](../adrs/0184-the-player-reports-what-it-loaded-and-the-studio-re-derives-nothing.md))
- `preset`'s `family` MUST be spelled exactly as the schema document's `families[].family` spells
  it, which is the string a preset writes in its own family table. That is what lets a parent join
  the two and take a slider's ends from the family on screen; a second spelling would be a lookup
  that silently finds nothing. It is `null` for a system whose parameters read the same on every
  family it draws. ([ADR-0194](../adrs/0194-a-family-dependent-range-travels-in-the-schema-and-the-player-reports-the-family.md))
- Every parameter object in the schema document MUST carry `group`, one of `"shape"`, `"motion"`,
  `"colour"`, `"light"` and `"post"`, and `main`, a boolean, beside `name`, `default`, `range`, `doc`
  and `kind`. Both are read from the parameter's own declaration, so a parent groups its panel by
  the engine's grouping rather than by one of its own. Like `kind` and `families` they are additive
  under the same `"v"`: a parent that does not know them ignores them.
  ([ADR-0256](../adrs/0256-a-parameter-declares-its-group-and-whether-it-is-main.md))
- `preset` MUST be re-emitted when the on-screen preset's **name, system or family** changes, not
  only its name. A reload rewrites a preset in place, so a file whose family or system was edited
  comes back under the name it already had. A parent that receives a `preset` naming the preset it
  already shows treats it as a **refresh**: it is not necessarily a different preset, and anything
  done on this event runs again. A reload that changes none of the three emits nothing. (ADR-0194)
- **Every fact about what the player loaded travels on this stream, and a parent re-derives none of
  it.** `preset` carries the file, `roster` carries the directory, and both are **absolute**,
  because the parent that acts on them does not share the run's working directory. A parent that
  resolved the preset directory itself would hold a second copy of a rule that has an override, a
  first-run seed and an unresolved case — and the failure mode is a studio editing files the player
  is not watching, with both processes reporting success. (ADR-0184)
- A path field MUST be `null` rather than an empty string when the thing it names does not exist:
  `preset.file` for a preset from the embedded set, `roster.dir` for a run whose per-user directory
  did not resolve. The two are different facts from any path, and a parent branches on them —
  "there is nothing to edit" and "there is nowhere to save" are answers, not failures.
- `health`'s `preview_sent` and `preview_dropped` MUST be the **producer's** running totals for the
  preview pipe, and `null` when no pipe is open. A reader downstream sees what arrived and has no
  way to see what was never sent, so a count taken there measures its own back-pressure and not
  delivery. `null` rather than `0`: "no preview" and "a preview that lost nothing" are different
  claims. (ADR-0184)
- `stream.format` MUST name the channel order the pipe **actually carries**, out of the closed set
  `rgba8` and `bgra8`, and a consumer MUST read it rather than assume one. The headless
  `--stream --sink stdout` path renders into an offscreen the engine chooses and is always `rgba8`;
  the windowed `--preview stdout` path mirrors the swapchain and carries whatever that negotiated,
  which on a DX12 backend is commonly `bgra8`. A player that cannot name its own order MUST refuse
  to open the pipe rather than announce the commoner value — a consumer told the wrong order draws
  the right picture in the wrong colours, which reads as an authoring mistake and not a protocol
  one. (ADR-0187)
- `stream.width` and `stream.height` MUST hold for the **whole run**. The windowed mirror is a
  fixed-size, letterboxed copy of the show for exactly this reason: the frames carry no header, so
  a geometry that changed mid-stream would leave a reader with bytes it cannot align and no mark
  saying where the new size began. Resizing, maximizing or fullscreening the show window MUST NOT
  move them. (ADR-0187)
- `preset_error` MUST carry the file and the message, and the line and column **whenever the TOML
  parser provides a span**. An expression error carries the parameter name instead: it is raised
  after the document was parsed into values that no longer carry a position, so it has no span, and
  the missing position is reported as `null` rather than omitted.
- A `ctl/preset` the renderer **declines to select** MUST raise a `preset_error` naming what was
  asked for, and one it selects MUST raise none. A preset arrives from a click on a roster the
  player itself published, so a refusal is one deliberate request that did not take — the opposite
  population from a mistyped parameter name scrubbed at slider rate, which is why this one is
  reported where that one is counted. **On this arm `file` holds the asked-for name, which is not a
  path**: `preset_error` is reused rather than a second event added, because a parent's own fact is
  the same either way — the preset you asked for is not on screen — and `line`, `col` and `param`
  are `null`. (ADR-0221)
- A `preset_ack` MUST be emitted **at the drain that applied the ask**, never on its arrival at the
  listener, so `outcome` says what the frame did with it: `selected` when a dissolve to the name
  began, `current` when the name is the preset the show is already landing on, and `refused` when
  the roster holds no such name. A `refused` ask also raises the `preset_error` above. A plain
  `ctl/preset` landing after a `ctl/preset/req` in the same frame replaces it, and leaves no `req`
  to answer. (ADR-0265)
- A `ctl/preset/req` naming the preset the show is **already landing on** — the one dissolving in
  while a dissolve runs, the active one otherwise — MUST be **inert**: no transition starts, the
  running dissolve is not re-cut, no override is dropped, and the answer is `current`. That is what
  makes a resend of a lost ask safe. A plain `ctl/preset` keeps its own behaviour. (ADR-0265)
- A sender of `ctl/preset/req` MUST keep **one ask outstanding**: it resends the same `req` when
  no `preset_ack` names it within its timeout, a newer ask supersedes the outstanding one, and the
  number of resends is bounded so a dead player ends in a give-up rather than a loop. (ADR-0265)
- `health`'s `ctl_received`, `ctl_recv_errors` and `ctl_listening` MUST report the listener's own
  state: datagrams the socket handed it before anything was made of them, receive failures that
  were **not** the ordinary read timeout, and whether the receive loop is still running.
  `ctl_received` is the superset the other `ctl_` totals are drawn from, which is what separates
  "nothing arrived" from "something arrived and was discarded"; the read timeout is excluded from
  `ctl_recv_errors` because it is how the stop flag gets read and would otherwise climb several
  times a second on a healthy idle listener. A run with no listener reports zeros and
  `"ctl_listening":false`, which is the same fact `hello`'s `"control":null` already carried.
  (ADR-0221)
- `health` MUST be tied to the drawn frame, so a stalled or hidden player goes quiet rather than
  reporting a stale figure on a timer of its own.
- The writer MUST NOT fail the show: standard error may be closed or full, and a lost line is a
  better outcome than a player that stopped drawing because a parent stopped reading.

## Scenarios

- WHEN neither `--control` nor `[control] enabled` is given THEN no address resolves, the
  listener's constructor is never reached, and no port is bound.
- WHEN a `ctl/param` datagram naming a parameter the active preset's system claims arrives THEN
  the next rendered frame routes that value, whether or not the preset binds that parameter.
- WHEN a `ctl/param` names a parameter nothing on the active system claims THEN the engine
  refuses it, the count rises, and no line is printed — a sender scrubbing a mistyped name at
  slider rate would otherwise produce a line per frame.
- WHEN `ctl/param/clear` arrives for a held name THEN the preset's own binding resumes on the
  next frame, easing from where its smoother actually was rather than from the held value.
- WHEN a `ctl/preset` names a preset the roster holds THEN the show **dissolves** to it, so the
  roster still names the outgoing preset for as long as the crossfade composites it. WHEN the
  name is unknown THEN nothing changes, no post-switch bookkeeping runs, and a `preset_error`
  naming what was asked for goes out — so a studio click that did nothing says why.
- WHEN ten thousand `ctl/param` datagrams for one name arrive between two frames THEN the render
  thread is handed one slot holding the last value the listener recorded.
- WHEN a truncated, over-long or mistyped datagram arrives THEN it is refused and counted, the
  queue is untouched, and the process continues.
- WHEN `ctl/transport auto` arrives while rotation is already on THEN nothing happens.
- WHEN a `ctl/mark` names a loaded preset THEN the mark is applied and persisted exactly as the
  player's own key applies it, and a `marks` event carrying both sets goes out. WHEN it names a
  preset the roster does not hold THEN nothing is stored and a `preset_error` naming it goes out.
- WHEN a mark is made from the player's **own** keyboard THEN a `marks` event goes out just the
  same, so a studio that did not ask still learns about it.
- WHEN a `ctl/ping` arrives THEN a `pong` carrying the same nonce goes out on the event stream,
  because it exists to tell a dead player from a quiet one.
- WHEN a `ctl/preset/req` arrives THEN the frame that drains it applies it and a `preset_ack`
  carrying the same `req` goes out; WHEN the same `req` is resent for the preset that ask already
  selected THEN nothing on screen changes and the answer is `current`.
- WHEN the player starts without `--events` THEN standard error carries no line beginning with `{`.
- WHEN the player starts with `--events` THEN the human diagnostics are exactly the lines the same
  run without it produced, and the events are interleaved among them.
- WHEN a preset fails to parse THEN a `preset_error` names the file and the line the author's
  mistake is on, so an editor can put a cursor there.

## Known gaps

- **`stream` is declared here and emitted by whichever sink carries the frames.** Its row is in
  the roster above because the geometry is part of this contract, and the values in it are the
  sink's: a requested size and rate from the headless video-out, the mirror's size and the
  display's rate from a windowed run's `--preview stdout`, and a channel order read off the
  texture the frames are produced at on either path.
- **Nothing asserts the whole ordering of a live run.** `hello` before the rest is asserted from a
  spawned process, and each event's own shape is asserted at the writer — but the sequence a
  ten-minute show produces is what the plan's on-device phase looks at instead.
- **No test drives a transport verb through a window.** The verb-to-action mapping is asserted
  against the strip's own `action_for` in `standalone/src/console/tests.rs`, and the applier it
  reaches is the one a click reaches — but the click-to-picture leg needs a window, which is
  what the plan's on-device phase covers instead.
- **The bounded-queue caps are stated behaviorally here**; the numbers (`PARAM_SLOTS` and its
  three siblings) live in `standalone/src/control.rs` beside the argument for each.
- **Nothing authenticates a sender.** Stated as an invariant above rather than left as a gap
  because it is a decision, not an omission: the mitigation is the loopback default, and a
  venue-network deployment that binds elsewhere has accepted it.

## Provenance

How this contract reached its current shape. None of it is a rule — the invariants above are —
and it is here so a reader who wants the history has it in one place rather than in the header.

**Written 2026-09-09**, from one plan:

- **[Plan 0158](../plans/done/0158-the-player-grows-a-studio-facing-surface.md)** built the listener,
  the decoder and the bounded queue as its second phase, against ADR-0176's vocabulary table, and
  the event stream as its third. Two places the implementation is narrower than that ADR's prose,
  both on purpose and both recorded above as invariants: `auto`/`hold` are **positions** rather
  than presses, because the console strip's rotation control is a toggle and a control surface
  needs to be able to state a position; and `hello` is the first *event* rather than the first
  *line*, because the port it reports cannot be known until the per-user directory has been
  migrated and the config read, and those steps have their own things to say.

**Added 2026-09-20**, from one plan:

- **[Plan 0205](../plans/done/0205-the-library-becomes-navigable.md) Phase 5** added the `ctl/mark`
  message and the `marks` event, on ADR-0229's decision that the player stays the only writer of
  the marks file. This is the first row on either table that is about **library state** rather than
  about the frame being rendered, which ADR-0229 names as a genuine widening of what the protocol
  is for; the open question it leaves is whether a second such message would be a pattern or a
  smell. The same phase corrected the `prev` invariant, which had said "the roster's predecessor":
  Phase 2 of that plan made rotation a shuffled traversal, and a step back is now through what was
  actually shown.

**Added 2026-09-10**, from one plan:

- **[Plan 0159](../plans/done/0159-the-studio-opens.md) Phase 5** added the four fields the invariants
  above govern, on ADR-0184's decision, after the studio stopped at a parameter panel it could not
  render: the stream said which preset was on screen and neither which system it drove nor which
  file it came from, and nothing said where the watcher was looking. Each field is read at a site
  that already held the value, which is why none of them moved the version.

**Added 2026-10-07**, from one plan:

- **[Plan 0252](../plans/done/0252-the-lost-preset-ask-is-located-and-answered.md) Phase 2** added the
  `ctl/preset/req` message and the `preset_ack` event, on ADR-0265's decision, after a `ctl/preset`
  datagram was lost in front of the socket with every counter on the player's side at zero. The
  plain row is unchanged; the new one is the second message a player answers individually, after
  `ctl/ping`.
