// 404 Not Found Page
import { Link } from "react-router-dom";
import { useEffect } from "react";

const A = "#E8A020";

export default function NotFound() {
  useEffect(() => {
    document.title = "404 — Page Not Found | IronForge";
  }, []);

  return (
    <main
      className="min-h-screen flex flex-col items-center justify-center px-6 text-center relative overflow-hidden"
      style={{ background: "#101010", color: "#FFF8E8" }}
    >
      {/* Warm glow */}
      <div
        className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[400px] rounded-full blur-[120px] pointer-events-none"
        style={{ background: "rgba(232,160,32,0.07)" }}
      />

      <div className="relative z-10 max-w-lg">
        {/* Big 404 */}
        <div className="font-display text-[180px] leading-none font-black select-none"
          style={{ color: "rgba(232,160,32,0.12)" }}>
          404
        </div>

        <div className="-mt-12">
          {/* Badge */}
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full mb-6"
            style={{ background: "rgba(26,20,10,0.9)", border: `1px solid ${A}` }}>
            <span className="w-2 h-2 rounded-full" style={{ background: A }} />
            <span className="text-xs font-bold tracking-[0.2em] uppercase" style={{ color: A }}>Page Not Found</span>
          </div>

          <h1 className="font-display text-4xl md:text-5xl font-black uppercase tracking-tight mb-4"
            style={{ color: "#FFF8E8" }}>
            You Went <span style={{ color: A }}>Off Track.</span>
          </h1>
          <p className="text-sm md:text-base leading-relaxed mb-10" style={{ color: "#c4b89a" }}>
            The page you're looking for doesn't exist or has been moved. Let's get you back on the right path.
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link
              to="/"
              className="inline-flex items-center gap-2 font-black tracking-wider uppercase px-8 py-4 rounded text-sm transition-all duration-200 hover:-translate-y-0.5"
              style={{ background: A, color: "#101010", boxShadow: `0 4px 20px rgba(232,160,32,0.3)` }}
            >
              ← Back to Home
            </Link>
            <Link
              to="/contact"
              className="inline-flex items-center font-bold tracking-wider uppercase px-8 py-4 rounded text-sm transition-all duration-200"
              style={{ border: `1px solid rgba(232,160,32,0.4)`, color: A }}
              onMouseEnter={e => { e.currentTarget.style.background = "rgba(232,160,32,0.08)"; }}
              onMouseLeave={e => { e.currentTarget.style.background = "transparent"; }}
            >
              Contact Us
            </Link>
          </div>
        </div>
      </div>
    </main>
  );
}
