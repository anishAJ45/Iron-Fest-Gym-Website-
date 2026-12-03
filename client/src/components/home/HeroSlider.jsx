import { useState, useEffect, useRef } from "react";

const A      = "#E8A020";
const A_PALE = "#F5D080";

// High-quality gym background images from Unsplash
const slides = [
  {
    id: 1,
    tag: "ELITE PERFORMANCE",
    headline: "BUILD YOUR",
    accent: "STRENGTH.",
    sub: "DEFINE YOUR FUTURE.",
    body: "Transform your body and mind with world-class equipment, evidence-based coaching, and an uncompromising training atmosphere.",
    bg: "https://images.unsplash.com/photo-1534438327276-14e5300c3a48?w=1600&auto=format&fit=crop&q=80",
  },
  {
    id: 2,
    tag: "PRECISION TRAINING",
    headline: "FORGE YOUR",
    accent: "POWER.",
    sub: "PEAK PHYSIQUE.",
    body: "Every rep and every session is engineered to push your limits. Take command of your physical potential today.",
    bg: "https://images.unsplash.com/photo-1517836357463-d25dfeac3438?w=1600&auto=format&fit=crop&q=80",
  },
  {
    id: 3,
    tag: "LIMITLESS POTENTIAL",
    headline: "NO SHORTCUTS.",
    accent: "JUST SWEAT.",
    sub: "REAL RESULTS.",
    body: "Join a dedicated community of athletes and fitness enthusiasts who demand excellence in every single workout.",
    bg: "https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?w=1600&auto=format&fit=crop&q=80",
  },
];

export default function HeroSlider() {
  const [current, setCurrent]           = useState(0);
  const [isTransitioning, setTransitioning] = useState(false);
  const intervalRef = useRef(null);

  const goTo = (index) => {
    if (isTransitioning) return;
    setTransitioning(true);
    setTimeout(() => { setCurrent(index); setTransitioning(false); }, 300);
  };

  const next = () => goTo((current + 1) % slides.length);

  useEffect(() => {
    intervalRef.current = setInterval(next, 6000);
    return () => clearInterval(intervalRef.current);
  }, [current]);

  const slide = slides[current];

  return (
    <section className="relative w-full h-screen min-h-[700px] max-h-[1080px] overflow-hidden">

      {/* Background images — crossfade */}
      {slides.map((s, i) => (
        <div
          key={s.id}
          className="absolute inset-0 transition-opacity duration-1000"
          style={{ opacity: i === current ? 1 : 0, zIndex: 0 }}
        >
          <img
            src={s.bg}
            alt=""
            className="w-full h-full object-cover"
            style={{ filter: "brightness(0.35)" }}
          />
        </div>
      ))}

      {/* Gradient overlays */}
      <div className="absolute inset-0 bg-gradient-to-r from-black/80 via-black/40 to-transparent z-10" />
      <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-black/30 z-10" />

      {/* Warm amber glow */}
      <div className="absolute -top-32 -left-32 w-[500px] h-[500px] rounded-full blur-3xl pointer-events-none z-10"
        style={{ background: "rgba(232,160,32,0.07)" }} />

      {/* Content */}
      <div className="relative z-20 flex flex-col h-full max-w-7xl mx-auto px-6 md:px-12 lg:px-20 pt-28 md:pt-32 justify-center">
        <div
          key={current}
          className="max-w-3xl"
          style={{ animation: "heroFadeIn 0.7s ease forwards" }}
        >
          {/* Tag badge */}
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full mb-6 backdrop-blur-sm"
            style={{ background: "rgba(26,20,10,0.85)", border: `1px solid ${A}`, boxShadow: `0 0 20px rgba(232,160,32,0.12)` }}>
            <span className="w-2 h-2 rounded-full animate-pulse" style={{ background: A }} />
            <span className="font-bold tracking-[0.2em] text-xs uppercase" style={{ color: A }}>
              {slide.tag}
            </span>
          </div>

          {/* Headline */}
          <h1 className="font-display text-5xl sm:text-6xl md:text-7xl lg:text-8xl leading-[0.95] tracking-wide">
            <span style={{ color: "#FFF8E8" }}>{slide.headline} </span>
            <span style={{ color: A }}>{slide.accent}</span>
            <br />
            <span className="gradient-text-amber">{slide.sub}</span>
          </h1>

          <p className="mt-6 text-sm md:text-base max-w-xl leading-relaxed" style={{ color: "#d4c4a0" }}>
            {slide.body}
          </p>

          {/* CTAs */}
          <div className="mt-10 flex flex-wrap items-center gap-4">
            <a href="/login"
              className="inline-flex items-center justify-center font-black tracking-wider uppercase px-8 py-4 rounded text-sm transition-all duration-200 hover:-translate-y-0.5"
              style={{ background: A, color: "#101010", boxShadow: `0 4px 20px rgba(232,160,32,0.4)` }}
              onMouseEnter={e => { e.currentTarget.style.background = A_PALE; }}
              onMouseLeave={e => { e.currentTarget.style.background = A; }}>
              Join Now
            </a>
            <a href="#about"
              className="inline-flex items-center justify-center font-bold tracking-wider uppercase px-8 py-4 rounded text-sm transition-all duration-200 backdrop-blur-sm"
              style={{ border: `1px solid rgba(232,160,32,0.6)`, color: A, background: "rgba(0,0,0,0.3)" }}
              onMouseEnter={e => { e.currentTarget.style.background = "rgba(232,160,32,0.12)"; }}
              onMouseLeave={e => { e.currentTarget.style.background = "rgba(0,0,0,0.3)"; }}>
              Explore Gym
            </a>
          </div>
        </div>

        {/* Slide indicators — bottom left */}
        <div className="absolute bottom-10 left-6 md:left-12 lg:left-20 flex items-center gap-2 z-20">
          {slides.map((_, i) => (
            <button
              key={i}
              onClick={() => { clearInterval(intervalRef.current); goTo(i); }}
              className="rounded-full transition-all duration-300"
              style={i === current
                ? { width: "2rem", height: "0.375rem", background: A }
                : { width: "0.375rem", height: "0.375rem", background: "rgba(232,160,32,0.3)" }}
            />
          ))}
        </div>

        {/* Scroll hint */}
        <div className="absolute bottom-10 right-6 md:right-12 flex flex-col items-center gap-2 z-20"
          style={{ color: "rgba(232,160,32,0.5)" }}>
          <span className="text-[10px] font-bold tracking-[0.2em] uppercase" style={{ writingMode: "vertical-rl" }}>Scroll</span>
          <div className="w-px h-10 animate-pulse" style={{ background: "linear-gradient(to bottom, rgba(232,160,32,0.5), transparent)" }} />
        </div>
      </div>

      <style>{`
        @keyframes heroFadeIn {
          from { opacity: 0; transform: translateY(16px); }
          to   { opacity: 1; transform: translateY(0); }
        }
      `}</style>
    </section>
  );
}
