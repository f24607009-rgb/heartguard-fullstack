# HeartGuard — Full Stack (Python Backend + React Frontend)

AI-Based Heart Disease Prediction and Risk Assessment System.

- **Backend**: Python + Flask + scikit-learn + PostgreSQL
- **Frontend**: React 18 + Vite + Recharts (attractive dark UI)

---

## Project Structure

```
heartguard-fullstack/
├── backend/                        Python Flask API
│   ├── app.py                      Entry point — Flask app + ML startup
│   ├── requirements.txt
│   ├── heart.csv                   UCI Heart Disease dataset
│   ├── .env.example
│   ├── models/
│   │   ├── logistic_regression.py  LR model — detailed explanation + code
│   │   ├── random_forest.py        RF model — detailed explanation + code
│   │   └── ensemble.py             Ensemble combiner
│   ├── database/
│   │   ├── connection.py
│   │   ├── schema.sql
│   │   └── operations.py
│   ├── auth/
│   │   └── auth.py                 bcrypt + JWT
│   └── routes/
│       ├── auth_routes.py
│       ├── predict_routes.py
│       └── data_routes.py
│
└── frontend/                       React + Vite SPA
    ├── package.json
    ├── vite.config.ts              Proxies /api → Flask :5000
    └── src/
        ├── App.tsx                 Router + protected routes
        ├── index.css               Dark navy/crimson theme
        ├── contexts/AuthContext.tsx JWT auth state + helpers
        ├── components/
        │   ├── Layout.tsx          Sidebar navigation
        │   └── AuthCard.tsx        Centred login/signup wrapper
        └── pages/
            ├── Login.tsx
            ├── Signup.tsx
            ├── Dashboard.tsx       Stats overview
            ├── Predict.tsx         13-field form + result panel
            ├── History.tsx         Past predictions table
            └── FeatureImportance.tsx  Recharts bar chart + table
```

---

## Setup — Backend

### 1. Prerequisites
- Python 3.11+
- PostgreSQL (running locally)

### 2. Create the database
```bash
psql -U postgres
CREATE DATABASE heartguard;
\q
```

### 3. Create tables
```bash
cd backend
psql -U postgres -d heartguard -f database/schema.sql
```

### 4. Configure environment
```bash
cp .env.example .env
# Edit .env with your PostgreSQL credentials
```

### 5. Install dependencies
```bash
cd backend
pip install -r requirements.txt
```

### 6. Start the Flask API
```bash
cd backend
python app.py
```
API runs on **http://localhost:5000**

---

## Setup — Frontend

### 1. Prerequisites
- Node.js 18+
- npm or yarn

### 2. Install dependencies
```bash
cd frontend
npm install
```

### 3. Start the dev server
```bash
npm run dev
```
App runs on **http://localhost:5173**
(Vite automatically proxies `/api` calls to the Flask backend on port 5000)

---

## API Endpoints

| Method | Path                       | Auth | Description                  |
|--------|----------------------------|------|------------------------------|
| POST   | /api/auth/signup           | No   | Create account               |
| POST   | /api/auth/login            | No   | Get JWT token                |
| POST   | /api/predict               | Yes  | Run ML prediction            |
| GET    | /api/stats                 | Yes  | Prediction aggregate stats   |
| GET    | /api/predictions/history   | Yes  | Past predictions list        |
| GET    | /api/feature-importance    | Yes  | RF feature importances       |
| GET    | /api/healthz               | No   | Health check                 |

---

## ML Models

Both models are trained at server startup on `heart.csv` (303 UCI records).

### Logistic Regression (`backend/models/logistic_regression.py`)
- Features scaled with StandardScaler
- L-BFGS solver, C=1.0, max_iter=1000
- Returns `predict_proba[:, 1]` for heart disease probability

### Random Forest (`backend/models/random_forest.py`)
- 100 trees, max_features=sqrt, no scaling needed
- OOB score provides free cross-validation estimate
- Provides `feature_importances_` used in the chart

### Ensemble (`backend/models/ensemble.py`)
- Simple average: `0.5 * lr_prob + 0.5 * rf_prob`
- Risk: High (>= 0.70), Moderate (>= 0.40), Low (< 0.40)
