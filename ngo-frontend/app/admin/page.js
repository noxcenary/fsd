"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { api } from "@/lib/api";
import { useMe } from "@/lib/auth";

export default function Admin() {
  const { me, loading } = useMe("admin");
  const [list, setList] = useState([]);
  const [error, setError] = useState("");

  useEffect(() => {
    if (me) api("/admin/pending").then(setList).catch((e) => setError(e.message));
  }, [me]);

  if (loading || !me) return <p>Loading...</p>;

  return (
    <div>
      <h1>NGOs pending verification</h1>
      {error && <p className="error">{error}</p>}
      {!list.length ? (
        <div className="empty">No NGOs are waiting for approval.</div>
      ) : (
        <div className="admin-scroll">
          <div className="admin-grid">
            {list.map((n) => (
              <div className="ngo-card" key={n.id}>
                <h3>{n.name}</h3>
                <dl>
                  <dt>Email</dt>
                  <dd>{n.email}</dd>
                  <dt>Phone</dt>
                  <dd>{n.phone || <span className="muted">Not provided</span>}</dd>
                  <dt>Reg. no.</dt>
                  <dd>{n.registration_no}</dd>
                  <dt>Darpan ID</dt>
                  <dd>{n.darpan_id || <span className="missing">Missing</span>}</dd>
                  <dt>City</dt>
                  <dd>{n.city}</dd>
                </dl>
                <Link href={`/admin/ngos/${n.id}`} className="btn">
                  Review
                </Link>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
