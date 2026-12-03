import { Link } from "react-router-dom";
import { useAutoReveal } from "../../hooks/useScrollReveal";

const A = "#E8A020";

const navLinks = [
  { label: "Home",       href: "/" },
  { label: "About Us",   href: "/#about" },
  { label: "Membership", href: "/membership" },
  { label: "Trainers",   href: "/trainers" },
  { label: "Contact",    href: "/contact" },
];

const socialLinks = [
  {
    name: "Instagram", href: "#",
    icon: (<svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24"><path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z" /></svg>),
  },
  {
    name: "Facebook", href: "#",
    icon: (<svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24"><path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z" /></svg>),
  },
  {
    name: "YouTube", href: "#",
    icon: (<svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24"><path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z" /></svg>),
  },
];

export default function Footer() {
  const containerRef = useAutoReveal();
  const year = new Date().getFullYear();

  return (
    <footer
      id="footer"
      ref={containerRef}
      style={{ background: "#0a0a0a", borderTop: "1px solid #1a1a1a" }}
    >
      <div className="max-w-7xl mx-auto px-6 md:px-12 lg:px-20 pt-20 pb-12 butter-reveal">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-10 lg:gap-12">

          {/* Brand */}
          <div className="lg:col-span-4">
            <Link to="/" className="inline-flex items-center">
              <span className="font-display text-3xl tracking-widest font-black" style={{ color: "#FFF8E8" }}>
                IRON<span style={{ color: A }}>FORGE</span>
              </span>
            </Link>
            <p className="mt-4 text-sm leading-relaxed max-w-sm" style={{ color: "#7a6a4a" }}>
              A premier strength and athletic training facility built for serious results. Certified coaching, biomechanical equipment, and an unmatched training culture.
            </p>
            <div className="mt-6 flex gap-3">
              {socialLinks.map((s) => (
                <a
                  key={s.name}
                  href={s.href}
                  aria-label={s.name}
                  className="w-10 h-10 rounded flex items-center justify-center transition-all duration-200"
                  style={{ background: "#181818", border: `1px solid rgba(232,160,32,0.3)`, color: A }}
                  onMouseEnter={e => { e.currentTarget.style.background = A; e.currentTarget.style.color = "#101010"; e.currentTarget.style.borderColor = A; }}
                  onMouseLeave={e => { e.currentTarget.style.background = "#181818"; e.currentTarget.style.color = A; e.currentTarget.style.borderColor = "rgba(232,160,32,0.3)"; }}
                >
                  {s.icon}
                </a>
              ))}
            </div>
          </div>

          {/* Nav links */}
          <div className="lg:col-span-2">
            <h3 className="font-bold tracking-widest uppercase text-xs mb-5 flex items-center gap-2" style={{ color: A }}>
              <span className="w-2 h-2 rounded-full" style={{ background: A }} />
              Navigation
            </h3>
            <ul className="space-y-2.5">
              {navLinks.map((link) => (
                <li key={link.label}>
                  <a href={link.href}
                    className="text-sm transition-colors duration-200"
                    style={{ color: "#7a6a4a" }}
                    onMouseEnter={e => { e.currentTarget.style.color = A; }}
                    onMouseLeave={e => { e.currentTarget.style.color = "#7a6a4a"; }}>
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact */}
          <div className="lg:col-span-3">
            <h3 className="font-bold tracking-widest uppercase text-xs mb-5 flex items-center gap-2" style={{ color: A }}>
              <span className="w-2 h-2 rounded-full" style={{ background: A }} />
              Contact
            </h3>
            <ul className="space-y-3.5 text-sm">
              <li className="flex items-start gap-3" style={{ color: "#7a6a4a" }}>
                <svg className="w-4 h-4 flex-shrink-0 mt-0.5" style={{ color: A }} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                </svg>
                <span>123 Athletic Boulevard,<br />Central District, Metro 400001</span>
              </li>
              <li className="flex items-center gap-3" style={{ color: "#7a6a4a" }}>
                <svg className="w-4 h-4 flex-shrink-0" style={{ color: A }} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
                </svg>
                <a href="tel:+919876543210" className="font-medium transition-colors" style={{ color: "#7a6a4a" }}
                  onMouseEnter={e => e.currentTarget.style.color = A}
                  onMouseLeave={e => e.currentTarget.style.color = "#7a6a4a"}>
                  +91 98765 43210
                </a>
              </li>
              <li className="flex items-center gap-3" style={{ color: "#7a6a4a" }}>
                <svg className="w-4 h-4 flex-shrink-0" style={{ color: A }} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                </svg>
                <a href="mailto:info@ironforge.com" className="font-medium transition-colors" style={{ color: "#7a6a4a" }}
                  onMouseEnter={e => e.currentTarget.style.color = A}
                  onMouseLeave={e => e.currentTarget.style.color = "#7a6a4a"}>
                  info@ironforge.com
                </a>
              </li>
            </ul>
          </div>

          {/* Hours */}
          <div className="lg:col-span-3">
            <h3 className="font-bold tracking-widest uppercase text-xs mb-5 flex items-center gap-2" style={{ color: A }}>
              <span className="w-2 h-2 rounded-full" style={{ background: A }} />
              Operating Hours
            </h3>
            <ul className="space-y-2 text-sm">
              {[
                { day: "Mon – Fri",  hours: "5:00 AM – 11:00 PM" },
                { day: "Saturday",   hours: "6:00 AM – 10:00 PM" },
                { day: "Sunday",     hours: "6:00 AM – 10:00 PM" },
                { day: "Holidays",   hours: "8:00 AM – 6:00 PM" },
              ].map(({ day, hours }) => (
                <li key={day} className="flex justify-between" style={{ color: "#7a6a4a" }}>
                  <span>{day}</span>
                  <span className="font-bold" style={{ color: A }}>{hours}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Bottom bar */}
        <div className="mt-16 pt-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs"
          style={{ borderTop: "1px solid #1a1a1a", color: "#484848" }}>
          <p>© {year} IronForge Fitness Club. All rights reserved.</p>
          <div className="flex gap-6">
            <a href="#" className="transition-colors" style={{ color: "#484848" }}
              onMouseEnter={e => e.currentTarget.style.color = A}
              onMouseLeave={e => e.currentTarget.style.color = "#484848"}>Privacy Policy</a>
            <a href="#" className="transition-colors" style={{ color: "#484848" }}
              onMouseEnter={e => e.currentTarget.style.color = A}
              onMouseLeave={e => e.currentTarget.style.color = "#484848"}>Terms & Conditions</a>
          </div>
        </div>
      </div>
    </footer>
  );
}
