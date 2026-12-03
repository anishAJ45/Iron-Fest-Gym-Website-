import { useState } from "react";
import axios from "axios";
import { useAuth } from "../../context/AuthContext";
import { Eye, EyeOff, User, Mail, Phone, Calendar, Shield } from "lucide-react";

const API = import.meta.env.VITE_API_URL || "http://localhost:5000";
const A = "#E8A020";
const CARD_BG = "#181818";
const BORDER = "#2A2A2A";

export default function AdminProfile() {
  const { user, setUser } = useAuth();
  const [form, setForm] = useState({ currentPassword: "", newPassword: "", confirmPassword: "" });
  const [showCurrent, setShowCurrent] = useState(false);
  const [showNew, setShowNew] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  async function handleChangePassword(e) {
    e.preventDefault();
    setError("");
    setSuccess("");
    if (form.newPassword !== form.confirmPassword) {
      setError("New password and confirmation do not match.");
      return;
    }
    if (form.newPassword.length < 8) {
      setError("New password must be at least 8 characters.");
      return;
    }
    setLoading(true);
    try {
      await axios.patch(`${API}/api/auth/change-password`, {
        currentPassword: form.currentPassword,
        newPassword: form.newPassword,
      }, { withCredentials: true });
      setSuccess("Password changed successfully!");
      setForm({ currentPassword: "", newPassword: "", confirmPassword: "" });
      // Clear mustChangePassword flag in local state
      if (typeof setUser === "function") {
        setUser((u) => u ? { ...u, mustChangePassword: false } : u);
      }
    } catch (err) {
      setError(err.response?.data?.error || "Failed to change password.");
    }
    setLoading(false);
  }

  const InfoRow = ({ icon: Icon, label, value }) => (
    <div className="flex items-center gap-4 py-3 border-b" style={{ borderColor: BORDER }}>
      <div className="w-9 h-9 rounded-xl flex items-center justify-center shrink-0" style={{ background: "rgba(232,160,32,0.1)" }}>
        <Icon className="w-4 h-4" style={{ color: A }} />
      </div>
      <div>
        <p className="text-[11px] font-bold uppercase tracking-wider" style={{ color: "#8a7a5a" }}>{label}</p>
        <p className="text-sm font-semibold mt-0.5" style={{ color: "#FFF8E8" }}>{value || "—"}</p>
      </div>
    </div>
  );

  return (
    <div className="max-w-2xl space-y-8">
      <div>
        <h1 className="text-2xl font-black" style={{ color: "#FFF8E8" }}>My Profile</h1>
        <p className="text-sm mt-1" style={{ color: "#8a7a5a" }}>Manage your admin account details</p>
      </div>

      {/* Profile card */}
      <div className="rounded-2xl p-6" style={{ background: CARD_BG, border: `1px solid ${BORDER}` }}>
        <div className="flex items-center gap-4 mb-6">
          <div className="w-16 h-16 rounded-2xl flex items-center justify-center font-black text-2xl" style={{ background: "rgba(232,160,32,0.15)", color: A }}>
            {user?.name?.[0]?.toUpperCase()}
          </div>
          <div>
            <p className="text-xl font-black" style={{ color: "#FFF8E8" }}>{user?.name}</p>
            <span className="inline-block mt-1 text-xs font-bold uppercase tracking-wider px-2.5 py-1 rounded-full" style={{ background: "rgba(232,160,32,0.15)", color: A }}>
              {user?.role === "SUPER_ADMIN" ? "Super Admin" : "Admin"}
            </span>
          </div>
        </div>

        <InfoRow icon={User} label="Username" value={user?.username} />
        <InfoRow icon={Mail} label="Email" value={user?.email} />
        <InfoRow icon={Phone} label="Phone" value={user?.phone} />
        <InfoRow icon={Shield} label="Role" value={user?.role === "SUPER_ADMIN" ? "Super Administrator" : "Administrator"} />
        <InfoRow icon={Calendar} label="Account Created" value={user?.createdAt ? new Date(user.createdAt).toLocaleDateString("en-IN", { year: "numeric", month: "long", day: "numeric" }) : null} />
      </div>

      {/* Change Password */}
      <div className="rounded-2xl p-6" style={{ background: CARD_BG, border: `1px solid ${BORDER}` }}>
        <h2 className="text-base font-bold mb-5" style={{ color: "#FFF8E8" }}>Change Password</h2>

        {user?.mustChangePassword && (
          <div className="mb-5 p-3 rounded-xl text-xs" style={{ background: "rgba(239,68,68,0.1)", border: "1px solid rgba(239,68,68,0.3)", color: "#fca5a5" }}>
            ⚠ You are using the default password. Please change it now before production use.
          </div>
        )}

        {error && <p className="mb-4 text-xs text-red-400 p-3 rounded-xl bg-red-500/10 border border-red-500/30">{error}</p>}
        {success && <p className="mb-4 text-xs text-green-400 p-3 rounded-xl bg-green-500/10 border border-green-500/30">{success}</p>}

        <form onSubmit={handleChangePassword} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider mb-1.5" style={{ color: "#8a7a5a" }}>Current Password</label>
            <div className="relative">
              <input
                type={showCurrent ? "text" : "password"}
                value={form.currentPassword}
                onChange={(e) => setForm((f) => ({ ...f, currentPassword: e.target.value }))}
                required
                className="w-full px-4 py-3 pr-11 rounded-xl text-sm outline-none"
                style={{ background: "#101010", border: `1px solid ${BORDER}`, color: "#FFF8E8" }}
                onFocus={(e) => { e.target.style.borderColor = A; }}
                onBlur={(e) => { e.target.style.borderColor = BORDER; }}
              />
              <button type="button" onClick={() => setShowCurrent(!showCurrent)} className="absolute right-3.5 top-1/2 -translate-y-1/2 p-1 cursor-pointer" style={{ color: "#8a7a5a" }}>
                {showCurrent ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider mb-1.5" style={{ color: "#8a7a5a" }}>New Password</label>
            <div className="relative">
              <input
                type={showNew ? "text" : "password"}
                value={form.newPassword}
                onChange={(e) => setForm((f) => ({ ...f, newPassword: e.target.value }))}
                required
                minLength={8}
                className="w-full px-4 py-3 pr-11 rounded-xl text-sm outline-none"
                style={{ background: "#101010", border: `1px solid ${BORDER}`, color: "#FFF8E8" }}
                onFocus={(e) => { e.target.style.borderColor = A; }}
                onBlur={(e) => { e.target.style.borderColor = BORDER; }}
              />
              <button type="button" onClick={() => setShowNew(!showNew)} className="absolute right-3.5 top-1/2 -translate-y-1/2 p-1 cursor-pointer" style={{ color: "#8a7a5a" }}>
                {showNew ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider mb-1.5" style={{ color: "#8a7a5a" }}>Confirm New Password</label>
            <input
              type="password"
              value={form.confirmPassword}
              onChange={(e) => setForm((f) => ({ ...f, confirmPassword: e.target.value }))}
              required
              className="w-full px-4 py-3 rounded-xl text-sm outline-none"
              style={{ background: "#101010", border: `1px solid ${BORDER}`, color: "#FFF8E8" }}
              onFocus={(e) => { e.target.style.borderColor = A; }}
              onBlur={(e) => { e.target.style.borderColor = BORDER; }}
            />
          </div>

          <button type="submit" disabled={loading} className="w-full py-3.5 rounded-xl font-black text-sm cursor-pointer disabled:opacity-50 uppercase tracking-wider" style={{ background: A, color: "#101010", boxShadow: "0 4px 20px rgba(232,160,32,0.3)" }}>
            {loading ? "Changing…" : "Change Password"}
          </button>
        </form>
      </div>
    </div>
  );
}
