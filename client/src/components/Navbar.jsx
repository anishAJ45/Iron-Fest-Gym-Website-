import { useState, useEffect } from "react";
import { Link, useLocation } from "react-router-dom";

const A = "#E8A020";      // Soft Vermilion accent
const A_PALE = "#F5D080"; // Pale Orange

const navLinks = [
  { label: "HOME",       href: "/" },
  { label: "MEMBERSHIP", href: "/membership" },
  { label: "TRAINERS",   href: "/trainers" },
  { label: "CONTACT",    href: "/contact" },
];

export default function Navbar() {
  const [scrolled, setScrolled]   = useState(false);
  const [menuOpen, setMenuOpen]   = useState(false);
  const { pathname } = useLocation();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 30);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  if (pathname.startsWith("/admin") || pathname.startsWith("/owner")) return null;

  return (
    <header
      className={`fixed top-0 left-0 w-full z-50 transition-all duration-300 ${
        scrolled
          ? "py-3 shadow-2xl shadow-black/70"
          : "py-5"
      }`}
      style={{
        background: scrolled
          ? "rgba(16,16,16,0.92)"
          : "transparent",
        backdropFilter: scrolled ? "blur(12px)" : "none",
        borderBottom: scrolled ? "1px solid rgba(232,160,32,0.15)" : "1px solid transparent",
      }}
    >
      <div className="w-full px-6 md:px-12 lg:px-16 flex items-center justify-between">

        {/* Brand */}
        <Link to="/" className="flex items-center group flex-shrink-0">
          <span className="font-display text-2xl md:text-3xl tracking-widest font-black transition-transform duration-200 group-hover:scale-105"
            style={{ color: "#FFF8E8" }}>
            IRON<span style={{ color: A }}>FORGE</span>
          </span>
        </Link>

        {/* Desktop nav */}
        <nav className="hidden lg:flex items-center gap-10">
          {navLinks.map((link) => (
            <Link
              key={link.label}
              to={link.href}
              className="text-xs tracking-[0.2em] font-bold transition-colors duration-200 relative py-1 group"
              style={{ color: pathname === link.href ? A : "#c4b89a" }}
            >
              {link.label}
              <span
                className="absolute bottom-0 left-0 h-0.5 group-hover:w-full transition-all duration-200 rounded"
                style={{
                  width: pathname === link.href ? "100%" : "0",
                  background: A,
                }}
              />
            </Link>
          ))}
        </nav>

        {/* Desktop CTA buttons */}
        <div className="hidden md:flex items-center gap-3 flex-shrink-0">
          <Link
            to="/login"
            className="text-xs font-bold tracking-[0.15em] uppercase transition-all duration-200 px-4 py-2 rounded"
            style={{ border: `1px solid rgba(232,160,32,0.4)`, color: A }}
            onMouseEnter={e => { e.currentTarget.style.borderColor = A; e.currentTarget.style.background = "rgba(232,160,32,0.08)"; }}
            onMouseLeave={e => { e.currentTarget.style.borderColor = "rgba(232,160,32,0.4)"; e.currentTarget.style.background = "transparent"; }}
          >
            SIGN IN
          </Link>
          <Link
            to="/login"
            className="text-xs font-black tracking-[0.18em] uppercase px-6 py-2.5 rounded transition-all duration-200 hover:-translate-y-0.5 active:translate-y-0"
            style={{ background: A, color: "#101010", boxShadow: `0 4px 16px rgba(232,160,32,0.3)` }}
            onMouseEnter={e => { e.currentTarget.style.background = A_PALE; }}
            onMouseLeave={e => { e.currentTarget.style.background = A; }}
          >
            JOIN NOW
          </Link>
        </div>

        {/* Mobile hamburger */}
        <button
          onClick={() => setMenuOpen(!menuOpen)}
          aria-label="Toggle Navigation Menu"
          className="lg:hidden flex flex-col gap-1.5 p-2 rounded"
          style={{ background: "#2A2A2A", border: "1px solid #3D3D3D" }}
        >
          <span className={`block w-5 h-0.5 transition-all duration-300 ${menuOpen ? "rotate-45 translate-y-2" : ""}`}
            style={{ background: menuOpen ? A : "#FFF8E8" }} />
          <span className={`block w-5 h-0.5 transition-all duration-300 ${menuOpen ? "opacity-0" : ""}`}
            style={{ background: "#FFF8E8" }} />
          <span className={`block w-5 h-0.5 transition-all duration-300 ${menuOpen ? "-rotate-45 -translate-y-2" : ""}`}
            style={{ background: menuOpen ? A : "#FFF8E8" }} />
        </button>
      </div>

      {/* Mobile dropdown */}
      <div className={`lg:hidden overflow-hidden transition-all duration-300 ${menuOpen ? "max-h-96 opacity-100" : "max-h-0 opacity-0"}`}>
        <div className="px-6 py-6 flex flex-col gap-4 shadow-2xl"
          style={{ background: "#181818", borderBottom: `1px solid #2A2A2A` }}>
          {navLinks.map((link) => (
            <Link
              key={link.label}
              to={link.href}
              onClick={() => setMenuOpen(false)}
              className="font-bold tracking-[0.18em] text-xs py-1 transition-colors"
              style={{ color: pathname === link.href ? A : "#c4b89a" }}
            >
              {link.label}
            </Link>
          ))}
          <div className="pt-4 flex flex-col gap-3" style={{ borderTop: "1px solid #2A2A2A" }}>
            <Link to="/login" onClick={() => setMenuOpen(false)}
              className="font-bold tracking-wider text-xs py-1 transition-colors"
              style={{ color: A }}>
              SIGN IN
            </Link>
            <Link to="/login" onClick={() => setMenuOpen(false)}
              className="font-black tracking-widest text-xs py-3 rounded text-center transition-colors"
              style={{ background: A, color: "#101010" }}>
              JOIN NOW
            </Link>
          </div>
        </div>
      </div>
    </header>
  );
}
