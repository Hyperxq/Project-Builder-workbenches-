"""Experiment 5: per-sequence totals and bootstrap intervals for the catalog size sweep.

Usage: python3 -I bootstrap.py [results-dir] [--authoring-cost USD]
Reads every results/*/bench.json that make_bench.py wrote and groups sessions into sequences
by sweep id and arm:
  A (by hand)         wb06-exp4-seqK, arm without-schematics (reused from experiment 4)
  B at 5              wb06-exp4-seqK, arm with-schematics (reused from experiment 4)
  A, B at 5, seq4-5   wb06-exp5-a5-seqK, wb06-exp5-b5-seqK (new runs, same arms)
  C at N              wb06-exp5-c<N>-seqK
  B at N (15, 30)     wb06-exp5-b<N>-seqK
A sequence counts only when all ten tasks are present.
"""

import json
import math
import random
import statistics
import sys
from collections import defaultdict
from pathlib import Path

SEED = 20261203
RESAMPLES = 10000
TASKS = 10
FLAG_RATIO = 0.25  # cost per million tokens below this share of the group median is suspect


def classify(sweep, arm):
    """Return (arm label, catalog size, sequence number) or None for a sweep outside the experiment."""
    parts = sweep.split("-")
    if parts[:2] == ["wb06", "exp4"] and len(parts) == 3 and parts[2].startswith("seq"):
        label = {"without-schematics": "A", "with-schematics": "B"}[arm]
        return label, 5, parts[2]
    if parts[:2] == ["wb06", "exp5"] and len(parts) == 4 and parts[3].startswith("seq"):
        return parts[2][0].upper(), int(parts[2][1:]), parts[3]
    return None


def tokens_all(agent):
    t = agent.get("tokens") or {}
    return sum(t.get(k) or 0 for k in ("input_tokens", "cache_creation_input_tokens", "cache_read_input_tokens", "output_tokens"))


def load(results):
    sessions = []
    for path in sorted(results.glob("*/bench.json")):
        bench = json.loads(path.read_text())
        key = classify(bench["run"]["sweep_id"], bench["arm"])
        if key is None:
            continue
        task_id, pattern = bench["task"].rstrip(")").split(" (")
        agent = bench["agent"]
        sessions.append({
            "arm": key[0], "size": key[1], "seq": key[2], "task": task_id, "pattern": pattern,
            "cost": agent["cost_usd"], "tokens": tokens_all(agent), "session_id": agent["session_id"],
        })
    return sessions


def flag_suspect_costs(sessions):
    groups = defaultdict(list)
    for s in sessions:
        s["per_mtok"] = s["cost"] / (s["tokens"] / 1e6) if s["tokens"] else None
        groups[(s["arm"], s["size"])].append(s)
    flagged = []
    for group in groups.values():
        rates = [s["per_mtok"] for s in group if s["per_mtok"]]
        if not rates:
            continue
        reference = statistics.median(rates)
        for s in group:
            if s["per_mtok"] is None or s["per_mtok"] < FLAG_RATIO * reference:
                flagged.append({"arm": s["arm"], "size": s["size"], "seq": s["seq"], "task": s["task"], "session_id": s["session_id"],
                                "cost_usd": s["cost"], "tokens": s["tokens"], "usd_per_mtok": s["per_mtok"], "group_median_usd_per_mtok": reference})
    return flagged


def totals(sessions):
    """{(arm, size): {seq: total cost}} for sequences that have all ten tasks."""
    by_seq = defaultdict(list)
    for s in sessions:
        by_seq[(s["arm"], s["size"], s["seq"])].append(s["cost"])
    out = defaultdict(dict)
    for (arm, size, seq), costs in by_seq.items():
        if len(costs) == TASKS:
            out[(arm, size)][seq] = sum(costs)
    return out


def median_difference(first, second, rng):
    """Median(first) - median(second) with a percentile bootstrap over sequences, resampled independently per arm."""
    point = statistics.median(first) - statistics.median(second)
    draws = sorted(
        statistics.median(rng.choices(first, k=len(first))) - statistics.median(rng.choices(second, k=len(second)))
        for _ in range(RESAMPLES)
    )
    return {"median_difference": point, "ci95": [draws[int(0.025 * RESAMPLES)], draws[int(0.975 * RESAMPLES) - 1]],
            "n": [len(first), len(second)]}


def compare(label_pair, totals_by_arm, authoring_cost):
    (a_arm, a_size), (b_arm, b_size) = label_pair
    first, second = list(totals_by_arm.get((a_arm, a_size), {}).values()), list(totals_by_arm.get((b_arm, b_size), {}).values())
    if not first or not second:
        return None
    result = median_difference(first, second, random.Random(SEED))
    result["excludes_zero"] = result["ci95"][0] > 0 or result["ci95"][1] < 0
    if authoring_cost is not None and result["median_difference"] > 0:
        result["sequences_to_amortize"] = math.ceil(authoring_cost / result["median_difference"])
    return result


def medians(sessions):
    """Median cost and tokens per task id and per pattern, for each arm and size. Never a pooled pattern-task median."""
    out = {}
    for key in sorted({(s["arm"], s["size"]) for s in sessions}):
        rows = [s for s in sessions if (s["arm"], s["size"]) == key]
        def med(subset):
            return {"n": len(subset), "cost_usd": statistics.median(r["cost"] for r in subset), "tokens": statistics.median(r["tokens"] for r in subset)}
        out[f"{key[0]}{key[1]}"] = {
            "per_task": {t: med([r for r in rows if r["task"] == t]) for t in sorted({r["task"] for r in rows})},
            "per_pattern": {p: med([r for r in rows if r["pattern"] == p]) for p in ("P1", "P2", "one-off") if any(r["pattern"] == p for r in rows)},
        }
    return out


def analyse(sessions, authoring_cost):
    t = totals(sessions)
    sizes = sorted({size for arm, size in t if arm == "C"})
    return {
        "sequence_totals_usd": {f"{arm}{size}": v for (arm, size), v in sorted(t.items())},
        "s_n_a_minus_c": {n: compare((("A", 5), ("C", n)), t, authoring_cost) for n in sizes},
        "c_minus_b": {n: compare((("C", n), ("B", n)), t, None) for n in (15, 30)},
        "c10_minus_c11": compare((("C", 10), ("C", 11)), t, None),
    }


def main(argv):
    args = [a for a in argv if not a.startswith("--")]
    authoring = float(argv[argv.index("--authoring-cost") + 1]) if "--authoring-cost" in argv else None
    if authoring is not None:
        args.remove(argv[argv.index("--authoring-cost") + 1])
    results = Path(args[0]) if args else Path(__file__).resolve().parents[2] / "results"
    sessions = load(results)
    flagged = flag_suspect_costs(sessions)
    suspect_seqs = {(f["arm"], f["size"], f["seq"]) for f in flagged}
    clean = [s for s in sessions if (s["arm"], s["size"], s["seq"]) not in suspect_seqs]
    report = {
        "seed": SEED, "resamples": RESAMPLES, "sessions": len(sessions),
        "flagged_cost_vs_tokens": flagged,
        "all_sequences": analyse(sessions, authoring),
        "without_flagged_sequences": analyse(clean, authoring),
        "medians": medians(sessions),
    }
    print(json.dumps(report, indent=2))


if __name__ == "__main__":
    main(sys.argv[1:])
