"use client";
import Link from "next/link";
import { useParams } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import { api, getToken } from "@/lib/api";
import { useMe } from "@/lib/auth";
import { formatContactSummary } from "@/components/ContactDetails";
import RecommendationList from "@/components/RecommendationList";

export default function Matches() {
  const { id } = useParams();
  const { me, loading } = useMe("approved");
  const [need, setNeed] = useState(null);
  const [items, setItems] = useState([]);
  const [source, setSource] = useState("rules");
  const [fetching, setFetching] = useState(true);
  const [refining, setRefining] = useState(false);
  const [aiUnavailable, setAiUnavailable] = useState(false);
  const [busyId, setBusyId] = useState(null);
  const [error, setError] = useState("");
  const [msg, setMsg] = useState("");

  const load = useCallback(async () => {
    setError("");
    setAiUnavailable(false);
    try {
      // Fast, explainable rule-based ranking first...
      const base = await api(`/needs/${id}/recommendations`);
      setNeed(base.need);
      setItems(base.resources);
      setSource("rules");
      setFetching(false);
      if (base.resources.length === 0) return;

      // ...then let the AI refine the order and add a reason for each item.
      setRefining(true);
      try {
        const res = await fetch("/api/ai-recommend", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${getToken()}`,
          },
          body: JSON.stringify({ needId: Number(id) }),
        });
        const data = res.ok ? await res.json() : null;
        if (data && Array.isArray(data.resources)) {
          setItems(data.resources);
          setSource(data.source);
          if (data.degraded) setAiUnavailable(true);
        } else {
          setAiUnavailable(true);
        }
      } catch {
        setAiUnavailable(true);
      } finally {
        setRefining(false);
      }
    } catch (e) {
      setError(e.message);
      setFetching(false);
    }
  }, [id]);

  useEffect(() => {
    if (me) load();
  }, [me, load]);

  async function claim(rid) {
    setError("");
    setMsg("");
    setBusyId(rid);
    try {
      const claimed = await api(`/resources/${rid}/claim`, { method: "POST" });
      const contact = formatContactSummary(claimed?.owner_contact);
      setMsg(
        contact
          ? `Claimed! Contact offerer: ${contact}. Your contact details were also shared with them on the dashboard.`
          : "Claimed! Find it on your dashboard."
      );
      setItems((current) => current.filter((item) => item.id !== rid));
    } catch (e) {
      setError(e.message);
    } finally {
      setBusyId(null);
    }
  }

  if (loading || !me) return <p>Loading...</p>;

  let status = "Ranked by transparent rules: item wording, category, city, quantity and expiry.";
  if (refining) status = "Asking AI to refine the order and explain each pick...";
  else if (source === "ai")
    status =
      "Ranked by transparent rules, then refined by AI. The AI adds a note and can move an item up or down a little, but the score always comes from the rules.";
  else if (aiUnavailable) status = "AI refinement is unavailable right now, so this is the rule-based ranking.";

  return (
    <div>
      <p>
        <Link href="/needs/mine" className="back-link">&larr; Back to my needs</Link>
      </p>
      <h1>Recommended resources{need ? ` for ${need.item}` : ` for need #${id}`}</h1>
      {need && (
        <p className="auth-sub">
          Need {need.quantity} · {need.category} · {need.city} · {need.urgency} urgency
        </p>
      )}
      {msg && <p className="success">{msg}</p>}
      {error && <p className="error">{error}</p>}
      {fetching && !error ? (
        <p>Finding the best matches...</p>
      ) : (
        !error && (
          <>
            <p style={{ margin: 0, color: "var(--muted)", fontSize: "0.875rem" }}>{status}</p>
            <RecommendationList items={items} onClaim={claim} busyId={busyId} />
          </>
        )
      )}
    </div>
  );
}
