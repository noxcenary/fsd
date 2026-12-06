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
        <ul>
          <li>Name: {ngo.name}</li>
          <li>Email: {ngo.email}</li>
          <li>Registration no: {ngo.registration_no}</li>
          <li>Darpan ID: {ngo.darpan_id || "MISSING"}</li>
          <li>City: {ngo.city}</li>
        </ul>
      )}

      <h2>Documents</h2>
      <p>Required: registration, pan, authorisation (and a Darpan ID).</p>
      {!docs.length ? (
        <div className="empty">No documents uploaded.</div>
      ) : (
        <ul>
          {docs.map((d) => (
            <li key={d.doc_type}>
              {d.doc_type} - {d.filename} ({new Date(d.uploaded_at).toLocaleString()}){" "}
              <button className="secondary" onClick={() => view(d.doc_type)}>View PDF</button>
            </li>
          ))}
        </ul>
      )}

      {error && <p className="error">{error}</p>}
      <button onClick={() => decide(true)}>Approve</button> <button className="danger" onClick={() => decide(false)}>Reject</button>
    </div>
  );
}
