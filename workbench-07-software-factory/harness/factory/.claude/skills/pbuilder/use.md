<!-- Installed by builder init or npx skills add. A reinstall replaces local edits. Put project-specific guidance in AGENTS.md instead. -->

# Running a schematic

This guide covers `builder execute`, which runs a schematic against a real project workspace, and `builder validate`, which checks the code afterwards. The CLI documents its own flags and errors: `builder execute --help` and `builder validate --help` give the flag rules, and every error carries its remedy. This guide covers what the CLI does not tell you.

## Read schema.json first

The `builder` CLI's own source code, its tests and any documentation about `builder` itself are OUT of bounds for following this guide. Your own workspace is the opposite: `project-builder.json`, `collection.json`, `schema.json`, and `factory.ts` in the project you are working on are IN bounds, and reading them is MANDATORY wherever this guide calls for it, starting right here.

**Step 0**: before invoking anything, read the schematic's `schema.json` in your workspace, or run `builder info <collection>:<schematic> --output=json`. Either one gives **every input the schematic can take**, with its type, default and whether it is required, so you can pass them all up front as flags and never need to be asked for one. A path-mode schematic keeps it at `schematics/<name>/schema.json`; a collection-mode schematic keeps it next to the factory its `collection.json` names (see choose.md).

## The invocation

**Step 1**: invoke once with everything Step 0 told you, fully declared:

```
builder execute <collection>:<schematic> --<name>=<value> [--<name>=<value> ...]
```

`builder execute --help` says which flags go before the positional `<collection>:<schematic>`. A `list`-typed input takes one flag per value (`--tags=foo --tags=bar`), never a single comma-joined string.

`builder execute` never prompts: it runs with what you gave it, or it fails and names what is missing. Never pass `--interactive` yourself. It asks a person at a terminal for missing inputs; give every input as a flag instead.

## Run it standalone, one per shell call

Run `builder execute` standalone, **one per shell call**. Never chain it inside `&&`, `;`, a pipe, a loop or a subshell alongside other commands. A compound invocation can hide its own exit code, which breaks the recovery ladder below, and the native engine can die with a system fault inside one (Family 5 below asks about exactly this).

## Blind runs reveal only REQUIRED inputs

A blind run, invoking with no schematic flags at all, reveals **only missing REQUIRED inputs, never optional ones**. An optional input's absence produces no error and no warning; execute simply proceeds without it. A blind-run failure that names zero or one input is not proof there are no others. Read schema.json (Step 0) for the full set.

## When execute runs for real anyway

Three states let an inputless or under-specified `execute` skip past input validation and run the schematic's factory for real, reporting no missing inputs at all:

1. **No `schema.json` present.** The run carries the warning `warn_schemaless` and validates no input. The warning gives no remedy: when the schematic should take inputs, it needs a `schema.json` (see create.md).
2. **Every required input carries a `default`.** Nothing is left to be missing.
3. **No property is marked `required`.** Same effect, opposite cause.

`builder execute --dry-run <collection>:<schematic>` is the harmless trial run: it prints the plan of what it would write and writes nothing. A dry run shows what one set of inputs would write; it does not tell you the full input set, so Step 0 still comes first.

## When a run fails

### Read the error block bottom-up

The rendered error block carries up to three lines. Read them in this order:

1. **L2 first**: the line with the error code and its detail, for example `execute_missing_required_inputs · resource, method`. This is the actionable content.
2. **Did you mean, second**: `Did you mean: <a, b, c>` lists alternative candidates. Text output cuts the list and ends it with `(+N more)`; `--output=json` gives the full list. For an invalid-enum failure this list IS the legal value set.
3. **The `Fix:` line last**: a remedy for the error code, not tailored to your specific failure. Leading with it misfires on the most common error, missing inputs, whose real remedy is L2 and Did you mean.

A `Fix:` line does not mean there are no Did-you-mean candidates: both lines render when alternatives exist.

**Exception**: for `execute_project_not_initialized`, the `Fix:` line IS the remedy, ahead of L2 and Did you mean. It names two options. Run `builder init` only when the project genuinely has no `project-builder.json`. When this workspace is a worktree or sibling checkout of a project initialised elsewhere, re-run with `--manifest` naming that directory instead; `builder execute --help` lists what `--manifest` requires.

**SDK errors** (`execute_sdk_*`): apply the `Fix:` line, or the `Note:` line for this project's package manager. Some of them ask you to set `"sdk": {"root": "<dir>"}` in `project-builder.json`. Set it ONLY when the adopter told you where an external SDK lives or named a global install path themselves. Never invent a path, since this key edits the adopter's own config.

The "Schematic options" table shown alongside a failure lists the values **you passed**, never the schematic's available options. An empty `(none)` there means you passed nothing, not that the schematic takes no options.

### Remedy by exit code

The exit code names the family of the failure:

- **2** (yours): a missing-inputs failure names ALL missing inputs at once; do not fix one and re-run repeatedly. An invalid-value failure means re-read schema.json; do not guess-iterate.
- **3** (config): a workspace configuration problem. For a resolution failure, Did you mean lists the collections and schematics actually registered. Other codes name the workspace file to repair by hand; apply the `Fix:` line, then re-run.
- **4** (SDK): apply the `Fix:` line, or the `Note:` for this project's package manager. This family only surfaces after your inputs validated.
- **5** (engine): re-run once, first checking the invocation was not inside a compound shell command (see "Run it standalone" above).
- **6** (findings): `builder validate` found a problem; see the last section.
- **130** (cancelled): someone pressed Ctrl-C; no remedy needed.
- **1** (internal): **not your input**. Stop and report it; retrying will not help.

### Stop after two identical failures

Two consecutive failures with the SAME error code mean stop and report. Do not attempt a third identical retry.

## Which binary is which

The CLI binary is `builder`. `pbuilder-codegen` is the SDK's separate binary, run when a schematic is authored or its schema is regenerated (see create.md); you do not invoke it in normal use. There is no `pbuilder` command.

## Confirming codegen ran

After a `schema.json` edit, `pbuilder-codegen` regenerates `schema.generated.ts`. The reliable way to confirm regeneration happened is the `@schema-digest` comment inside `schema.generated.ts` changing. "The file exists" proves nothing, since it always does.

## After a successful run

`execute` prints the files it created and modified. That list, not your memory of the schematic, is the source of truth for what happened. Read it.

When the run collides with a file that already existed, `settings.conflictPolicy` in `project-builder.json` decides the outcome. The default, `"child-wins"`, means the schematic's output overwrites what was already there. Know this before assuming a collision was silently ignored, or silently destructive.

Before continuing the original task, review the files the run actually wrote against what the task asked for, not against what you expected the schematic to do.

When `builder info` warns that the schematic you just ran is never selectable, run the `builder describe` command the warning gives, so a future Selection (see choose.md) can find it.

## Check the code with `builder validate`

After you write or generate code, run `builder validate` with no argument. It runs every evaluation schematic of the manifest in a Dry Run, writes nothing, and reports what each one found. Run it standalone, like `execute`. `builder validate --help` covers naming one evaluation and narrowing what it reads.

Each finding is one line:

```
<severity> <rule> <path>:<line>:<column> — <message> (fix: <schematic>) [<source>]
```

A finding with the severity `error` fails the check with exit code 6. A warning does not, but read the warnings anyway. The line and column are 1-based; a finding may leave out the range, or the path too. The source names the evaluation that reported it.

Fix every `error` finding before you call the task done. When a finding carries `(fix: <schematic>)`, run that schematic instead of editing by hand. The text line shows only the schematic's name, so rerun `builder --output=json validate` to read the fix's `inputs` too, and pass each one as a flag, with `--dry-run` first:

```
builder execute --dry-run <fix schematic> --<input>=<value> [...]
```

Then run it without `--dry-run`, review what it wrote, and run `builder validate` again until no `error` finding remains. Fix a finding without a fix by hand, and so too when the warning `warn_fix_schematic_unresolved` says this manifest does not register the fix's schematic.

Any other `validate_*` error carries its own `Fix:` or `Note:` line. An incomplete check never counts as passed.
