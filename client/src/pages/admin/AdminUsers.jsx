import { useEffect, useState, useCallback } from "react";
import axios from "axios";
import { Search, UserCheck, UserX, Eye, X, Phone, Mail, Calendar } from "lucide-react";

const API = import.meta.env.VITE_API_URL || "http://localhost:5000";
const A = "#E8A020";
const CARD_BG = "#181818";
const BORDER = "#2A2A2A";

function Badge({ active }) {
  return (
    <span
      className="px-2 py-0.5 rounded-full text-[11px] font-bold"
      style={active
        ? { background: "rgba(34,197,94,0.15)", color: "#86efac" }
        : { background: "rgba(239,68,68,0.15)", color: "#fca5a5" }}
    >
      {active ? "Active" : "Inactive"}
    </span>
  );
}

function ConfirmDialog({ open, message, onConfirm, onCancel, loading }) {
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4">
      <div className="rounded-2xl p-6 max-w-sm w-full" style={{ background: "#1e1e1e", border: `1px solid ${BORDER}` }}>
        <p className="text-sm mb-6" style={{ color: "#FFF8E8" }}>{message}</p>
        <div className="flex gap-3">
          <button onClick={onCancel} className="flex-1 py-2.5 rounded-xl text-sm font-semibold cursor-pointer" style={{ background: "#2A2A2A", color: "#c4b89a" }}>
            Cancel
          </button>
          <button onClick={onConfirm} disabled={loading} className="flex-1 py-2.5 rounded-xl text-sm font-bold cursor-pointer disabled:opacity-50" style={{ background: A, color: "#101010" }}>
            {loading ? "..." : "Confirm"}
          </button>
        </div>
      </div>
    </div>
  );
}

export default function AdminUsers() {
  const [users, setUsers] = useState([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("all");
  const [page, setPage] = useState(1);
  const limit = 10;

  const [viewUser, setViewUser] = useState(null);
  const [viewLoading, setViewLoading] = useState(false);
  const [confirm, setConfirm] = useState(null); // { userId, isActive }
  const [confirmLoading, setConfirmLoading] = useState(false);
  const [toast, setToast] = useState("");

  const showToast = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(""), 3000);
  };

  const fetchUsers = useCallback(() => {
    setLoading(true);
    axios.get(`${API}/api/admin/users`, {
      params: { search, status: status === "all" ? undefined : status, page, limit },
      withCredentials: true,
    })
      .then((r) => { setUsers(r.data.users); setTotal(r.data.total); })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [search, status, page]);

  useEffect(() => { fetchUsers(); }, [fetchUsers]);

  async function openView(id) {
    setViewLoading(true);
    setViewUser({ _loading: true });
    try {
      const r = await axios.get(`${API}/api/admin/users/${id}`, { withCredentials: true });
      setViewUser(r.data);
    } catch { setViewUser(null); }
    setViewLoading(false);
  }

  async function doToggle() {
    if (!confirm) return;
    setConfirmLoading(true);
    try {
      await axios.patch(`${API}/api/admin/users/${confirm.userId}/toggle-active`, { isActive: !confirm.isActive }, { withCredentials: true });
      showToast(`User ${!confirm.isActive ? "activated" : "deactivated"} successfully`);
      fetchUsers();
      if (viewUser?.user?.id === confirm.userId) {
        setViewUser((v) => v ? { ...v, user: { ...v.user, isActive: !confirm.isActive } } : v);
      }
    } catch (e) {
      showToast(e.response?.data?.error || "Failed to toggle user status");
    }
    setConfirmLoading(false);
    setConfirm(null);
  }

  const totalPages = Math.ceil(total / limit);

  return (
    <div className="space-y-6">
      {/* Toast */}
      {toast && (
        <div className="fixed top-6 right-6 z-50 px-4 py-3 rounded-xl text-sm font-semibold shadow-xl" style={{ background: "#1e1e1e", border: `1px solid ${BORDER}`, color: "#FFF8E8" }}>
          {toast}
        </div>
      )}

      {/* Header */}
      <div>
        <h1 className="text-2xl font-black" style={{ color: "#FFF8E8" }}>User Management</h1>
        <p className="text-sm mt-1" style={{ color: "#8a7a5a" }}>Manage website user accounts</p>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4" style={{ color: "#8a7a5a" }} />
          <input
            value={search}
            onChange={(e) => { setSearch(e.target.value); setPage(1); }}
            placeholder="Search by name, email, phone…"
            className="w-full pl-10 pr-4 py-2.5 rounded-xl text-sm outline-none"
            style={{ background: CARD_BG, border: `1px solid ${BORDER}`, color: "#FFF8E8" }}
          />
        </div>
        <select
          value={status}
          onChange={(e) => { setStatus(e.target.value); setPage(1); }}
          className="px-4 py-2.5 rounded-xl text-sm outline-none cursor-pointer"
          style={{ background: CARD_BG, border: `1px solid ${BORDER}`, color: "#FFF8E8" }}
        >
          <option value="all">All Status</option>
          <option value="active">Active</option>
          <option value="inactive">Inactive</option>
        </select>
      </div>

      {/* Table */}
      <div className="rounded-2xl overflow-hidden" style={{ background: CARD_BG, border: `1px solid ${BORDER}` }}>
        {loading ? (
          <div className="flex items-center justify-center h-40">
            <div className="w-7 h-7 rounded-full border-2 border-t-transparent animate-spin" style={{ borderColor: A, borderTopColor: "transparent" }} />
          </div>
        ) : users.length === 0 ? (
          <p className="text-center py-16 text-sm" style={{ color: "#8a7a5a" }}>No users found</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead style={{ borderBottom: `1px solid ${BORDER}` }}>
                <tr style={{ color: "#8a7a5a" }}>
                  {["Name", "Email", "Phone", "Status", "Joined", "Actions"].map((h) => (
                    <th key={h} className="text-left px-4 py-3 text-xs font-bold uppercase tracking-wider">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y" style={{ borderColor: BORDER }}>
                {users.map((u) => (
                  <tr key={u.id} className="hover:bg-white/[0.02] transition-colors">
                    <td className="px-4 py-3 font-semibold" style={{ color: "#FFF8E8" }}>{u.name}</td>
                    <td className="px-4 py-3" style={{ color: "#c4b89a" }}>{u.email}</td>
                    <td className="px-4 py-3" style={{ color: "#c4b89a" }}>{u.phone || "—"}</td>
                    <td className="px-4 py-3"><Badge active={u.isActive} /></td>
                    <td className="px-4 py-3 text-xs" style={{ color: "#8a7a5a" }}>{new Date(u.createdAt).toLocaleDateString()}</td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        <button onClick={() => openView(u.id)} className="p-1.5 rounded-lg hover:bg-white/5 cursor-pointer" title="View profile">
                          <Eye className="w-4 h-4" style={{ color: A }} />
                        </button>
                        <button
                          onClick={() => setConfirm({ userId: u.id, isActive: u.isActive })}
                          className="p-1.5 rounded-lg hover:bg-white/5 cursor-pointer"
                          title={u.isActive ? "Deactivate" : "Activate"}
                        >
                          {u.isActive
                            ? <UserX className="w-4 h-4 text-red-400" />
                            : <UserCheck className="w-4 h-4 text-green-400" />}
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex items-center justify-between">
          <p className="text-xs" style={{ color: "#8a7a5a" }}>
            Showing {(page - 1) * limit + 1}–{Math.min(page * limit, total)} of {total}
          </p>
          <div className="flex gap-2">
            <button onClick={() => setPage((p) => Math.max(1, p - 1))} disabled={page === 1}
              className="px-3 py-1.5 rounded-lg text-xs font-semibold disabled:opacity-40 cursor-pointer"
              style={{ background: "#1e1e1e", border: `1px solid ${BORDER}`, color: "#c4b89a" }}>
              Prev
            </button>
            <button onClick={() => setPage((p) => Math.min(totalPages, p + 1))} disabled={page === totalPages}
              className="px-3 py-1.5 rounded-lg text-xs font-semibold disabled:opacity-40 cursor-pointer"
              style={{ background: "#1e1e1e", border: `1px solid ${BORDER}`, color: "#c4b89a" }}>
              Next
            </button>
          </div>
        </div>
      )}

      {/* View Modal */}
      {viewUser && (
        <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4" onClick={() => setViewUser(null)}>
          <div className="rounded-2xl p-6 max-w-md w-full max-h-[90vh] overflow-y-auto" style={{ background: "#1e1e1e", border: `1px solid ${BORDER}` }} onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between mb-5">
              <h3 className="font-bold text-lg" style={{ color: "#FFF8E8" }}>User Profile</h3>
              <button onClick={() => setViewUser(null)} className="p-1.5 rounded-lg hover:bg-white/5 cursor-pointer"><X className="w-4 h-4" style={{ color: "#c4b89a" }} /></button>
            </div>
            {viewUser._loading ? (
              <div className="flex justify-center py-8">
                <div className="w-6 h-6 rounded-full border-2 border-t-transparent animate-spin" style={{ borderColor: A, borderTopColor: "transparent" }} />
              </div>
            ) : (
              <div className="space-y-4">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-full flex items-center justify-center font-black text-lg" style={{ background: "rgba(232,160,32,0.15)", color: A }}>
                    {viewUser.user?.name?.[0]?.toUpperCase()}
                  </div>
                  <div>
                    <p className="font-bold" style={{ color: "#FFF8E8" }}>{viewUser.user?.name}</p>
                    <Badge active={viewUser.user?.isActive} />
                  </div>
                </div>
                {[
                  { icon: Mail, val: viewUser.user?.email },
                  { icon: Phone, val: viewUser.user?.phone || "Not provided" },
                  { icon: Calendar, val: `Joined ${new Date(viewUser.user?.createdAt).toLocaleDateString()}` },
                ].map(({ icon: Icon, val }, i) => (
                  <div key={i} className="flex items-center gap-3">
                    <Icon className="w-4 h-4 shrink-0" style={{ color: "#8a7a5a" }} />
                    <span className="text-sm" style={{ color: "#c4b89a" }}>{val}</span>
                  </div>
                ))}

                {viewUser.member && (
                  <div className="mt-4 p-4 rounded-xl" style={{ background: "#101010", border: `1px solid ${BORDER}` }}>
                    <p className="text-xs font-bold uppercase tracking-wider mb-3" style={{ color: "#8a7a5a" }}>Gym Membership</p>
                    <p className="text-sm font-semibold" style={{ color: "#FFF8E8" }}>{viewUser.member.plan?.name}</p>
                    <p className="text-xs mt-1" style={{ color: "#8a7a5a" }}>
                      Joined: {new Date(viewUser.member.joinDate).toLocaleDateString()} ·{" "}
                      Status: <span style={{ color: viewUser.member.status === "ACTIVE" ? "#86efac" : "#fca5a5" }}>{viewUser.member.status}</span>
                    </p>
                  </div>
                )}

                <button
                  onClick={() => { setViewUser(null); setConfirm({ userId: viewUser.user.id, isActive: viewUser.user.isActive }); }}
                  className="w-full mt-2 py-2.5 rounded-xl text-sm font-bold cursor-pointer"
                  style={viewUser.user?.isActive
                    ? { background: "rgba(239,68,68,0.1)", color: "#fca5a5", border: "1px solid rgba(239,68,68,0.3)" }
                    : { background: "rgba(34,197,94,0.1)", color: "#86efac", border: "1px solid rgba(34,197,94,0.3)" }}
                >
                  {viewUser.user?.isActive ? "Deactivate Account" : "Activate Account"}
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Confirm dialog */}
      <ConfirmDialog
        open={!!confirm}
        message={`Are you sure you want to ${confirm?.isActive ? "deactivate" : "activate"} this user account?`}
        onConfirm={doToggle}
        onCancel={() => setConfirm(null)}
        loading={confirmLoading}
      />
    </div>
  );
}
