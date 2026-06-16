import React from "react";
import { useLocation } from "wouter";
import { useAuth } from "../contexts/AuthContext";

const NAV = [
  { label: "Dashboard",         path: "/dashboard" },
  { label: "New Assessment",    path: "/predict" },
  { label: "History",           path: "/history" },
  { label: "Feature Importance",path: "/feature-importance" },
];

export default function Layout({ children }: { children: React.ReactNode }) {
  const [location, navigate] = useLocation();
  const { user, logout } = useAuth();

  return (
    <div style={{ display: "flex", minHeight: "100vh" }}>
      {/* ── Sidebar ── */}
      <aside style={{
        width: 240, flexShrink: 0,
        background: "var(--bg-secondary)",
        borderRight: "1px solid var(--border)",
        display: "flex", flexDirection: "column",
        padding: "28px 0",
      }}>
        {/* Brand */}
        <div style={{ padding: "0 24px 28px" }}>
          <div style={{
            fontSize: "1.35rem", fontWeight: 700,
            color: "var(--crimson-light)", letterSpacing: "-0.5px",
          }}>
            HeartGuard
          </div>
          <div style={{ fontSize: "0.75rem", color: "var(--text-muted)", marginTop: 2 }}>
            AI Risk Assessment
          </div>
        </div>

        {/* User badge */}
        <div style={{
          margin: "0 16px 20px",
          background: "var(--bg-card)",
          borderRadius: "var(--radius)",
          padding: "12px 14px",
          border: "1px solid var(--border)",
        }}>
          <div style={{ fontSize: "0.7rem", color: "var(--text-muted)", textTransform: "uppercase", letterSpacing: 1 }}>
            Signed in as
          </div>
          <div style={{ fontWeight: 600, marginTop: 2, fontSize: "0.9rem" }}>
            {user?.username}
          </div>
        </div>

        {/* Nav links */}
        <nav style={{ flex: 1 }}>
          {NAV.map(({ label, path }) => {
            const active = location === path;
            return (
              <button
                key={path}
                onClick={() => navigate(path)}
                style={{
                  display: "block", width: "100%", textAlign: "left",
                  padding: "11px 24px",
                  background: active ? "rgba(192,57,43,0.15)" : "transparent",
                  borderLeft: active ? "3px solid var(--crimson)" : "3px solid transparent",
                  color: active ? "var(--crimson-light)" : "var(--text-muted)",
                  fontWeight: active ? 600 : 400,
                  fontSize: "0.9rem",
                  border: "none",
                  cursor: "pointer",
                  transition: "all 0.15s",
                }}
                onMouseEnter={e => { if (!active) (e.currentTarget as HTMLElement).style.color = "var(--text-primary)"; }}
                onMouseLeave={e => { if (!active) (e.currentTarget as HTMLElement).style.color = "var(--text-muted)"; }}
              >
                {label}
              </button>
            );
          })}
        </nav>

        {/* Sign out */}
        <div style={{ padding: "0 16px" }}>
          <button
            onClick={() => { logout(); navigate("/login"); }}
            style={{
              width: "100%", padding: "10px",
              background: "transparent",
              border: "1px solid var(--border)",
              borderRadius: "var(--radius)",
              color: "var(--text-muted)",
              fontSize: "0.85rem",
              cursor: "pointer",
              transition: "all 0.15s",
            }}
            onMouseEnter={e => {
              (e.currentTarget as HTMLElement).style.borderColor = "var(--crimson)";
              (e.currentTarget as HTMLElement).style.color = "var(--crimson-light)";
            }}
            onMouseLeave={e => {
              (e.currentTarget as HTMLElement).style.borderColor = "var(--border)";
              (e.currentTarget as HTMLElement).style.color = "var(--text-muted)";
            }}
          >
            Sign Out
          </button>
        </div>
      </aside>

      {/* ── Main content ── */}
      <main style={{
        flex: 1, overflow: "auto",
        padding: "40px 48px",
        background: "var(--bg-primary)",
      }}>
        {children}
      </main>
    </div>
  );
}
