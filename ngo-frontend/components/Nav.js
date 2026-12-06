"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { api, clearToken, getToken } from "@/lib/api";

function NavLink({ href, children }) {
  const pathname = usePathname();
  const active = pathname === href;
  return (
    <Link href={href} className={`nav-link${active ? " active" : ""}`}>
      {children}
    </Link>
  );
}

export default function Nav() {
  const router = useRouter();
  const pathname = usePathname();
  const [me, setMe] = useState(null);
  const [checked, setChecked] = useState(false); // avoids a flash of the logged-out header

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
  }, [pathname]);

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
          <img className="logo-light" src="/logo-green.png" alt="NGO ReSource" />
          <img className="logo-dark" src="/logo.png" alt="NGO ReSource" />
        </Link>

        <div className={`nav-links${loggedOut ? " push-right" : ""}`}>
          <NavLink href="/requests">Requests</NavLink>

          {loggedOut && <NavLink href="/login">Login</NavLink>}
          {loggedOut && <NavLink href="/register">Register</NavLink>}

          {me && !isAdmin && !approved && <NavLink href="/verification">Verification</NavLink>}

          {approved && !isAdmin && (
            <>
              <NavLink href="/dashboard">Dashboard</NavLink>
              <NavLink href="/resources">Resources</NavLink>
              <NavLink href="/resources/new">Offer a resource</NavLink>
              <NavLink href="/requests/mine">My requests</NavLink>
              <NavLink href="/requests/new">Post a request</NavLink>
            </>
          )}

          {isAdmin && <NavLink href="/admin">Verify</NavLink>}
        </div>

        {me && (
          <div className="nav-user">
            <span>
              <b>{me.name}</b>
              {statusTag && ` (${statusTag})`}
            </span>
            <button className="secondary" onClick={logout}>
              Log out
            </button>
          </div>
        )}
      </div>
    </nav>
  );
}
