"""Repeated stratified 5-fold CV of every model on every feature set."""
import numpy as np, pandas as pd
from pathlib import Path
from joblib import Parallel, delayed
from sklearn.metrics import accuracy_score, f1_score, precision_score, recall_score, roc_auc_score
from sklearn.model_selection import StratifiedKFold
from data import BEHAVIOUR, CORE, load
from models import make

X, y = load()
girls = X.male.to_numpy() == 0
REPEATS = 10
drop = lambda *n: [c for c in X if c not in n]
SETS = {
    "all 27": list(X),
    "thesis 20 (Table 3.2)": ["income", "siblings", "sit_still", "anxiety", "joint_family", "track_things",
        "impulsive", "physical_activity", "physical_health", "aggression", "screen_time", "wait_turn",
        "family_history", "social_difficulty", "family_stress", "study_focus", "irritation",
        "self_control", "tasks_forgotten", "fidgeting"],
    "conference 13": ["age", "male", "both_parents", "focus", "diverted", "tasks_forgotten", "details",
        "irritation", "fidgeting", "excessive_talk", "self_control", "study_focus", "income"],
    "no gender (26)": drop("male"),
    "behaviour + age (17)": ["age", *BEHAVIOUR],
    "behaviour (16)": BEHAVIOUR,
    "core (13)": CORE,
    "prototype's usable 6": ["tasks_forgotten", "diverted", "excessive_talk", "track_things", "sit_still", "study_focus"],
    "gender + age only": ["male", "age"],
}

def run(s, m, seed):
    F = X[SETS[s]]; score = np.zeros(len(y)); pred = np.zeros(len(y), int)
    for tr, te in StratifiedKFold(5, shuffle=True, random_state=seed).split(F, y):
        c = make(m, seed, F.shape[1]).fit(F.iloc[tr], y[tr])
        pred[te] = c.predict(F.iloc[te])
        score[te] = c.decision_function(F.iloc[te]) if m == "SVM" else c.predict_proba(F.iloc[te])[:, 1]
    b = ~girls
    return dict(features=s, model=m, accuracy=accuracy_score(y, pred), sensitivity=recall_score(y, pred),
        specificity=recall_score(y, pred, pos_label=0), precision=precision_score(y, pred), f1=f1_score(y, pred),
        auc=roc_auc_score(y, score), auc_boys=roc_auc_score(y[b], score[b]),
        girls_found_of_4=pred[girls & (y == 1)].sum())

if __name__ == "__main__":
    jobs = [(s, m, r) for s in SETS for m in ("RF", "SVM", "LR", "DT") for r in range(REPEATS)]
    jobs += [(s, "RF-monotone", r) for s in ("behaviour (16)", "core (13)") for r in range(REPEATS)]
    t = pd.DataFrame(Parallel(n_jobs=4)(delayed(run)(*j) for j in jobs))
    t = t.groupby(["features", "model"], sort=False).mean().round(3)
    t.to_csv(Path(__file__).parent / "results" / "comparison.csv")
    print(t.to_string())
