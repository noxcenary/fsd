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
    <div>
      <h1>Offer a Resource</h1>
      <form onSubmit={submit}>
        <p>
          <input placeholder="Title" value={f.title} onChange={set("title")} required />
        </p>
        <p>
          <select value={f.category} onChange={set("category")}>
            {CATEGORIES.map((c) => (
              <option key={c}>{c}</option>
            ))}
          </select>
        </p>
        <p>
          Quantity: <input type="number" min="1" value={f.quantity} onChange={set("quantity")} required />
        </p>
        <p>
          <input
            placeholder="Pickup location (city)"
            value={f.pickup_location}
            onChange={set("pickup_location")}
            required
          />
        </p>
        <p>
          Expiry date (optional): <input type="date" value={f.expiry_date} onChange={set("expiry_date")} />
        </p>
        {error && <p className="error">{error}</p>}
        <button>Offer resource</button>
      </form>
    </div>
  );
}
