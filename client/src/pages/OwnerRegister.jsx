import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { Eye, EyeOff, CheckCircle2, Building2, ArrowLeft } from "lucide-react";

const A = "#E8A020";

export default function OwnerRegister() {
  const { registerOwner } = useAuth();
  const [form, setForm] = useState({
    name: "",
    email: "",
    phone: "",
    gymName: "",
    notes: "",
    password: "",
    confirmPassword: "",
  });
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    document.title = "Register New Owner | IronForge";
    window.scrollTo(0, 0);
  }, []);

  const set = (key) => (e) => setForm((prev) => ({ ...prev, [key]: e.target.value }));

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    if (form.password !== form.confirmPassword) {
      setError("Passwords do not match.");
      return;
    }
    if (form.password.length < 6) {
      setError("Password must be at least 6 characters.");
      return;
    }

    setLoading(true);
    try {
      const data = await registerOwner({
        name: form.name,
        email: form.email,
        phone: form.phone,
        gymName: form.gymName,
        notes: form.notes,
        password: form.password,
      });
      setSuccessMessage(
        data.message ||
          "Your Owner registration has been submitted successfully. Your account is currently awaiting Admin approval. You will be able to log in once your application is approved."
      );
    } catch (err) {
      setError(err.response?.data?.error || "Failed to submit owner registration.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main
      className="min-h-screen pt-28 pb-20 px-4 sm:px-6 flex items-center justify-center"
      style={{ background: "#101010", color: "#FFF8E8" }}
    >
      <div
        className="w-full max-w-2xl rounded-2xl p-6 sm:p-10 shadow-2xl"
        style={{ background: "#181818", border: "1px solid #2A2A2A" }}
      >
        <div className="flex items-center justify-between gap-4 mb-6">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full"
            style={{ background: "rgba(232,160,32,0.12)", border: "1px solid rgba(232,160,32,0.35)" }}>
            <Building2 className="w-4 h-4" style={{ color: A }} />
            <span className="text-xs font-bold uppercase tracking-wider" style={{ color: A }}>
              Owner Application
            </span>
          </div>

          <Link
            to="/login"
            className="inline-flex items-center gap-1.5 text-xs font-semibold hover:underline"
            style={{ color: "#c4b89a" }}
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back to Login</span>
          </Link>
        </div>

        <h1 className="text-3xl font-black font-display tracking-wide mb-2">
          REGISTER NEW <span style={{ color: A }}>OWNER</span>
        </h1>
        <p className="text-sm mb-8" style={{ color: "#8a7a5a" }}>
          Submit your details to apply for an Owner account. An Admin will review and approve your application before login access is granted.
        </p>

        {successMessage ? (
          <div
            className="rounded-2xl p-6 space-y-4 text-center"
            style={{ background: "rgba(232,160,32,0.08)", border: "1px solid #E8A020" }}
          >
            <CheckCircle2 className="w-12 h-12 mx-auto" style={{ color: A }} />
            <h2 className="text-xl font-bold" style={{ color: "#FFF8E8" }}>
              Application Submitted
            </h2>
            <p className="text-sm leading-relaxed" style={{ color: "#F5D080" }}>
              {successMessage}
            </p>
            <div className="pt-2 flex flex-wrap justify-center gap-3">
              <Link
                to="/login"
                className="px-6 py-2.5 rounded-xl text-xs font-black uppercase tracking-wider"
                style={{ background: A, color: "#101010" }}
              >
                Go to Login
              </Link>
              <Link
                to="/"
                className="px-6 py-2.5 rounded-xl text-xs font-bold uppercase tracking-wider"
                style={{ border: "1px solid #2A2A2A", color: "#c4b89a" }}
              >
                Back to Home
              </Link>
            </div>
          </div>
        ) : (
          <>
            {error && (
              <div className="mb-5 p-3.5 rounded-xl bg-red-500/10 border border-red-500/30 text-red-300 text-xs sm:text-sm">
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider mb-2" style={{ color: "#c4b89a" }}>
                    Full Name *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="Alex Morgan"
                    value={form.name}
                    onChange={set("name")}
                    className="w-full text-sm rounded-xl px-4 py-3 outline-none"
                    style={{ background: "#101010", color: "#FFF8E8", border: "1px solid #2A2A2A" }}
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider mb-2" style={{ color: "#c4b89a" }}>
                    Phone Number *
                  </label>
                  <input
                    type="tel"
                    required
                    placeholder="+91 98765 43210"
                    value={form.phone}
                    onChange={set("phone")}
                    className="w-full text-sm rounded-xl px-4 py-3 outline-none"
                    style={{ background: "#101010", color: "#FFF8E8", border: "1px solid #2A2A2A" }}
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider mb-2" style={{ color: "#c4b89a" }}>
                    Email Address *
                  </label>
                  <input
                    type="email"
                    required
                    placeholder="owner@yourgym.com"
                    value={form.email}
                    onChange={set("email")}
                    className="w-full text-sm rounded-xl px-4 py-3 outline-none"
                    style={{ background: "#101010", color: "#FFF8E8", border: "1px solid #2A2A2A" }}
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider mb-2" style={{ color: "#c4b89a" }}>
                    Gym / Facility Name
                  </label>
                  <input
                    type="text"
                    placeholder="IronForge Downtown"
                    value={form.gymName}
                    onChange={set("gymName")}
                    className="w-full text-sm rounded-xl px-4 py-3 outline-none"
                    style={{ background: "#101010", color: "#FFF8E8", border: "1px solid #2A2A2A" }}
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider mb-2" style={{ color: "#c4b89a" }}>
                  Application Notes (optional)
                </label>
                <textarea
                  rows={2}
                  placeholder="Branch location, experience, or verification details..."
                  value={form.notes}
                  onChange={set("notes")}
                  className="w-full text-sm rounded-xl px-4 py-3 outline-none resize-none"
                  style={{ background: "#101010", color: "#FFF8E8", border: "1px solid #2A2A2A" }}
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider mb-2" style={{ color: "#c4b89a" }}>
                    Password *
                  </label>
                  <div className="relative">
                    <input
                      type={showPassword ? "text" : "password"}
                      required
                      minLength={6}
                      placeholder="Minimum 6 characters"
                      value={form.password}
                      onChange={set("password")}
                      className="w-full text-sm rounded-xl px-4 py-3 pr-10 outline-none"
                      style={{ background: "#101010", color: "#FFF8E8", border: "1px solid #2A2A2A" }}
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 cursor-pointer"
                      style={{ color: "#8a7a5a" }}
                    >
                      {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider mb-2" style={{ color: "#c4b89a" }}>
                    Confirm Password *
                  </label>
                  <input
                    type={showPassword ? "text" : "password"}
                    required
                    minLength={6}
                    placeholder="Re-enter password"
                    value={form.confirmPassword}
                    onChange={set("confirmPassword")}
                    className="w-full text-sm rounded-xl px-4 py-3 outline-none"
                    style={{ background: "#101010", color: "#FFF8E8", border: "1px solid #2A2A2A" }}
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full mt-2 font-black py-3.5 px-4 rounded-xl text-sm uppercase tracking-wider transition-all hover:-translate-y-0.5 disabled:opacity-50 cursor-pointer"
                style={{ background: A, color: "#101010", boxShadow: "0 4px 20px rgba(232,160,32,0.3)" }}
              >
                {loading ? "Submitting Application..." : "Submit Owner Registration"}
              </button>
            </form>
          </>
        )}
      </div>
    </main>
  );
}
