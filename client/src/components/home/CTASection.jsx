import { Link } from "react-router-dom";
import { useAutoReveal } from "../../hooks/useScrollReveal";

const A      = "#E8A020";
const A_PALE = "#F5D080";

export default function CTASection() {
  const containerRef = useAutoReveal();

  return (
    <section
      id="cta"
      ref={containerRef}
      className="py-28 lg:py-36 relative overflow-hidden"
      style={{ background: "#101010" }}
    >
      {/* Warm glow burst */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[700px] h-[400px] rounded-full blur-[140px] pointer-events-none"
        style={{ background: "rgba(232,160,32,0.08)" }} />

      <div className="max-w-4xl mx-auto px-6 md:px-12 text-center relative z-10">
        {/* Badge */}
        <div className="inline-flex items-center gap-2 mb-6 px-4 py-1.5 rounded-full butter-reveal"
          style={{ background: "#181818", border: `1px solid ${A}`, boxShadow: `0 0 20px rgba(232,160,32,0.1)` }}>
          <span className="w-2 h-2 rounded-full animate-ping" style={{ background: A }} />
          <span className="font-bold tracking-[0.25em] text-xs uppercase" style={{ color: A }}>
            Start Your Transformation
          </span>
        </div>

        {/* Headline */}
        <h2 className="font-display text-4xl sm:text-6xl lg:text-7xl leading-[1.05] tracking-wide butter-reveal delay-100">
          <span style={{ color: "#FFF8E8" }}>DON'T WASTE YOUR </span>
          <span style={{ color: A }}>POTENTIAL.</span>
          <br />
          <span className="gradient-text-amber">START YOUR JOURNEY TODAY.</span>
        </h2>

        {/* Supporting copy */}
        <p className="mt-6 text-base sm:text-lg max-w-xl mx-auto leading-relaxed butter-reveal delay-200"
          style={{ color: "#c4b89a" }}>
          The equipment is ready. The coaching framework is in place. Take the first decisive step toward your peak physical conditioning.
        </p>

        {/* CTA buttons */}
        <div className="mt-12 flex flex-col sm:flex-row items-center justify-center gap-4 butter-reveal delay-300">
          <Link
            to="/login"
            className="w-full sm:w-auto inline-flex items-center justify-center font-black tracking-wider uppercase px-12 py-4 rounded-xl text-base transition-all duration-200 hover:-translate-y-0.5 active:translate-y-0"
            style={{ background: A, color: "#101010", boxShadow: `0 4px 24px rgba(232,160,32,0.3)` }}
            onMouseEnter={e => { e.currentTarget.style.background = A_PALE; }}
            onMouseLeave={e => { e.currentTarget.style.background = A; }}
          >
            GET STARTED
          </Link>
          <a
            href="#about"
            className="w-full sm:w-auto inline-flex items-center justify-center font-bold tracking-wider uppercase px-8 py-4 rounded-xl text-sm transition-all duration-200"
            style={{ border: `1px solid ${A}`, color: A, background: "transparent" }}
            onMouseEnter={e => { e.currentTarget.style.background = "rgba(232,160,32,0.08)"; }}
            onMouseLeave={e => { e.currentTarget.style.background = "transparent"; }}
          >
            Learn More
          </a>
        </div>

        {/* Trust badges */}
        <div className="mt-16 pt-6 grid grid-cols-2 sm:grid-cols-4 gap-4 sm:gap-6 text-xs tracking-wider uppercase font-bold butter-reveal delay-400">
          {["Free Assessment", "Expert Coaches", "Flexible Hours", "Modern Gear"].map((label) => (
            <div key={label}
              className="flex items-center justify-center gap-2 py-2.5 px-3 rounded-lg"
              style={{ background: "#181818", border: `1px solid rgba(232,160,32,0.3)`, color: "#FFF8E8" }}>
              <span style={{ color: A }}>✓</span> {label}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
