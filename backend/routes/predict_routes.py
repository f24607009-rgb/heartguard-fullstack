from flask import Blueprint, request, jsonify, current_app
from auth.auth import require_auth
from database.operations import save_prediction, get_user_stats

predict_bp = Blueprint("predict", __name__)

FEATURE_NAMES = [
    "age", "sex", "cp", "trestbps", "chol", "fbs",
    "restecg", "thalach", "exang", "oldpeak", "slope", "ca", "thal",
]


@predict_bp.post("/predict")
@require_auth
def predict():
    data = request.get_json() or {}

    missing = [f for f in FEATURE_NAMES if f not in data]
    if missing:
        return jsonify({"error": f"Missing fields: {', '.join(missing)}"}), 400

    try:
        features_list = [float(data[f]) for f in FEATURE_NAMES]

        # Fix CP encoding: frontend 0=Asymptomatic but dataset 0=Typical Angina
        cp_index = FEATURE_NAMES.index("cp")
        cp_map = {0.0: 3.0, 1.0: 2.0, 2.0: 1.0, 3.0: 0.0}
        features_list[cp_index] = cp_map.get(features_list[cp_index], features_list[cp_index])

        # Fix Slope encoding: frontend 0=Upsloping but dataset 0=Downsloping
        slope_index = FEATURE_NAMES.index("slope")
        slope_map = {0.0: 2.0, 1.0: 1.0, 2.0: 0.0}
        features_list[slope_index] = slope_map.get(features_list[slope_index], features_list[slope_index])

    except (ValueError, TypeError):
        return jsonify({"error": "All feature values must be numeric."}), 400

    ensemble = current_app.config["ENSEMBLE"]
    result   = ensemble.predict(features_list)

    features_dict = dict(zip(FEATURE_NAMES, features_list))
    saved = save_prediction(
        user_id        = request.user_id,
        features       = features_dict,
        risk           = result["risk"],
        probability    = result["probability"],
        lr_prob        = result["logisticProbability"],
        rf_prob        = result["randomForestProbability"],
        recommendation = result["recommendation"],
    )

    return jsonify({
        "id":                        saved["id"] if saved else None,
        "risk":                      result["risk"],
        "probability":               result["probability"],
        "logisticProbability":       result["logisticProbability"],
        "randomForestProbability":   result["randomForestProbability"],
        "recommendation":            result["recommendation"],
    }), 200


@predict_bp.get("/stats")
@require_auth
def stats():
    data = get_user_stats(request.user_id)
    return jsonify({
        "total":          int(data.get("total") or 0),
        "highRisk":       int(data.get("high_risk") or 0),
        "moderateRisk":   int(data.get("moderate_risk") or 0),
        "lowRisk":        int(data.get("low_risk") or 0),
        "avgProbability": float(data.get("avg_probability") or 0),
    }), 200