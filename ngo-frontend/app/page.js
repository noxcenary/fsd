"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { api } from "@/lib/api";
import { useMe } from "@/lib/auth";
import RequestsTable from "@/components/RequestsTable";

function IconBox() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d="M21 8l-9-5-9 5 9 5 9-5zM3 8v8l9 5 9-5V8" />
    </svg>
  );
}
function IconHeart() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d="M20.8 5.6a5.5 5.5 0 0 0-7.8 0L12 6.6l-1-1a5.5 5.5 0 0 0-7.8 7.8l8.8 8.4 8.8-8.4a5.5 5.5 0 0 0 0-7.8z" />
    </svg>
  );
}
function IconHome() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d="M3 10.5 12 3l9 7.5V21H3z" />
      <path d="M9 21v-7h6v7" />
    </svg>
  );
}
function IconShirt() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d="M8 3 4 6l2 4 2-1v12h8V9l2 1 2-4-4-3a4 4 0 0 1-8 0z" />
    </svg>
  );
}
function IconSearch() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
      <circle cx="11" cy="11" r="7" />
      <path d="m20 20-3.2-3.2" />
    </svg>
  );
}
function IconCheck() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
      <path d="M20 6 9 17l-5-5" />
    </svg>
  );
}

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
        <div className="hero-text">
          <span className="eyebrow">For verified NGOs</span>
          <h1>
            Share what you have.
            <br />
            Find what you need.
          </h1>
          <p className="lead">
            NGO ReSource is a trusted exchange for surplus food, medicine, clothing and supplies. Offer what you can
            spare, post what your team is short of, and coordinate with NGOs near you.
          </p>

          <div className="hero-actions">
            {!loading && !me && (
              <>
                <Link href="/register" className="btn">
                  Create an account
                </Link>
                <Link href="/requests" className="btn secondary">
                  Browse requests
                </Link>
              </>
            )}
            {!loading && approved && !isAdmin && (
              <>
                <Link href="/resources/new" className="btn">
                  Offer a resource
                </Link>
                <Link href="/requests/new" className="btn secondary">
                  Post a request
                </Link>
              </>
            )}
            {!loading && me && !approved && !isAdmin && (
              <Link href="/verification" className="btn">
                Finish verification
              </Link>
            )}
            {!loading && isAdmin && (
              <Link href="/admin" className="btn">
                Review pending NGOs
              </Link>
            )}
          </div>

          <p className="hero-note">Free for registered NGOs · Every organisation is document-verified</p>
        </div>

        <div className="hero-visual" aria-hidden="true">
          <div className="preview-card">
            <div className="preview-head">
              <span className="preview-title">Resources near you</span>
              <span className="preview-dots">
                <span />
                <span />
                <span />
              </span>
            </div>
            <div className="preview-search">
              <IconSearch />
              <span>Search food, medicine, shelter…</span>
            </div>
            <div className="preview-list">
              <div className="preview-row">
                <span className="preview-icon food">
                  <IconBox />
                </span>
                <span className="preview-info">
                  <span className="preview-name">Rice · 50 kg</span>
                  <span className="preview-meta">Delhi · expires in 3 weeks</span>
                </span>
                <span className="preview-badge">Available</span>
              </div>
              <div className="preview-row">
                <span className="preview-icon health">
                  <IconHeart />
                </span>
                <span className="preview-info">
                  <span className="preview-name">First-aid kits · 120</span>
                  <span className="preview-meta">Mumbai · pickup today</span>
                </span>
                <span className="preview-badge">Available</span>
              </div>
              <div className="preview-row">
                <span className="preview-icon shelter">
                  <IconHome />
                </span>
                <span className="preview-info">
                  <span className="preview-name">Tarpaulins · 8</span>
                  <span className="preview-meta">Chennai · monsoon relief</span>
                </span>
                <span className="preview-badge">Available</span>
              </div>
              <div className="preview-row">
                <span className="preview-icon clothing">
                  <IconShirt />
                </span>
                <span className="preview-info">
                  <span className="preview-name">Winter jackets · 200</span>
                  <span className="preview-meta">Delhi · gently used</span>
                </span>
                <span className="preview-badge">Available</span>
              </div>
            </div>
          </div>
          <div className="preview-stat">
            <span className="stat-icon">
              <IconCheck />
            </span>
            <span>
              <span className="stat-value">1,240 kg</span>
              <span className="stat-label">shared this month</span>
            </span>
          </div>
        </div>
      </section>

      <section>
        <h2>How it works</h2>
        <div className="steps">
          <div className="step">
            <h3>Register and verify</h3>
            <p>
              Sign up with your registration number and upload your documents. An admin checks them before you can
              start.
            </p>
          </div>
          <div className="step">
            <h3>Post or offer</h3>
            <p>
              Post a request for what your NGO is short of, or list resources you can give away, with a pickup
              location and expiry date.
            </p>
          </div>
          <div className="step">
            <h3>Match and claim</h3>
            <p>
              See resources that match your requests, claim one, and mark it complete once it has been picked up.
            </p>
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
