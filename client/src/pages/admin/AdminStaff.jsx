import { useEffect, useState, useCallback } from "react";
import { Link } from "react-router-dom";
import axios from "axios";
import { useAuth } from "../../context/AuthContext";
import { Plus, PowerOff, Power, Trash2, X, Shield, User, ArrowRight } from "lucide-react";

const API = import.meta.env.VITE_API_URL || "http://localhost:5000";
const A = "#E8A020";
const CARD_BG = "#181818";
const BORDER = "#2A2A2A";

function ConfirmDialog({ open, message, onConfirm, onCancel, loading }) {
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4">
      <div className="rounded-2xl p-6 max-w-sm w-full" style={{ background: "#1e1e1e", border: `1px solid ${BORDER}` }}>
        <p className="text-sm mb-6" style={{ color: "#FFF8E8" }}>{message}</p>
        <div className="flex gap-3">
          <button onClick={onCancel} className="flex-1 py-2.5 rounded-xl text-sm font-semibold cursor-pointer" style={{ background: "#2A2A2A", color: "#c4b89a" }}>Cancel</button>
          <button onClick={onConfirm} disabled={loading} className="flex-1 py-2.5 rounded-xl text-sm font-bold cursor-pointer disabled:opacity-50" style={{ background: A, color: "#101010" }}>
            {loading ? "..." : "Confirm"}
          </button>
        </div>
      </div>
    </div>
  );
}

function InviteModal({ onClose, onInvited }) {
  const [form, setForm] = useState({ name: "", email: "", phone: "", username: "", password: "" });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      await axios.post(`${API}/api/admin/admins/invite`, form, { withCredentials: true });
      onInvited();
      onClose();
    } catch (err) {
      setError(err.response?.data?.error || "Failed to invite admin");
    }
    setLoading(false);
  }

  return (
    <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4" onClick={onClose}>
      <div className="rounded-2xl p-6 max-w-sm w-full" style={{ background: "#1e1e1e", border: `1px solid ${BORDER}` }} onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center justify-between mb-5">
          <h3 className="font-bold text-lg" style={{ color: "#FFF8E8" }}>Invite Admin</h3>
          <button onClick={onClose} className="p-1.5 rounded-lg hover:bg-white/5 cursor-pointer"><X className="w-4 h-4" style={{ color: "#c4b89a" }} /></button>
        </div>
        {error && <p className="mb-4 text-xs text-red-400 p-3 rounded-xl bg-red-500/10 border border-red-500/30">{error}</p>}
        <form onSubmit={handleSubmit} className="space-y-3">
          {[
            { label: "Full Name", key: "name", required: true },
            { label: "Email", key: "email", type: "email", required: true },
            { label: "Phone (optional)", key: "phone" },
            { label: "Username (optional)", key: "username" },
            { label: "Temporary Password", key: "password", type: "password", required: true },
          ].map(({ label, key, type = "text", required }) => (
            <div key={key}>
              <label className="block text-xs font-semibold uppercase tracking-wider mb-1.5" style={{ color: "#8a7a5a" }}>{label}</label>
              <input
                type={type}
                value={form[key]}
                onChange={(e) => setForm((f) => ({ ...f, [key]: e.target.value }))}
                required={required}
                className="w-full px-3 py-2.5 rounded-xl text-sm outline-none"
                style={{ background: "#101010", border: `1px solid ${BORDER}`, color: "#FFF8E8" }}
              />
            </div>
          ))}
          <p className="text-xs" style={{ color: "#8a7a5a" }}>The new admin will be required to change their password on first login.</p>
          <button type="submit" disabled={loading} className="w-full py-3 rounded-xl font-bold text-sm cursor-pointer disabled:opacity-50 mt-2" style={{ background: A, color: "#101010" }}>
            {loading ? "Inviting…" : "Send Invite"}
          </button>
        </form>
      </div>
    </div>
  );
}

export default function AdminStaff() {
  const { user } = useAuth();
  const isSuperAdmin = user?.role === "SUPER_ADMIN";

  const [owners, setOwners] = useState([]);
  const [admins, setAdmins] = useState([]);
  const [loading, setLoading] = useState(true);
  const [inviteOpen, setInviteOpen] = useState(false);
  const [confirm, setConfirm] = useState(null);
  const [confirmLoading, setConfirmLoading] = useState(false);
  const [toast, setToast] = useState("");

  const showToast = (msg) => { setToast(msg); setTimeout(() => setToast(""), 3000); };

  const fetchData = useCallback(() => {
    Promise.all([
      axios.get(`${API}/api/admin/owners?status=ALL`, { withCredentials: true }),
      axios.get(`${API}/api/admin/admins`, { withCredentials: true }),
    ])
      .then(([ownerRes, adminRes]) => {
        setOwners(ownerRes.data.owners || []);
        setAdmins(adminRes.data.admins || []);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => { fetchData(); }, [fetchData]);

  async function handleToggleAdmin(admin) {
    setConfirm({
      message: `${admin.isActive ? "Deactivate" : "Activate"} admin account for ${admin.name}?`,
      onConfirm: async () => {
        setConfirmLoading(true);
        try {
          await axios.patch(`${API}/api/admin/admins/${admin.id}/toggle-active`, { isActive: !admin.isActive }, { withCredentials: true });
          showToast(`Admin ${!admin.isActive ? "activated" : "deactivated"}`);
          fetchData();
        } catch (e) { showToast(e.response?.data?.error || "Failed"); }
        setConfirmLoading(false);
        setConfirm(null);
      },
    });
  }

  async function handleDeleteAdmin(admin) {
    setConfirm({
      message: `Permanently delete admin account for ${admin.name}? This cannot be undone.`,
      onConfirm: async () => {
        setConfirmLoading(true);
        try {
          await axios.delete(`${API}/api/admin/admins/${admin.id}`, { withCredentials: true });
          showToast("Admin deleted");
          fetchData();
        } catch (e) { showToast(e.response?.data?.error || "Failed"); }
        setConfirmLoading(false);
        setConfirm(null);
      },
    });
  }

  const approvalColors = {
    APPROVED: { bg: "rgba(34,197,94,0.15)", text: "#86efac" },
    PENDING: { bg: "rgba(234,179,8,0.15)", text: "#fde047" },
    REJECTED: { bg: "rgba(239,68,68,0.15)", text: "#fca5a5" },
  };

  return (
    <div className="space-y-8">
      {toast && (
        <div className="fixed top-6 right-6 z-50 px-4 py-3 rounded-xl text-sm font-semibold shadow-xl" style={{ background: "#1e1e1e", border: `1px solid ${BORDER}`, color: "#FFF8E8" }}>{toast}</div>
      )}

      <div>
        <h1 className="text-2xl font-black" style={{ color: "#FFF8E8" }}>Owner / Staff Management</h1>
        <p className="text-sm mt-1" style={{ color: "#8a7a5a" }}>Manage gym owners and admin accounts</p>
      </div>

      {loading ? (
        <div className="flex justify-center py-16"><div className="w-7 h-7 rounded-full border-2 border-t-transparent animate-spin" style={{ borderColor: A, borderTopColor: "transparent" }} /></div>
      ) : (
        <>
          {/* Owner Approval quick link */}
          <Link to="/admin/approvals"
            className="flex items-center justify-between p-4 rounded-2xl hover:scale-[1.01] transition-transform"
            style={{ background: "rgba(232,160,32,0.08)", border: "1px solid rgba(232,160,32,0.25)" }}>
            <div>
              <p className="font-bold" style={{ color: "#FFF8E8" }}>Owner Approval Queue</p>
              <p className="text-xs mt-0.5" style={{ color: "#8a7a5a" }}>Review pending owner registration applications</p>
            </div>
            <ArrowRight className="w-5 h-5 shrink-0" style={{ color: A }} />
          </Link>

          {/* Owner Accounts */}
          <div>
            <h2 className="text-lg font-bold mb-4" style={{ color: "#FFF8E8" }}>Gym Owners</h2>
            {owners.length === 0 ? (
              <p className="text-sm" style={{ color: "#8a7a5a" }}>No owner accounts yet.</p>
            ) : (
              <div className="rounded-2xl overflow-hidden" style={{ background: CARD_BG, border: `1px solid ${BORDER}` }}>
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead style={{ borderBottom: `1px solid ${BORDER}` }}>
                      <tr style={{ color: "#8a7a5a" }}>
                        {["Name", "Email", "Gym", "Approval", "Active", "Registered"].map((h) => (
                          <th key={h} className="text-left px-4 py-3 text-xs font-bold uppercase tracking-wider">{h}</th>
                        ))}
                      </tr>
                    </thead>
                    <tbody className="divide-y" style={{ borderColor: BORDER }}>
                      {owners.map((o) => {
                        const ac = approvalColors[o.approvalStatus] || approvalColors.PENDING;
                        return (
                          <tr key={o.id} className="hover:bg-white/[0.02]">
                            <td className="px-4 py-3 font-semibold" style={{ color: "#FFF8E8" }}>{o.name}</td>
                            <td className="px-4 py-3 text-xs" style={{ color: "#c4b89a" }}>{o.email}</td>
                            <td className="px-4 py-3 text-xs" style={{ color: "#c4b89a" }}>{o.gymName || "—"}</td>
                            <td className="px-4 py-3">
                              <span className="px-2 py-0.5 rounded-full text-[11px] font-bold" style={{ background: ac.bg, color: ac.text }}>{o.approvalStatus}</span>
                            </td>
                            <td className="px-4 py-3">
                              <span className="px-2 py-0.5 rounded-full text-[11px] font-bold" style={o.isActive ? { background: "rgba(34,197,94,0.15)", color: "#86efac" } : { background: "rgba(239,68,68,0.15)", color: "#fca5a5" }}>
                                {o.isActive ? "Yes" : "No"}
                              </span>
                            </td>
                            <td className="px-4 py-3 text-xs" style={{ color: "#8a7a5a" }}>{new Date(o.createdAt).toLocaleDateString()}</td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </div>

          {/* Admin Accounts */}
          <div>
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-bold" style={{ color: "#FFF8E8" }}>Admin Accounts</h2>
              {isSuperAdmin && (
                <button onClick={() => setInviteOpen(true)} className="flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-bold cursor-pointer" style={{ background: A, color: "#101010" }}>
                  <Plus className="w-4 h-4" /> Invite Admin
                </button>
              )}
            </div>
            {admins.length === 0 ? (
              <p className="text-sm" style={{ color: "#8a7a5a" }}>No admin accounts.</p>
            ) : (
              <div className="rounded-2xl overflow-hidden" style={{ background: CARD_BG, border: `1px solid ${BORDER}` }}>
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead style={{ borderBottom: `1px solid ${BORDER}` }}>
                      <tr style={{ color: "#8a7a5a" }}>
                        {["Name", "Email", "Role", "Status", "Created", ...(isSuperAdmin ? ["Actions"] : [])].map((h) => (
                          <th key={h} className="text-left px-4 py-3 text-xs font-bold uppercase tracking-wider">{h}</th>
                        ))}
                      </tr>
                    </thead>
                    <tbody className="divide-y" style={{ borderColor: BORDER }}>
                      {admins.map((a) => (
                        <tr key={a.id} className="hover:bg-white/[0.02]">
                          <td className="px-4 py-3 font-semibold" style={{ color: "#FFF8E8" }}>{a.name}</td>
                          <td className="px-4 py-3 text-xs" style={{ color: "#c4b89a" }}>{a.email}</td>
                          <td className="px-4 py-3">
                            <span className="px-2 py-0.5 rounded-full text-[11px] font-bold" style={{ background: a.role === "SUPER_ADMIN" ? "rgba(232,160,32,0.15)" : "rgba(168,85,247,0.15)", color: a.role === "SUPER_ADMIN" ? A : "#c084fc" }}>
                              {a.role === "SUPER_ADMIN" ? "Super Admin" : "Admin"}
                            </span>
                          </td>
                          <td className="px-4 py-3">
                            <span className="px-2 py-0.5 rounded-full text-[11px] font-bold" style={a.isActive ? { background: "rgba(34,197,94,0.15)", color: "#86efac" } : { background: "rgba(239,68,68,0.15)", color: "#fca5a5" }}>
                              {a.isActive ? "Active" : "Inactive"}
                            </span>
                          </td>
                          <td className="px-4 py-3 text-xs" style={{ color: "#8a7a5a" }}>{new Date(a.createdAt).toLocaleDateString()}</td>
                          {isSuperAdmin && (
                            <td className="px-4 py-3">
                              {a.role !== "SUPER_ADMIN" && (
                                <div className="flex items-center gap-2">
                                  <button onClick={() => handleToggleAdmin(a)} className="p-1.5 rounded-lg hover:bg-white/5 cursor-pointer">
                                    {a.isActive ? <PowerOff className="w-4 h-4 text-red-400" /> : <Power className="w-4 h-4 text-green-400" />}
                                  </button>
                                  <button onClick={() => handleDeleteAdmin(a)} className="p-1.5 rounded-lg hover:bg-red-500/10 cursor-pointer">
                                    <Trash2 className="w-4 h-4 text-red-400" />
                                  </button>
                                </div>
                              )}
                            </td>
                          )}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </div>
        </>
      )}

      {inviteOpen && <InviteModal onClose={() => setInviteOpen(false)} onInvited={fetchData} />}
      <ConfirmDialog open={!!confirm} message={confirm?.message} onConfirm={confirm?.onConfirm} onCancel={() => setConfirm(null)} loading={confirmLoading} />
    </div>
  );
}
