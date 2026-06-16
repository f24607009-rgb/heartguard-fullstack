import { useEffect, useState } from "react";
import { useAuth, authFetch } from "../contexts/AuthContext";

interface Record {
  id: number; age: number; sex: number; risk: string;
  probability: number; lr_probability: number; rf_probability: number;
  created_at: string;
}

const riskColor = (r: string) =>
  ({ High: "var(--crimson-light)", Moderate: "var(--warning)", Low: "var(--success)" }[r] ?? "#fff");

export default function History() {
  const { token }               = useAuth();
  const [records, setRecords]   = useState<Record[]>([]);
  const [loading, setLoading]   = useState(true);
  const af = authFetch(token);

  useEffect(() => {
    af("/api/predictions/history")
      .then(r => r.json())
      .then(setRecords)
      .finally(() => setLoading(false));
  }, [token]);

  return (
    <div>
      <h1 style={{ fontSize: "1.6rem", fontWeight: 700, marginBottom: 6 }}>Prediction History</h1>
      <p style={{ color: "var(--text-muted)", marginBottom: 32 }}>
        All your past assessments, most recent first.
      </p>

      {loading && <p style={{ color: "var(--text-muted)" }}>Loading...</p>}

      {!loading && records.length === 0 && (
        <div style={{
          background: "var(--bg-card)", border: "1px solid var(--border)",
          borderRadius: 10, padding: "40px", textAlign: "center",
          color: "var(--text-muted)",
        }}>
          No predictions yet. Run your first assessment to see results here.
        </div>
      )}

      {records.length > 0 && (
        <div style={{
          background: "var(--bg-card)", border: "1px solid var(--border)",
          borderRadius: 10, overflow: "hidden",
        }}>
          <table style={{ width: "100%", borderCollapse: "collapse", fontSize: "0.9rem" }}>
            <thead>
              <tr style={{ background: "var(--bg-secondary)" }}>
                {["Date", "Age", "Sex", "Risk Level", "Probability", "LR", "RF"].map(h => (
                  <th key={h} style={{
                    padding: "12px 16px", textAlign: "left",
                    color: "var(--text-muted)", fontWeight: 600,
                    fontSize: "0.78rem", textTransform: "uppercase", letterSpacing: 0.8,
                    borderBottom: "1px solid var(--border)",
                  }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {records.map((r, i) => (
                <tr key={r.id} style={{ borderBottom: i < records.length - 1 ? "1px solid var(--border)" : "none" }}
                  onMouseEnter={e => (e.currentTarget.style.background = "rgba(255,255,255,0.03)")}
                  onMouseLeave={e => (e.currentTarget.style.background = "transparent")}>
                  <td style={td}>{new Date(r.created_at).toLocaleString()}</td>
                  <td style={td}>{r.age}</td>
                  <td style={td}>{r.sex === 1 ? "Male" : "Female"}</td>
                  <td style={td}>
                    <span style={{
                      background: `${riskColor(r.risk)}22`,
                      color: riskColor(r.risk),
                      padding: "3px 10px", borderRadius: 20,
                      fontSize: "0.8rem", fontWeight: 600,
                    }}>{r.risk}</span>
                  </td>
                  <td style={{ ...td, fontWeight: 600, color: riskColor(r.risk) }}>
                    {(r.probability * 100).toFixed(1)}%
                  </td>
                  <td style={td}>{(r.lr_probability * 100).toFixed(1)}%</td>
                  <td style={td}>{(r.rf_probability * 100).toFixed(1)}%</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

const td: React.CSSProperties = { padding: "12px 16px", color: "var(--text-primary)" };
