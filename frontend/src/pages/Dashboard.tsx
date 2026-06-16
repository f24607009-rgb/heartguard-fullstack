import { useEffect, useState } from "react";
import { useLocation } from "wouter";
import { useAuth, authFetch } from "../contexts/AuthContext";

interface Stats {
  total: number; highRisk: number; moderateRisk: number;
  lowRisk: number; avgProbability: number;
}

export default function Dashboard() {
  const { token, user } = useAuth();
  const [stats, setStats]   = useState<Stats | null>(null);
  const [, navigate]        = useLocation();
  const af = authFetch(token);

  useEffect(() => {
    af("/api/stats").then(r => r.json()).then(setStats).catch(() => {});
  }, [token]);

  const cards = stats ? [
    { label: "Total Assessments", value: stats.total,        color: "#4a9eff" },
    { label: "High Risk",         value: stats.highRisk,     color: "var(--crimson-light)" },
    { label: "Moderate Risk",     value: stats.moderateRisk, color: "var(--warning)" },
    { label: "Low Risk",          value: stats.lowRisk,      color: "var(--success)" },
  ] : [];

  return (
    <div>
      <h1 style={{ fontSize: "1.6rem", fontWeight: 700, marginBottom: 6 }}>
        Welcome, {user?.username}
      </h1>
      <p style={{ color: "var(--text-muted)", marginBottom: 36 }}>
        Your heart health overview at a glance.
      </p>

      {/* Stat cards */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 16, marginBottom: 40 }}>
        {cards.map(c => (
          <div key={c.label} style={{
            background: "var(--bg-card)", border: "1px solid var(--border)",
            borderRadius: 10, padding: "20px 24px",
            borderTop: `3px solid ${c.color}`,
          }}>
            <div style={{ fontSize: "2rem", fontWeight: 700, color: c.color }}>{c.value}</div>
            <div style={{ color: "var(--text-muted)", fontSize: "0.85rem", marginTop: 4 }}>{c.label}</div>
          </div>
        ))}
      </div>

      {stats && stats.total > 0 && (
        <div style={{
          background: "var(--bg-card)", border: "1px solid var(--border)",
          borderRadius: 10, padding: "20px 24px", marginBottom: 40, display: "inline-block",
        }}>
          <div style={{ color: "var(--text-muted)", fontSize: "0.85rem" }}>Average Risk Probability</div>
          <div style={{ fontSize: "2rem", fontWeight: 700, color: "var(--crimson-light)", marginTop: 4 }}>
            {(stats.avgProbability * 100).toFixed(1)}%
          </div>
        </div>
      )}

      {/* Quick actions */}
      <h2 style={{ fontSize: "1.1rem", fontWeight: 600, marginBottom: 16 }}>Quick Actions</h2>
      <div style={{ display: "flex", gap: 14 }}>
        {[
          { label: "New Assessment",     path: "/predict" },
          { label: "Prediction History", path: "/history" },
          { label: "Feature Importance", path: "/feature-importance" },
        ].map(({ label, path }) => (
          <button key={path} onClick={() => navigate(path)} style={{
            padding: "12px 24px",
            background: "var(--bg-card)", border: "1px solid var(--border)",
            borderRadius: "var(--radius)", color: "var(--text-primary)",
            fontWeight: 500, fontSize: "0.9rem", cursor: "pointer",
            transition: "border-color 0.15s",
          }}
          onMouseEnter={e => (e.currentTarget.style.borderColor = "var(--crimson)")}
          onMouseLeave={e => (e.currentTarget.style.borderColor = "var(--border)")}>
            {label}
          </button>
        ))}
      </div>
    </div>
  );
}
