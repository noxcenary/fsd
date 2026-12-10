"use client";
import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { api } from "@/lib/api";
import { useMe } from "@/lib/auth";
import NeedsTable from "@/components/NeedsTable";

export default function MyNeeds() {
  const { me, loading } = useMe("approved");
  const [needs, setNeeds] = useState([]);
  const [error, setError] = useState("");

  const load = useCallback(() => {
    api("/needs/mine").then(setNeeds).catch((e) => setError(e.message));
  }, []);

  useEffect(() => {
    if (me) load();
  }, [me, load]);

  async function close(id) {
    setError("");
    try {
      await api(`/needs/${id}/close`, { method: "POST" });
      load();
    } catch (e) {
      setError(e.message);
    }
  }

  if (loading || !me) return <p>Loading...</p>;

  return (
    <div>
      <div className="section-head">
        <h1>My needs</h1>
        <Link href="/needs/new" className="btn">Post a need</Link>
      </div>
      {error && <p className="error">{error}</p>}
      <NeedsTable
        needs={needs}
        extra={(n) =>
          n.status === "open" ? (
            <div className="row-actions">
              <span className="badge open">open</span>
              <Link href={`/needs/${n.id}/matches`}>View matches</Link>
              <button className="secondary" onClick={() => close(n.id)}>
                Close
              </button>
            </div>
          ) : (
            <span className={`badge ${n.status}`}>{n.status}</span>
          )
        }
      />
    </div>
  );
}
