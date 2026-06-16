import { useState } from "react";
import { useLocation } from "wouter";
import { useAuth } from "../contexts/AuthContext";
import AuthCard from "../components/AuthCard";

export default function Signup() {
  const [form, setForm]       = useState({ username: "", email: "", password: "", confirm: "" });
  const [error, setError]     = useState("");
  const [loading, setLoading] = useState(false);
  const { login }             = useAuth();
  const [, navigate]          = useLocation();

  const set = (k: string) => (e: React.ChangeEvent<HTMLInputElement>) =>
    setForm(f => ({ ...f, [k]: e.target.value }));

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    if (form.password !== form.confirm) { setError("Passwords do not match."); return; }
    if (form.password.length < 6)       { setError("Password must be at least 6 characters."); return; }
    setLoading(true);
    try {
      const res = await fetch("/api/auth/signup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username: form.username, email: form.email, password: form.password }),
      });
      const data = await res.json();
      if (!res.ok) { setError(data.error || "Signup failed."); return; }
      login(data.token, data.user);
      navigate("/dashboard");
    } catch {
      setError("Network error. Is the backend running?");
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthCard title="Create Account" subtitle="Start monitoring your heart health">
      <form onSubmit={submit}>
        {[
          { label: "Username",         key: "username",  type: "text",     ph: "johndoe" },
          { label: "Email",            key: "email",     type: "email",    ph: "you@example.com" },
          { label: "Password",         key: "password",  type: "password", ph: "Min. 6 characters" },
          { label: "Confirm Password", key: "confirm",   type: "password", ph: "Repeat password" },
        ].map(({ label, key, type, ph }) => (
          <div key={key} style={{ marginBottom: 16 }}>
            <label style={labelStyle}>{label}</label>
            <input type={type} value={(form as any)[key]} onChange={set(key)}
              placeholder={ph} required style={inputStyle} />
          </div>
        ))}
        {error && <p style={{ color: "var(--crimson-light)", fontSize: "0.85rem", marginBottom: 12 }}>{error}</p>}
        <button type="submit" disabled={loading} style={btnStyle}>
          {loading ? "Creating account..." : "Create Account"}
        </button>
      </form>
      <p style={{ marginTop: 20, textAlign: "center", color: "var(--text-muted)", fontSize: "0.9rem" }}>
        Have an account?{" "}
        <a href="/login" onClick={e => { e.preventDefault(); navigate("/login"); }}>Sign in</a>
      </p>
    </AuthCard>
  );
}

const labelStyle: React.CSSProperties = {
  display: "block", fontSize: "0.8rem", color: "var(--text-muted)",
  textTransform: "uppercase", letterSpacing: 0.8, marginBottom: 6,
};
const inputStyle: React.CSSProperties = {
  width: "100%", padding: "10px 14px",
  background: "var(--bg-input)", border: "1px solid var(--border)",
  borderRadius: "var(--radius)", color: "var(--text-primary)", fontSize: "0.95rem",
};
const btnStyle: React.CSSProperties = {
  width: "100%", padding: "12px",
  background: "var(--crimson)", color: "#fff",
  border: "none", borderRadius: "var(--radius)",
  fontWeight: 600, fontSize: "0.95rem", cursor: "pointer", marginTop: 8,
};
