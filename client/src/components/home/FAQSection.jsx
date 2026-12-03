import { useState } from "react";
import { useAutoReveal } from "../../hooks/useScrollReveal";

const A = "#E8A020";

const faqs = [
  { id: 1, question: "What membership plans do you offer?", answer: "We offer flexible membership tiers including Monthly, Quarterly, and Annual plans. Each plan grants unrestricted access to our full facility, state-of-the-art strength and cardio zones, and locker amenities. Annual memberships include complimentary fitness assessments and quarterly training reviews." },
  { id: 2, question: "Do you provide personal training services?", answer: "Yes. Our certified coaches provide structured, one-on-one personal training tailored to your exact fitness objectives, whether your goal is fat loss, muscle hypertrophy, or athletic conditioning. Packages can be tailored from 2 to 5 sessions per week." },
  { id: 3, question: "What are the gym operating hours?", answer: "We operate Monday through Friday from 5:00 AM to 11:00 PM, and on weekends from 6:00 AM to 10:00 PM. Holiday hours are published ahead of time through our member portal and on-site notices." },
  { id: 4, question: "Can beginners join the gym?", answer: "Absolutely. A substantial portion of our members began with zero prior gym experience. Every new membership includes a 1-on-1 induction session to familiarize you with proper equipment setup, movement mechanics, and safety protocols." },
  { id: 5, question: "Do you provide diet and nutrition guidance?", answer: "Yes. We offer dedicated sports nutrition consultation where certified nutritionists design customized meal strategies, macro targets, and supplementation advice to maximize your workout recovery and body composition." },
  { id: 6, question: "Can I attend different training sessions with my membership?", answer: "Yes. Full memberships include access to all scheduled group training sessions, including High-Intensity Conditioning, Functional Strength, Mobility & Core, and Olympic lifting workshops." },
];

export default function FAQSection() {
  const [openId, setOpenId]   = useState(1);
  const containerRef          = useAutoReveal();
  const toggle = (id) => setOpenId(openId === id ? null : id);

  return (
    <section
      id="faq"
      ref={containerRef}
      className="py-24 lg:py-32 relative"
      style={{ background: "#101010" }}
    >
      {/* Subtle ambient glow */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[300px] rounded-full blur-[120px] pointer-events-none"
        style={{ background: "rgba(232,160,32,0.04)" }} />

      <div className="max-w-4xl mx-auto px-6 md:px-12 relative z-10">
        {/* Header */}
        <div className="text-center mb-16 butter-reveal">
          <div className="inline-flex items-center gap-2 mb-3">
            <span className="w-6 h-0.5 rounded" style={{ background: A }} />
            <span className="font-bold tracking-[0.25em] text-xs uppercase" style={{ color: A }}>Questions & Answers</span>
            <span className="w-6 h-0.5 rounded" style={{ background: A }} />
          </div>
          <h2 className="font-display text-4xl sm:text-5xl lg:text-6xl">
            <span style={{ color: "#FFF8E8" }}>Frequently Asked </span>
            <br />
            <span className="gradient-text-amber">Questions</span>
          </h2>
          <p className="mt-4 text-sm sm:text-base max-w-lg mx-auto" style={{ color: "#c4b89a" }}>
            Everything you need to know about our memberships, training programs, and facilities.
          </p>
        </div>

        {/* Accordion */}
        <div className="space-y-3">
          {faqs.map((faq, index) => {
            const isOpen = openId === faq.id;
            return (
              <div key={faq.id} className={`butter-reveal delay-${(index + 1) * 100 <= 500 ? (index + 1) * 100 : 500}`}>
                <div
                  className="rounded-xl overflow-hidden transition-all duration-300"
                  style={{
                    border: `1px solid ${isOpen ? A : "#2A2A2A"}`,
                    background: isOpen ? "#1E1A14" : "#181818",
                    boxShadow: isOpen ? `0 0 25px rgba(232,160,32,0.08)` : "none",
                  }}
                >
                  <button
                    onClick={() => toggle(faq.id)}
                    aria-expanded={isOpen}
                    className="w-full flex items-center justify-between p-5 sm:p-6 text-left group"
                  >
                    <div className="flex items-center gap-4 pr-4">
                      <span
                        className="font-mono text-xs font-bold px-2.5 py-1 rounded transition-colors shrink-0"
                        style={isOpen
                          ? { background: A, color: "#101010" }
                          : { background: "#222222", color: A, border: `1px solid rgba(232,160,32,0.4)` }}
                      >
                        0{index + 1}
                      </span>
                      <span className="font-semibold text-sm sm:text-base transition-colors"
                        style={{ color: isOpen ? A : "#FFF8E8" }}>
                        {faq.question}
                      </span>
                    </div>
                    <span
                      className="w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0 transition-all duration-300"
                      style={isOpen
                        ? { background: A, color: "#101010", transform: "rotate(45deg)" }
                        : { background: "#222222", color: A, border: `1px solid rgba(232,160,32,0.4)` }}
                    >
                      <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M12 4v16m8-8H4" />
                      </svg>
                    </span>
                  </button>

                  <div
                    className="overflow-hidden transition-all duration-300 ease-in-out"
                    style={{ maxHeight: isOpen ? "20rem" : "0", opacity: isOpen ? 1 : 0 }}
                  >
                    <div
                      className="px-5 sm:px-6 pb-6 pt-1 text-sm leading-relaxed"
                      style={{ borderTop: `1px solid rgba(232,160,32,0.2)`, color: "#c4b89a" }}
                    >
                      {faq.answer}
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
