"""
=============================================================================
ENSEMBLE MODEL — HeartGuard
=============================================================================

Combines Logistic Regression + Random Forest via weighted averaging:
    final_probability = 0.5 * lr_prob + 0.5 * rf_prob

Why ensemble?
  - LR is interpretable and fast; RF captures non-linear patterns.
  - Their errors tend to be uncorrelated → averaging reduces variance.
  - Result is more reliable than either model alone.

Risk classification:
    probability >= 0.70  →  High
    probability >= 0.40  →  Moderate
    probability  < 0.40  →  Low
=============================================================================
"""

from models.logistic_regression import HeartDiseaseLogisticRegression
from models.random_forest        import HeartDiseaseRandomForest

FEATURE_NAMES = [
    "age", "sex", "cp", "trestbps", "chol", "fbs",
    "restecg", "thalach", "exang", "oldpeak", "slope", "ca", "thal",
]


class HeartDiseaseEnsemble:
    def __init__(self):
        self.lr = HeartDiseaseLogisticRegression()
        self.rf = HeartDiseaseRandomForest(n_estimators=100)
        self.is_trained = False

    def train(self, csv_path: str = "heart.csv"):
        self.lr.train(csv_path)
        self.rf.train(csv_path)
        self.is_trained = True

    def predict(self, features: list) -> dict:
        if not self.is_trained:
            raise RuntimeError("Call train() first.")

        lr_prob    = self.lr.predict_probability(features)
        rf_prob    = self.rf.predict_probability(features)
        final_prob = 0.5 * lr_prob + 0.5 * rf_prob
        risk       = self._classify_risk(final_prob)
        rec        = self._recommendation(features, final_prob, risk)

        return {
            "probability":               round(final_prob, 4),
            "risk":                      risk,
            "logisticProbability":       round(lr_prob, 4),
            "randomForestProbability":   round(rf_prob, 4),
            "recommendation":            rec,
        }

    def get_feature_importances(self) -> dict:
        return self.rf.get_feature_importances()

    # ------------------------------------------------------------------ #
    def _classify_risk(self, p: float) -> str:
        if p >= 0.70: return "High"
        if p >= 0.40: return "Moderate"
        return "Low"

    def _recommendation(self, features: list, p: float, risk: str) -> str:
        feat  = dict(zip(FEATURE_NAMES, features))
        parts = []

        if risk == "High":
            parts.append(
                "Based on your clinical profile, our model indicates an elevated "
                "risk of heart disease. Immediate consultation with a cardiologist "
                "is strongly recommended."
            )
        elif risk == "Moderate":
            parts.append(
                "Your results suggest a moderate risk of heart disease. "
                "Scheduling a full cardiac evaluation with your physician is advised."
            )
        else:
            parts.append(
                "Your current profile indicates a lower risk of heart disease. "
                "Continue maintaining a healthy lifestyle."
            )

        if feat.get("trestbps", 0) > 130:
            parts.append("Your resting blood pressure is elevated — hypertension management is advised.")
        if feat.get("chol", 0) > 240:
            parts.append("Your cholesterol is high. Discuss dietary changes and possible statin therapy with your doctor.")
        if feat.get("thalach", 0) < 120:
            parts.append("Your maximum heart rate is low, which may indicate reduced cardiac reserve.")
        if feat.get("exang", 0) == 1:
            parts.append("Exercise-induced angina was reported. Avoid strenuous activity until cleared by a cardiologist.")
        if feat.get("fbs", 0) == 1:
            parts.append("Elevated fasting blood sugar may indicate diabetes — a major cardiovascular risk factor.")

        parts.append("Regular monitoring, a heart-healthy diet, and stress management are essential steps.")
        return " ".join(parts)
