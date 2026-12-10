"use client";
import Link from "next/link";
import { useParams } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import { api } from "@/lib/api";
import { useMe } from "@/lib/auth";
import ResourcesTable from "@/components/ResourcesTable";

export default function Matches() {
  const { id } = useParams();
  const { me, loading } = useMe("approved");
  const [items, setItems] = useState([]);
  const [error, setError] = useState("");
  const [msg, setMsg] = useState("");

  const load = useCallback(() => {
    api(`/needs/${id}/matches`).then(setItems).catch((e) => setError(e.message));
  }, [id]);

  useEffect(() => {
    if (me) load();
  }, [me, load]);

  async function claim(rid) {
    setError("");
    setMsg("");
    try {
      await api(`/resources/${rid}/claim`, { method: "POST" });
      setMsg("Claimed! Find it on your dashboard.");
      load();
    } catch (e) {
      setError(e.message);
    }
  }

  if (loading || !me) return <p>Loading...</p>;

  return (
    <div>
      <p>
        <Link href="/requests/mine" className="back-link">&larr; Back to my requests</Link>
      </p>
      <h1>Matching resources for request #{id}</h1>
      <p>Same category, available and not expired. Resources in your city are listed first.</p>
      {msg && <p className="success">{msg}</p>}
      {error && <p className="error">{error}</p>}
      <ResourcesTable resources={items} extra={(r) => <button onClick={() => claim(r.id)}>Claim</button>} />
    </div>
  );
}
