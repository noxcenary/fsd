"use client";
import { useEffect, useState } from "react";
import { api } from "@/lib/api";
import RequestsTable from "@/components/RequestsTable";

const CATEGORIES = ["", "food", "health", "education", "shelter", "clothing", "household"];

export default function RequestsPage() {
  const [category, setCategory] = useState("");
  const [requests, setRequests] = useState([]);
  const [error, setError] = useState("");

  useEffect(() => {
    setError("");
    api(`/needs?category=${encodeURIComponent(category)}`) // the backend still calls these "needs"
      .then(setRequests)
      .catch((e) => setError(e.message));
  }, [category]);

  return (
    <div>
      <h1>Open requests</h1>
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
      <RequestsTable requests={requests} />
    </div>
  );
}
