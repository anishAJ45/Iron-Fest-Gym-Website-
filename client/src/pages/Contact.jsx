import { useState, useEffect } from "react";
import { useSearchParams } from "react-router-dom";
import { MapPin, Phone, Mail, Clock, CheckCircle2, AlertTriangle, Send } from "lucide-react";
import api from "../api/axios";
import Footer from "../components/home/Footer";

const A      = "#E8A020";
const A_PALE = "#F5D080";

const inputStyle = {
  width: "100%",
  background: "#181818",
  border: "1px solid #2A2A2A",
  borderRadius: "0.75rem",
  padding: "0.75rem 1rem",
  fontSize: "0.875rem",
  color: "#FFF8E8",
  outline: "none",
  transition: "border-color 0.2s",
  fontFamily: "inherit",
};

function Field({ label, children }) {
  return (
    <div className="space-y-2">
      <label className="block text-xs font-bold uppercase tracking-wider" style={{ color: "#7a6a4a" }}>
        {label}
      </label>
      {children}
    </div>
  );
}

export default function Contact() {
  const [searchParams] = useSearchParams();
  const planParam = searchParams.get("plan");

  const [formData, setFormData] = useState({
    name:    "",
    email:   "",
    phone:   "",
    subject: planParam ? "Membership Plans" : "General Inquiry",
    message: planParam ? `Hi, I am interested in joining the ${planParam} plan. Please reach out with admission details.` : "",
  });

  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading]     = useState(false);
  const [errorMsg, setErrorMsg]   = useState(null);

  useEffect(() => {
    document.title = "Contact Us | IronForge";
    window.scrollTo(0, 0);
  }, []);

  useEffect(() => {
    if (planParam) {
      setFormData((prev) => ({
        ...prev,
        subject: "Membership Plans",
        message: `Hi, I am interested in joining the ${planParam} plan. Please reach out with admission details.`,
      }));
    }
  }, [planParam]);

  const set = (key) => (e) => setFormData((prev) => ({ ...prev, [key]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setErrorMsg(null);
    try {
      await api.post("/enquiries", formData);
      setLoading(false);
      setSubmitted(true);
      setFormData({ name: "", email: "", phone: "", subject: "General Inquiry", message: "" });
      setTimeout(() => setSubmitted(false), 6000);
    } catch (err) {
      setLoading(false);
      setErrorMsg(err.response?.data?.error || "Failed to submit enquiry. Please try again.");
    }
  };

  const focusOn  = (e) => { e.target.style.borderColor = A; };
  const focusOff = (e) => { e.target.style.borderColor = "#2A2A2A"; };

  return (
    <main
      className="overflow-x-hidden min-h-screen font-sans"
      style={{ background: "#101010", color: "#FFF8E8", paddingTop: "7rem", paddingBottom: "4rem" }}
    >
      {/* Warm glow */}
      <div
        className="fixed top-20 left-1/2 -translate-x-1/2 w-[750px] h-[500px] rounded-full blur-[160px] opacity-[0.06] pointer-events-none"
        style={{ background: A }}
      />

      <div className="max-w-7xl mx-auto px-6 lg:px-12 relative z-10">

        {/* Page Header */}
        <div className="text-center mb-16">
          <div className="flex items-center justify-center gap-4 mb-4">
            <span className="h-[2px] w-12 md:w-16 rounded" style={{ background: A }} />
            <span className="text-xs md:text-sm font-bold tracking-[0.2em] uppercase" style={{ color: A }}>
              GET IN TOUCH
            </span>
            <span className="h-[2px] w-12 md:w-16 rounded" style={{ background: A }} />
          </div>
          <h1 className="text-3xl md:text-5xl font-bold tracking-tight mt-2" style={{ color: "#FFF8E8" }}>
            CONNECT <span style={{ color: A }}>WITH US</span>
          </h1>
          <p className="text-sm md:text-base max-w-2xl mx-auto mt-4 leading-relaxed" style={{ color: "#c4b89a" }}>
            Have questions about memberships, facility access, or personal training? Reach out and our team will assist you right away.
          </p>
        </div>

        {/* 2-Column layout */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-start mb-24">

          {/* Left — Info Cards */}
          <div className="lg:col-span-5 space-y-5">

            {[
              {
                icon: <MapPin className="w-5 h-5 stroke-[2.25]" />,
                title: "OUR LOCATION",
                content: (
                  <div className="space-y-1 text-sm" style={{ color: "#c4b89a" }}>
                    <p className="font-semibold" style={{ color: "#FFF8E8" }}>IronForge Fitness Center</p>
                    <p>100 IronForge Way, Fitness District</p>
                    <p>Metro City, MC 45012</p>
                  </div>
                ),
              },
              {
                icon: <Phone className="w-5 h-5 stroke-[2.25]" />,
                title: "CALL / WHATSAPP",
                content: (
                  <div className="text-sm space-y-2.5" style={{ color: "#c4b89a" }}>
                    <div className="flex items-center justify-between gap-4 pb-2.5" style={{ borderBottom: "1px solid #2A2A2A" }}>
                      <span className="text-xs font-bold uppercase tracking-wider" style={{ color: "#8a7a5a" }}>FRONT DESK</span>
                      <span className="font-semibold" style={{ color: "#FFF8E8" }}>+1 (555) 890-4766</span>
                    </div>
                    <div className="flex items-center justify-between gap-4">
                      <span className="text-xs font-bold uppercase tracking-wider" style={{ color: "#8a7a5a" }}>WHATSAPP</span>
                      <span className="font-bold" style={{ color: A }}>+1 (555) 890-IRON</span>
                    </div>
                  </div>
                ),
              },
              {
                icon: <Mail className="w-5 h-5 stroke-[2.25]" />,
                title: "EMAIL SUPPORT",
                content: (
                  <div className="text-sm space-y-2.5" style={{ color: "#c4b89a" }}>
                    <div className="flex items-center justify-between gap-4 pb-2.5" style={{ borderBottom: "1px solid #2A2A2A" }}>
                      <span className="text-xs font-bold uppercase tracking-wider" style={{ color: "#8a7a5a" }}>GENERAL</span>
                      <span className="font-semibold" style={{ color: "#FFF8E8" }}>info@ironforgegym.com</span>
                    </div>
                    <div className="flex items-center justify-between gap-4">
                      <span className="text-xs font-bold uppercase tracking-wider" style={{ color: "#8a7a5a" }}>SUPPORT</span>
                      <span className="font-semibold" style={{ color: "#FFF8E8" }}>support@ironforgegym.com</span>
                    </div>
                  </div>
                ),
              },
              {
                icon: <Clock className="w-5 h-5 stroke-[2.25]" />,
                title: "OPERATING HOURS",
                content: (
                  <div className="text-sm space-y-2.5">
                    <div className="flex items-center justify-between gap-4 pb-2.5" style={{ borderBottom: "1px solid #2A2A2A", color: "#c4b89a" }}>
                      <span>Monday – Friday</span>
                      <span className="font-bold" style={{ color: A }}>5:00 AM – 11:00 PM</span>
                    </div>
                    <div className="flex items-center justify-between gap-4" style={{ color: "#c4b89a" }}>
                      <span>Saturday – Sunday</span>
                      <span className="font-bold" style={{ color: A }}>6:00 AM – 10:00 PM</span>
                    </div>
                  </div>
                ),
              },
            ].map(({ icon, title, content }) => (
              <div
                key={title}
                className="rounded-2xl p-6 md:p-7 shadow-lg relative overflow-hidden transition-all duration-200"
                style={{ background: "#181818", border: "1px solid #2A2A2A" }}
                onMouseEnter={e => e.currentTarget.style.borderColor = "rgba(232,160,32,0.4)"}
                onMouseLeave={e => e.currentTarget.style.borderColor = "#2A2A2A"}
              >
                <div className="flex items-start gap-4">
                  <div
                    className="w-12 h-12 rounded-xl flex items-center justify-center flex-shrink-0 text-xl shadow mt-0.5"
                    style={{ background: A, color: "#101010" }}
                  >
                    {icon}
                  </div>
                  <div className="space-y-2.5 w-full">
                    <h3 className="text-base font-bold tracking-wide" style={{ color: "#FFF8E8" }}>{title}</h3>
                    {content}
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Right — Contact Form */}
          <div className="lg:col-span-7">
            <div
              className="rounded-2xl p-8 lg:p-10 shadow-xl relative overflow-hidden"
              style={{ background: "#181818", border: `2px solid ${A}`, boxShadow: `0 0 40px rgba(232,160,32,0.08)` }}
            >
              {/* Top accent bar */}
              <div className="absolute top-0 left-0 right-0 h-1 rounded-t-2xl" style={{ background: A }} />

              <h2 className="text-2xl md:text-3xl font-bold tracking-tight mt-1 mb-2" style={{ color: "#FFF8E8" }}>
                Send Us a Message
              </h2>
              <p className="text-sm mb-8 leading-relaxed" style={{ color: "#7a6a4a" }}>
                {planParam
                  ? `Interested in the ${planParam} plan? Submit your inquiry below.`
                  : "Complete the form below and our management team will respond promptly."}
              </p>

              {/* Success banner */}
              {submitted && (
                <div className="mb-6 p-4 rounded-xl font-bold text-sm flex items-center justify-center gap-2"
                  style={{ background: A, color: "#101010" }}>
                  <CheckCircle2 className="w-4 h-4 shrink-0" />
                  <span>Thank you! Your message has been sent. We'll get back to you shortly.</span>
                </div>
              )}

              {/* Error banner */}
              {errorMsg && (
                <div className="mb-6 p-4 rounded-xl font-bold text-sm flex items-center justify-center gap-2 border"
                  style={{ background: "rgba(220,38,38,0.1)", borderColor: "#dc2626", color: "#fca5a5" }}>
                  <AlertTriangle className="w-4 h-4 shrink-0" />
                  <span>{errorMsg}</span>
                </div>
              )}

              <form onSubmit={handleSubmit} className="space-y-5">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  <Field label="Full Name *">
                    <input
                      type="text" required placeholder="John Doe"
                      value={formData.name} onChange={set("name")}
                      style={inputStyle} onFocus={focusOn} onBlur={focusOff}
                    />
                  </Field>
                  <Field label="Email Address *">
                    <input
                      type="email" required placeholder="john@example.com"
                      value={formData.email} onChange={set("email")}
                      style={inputStyle} onFocus={focusOn} onBlur={focusOff}
                    />
                  </Field>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  <Field label="Phone Number">
                    <input
                      type="tel" placeholder="+91 98765 43210"
                      value={formData.phone} onChange={set("phone")}
                      style={inputStyle} onFocus={focusOn} onBlur={focusOff}
                    />
                  </Field>
                  <Field label="Inquiry Subject">
                    <select
                      value={formData.subject} onChange={set("subject")}
                      style={inputStyle} onFocus={focusOn} onBlur={focusOff}
                    >
                      <option value="General Inquiry">General Inquiry</option>
                      <option value="Membership Plans">Membership Plans</option>
                      <option value="Personal Trainer Info">Personal Trainer Info</option>
                      <option value="Facility Tour Request">Facility Tour Request</option>
                    </select>
                  </Field>
                </div>

                <Field label="Your Message *">
                  <textarea
                    rows="5" required
                    placeholder="How can we help you achieve your fitness goals?"
                    value={formData.message} onChange={set("message")}
                    style={{ ...inputStyle, resize: "none" }}
                    onFocus={focusOn} onBlur={focusOff}
                  />
                </Field>

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full py-4 rounded-xl font-bold text-xs uppercase tracking-[0.18em] flex items-center justify-center gap-2 transition-all duration-200 hover:-translate-y-0.5 active:translate-y-0 disabled:opacity-50 mt-2"
                  style={{ background: A, color: "#101010", boxShadow: `0 4px 20px rgba(232,160,32,0.25)` }}
                  onMouseEnter={e => { if (!loading) e.currentTarget.style.background = A_PALE; }}
                  onMouseLeave={e => { e.currentTarget.style.background = A; }}
                >
                  <Send className="w-4 h-4" />
                  <span>{loading ? "SUBMITTING…" : "SUBMIT MESSAGE"}</span>
                </button>
              </form>
            </div>
          </div>
        </div>

        {/* Google Maps Embed */}
        <div className="mb-20">
          <div
            className="rounded-2xl overflow-hidden shadow-xl"
            style={{ background: "#181818", border: `1px solid rgba(232,160,32,0.3)` }}
          >
            <div className="px-6 py-4 flex items-center justify-between" style={{ borderBottom: "1px solid #2A2A2A" }}>
              <div className="flex items-center gap-2.5">
                <span className="w-2.5 h-2.5 rounded-full" style={{ background: A }} />
                <span className="text-xs font-bold uppercase tracking-widest" style={{ color: "#FFF8E8" }}>
                  Find IronForge Fitness Center
                </span>
              </div>
              <span className="text-xs font-medium" style={{ color: "#7a6a4a" }}>
                100 IronForge Way, Metro City
              </span>
            </div>
            <div className="w-full h-72 md:h-80 relative">
              <iframe
                title="IronForge Fitness Center Location"
                src="https://www.google.com/maps?q=Mumbai,India&output=embed"
                className="w-full h-full border-0"
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
                style={{ filter: "invert(90%) hue-rotate(180deg) contrast(95%)" }}
              />
            </div>
          </div>
        </div>
      </div>

      <Footer />
    </main>
  );
}
