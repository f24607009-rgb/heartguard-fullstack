import { useState } from "react";
import { useLocation } from "wouter";
import { useAuth } from "../contexts/AuthContext";
import AuthCard from "../components/AuthCard";

export default function Login() {
  const [email, setEmail]       = useState("");
  const [password, setPassword] = useState("");
  const [error, setError]       = useState("");
  const [loading, setLoading]   = useState(false);
  const { login }               = useAuth();
  const [, navigate]            = useLocation();

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(""); setLoading(true);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json();
      if (!res.ok) { setError(data.error || "Login failed."); return; }
      login(data.token, data.user);
      navigate("/dashboard");
    } catch {
      setError("Network error. Is the backend running?");
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthCard title="Sign In" subtitle="Access your HeartGuard account">
      <form onSubmit={submit}>
        <Field label="Email" type="email" value={email}
          onChange={e => setEmail(e.target.value)} placeholder="you@example.com" />
        <Field label="Password" type="password" value={password}
          onChange={e => setPassword(e.target.value)} placeholder="••••••••" />
        {error && <p style={{ color: "var(--crimson-light)", fontSize: "0.85rem", marginBottom: 12 }}>{error}</p>}
        <SubmitBtn loading={loading}>Sign In</SubmitBtn>
      </form>
      <p style={{ marginTop: 20, textAlign: "center", color: "var(--text-muted)", fontSize: "0.9rem" }}>
        No account?{" "}
        <a href="/signup" onClick={e => { e.preventDefault(); navigate("/signup"); }}>
          Create one
        </a>
      </p>
    </AuthCard>
  );
}

function Field({ label, type, value, onChange, placeholder }: any) {
  return (
    <div style={{ marginBottom: 16 }}>
      <label style={{ display: "block", fontSize: "0.8rem", color: "var(--text-muted)",
        textTransform: "uppercase", letterSpacing: 0.8, marginBottom: 6 }}>{label}</label>
      <input type={type} value={value} onChange={onChange} placeholder={placeholder}
        required style={inputStyle} />
    </div>
  );
}

function SubmitBtn({ children, loading }: any) {
  return (
    <button type="submit" disabled={loading} style={btnStyle}>
      {loading ? "Please wait..." : children}
    </button>
  );
}

const inputStyle: React.CSSProperties = {
  width: "100%", padding: "10px 14px",
  background: "var(--bg-input)", border: "1px solid var(--border)",
  borderRadius: "var(--radius)", color: "var(--text-primary)",
  fontSize: "0.95rem", outline: "none",
};

const btnStyle: React.CSSProperties = {
  width: "100%", padding: "12px",
  background: "var(--crimson)", color: "#fff",
  border: "none", borderRadius: "var(--radius)",
  fontWeight: 600, fontSize: "0.95rem",
  cursor: "pointer", marginTop: 8,
  transition: "background 0.15s",
};
