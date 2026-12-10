"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { api } from "@/lib/api";
import { useMe } from "@/lib/auth";

const CATEGORIES = ["food", "health", "education", "shelter", "clothing", "household"];

export default function NewResource() {
  const router = useRouter();
  const { me, loading } = useMe("approved");
  const [f, setF] = useState({
    title: "",
    category: "food",
    quantity: 1,
    pickup_location: "",
    expiry_date: "",
  });
  const [error, setError] = useState("");
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });

  async function submit(e) {
    e.preventDefault();
    setError("");
    try {
      await api("/resources", {
        method: "POST",
        body: { ...f, quantity: Number(f.quantity), expiry_date: f.expiry_date || null },
      });
      router.push("/dashboard");
    } catch (err) {
      setError(err.message);
    }
  }

  if (loading || !me) return <p>Loading...</p>;

  return (
    <div className="auth-page">
      <h1>Offer a resource</h1>
      <p className="auth-sub">List surplus supplies so nearby NGOs can claim them.</p>

      <form onSubmit={submit}>
        <label className="field">
          <span>Title</span>
          <input placeholder="e.g. 50 kg rice" value={f.title} onChange={set("title")} required />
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
          <span>Pickup location</span>
          <input
            placeholder="City or address"
            value={f.pickup_location}
            onChange={set("pickup_location")}
            required
          />
        </label>
        <label className="field">
          <span>
            Expiry date <small>(optional)</small>
          </span>
          <input type="date" value={f.expiry_date} onChange={set("expiry_date")} />
        </label>
        {error && <p className="error">{error}</p>}
        <button>Offer resource</button>
      </form>
    </div>
  );
}
