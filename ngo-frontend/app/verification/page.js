"use client";
import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { api } from "@/lib/api";
import { useMe } from "@/lib/auth";

const DOCS = [
  { type: "registration", label: "Registration certificate", required: true },
  { type: "pan", label: "PAN card", required: true },
  { type: "authorisation", label: "Authorisation letter", required: true },
  { type: "tax_12a_80g", label: "12A / 80G certificate", required: false },
  { type: "fcra", label: "FCRA certificate", required: false },
  { type: "address", label: "Address proof", required: false },
  { type: "annual_report", label: "Annual report", required: false },
];

export default function Verification() {
  const router = useRouter();
  const { me, loading } = useMe("user");
  const [uploaded, setUploaded] = useState([]);
  const [msg, setMsg] = useState("");
  const [error, setError] = useState("");

  const refresh = useCallback(() => {
    api("/documents/mine").then(setUploaded).catch((e) => setError(e.message));
  }, []);

  useEffect(() => {
    if (!me) return;
    if (me.role === "admin") return router.replace("/admin");
    if (me.status === "approved") return router.replace("/dashboard");
    refresh();
  }, [me, router, refresh]);

  async function upload(type, file) {
    if (!file) return;
    setMsg("");
    setError("");
    if (file.size > 2 * 1024 * 1024) return setError("File must be 2 MB or smaller");
    try {
      const form = new FormData();
      form.append("file", file);
      const r = await api(`/documents/${type}`, { method: "POST", form });
      setMsg(r.message);
      refresh();
    } catch (e) {
      setError(e.message);
    }
  }

  if (loading || !me) return <p>Loading...</p>;

  const have = Object.fromEntries(uploaded.map((d) => [d.doc_type, d]));

  return (
    <div>
      <h1>Verification</h1>
      <p>
        Status: <span className={`badge ${me.status}`}>{me.status}</span>
      </p>
      {me.status === "pending" && <p>Your account is waiting for admin approval. Upload your documents below.</p>}
      {me.status === "rejected" && (
        <p className="error">Your application was rejected. Re-upload the documents and contact the admin.</p>
      )}

      {msg && <p className="success">{msg}</p>}
      {error && <p className="error">{error}</p>}

      <p>PDF files only, max 2 MB each.</p>
      <div className="table-wrap">
        <table>
        <thead>
          <tr>
            <th>Document</th>
            <th>Required</th>
            <th>Uploaded</th>
            <th>Upload / replace</th>
          </tr>
        </thead>
        <tbody>
          {DOCS.map((d) => (
            <tr key={d.type}>
              <td>{d.label}</td>
              <td>{d.required ? "Yes" : "No"}</td>
              <td>{have[d.type] ? `${have[d.type].filename} (${new Date(have[d.type].uploaded_at).toLocaleString()})` : "Not uploaded"}</td>
              <td>
                <input type="file" accept="application/pdf" onChange={(e) => upload(d.type, e.target.files[0])} />
              </td>
            </tr>
          ))}
        </tbody>
      </table>
        </div>
    </div>
  );
}
