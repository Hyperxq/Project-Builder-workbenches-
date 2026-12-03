"""Writes the catalog of size N for one arm of experiment 5 into a directory.

Usage: python3 -I materialise.py catalog|selection <N> <out-dir>
The catalog of size N is the first N entries of catalog/project-builder.json.
  selection (arm C)  those entries with their selection metadata, an `description` on every
                     input, and the pbuilder skill that `builder init` 0.30.0 writes
  catalog (arm B)    the same schematics as experiment 3 shipped them: path-only entries,
                     `label` on every input, the schematic's description in its schema.json,
                     and no skill (the base carries experiment 3's)
The output is laid over a copy of base/, like harness/exp3/catalog and harness/exp4/catalog.
"""

import json
import shutil
import sys
from pathlib import Path

SRC = Path(__file__).resolve().parent / "catalog"
EXP3_MANIFEST = Path(__file__).resolve().parents[1] / "exp3/catalog/project-builder.json"


def relabel(schema, description):
    properties = {
        name: {("label" if key == "description" else key): value for key, value in prop.items()}
        for name, prop in schema["properties"].items()
    }
    return {"description": description, **{**schema, "properties": properties}}


def main(arm, size, out):
    manifest = json.loads((SRC / "project-builder.json").read_text())
    entries = dict(list(manifest["collections"]["default"].items())[:size])
    if arm not in ("catalog", "selection") or len(entries) != size:
        sys.exit(f"usage: materialise.py catalog|selection <N up to {len(manifest['collections']['default'])}> <out-dir>")
    out.mkdir(parents=True, exist_ok=True)
    for name in entries:
        shutil.copytree(SRC / "schematics" / name, out / "schematics" / name)
    if arm == "selection":
        manifest["collections"]["default"] = entries
        shutil.copytree(SRC / ".claude", out / ".claude")
    else:
        for name, entry in entries.items():
            schema_file = out / "schematics" / name / "schema.json"
            schema_file.write_text(json.dumps(relabel(json.loads(schema_file.read_text()), entry["description"]), indent=2) + "\n")
        manifest = json.loads(EXP3_MANIFEST.read_text())
        manifest["collections"]["default"] = {name: {"path": f"./schematics/{name}"} for name in entries}
    (out / "project-builder.json").write_text(json.dumps(manifest, indent=2) + "\n")


main(sys.argv[1], int(sys.argv[2]), Path(sys.argv[3]))
