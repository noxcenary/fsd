import ThemeToggle from "./ThemeToggle";

export default function Footer() {
  return (
    <footer className="site-footer">
      <div className="footer-inner">
        <ThemeToggle />
        <img className="logo-light" src="/logo-green.png" alt="" />
        <img className="logo-dark" src="/logo.png" alt="" />
        <span>NGO ReSource - Share what you have, Find what you need.</span>
      </div>
    </footer>
  );
}
