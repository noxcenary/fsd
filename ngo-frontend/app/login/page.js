"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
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
    <div>
      <h1>Login</h1>
      <form onSubmit={submit}>
        <p>
          <input type="email" placeholder="Email" value={email} onChange={(e) => setEmail(e.target.value)} required />
        </p>
        <p>
          <input
            type="password"
            placeholder="Password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />
        </p>
        {error && <p className="error">{error}</p>}
        <button disabled={busy}>{busy ? "Logging in..." : "Login"}</button>
      </form>
    </div>
  );
}
