"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { api } from "@/lib/api";
import { useMe } from "@/lib/auth";
import Lotus from "@/components/Lotus";
import RequestsTable from "@/components/RequestsTable";

export default function Home() {
  const { me, loading } = useMe("none");
  const [requests, setRequests] = useState([]);
  const [error, setError] = useState("");

  useEffect(() => {
    api("/needs") // the backend still calls these "needs"
      .then((d) => setRequests(d.slice(0, 5)))
      .catch((e) => setError(e.message));
  }, []);

  const isAdmin = me && me.role === "admin";
  const approved = me && me.status === "approved";

  return (
    <div>
      <div className="home-bg" aria-hidden="true" />

      <section className="hero">
        <div className="hero-brand">
          <Lotus className="hero-lotus" />
          <div className="hero-title">NGO ReSource</div>
        </div>

        <div className="hero-text">
          <h1>Share what you have. Find what you need.</h1>
          <p className="lead">
            NGO ReSource connects verified NGOs. Offer surplus food, medicine, clothing and supplies, or post a request
            for what your team is short of and see who nearby can help.
          </p>
          <div className="hero-actions">
            {!loading && (!me || (approved && !isAdmin)) && (
              <>
                <Link href="/resources/new" className="btn">
                  Offer a resource
                </Link>
                <Link href="/requests/new" className="btn secondary">
                  Post a request
                </Link>
              </>
            )}
            {me && !approved && !isAdmin && (
              <Link href="/verification" className="btn">
                Finish verification
              </Link>
            )}
            {isAdmin && (
              <Link href="/admin" className="btn">
                Review pending NGOs
              </Link>
            )}
          </div>
        </div>
      </section>

      <section>
        <h2>How it works</h2>
        <div className="steps">
          <div className="step">
            <h3>Register and verify</h3>
            <p>Sign up with your registration number and upload your documents. An admin checks them before you can start.</p>
          </div>
          <div className="step">
            <h3>Post or offer</h3>
            <p>Post a request for what your NGO is short of, or list resources you can give away, with a pickup location and expiry date.</p>
          </div>
          <div className="step">
            <h3>Match and claim</h3>
            <p>See resources that match your requests, claim one, and mark it complete once it has been picked up.</p>
          </div>
        </div>
      </section>

      <section>
        <div className="section-head">
          <h2>Latest open requests</h2>
          <Link href="/requests">See all requests</Link>
        </div>
        {error && <p className="error">{error}</p>}
        <RequestsTable requests={requests} />
      </section>
    </div>
  );
}
