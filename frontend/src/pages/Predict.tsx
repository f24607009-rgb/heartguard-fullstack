import { useState } from "react";
import { useAuth, authFetch } from "../contexts/AuthContext";

const FIELDS = [
  { key: "age",      label: "Age (years)",                        type: "number", min: 1,   max: 120, step: 1,   default: 50 },
  { key: "trestbps", label: "Resting Blood Pressure (mmHg)",     type: "number", min: 50,  max: 250, step: 1,   default: 120 },
  { key: "chol",     label: "Serum Cholesterol (mg/dL)",         type: "number", min: 50,  max: 600, step: 1,   default: 200 },
  { key: "thalach",  label: "Max Heart Rate Achieved (bpm)",     type: "number", min: 50,  max: 250, step: 1,   default: 150 },
  { key: "oldpeak",  label: "ST Depression (Oldpeak)",           type: "number", min: 0,   max: 10,  step: 0.1, default: 1.0 },
];

const SELECTS = [
  { key: "sex",     label: "Sex",                       options: [{ v: 0, l: "Female" }, { v: 1, l: "Male" }] },
  { key: "cp",      label: "Chest Pain Type",           options: [{ v: 0, l: "Asymptomatic" }, { v: 1, l: "Non-anginal Pain" }, { v: 2, l: "Atypical Angina" }, { v: 3, l: "Typical Angina" }] },
  { key: "fbs",     label: "Fasting Blood Sugar >120",  options: [{ v: 0, l: "No" }, { v: 1, l: "Yes" }] },
  { key: "restecg", label: "Resting ECG",               options: [{ v: 0, l: "Normal" }, { v: 1, l: "ST-T Abnormality" }, { v: 2, l: "LV Hypertrophy" }] },
  { key: "exang",   label: "Exercise Angina",           options: [{ v: 0, l: "No" }, { v: 1, l: "Yes" }] },
  { key: "slope",   label: "Peak ST Slope",             options: [{ v: 0, l: "Downsloping" }, { v: 1, l: "Flat" }, { v: 2, l: "Upsloping" }] },
  { key: "ca",      label: "Major Vessels (0–4)",       options: [0,1,2,3,4].map(v => ({ v, l: String(v) })) },
  { key: "thal",    label: "Thalassemia",               options: [{ v: 0, l: "Normal" }, { v: 1, l: "Fixed Defect" }, { v: 2, l: "Reversible Defect" }] },
];

type Result = {
  risk: string; probability: number;
  logisticProbability: number; randomForestProbability: number;
  recommendation: string;
};

export default function Predict() {
  const { token } = useAuth();
  const [values, setValues] = useState<Record<string, number>>(() => ({
    age: 50, sex: 1, cp: 0, trestbps: 120, chol: 200, fbs: 0,
    restecg: 0, thalach: 150, exang: 0, oldpeak: 1.0, slope: 1, ca: 0, thal: 0,
  }));
  const [result, setResult]   = useState<Result | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError]     = useState("");
  const af = authFetch(token);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(""); setResult(null); setLoading(true);
    try {
      const res  = await af("/api/predict", { method: "POST", body: JSON.stringify(values) });
      const data = await res.json();
      if (!res.ok) { setError(data.error || "Prediction failed."); return; }
      setResult(data);
    } catch { setError("Network error."); }
    finally { setLoading(false); }
  };

  const riskColor = result
    ? ({ High: "var(--crimson-light)", Moderate: "var(--warning)", Low: "var(--success)" }[result.risk] ?? "#fff")
    : "#fff";

  return (
    <div style={{ maxWidth: 880 }}>
      <h1 style={{ fontSize: "1.6rem", fontWeight: 700, marginBottom: 6 }}>Heart Disease Risk Assessment</h1>
      <p style={{ color: "var(--text-muted)", marginBottom: 32 }}>
        Enter the patient's clinical values to generate a risk prediction.
      </p>

      <form onSubmit={submit}>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16, marginBottom: 20 }}>
          {/* Numeric fields */}
          {FIELDS.map(f => (
            <div key={f.key}>
              <label style={labelSt}>{f.label}</label>
              <input type="number" min={f.min} max={f.max} step={f.step}
                value={values[f.key]}
                onChange={e => setValues(v => ({ ...v, [f.key]: parseFloat(e.target.value) }))}
                style={inputSt} />
            </div>
          ))}
          {/* Select fields */}
          {SELECTS.map(s => (
            <div key={s.key}>
              <label style={labelSt}>{s.label}</label>
              <select value={values[s.key]}
                onChange={e => setValues(v => ({ ...v, [s.key]: Number(e.target.value) }))}
                style={inputSt}>
                {s.options.map(o => (
                  <option key={o.v} value={o.v}>{o.l}</option>
                ))}
              </select>
            </div>
          ))}
        </div>

        {error && <p style={{ color: "var(--crimson-light)", marginBottom: 12, fontSize: "0.9rem" }}>{error}</p>}

        <button type="submit" disabled={loading} style={{
          padding: "13px 36px", background: "var(--crimson)", color: "#fff",
          border: "none", borderRadius: "var(--radius)",
          fontWeight: 600, fontSize: "1rem", cursor: "pointer",
          opacity: loading ? 0.7 : 1,
        }}>
          {loading ? "Analyzing..." : "Run Assessment"}
        </button>
      </form>

      {/* Result panel */}
      {result && (
        <div style={{
          marginTop: 36, background: "var(--bg-card)",
          border: `1px solid ${riskColor}`,
          borderRadius: 12, padding: "28px 32px",
        }}>
          <div style={{ display: "flex", alignItems: "center", gap: 20, marginBottom: 24 }}>
            <div style={{
              background: `${riskColor}22`, border: `2px solid ${riskColor}`,
              borderRadius: 8, padding: "14px 24px", textAlign: "center",
            }}>
              <div style={{ fontSize: "0.75rem", color: "var(--text-muted)", textTransform: "uppercase", letterSpacing: 1 }}>Risk Level</div>
              <div style={{ fontSize: "1.5rem", fontWeight: 700, color: riskColor }}>{result.risk}</div>
            </div>
            <div style={{
              background: "var(--bg-input)", borderRadius: 8, padding: "14px 24px", textAlign: "center",
            }}>
              <div style={{ fontSize: "0.75rem", color: "var(--text-muted)", textTransform: "uppercase", letterSpacing: 1 }}>Overall Probability</div>
              <div style={{ fontSize: "1.5rem", fontWeight: 700, color: riskColor }}>
                {(result.probability * 100).toFixed(1)}%
              </div>
            </div>
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14, marginBottom: 24 }}>
            {[
              { label: "Logistic Regression", value: result.logisticProbability },
              { label: "Random Forest",        value: result.randomForestProbability },
            ].map(m => (
              <div key={m.label} style={{
                background: "var(--bg-input)", borderRadius: 8, padding: "14px 20px",
              }}>
                <div style={{ fontSize: "0.8rem", color: "var(--text-muted)", marginBottom: 6 }}>{m.label}</div>
                <div style={{ position: "relative", height: 6, background: "var(--border)", borderRadius: 3 }}>
                  <div style={{
                    position: "absolute", left: 0, top: 0, height: "100%",
                    width: `${m.value * 100}%`, background: riskColor, borderRadius: 3,
                    transition: "width 0.6s ease",
                  }} />
                </div>
                <div style={{ fontSize: "0.95rem", fontWeight: 600, marginTop: 6, color: riskColor }}>
                  {(m.value * 100).toFixed(1)}%
                </div>
              </div>
            ))}
          </div>

          <div style={{
            background: "rgba(255,255,255,0.03)", border: "1px solid var(--border)",
            borderRadius: 8, padding: "16px 20px",
          }}>
            <div style={{ fontSize: "0.8rem", color: "var(--text-muted)", textTransform: "uppercase", letterSpacing: 1, marginBottom: 8 }}>
              Clinical Recommendation
            </div>
            <p style={{ lineHeight: 1.7, color: "var(--text-primary)", fontSize: "0.95rem" }}>
              {result.recommendation}
            </p>
          </div>
        </div>
      )}
    </div>
  );
}

const labelSt: React.CSSProperties = {
  display: "block", fontSize: "0.78rem", color: "var(--text-muted)",
  textTransform: "uppercase", letterSpacing: 0.8, marginBottom: 6,
};
const inputSt: React.CSSProperties = {
  width: "100%", padding: "10px 14px",
  background: "var(--bg-input)", border: "1px solid var(--border)",
  borderRadius: "var(--radius)", color: "var(--text-primary)",
  fontSize: "0.95rem", outline: "none",
};
