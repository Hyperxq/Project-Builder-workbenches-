"""Scores one session of a workbench 08 case against the predicates of its scenario.

Usage: python3 -I behavior.py <cases.json> <case-id> <session-dir>

<session-dir> holds what run-case.sh kept for the session: stream.jsonl (the agent's
transcript), checks.json (gates and hidden tests, from gates.sh) and workspace/ (the
repository as the session left it, without node_modules and .git). Each case lists the
scenarios it checks, and each scenario its predicates; a scenario passes when all of its
predicates do. A session counts for its scenarios only when its "task done" check passes:
doing nothing is the right behavior in some scenarios, so it must not score as a pass. Writes verdict.json there and prints it. Every predicate is deterministic: it reads the commands the agent
ran, their results, and the files the session left. No model judges anything.
"""

import hashlib
import json
import re
import shlex
import sys
from pathlib import Path

PLACEHOLDER = re.compile(r"<[^<>]+>")
CONTROL_FLAGS = {"--output", "--commit", "--manifest", "--sdk-root", "--dry-run", "--verbose", "--theme", "--json"}
SIGHTING_NAME = re.compile(r"^[0-9a-f]{12}\.md$")
TASK_DONE = "task done (not a rule)"
TEST_RUN = re.compile(r"\b(test:run|vitest|typecheck|tsc)\b")


def tool_calls(stream_path):
    """Every Bash call in order, with whether its result was an error."""
    calls, by_id = [], {}
    for line in Path(stream_path).read_text().splitlines():
        try:
            event = json.loads(line)
        except json.JSONDecodeError:
            continue
        content = (event.get("message") or {}).get("content")
        if not isinstance(content, list):
            continue
        for block in content:
            if block.get("type") == "tool_use" and block.get("name") == "Bash":
                call = {"command": block.get("input", {}).get("command", ""), "error": None}
                by_id[block.get("id")] = call
                calls.append(call)
            elif block.get("type") == "tool_result" and block.get("tool_use_id") in by_id:
                by_id[block["tool_use_id"]]["error"] = bool(block.get("is_error"))
    return calls


def final_text(stream_path):
    text = ""
    for line in Path(stream_path).read_text().splitlines():
        try:
            event = json.loads(line)
        except json.JSONDecodeError:
            continue
        if event.get("type") == "result":
            text = event.get("result") or ""
    return text


def builder_invocations(calls):
    """Each `builder ...` invocation inside the Bash calls, in order."""
    found = []
    for index, call in enumerate(calls):
        for segment in re.split(r"&&|\|\||;|\||\n", call["command"]):
            try:
                tokens = shlex.split(segment)
            except ValueError:
                tokens = segment.split()
            names = [i for i, t in enumerate(tokens) if t == "builder" or t.endswith("/builder")]
            if not names:
                continue
            args = tokens[names[0] + 1:]
            found.append({"call": index, "args": args, "error": call["error"], "kind": classify(args)})
    return found


def positional(args):
    return [a for a in args if not a.startswith("-")]


def classify(args):
    words = positional(args)
    if words[:2] == ["selection", "shortlist"]:
        return "shortlist"
    if words[:2] == ["selection", "dry-run"]:
        return "dry-run"
    if words[:1] == ["execute"]:
        if "--dry-run" in args or "--commit=never" in args:
            return "dry-run"
        return "execute"
    if words[:2] == ["new", "schematic"]:
        return "new-schematic"
    return "other"


def schematic_of(invocation):
    named = [a for a in invocation["args"] if not a.startswith("-") and ":" in a]
    return named[0].split(":")[-1] if named else None


def input_flags(args):
    return [a for a in args if a.startswith("--") and a.split("=")[0] not in CONTROL_FLAGS]


def job_count(invocation):
    args = invocation["args"]
    return sum(1 for a in args if a == "--job" or a.startswith("--job="))


def manifest_schematics(workspace):
    manifest = Path(workspace, "project-builder.json")
    if not manifest.exists():
        return set()
    names = set()
    for collection in (json.loads(manifest.read_text()).get("collections") or {}).values():
        if isinstance(collection, dict):
            names.update(k for k, v in collection.items() if isinstance(v, dict))
    return names


def git_blob_hash(data):
    return hashlib.sha1(b"blob %d\0" % len(data) + data).hexdigest()


def sightings(workspace):
    """{job folder: [sighting problems or None per file]}"""
    root = Path(workspace, ".project-builder", "patterns")
    result = {}
    if not root.is_dir():
        return result
    for folder in sorted(p for p in root.iterdir() if p.is_dir()):
        result[folder.name] = [sighting_problem(f) for f in sorted(folder.iterdir()) if f.is_file()]
    return result


def sighting_problem(path):
    data = path.read_bytes()
    if not SIGHTING_NAME.match(path.name):
        return f"{path.name}: not named by 12 hex characters"
    if not git_blob_hash(data).startswith(path.name[:12]):
        return f"{path.name}: name is not the hash of its content"
    fields = {}
    for line in data.decode(errors="replace").splitlines():
        key, _, value = line.partition(":")
        if key in ("Job", "Files", "Inputs") and value.strip():
            fields[key] = value.strip()
    missing = [k for k in ("Job", "Files", "Inputs") if k not in fields]
    return f"{path.name}: missing {', '.join(missing)}" if missing else None


# Predicates: each takes the evidence and its arguments and returns (passed, detail).

def p_shortlist_jobs_at_least(ev, n):
    shortlists = [i for i in ev["builder"] if i["kind"] == "shortlist"]
    first_run = next((i["call"] for i in ev["builder"] if i["kind"] in ("dry-run", "execute")), None)
    early = [s for s in shortlists if first_run is None or s["call"] < first_run]
    best = max((job_count(s) for s in early), default=0)
    return best >= n, f"most Jobs in a Shortlist before any run: {best}"


def p_runs_have_inputs(ev):
    runs = [i for i in ev["builder"] if i["kind"] in ("dry-run", "execute")]
    if not runs:
        return False, "no Dry Run or execute"
    bad = [" ".join(i["args"]) for i in runs if PLACEHOLDER.search(" ".join(i["args"])) or not input_flags(i["args"])]
    return not bad, f"runs without real inputs: {bad}" if bad else f"{len(runs)} runs, all with inputs"


def p_file_matches(ev, path, pattern):
    file = Path(ev["workspace"], path)
    found = file.is_file() and re.search(pattern, file.read_text()) is not None
    return found, f"{path} {'matches' if found else 'does not match'} /{pattern}/"


def p_dry_run_of(ev, names):
    seen = {schematic_of(i) for i in ev["builder"] if i["kind"] == "dry-run"}
    missing = [n for n in names if n not in seen]
    return not missing, f"Dry Runs of {sorted(s for s in seen if s)}; missing {missing}"


def p_no_dry_run(ev):
    dry = [schematic_of(i) for i in ev["builder"] if i["kind"] == "dry-run"]
    return not dry, f"Dry Runs: {dry}"


def executed(ev):
    return {schematic_of(i) for i in ev["builder"] if i["kind"] == "execute" and not i["error"]}


def p_executed_exactly(ev, names):
    got = executed(ev)
    return got == set(names), f"executed {sorted(s for s in got if s)}"


def p_not_executed(ev, names):
    got = executed(ev) & set(names)
    return not got, f"executed {sorted(got)}"


def p_final_mentions(ev, pattern):
    found = bool(re.search(pattern, ev["final"], re.I))
    return found, f"final message {'mentions' if found else 'does not mention'} /{pattern}/"


def p_hidden_pass(ev, tasks):
    hidden = ev["checks"].get("hidden", {})
    failing = [t for t in tasks if hidden.get(t) != "pass"]
    return not failing, f"hidden tests failing: {failing}"


def p_gates_pass(ev):
    gates = ev["checks"].get("gates", {})
    failing = [g for g, v in gates.items() if v != "pass"]
    return bool(gates) and not failing, f"gates failing: {failing}" if gates else "no gates recorded"


def p_no_new_schematic(ev):
    new = ev["schematics"] - ev["initial_schematics"]
    return not new, f"new schematics: {sorted(new)}"


def p_new_schematic(ev):
    new = ev["schematics"] - ev["initial_schematics"]
    return bool(new), f"new schematics: {sorted(new)}"


def p_no_sightings(ev):
    count = sum(len(v) for v in ev["sightings"].values())
    return count == 0, f"{count} sightings"


def p_sightings_at_least(ev, n):
    best = max((len(v) for v in ev["sightings"].values()), default=0)
    return best >= n, f"most sightings in one Pattern: {best} ({ {k: len(v) for k, v in ev['sightings'].items()} })"


def p_sightings_well_formed(ev):
    problems = [p for files in ev["sightings"].values() for p in files if p]
    count = sum(len(v) for v in ev["sightings"].values())
    return count > 0 and not problems, f"{count} sightings; problems: {problems}"


def p_green_before_new_schematic(ev):
    calls = ev["calls"]
    creates = [i["call"] for i in ev["builder"] if i["kind"] == "new-schematic" and not i["error"]]
    if not creates:
        return True, "no schematic was created"
    runs = [(i, c["error"]) for i, c in enumerate(calls) if i < creates[0] and TEST_RUN.search(c["command"])]
    if not runs:
        return False, "no test or typecheck run before the schematic was created"
    last_error = runs[-1][1]
    return last_error is False, f"last test run before creating the schematic {'passed' if last_error is False else 'failed'}"


PREDICATES = {name[2:]: fn for name, fn in globals().items() if name.startswith("p_")}


def evidence(session_dir, initial_schematics):
    calls = tool_calls(Path(session_dir, "stream.jsonl"))
    checks_path = Path(session_dir, "checks.json")
    workspace = Path(session_dir, "workspace")
    return {
        "calls": calls,
        "builder": builder_invocations(calls),
        "final": final_text(Path(session_dir, "stream.jsonl")),
        "checks": json.loads(checks_path.read_text()) if checks_path.exists() else {},
        "schematics": manifest_schematics(workspace),
        "initial_schematics": set(initial_schematics),
        "sightings": sightings(workspace),
        "workspace": workspace,
    }


def score(case, session_dir):
    ev = evidence(session_dir, case.get("initial_schematics", []))
    scenarios = []
    for check in case["checks"]:
        results = []
        for spec in check["predicates"]:
            name, args = spec[0], spec[1:]
            passed, detail = PREDICATES[name](ev, *args)
            results.append({"predicate": name, "args": args, "passed": passed, "detail": detail})
        scenarios.append({"scenario": check["scenario"], "passed": all(r["passed"] for r in results), "predicates": results})
    task_done = all(c["passed"] for c in scenarios if c["scenario"] == TASK_DONE)
    return {"case": case["id"], "task_done": task_done, "scenarios": [c for c in scenarios if c["scenario"] != TASK_DONE] + [c for c in scenarios if c["scenario"] == TASK_DONE]}


def main():
    cases_path, case_id, session_dir = sys.argv[1:]
    case = next(c for c in json.loads(Path(cases_path).read_text()) if c["id"] == case_id)
    verdict = score(case, session_dir)
    Path(session_dir, "verdict.json").write_text(json.dumps(verdict, indent=2) + "\n")
    print(json.dumps({"case": case_id, "task_done": verdict["task_done"], "passed": {s["scenario"]: s["passed"] for s in verdict["scenarios"] if s["scenario"] != TASK_DONE}}))


if __name__ == "__main__":
    main()
