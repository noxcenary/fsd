"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { api } from "@/lib/api";

export default function Register() {
  const router = useRouter();
  const [f, setF] = useState({
    name: "",
    email: "",
    password: "",
    registration_no: "",
    darpan_id: "",
    phone: "",
    city: "",
  });
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });

  async function submit(e) {
    e.preventDefault();
    setError("");
    setBusy(true);
    try {
      await api("/auth/register", {
        method: "POST",
        body: {
          ...f,
          darpan_id: f.darpan_id.trim() || null,
          phone: f.phone.trim() || null,
        },
      });
      alert("Registered! Please log in and upload your documents.");
      router.push("/login");
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="auth-page">
      <h1>Register your NGO</h1>
      <p className="auth-sub">Create an account, then upload your documents for verification.</p>

      <form onSubmit={submit}>
        <label className="field">
          <span>NGO name</span>
          <input placeholder="e.g. Asha Foundation" value={f.name} onChange={set("name")} required />
        </label>
        <label className="field">
          <span>Email</span>
          <input
            type="email"
            placeholder="name@organisation.org"
            value={f.email}
            onChange={set("email")}
            autoComplete="email"
            required
          />
        </label>
        <label className="field">
          <span>Password</span>
          <input
            type="password"
            placeholder="8–64 characters"
            value={f.password}
            onChange={set("password")}
            autoComplete="new-password"
            minLength={8}
            maxLength={64}
            required
          />
        </label>
        <label className="field">
          <span>Registration number</span>
          <input placeholder="Official NGO registration number" value={f.registration_no} onChange={set("registration_no")} required />
        </label>
        <label className="field">
          <span>
            Darpan ID <small>(required for approval)</small>
          </span>
          <input placeholder="e.g. DL/2024/0123456" value={f.darpan_id} onChange={set("darpan_id")} />
        </label>
        <label className="field">
          <span>Contact phone</span>
          <input
            type="tel"
            placeholder="e.g. +91 98765 43210"
            value={f.phone}
            onChange={set("phone")}
            maxLength={30}
            required
          />
        </label>
        <label className="field">
          <span>City</span>
          <input placeholder="e.g. Delhi" value={f.city} onChange={set("city")} required />
        </label>
        {error && <p className="error">{error}</p>}
        <button disabled={busy}>{busy ? "Creating account..." : "Create account"}</button>
      </form>

      <p className="auth-alt">
        Already registered? <Link href="/login">Sign in</Link>
      </p>
    </div>
  );
}
