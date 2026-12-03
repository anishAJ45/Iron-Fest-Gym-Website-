import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import api from "../../api/axios";

const A      = "#E8A020";  // Soft Vermilion
const A_PALE = "#F5D080";  // Pale Orange

const starterPlan = {
  id: "starter-trial",
  name: "Starter Trial",
  tag: "TRIAL",
  description: "Get a feel for IronForge with no commitment.",
  features: [
    "1-Day Free Trial",
    "Basic equipment orientation",
    "Locker & shower access",
  ],
};

const fallbackPlans = [
  {
    id: "basic-plan",
    name: "Basic",
    price: 149900,
    annualPrice: 1439000,
    features: [
      "Full Gym Floor Access",
      "Cardio & Strength Zones",
      "Locker & Shower Access",
      "1 Free Assessment",
    ],
  },
  {
    id: "pro-plan",
    name: "Pro",
    price: 249900,
    annualPrice: 2399000,
    features: [
      "Everything in Basic",
      "Unlimited Group Classes",
      "Bi-Weekly Coach Check-in",
      "Custom Nutrition Guide",
    ],
  },
  {
    id: "elite-plan",
    name: "Elite",
    price: 449900,
    annualPrice: 4319000,
    features: [
      "Everything in Pro",
      "4 Personal Training Sessions/mo",
      "Recovery & Mobility Access",
      "Priority Booking & Guest Pass",
    ],
  },
];

export default function PricingSection() {
  const [dbPlans, setDbPlans] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isAnnual, setIsAnnual] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    let alive = true;
    api.get("/plans")
      .then((res) => {
        if (alive) {
          const data = res.data || [];
          setDbPlans(data.length > 0 ? data : fallbackPlans);
          setLoading(false);
        }
      })
      .catch(() => {
        if (alive) {
          setDbPlans(fallbackPlans);
          setLoading(false);
        }
      });
    return () => { alive = false; };
  }, []);

  const computedSavings = dbPlans.length > 0
    ? Math.round(dbPlans.reduce((acc, plan) => {
        const s = plan.annualPrice ? (1 - plan.annualPrice / (plan.price * 12)) * 100 : 20;
        return acc + s;
      }, 0) / dbPlans.length)
    : 20;

  const handleBookNow = (planName) => {
    navigate(planName === "Starter Trial"
      ? "/contact?plan=Free%20Trial"
      : `/contact?plan=${encodeURIComponent(planName)}`);
  };

  return (
    <section
      id="membership"
      className="py-24 lg:py-32 relative overflow-hidden font-sans"
      style={{ background: "#101010" }}
    >
      {/* Warm ambient glow */}
      <div
        className="absolute top-0 left-1/2 -translate-x-1/2 w-[700px] h-[350px] rounded-full blur-[120px] pointer-events-none"
        style={{ background: "rgba(232,160,32,0.07)" }}
      />

      <div className="max-w-7xl mx-auto px-6 md:px-12 relative z-10">

        {/* Header */}
        <div className="text-center mb-16 butter-reveal">
          <div className="inline-flex items-center gap-2 mb-5">
            <span className="w-8 h-0.5 rounded" style={{ background: A }} />
            <span className="font-bold tracking-[0.3em] text-xs uppercase" style={{ color: A }}>
              Membership Plans
            </span>
            <span className="w-8 h-0.5 rounded" style={{ background: A }} />
          </div>

          <h2 className="text-4xl lg:text-6xl font-black font-display uppercase tracking-tight mb-6"
            style={{ color: "#FFF8E8" }}>
            CHOOSE YOUR <span style={{ color: A }}>PLAN</span>
          </h2>
          <p className="max-w-xl mx-auto text-sm lg:text-base" style={{ color: "#c4b89a" }}>
            Transparent pricing with no hidden fees. Flexible options to fit your training routine and fitness goals.
          </p>

          {/* Billing Toggle */}
          <div
            className="inline-flex items-center gap-1 p-1.5 rounded-full mt-10 shadow-lg"
            style={{ background: "#181818", border: "1px solid #2A2A2A" }}
          >
            <button
              onClick={() => setIsAnnual(false)}
              className="px-5 py-2.5 rounded-full text-xs font-bold tracking-widest uppercase transition-all duration-200"
              style={!isAnnual
                ? { background: "#FFF8E8", color: "#101010" }
                : { color: "#7a6a4a" }}
            >
              MONTHLY
            </button>
            <button
              onClick={() => setIsAnnual(true)}
              className="px-5 py-2.5 rounded-full text-xs font-bold tracking-widest uppercase transition-all duration-200 flex items-center gap-2"
              style={isAnnual
                ? { background: A, color: "#101010" }
                : { color: "#7a6a4a" }}
            >
              <span>ANNUAL</span>
              <span
                className="text-[10px] font-black px-2 py-0.5 rounded-full uppercase"
                style={isAnnual
                  ? { background: "#101010", color: A }
                  : { background: A, color: "#101010" }}
              >
                SAVE {computedSavings}%
              </span>
            </button>
          </div>
        </div>

        {/* Loading skeletons */}
        {loading && (
          <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-4 gap-6">
            {[1, 2, 3, 4].map((n) => (
              <div key={n} className="rounded-2xl p-8 animate-pulse space-y-4"
                style={{ background: "#181818", border: "1px solid #2A2A2A" }}>
                <div className="h-6 w-24 rounded" style={{ background: "#2A2A2A" }} />
                <div className="h-10 w-32 rounded" style={{ background: "#2A2A2A" }} />
                <div className="h-4 w-full rounded" style={{ background: "#2A2A2A" }} />
                <div className="h-40 rounded mt-6" style={{ background: "#2A2A2A" }} />
              </div>
            ))}
          </div>
        )}

        {/* Plans Grid */}
        {!loading && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 items-stretch">

            {/* Starter / Trial card */}
            <motion.div
              className="flex"
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.15 }}
              transition={{ duration: 0.5, delay: 0, ease: [0.22, 1, 0.36, 1] }}
            >
              <PlanCard
                tag="TRIAL"
                name={starterPlan.name}
                description={starterPlan.description}
                price="Free"
                priceNote="1 Day Access"
                features={starterPlan.features}
                isPopular={false}
                onCTA={() => handleBookNow(starterPlan.name)}
                ctaLabel="CLAIM FREE TRIAL"
                ctaOutline
              />
            </motion.div>

            {/* DB plans */}
            {dbPlans.map((plan, index) => {
              const isPopular = index === 1 || plan.name.toLowerCase().includes("pro");
              const monthlyRs = Math.round(plan.price / 100);
              const annualRs  = plan.annualPrice
                ? Math.round(plan.annualPrice / 100)
                : Math.round((plan.price * 12 * 0.8) / 100);
              const displayPrice = isAnnual ? annualRs : monthlyRs;
              const featureList = Array.isArray(plan.features) && plan.features.length > 0
                ? plan.features
                : ["Full Gym Floor Access", "Locker Room Access", "Cardio & Weight Training"];

              return (
                <motion.div
                  key={plan.id}
                  className="flex"
                  initial={{ opacity: 0, y: 24 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.15 }}
                  transition={{ duration: 0.5, delay: (index + 1) * 0.08, ease: [0.22, 1, 0.36, 1] }}
                >
                  <PlanCard
                    tag={isPopular ? "BEST VALUE" : "MEMBERSHIP"}
                    name={plan.name}
                    description={isAnnual ? "Billed annually for max savings." : "Flexible monthly membership plan."}
                    price={`₹${displayPrice.toLocaleString("en-IN")}`}
                    priceNote={isAnnual ? "/year" : "/month"}
                    features={featureList}
                    isPopular={isPopular}
                    onCTA={() => handleBookNow(plan.name)}
                    ctaLabel="INQUIRE NOW"
                    ctaOutline={!isPopular}
                  />
                </motion.div>
              );
            })}
          </div>
        )}

        {/* Guarantee */}
        <div className="mt-16 text-center text-xs tracking-wider uppercase" style={{ color: "#484848" }}>
          🛡️ 7-Day Money-Back Guarantee &nbsp;•&nbsp; Cancel Anytime &nbsp;•&nbsp; No Hidden Fees
        </div>
      </div>
    </section>
  );
}

function PlanCard({ tag, name, description, price, priceNote, features, isPopular, onCTA, ctaLabel, ctaOutline }) {
  return (
    <div
      className={`w-full rounded-2xl p-7 flex flex-col justify-between relative overflow-hidden transition-all duration-300 hover:-translate-y-1 ${isPopular ? "scale-105 z-20" : ""}`}
      style={{
        background: "#181818",
        border: `2px solid ${isPopular ? A : "rgba(232,160,32,0.3)"}`,
        boxShadow: isPopular ? `0 0 40px rgba(232,160,32,0.15)` : "none",
      }}
    >
      {/* Top accent bar */}
      <div className="absolute top-0 left-0 right-0 h-1 rounded-t-2xl" style={{ background: A }} />

      <div>
        {/* Badge */}
        <div className="flex items-center justify-between mb-5 mt-2">
          <span
            className="text-[10px] font-black tracking-widest px-3 py-1 rounded-full uppercase"
            style={{ background: A, color: "#101010" }}
          >
            {tag}
          </span>
        </div>

        <h3 className="text-2xl font-black font-display tracking-wide mb-2" style={{ color: "#FFF8E8" }}>
          {name}
        </h3>
        <p className="text-xs mb-6 min-h-[36px]" style={{ color: "#7a6a4a" }}>
          {description}
        </p>

        {/* Price */}
        <div className="mb-7 pb-6" style={{ borderBottom: "1px solid #2A2A2A" }}>
          <span className="text-4xl font-black font-display tracking-tight" style={{ color: A }}>
            {price}
          </span>
          <span className="text-xs ml-1" style={{ color: "#7a6a4a" }}>{priceNote}</span>
        </div>

        {/* Features */}
        <ul className="space-y-3 mb-8">
          {features.map((feat, i) => (
            <li key={i} className="flex items-center gap-3 text-xs" style={{ color: "#c4b89a" }}>
              <span
                className="w-4 h-4 rounded-full flex items-center justify-center flex-shrink-0 text-[10px] font-black"
                style={{ background: A, color: "#101010" }}
              >
                ✓
              </span>
              {feat}
            </li>
          ))}
        </ul>
      </div>

      {/* CTA */}
      <button
        onClick={onCTA}
        className="w-full py-3.5 rounded-xl font-bold text-xs uppercase tracking-widest transition-all duration-200 hover:-translate-y-0.5 active:translate-y-0"
        style={ctaOutline
          ? { border: `2px solid ${A}`, color: A, background: "transparent" }
          : { background: A, color: "#101010", boxShadow: `0 4px 16px rgba(232,160,32,0.25)` }}
        onMouseEnter={e => { e.currentTarget.style.background = ctaOutline ? "rgba(232,160,32,0.08)" : A_PALE; }}
        onMouseLeave={e => { e.currentTarget.style.background = ctaOutline ? "transparent" : A; }}
      >
        {ctaLabel}
      </button>
    </div>
  );
}
