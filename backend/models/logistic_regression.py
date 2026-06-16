"""
=============================================================================
LOGISTIC REGRESSION MODEL — HeartGuard
=============================================================================

HOW IT WORKS:
  1. Linear combination: z = w1*age + w2*sex + ... + w13*thal + bias
  2. Sigmoid function:   probability = 1 / (1 + e^(-z))  → value in [0,1]
  3. Decision:           probability >= 0.5 → Heart Disease predicted

Training minimises log-loss via the L-BFGS optimiser.
Feature scaling (StandardScaler) is required for convergence.
=============================================================================
"""

import numpy as np
import pandas as pd
from sklearn.linear_model import LogisticRegression
from sklearn.model_selection import train_test_split
from sklearn.preprocessing import StandardScaler
from sklearn.metrics import accuracy_score, roc_auc_score

FEATURE_NAMES = [
    "age", "sex", "cp", "trestbps", "chol", "fbs",
    "restecg", "thalach", "exang", "oldpeak", "slope", "ca", "thal",
]


class HeartDiseaseLogisticRegression:
    def __init__(self):
        self.scaler = StandardScaler()
        self.model  = LogisticRegression(C=1.0, solver="lbfgs", max_iter=1000, random_state=42)
        self.is_trained = False

    def train(self, csv_path: str = "heart.csv") -> dict:
        df = pd.read_csv(csv_path)
        X, y = df[FEATURE_NAMES].values, df["target"].values

        X_train, X_test, y_train, y_test = train_test_split(
            X, y, test_size=0.2, random_state=42, stratify=y
        )
        X_train_s = self.scaler.fit_transform(X_train)
        X_test_s  = self.scaler.transform(X_test)

        self.model.fit(X_train_s, y_train)
        self.is_trained = True

        y_pred = self.model.predict(X_test_s)
        y_prob = self.model.predict_proba(X_test_s)[:, 1]

        print(f"[LR] Accuracy={accuracy_score(y_test,y_pred):.4f}  ROC-AUC={roc_auc_score(y_test,y_prob):.4f}")
        return {"accuracy": round(accuracy_score(y_test, y_pred), 4),
                "roc_auc":  round(roc_auc_score(y_test, y_prob), 4)}

    def predict_probability(self, features: list) -> float:
        if not self.is_trained:
            raise RuntimeError("Model not trained.")
        X = np.array(features).reshape(1, -1)
        return float(self.model.predict_proba(self.scaler.transform(X))[0][1])

    def get_coefficients(self) -> dict:
        if not self.is_trained:
            return {}
        return {n: round(float(c), 4)
                for n, c in zip(FEATURE_NAMES, self.model.coef_[0])}
