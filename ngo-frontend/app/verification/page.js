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
const REQUIRED = DOCS.filter((d) => d.required);

export default function Verification() {
  const router = useRouter();
  const { me, loading } = useMe("user");
  const [uploaded, setUploaded] = useState([]);
  const [status, setStatus] = useState(null);
  const [details, setDetails] = useState({ name: "", darpan_id: "", phone: "", city: "" });
  const [msg, setMsg] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [saving, setSaving] = useState(false);

  const currentStatus = status || me?.status;

  const refresh = useCallback(() => {
    api("/documents/mine").then(setUploaded).catch((e) => setError(e.message));
  }, []);

  useEffect(() => {
    if (!me) return;
    if (me.role === "admin") return router.replace("/admin");
    if (me.status === "approved") return router.replace("/dashboard");
    setDetails({
      name: me.name || "",
      darpan_id: me.darpan_id || "",
      phone: me.phone || "",
      city: me.city || "",
    });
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

  async function saveDetails(e) {
    e.preventDefault();
    setMsg("");
    setError("");
    setSaving(true);
    try {
      const updated = await api("/me", {
        method: "PATCH",
        body: {
          name: details.name.trim(),
          darpan_id: details.darpan_id.trim() || null,
          phone: details.phone.trim() || null,
          city: details.city.trim(),
        },
      });
      setDetails({
        name: updated.name || "",
        darpan_id: updated.darpan_id || "",
        phone: updated.phone || "",
        city: updated.city || "",
      });
      setMsg("Details saved.");
      window.dispatchEvent(new Event("me-updated"));
    } catch (e) {
      setError(e.message);
    } finally {
      setSaving(false);
    }
  }

  async function reapply() {
    setMsg("");
    setError("");
    setBusy(true);
    try {
      const r = await api("/verification/reapply", { method: "POST" });
      setStatus("pending");
      setMsg(r.message);
      window.dispatchEvent(new Event("me-updated"));
    } catch (e) {
      setError(e.message);
    } finally {
      setBusy(false);
    }
  }

  if (loading || !me) return <p>Loading...</p>;

  const have = Object.fromEntries(uploaded.map((d) => [d.doc_type, d]));
  const missingDocs = REQUIRED.filter((d) => !have[d.type]);
  const darpanMissing = !details.darpan_id.trim();
  const canReapply = !missingDocs.length && !darpanMissing;

  const missingHint = darpanMissing
    ? "Add your Darpan ID below before reapplying."
    : `Upload ${missingDocs.map((d) => d.label.toLowerCase()).join(", ")} before reapplying.`;

  return (
    <div>
      <h1>Verification</h1>
      <p>
        Status: <span className={`badge ${currentStatus}`}>{currentStatus}</span>
      </p>

      {currentStatus === "rejected" && (
        <div className="callout callout-error">
          <h2>Your application was rejected</h2>
          <p>
            Correct your details and documents below, then resubmit. You do not need to contact an admin — your
            application goes straight back into the review queue.
          </p>
          <div className="actions-row">
            <button onClick={reapply} disabled={busy || !canReapply}>
              {busy ? "Resubmitting..." : "Reapply for verification"}
            </button>
            {!canReapply && <span className="hint">{missingHint}</span>}
          </div>
        </div>
      )}

      {currentStatus === "pending" && (
        <p>Your account is waiting for admin approval. You can still update your details or documents below.</p>
      )}

      {msg && <p className="success">{msg}</p>}
      {error && <p className="error">{error}</p>}

      <h2>NGO details</h2>
      <form className="details-form" onSubmit={saveDetails}>
        <label className="field">
          <span>NGO name</span>
          <input
            value={details.name}
            onChange={(e) => setDetails({ ...details, name: e.target.value })}
            minLength={2}
            maxLength={120}
            required
          />
        </label>
        <div className="field-row">
          <label className="field">
            <span>Contact phone</span>
            <input
              type="tel"
              placeholder="e.g. +91 98765 43210"
              value={details.phone}
              onChange={(e) => setDetails({ ...details, phone: e.target.value })}
              maxLength={30}
            />
          </label>
          <label className="field">
            <span>City</span>
            <input
              placeholder="e.g. Delhi"
              value={details.city}
              onChange={(e) => setDetails({ ...details, city: e.target.value })}
              minLength={2}
              maxLength={80}
              required
            />
          </label>
        </div>
        <label className="field">
          <span>
            Darpan ID <small>(required for approval)</small>
          </span>
          <input
            placeholder="e.g. DL/2024/0123456"
            value={details.darpan_id}
            onChange={(e) => setDetails({ ...details, darpan_id: e.target.value })}
          />
        </label>
        <button className="secondary" disabled={saving}>
          {saving ? "Saving..." : "Save details"}
        </button>
      </form>

      <h2>Documents</h2>
      <p className="auth-sub">PDF files only, max 2 MB each. Replacing a file counts as an updated document.</p>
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
                <td>
                  {have[d.type]
                    ? `${have[d.type].filename} (${new Date(have[d.type].uploaded_at).toLocaleString()})`
                    : "Not uploaded"}
                </td>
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
