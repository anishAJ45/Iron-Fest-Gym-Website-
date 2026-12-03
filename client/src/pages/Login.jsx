import { useState, useEffect } from "react";
import { useNavigate, Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import RoleSelection from "../components/RoleSelection";
import { Eye, EyeOff, X, ShieldCheck } from "lucide-react";

const A = "#E8A020";

export default function Login({ adminMode = false }) {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [selectedRole, setSelectedRole] = useState(adminMode ? "ADMIN" : "USER");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    setSelectedRole(adminMode ? "ADMIN" : "USER");
    document.title = adminMode ? "Admin Sign In | IronForge" : "Sign In | IronForge";
  }, [adminMode]);

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const user = await login(email, password, selectedRole);
      const role = user.role === "VISITOR" ? "USER" : user.role;
      if (role === "OWNER") navigate("/owner");
      else if (role === "ADMIN" || role === "SUPER_ADMIN") navigate("/admin/dashboard");
      else navigate("/dashboard");
    } catch (err) {
      setError(err.response?.data?.error || "Invalid email or password");
    } finally {
      setLoading(false);
    }
  }

  const handleClose = () => navigate("/");

  return (
    <div
      onClick={handleClose}
      className="fixed inset-0 z-50 overflow-y-auto bg-black/70 backdrop-blur-sm flex items-center justify-center p-3 sm:p-6 lg:p-10"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="relative w-full max-w-5xl rounded-[28px] shadow-2xl overflow-hidden grid grid-cols-1 lg:grid-cols-12 min-h-[600px] my-auto"
        style={{ background: "#181818", border: "1px solid #2A2A2A" }}
      >
        {/* Close Button */}
        <button
          onClick={handleClose}
          aria-label="Close modal"
          className="absolute top-4 right-4 z-20 w-9 h-9 rounded-full flex items-center justify-center transition-all duration-200 cursor-pointer"
          style={{ background: "#222222", border: "1px solid #333333", color: "#c4b89a" }}
          onMouseEnter={(e) => { e.currentTarget.style.background = A; e.currentTarget.style.color = "#101010"; }}
          onMouseLeave={(e) => { e.currentTarget.style.background = "#222222"; e.currentTarget.style.color = "#c4b89a"; }}
        >
          <X className="w-4 h-4" />
        </button>

        {/* Left Banner */}
        <div className="lg:col-span-5 p-3 sm:p-4 md:p-5 flex flex-col">
          <div
            className="relative w-full h-56 lg:h-full rounded-[22px] overflow-hidden p-6 sm:p-7 flex flex-col justify-between"
            style={{
              background: "linear-gradient(145deg, #221c12 0%, #141414 55%, #0d0d0d 100%)",
              border: "1px solid rgba(232,160,32,0.25)",
            }}
          >
            <div className="absolute -top-12 -right-12 w-64 h-64 rounded-full blur-3xl pointer-events-none"
              style={{ background: "rgba(232,160,32,0.14)" }} />
            <div className="absolute -bottom-12 -left-12 w-64 h-64 rounded-full blur-3xl pointer-events-none"
              style={{ background: "rgba(245,208,128,0.08)" }} />

            <div className="relative z-10 flex items-center justify-between">
              <Link to="/" className="flex items-center">
                <span className="font-display text-2xl tracking-widest font-black" style={{ color: "#FFF8E8" }}>
                  IRON<span style={{ color: A }}>FORGE</span>
                </span>
              </Link>
              <Link
                to="/"
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-medium tracking-wide transition-all"
                style={{ background: "rgba(255,248,232,0.08)", border: "1px solid rgba(255,248,232,0.15)", color: "#FFF8E8" }}
              >
                <span>Back to website</span>
                <span>→</span>
              </Link>
            </div>

            <div className="relative z-10 pt-8">
              <h3 className="text-2xl sm:text-3xl font-bold tracking-tight leading-tight" style={{ color: "#FFF8E8" }}>
                Forging Strength,
                <br />
                <span style={{ color: "#c4b89a", fontWeight: 400 }}>Defining Excellence</span>
              </h3>
              <div className="flex items-center gap-2 mt-5">
                <span className="w-8 h-1 rounded-full" style={{ background: A }} />
                <span className="w-8 h-1 rounded-full" style={{ background: "rgba(232,160,32,0.25)" }} />
                <span className="w-8 h-1 rounded-full" style={{ background: "rgba(232,160,32,0.25)" }} />
              </div>
            </div>
          </div>
        </div>

        {/* Right Form */}
        <div className="lg:col-span-7 p-6 sm:p-10 lg:p-12 flex flex-col justify-center" style={{ background: "#181818" }}>
          <div className="max-w-md w-full mx-auto">
            <div className="mb-6">
              {adminMode ? (
                <>
                  <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full mb-3"
                    style={{ background: "rgba(232,160,32,0.12)", border: "1px solid rgba(232,160,32,0.35)" }}>
                    <ShieldCheck className="w-3.5 h-3.5" style={{ color: A }} />
                    <span className="text-[11px] font-bold uppercase tracking-wider" style={{ color: A }}>
                      Admin Portal
                    </span>
                  </div>
                  <h2 className="text-3xl sm:text-4xl font-bold tracking-tight" style={{ color: "#FFF8E8" }}>
                    Admin Sign In
                  </h2>
                  <p className="text-sm mt-2" style={{ color: "#8a7a5a" }}>
                    Sign in with your administrator credentials to manage Owner approvals.
                  </p>
                </>
              ) : (
                <>
                  <h2 className="text-3xl sm:text-4xl font-bold tracking-tight" style={{ color: "#FFF8E8" }}>
                    Welcome back
                  </h2>
                  <p className="text-sm mt-2" style={{ color: "#8a7a5a" }}>
                    {selectedRole === "OWNER" ? (
                      <>
                        Don't have an Owner account?{" "}
                        <Link to="/owner-register" className="hover:underline font-semibold" style={{ color: A }}>
                          Apply for one
                        </Link>
                      </>
                    ) : (
                      <>
                        Don't have a User account?{" "}
                        <Link to="/register" className="hover:underline font-semibold" style={{ color: A }}>
                          Create an account
                        </Link>
                      </>
                    )}
                  </p>
                </>
              )}
            </div>

            {/* Role Selector (User / Owner only; Admin uses /admin/login) */}
            {!adminMode && (
              <RoleSelection
                selectedRole={selectedRole}
                onChange={(r) => {
                  setSelectedRole(r);
                  setError("");
                }}
              />
            )}

            {error && (
              <div className="mb-5 p-3.5 rounded-xl bg-red-500/10 border border-red-500/30 text-red-300 text-xs sm:text-sm">
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold tracking-wider uppercase mb-2" style={{ color: "#c4b89a" }}>
                  {adminMode ? "Username or Email" : "Email address"}
                </label>
                <input
                  type={adminMode ? "text" : "email"}
                  placeholder={adminMode ? "superadmin" : "name@example.com"}
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  className="w-full text-sm rounded-xl px-4 py-3.5 outline-none transition-all"
                  style={{ background: "#101010", color: "#FFF8E8", border: "1px solid #2A2A2A" }}
                  onFocus={(e) => { e.target.style.borderColor = A; }}
                  onBlur={(e) => { e.target.style.borderColor = "#2A2A2A"; }}
                />
              </div>

              <div>
                <div className="flex items-center justify-between mb-2">
                  <label className="block text-xs font-semibold tracking-wider uppercase" style={{ color: "#c4b89a" }}>
                    Password
                  </label>
                </div>
                <div className="relative">
                  <input
                    type={showPassword ? "text" : "password"}
                    placeholder="Enter your password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                    className="w-full text-sm rounded-xl px-4 py-3.5 pr-11 outline-none transition-all"
                    style={{ background: "#101010", color: "#FFF8E8", border: "1px solid #2A2A2A" }}
                    onFocus={(e) => { e.target.style.borderColor = A; }}
                    onBlur={(e) => { e.target.style.borderColor = "#2A2A2A"; }}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    aria-label={showPassword ? "Hide password" : "Show password"}
                    className="absolute right-3.5 top-1/2 -translate-y-1/2 p-1 cursor-pointer"
                    style={{ color: "#8a7a5a" }}
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <div className="flex items-center gap-2.5 pt-1">
                <input
                  type="checkbox"
                  id="remember"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                  className="w-4 h-4 rounded cursor-pointer accent-[#E8A020]"
                />
                <label htmlFor="remember" className="text-xs cursor-pointer select-none" style={{ color: "#c4b89a" }}>
                  Remember me for 30 days
                </label>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full mt-2 font-black py-3.5 px-4 rounded-xl text-sm transition-all duration-200 hover:-translate-y-0.5 active:translate-y-0 disabled:opacity-50 cursor-pointer uppercase tracking-wider"
                style={{ background: A, color: "#101010", boxShadow: "0 4px 20px rgba(232,160,32,0.3)" }}
              >
                {loading
                  ? "Signing in..."
                  : `Sign in as ${selectedRole.charAt(0) + selectedRole.slice(1).toLowerCase()}`}
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}
