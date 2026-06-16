-- Run once to create tables:
--   psql -U postgres -d heartguard -f database/schema.sql

CREATE TABLE IF NOT EXISTS users (
    id            SERIAL PRIMARY KEY,
    username      VARCHAR(50)  NOT NULL UNIQUE,
    email         VARCHAR(255) NOT NULL UNIQUE,
    password_hash VARCHAR(255) NOT NULL,
    created_at    TIMESTAMP    NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS predictions (
    id             SERIAL PRIMARY KEY,
    user_id        INTEGER      NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    age            REAL         NOT NULL,
    sex            INTEGER      NOT NULL,
    cp             INTEGER      NOT NULL,
    trestbps       REAL         NOT NULL,
    chol           REAL         NOT NULL,
    fbs            INTEGER      NOT NULL,
    restecg        INTEGER      NOT NULL,
    thalach        REAL         NOT NULL,
    exang          INTEGER      NOT NULL,
    oldpeak        REAL         NOT NULL,
    slope          INTEGER      NOT NULL,
    ca             INTEGER      NOT NULL,
    thal           INTEGER      NOT NULL,
    risk           VARCHAR(20)  NOT NULL,
    probability    REAL         NOT NULL,
    lr_probability REAL         NOT NULL,
    rf_probability REAL         NOT NULL,
    recommendation TEXT         NOT NULL,
    created_at     TIMESTAMP    NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_pred_user ON predictions(user_id);
CREATE INDEX IF NOT EXISTS idx_pred_date ON predictions(created_at DESC);
