"use client";
import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { api } from "@/lib/api";
import { useMe } from "@/lib/auth";
import RequestsTable from "@/components/RequestsTable";

export default function MyRequests() {
  const { me, loading } = useMe("approved");
  const [requests, setRequests] = useState([]);
  const [error, setError] = useState("");

  const load = useCallback(() => {
    api("/needs/mine").then(setRequests).catch((e) => setError(e.message)); // backend name
  }, []);

  useEffect(() => {
    if (me) load();
  }, [me, load]);

  async function close(id) {
    setError("");
    try {
      await api(`/needs/${id}/close`, { method: "POST" }); // backend name
      load();
    } catch (e) {
      setError(e.message);
    }
  }

  if (loading || !me) return <p>Loading...</p>;

  return (
    <div>
      <div className="section-head">
        <h1>My requests</h1>
        <Link href="/requests/new" className="btn">Post a request</Link>
      </div>
      {error && <p className="error">{error}</p>}
      <RequestsTable
        requests={requests}
        extra={(n) =>
          n.status === "open" ? (
            <div className="row-actions">
              <span className="badge open">open</span>
              <Link href={`/requests/${n.id}/matches`}>View matches</Link>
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
