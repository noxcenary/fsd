import Link from "next/link";

export default function Footer() {
  return (
    <footer className="site-footer">
      <div className="footer-inner">
        <span className="footer-brand">
          <img className="logo-light" src="/logo-green.png" alt="" />
          <img className="logo-dark" src="/logo.png" alt="" />
          NGO ReSource
        </span>
        <span>Share what you have. Find what you need.</span>
        <div className="footer-links">
          <Link href="/requests">Requests</Link>
          <Link href="/resources">Resources</Link>
          <Link href="/register">Register an NGO</Link>
        </div>
      </div>
    </footer>
  );
}
