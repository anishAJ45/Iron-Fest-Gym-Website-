import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import api from "../../api/axios";

const A      = "#E8A020";  // Soft Vermilion
const A_PALE = "#F5D080";  // Pale Orange

const defaultMetadataMap = {
  "saun hawk": {
    experience: "8+ Years",
    certifications: ["NASM CPT", "CSCS", "USA Weightlifting L2"],
    specialties: ["Hypertrophy", "Powerlifting", "Strength & Conditioning"],
    availability: "Mon–Fri · 6 AM – 2 PM",
    cprCertified: true,
    category: "powerlifting",
  },
  "salina michael": {
    experience: "6+ Years",
    certifications: ["Registered Dietitian (RD)", "Precision Nutrition L2", "ISSN Sports Nutritionist"],
    specialties: ["Sports Nutrition", "Macro Coaching", "Weight Management"],
    availability: "Mon–Thu · 8 AM – 4 PM",
    cprCertified: true,
    category: "hypertrophy",
  },
  "hamid taib": {
    experience: "10+ Years",
    certifications: ["ISSA Master Trainer", "CrossFit L3", "EXOS Performance Specialist"],
    specialties: ["HIIT & Stamina", "Functional Training", "Agility & Core"],
    availability: "Mon–Sat · 10 AM – 6 PM",
    cprCertified: true,
    category: "functional",
  },
};

const FILTERS = [
  { id: "all",          label: "All Trainers" },
  { id: "powerlifting", label: "Powerlifting & Strength" },
  { id: "hypertrophy",  label: "Hypertrophy" },
  { id: "functional",   label: "Functional" },
];

const FALLBACK =
  "https://images.unsplash.com/photo-1567013127542-490d757e51fc?w=600&auto=format&fit=crop&q=80";

export default function TrainersSection() {
  const [trainers, setTrainers]       = useState([]);
  const [loading, setLoading]         = useState(true);
  const [activeFilter, setFilter]     = useState("all");

  useEffect(() => {
    let alive = true;
    api.get("/trainers")
      .then((res) => {
        if (!alive) return;
        const enriched = (res.data || []).map((t) => {
          const key  = (t.name || "").toLowerCase().trim();
          const meta = defaultMetadataMap[key] || {
            experience: "5+ Years",
            certifications: ["Certified Personal Trainer (CPT)"],
            specialties: [t.specialty || "Fitness Training"],
            availability: "Mon–Fri · 7 AM – 3 PM",
            cprCertified: true,
            category: "functional",
          };
          return { ...meta, ...t };
        });
        setTrainers(enriched);
        setLoading(false);
      })
      .catch(() => { if (alive) setLoading(false); });
    return () => { alive = false; };
  }, []);

  const filtered =
    activeFilter === "all"
      ? trainers
      : trainers.filter((t) => t.category === activeFilter);

  return (
    <section className="py-24 lg:py-32 relative overflow-hidden font-sans min-h-screen" style={{ background: "#101010", color: "#FFF8E8" }}>
      {/* Warm ambient glow */}
      <div
        className="absolute top-0 left-1/2 -translate-x-1/2 w-[700px] h-[350px] rounded-full blur-[120px] pointer-events-none"
        style={{ background: "rgba(232,160,32,0.07)" }}
      />

      {/* ── Page Header (centered, matching Membership Plans) ── */}
      <div className="max-w-7xl mx-auto px-6 md:px-12 relative z-10 text-center mb-16">
        <div className="inline-flex items-center gap-2 mb-5">
          <span className="w-8 h-0.5 rounded" style={{ background: A }} />
          <span className="font-bold tracking-[0.3em] text-xs uppercase" style={{ color: A }}>
            Our Coaches
          </span>
          <span className="w-8 h-0.5 rounded" style={{ background: A }} />
        </div>

        <h1 className="text-4xl lg:text-6xl font-black font-display uppercase tracking-tight mb-6"
          style={{ color: "#FFF8E8" }}>
          MEET THE <span style={{ color: A }}>TEAM</span>
        </h1>
        <p className="max-w-xl mx-auto text-sm lg:text-base leading-relaxed" style={{ color: "#c4b89a" }}>
          Certified professionals dedicated to helping you reach your peak — no cookie-cutter plans, only results-driven coaching built around you.
        </p>

        {/* Centered Filter Bar */}
        <div
          className="inline-flex flex-wrap items-center justify-center gap-1 p-1.5 rounded-full mt-10 shadow-lg"
          style={{ background: "#181818", border: "1px solid #2A2A2A" }}
        >
          {FILTERS.map((f) => (
            <button
              key={f.id}
              onClick={() => setFilter(f.id)}
              className="px-5 py-2.5 rounded-full text-xs font-bold tracking-widest uppercase transition-all duration-200"
              style={
                activeFilter === f.id
                  ? { background: A, color: "#101010" }
                  : { background: "transparent", color: "#7a6a4a" }
              }
              onMouseEnter={e => { if (activeFilter !== f.id) e.currentTarget.style.color = "#FFF8E8"; }}
              onMouseLeave={e => { if (activeFilter !== f.id) e.currentTarget.style.color = "#7a6a4a"; }}
            >
              {f.label}
            </button>
          ))}
        </div>
      </div>

      {/* ── Trainer Cards ── */}
      <div className="max-w-7xl mx-auto px-6 md:px-12 relative z-10">
        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1, 2, 3].map((i) => (
              <div key={i} className="rounded-2xl overflow-hidden border animate-pulse"
                style={{ background: "#181818", borderColor: "#2A2A2A" }}>
                <div className="h-56" style={{ background: "#222222" }} />
                <div className="p-5 space-y-3">
                  <div className="h-4 rounded w-3/4" style={{ background: "#2A2A2A" }} />
                  <div className="h-3 rounded w-1/2" style={{ background: "#2A2A2A" }} />
                  <div className="h-3 rounded w-full" style={{ background: "#2A2A2A" }} />
                </div>
              </div>
            ))}
          </div>
        ) : filtered.length === 0 ? (
          <div className="text-center py-24 text-sm" style={{ color: "#484848" }}>
            No trainers found for this category.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7 items-stretch">
            {filtered.map((trainer, index) => (
              <motion.div
                key={trainer.id}
                className="flex"
                initial={{ opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.15 }}
                transition={{ duration: 0.5, delay: Math.min(index * 0.08, 0.32), ease: [0.22, 1, 0.36, 1] }}
              >
                <TrainerCard trainer={trainer} />
              </motion.div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}

function TrainerCard({ trainer }) {
  const [imgErr, setImgErr] = useState(false);

  return (
    <div
      className="group w-full h-full flex flex-col rounded-2xl overflow-hidden transition-all duration-300"
      style={{
        background: "#181818",
        border: "1px solid #2A2A2A",
      }}
      onMouseEnter={e => {
        e.currentTarget.style.borderColor = "rgba(232,160,32,0.45)";
        e.currentTarget.style.boxShadow = "0 20px 40px rgba(0,0,0,0.55)";
      }}
      onMouseLeave={e => {
        e.currentTarget.style.borderColor = "#2A2A2A";
        e.currentTarget.style.boxShadow = "none";
      }}
    >
      {/* Photo — crisp 4:3 aspect ratio without heavy smudge overlay */}
      <div className="relative w-full aspect-[4/3] overflow-hidden shrink-0" style={{ background: "#222222" }}>
        <img
          src={!imgErr && trainer.photoUrl ? trainer.photoUrl : FALLBACK}
          alt={trainer.name}
          onError={() => setImgErr(true)}
          className="w-full h-full object-cover object-[50%_20%] group-hover:scale-105 transition-transform duration-500"
        />
        {/* Subtle bottom edge blend only */}
        <div
          className="absolute inset-x-0 bottom-0 h-16 pointer-events-none"
          style={{ background: "linear-gradient(to top, rgba(24,24,24,0.85), transparent)" }}
        />

        {/* Specialty badge */}
        <span
          className="absolute top-3.5 right-3.5 text-[10px] font-black uppercase tracking-widest px-3 py-1 rounded-full shadow-md"
          style={{ background: A, color: "#101010" }}
        >
          {trainer.specialty}
        </span>

        {/* CPR badge */}
        {trainer.cprCertified && (
          <span
            className="absolute top-3.5 left-3.5 text-[10px] font-bold uppercase px-2.5 py-1 rounded-full border backdrop-blur-md flex items-center gap-1"
            style={{ background: "rgba(16,16,16,0.75)", color: A_PALE, borderColor: "rgba(232,160,32,0.4)" }}
          >
            ✓ CPR Certified
          </span>
        )}
      </div>

      {/* Body */}
      <div className="flex flex-col flex-1 p-6 gap-4">

        {/* Name & Experience */}
        <div>
          <h3
            className="text-xl font-black font-display uppercase tracking-wide"
            style={{ color: "#FFF8E8" }}
          >
            {trainer.name}
          </h3>
          <p className="text-xs font-bold uppercase tracking-wider mt-0.5" style={{ color: A }}>
            {trainer.experience} Experience
          </p>
        </div>

        {/* Bio */}
        {trainer.bio && (
          <p className="text-xs leading-relaxed line-clamp-3 min-h-[3.4rem]" style={{ color: "#c4b89a" }}>
            {trainer.bio}
          </p>
        )}

        {/* Specialties */}
        {trainer.specialties?.length > 0 && (
          <div className="flex flex-wrap gap-1.5">
            {trainer.specialties.map((s) => (
              <span
                key={s}
                className="text-[10px] font-bold uppercase tracking-wide px-2.5 py-1 rounded-full border"
                style={{ borderColor: "#2E2E2E", color: "#FFF8E8", background: "#202020" }}
              >
                {s}
              </span>
            ))}
          </div>
        )}

        {/* Bottom-aligned Info Block */}
        <div className="mt-auto pt-4 space-y-2.5 text-xs" style={{ borderTop: "1px solid #2A2A2A" }}>
          {trainer.availability && (
            <div className="flex items-center justify-between gap-3">
              <span className="font-bold uppercase tracking-wider text-[10px]" style={{ color: "#8a7a5a" }}>
                Availability
              </span>
              <span className="font-bold text-right" style={{ color: A }}>{trainer.availability}</span>
            </div>
          )}
          {trainer.certifications?.length > 0 && (
            <div className="flex items-start justify-between gap-4">
              <span className="font-bold uppercase tracking-wider text-[10px] shrink-0 pt-0.5" style={{ color: "#8a7a5a" }}>
                Certifications
              </span>
              <span className="font-medium text-right leading-relaxed" style={{ color: "#c4b89a" }}>
                {trainer.certifications.join(" · ")}
              </span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
