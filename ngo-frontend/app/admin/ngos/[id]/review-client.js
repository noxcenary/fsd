"use client";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { api, openPdf } from "@/lib/api";
import { useMe } from "@/lib/auth";

export default function ReviewNgo() {
  const { id } = useParams();
  const router = useRouter();
  const { me, loading } = useMe("admin");
  const [docs, setDocs] = useState([]);
  const [ngo, setNgo] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!me) return;
    api(`/admin/ngos/${id}/documents`).then(setDocs).catch((e) => setError(e.message));
    // there is no "get one NGO" endpoint, so take its details from the pending list
    api("/admin/pending")
      .then((l) => setNgo(l.find((n) => String(n.id) === String(id)) || null))
      .catch(() => {});
  }, [me, id]);

  async function view(type) {
    setError("");
    try {
      await openPdf(`/admin/ngos/${id}/documents/${type}`);
    } catch (e) {
      setError(e.message);
    }
  }

  async function decide(approve) {
    setError("");
    try {
      await api(`/admin/ngos/${id}?approve=${approve}`, { method: "PATCH" });
      router.push("/admin");
    } catch (e) {
      setError(e.message);
    }
  }

  if (loading || !me) return <p>Loading...</p>;

  return (
    <div>
      <p>
        <Link href="/admin" className="back-link">&larr; Back to pending list</Link>
      </p>
      <h1>Review NGO #{id}</h1>

      {ngo && (
        <div className="ngo-card" style={{ maxWidth: 560 }}>
          <h3>{ngo.name}</h3>
          <dl>
            <dt>Email</dt>
            <dd>{ngo.email}</dd>
            <dt>Phone</dt>
            <dd>{ngo.phone || <span className="muted">Not provided</span>}</dd>
            <dt>Registration no.</dt>
            <dd>{ngo.registration_no}</dd>
            <dt>Darpan ID</dt>
            <dd>{ngo.darpan_id || <span className="missing">Missing</span>}</dd>
            <dt>City</dt>
            <dd>{ngo.city}</dd>
          </dl>
        </div>
      )}

      <h2>Documents</h2>
      <p className="auth-sub">Required: registration, PAN and authorisation (plus a Darpan ID).</p>
      {!docs.length ? (
        <div className="empty">No documents uploaded.</div>
      ) : (
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Document</th>
                <th>File</th>
                <th>Uploaded</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {docs.map((d) => (
                <tr key={d.doc_type}>
                  <td>{d.doc_type}</td>
                  <td>{d.filename}</td>
                  <td>{new Date(d.uploaded_at).toLocaleString()}</td>
                  <td>
                    <button className="secondary" onClick={() => view(d.doc_type)}>View PDF</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {error && <p className="error">{error}</p>}
      <div className="actions-row">
        <button onClick={() => decide(true)}>Approve</button>
        <button className="danger" onClick={() => decide(false)}>Reject</button>
      </div>
    </div>
  );
}
