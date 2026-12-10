"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { api } from "@/lib/api";
import styles from "./Recommendations.module.css";

// Dashboard widget: the best matching resources for the caller's open requests.
// It stays hidden when there is nothing to show or the call fails, so it can
// never break the dashboard.
export default function TopPicks() {
  const [groups, setGroups] = useState([]);

  useEffect(() => {
    let active = true;
    api("/recommendations")
      .then((data) => {
        if (active) setGroups(data?.groups || []);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  if (groups.length === 0) return null;

  return (
    <div>
      <h2>Recommended for your open requests</h2>
      <div className={styles.picks}>
        {groups.map(({ need, resources }) => (
          <div key={need.id} className={styles.pickGroup}>
            <div className={styles.pickHead}>
              <div>
                <strong>{need.item}</strong>
                <span className={styles.pickSub}>
                  Need {need.quantity} · {need.urgency} urgency
                </span>
              </div>
              <Link href={`/needs/${need.id}/matches`}>See all</Link>
            </div>
            <ul className={styles.pickList}>
              {resources.map((resource) => (
                <li key={resource.id}>
                  <div>
                    {resource.title}
                    <br />
                    <span>
                      {resource.quantity} · {resource.pickup_location}
                    </span>
                  </div>
                  <span className={styles.pickScore}>{resource.score}%</span>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </div>
  );
}
