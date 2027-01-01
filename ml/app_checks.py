"""Checks for the app: cut-offs, monotonic behaviour, item strength, uncertainty."""
import json, sys
import numpy as np, pandas as pd
from pathlib import Path
from joblib import Parallel, delayed
from scipy.stats import mannwhitneyu
from sklearn.metrics import roc_auc_score
from sklearn.model_selection import StratifiedKFold
from data import BEHAVIOUR as ALL16, CORE, load
from models import make

# usage: python app_checks.py [core]   (core = 13 questions, default = 16)
TAG = "core13" if "core" in sys.argv else "behaviour16"
BEHAVIOUR = CORE if TAG == "core13" else ALL16
X, y = load(); girls = X.male.to_numpy() == 0; B = X[BEHAVIOUR]; OUT = Path(__file__).parent / "results"

def oof(m, F, t, seed):
    p = np.zeros(len(t))
    for tr, te in StratifiedKFold(5, shuffle=True, random_state=seed).split(F, t):
        p[te] = make(m, seed, F.shape[1]).fit(F.iloc[tr], t[tr]).predict_proba(F.iloc[te])[:, 1]
    return p

def cuts(p, t):
    """Low cut keeps >=95% of ADHD children out of Low; High cut keeps >=95% of others out of High."""
    lo = np.quantile(p[t == 1], .05, method="lower"); hi = np.quantile(p[t == 0], .95, method="higher")
    return min(lo, hi), max(lo, hi)

def nested(m, seed):
    """Cut-offs are chosen on training children only, then applied to unseen ones."""
    band = np.zeros(len(y), int); used = []
    for tr, te in StratifiedKFold(5, shuffle=True, random_state=100 + seed).split(B, y):
        F, t = B.iloc[tr], y[tr]; lo, hi = cuts(oof(m, F, t, seed), t); used.append((lo, hi))
        p = make(m, seed, len(BEHAVIOUR)).fit(F, t).predict_proba(B.iloc[te])[:, 1]
        band[te] = (p >= lo).astype(int) + (p > hi)
    return [[(band[y == c] == k).sum() for k in range(3)] for c in (0, 1)], np.mean(used, 0)

def flips(m):
    """How often does making ONE answer worse LOWER the predicted risk (by >1 point)?"""
    c = make(m, 0, len(BEHAVIOUR)).fit(B, y); p0 = c.predict_proba(B)[:, 1]; n = bad = 0; worst = 0
    for col in BEHAVIOUR:
        top = 2 if col == "study_focus" else 3; ok = (B[col] < top).to_numpy(); W = B.copy(); W.loc[ok, col] += 1
        d = (c.predict_proba(W)[:, 1] - p0)[ok]; n += ok.sum(); bad += (d < -.01).sum(); worst = min(worst, d.min())
    return n, bad, worst

if __name__ == "__main__":
    rows = [(c, B[c][y == 0].mean(), B[c][y == 1].mean(), roc_auc_score(y, B[c]), mannwhitneyu(B[c][y == 1], B[c][y == 0]).pvalue) for c in BEHAVIOUR]
    it = pd.DataFrame(rows, columns=["item", "mean_non_adhd", "mean_adhd", "auc", "p"]).sort_values("auc", ascending=False).round(3)
    it.to_csv(OUT / f"items_{TAG}.csv", index=False); print(it.to_string(index=False))
    total = B.sum(axis=1).to_numpy(); print("simple total score AUC", round(roc_auc_score(y, total), 3))
    rep = {}
    for m in ("RF", "RF-monotone", "LR"):
        P = np.mean(Parallel(n_jobs=4)(delayed(oof)(m, B, y, s) for s in range(10)), 0)
        g = np.random.default_rng(0); bs = []
        for _ in range(1000):
            i = g.integers(0, len(y), len(y)); bs.append(roc_auc_score(y[i], P[i]))
        R = Parallel(n_jobs=4)(delayed(nested)(m, s) for s in range(5))
        n, bad, w = flips(m)
        rep[m] = dict(auc=roc_auc_score(y, P), auc_ci=np.quantile(bs, [.025, .975]).tolist(), cuts=np.mean([r[1] for r in R], 0).tolist(),
            bands_non_adhd_LMH=np.mean([r[0][0] for r in R], 0).tolist(), bands_adhd_LMH=np.mean([r[0][1] for r in R], 0).tolist(),
            worse_answer_lowers_risk=f"{bad}/{n}", biggest_drop=float(w))
        print(m, json.dumps(rep[m], default=lambda v: round(float(v), 3)))
    (OUT / f"app_checks_{TAG}.json").write_text(json.dumps(rep, indent=1, default=float))
