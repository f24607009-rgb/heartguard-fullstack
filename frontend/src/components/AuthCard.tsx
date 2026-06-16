import React from "react";

export default function AuthCard({
  title, subtitle, children,
}: {
  title: string;
  subtitle: string;
  children: React.ReactNode;
}) {
  return (
    <div style={{
      minHeight: "100vh",
      display: "flex", alignItems: "center", justifyContent: "center",
      background: "var(--bg-primary)",
      padding: 24,
    }}>
      <div style={{ width: "100%", maxWidth: 420 }}>
        {/* Brand */}
        <div style={{ textAlign: "center", marginBottom: 36 }}>
          <div style={{
            display: "inline-block",
            width: 56, height: 56,
            background: "var(--crimson)",
            borderRadius: "50%",
            marginBottom: 16,
            lineHeight: "56px", textAlign: "center",
            fontSize: "1.6rem",
          }}>
            <span style={{ color: "#fff", fontWeight: 700 }}>H</span>
          </div>
          <div style={{ fontSize: "1.5rem", fontWeight: 700, color: "var(--crimson-light)" }}>
            HeartGuard
          </div>
          <div style={{ fontSize: "0.8rem", color: "var(--text-muted)", marginTop: 4 }}>
            AI-Based Heart Disease Risk Assessment
          </div>
        </div>

        {/* Card */}
        <div style={{
          background: "var(--bg-card)",
          border: "1px solid var(--border)",
          borderRadius: 12,
          padding: "32px 36px",
        }}>
          <h2 style={{ fontSize: "1.25rem", fontWeight: 700, marginBottom: 4 }}>{title}</h2>
          <p style={{ color: "var(--text-muted)", fontSize: "0.9rem", marginBottom: 24 }}>{subtitle}</p>
          {children}
        </div>
      </div>
    </div>
  );
}
