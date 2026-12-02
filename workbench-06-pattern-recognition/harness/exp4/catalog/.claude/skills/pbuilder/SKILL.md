---
name: pbuilder
description: Project Builder — the `builder` CLI and @pbuilder/sdk. Routes to how to run a schematic, how to pick one for a task, and when to author a new one. Load before generating code in this workspace, before hand-writing anything that looks like a repeated pattern, and whenever a `builder` command fails.
---
# Project Builder — agent router

**Mindset**: where a pattern repeats, code is GENERATED. `project-builder.json`
registers collections of schematics — prefer running one over hand-writing.

## Load ONE file, act on it, then come back

| If you are about to… | Load | Not for |
|---|---|---|
| write code, unsure a generator exists: find, Dry Run and pick the schematics that do the task | [choose.md](choose.md) | running one |
| run a schematic you picked, recover a failed `execute`, or check finished code with `builder validate` | [use.md](use.md) | picking one |
| author a schematic, or nothing fitted a repeated pattern | [create.md](create.md) | one-off code |

If no row matches, you do not need this skill.

## Guardrails — read before running anything

These commands work today: `builder init`, `builder new schematic <name>`, `builder new collection <name>`,
`builder execute <collection>:<schematic> --<input>=<value>`, `builder info [<collection>[:<schematic>]]`,
`builder selection shortlist --job <job>` and `builder selection dry-run <collection>:<schematic>` (choose.md),
and `builder validate [<collection>:<schematic>]`, which Dry-Runs a schematic and exits 6 on an evaluation's
`error` finding or a generator's drift. Everything else in `--help` (`add`, `sync`, `remove`, `skill update`) is a stub that exits not-implemented.
Run `builder execute` STANDALONE, one per shell call — never in a for-loop,
pipe or `&&` chain, or the native engine dies with a system fault. `--dry-run`
prints the plan and writes nothing; without it, every execute writes for real.

These four files are written by `builder init` — do not hand-edit them; put
project-specific guidance in AGENTS.md instead. `builder init --force`
re-applies them and upgrades `project-builder.json` in place, preserving
registered collections, externals and settings.
