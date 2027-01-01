from sklearn.ensemble import RandomForestClassifier
from sklearn.linear_model import LogisticRegression
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import StandardScaler
from sklearn.svm import SVC
from sklearn.tree import DecisionTreeClassifier


def make(name, seed, n_features):
    """Scaling lives inside the pipeline, so test folds never leak into training."""
    if name == "RF":
        return RandomForestClassifier(200, random_state=seed)
    if name == "RF-monotone":  # a worse answer can never lower the risk
        return RandomForestClassifier(200, random_state=seed, min_samples_leaf=2,
                                      monotonic_cst=[1] * n_features)
    if name == "SVM":
        return make_pipeline(StandardScaler(), SVC())
    if name == "LR":
        return make_pipeline(StandardScaler(), LogisticRegression(max_iter=1000))
    if name == "DT":
        return DecisionTreeClassifier(random_state=seed)
    raise ValueError(name)
