"use client";
import { useCallback, useEffect, useState } from "react";
import { api } from "@/lib/api";
import { useMe } from "@/lib/auth";
import ResourcesTable from "@/components/ResourcesTable";
import TopPicks from "@/components/TopPicks";

export default function Dashboard() {
  const { me, loading } = useMe("approved");
  const [items, setItems] = useState([]);
  const [error, setError] = useState("");

  const load = useCallback(() => {
    api("/dashboard").then(setItems).catch((e) => setError(e.message));
  }, []);

  useEffect(() => {
    if (me) load();
  }, [me, load]);

  async function complete(id) {
    setError("");
    try {
      await api(`/resources/${id}/complete`, { method: "POST" });
      load();
    } catch (e) {
      setError(e.message);
    }
  }

  if (loading || !me) return <p>Loading...</p>;

  const offered = items.filter((r) => r.owner_id === me.id);
  const claimed = items.filter((r) => r.claimed_by === me.id);

  return (
    <div>
      <h1>Dashboard</h1>
      <p className="auth-sub">Welcome, {me.name} · {me.city}</p>
      {error && <p className="error">{error}</p>}

      <TopPicks />

      <h2>Resources I offered</h2>
      <ResourcesTable resources={offered} />

      <h2>Resources I claimed</h2>
      <ResourcesTable
        resources={claimed}
        extra={(r) =>
          r.status === "claimed" ? <button onClick={() => complete(r.id)}>Mark complete</button> : "—"
        }
      />
    </div>
  );
}
