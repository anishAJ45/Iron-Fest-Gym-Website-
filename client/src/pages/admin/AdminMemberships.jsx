import { useEffect, useState, useCallback } from "react";
import axios from "axios";
import { Plus, Edit2, Trash2, PowerOff, Power, Search, X, ChevronDown, ChevronUp } from "lucide-react";

const API = import.meta.env.VITE_API_URL || "http://localhost:5000";
const A = "#E8A020";
const CARD_BG = "#181818";
const BORDER = "#2A2A2A";

const memberStatusColors = {
  ACTIVE: { bg: "rgba(34,197,94,0.15)", text: "#86efac" },
  EXPIRED: { bg: "rgba(239,68,68,0.15)", text: "#fca5a5" },
  CANCELLED: { bg: "rgba(100,116,139,0.15)", text: "#94a3b8" },
};

function PlanModal({ plan, onClose, onSaved }) {
  const editing = !!plan?.id;
  const [form, setForm] = useState({
    name: plan?.name || "",
    price: plan?.price ?? "",
    annualPrice: plan?.annualPrice ?? "",
    durationDays: plan?.durationDays ?? "",
    features: (plan?.features || []).join("\n"),
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const payload = {
        name: form.name,
        price: parseInt(form.price),
        annualPrice: form.annualPrice ? parseInt(form.annualPrice) : null,
        durationDays: parseInt(form.durationDays),
        features: form.features.split("\n").map((f) => f.trim()).filter(Boolean),
      };
      if (editing) {
        await axios.patch(`${API}/api/admin/plans/${plan.id}`, payload, { withCredentials: true });
      } else {
        await axios.post(`${API}/api/admin/plans`, payload, { withCredentials: true });
      }
      onSaved();
      onClose();
    } catch (err) {
      setError(err.response?.data?.error || "Failed to save plan");
    }
    setLoading(false);
  }

  return (
    <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4" onClick={onClose}>
      <div className="rounded-2xl p-6 max-w-sm w-full" style={{ background: "#1e1e1e", border: `1px solid ${BORDER}` }} onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center justify-between mb-5">
          <h3 className="font-bold text-lg" style={{ color: "#FFF8E8" }}>{editing ? "Edit Plan" : "New Plan"}</h3>
          <button onClick={onClose} className="p-1.5 rounded-lg hover:bg-white/5 cursor-pointer"><X className="w-4 h-4" style={{ color: "#c4b89a" }} /></button>
        </div>
        {error && <p className="mb-4 text-xs text-red-400 p-3 rounded-xl bg-red-500/10 border border-red-500/30">{error}</p>}
        <form onSubmit={handleSubmit} className="space-y-3">
          {[
            { label: "Plan Name", key: "name", placeholder: "e.g. Monthly", required: true },
            { label: "Price (₹)", key: "price", placeholder: "e.g. 1500", type: "number", required: true },
            { label: "Annual Price (₹, optional)", key: "annualPrice", placeholder: "e.g. 15000", type: "number" },
            { label: "Duration (days)", key: "durationDays", placeholder: "e.g. 30", type: "number", required: true },
          ].map(({ label, key, placeholder, type = "text", required }) => (
            <div key={key}>
              <label className="block text-xs font-semibold uppercase tracking-wider mb-1.5" style={{ color: "#8a7a5a" }}>{label}</label>
              <input
                type={type}
                placeholder={placeholder}
                value={form[key]}
                onChange={(e) => setForm((f) => ({ ...f, [key]: e.target.value }))}
                required={required}
                className="w-full px-3 py-2.5 rounded-xl text-sm outline-none"
                style={{ background: "#101010", border: `1px solid ${BORDER}`, color: "#FFF8E8" }}
              />
            </div>
          ))}
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider mb-1.5" style={{ color: "#8a7a5a" }}>Features (one per line)</label>
            <textarea
              rows={4}
              placeholder="Unlimited access&#10;Personal trainer&#10;Locker room"
              value={form.features}
              onChange={(e) => setForm((f) => ({ ...f, features: e.target.value }))}
              className="w-full px-3 py-2.5 rounded-xl text-sm outline-none resize-none"
              style={{ background: "#101010", border: `1px solid ${BORDER}`, color: "#FFF8E8" }}
            />
          </div>
          <button type="submit" disabled={loading} className="w-full py-3 rounded-xl font-bold text-sm cursor-pointer disabled:opacity-50 mt-2" style={{ background: A, color: "#101010" }}>
            {loading ? "Saving…" : editing ? "Save Changes" : "Create Plan"}
          </button>
        </form>
      </div>
    </div>
  );
}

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

export default function AdminMemberships() {
  const [plans, setPlans] = useState([]);
  const [members, setMembers] = useState([]);
  const [membersTotal, setMembersTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [membersLoading, setMembersLoading] = useState(false);
  const [memberSearch, setMemberSearch] = useState("");
  const [memberStatus, setMemberStatus] = useState("ALL");
  const [memberPage, setMemberPage] = useState(1);
  const limit = 10;

  const [planModal, setPlanModal] = useState(null); // null | {} | {id,..}
  const [confirm, setConfirm] = useState(null);
  const [confirmLoading, setConfirmLoading] = useState(false);
  const [toast, setToast] = useState("");

  const showToast = (msg) => { setToast(msg); setTimeout(() => setToast(""), 3000); };

  const fetchPlans = useCallback(() => {
    axios.get(`${API}/api/admin/plans`, { withCredentials: true })
      .then((r) => setPlans(r.data.plans))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const fetchMembers = useCallback(() => {
    setMembersLoading(true);
    axios.get(`${API}/api/admin/members`, {
      params: { status: memberStatus !== "ALL" ? memberStatus : undefined, search: memberSearch || undefined, page: memberPage, limit },
      withCredentials: true,
    })
      .then((r) => { setMembers(r.data.members); setMembersTotal(r.data.total); })
      .catch(() => {})
      .finally(() => setMembersLoading(false));
  }, [memberStatus, memberSearch, memberPage]);

  useEffect(() => { fetchPlans(); }, [fetchPlans]);
  useEffect(() => { fetchMembers(); }, [fetchMembers]);

  async function handleTogglePlan(plan) {
    setConfirm({
      message: `${plan.isActive ? "Deactivate" : "Activate"} the "${plan.name}" plan?`,
      onConfirm: async () => {
        setConfirmLoading(true);
        try {
          await axios.patch(`${API}/api/admin/plans/${plan.id}/toggle-active`, { isActive: !plan.isActive }, { withCredentials: true });
          showToast(`Plan ${!plan.isActive ? "activated" : "deactivated"}`);
          fetchPlans();
        } catch (e) { showToast(e.response?.data?.error || "Failed"); }
        setConfirmLoading(false);
        setConfirm(null);
      },
    });
  }

  async function handleDeletePlan(plan) {
    setConfirm({
      message: `Permanently delete "${plan.name}"? This cannot be undone.`,
      onConfirm: async () => {
        setConfirmLoading(true);
        try {
          await axios.delete(`${API}/api/admin/plans/${plan.id}`, { withCredentials: true });
          showToast("Plan deleted");
          fetchPlans();
        } catch (e) { showToast(e.response?.data?.error || "Failed"); }
        setConfirmLoading(false);
        setConfirm(null);
      },
    });
  }

  const totalPages = Math.ceil(membersTotal / limit);

  return (
    <div className="space-y-8">
      {toast && (
        <div className="fixed top-6 right-6 z-50 px-4 py-3 rounded-xl text-sm font-semibold shadow-xl" style={{ background: "#1e1e1e", border: `1px solid ${BORDER}`, color: "#FFF8E8" }}>{toast}</div>
      )}

      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-black" style={{ color: "#FFF8E8" }}>Membership Management</h1>
          <p className="text-sm mt-1" style={{ color: "#8a7a5a" }}>Manage plans and gym memberships</p>
        </div>
        <button onClick={() => setPlanModal({})} className="flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-bold cursor-pointer" style={{ background: A, color: "#101010" }}>
          <Plus className="w-4 h-4" /> Add Plan
        </button>
      </div>

      {/* Plans grid */}
      {loading ? (
        <div className="flex justify-center py-16"><div className="w-7 h-7 rounded-full border-2 border-t-transparent animate-spin" style={{ borderColor: A, borderTopColor: "transparent" }} /></div>
      ) : plans.length === 0 ? (
        <p className="text-center py-12 text-sm" style={{ color: "#8a7a5a" }}>No plans yet. Create one above.</p>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {plans.map((p) => (
            <div key={p.id} className="rounded-2xl p-5 flex flex-col gap-3" style={{ background: CARD_BG, border: `1px solid ${p.isActive ? BORDER : "rgba(239,68,68,0.3)"}`, opacity: p.isActive ? 1 : 0.65 }}>
              <div className="flex items-start justify-between">
                <div>
                  <p className="font-bold text-base" style={{ color: "#FFF8E8" }}>{p.name}</p>
                  <p className="text-xs mt-0.5" style={{ color: "#8a7a5a" }}>{p.durationDays} days</p>
                </div>
                {!p.isActive && (
                  <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded-full" style={{ background: "rgba(239,68,68,0.15)", color: "#fca5a5" }}>Inactive</span>
                )}
              </div>
              <p className="text-2xl font-black" style={{ color: A }}>₹{p.price.toLocaleString()}</p>
              {p.features.length > 0 && (
                <ul className="space-y-1">
                  {p.features.map((f, i) => (
                    <li key={i} className="text-xs flex items-center gap-2" style={{ color: "#c4b89a" }}>
                      <span style={{ color: A }}>•</span> {f}
                    </li>
                  ))}
                </ul>
              )}
              <p className="text-xs" style={{ color: "#8a7a5a" }}>{p._count?.members ?? 0} member(s)</p>
              <div className="flex gap-2 mt-auto pt-2 border-t" style={{ borderColor: BORDER }}>
                <button onClick={() => setPlanModal(p)} className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer hover:bg-white/5" style={{ color: A }}>
                  <Edit2 className="w-3.5 h-3.5" /> Edit
                </button>
                <button onClick={() => handleTogglePlan(p)} className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer hover:bg-white/5" style={{ color: p.isActive ? "#fca5a5" : "#86efac" }}>
                  {p.isActive ? <PowerOff className="w-3.5 h-3.5" /> : <Power className="w-3.5 h-3.5" />}
                  {p.isActive ? "Deactivate" : "Activate"}
                </button>
                <button onClick={() => handleDeletePlan(p)} className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer hover:bg-red-500/10 ml-auto" style={{ color: "#ef4444" }}>
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Members section */}
      <div>
        <h2 className="text-lg font-bold mb-4" style={{ color: "#FFF8E8" }}>Gym Members</h2>
        <div className="flex flex-col sm:flex-row gap-3 mb-4">
          <div className="relative flex-1">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4" style={{ color: "#8a7a5a" }} />
            <input value={memberSearch} onChange={(e) => { setMemberSearch(e.target.value); setMemberPage(1); }}
              placeholder="Search members…" className="w-full pl-10 pr-4 py-2.5 rounded-xl text-sm outline-none"
              style={{ background: CARD_BG, border: `1px solid ${BORDER}`, color: "#FFF8E8" }} />
          </div>
          <select value={memberStatus} onChange={(e) => { setMemberStatus(e.target.value); setMemberPage(1); }}
            className="px-4 py-2.5 rounded-xl text-sm outline-none cursor-pointer"
            style={{ background: CARD_BG, border: `1px solid ${BORDER}`, color: "#FFF8E8" }}>
            <option value="ALL">All Status</option>
            <option value="ACTIVE">Active</option>
            <option value="EXPIRED">Expired</option>
            <option value="CANCELLED">Cancelled</option>
          </select>
        </div>
        <div className="rounded-2xl overflow-hidden" style={{ background: CARD_BG, border: `1px solid ${BORDER}` }}>
          {membersLoading ? (
            <div className="flex justify-center h-32 items-center"><div className="w-7 h-7 rounded-full border-2 border-t-transparent animate-spin" style={{ borderColor: A, borderTopColor: "transparent" }} /></div>
          ) : members.length === 0 ? (
            <p className="text-center py-12 text-sm" style={{ color: "#8a7a5a" }}>No members found</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead style={{ borderBottom: `1px solid ${BORDER}` }}>
                  <tr style={{ color: "#8a7a5a" }}>
                    {["Name", "Phone", "Plan", "Joined", "Expires", "Status"].map((h) => (
                      <th key={h} className="text-left px-4 py-3 text-xs font-bold uppercase tracking-wider">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y" style={{ borderColor: BORDER }}>
                  {members.map((m) => {
                    const expiry = new Date(new Date(m.joinDate).getTime() + m.plan.durationDays * 86400000);
                    const sc = memberStatusColors[m.status];
                    return (
                      <tr key={m.id} className="hover:bg-white/[0.02] transition-colors">
                        <td className="px-4 py-3 font-semibold" style={{ color: "#FFF8E8" }}>{m.name}</td>
                        <td className="px-4 py-3" style={{ color: "#c4b89a" }}>{m.phone}</td>
                        <td className="px-4 py-3 text-xs font-bold" style={{ color: A }}>{m.plan?.name}</td>
                        <td className="px-4 py-3 text-xs" style={{ color: "#8a7a5a" }}>{new Date(m.joinDate).toLocaleDateString()}</td>
                        <td className="px-4 py-3 text-xs" style={{ color: "#8a7a5a" }}>{expiry.toLocaleDateString()}</td>
                        <td className="px-4 py-3">
                          <span className="px-2 py-0.5 rounded-full text-[11px] font-bold" style={{ background: sc.bg, color: sc.text }}>{m.status}</span>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
        {totalPages > 1 && (
          <div className="flex items-center justify-between mt-4">
            <p className="text-xs" style={{ color: "#8a7a5a" }}>Showing {(memberPage - 1) * limit + 1}–{Math.min(memberPage * limit, membersTotal)} of {membersTotal}</p>
            <div className="flex gap-2">
              <button onClick={() => setMemberPage((p) => Math.max(1, p - 1))} disabled={memberPage === 1}
                className="px-3 py-1.5 rounded-lg text-xs font-semibold disabled:opacity-40 cursor-pointer" style={{ background: "#1e1e1e", border: `1px solid ${BORDER}`, color: "#c4b89a" }}>Prev</button>
              <button onClick={() => setMemberPage((p) => Math.min(totalPages, p + 1))} disabled={memberPage === totalPages}
                className="px-3 py-1.5 rounded-lg text-xs font-semibold disabled:opacity-40 cursor-pointer" style={{ background: "#1e1e1e", border: `1px solid ${BORDER}`, color: "#c4b89a" }}>Next</button>
            </div>
          </div>
        )}
      </div>

      {planModal !== null && (
        <PlanModal plan={planModal?.id ? planModal : null} onClose={() => setPlanModal(null)} onSaved={fetchPlans} />
      )}

      <ConfirmDialog
        open={!!confirm}
        message={confirm?.message}
        onConfirm={confirm?.onConfirm}
        onCancel={() => setConfirm(null)}
        loading={confirmLoading}
      />
    </div>
  );
}
