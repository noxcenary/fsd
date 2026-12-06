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
      <h1>Open Needs</h1>
      <label>
        Category:{" "}
        <select value={category} onChange={(e) => setCategory(e.target.value)}>
          {CATEGORIES.map((c) => (
            <option key={c} value={c}>
              {c || "All"}
            </option>
          ))}
        </select>
      </label>
      {error && <p className="error">{error}</p>}
      <div style={{ height: 20 }} />
      <NeedsTable needs={needs} />
    </div>
  );
}
