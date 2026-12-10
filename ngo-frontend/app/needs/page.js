"use client";
import { useEffect, useState } from "react";
import { api } from "@/lib/api";
import NeedsTable from "@/components/NeedsTable";

const CATEGORIES = ["", "food", "health", "education", "shelter", "clothing", "household"];

export default function NeedsPage() {
  const [category, setCategory] = useState("");
  const [needs, setNeeds] = useState([]);
  const [error, setError] = useState("");

  useEffect(() => {
    setError("");
    api(`/needs?category=${encodeURIComponent(category)}`)
      .then(setNeeds)
      .catch((e) => setError(e.message));
  }, [category]);

  return (
    <div>
      <h1>Open needs</h1>
      <p className="auth-sub">Requests posted by verified NGOs. Filter by category to find what you can supply.</p>
      <div className="filter-bar">
        <label>
          Category
          <select value={category} onChange={(e) => setCategory(e.target.value)}>
            {CATEGORIES.map((c) => (
              <option key={c} value={c}>
                {c || "All categories"}
              </option>
            ))}
          </select>
        </label>
      </div>
      {error && <p className="error">{error}</p>}
      <NeedsTable needs={needs} />
    </div>
  );
}
