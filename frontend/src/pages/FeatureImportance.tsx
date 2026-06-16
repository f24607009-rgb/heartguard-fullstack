import { useEffect, useState } from "react";
import {
  BarChart, Bar, XAxis, YAxis, Tooltip,
  ResponsiveContainer, Cell,
} from "recharts";
import { useAuth, authFetch } from "../contexts/AuthContext";

interface FI { feature: string; label: string; importance: number; }

export default function FeatureImportance() {
  const { token }             = useAuth();
  const [data, setData]       = useState<FI[]>([]);
  const [loading, setLoading] = useState(true);
  const af = authFetch(token);

  useEffect(() => {
    af("/api/feature-importance")
      .then(r => r.json())
      .then(setData)
      .finally(() => setLoading(false));
  }, [token]);

  return (
    <div>
      <h1 style={{ fontSize: "1.6rem", fontWeight: 700, marginBottom: 6 }}>Feature Importance</h1>
      <p style={{ color: "var(--text-muted)", marginBottom: 32, maxWidth: 600 }}>
        Derived from the Random Forest model. Each bar shows how much that clinical
        feature contributes to predictions, measured by average Gini impurity reduction
        across all 100 decision trees.
      </p>

      {loading && <p style={{ color: "var(--text-muted)" }}>Loading...</p>}

      {!loading && data.length > 0 && (
        <>
          {/* Chart */}
          <div style={{
            background: "var(--bg-card)", border: "1px solid var(--border)",
            borderRadius: 10, padding: "28px 24px", marginBottom: 32,
          }}>
            <ResponsiveContainer width="100%" height={380}>
              <BarChart data={[...data].reverse()} layout="vertical"
                margin={{ top: 0, right: 40, bottom: 0, left: 130 }}>
                <XAxis type="number" tick={{ fill: "#8b9db5", fontSize: 12 }}
                  tickFormatter={v => v.toFixed(3)} />
                <YAxis type="category" dataKey="label"
                  tick={{ fill: "#e0e0e0", fontSize: 13 }} width={130} />
                <Tooltip
                  contentStyle={{ background: "#1a2332", border: "1px solid #2d3748", borderRadius: 6 }}
                  labelStyle={{ color: "#e0e0e0", fontWeight: 600 }}
                  itemStyle={{ color: "#c0392b" }}
                  formatter={(v: number) => [v.toFixed(4), "Importance"]}
                />
                <Bar dataKey="importance" radius={[0, 4, 4, 0]}>
                  {data.map((_, i) => (
                    <Cell key={i}
                      fill={`hsl(${357 - i * (320 / data.length)}, ${60 + i * 2}%, ${40 + i * 3}%)`}
                    />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>

          {/* Table */}
          <div style={{
            background: "var(--bg-card)", border: "1px solid var(--border)",
            borderRadius: 10, overflow: "hidden",
          }}>
            <table style={{ width: "100%", borderCollapse: "collapse", fontSize: "0.9rem" }}>
              <thead>
                <tr style={{ background: "var(--bg-secondary)" }}>
                  {["Rank", "Feature", "Key", "Importance Score"].map(h => (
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
                {data.map((d, i) => (
                  <tr key={d.feature}
                    style={{ borderBottom: i < data.length - 1 ? "1px solid var(--border)" : "none" }}>
                    <td style={{ padding: "11px 16px", color: "var(--text-muted)", fontWeight: 600 }}>
                      {i + 1}
                    </td>
                    <td style={{ padding: "11px 16px", color: "var(--text-primary)", fontWeight: 500 }}>
                      {d.label}
                    </td>
                    <td style={{ padding: "11px 16px" }}>
                      <code style={{
                        background: "var(--bg-input)", padding: "2px 8px",
                        borderRadius: 4, fontSize: "0.82rem", color: "var(--crimson-light)",
                      }}>{d.feature}</code>
                    </td>
                    <td style={{ padding: "11px 16px" }}>
                      <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                        <div style={{
                          width: 120, height: 6, background: "var(--border)",
                          borderRadius: 3, overflow: "hidden",
                        }}>
                          <div style={{
                            height: "100%", borderRadius: 3,
                            background: "var(--crimson)",
                            width: `${(d.importance / data[0].importance) * 100}%`,
                          }} />
                        </div>
                        <span style={{ color: "var(--text-primary)", fontWeight: 600 }}>
                          {d.importance.toFixed(4)}
                        </span>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}
    </div>
  );
}
