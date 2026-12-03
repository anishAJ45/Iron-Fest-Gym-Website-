import { useAutoReveal } from "../../hooks/useScrollReveal";

const A      = "#E8A020";
const A_PALE = "#F5D080";

// Real gym photos
const GYM_PHOTO = "https://images.unsplash.com/photo-1534438327276-14e5300c3a48?w=800&auto=format&fit=crop&q=80";

const stats = [
  { value: "2,500+", label: "Active Members" },
  { value: "30+",    label: "Elite Coaches" },
  { value: "98%",    label: "Goal Success" },
];

export default function AboutSection() {
  const containerRef = useAutoReveal();

  return (
    <section
      id="about"
      ref={containerRef}
      className="py-24 lg:py-32 relative overflow-hidden"
      style={{ background: "#181818" }}
    >
      {/* Ambient glow */}
      <div className="absolute top-0 right-0 w-96 h-96 rounded-full blur-3xl pointer-events-none"
        style={{ background: "rgba(232,160,32,0.05)" }} />

      <div className="max-w-7xl mx-auto px-6 md:px-12 lg:px-20 relative z-10">
        <div className="grid lg:grid-cols-12 gap-12 lg:gap-16 items-center">

          {/* Left — Real gym photo */}
          <div className="lg:col-span-5 relative butter-reveal-left">
            <div
              className="relative w-full rounded-2xl overflow-hidden shadow-2xl"
              style={{ aspectRatio: "6/7", border: `2px solid ${A}` }}
            >
              <img
                src={GYM_PHOTO}
                alt="IronForge Training Facility"
                className="w-full h-full object-cover"
                style={{ filter: "brightness(0.85) saturate(0.9)" }}
              />
              {/* Overlay gradient */}
              <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent" />

              {/* Overlay label */}
              <div className="absolute bottom-6 left-6">
                <span className="font-display text-xl tracking-widest font-bold px-3 py-1 rounded"
                  style={{ background: "rgba(232,160,32,0.9)", color: "#101010" }}>
                  THE FORGE FLOOR
                </span>
              </div>
            </div>

            {/* Floating badge */}
            <div className="absolute -bottom-6 -right-4 sm:-right-6 px-6 py-5 rounded-xl shadow-2xl backdrop-blur-md butter-reveal delay-200"
              style={{ background: "#222222", border: `2px solid ${A}`, boxShadow: `0 0 30px rgba(232,160,32,0.15)` }}>
              <div className="flex items-center gap-3">
                <div className="font-display text-4xl leading-none font-bold" style={{ color: A }}>10+</div>
                <div>
                  <p className="text-xs font-bold uppercase tracking-wider" style={{ color: A }}>Years of Excellence</p>
                  <p className="text-[11px] mt-0.5" style={{ color: "#7a6a4a" }}>Empowering Champions</p>
                </div>
              </div>
            </div>
          </div>

          {/* Right — content */}
          <div className="lg:col-span-7 lg:pl-6 butter-reveal-right">
            <div className="inline-flex items-center gap-2 mb-3">
              <span className="w-6 h-0.5 rounded" style={{ background: A }} />
              <span className="font-bold tracking-[0.25em] text-xs uppercase" style={{ color: A }}>About Us</span>
            </div>

            <h2 className="font-display text-4xl sm:text-5xl lg:text-6xl leading-tight">
              <span style={{ color: "#FFF8E8" }}>A Stronger You </span>
              <br />
              <span className="gradient-text-amber">Starts Here.</span>
            </h2>

            <div className="mt-8 space-y-4 text-sm sm:text-base leading-relaxed" style={{ color: "#c4b89a" }}>
              <p>Founded in 2014, IronForge began with a clear and purposeful vision: to create an elevated training environment where athletes of all levels receive professional-grade coaching without the ego or gimmicks.</p>
              <p>Over the past decade, we have established a culture founded on discipline, science-backed methodology, and genuine member accountability. Our training floor is equipped with world-class biomechanical machinery and dedicated free-weight zones tailored for functional power.</p>
              <p>Every coach on our roster is certified and actively involved in your progression — whether your focus is building raw strength, body recomposition, or peak athletic conditioning.</p>
            </div>

            {/* Stats */}
            <div className="mt-10 grid grid-cols-3 gap-4 pt-4">
              {stats.map((stat, i) => (
                <div key={i}
                  className={`p-4 rounded-xl text-center sm:text-left butter-reveal delay-${(i + 1) * 100}`}
                  style={{ background: "#222222", border: `2px solid ${A}`, boxShadow: `0 0 15px rgba(232,160,32,0.08)` }}>
                  <p className="font-display text-3xl sm:text-4xl font-bold" style={{ color: A }}>{stat.value}</p>
                  <p className="text-xs tracking-wider uppercase mt-1 font-medium" style={{ color: "#c4b89a" }}>{stat.label}</p>
                </div>
              ))}
            </div>

            {/* CTA */}
            <div className="mt-10 butter-reveal delay-400">
              <a href="#faq"
                className="inline-flex items-center gap-2 font-bold tracking-wider uppercase px-7 py-3.5 rounded-lg text-xs transition-all duration-200 hover:translate-x-1"
                style={{ border: `2px solid ${A}`, color: A, background: "transparent" }}
                onMouseEnter={e => { e.currentTarget.style.background = "rgba(232,160,32,0.1)"; }}
                onMouseLeave={e => { e.currentTarget.style.background = "transparent"; }}>
                <span>Learn More About Our Programs</span>
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14 5l7 7m0 0l-7 7m7-7H3" />
                </svg>
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
