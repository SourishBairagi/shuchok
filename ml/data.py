"""Load and encode the SHUCHOK survey (110 children)."""
from pathlib import Path
import pandas as pd

CSV = Path(__file__).resolve().parent.parent / "FINAL_DATASET-Sheet1.csv"
LIKERT = {"never": 0, "sometimes": 1, "often": 2, "always": 3}
UNSURE = {"no": 0, "not sure": 1, "yes": 2}
YESNO = {"no": 0, "yes": 1}
LIKERT_ITEMS = ["focus", "diverted", "tasks_forgotten", "details", "track_things",
                "sit_still", "wait_turn", "impulsive", "irritation", "fidgeting",
                "excessive_talk", "social_difficulty", "self_control", "aggression", "anxiety"]
# Same order as the CSV columns.
COLUMNS = ["age", "male", "siblings", "both_parents", *LIKERT_ITEMS, "study_focus",
           "physical_health", "adhd", "family_history", "screen_time",
           "physical_activity", "family_stress", "joint_family", "income"]
BEHAVIOUR = [*LIKERT_ITEMS, "study_focus"]


def load():
    d = pd.read_csv(CSV)
    assert d.shape[1] == len(COLUMNS)
    d.columns = COLUMNS
    for c in d.columns:
        if not pd.api.types.is_numeric_dtype(d[c]):
            d[c] = d[c].str.strip().str.lower()
    for c in LIKERT_ITEMS:
        d[c] = d[c].map(LIKERT)
    for c in ("study_focus", "family_history"):
        d[c] = d[c].map(UNSURE)
    for c in ("both_parents", "physical_activity", "family_stress"):
        d[c] = d[c].map(YESNO)
    d["male"] = d["male"].map({"female": 0, "male": 1})
    d["joint_family"] = d["joint_family"].map({"nuclear": 0, "joint": 1})
    d["physical_health"] = (d["physical_health"] != "no").astype(int)
    d["adhd"] = d["adhd"].map({"no": 0, "adhd": 1})
    d["screen_time"] = d["screen_time"].map({"not at all": 0, "moderate amount": 1, "more than usual": 2})
    d["income"] = d["income"].map({"less than 15,000 bdt": 0, "15,000 – 30,000 bdt": 1,
        "30,001 – 50,000 bdt": 2, "50,001 – 75,000 bdt": 3, "above 75,000 bdt": 4})
    assert not d.isna().any().any(), "unmapped answer in the CSV"
    return d.drop(columns="adhd"), d["adhd"].to_numpy()
# These three do not separate the groups (single-item AUC 0.46-0.47, p > 0.4).
UNINFORMATIVE = ["track_things", "excessive_talk", "anxiety"]
CORE = [c for c in BEHAVIOUR if c not in UNINFORMATIVE]
