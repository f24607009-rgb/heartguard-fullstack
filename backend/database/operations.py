from sqlalchemy import text
from database.connection import engine


# ── Users ──────────────────────────────────────────────────────────────

def create_user(username: str, email: str, password_hash: str) -> dict | None:
    sql = text("""
        INSERT INTO users (username, email, password_hash)
        VALUES (:username, :email, :password_hash)
        RETURNING id, username, email, created_at
    """)
    with engine.connect() as c:
        try:
            row = c.execute(sql, {"username": username, "email": email,
                                  "password_hash": password_hash}).fetchone()
            c.commit()
            return dict(row._mapping) if row else None
        except Exception:
            return None


def get_user_by_email(email: str) -> dict | None:
    with engine.connect() as c:
        row = c.execute(text("SELECT * FROM users WHERE email=:e LIMIT 1"),
                        {"e": email}).fetchone()
        return dict(row._mapping) if row else None


def get_user_by_id(user_id: int) -> dict | None:
    with engine.connect() as c:
        row = c.execute(
            text("SELECT id,username,email,created_at FROM users WHERE id=:id LIMIT 1"),
            {"id": user_id},
        ).fetchone()
        return dict(row._mapping) if row else None


def email_exists(email: str) -> bool:
    with engine.connect() as c:
        return c.execute(text("SELECT 1 FROM users WHERE email=:e LIMIT 1"),
                         {"e": email}).fetchone() is not None


def username_exists(username: str) -> bool:
    with engine.connect() as c:
        return c.execute(text("SELECT 1 FROM users WHERE username=:u LIMIT 1"),
                         {"u": username}).fetchone() is not None


# ── Predictions ────────────────────────────────────────────────────────

def save_prediction(user_id: int, features: dict, risk: str,
                    probability: float, lr_prob: float, rf_prob: float,
                    recommendation: str) -> dict | None:
    sql = text("""
        INSERT INTO predictions
            (user_id,age,sex,cp,trestbps,chol,fbs,restecg,thalach,exang,
             oldpeak,slope,ca,thal,risk,probability,lr_probability,rf_probability,recommendation)
        VALUES
            (:user_id,:age,:sex,:cp,:trestbps,:chol,:fbs,:restecg,:thalach,:exang,
             :oldpeak,:slope,:ca,:thal,:risk,:probability,:lr_probability,:rf_probability,:recommendation)
        RETURNING id, risk, probability, created_at
    """)
    params = {"user_id": user_id, "risk": risk, "probability": probability,
              "lr_probability": lr_prob, "rf_probability": rf_prob,
              "recommendation": recommendation, **features}
    with engine.connect() as c:
        row = c.execute(sql, params).fetchone()
        c.commit()
        return dict(row._mapping) if row else None


def get_user_predictions(user_id: int, limit: int = 50) -> list[dict]:
    sql = text("""
        SELECT id,age,sex,cp,trestbps,chol,thalach,risk,probability,
               lr_probability,rf_probability,created_at
        FROM predictions WHERE user_id=:uid ORDER BY created_at DESC LIMIT :lim
    """)
    with engine.connect() as c:
        rows = c.execute(sql, {"uid": user_id, "lim": limit}).fetchall()
        return [dict(r._mapping) for r in rows]


def get_user_stats(user_id: int) -> dict:
    sql = text("""
        SELECT COUNT(*) AS total,
               COUNT(*) FILTER (WHERE risk='High')     AS high_risk,
               COUNT(*) FILTER (WHERE risk='Moderate') AS moderate_risk,
               COUNT(*) FILTER (WHERE risk='Low')      AS low_risk,
               ROUND(AVG(probability)::numeric,4)       AS avg_probability
        FROM predictions WHERE user_id=:uid
    """)
    with engine.connect() as c:
        row = c.execute(sql, {"uid": user_id}).fetchone()
        return dict(row._mapping) if row else {}
