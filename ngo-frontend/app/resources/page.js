"use client";
import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { api } from "@/lib/api";
import { useMe } from "@/lib/auth";
import ResourcesTable from "@/components/ResourcesTable";

export default function Resources() {
  const { me, loading } = useMe("approved");
  const [items, setItems] = useState([]);
  const [error, setError] = useState("");
  const [msg, setMsg] = useState("");

  const load = useCallback(() => {
    api("/resources").then(setItems).catch((e) => setError(e.message));
  }, []);

  useEffect(() => {
    if (me) load();
  }, [me, load]);

  async function claim(id) {
    setError("");
    setMsg("");
    try {
      await api(`/resources/${id}/claim`, { method: "POST" });
      setMsg("Claimed! Find it on your dashboard.");
      load();
    } catch (e) {
      setError(e.message);
    }
  }

  if (loading || !me) return <p>Loading...</p>;

  return (
    <div>
      <h1>Available Resources</h1>
      <p>
        <Link href="/resources/new">+ Offer a resource</Link>
      </p>
      {msg && <p className="success">{msg}</p>}
      {error && <p className="error">{error}</p>}
      <ResourcesTable
        resources={items}
        extra={(r) => (r.owner_id === me.id ? "Yours" : <button onClick={() => claim(r.id)}>Claim</button>)}
      />
    </div>
  );
}
