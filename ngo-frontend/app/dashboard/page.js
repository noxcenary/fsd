"use client";
import { useCallback, useEffect, useState } from "react";
import { api } from "@/lib/api";
import { useMe } from "@/lib/auth";
import ResourcesTable from "@/components/ResourcesTable";
import { ContactDetails } from "@/components/ContactDetails";
import TopPicks from "@/components/TopPicks";

export default function Dashboard() {
  const { me, loading } = useMe("approved");
  const [items, setItems] = useState([]);
  const [phone, setPhone] = useState("");
  const [savingPhone, setSavingPhone] = useState(false);
  const [phoneMsg, setPhoneMsg] = useState("");
  const [error, setError] = useState("");
  const [busyId, setBusyId] = useState(null);

  const load = useCallback(() => {
    api("/dashboard").then(setItems).catch((e) => setError(e.message));
  }, []);

  useEffect(() => {
    if (me) {
      setPhone(me.phone || "");
      load();
    }
  }, [me, load]);

  async function savePhone(e) {
    e.preventDefault();
    setError("");
    setPhoneMsg("");
    setSavingPhone(true);
    try {
      const updated = await api("/me", {
        method: "PATCH",
        body: { phone: phone.trim() || null },
      });
      setPhone(updated.phone || "");
      setPhoneMsg("Contact phone saved.");
      window.dispatchEvent(new Event("me-updated"));
    } catch (err) {
      setError(err.message);
    } finally {
      setSavingPhone(false);
    }
  }

  async function complete(id) {
    setError("");
    setBusyId(id);
    try {
      await api(`/resources/${id}/complete`, { method: "POST" });
      load();
    } catch (e) {
      setError(e.message);
    } finally {
      setBusyId(null);
    }
  }

  function renderCompletion(resource, role) {
    if (resource.status === "available") return <span className="muted">Waiting for claim</span>;
    if (resource.status === "completed") return <span className="muted">Completed by both</span>;

    const myDone = role === "owner" ? resource.owner_completed : resource.claimer_completed;
    const otherDone = role === "owner" ? resource.claimer_completed : resource.owner_completed;
    const otherLabel = role === "owner" ? "claimer" : "offerer";

    if (myDone) {
      return <span className="muted">You confirmed · waiting for {otherLabel}</span>;
    }

    return (
      <div className="complete-cell">
        <button onClick={() => complete(resource.id)} disabled={busyId === resource.id}>
          {busyId === resource.id ? "Confirming..." : "Mark complete"}
        </button>
        {otherDone && (
          <span className="muted">
            {role === "owner" ? "Claimer confirmed" : "Offerer confirmed"} — confirm to finish
          </span>
        )}
      </div>
    );
  }

  if (loading || !me) return <p>Loading...</p>;

  const offered = items.filter((r) => r.owner_id === me.id);
  const claimed = items.filter((r) => r.claimed_by === me.id);

  return (
    <div>
      <h1>Dashboard</h1>
      <p className="auth-sub">Welcome, {me.name} · {me.city}</p>
      {error && <p className="error">{error}</p>}

      <div className="callout">
        <h2>Your contact details</h2>
        <p>
          Shared automatically with the other NGO when a resource is claimed ({me.email}).
          {!phone.trim() && " Add a phone number so pickup coordination is faster."}
        </p>
        <form className="contact-form" onSubmit={savePhone}>
          <input
            type="tel"
            placeholder="Contact phone (e.g. +91 98765 43210)"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            maxLength={30}
            aria-label="Contact phone"
          />
          <button className="secondary" disabled={savingPhone}>
            {savingPhone ? "Saving..." : "Save phone"}
          </button>
          {phoneMsg && <span className="success">{phoneMsg}</span>}
        </form>
      </div>

      <TopPicks />

      <h2>Resources I offered</h2>
      <ResourcesTable
        resources={offered}
        contactHeader="Claimer contact"
        renderContact={(r) => (
          <ContactDetails contact={r.claimer_contact} emptyLabel="Not claimed yet" />
        )}
        extra={(r) => renderCompletion(r, "owner")}
      />

      <h2>Resources I claimed</h2>
      <ResourcesTable
        resources={claimed}
        contactHeader="Offerer contact"
        renderContact={(r) => <ContactDetails contact={r.owner_contact} />}
        extra={(r) => renderCompletion(r, "claimer")}
      />
    </div>
  );
}
