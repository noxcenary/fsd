"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { api } from "@/lib/api";
import { useMe } from "@/lib/auth";

const CATEGORIES = ["food", "health", "education", "shelter", "clothing", "household"];

export default function NewRequest() {
  const router = useRouter();
  const { me, loading } = useMe("approved");
  const [f, setF] = useState({ item: "", category: "food", quantity: 1, urgency: "medium" });
  const [error, setError] = useState("");
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });

  async function submit(e) {
    e.preventDefault();
    setError("");
    try {
      await api("/needs", { method: "POST", body: { ...f, quantity: Number(f.quantity) } }); // backend name
      router.push("/requests/mine");
    } catch (err) {
      setError(err.message);
    }
  }

  if (loading || !me) return <p>Loading...</p>;

  return (
    <div className="auth-page">
      <h1>Post a request</h1>
      <p className="auth-sub">Tell verified NGOs what your team is short of.</p>

      <form onSubmit={submit}>
        <label className="field">
          <span>Item</span>
          <input placeholder="e.g. Rice, blankets, insulin" value={f.item} onChange={set("item")} minLength={2} required />
        </label>
        <label className="field">
          <span>Category</span>
          <select value={f.category} onChange={set("category")}>
            {CATEGORIES.map((c) => (
              <option key={c}>{c}</option>
            ))}
          </select>
        </label>
        <label className="field">
          <span>Quantity</span>
          <input type="number" min="1" value={f.quantity} onChange={set("quantity")} required />
        </label>
        <label className="field">
          <span>Urgency</span>
          <select value={f.urgency} onChange={set("urgency")}>
            <option>low</option>
            <option>medium</option>
            <option>high</option>
          </select>
        </label>
        {error && <p className="error">{error}</p>}
        <button>Post request</button>
      </form>
    </div>
  );
}
