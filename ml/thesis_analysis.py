"""Extra tables and figures for the thesis. Writes thesis/results.json and thesis/figures/*.pdf (not in Git)."""
import json
from pathlib import Path

import matplotlib
matplotlib.use("Agg")
import matplotlib.pyplot as plt
import numpy as np
from joblib import Parallel, delayed
from sklearn.ensemble import RandomForestClassifier
from sklearn.linear_model import LogisticRegression
from sklearn.metrics import roc_auc_score, roc_curve
from sklearn.model_selection import StratifiedKFold
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import StandardScaler
from sklearn.svm import SVC
from sklearn.tree import DecisionTreeClassifier

from data import BEHAVIOUR, load

OUT = Path(__file__).parent.parent / "thesis"
FIG = OUT / "figures"
FIG.mkdir(parents=True, exist_ok=True)
CORE = [c for c in BEHAVIOUR if c not in ("track_things", "excessive_talk", "anxiety")]
BLUE, ORANGE, INK, MUTED, GRID = "#257de0", "#f47230", "#191919", "#666666", "#e3e3e3"
plt.rcParams.update({"font.family": "serif", "font.serif": ["STIXGeneral"], "font.size": 11, "text.color": INK,
                     "axes.labelcolor": INK, "xtick.color": MUTED, "ytick.color": MUTED, "axes.edgecolor": "#bbbbbb",
                     "axes.spines.top": False, "axes.spines.right": False, "legend.frameon": False, "pdf.fonttype": 42})
NAMES = {"focus": "Focus in class", "diverted": "Easily diverted", "tasks_forgotten": "Tasks unfinished",
         "details": "Attention to details", "track_things": "Keeping track", "sit_still": "Sitting still",
         "wait_turn": "Waiting for a turn", "impulsive": "Acting without thinking", "irritation": "Irritation",
         "fidgeting": "Fidgeting", "excessive_talk": "Excessive talking", "social_difficulty": "Difficulty socializing",
         "self_control": "Loss of self-control", "aggression": "Aggression", "anxiety": "Anxiety",
         "study_focus": "Study affected"}

loaded = load()
X, y = loaded[0], np.asarray(loaded[1])
B = X[CORE]
boys = X["male"].to_numpy() == 1
R = {}


def save(name):
    plt.tight_layout()
    plt.savefig(FIG / f"{name}.pdf")
    plt.close()


def make(name, seed):
    return {"RF": lambda: RandomForestClassifier(200, random_state=seed),
            "Monotone RF": lambda: RandomForestClassifier(200, random_state=seed, min_samples_leaf=2,
                                                          monotonic_cst=[1] * len(CORE)),
            "SVM": lambda: make_pipeline(StandardScaler(), SVC()),
            "LR": lambda: make_pipeline(StandardScaler(), LogisticRegression(max_iter=1000)),
            "DT": lambda: DecisionTreeClassifier(random_state=seed)}[name]()


def cv(name, seed):
    s, p = np.zeros(len(y)), np.zeros(len(y), int)
    for tr, te in StratifiedKFold(5, shuffle=True, random_state=seed).split(B, y):
        m = make(name, seed).fit(B.iloc[tr], y[tr])
        p[te] = m.predict(B.iloc[te])
        s[te] = m.decision_function(B.iloc[te]) if name == "SVM" else m.predict_proba(B.iloc[te])[:, 1]
    return s, p


def learning(n, rep):
    """AUC on 22 held-out children when training on n of the other 88."""
    rng = np.random.default_rng(1000 * n + rep)
    a, b = rng.permutation(np.where(y == 1)[0]), rng.permutation(np.where(y == 0)[0])
    te = np.r_[a[:9], b[:13]]
    k = round(n * .4)
    tr = np.r_[a[9:9 + k], b[13:13 + n - k]]
    m = make("Monotone RF", rep).fit(B.iloc[tr], y[tr])
    return roc_auc_score(y[te], m.predict_proba(B.iloc[te])[:, 1])


MODELS = ["RF", "Monotone RF", "SVM", "LR", "DT"]
SIZES = [20, 35, 50, 65, 80]
jobs = Parallel(n_jobs=-1)([delayed(cv)(m, s) for m in MODELS for s in range(10)]
                           + [delayed(learning)(n, r) for n in SIZES for r in range(60)])
scores, conf = {}, {}
for i, m in enumerate(MODELS):
    part = jobs[i * 10:(i + 1) * 10]
    scores[m] = np.mean([s for s, _ in part], 0)
    conf[m] = np.mean([[((p == 1) & (y == 1)).sum(), ((p == 0) & (y == 1)).sum(),
                        ((p == 0) & (y == 0)).sum(), ((p == 1) & (y == 0)).sum()] for _, p in part], 0).tolist()
    tp, fn, tn, fp = conf[m]
    R.setdefault("models", {})[m] = {"tp_fn_tn_fp": conf[m], "precision": tp / (tp + fp), "f1": 2 * tp / (2 * tp + fp + fn),
                                     "single_split_auc_range": [float(f([roc_auc_score(y, s) for s, _ in part])) for f in (min, max)]}
lc = np.array(jobs[len(MODELS) * 10:]).reshape(len(SIZES), 60)
R["learning"] = {n: [float(v.mean()), float(v.std()), *np.quantile(v, [.1, .9]).tolist()] for n, v in zip(SIZES, lc)}

# How much would 22-child test sets vary? (80/20 splits as in the earlier study)
main = scores["Monotone RF"]
rng = np.random.default_rng(0)
small = []
for _ in range(5000):
    t = np.r_[rng.choice(np.where(y == 1)[0], 9, False), rng.choice(np.where(y == 0)[0], 13, False)]
    small.append(roc_auc_score(y[t], main[t]))
R["auc_22_children"] = {"q": np.quantile(small, [.025, .5, .975]).tolist(), "perfect": float(np.mean(np.array(small) >= .99999))}

# Internal consistency and correlations
def alpha(d):
    return len(d.columns) / (len(d.columns) - 1) * (1 - d.var(ddof=1).sum() / d.sum(axis=1).var(ddof=1))
R["alpha"] = {"13": float(alpha(B)), "16": float(alpha(X[BEHAVIOUR])), "13_non_adhd": float(alpha(B[y == 0])), "13_adhd": float(alpha(B[y == 1]))}
C = X[BEHAVIOUR].corr(method="spearman")
up = C.loc[CORE, CORE].to_numpy()[np.triu_indices(13, 1)]
R["corr_core"] = [float(up.min()), float(np.median(up)), float(up.max())]
cross = C.loc[["track_things", "excessive_talk", "anxiety"], CORE].to_numpy().ravel()
R["corr_dropped"] = [float(cross.min()), float(np.median(cross)), float(cross.max())]

# Calibration
R["brier"] = float(np.mean((main - y) ** 2))
R["brier_base"] = float(y.mean() * (1 - y.mean()))
q = np.digitize(main, [.2, .4, .6, .8])
R["calibration"] = [[float(main[q == i].mean()), float(y[q == i].mean()), int((q == i).sum())] for i in range(5)]

# Sum score
total = B.sum(axis=1).to_numpy()
R["sum"] = {"adhd": [float(total[y == 1].mean()), float(total[y == 1].std(ddof=1))], "non": [float(total[y == 0].mean()), float(total[y == 0].std(ddof=1))],
            "cut": {int(c): [int((total[y == 1] >= c).sum()), int((total[y == 0] < c).sum())] for c in range(10, 27, 2)},
            "corr_forest": float(np.corrcoef(total, main)[0, 1])}

# Age
age = X["age"].to_numpy()
R["age"] = {f"{a}-{b}": [int(((age >= a) & (age <= b) & (y == 1)).sum()), int(((age >= a) & (age <= b) & (y == 0)).sum())]
            for a, b in ((3, 6), (7, 9), (10, 12), (13, 17))}
R["age_auc"] = {k: float(roc_auc_score(y[m], main[m])) for k, m in (("3-10", age <= 10), ("11-17", age > 10))}
R["age_n"] = {k: [int(y[m].sum()), int((1 - y[m]).sum())] for k, m in (("3-10", age <= 10), ("11-17", age > 10))}
R["other_inputs"] = {c: [float(X[c][y == 1].mean()), float(X[c][y == 0].mean()), float(roc_auc_score(y, X[c]))] for c in X if c not in BEHAVIOUR}

# Figures
fig, ax = plt.subplots(1, 2, figsize=(6.3, 2.9), gridspec_kw={"width_ratios": [1, 1.6]})
for k, (col, lab) in enumerate(((BLUE, "ADHD"), (ORANGE, "Non-ADHD"))):
    m = y == 1 - k
    v = [(m & boys).sum(), (m & ~boys).sum()]
    bars = ax[0].bar(np.arange(2) + (k - .5) * .36, v, .32, color=col, label=lab)
    ax[0].bar_label(bars, padding=2, color=INK, fontsize=10)
    bars = ax[1].bar(np.arange(4) + (k - .5) * .36, [R["age"][a][k] for a in R["age"]], .32, color=col, label=lab)
    ax[1].bar_label(bars, padding=2, color=INK, fontsize=10)
ax[0].set_xticks([0, 1], ["Boys", "Girls"]); ax[0].set_ylabel("Number of children"); ax[0].set_ylim(0, 58)
ax[1].set_xlabel("Age (years)"); ax[1].set_xticks(range(4), [a.replace("-", "\u2013") for a in R["age"]]); ax[1].set_ylim(0, 40); ax[1].legend(loc="upper left")
save("sample")

fig, ax = plt.subplots(figsize=(6.2, 5.6))
from matplotlib.colors import LinearSegmentedColormap
im = ax.imshow(C, cmap=LinearSegmentedColormap.from_list("d", [ORANGE, "#f0f0f0", "#1757ac"]), vmin=-1, vmax=1)
labels = [NAMES[c] for c in BEHAVIOUR]
ax.set_xticks(range(16), labels, rotation=90, fontsize=9); ax.set_yticks(range(16), labels, fontsize=9); ax.tick_params(length=0)
for i in range(16):
    for j in range(16):
        v = C.iloc[i, j]
        ax.text(j, i, f"{v:.1f}".replace("-0.0", "0.0"), ha="center", va="center", fontsize=7, color="white" if abs(v) > .6 else INK)
ax.spines[:].set_visible(False); fig.colorbar(im, shrink=.7, label="Spearman correlation")
save("correlation")

fig, ax = plt.subplots(figsize=(6, 4.9))
order = sorted(BEHAVIOUR, key=lambda c: roc_auc_score(y, X[c]))
a0, a1 = [X[c][y == 0].mean() for c in order], [X[c][y == 1].mean() for c in order]
ax.hlines(range(16), a0, a1, color="#cccccc", lw=2, zorder=1)
ax.scatter(a1, range(16), color=BLUE, s=55, zorder=2, label="ADHD", edgecolor="white")
ax.scatter(a0, range(16), color=ORANGE, s=55, zorder=2, label="Non-ADHD", marker="D", edgecolor="white")
ax.set_yticks(range(16), [NAMES[c] for c in order]); ax.set_xlim(0, 3); ax.set_xlabel("Mean coded answer (0 = never, 3 = always)")
ax.grid(axis="x", color=GRID); ax.set_axisbelow(True); ax.legend(loc="lower right")
save("means")

fig, ax = plt.subplots(1, 5, figsize=(6.5, 1.9))
for a, m in zip(ax, ["RF", "Monotone RF", "SVM", "LR", "DT"]):
    tp, fn, tn, fp = conf[m]
    M = np.array([[tn, fp], [fn, tp]])
    a.imshow(M / M.sum(1, keepdims=True), cmap=LinearSegmentedColormap.from_list("s", ["#eef5fe", "#1757ac"]), vmin=0, vmax=1)
    for i in range(2):
        for j in range(2):
            a.text(j, i, f"{M[i, j]:.1f}", ha="center", va="center", color="white" if M[i, j] / M[i].sum() > .5 else INK, fontsize=10)
    a.set_title(m, fontsize=10); a.set_xticks([0, 1], ["No", "Yes"], fontsize=9); a.set_yticks([0, 1], ["No", "Yes"] if m == "RF" else ["", ""], fontsize=9)
    a.tick_params(length=0); a.spines[:].set_visible(False)
ax[0].set_ylabel("Reported ADHD"); ax[2].set_xlabel("Predicted ADHD")
save("confusion")

fig, ax = plt.subplots(figsize=(5, 4.2))
for m, col, ls in (("RF", BLUE, "-"), ("SVM", ORANGE, "--"), ("LR", "#00b894", "-."), ("DT", "#6a4ce2", ":")):
    f, t, _ = roc_curve(y, scores[m]); ax.plot(f, t, color=col, ls=ls, lw=2, label=f"{m} ({roc_auc_score(y, scores[m]):.3f})")
    R["models"][m]["averaged_auc"] = float(roc_auc_score(y, scores[m]))
ax.plot([0, 1], [0, 1], color="#bbbbbb", lw=1); ax.set(xlabel="False positive rate", ylabel="True positive rate"); ax.legend(title="Model (AUC)", loc="lower right")
save("roc-models")

fig, ax = plt.subplots(1, 2, figsize=(6.4, 2.9))
th = np.linspace(0, 1, 201)
ax[0].plot(th, [(main[y == 1] >= t).mean() for t in th], color=BLUE, lw=2, label="Sensitivity")
ax[0].plot(th, [(main[y == 0] < t).mean() for t in th], color=ORANGE, lw=2, ls="--", label="Specificity")
for c in (.28, .58): ax[0].axvline(c, color=MUTED, lw=1, ls=":")
ax[0].set(xlabel="Cut-off on the risk score", ylabel="Share of children", ylim=(0, 1.02)); ax[0].legend(loc="lower center", fontsize=9)
cal = np.array(R["calibration"])
ax[1].plot([0, 1], [0, 1], color="#bbbbbb", lw=1); ax[1].plot(cal[:, 0], cal[:, 1], color=BLUE, marker="o", lw=2, ms=7)
for x0, y0, n in cal: ax[1].annotate(f"n={int(n)}", (x0, y0), textcoords="offset points", xytext=(8, -9) if x0 > .2 else (-4, 9), fontsize=8, color=MUTED)
ax[1].set(xlabel="Mean risk score in the group", ylabel="Share with ADHD", xlim=(0, 1.08), ylim=(0, 1.05))
save("threshold-calibration")

fig, ax = plt.subplots(figsize=(5, 3))
v = np.array([R["learning"][n] for n in SIZES])
ax.fill_between(SIZES, v[:, 2], v[:, 3], color=BLUE, alpha=.15, lw=0, label="Middle 80% of repeats"); ax.plot(SIZES, v[:, 0], color=BLUE, marker="o", lw=2, label="Mean AUC")
ax.set(xlabel="Number of training children", ylabel="AUC on 22 held-out children", ylim=(.6, 1.01)); ax.grid(axis="y", color=GRID); ax.legend(loc="lower right")
save("learning")

fig, ax = plt.subplots(figsize=(5.6, 2.9))
bins = np.arange(0, 41, 3)
ax.hist([total[y == 1], total[y == 0]], bins=bins, color=[BLUE, ORANGE], label=["ADHD", "Non-ADHD"], rwidth=.85)
ax.set(xlabel="Sum of the 13 answers (0 to 38 points)", ylabel="Number of children"); ax.legend()
save("sum-score")

(OUT / "results.json").write_text(json.dumps(R, indent=1))
print(json.dumps(R))
