from flask import Blueprint, request, jsonify, current_app
from auth.auth import require_auth
from database.operations import get_user_predictions

data_bp = Blueprint("data", __name__)

FEATURE_LABELS = {
    "ca":       "Major Vessels",
    "thal":     "Thalassemia",
    "cp":       "Chest Pain Type",
    "oldpeak":  "ST Depression",
    "thalach":  "Max Heart Rate",
    "exang":    "Exercise Angina",
    "slope":    "ST Slope",
    "age":      "Age",
    "sex":      "Sex",
    "trestbps": "Blood Pressure",
    "chol":     "Cholesterol",
    "restecg":  "Resting ECG",
    "fbs":      "Fasting Blood Sugar",
}


@data_bp.get("/predictions/history")
@require_auth
def history():
    records = get_user_predictions(request.user_id, limit=50)
    # Convert datetime objects to ISO strings for JSON serialisation
    for r in records:
        if hasattr(r.get("created_at"), "isoformat"):
            r["created_at"] = r["created_at"].isoformat()
    return jsonify(records), 200


@data_bp.get("/feature-importance")
@require_auth
def feature_importance():
    ensemble     = current_app.config["ENSEMBLE"]
    importances  = ensemble.get_feature_importances()
    result = [
        {
            "feature":     key,
            "label":       FEATURE_LABELS.get(key, key),
            "importance":  val,
        }
        for key, val in sorted(importances.items(), key=lambda x: x[1], reverse=True)
    ]
    return jsonify(result), 200
