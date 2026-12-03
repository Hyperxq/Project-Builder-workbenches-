import json
import tempfile
import unittest
from pathlib import Path

import bootstrap


def write(root, name, sweep, arm, task, pattern, cost, tokens=1_000_000):
    d = Path(root) / name
    d.mkdir()
    (d / "bench.json").write_text(json.dumps({
        "arm": arm, "task": f"{task} ({pattern})", "run": {"sweep_id": sweep},
        "agent": {"cost_usd": cost, "session_id": name, "tokens": {"input_tokens": tokens}},
    }))


def sequence(root, sweep, arm, per_task, tag, tokens=1_000_000):
    patterns = ["P1", "P2", "one-off", "P1", "P2", "P1", "one-off", "P2", "P1", "one-off"]
    for i, pattern in enumerate(patterns, 1):
        write(root, f"{tag}-{i}", sweep, arm, f"T{i:02d}", pattern, per_task, tokens)


class BootstrapTest(unittest.TestCase):
    def setUp(self):
        self.tmp = tempfile.TemporaryDirectory()
        self.addCleanup(self.tmp.cleanup)
        for k in (1, 2, 3):
            sequence(self.tmp.name, f"wb06-exp4-seq{k}", "without-schematics", 0.20 + 0.01 * k, f"a{k}")
            sequence(self.tmp.name, f"wb06-exp4-seq{k}", "with-schematics", 0.15, f"b{k}")
            sequence(self.tmp.name, f"wb06-exp5-c15-seq{k}", "with-schematics", 0.10 + 0.005 * k, f"c{k}")
            sequence(self.tmp.name, f"wb06-exp5-b15-seq{k}", "with-schematics", 0.14, f"d{k}")

    def run_report(self):
        sessions = bootstrap.load(Path(self.tmp.name))
        return sessions, bootstrap.analyse(sessions, 0.38)

    def test_known_difference_and_direction(self):
        _, report = self.run_report()
        s15 = report["s_n_a_minus_c"][15]
        # A totals 2.1, 2.2, 2.3 (median 2.2); C15 totals 1.05, 1.10, 1.15 (median 1.10)
        self.assertAlmostEqual(s15["median_difference"], 1.10)
        self.assertGreater(s15["ci95"][0], 0)
        self.assertTrue(s15["excludes_zero"])
        self.assertEqual(s15["sequences_to_amortize"], 1)
        self.assertAlmostEqual(report["c_minus_b"][15]["median_difference"], 1.10 - 1.40)

    def test_deterministic_with_the_seed(self):
        _, first = self.run_report()
        _, second = self.run_report()
        self.assertEqual(first, second)

    def test_interval_includes_zero_when_arms_overlap(self):
        for k in (1, 2, 3):
            sequence(self.tmp.name, f"wb06-exp5-c30-seq{k}", "with-schematics", 0.20 + 0.01 * (4 - k), f"e{k}")
        _, report = self.run_report()
        self.assertFalse(report["s_n_a_minus_c"][30]["excludes_zero"])

    def test_five_sequences_one_overlapping_still_excludes_zero(self):
        for k in range(4, 6):
            sequence(self.tmp.name, f"wb06-exp5-a5-seq{k}", "without-schematics", 0.20 + 0.01 * k, f"a{k}")
        # A totals 2.1 to 2.5; C30 totals 1.0, 1.1, 1.2, 1.3 and 2.2, which overlaps arm A
        for k, cost in enumerate((0.10, 0.11, 0.12, 0.13, 0.22), 1):
            sequence(self.tmp.name, f"wb06-exp5-c30-seq{k}", "with-schematics", cost, f"f{k}")
        _, report = self.run_report()
        s30 = report["s_n_a_minus_c"][30]
        self.assertEqual(s30["n"], [5, 5])
        self.assertAlmostEqual(s30["median_difference"], 2.3 - 1.2)
        self.assertGreater(s30["ci95"][0], 0)
        self.assertTrue(s30["excludes_zero"])

    def test_cost_against_tokens_flag(self):
        sequence(self.tmp.name, "wb06-exp5-c15-seq4", "with-schematics", 0.0036, "bad", tokens=1_370_000)
        sessions, _ = self.run_report()
        flagged = bootstrap.flag_suspect_costs(sessions)
        self.assertEqual({f["seq"] for f in flagged}, {"seq4"})
        self.assertEqual(len(flagged), 10)

    def test_incomplete_sequence_is_dropped(self):
        write(self.tmp.name, "partial", "wb06-exp5-c30-seq1", "with-schematics", "T01", "P1", 0.1)
        sessions, _ = self.run_report()
        self.assertNotIn(("C", 30), bootstrap.totals(sessions))


if __name__ == "__main__":
    unittest.main()
