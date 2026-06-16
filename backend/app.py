"""
HeartGuard — Flask Backend
Serves REST API endpoints consumed by the React frontend.

Run:
    python app.py
    (or: flask run --port 5000)
"""

from flask import Flask
from flask_cors import CORS
from dotenv import load_dotenv
import os

load_dotenv()

from routes.auth_routes import auth_bp
from routes.predict_routes import predict_bp
from routes.data_routes import data_bp
from models.ensemble import HeartDiseaseEnsemble

app = Flask(__name__)
CORS(app, origins=["http://localhost:5173", "http://localhost:3000"])

# -----------------------------------------------------------------------
# Train ML models at startup (once)
# -----------------------------------------------------------------------
print("Training ML models on heart.csv ...")
ensemble = HeartDiseaseEnsemble()
ensemble.train("heart.csv")
print("ML models ready.")

# Make ensemble available to route blueprints via app config
app.config["ENSEMBLE"] = ensemble

# -----------------------------------------------------------------------
# Register blueprints
# -----------------------------------------------------------------------
app.register_blueprint(auth_bp,    url_prefix="/api/auth")
app.register_blueprint(predict_bp, url_prefix="/api")
app.register_blueprint(data_bp,    url_prefix="/api")


@app.get("/api/healthz")
def healthz():
    return {"status": "ok"}


if __name__ == "__main__":
    port = int(os.getenv("PORT", 5000))
    app.run(host="0.0.0.0", port=port, debug=False)
