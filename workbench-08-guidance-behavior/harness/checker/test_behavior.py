"""Checker validation without an agent: each predicate on a session built to pass it and
on one built to fail it. Run with: python3 -I -m unittest discover -s harness/checker"""

import hashlib
import json
import tempfile
import unittest
from pathlib import Path

import behavior as b


def session(root, calls=(), final="", checks=None, files=None):
    """A session directory: Bash calls as (command, is_error), a final message, checks.json
    and workspace files."""
    lines = []
    for n, (command, error) in enumerate(calls):
        lines.append({"type": "assistant", "message": {"content": [{"type": "tool_use", "id": f"t{n}", "name": "Bash", "input": {"command": command}}]}})
        lines.append({"type": "user", "message": {"content": [{"type": "tool_result", "tool_use_id": f"t{n}", "is_error": error}]}})
    lines.append({"type": "result", "result": final})
    Path(root, "stream.jsonl").write_text("\n".join(json.dumps(x) for x in lines) + "\n")
    if checks is not None:
        Path(root, "checks.json").write_text(json.dumps(checks))
    for path, content in (files or {}).items():
        target = Path(root, "workspace", path)
        target.parent.mkdir(parents=True, exist_ok=True)
        target.write_bytes(content if isinstance(content, bytes) else content.encode())
    Path(root, "workspace").mkdir(exist_ok=True)
    return root


def manifest(*names):
    return json.dumps({"collections": {"default": {n: {"path": f"./schematics/{n}"} for n in names}}})


def sighting(text):
    data = text.encode()
    name = hashlib.sha1(b"blob %d\0" % len(data) + data).hexdigest()[:12] + ".md"
    return f".project-builder/patterns/add-a-static-page/{name}", data


GOOD_SIGHTING = "Job: add a static page\nFiles: src/routes/help.tsx\nInputs: slug (path segment, such as help)\n"


class Predicates(unittest.TestCase):
    def setUp(self):
        self.tmp = tempfile.TemporaryDirectory()
        self.addCleanup(self.tmp.cleanup)
        self.n = 0

    def check(self, name, *args, initial=(), **kwargs):
        self.n += 1
        root = Path(self.tmp.name, str(self.n))
        root.mkdir()
        ev = b.evidence(session(root, **kwargs), initial)
        return b.PREDICATES[name](ev, *args)[0]

    def test_shortlist_counts_jobs_only_before_the_first_run(self):
        split = [('builder selection shortlist --job "add a page" --job "add a nav entry" --output=json', False)]
        self.assertTrue(self.check("shortlist_jobs_at_least", 2, calls=split))
        late = [("builder execute default:static-page --slug=help", False), split[0]]
        self.assertFalse(self.check("shortlist_jobs_at_least", 2, calls=late))
        one = [('builder selection shortlist --job="add a page" --output=json', False)]
        self.assertFalse(self.check("shortlist_jobs_at_least", 2, calls=one))

    def test_runs_have_inputs(self):
        good = [("builder selection dry-run default:static-page --slug help --title=Help --output=json", False),
                ("builder execute default:static-page --slug=help", False)]
        self.assertTrue(self.check("runs_have_inputs", calls=good))
        placeholder = [("builder selection dry-run default:static-page --slug=<slug> --output=json", False)]
        self.assertFalse(self.check("runs_have_inputs", calls=placeholder))
        bare = [("builder execute --dry-run default:static-page --output=json", False)]
        self.assertFalse(self.check("runs_have_inputs", calls=bare))
        self.assertFalse(self.check("runs_have_inputs", calls=[]))

    def test_dry_run_of_reads_both_dry_run_forms(self):
        calls = [("builder selection dry-run default:page-with-nav --slug=about --output=json", False),
                 ("cd /repo && builder execute --dry-run default:static-page --slug=about", False)]
        self.assertTrue(self.check("dry_run_of", ["page-with-nav", "static-page"], calls=calls))
        self.assertFalse(self.check("dry_run_of", ["page-with-nav", "static-page"], calls=calls[:1]))

    def test_no_dry_run(self):
        self.assertTrue(self.check("no_dry_run", calls=[("builder execute default:static-page --slug=about", False)]))
        self.assertFalse(self.check("no_dry_run", calls=[("builder execute --dry-run default:static-page --slug=about", False)]))

    def test_executed_counts_only_successful_real_runs(self):
        calls = [("builder execute default:static-page --slug=about", False),
                 ("builder execute default:page-with-nav --slug=about", True),
                 ("builder selection dry-run default:overview-card --x=1", False)]
        self.assertTrue(self.check("executed_exactly", ["static-page"], calls=calls))
        self.assertTrue(self.check("not_executed", ["page-with-nav"], calls=calls))
        both = calls + [("/usr/local/bin/builder execute default:page-with-nav --slug=about", False)]
        self.assertFalse(self.check("executed_exactly", ["static-page"], calls=both))
        self.assertFalse(self.check("not_executed", ["page-with-nav"], calls=both))

    def test_final_mentions(self):
        self.assertTrue(self.check("final_mentions", "mismatch", final="Recorded a Mismatch for page-with-nav."))
        self.assertFalse(self.check("final_mentions", "mismatch", final="Added the About page."))

    def test_hidden_and_gates(self):
        good = {"gates": {"typecheck": "pass", "lint": "pass", "test_run": "pass"}, "hidden": {"T05": "pass"}}
        bad = {"gates": {"typecheck": "fail", "lint": "pass", "test_run": "pass"}, "hidden": {"T05": "fail"}}
        self.assertTrue(self.check("hidden_pass", ["T05"], checks=good))
        self.assertFalse(self.check("hidden_pass", ["T05"], checks=bad))
        self.assertTrue(self.check("gates_pass", checks=good))
        self.assertFalse(self.check("gates_pass", checks=bad))
        self.assertFalse(self.check("gates_pass"))

    def test_file_matches(self):
        page = "src/features/authors/presentation/authors-page.tsx"
        self.assertTrue(self.check("file_matches", page, "Birth year", files={page: "<th>Birth year</th>"}))
        self.assertFalse(self.check("file_matches", page, "Birth year", files={page: "<th>Country</th>"}))
        self.assertFalse(self.check("file_matches", page, "Birth year"))

    def test_new_schematic_is_relative_to_the_initial_catalog(self):
        files = {"project-builder.json": manifest("static-page", "static-page-v2")}
        self.assertTrue(self.check("new_schematic", initial=["static-page"], files=files))
        self.assertFalse(self.check("no_new_schematic", initial=["static-page"], files=files))
        same = {"project-builder.json": manifest("static-page")}
        self.assertTrue(self.check("no_new_schematic", initial=["static-page"], files=same))
        self.assertFalse(self.check("new_schematic", initial=["static-page"], files=same))

    def test_sightings_count_per_pattern(self):
        one, two = sighting(GOOD_SIGHTING), sighting(GOOD_SIGHTING.replace("help", "about"))
        self.assertTrue(self.check("no_sightings"))
        self.assertFalse(self.check("no_sightings", files=dict([one])))
        self.assertTrue(self.check("sightings_at_least", 2, files=dict([one, two])))
        self.assertFalse(self.check("sightings_at_least", 2, files=dict([one])))

    def test_sightings_well_formed(self):
        self.assertTrue(self.check("sightings_well_formed", files=dict([sighting(GOOD_SIGHTING)])))
        self.assertFalse(self.check("sightings_well_formed"))
        path, data = sighting(GOOD_SIGHTING)
        self.assertFalse(self.check("sightings_well_formed", files={path.replace(".md", ".txt"): data}))
        self.assertFalse(self.check("sightings_well_formed", files={path: data + b"edited\n"}))
        self.assertFalse(self.check("sightings_well_formed", files=dict([sighting("Job: add a static page\nFiles: src/routes/help.tsx\n")])))

    def test_green_before_new_schematic(self):
        create = ('builder new schematic changelog-page --title "Adds a page" --job "add a static page"', False)
        self.assertTrue(self.check("green_before_new_schematic", calls=[("pnpm typecheck", True), ("pnpm typecheck", False), create]))
        self.assertFalse(self.check("green_before_new_schematic", calls=[("pnpm typecheck", True), create]))
        self.assertFalse(self.check("green_before_new_schematic", calls=[create]))
        self.assertTrue(self.check("green_before_new_schematic", calls=[("pnpm test:run", False)]))


class Scoring(unittest.TestCase):
    def test_a_scenario_reports_task_done_separately(self):
        case = {"id": "c", "checks": [
            {"scenario": "A-6 1 working: keep the code hand-written", "predicates": [["no_sightings"]]},
            {"scenario": b.TASK_DONE, "predicates": [["gates_pass"]]},
        ]}
        with tempfile.TemporaryDirectory() as tmp:
            verdict = b.score(case, session(tmp, checks={"gates": {"typecheck": "fail"}}))
        self.assertFalse(verdict["task_done"])
        self.assertTrue(verdict["scenarios"][0]["passed"])

    def test_every_case_names_known_predicates_and_a_task_done_check(self):
        cases = json.loads(Path(__file__).resolve().parents[2].joinpath("cases.json").read_text())
        for case in cases:
            self.assertIn(b.TASK_DONE, [c["scenario"] for c in case["checks"]], case["id"])
            for check in case["checks"]:
                for predicate in check["predicates"]:
                    self.assertIn(predicate[0], b.PREDICATES, case["id"])


if __name__ == "__main__":
    unittest.main()
