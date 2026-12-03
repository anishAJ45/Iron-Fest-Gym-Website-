import { useState } from "react";
import { useAutoReveal } from "../../hooks/useScrollReveal";

const A = "#E8A020";

const testimonials = [
  {
    id: 1,
    name: "Arjun Mehta",
    role: "Member · 2 Years",
    stars: 5,
    avatar: "https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?w=200&auto=format&fit=crop&q=80",
    text: "Joining IronForge was a turning point for my health and stamina. The coaching quality is unmatched, and the programming pushed me past plateaus I struggled with for years.",
  },
  {
    id: 2,
    name: "Priya Sharma",
    role: "Member · 1.5 Years",
    stars: 5,
    avatar: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=200&auto=format&fit=crop&q=80",
    text: "The atmosphere here is electric. It is clean, spacious, and equipped with serious gear. The functional conditioning classes helped me shed 14kg in under 6 months.",
  },
  {
    id: 3,
    name: "Rahul Verma",
    role: "Member · 3 Years",
    stars: 5,
    avatar: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=200&auto=format&fit=crop&q=80",
    text: "As someone who started with zero weightlifting background, the personalized attention and form coaching gave me immense confidence. I have never felt stronger.",
  },
  {
    id: 4,
    name: "Sneha Kapoor",
    role: "Member · 1 Year",
    stars: 5,
    avatar: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=200&auto=format&fit=crop&q=80",
    text: "The nutrition guidance paired with structured strength cycles took my physique to a whole new level. IronForge delivers on every promise they make.",
  },
  {
    id: 5,
    name: "Vikram Singh",
    role: "Member · 2.5 Years",
    stars: 5,
    avatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=200&auto=format&fit=crop&q=80",
    text: "Top-tier equipment, dedicated lifting platforms, and coaches who actually care about your longevity and performance. Truly the premier gym in town.",
  },
  {
    id: 6,
    name: "Anjali Nair",
    role: "Member · 2 Years",
    stars: 5,
    avatar: "https://images.unsplash.com/photo-1517841905240-472988babdf9?w=200&auto=format&fit=crop&q=80",
    text: "The community here is so encouraging. Everyone is focused on their own growth while lifting each other up. The facility standards are world-class.",
  },
];

function Stars({ count }) {
  return (
    <div className="flex gap-1">
      {Array.from({ length: 5 }).map((_, i) => (
        <svg key={i} className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20"
          style={{ color: i < count ? A : "#2A2A2A" }}>
          <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
        </svg>
      ))}
    </div>
  );
}

function TestimonialCard({ item }) {
  const [imgErr, setImgErr] = useState(false);

  return (
    <div
      className="flex-shrink-0 w-80 sm:w-96 rounded-2xl p-6 mx-3 flex flex-col justify-between transition-all duration-300 hover:-translate-y-1"
      style={{ background: "#181818", border: `1px solid ${A}`, boxShadow: "0 4px 20px rgba(0,0,0,0.4)" }}
    >
      <div>
        <div className="flex items-center justify-between mb-4">
          <Stars count={item.stars} />
          <span className="text-xs font-mono font-semibold px-2 py-0.5 rounded"
            style={{ background: "rgba(232,160,32,0.12)", color: A, border: `1px solid rgba(232,160,32,0.3)` }}>
            Verified
          </span>
        </div>
        <p className="text-sm leading-relaxed" style={{ color: "#FFF8E8" }}>"{item.text}"</p>
      </div>
      <div className="mt-6 pt-4 flex items-center gap-3"
        style={{ borderTop: `1px solid rgba(232,160,32,0.2)` }}>
        <div className="w-11 h-11 rounded-full overflow-hidden flex items-center justify-center font-black text-sm flex-shrink-0"
          style={{ border: `2px solid ${A}`, background: "rgba(232,160,32,0.1)", color: A }}>
          {!imgErr && item.avatar ? (
            <img
              src={item.avatar}
              alt={item.name}
              onError={() => setImgErr(true)}
              className="w-full h-full object-cover"
            />
          ) : (
            item.name.charAt(0)
          )}
        </div>
        <div>
          <h4 className="font-bold text-sm tracking-wide" style={{ color: "#FFF8E8" }}>{item.name}</h4>
          <p className="text-xs font-medium mt-0.5" style={{ color: "#7a6a4a" }}>{item.role}</p>
        </div>
      </div>
    </div>
  );
}

export default function TestimonialsSection() {
  const containerRef = useAutoReveal();
  const doubled = [...testimonials, ...testimonials];

  return (
    <section
      id="testimonials"
      ref={containerRef}
      className="py-24 lg:py-32 overflow-hidden relative"
      style={{ background: "#181818" }}
    >
      <div className="max-w-7xl mx-auto px-6 md:px-12 lg:px-20 text-center mb-16 butter-reveal">
        <div className="inline-flex items-center gap-2 mb-3">
          <span className="w-6 h-0.5 rounded" style={{ background: A }} />
          <span className="font-bold tracking-[0.25em] text-xs uppercase" style={{ color: A }}>Member Feedback</span>
          <span className="w-6 h-0.5 rounded" style={{ background: A }} />
        </div>
        <h2 className="font-display text-4xl sm:text-5xl lg:text-6xl">
          <span style={{ color: "#FFF8E8" }}>What Our </span>
          <span className="gradient-text-amber">Members Say</span>
        </h2>
        <p className="mt-4 text-sm sm:text-base max-w-lg mx-auto" style={{ color: "#c4b89a" }}>
          Real results from individuals who chose to commit to their strength and conditioning journey.
        </p>
      </div>

      <div className="relative w-full overflow-hidden butter-reveal delay-200">
        {/* Fade edges */}
        <div className="absolute left-0 top-0 bottom-0 w-20 sm:w-32 z-10 pointer-events-none"
          style={{ background: "linear-gradient(to right, #181818, transparent)" }} />
        <div className="absolute right-0 top-0 bottom-0 w-20 sm:w-32 z-10 pointer-events-none"
          style={{ background: "linear-gradient(to left, #181818, transparent)" }} />
        <div className="testimonial-track py-4">
          {doubled.map((item, idx) => (
            <TestimonialCard key={`${item.id}-${idx}`} item={item} />
          ))}
        </div>
      </div>
    </section>
  );
}
