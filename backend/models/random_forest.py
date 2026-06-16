"""
=============================================================================
RANDOM FOREST MODEL — HeartGuard
=============================================================================

HOW IT WORKS:
  1. Bootstrap Sampling — each tree trains on a random sample (with replacement)
  2. Random Feature Selection — sqrt(13) ≈ 4 features considered at each split
  3. Decision Trees — built by maximising Gini impurity reduction at each node
  4. Voting — 100 trees each predict 0 or 1; majority vote is the final answer
     Probability = fraction of trees that voted for class 1 (heart disease)

Advantage over LR: captures non-linear relationships and feature interactions.
No feature scaling required (trees are scale-invariant).
=============================================================================
"""

import numpy as np
import pandas as pd
from sklearn.ensemble import RandomForestClassifier
from sklearn.model_selection import train_test_split
from sklearn.metrics import accuracy_score, roc_auc_score

FEATURE_NAMES = [
    "age", "sex", "cp", "trestbps", "chol", "fbs",
    "restecg", "thalach", "exang", "oldpeak", "slope", "ca", "thal",
]


class HeartDiseaseRandomForest:
    def __init__(self, n_estimators: int = 100):
        self.model = RandomForestClassifier(
            n_estimators=n_estimators,
            max_features="sqrt",
            min_samples_split=5,
            min_samples_leaf=2,
            oob_score=True,
            random_state=42,
            n_jobs=-1,
        )
        self.is_trained    = False
        self.n_estimators  = n_estimators

    def train(self, csv_path: str = "heart.csv") -> dict:
        df = pd.read_csv(csv_path)
        X = df[FEATURE_NAMES].values
        y = (df["target"].values == 0).astype(int)

        X_train, X_test, y_train, y_test = train_test_split(
            X, y, test_size=0.2, random_state=42, stratify=y
        )
        self.model.fit(X_train, y_train)
        self.is_trained = True

        y_pred = self.model.predict(X_test)
        y_prob = self.model.predict_proba(X_test)[:, 1]

        print(f"[RF] Accuracy={accuracy_score(y_test,y_pred):.4f}  "
              f"ROC-AUC={roc_auc_score(y_test,y_prob):.4f}  "
              f"OOB={self.model.oob_score_:.4f}")
        return {"accuracy": round(accuracy_score(y_test, y_pred), 4),
                "roc_auc":  round(roc_auc_score(y_test, y_prob), 4),
                "oob_score": round(self.model.oob_score_, 4)}

    def predict_probability(self, features: list) -> float:
        if not self.is_trained:
            raise RuntimeError("Model not trained.")
        return float(self.model.predict_proba(np.array(features).reshape(1, -1))[0][1])

    def get_feature_importances(self) -> dict:
        if not self.is_trained:
            return {}
        return {n: round(float(v), 4)
                for n, v in zip(FEATURE_NAMES, self.model.feature_importances_)}
