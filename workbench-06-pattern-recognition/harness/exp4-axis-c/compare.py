"""Compares experiment 4 arm C on 0.29.0 with its rerun on 0.34.1 (PROTOCOL.md in this folder).

Usage: python3 -I compare.py [<runs-root>]   (default ~/pb-experiment/wb06)
Prints the summary as JSON and writes it to compare.json next to this script.
"""

import glob
import json
import re
import statistics
import sys
from pathlib import Path

ARMS = {"0.29.0": "exp4/wb06-exp4-c-seq[0-9]", "0.34.1": "exp4-axis-c/wb06-exp4-c-0.34.1-seq[0-9]"}
TOKEN_KEYS = ("input_tokens", "output_tokens", "cache_creation_input_tokens", "cache_read_input_tokens")
LOOKUP = re.compile(r"\bbuilder\b[^\n|;&]*(--help\b|\binfo\b)")
PATTERN_TASKS = {t["id"] for t in json.loads(Path(__file__).resolve().parents[1].joinpath("tasks/sequence.json").read_text()) if t.get("pattern") in ("P1", "P2")}


def bash_commands(stream):
    for line in Path(stream).read_text().splitlines():
        try:
            event = json.loads(line)
        except json.JSONDecodeError:
            continue
        for block in (event.get("message") or {}).get("content") or []:
            if isinstance(block, dict) and block.get("type") == "tool_use" and block.get("name") == "Bash":
                yield block.get("input", {}).get("command", "")


def sessions(root, pattern):
    for seq in sorted(glob.glob(f"{root}/{pattern}")):
        for task in sorted(glob.glob(f"{seq}/T*/")):
            result = json.loads(Path(task, "result.json").read_text())
            check = json.loads(Path(task, "check-summary.json").read_text())
            usage = result.get("usage") or {}
            yield {
                "seq": Path(seq).name,
                "task": Path(task).name,
                "correct": check["correct"],
                "regressions": len(check.get("regressions") or []),
                "cost": result.get("total_cost_usd") or 0,
                "tokens_all": sum(usage.get(k) or 0 for k in TOKEN_KEYS),
                "output_tokens": usage.get("output_tokens") or 0,
                "lookups": sum(len(LOOKUP.findall(c)) for c in bash_commands(Path(task, "stream.jsonl"))),
            }


def summary(rows):
    by_seq = {}
    for r in rows:
        by_seq[r["seq"]] = by_seq.get(r["seq"], 0) + r["cost"]
    pattern = [r for r in rows if r["task"] in PATTERN_TASKS]
    return {
        "sessions": len(rows),
        "correct": sum(r["correct"] for r in rows),
        "regressions": sum(r["regressions"] for r in rows),
        "median_cost": round(statistics.median(r["cost"] for r in rows), 4),
        "median_tokens_all": statistics.median(r["tokens_all"] for r in rows),
        "median_output_tokens": statistics.median(r["output_tokens"] for r in rows),
        "median_cost_pattern_tasks": round(statistics.median(r["cost"] for r in pattern), 4),
        "cost_per_sequence": {k: round(v, 3) for k, v in by_seq.items()},
        "lookups_total": sum(r["lookups"] for r in rows),
        "sessions_with_lookups": sum(1 for r in rows if r["lookups"]),
    }


def main():
    root = sys.argv[1] if len(sys.argv) > 1 else str(Path.home() / "pb-experiment/wb06")
    out = {arm: summary(list(sessions(root, pattern))) for arm, pattern in ARMS.items()}
    old, new = out["0.29.0"]["median_cost"], out["0.34.1"]["median_cost"]
    out["median_cost_change"] = round((new - old) / old, 4)
    Path(__file__).with_name("compare.json").write_text(json.dumps(out, indent=2) + "\n")
    print(json.dumps(out, indent=2))


if __name__ == "__main__":
    main()
