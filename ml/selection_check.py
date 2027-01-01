"""Is dropping weak questions honest? Redo the selection inside every training fold."""
import numpy as np
from collections import Counter
from joblib import Parallel, delayed
from sklearn.metrics import accuracy_score, roc_auc_score
from sklearn.model_selection import StratifiedKFold
from data import BEHAVIOUR, load
from models import make
X, y = load(); B = X[BEHAVIOUR]

def run(m, seed):
    p = np.zeros(len(y)); dropped = []
    for tr, te in StratifiedKFold(5, shuffle=True, random_state=seed).split(B, y):
        keep = [c for c in B if roc_auc_score(y[tr], B[c].iloc[tr]) >= .55]
        dropped += [c for c in B if c not in keep]
        p[te] = make(m, seed, len(keep)).fit(B[keep].iloc[tr], y[tr]).predict_proba(B[keep].iloc[te])[:, 1]
    return accuracy_score(y, p >= .5), roc_auc_score(y, p), dropped

for m in ("RF", "RF-monotone"):
    R = Parallel(n_jobs=2)(delayed(run)(m, s) for s in range(10))
    print(m, "accuracy %.3f AUC %.3f" % tuple(np.mean([r[:2] for r in R], 0)), "dropped (of 50 folds):", dict(Counter(sum((r[2] for r in R), []))))
