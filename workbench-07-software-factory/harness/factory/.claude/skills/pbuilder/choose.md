<!-- Installed by builder init or npx skills add. A reinstall replaces local edits. Put project-specific guidance in AGENTS.md instead. -->

# Choosing a schematic

Selection finds the schematics that do what a task needs and tells you what to run and what is left to write by hand. Every command takes `--output=json`; use it, and read only the fields named here. The CLI gives the evidence; you judge what the Jobs are, which input values to pass, and whether a result really does the Job.

## When to enter

Enter Selection before hand-writing code that may be a pattern, or when the request resembles something written before in this workspace. Skip it for a one-off change to a single file with no pattern in sight.

## 1. Goal to Jobs

First, split the Goal into Jobs before searching. A Job is a verb plus an object that names one action, such as "expose an endpoint" or "add a route test". "Add a users endpoint with its test" is two Jobs. Word each Job the way schematics declare theirs: the Shortlist compares phrases, not meanings, so try a synonym when a Job finds nothing.

## 2. Shortlist

```
builder selection shortlist --job "<job>" --job "<job>" --output=json
```

Pass one `--job` per Job. It reads only what generators declare and needs no SDK. Never read the whole catalog to choose. Read these fields:

- `candidates`: the generators that cover a Job, most Jobs first, never cut. Each has `name`, `covers`, and `inputs` with each input's description, type, `required`, `default` and `enum`.
- `rest`: when present, every other selectable generator, with the same fields. Read it when no Candidate fits: a generator declares its Jobs in its own words, so one may do the Job under another phrase. Treat a match as a Candidate.
- `next_step`: absent when `candidates` is empty. Always follow the next step the Shortlist gives; it is evidence, not a recommendation.

A `warn_schematic_unselectable` warning names a generator that lacks a title and Jobs or has an input without a description. Report it to the user with the command it gives. Never pick that schematic by hand. An empty Shortlist means no schematic declares any of your Jobs: when nothing in `rest` fits either, go to Resolution as no-match.

## 3. Inputs

Always decide the inputs of each Candidate before its Dry Run or its `execute`. Take them from `inputs` in the Shortlist; no other call is needed. Choose each value from the task and the input's description. When the task does not settle an input, ask the user; never guess a value to get a Run through.

## 4. Next step

`next_step.kind` says what to run, and each command carries a `<placeholder>` for every input. Replace each one with the value you decided.

- `execute`: exactly one Candidate covers every Job. Run its command. There is no Dry Run; judge Coverage from the operations the Run applied, which stand in for the Plan.
- `dry-run`: the Shortlist leaves the choice open. Run a Dry Run of each Candidate, in order. Stop once the Candidates you have confirmed cover every Job:

```
builder selection dry-run <collection>:<schematic> --<input>=<value> --output=json
```

The Dry Run writes nothing. Its `plan` lists each operation with its content: `content` holds the whole file for a `create` or a `copyIn`; `diff` holds a unified diff for a `modify`, or `content` the whole new file when `read_omitted` is true; a `delete`, a `rename` and a `copy` carry none; `binary: true` marks a file that is not text. `builder execute --dry-run` omits the content, so use `builder selection dry-run` to choose.

## 5. Coverage

Then judge from the Plans which Jobs each Candidate covers. Read the content and the diffs, not the paths: a Plan that creates the right file with the wrong code does not do the Job. The Plan wins over what the schematic declares, so drop a Candidate whose Plan does not fulfil a Job it declares, whatever its rank.

When you drop one, record a Mismatch with the declared Job, the inputs used and the Plan. There is no command for it yet: put the Mismatch in your report to the user, so the schematic's owner can fix it. Note what a partly fulfilled Job lacks; it decides the Gap below.

## 6. Resolution

| Coverage | Verdict | What to do |
|---|---|---|
| One Candidate covers every Job | `select` | Run it. |
| Several Candidates cover every Job together | `compose` | Run them in a Sequence, in the order their Plans need. |
| More than one Candidate covers every Job on its own | `ambiguous` | List the alternatives by qualified name and let the user decide. |
| Some Jobs are covered | `partial` | Run the covered part as `select` or `compose`. Each Job left over is a Gap. |
| No Job is covered | `no-match` | Every Job is a Gap. |

A Gap is `extend` when a Candidate's Plan fulfils its Job only partly, `create` when its Pattern in `.project-builder/patterns/` has three sightings (see create.md), and `manual` otherwise. When a Gap is both `extend` and `create`, `extend` wins. A Gap you do not create is a sighting of its Pattern: record it as create.md says. Tell the user each Gap and its kind.

## 7. Run

Run what the verdict chose, unless the `execute` next step already ran it, with exactly the inputs you decided:

```
builder execute <collection>:<schematic> --<input>=<value>
```

Run each `execute` on its own (see use.md). Then write the Gaps: an `extend` Gap by editing what the schematic generated or by proposing the change to its owner, a `create` Gap through create.md, and a `manual` Gap by hand.

## Only generators are chosen

The Shortlist lists only generators; `builder execute` refuses `setup`, `teardown` and `evaluation` schematics, so never choose one to generate code. Evaluations run through `builder validate` after you write code (see use.md). Inline entries (under a collection's `schematics` key in `project-builder.json`) are not executable either. Every schematic is named `<collection>:<name>`, for example `default:<name>`.

## Reaching a collection outside this working directory

Every command here takes `--manifest <path>` (or `BUILDER_MANIFEST`, which the flag overrides) to read collections from another directory, such as the main checkout of a worktree. `builder execute --help` lists what it requires of both directories.

## Fallback: a CLI without `builder selection`

Use the `builder info` ladder instead of steps 2 to 5:

1. `builder info --output=json` lists the collections.
2. `builder info <collection> --output=json` lists each schematic's role, title, Jobs, keywords, `selectable` flag and description. Keep the generators whose Jobs or title match the task.
3. `builder info <collection>:<schematic> --output=json` gives each input's description, type, required flag, default and enum. Decide the inputs from it.
4. `builder execute <collection>:<schematic> --dry-run` lists the operations without content; judge from the paths as well as you can, and say so to the user.

When `builder info` itself is missing, read `project-builder.json`. A schematic is registered as a path entry, `"<name>": {"path": "./schematics/<name>"}`, whose `schema.json` sits in that directory; through a `collection.json`, where each `schema.json` sits next to its factory; or inline, which is not executable. Each entry carries `title`, `jobs`, `keywords` and `description`, and each `schema.json` describes the inputs. Treat unknown top-level keys as legal: `builder init --force` preserves them.

## When nothing is registered

An empty `collections` map in `project-builder.json` leaves nothing to choose from. Go straight to create.md.
