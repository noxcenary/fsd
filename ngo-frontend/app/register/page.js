"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { api } from "@/lib/api";

export default function Register() {
  const router = useRouter();
  const [f, setF] = useState({
    name: "",
    email: "",
    password: "",
    registration_no: "",
    darpan_id: "",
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
        body: { ...f, darpan_id: f.darpan_id.trim() || null },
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
    <div>
      <h1>Register your NGO</h1>
      <form onSubmit={submit}>
        <p>
          <input placeholder="NGO name" value={f.name} onChange={set("name")} required />
        </p>
        <p>
          <input type="email" placeholder="Email" value={f.email} onChange={set("email")} required />
        </p>
        <p>
          <input
            type="password"
            placeholder="Password (8-64 chars)"
            value={f.password}
            onChange={set("password")}
            minLength={8}
            maxLength={64}
            required
          />
        </p>
        <p>
          <input
            placeholder="Registration number"
            value={f.registration_no}
            onChange={set("registration_no")}
            required
          />
        </p>
        <p>
          <input placeholder="Darpan ID" value={f.darpan_id} onChange={set("darpan_id")} />
          <small> (required for approval)</small>
        </p>
        <p>
          <input placeholder="City" value={f.city} onChange={set("city")} required />
        </p>
        {error && <p className="error">{error}</p>}
        <button disabled={busy}>{busy ? "Registering..." : "Register"}</button>
      </form>
    </div>
  );
}
