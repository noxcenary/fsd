"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { api, clearToken, getToken } from "@/lib/api";
import ThemeToggle from "./ThemeToggle";

function NavLink({ href, children }) {
  const pathname = usePathname();
  const active = pathname === href;
  return (
    <Link href={href} className={`nav-link${active ? " active" : ""}`}>
      {children}
    </Link>
  );
}

function initials(name) {
  return (name || "?")
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0].toUpperCase())
    .join("");
}

export default function Nav() {
  const router = useRouter();
  const pathname = usePathname();
  const [me, setMe] = useState(null);
  const [checked, setChecked] = useState(false); // avoids a flash of the logged-out header
  const [refreshKey, setRefreshKey] = useState(0);

  // Re-check who is logged in whenever the page changes (e.g. after login)
  useEffect(() => {
    if (!getToken()) {
      setMe(null);
      setChecked(true);
      return;
    }
    api("/me")
      .then(setMe)
      .catch(() => setMe(null))
      .finally(() => setChecked(true));
  }, [pathname, refreshKey]);

  // Pages that change the current account (profile, reapplication) can ask the
  // header to reload it without a full page refresh.
  useEffect(() => {
    const reload = () => setRefreshKey((key) => key + 1);
    window.addEventListener("me-updated", reload);
    return () => window.removeEventListener("me-updated", reload);
  }, []);

  function logout() {
    clearToken();
    setMe(null);
    router.push("/login");
  }

  const isAdmin = me && me.role === "admin";
  const approved = me && me.status === "approved";
  const loggedOut = checked && !me;
  // Verified NGOs show no tag; pending and rejected NGOs and admins still do.
  const statusTag = isAdmin ? "admin" : approved ? "" : me?.status;

  return (
    <nav className="site-nav">
      <div className="nav-inner">
        <Link href="/" className="brand" aria-label="NGO ReSource home">
          <img className="logo-light" src="/logo-green.png" alt="" />
          <img className="logo-dark" src="/logo.png" alt="" />
          <span className="brand-name">NGO ReSource</span>
        </Link>

        <div className="nav-links">
          <NavLink href="/requests">Requests</NavLink>

          {me && !isAdmin && !approved && <NavLink href="/verification">Verification</NavLink>}

          {approved && !isAdmin && (
            <>
              <NavLink href="/dashboard">Dashboard</NavLink>
              <NavLink href="/resources">Resources</NavLink>
              <NavLink href="/requests/mine">My requests</NavLink>
            </>
          )}

          {isAdmin && <NavLink href="/admin">Verify NGOs</NavLink>}
        </div>

        <div className="nav-actions">
          <ThemeToggle />

          {loggedOut && (
            <>
              <Link href="/login" className="btn secondary">
                Sign in
              </Link>
              <Link href="/register" className="btn">Get started</Link>
            </>
          )}

          {me && (
            <div className="nav-user">
              <span className="avatar" aria-hidden="true">
                {initials(me.name)}
              </span>
              <span className="nav-user-name">{me.name}</span>
              {statusTag && <span className={`badge ${statusTag}`}>{statusTag}</span>}
              <button className="secondary" onClick={logout}>
                Log out
              </button>
            </div>
          )}
        </div>
      </div>
    </nav>
  );
}
