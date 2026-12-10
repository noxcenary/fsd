import styles from "./Recommendations.module.css";

const BAND_LABEL = {
  strong: "Strong match",
  good: "Good match",
  possible: "Possible match",
};

function formatExpiry(value) {
  if (!value) return "No expiry date";
  const date = new Date(`${String(value).slice(0, 10)}T00:00:00`);
  if (Number.isNaN(date.getTime())) return String(value);
  return `Expires ${date.toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}`;
}

// Ranked, explained resource cards. `items` come from /needs/{id}/recommendations
// and may carry `ai_reason` / `ai_rank` when the AI layer refined them.
export default function RecommendationList({ items, onClaim, busyId }) {
  if (!items.length) {
    return (
      <p className="empty">
        No available resources match this request yet. New offers will show up here as soon as they
        are published.
      </p>
    );
  }

  return (
    <ol className={styles.list}>
      {items.map((item) => (
        <li key={item.id} className={`${styles.card} ${styles[item.band] || ""}`}>
          <div className={styles.head}>
            <div>
              <h3 className={styles.title}>{item.title}</h3>
              <p className={styles.meta}>
                <span className="badge">{item.category}</span>
                <span>{item.quantity} available</span>
                <span>{item.pickup_location}</span>
                <span>{formatExpiry(item.expiry_date)}</span>
              </p>
            </div>
            <div className={styles.score}>
              <strong>{item.score}%</strong>
              <span>{BAND_LABEL[item.band] || "Match"}</span>
            </div>
          </div>

          {item.ai_reason && (
            <p className={styles.ai}>
              <span className={styles.aiTag}>{item.ai_rank === 1 ? "AI top pick" : "AI note"}</span>
              <span>{item.ai_reason}</span>
            </p>
          )}

          {item.reasons?.length > 0 && (
            <ul className={styles.reasons}>
              {item.reasons.map((reason) => (
                <li key={reason}>{reason}</li>
              ))}
            </ul>
          )}

          {onClaim && (
            <div className={styles.actions}>
              <button onClick={() => onClaim(item.id)} disabled={busyId === item.id}>
                {busyId === item.id ? "Claiming..." : "Claim this resource"}
              </button>
            </div>
          )}
        </li>
      ))}
    </ol>
  );
}
