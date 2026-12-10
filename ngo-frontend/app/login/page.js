"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { api, setToken } from "@/lib/api";

export default function Login() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(e) {
    e.preventDefault();
    setError("");
    setBusy(true);
    try {
      // FastAPI's OAuth2PasswordRequestForm expects form-encoded username/password
      const form = new URLSearchParams({ username: email, password });
      const { access_token } = await api("/auth/login", { method: "POST", form });
      setToken(access_token);

      const me = await api("/me");
      if (me.role === "admin") router.push("/admin");
      else if (me.status === "approved") router.push("/dashboard");
      else router.push("/verification");
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="auth-page">
      <h1>Welcome back</h1>
      <p className="auth-sub">Sign in to continue to NGO ReSource.</p>

      <form onSubmit={submit}>
        <label className="field">
          <span>Email</span>
          <input
            type="email"
            placeholder="name@organisation.org"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            autoComplete="email"
            required
          />
        </label>
        <label className="field">
          <span>Password</span>
          <input
            type="password"
            placeholder="Enter your password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            autoComplete="current-password"
            required
          />
        </label>
        {error && <p className="error">{error}</p>}
        <button disabled={busy}>{busy ? "Signing in..." : "Sign in"}</button>
      </form>

      <p className="auth-alt">
        New to NGO ReSource? <Link href="/register">Create an account</Link>
      </p>
    </div>
  );
}
