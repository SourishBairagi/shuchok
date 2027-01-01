"""Train the final 13-question model on all 110 children and export it for the app."""
import json
import numpy as np
from pathlib import Path
from data import CORE, load
from models import make

ROOT = Path(__file__).resolve().parent.parent / "app"
# Rounded cut-offs from results/app_checks_core13.json (chosen by nested CV).
CUTS = {"moderate": 0.28, "high": 0.58}

X, y = load(); B = X[CORE]
model = make("RF-monotone", 0, len(CORE)).fit(B, y)
trees = []
for e in model.estimators_:
    t = e.tree_; v = t.value[:, 0, :]
    trees.append({"f": t.feature.tolist(), "t": np.round(t.threshold, 6).tolist(), "l": t.children_left.tolist(),
                  "r": t.children_right.tolist(), "p": np.round(v[:, 1] / v.sum(1), 8).tolist()})
(ROOT / "src/model").mkdir(parents=True, exist_ok=True); (ROOT / "tests").mkdir(exist_ok=True)
(ROOT / "src/model/model.json").write_text(json.dumps({"version": "core13-v1", "features": CORE, "cuts": CUTS, "trees": trees}, separators=(",", ":")))

# Expected scores: the 110 children plus 3000 random answer sheets.
g = np.random.default_rng(1); R = g.integers(0, 4, (3000, len(CORE))); R[:, CORE.index("study_focus")] = g.integers(0, 3, 3000)
A = np.vstack([B.to_numpy(), R]); P = model.predict_proba(B.__class__(A, columns=CORE))[:, 1]
(ROOT / "tests/expected.json").write_text(json.dumps({"children": len(B), "answers": A.tolist(), "scores": P.tolist()}))
print(len(trees), "trees", sum(len(t["f"]) for t in trees), "nodes; all-lowest", P.min().round(3), "max", P.max().round(3))
