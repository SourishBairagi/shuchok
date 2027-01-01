"""Extra analyses for the paper. Writes results/paper.json and ../paper/data/*.dat"""
import json
import numpy as np, pandas as pd
from pathlib import Path
from joblib import Parallel, delayed
from sklearn.metrics import accuracy_score, recall_score, roc_auc_score, roc_curve
from sklearn.model_selection import StratifiedKFold
from data import CORE, load
from models import make
from app_checks import cuts
from compare import SETS

X, y = load(); girls = X.male.to_numpy() == 0; HERE = Path(__file__).parent
DAT = HERE.parent / "paper" / "data"; DAT.mkdir(parents=True, exist_ok=True)
total = X[CORE].sum(axis=1).to_numpy().astype(float)
RUNS = [("all 27", "RF"), ("conference 13", "RF"), ("no gender (26)", "RF"), ("gender + age only", "RF"), ("behaviour (16)", "RF"),
        ("core (13)", "RF"), ("core (13)", "SVM"), ("core (13)", "LR"), ("core (13)", "DT"), ("core (13)", "RF-monotone")]

def oof(s, m, seed):
    F = X[SETS[s]]; p = np.zeros(len(y)); h = np.zeros(len(y), int)
    for tr, te in StratifiedKFold(5, shuffle=True, random_state=seed).split(F, y):
        c = make(m, seed, F.shape[1]).fit(F.iloc[tr], y[tr]); h[te] = c.predict(F.iloc[te])
        p[te] = c.decision_function(F.iloc[te]) if m == "SVM" else c.predict_proba(F.iloc[te])[:, 1]
    return p, h

def inner(F, t, seed):
    p = np.zeros(len(t))
    for tr, te in StratifiedKFold(5, shuffle=True, random_state=seed).split(F, t):
        p[te] = make("RF-monotone", seed, F.shape[1]).fit(F.iloc[tr], t[tr]).predict_proba(F.iloc[te])[:, 1]
    return p

def nested(seed, kind):
    """Bands for unseen children; same splits for the forest and the plain sum."""
    B = X[CORE]; band = np.zeros(len(y), int)
    for tr, te in StratifiedKFold(5, shuffle=True, random_state=100 + seed).split(B, y):
        if kind == "sum": p, (lo, hi) = total[te], cuts(total[tr], y[tr])
        else:
            lo, hi = cuts(inner(B.iloc[tr], y[tr], seed), y[tr])
            p = make("RF-monotone", seed, len(CORE)).fit(B.iloc[tr], y[tr]).predict_proba(B.iloc[te])[:, 1]
        band[te] = (p >= lo).astype(int) + (p > hi)
    return band

if __name__ == "__main__":
    out = {"table": {}, "diff": {}, "bands": {}}
    res = Parallel(n_jobs=4)(delayed(oof)(s, m, r) for s, m in RUNS for r in range(10)); mean = {}
    for i, (s, m) in enumerate(RUNS):
        R = res[i * 10:(i + 1) * 10]
        q = np.array([[accuracy_score(y, h), recall_score(y, h), recall_score(y, h, pos_label=0), roc_auc_score(y, p),
                       roc_auc_score(y[~girls], p[~girls])] for p, h in R])
        out["table"][f"{s}|{m}"] = dict(mean=q.mean(0).round(3).tolist(), sd=q.std(0, ddof=1).round(3).tolist())
        mean[s, m] = np.mean([p for p, _ in R], 0)
    out["sum_auc"] = roc_auc_score(y, total); out["sum_auc_boys"] = roc_auc_score(y[~girls], total[~girls])
    main = mean["core (13)", "RF-monotone"]; g = np.random.default_rng(0)
    I = [i for i in (g.integers(0, len(y), len(y)) for _ in range(2000)) if 0 < y[i].sum() < len(y)]
    for n, o in {"sum": total, "plain RF": mean["core (13)", "RF"], "gender+age": mean["gender + age only", "RF"]}.items():
        d = [roc_auc_score(y[i], main[i]) - roc_auc_score(y[i], o[i]) for i in I]
        out["diff"][n] = [roc_auc_score(y, main) - roc_auc_score(y, o), *np.quantile(d, [.025, .975])]
    for n, o in {"monotone": main, "sum": total, "gender+age": mean["gender + age only", "RF"]}.items():
        out.setdefault("auc_ci", {})[n] = [roc_auc_score(y, o), *np.quantile([roc_auc_score(y[i], o[i]) for i in I], [.025, .975])]
    # Boys only (new generator, so the intervals above do not change).
    b = np.flatnonzero(~girls); g2 = np.random.default_rng(1); demo = mean["gender + age only", "RF"]
    J = [j for j in (b[g2.integers(0, len(b), len(b))] for _ in range(2000)) if 0 < y[j].sum() < len(j)]
    u, v = (np.array([roc_auc_score(y[j], o[j]) for j in J]) for o in (main, demo))
    out["boys"] = dict(monotone=[roc_auc_score(y[b], main[b]), *np.quantile(u, [.025, .975])],
                       demo=[roc_auc_score(y[b], demo[b]), *np.quantile(v, [.025, .975])],
                       diff=[roc_auc_score(y[b], main[b]) - roc_auc_score(y[b], demo[b]), *np.quantile(u - v, [.025, .975])])
    out["score_age_corr_controls"] = float(pd.Series(main[y == 0]).corr(X.age[y == 0].reset_index(drop=True), method="spearman"))
    for kind in ("forest", "sum"):
        b = Parallel(n_jobs=4)(delayed(nested)(r, kind) for r in range(5))
        f = lambda mask: np.mean([[(k[mask] == j).sum() for j in range(3)] for k in b], 0).tolist()
        out["bands"][kind] = dict(adhd=f(y == 1), non=f(y == 0), non_girls=f((y == 0) & girls), non_boys=f((y == 0) & ~girls), adhd_boys=f((y == 1) & ~girls), adhd_girls=f((y == 1) & girls))
    a, n = (np.array(out["bands"]["forest"][k]) for k in ("adhd", "non")); a, n = a / a.sum(), n / n.sum()
    out["at_8pct"] = dict(ppv_high=.08 * a[2] / (.08 * a[2] + .92 * n[2]), ppv_mod_or_high=.08 * (1 - a[0]) / (.08 * (1 - a[0]) + .92 * (1 - n[0])),
                          npv_low=.92 * n[0] / (.92 * n[0] + .08 * a[0]), flagged=.08 * (1 - a[0]) + .92 * (1 - n[0]))
    out["n"] = dict(adhd=int(y.sum()), girls_adhd=int((girls & (y == 1)).sum()), girls_non=int((girls & (y == 0)).sum()),
                    age_adhd=[X.age[y == 1].mean(), X.age[y == 1].std()], age_non=[X.age[y == 0].mean(), X.age[y == 0].std()], age_range=[int(X.age.min()), int(X.age.max())], duplicates=int(X.assign(y=y).duplicated().sum()))
    for f, o in {"mono": main, "demo": mean["gender + age only", "RF"], "sum": total}.items():
        fp, tp, _ = roc_curve(y, o); np.savetxt(DAT / f"roc_{f}.dat", np.c_[fp, tp], fmt="%.4f", header="fpr tpr", comments="")
    # Score histogram (counts only), ten equal bins from 0 to 1.
    edges = np.linspace(0, 1, 11); h = [np.histogram(main[y == k], edges)[0] for k in (0, 1)]
    np.savetxt(DAT / "hist.dat", np.c_[edges[:-1] + .05, h[0], h[1]], fmt=["%.2f", "%d", "%d"], header="mid non adhd", comments="")
    (HERE / "results/paper.json").write_text(json.dumps(out, indent=1, default=float)); print(json.dumps(out, default=lambda v: round(float(v), 4)))
