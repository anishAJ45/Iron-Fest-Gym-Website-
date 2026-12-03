import { useEffect, useState } from "react";
import api from "../../api/axios";
import { Check, X, Eye, Clock, CheckCircle2, XCircle } from "lucide-react";

const TABS = [
  { id: "PENDING", label: "Pending" },
  { id: "APPROVED", label: "Approved" },
  { id: "REJECTED", label: "Rejected" },
  { id: "ALL", label: "All History" },
];

export default function OwnerApproval() {
  const [tab, setTab] = useState("PENDING");
  const [owners, setOwners] = useState([]);
  const [counts, setCounts] = useState({ pending: 0, approved: 0, rejected: 0, total: 0 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [selectedOwner, setSelectedOwner] = useState(null);
  const [rejectTarget, setRejectTarget] = useState(null);
  const [rejectionReason, setRejectionReason] = useState("");
  const [actionLoading, setActionLoading] = useState(false);

  async function fetchOwners(status = tab) {
    setLoading(true);
    setError("");
    try {
      const res = await api.get(`/admin/owners?status=${status}`);
      setOwners(res.data.owners || []);
      setCounts(res.data.counts || {});
    } catch (err) {
      setError(err.response?.data?.error || "Failed to load owner applications");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    document.title = "Owner Approvals | Admin";
    fetchOwners(tab);
  }, [tab]);

  async function handleApprove(owner) {
    setActionLoading(true);
    setError("");
    try {
      await api.patch(`/admin/owners/${owner.id}/approve`);
      await fetchOwners(tab);
      if (selectedOwner?.id === owner.id) setSelectedOwner(null);
    } catch (err) {
      setError(err.response?.data?.error || "Approval failed");
    } finally {
      setActionLoading(false);
    }
  }

  async function handleRejectSubmit(e) {
    e.preventDefault();
    if (!rejectTarget || !rejectionReason.trim()) return;
    setActionLoading(true);
    setError("");
    try {
      await api.patch(`/admin/owners/${rejectTarget.id}/reject`, {
        rejectionReason: rejectionReason.trim(),
      });
      setRejectTarget(null);
      setRejectionReason("");
      await fetchOwners(tab);
    } catch (err) {
      setError(err.response?.data?.error || "Rejection failed");
    } finally {
      setActionLoading(false);
    }
  }

  const badge = (status) => {
    if (status === "PENDING") {
      return (
        <span className="inline-flex items-center gap-1 text-[10px] font-black uppercase px-2.5 py-1 rounded-full"
          style={{ background: "rgba(232,160,32,0.15)", color: "#E8A020" }}>
          <Clock className="w-3 h-3" /> Pending
        </span>
      );
    }
    if (status === "APPROVED") {
      return (
        <span className="inline-flex items-center gap-1 text-[10px] font-black uppercase px-2.5 py-1 rounded-full bg-emerald-500/15 text-emerald-400">
          <CheckCircle2 className="w-3 h-3" /> Approved
        </span>
      );
    }
    return (
      <span className="inline-flex items-center gap-1 text-[10px] font-black uppercase px-2.5 py-1 rounded-full bg-red-500/15 text-red-400">
        <XCircle className="w-3 h-3" /> Rejected
      </span>
    );
  };

  return (
    <div>
      <div className="mb-6">
        <p className="text-xs font-bold uppercase tracking-[0.2em]" style={{ color: "#E8A020" }}>
          Owner Approval Management
        </p>
        <h1 className="text-2xl md:text-3xl font-black font-display tracking-wide mt-1">
          OWNER APPLICATIONS & HISTORY
        </h1>
      </div>

      {/* Filter Tabs */}
      <div className="inline-flex flex-wrap gap-1.5 p-1.5 rounded-xl mb-6" style={{ background: "#181818", border: "1px solid #2A2A2A" }}>
        {TABS.map((t) => {
          const count =
            t.id === "PENDING" ? counts.pending :
            t.id === "APPROVED" ? counts.approved :
            t.id === "REJECTED" ? counts.rejected : counts.total;
          const active = tab === t.id;
          return (
            <button
              key={t.id}
              onClick={() => setTab(t.id)}
              className="px-4 py-2 rounded-lg text-xs font-bold uppercase tracking-wider transition-all cursor-pointer"
              style={active ? { background: "#E8A020", color: "#101010" } : { color: "#c4b89a" }}
            >
              {t.label} ({count ?? 0})
            </button>
          );
        })}
      </div>

      {error && (
        <div className="mb-4 p-3.5 rounded-xl bg-red-500/10 border border-red-500/30 text-red-300 text-xs">
          {error}
        </div>
      )}

      {/* Applications Table */}
      <div className="rounded-2xl overflow-hidden" style={{ background: "#181818", border: "1px solid #2A2A2A" }}>
        {loading ? (
          <div className="p-8 text-center text-sm" style={{ color: "#8a7a5a" }}>Loading applications...</div>
        ) : owners.length === 0 ? (
          <div className="p-8 text-center text-sm" style={{ color: "#8a7a5a" }}>
            No owner applications in this category.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="text-[11px] uppercase tracking-wider" style={{ background: "#141414", color: "#8a7a5a" }}>
                <tr>
                  <th className="px-5 py-3.5">Applicant</th>
                  <th className="px-5 py-3.5">Phone / Gym</th>
                  <th className="px-5 py-3.5">Status</th>
                  <th className="px-5 py-3.5">Submitted</th>
                  <th className="px-5 py-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#2A2A2A]">
                {owners.map((owner) => (
                  <tr key={owner.id} className="hover:bg-white/[0.02]">
                    <td className="px-5 py-4">
                      <p className="font-semibold" style={{ color: "#FFF8E8" }}>{owner.name}</p>
                      <p className="text-xs" style={{ color: "#8a7a5a" }}>{owner.email}</p>
                    </td>
                    <td className="px-5 py-4">
                      <p className="text-xs" style={{ color: "#c4b89a" }}>{owner.phone || "—"}</p>
                      {owner.gymName && (
                        <p className="text-xs font-medium" style={{ color: "#8a7a5a" }}>{owner.gymName}</p>
                      )}
                    </td>
                    <td className="px-5 py-4">
                      {badge(owner.approvalStatus)}
                      {owner.rejectionReason && (
                        <p className="text-[11px] text-red-400 mt-1 max-w-xs truncate" title={owner.rejectionReason}>
                          Reason: {owner.rejectionReason}
                        </p>
                      )}
                    </td>
                    <td className="px-5 py-4 text-xs" style={{ color: "#8a7a5a" }}>
                      {new Date(owner.createdAt).toLocaleDateString()}
                    </td>
                    <td className="px-5 py-4 text-right">
                      <div className="inline-flex items-center gap-2">
                        <button
                          onClick={() => setSelectedOwner(owner)}
                          className="p-2 rounded-lg border border-[#2A2A2A] hover:border-[#E8A020] text-xs cursor-pointer"
                          title="View Details"
                        >
                          <Eye className="w-4 h-4" />
                        </button>
                        {owner.approvalStatus === "PENDING" && (
                          <>
                            <button
                              disabled={actionLoading}
                              onClick={() => handleApprove(owner)}
                              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-bold bg-emerald-500/20 text-emerald-300 hover:bg-emerald-500/30 border border-emerald-500/30 cursor-pointer disabled:opacity-50"
                            >
                              <Check className="w-3.5 h-3.5" /> Approve
                            </button>
                            <button
                              disabled={actionLoading}
                              onClick={() => {
                                setRejectTarget(owner);
                                setRejectionReason("");
                              }}
                              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-bold bg-red-500/20 text-red-300 hover:bg-red-500/30 border border-red-500/30 cursor-pointer disabled:opacity-50"
                            >
                              <X className="w-3.5 h-3.5" /> Reject
                            </button>
                          </>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Details Modal */}
      {selectedOwner && (
        <div
          onClick={() => setSelectedOwner(null)}
          className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-lg rounded-2xl p-6 space-y-4"
            style={{ background: "#181818", border: "1px solid #E8A020" }}
          >
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-bold">Applicant Details</h3>
              {badge(selectedOwner.approvalStatus)}
            </div>
            <div className="space-y-2 text-sm">
              <p><span style={{ color: "#8a7a5a" }}>Full Name:</span> {selectedOwner.name}</p>
              <p><span style={{ color: "#8a7a5a" }}>Email:</span> {selectedOwner.email}</p>
              <p><span style={{ color: "#8a7a5a" }}>Phone:</span> {selectedOwner.phone || "—"}</p>
              <p><span style={{ color: "#8a7a5a" }}>Gym / Facility:</span> {selectedOwner.gymName || "—"}</p>
              <p><span style={{ color: "#8a7a5a" }}>Notes:</span> {selectedOwner.notes || "—"}</p>
              <p><span style={{ color: "#8a7a5a" }}>Submitted:</span> {new Date(selectedOwner.createdAt).toLocaleString()}</p>
              {selectedOwner.rejectionReason && (
                <p className="text-red-400"><span className="font-semibold">Rejection Reason:</span> {selectedOwner.rejectionReason}</p>
              )}
            </div>
            <div className="pt-2 flex justify-end gap-2">
              {selectedOwner.approvalStatus === "PENDING" && (
                <button
                  disabled={actionLoading}
                  onClick={() => handleApprove(selectedOwner)}
                  className="px-4 py-2 rounded-lg text-xs font-bold bg-emerald-500 text-black cursor-pointer"
                >
                  Approve Application
                </button>
              )}
              <button
                onClick={() => setSelectedOwner(null)}
                className="px-4 py-2 rounded-lg text-xs font-bold border border-[#2A2A2A] cursor-pointer"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Reject Reason Modal */}
      {rejectTarget && (
        <div
          onClick={() => setRejectTarget(null)}
          className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4"
        >
          <form
            onClick={(e) => e.stopPropagation()}
            onSubmit={handleRejectSubmit}
            className="w-full max-w-md rounded-2xl p-6 space-y-4"
            style={{ background: "#181818", border: "1px solid #ef4444" }}
          >
            <h3 className="text-lg font-bold text-red-400">Reject Owner Application</h3>
            <p className="text-xs" style={{ color: "#c4b89a" }}>
              Provide a clear rejection reason for <strong>{rejectTarget.name}</strong> ({rejectTarget.email}).
            </p>
            <textarea
              required
              rows={3}
              value={rejectionReason}
              onChange={(e) => setRejectionReason(e.target.value)}
              placeholder="e.g. Unable to verify gym ownership credentials..."
              className="w-full rounded-xl p-3 text-sm outline-none"
              style={{ background: "#101010", border: "1px solid #2A2A2A", color: "#FFF8E8" }}
            />
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setRejectTarget(null)}
                className="px-4 py-2 rounded-lg text-xs font-bold border border-[#2A2A2A] cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={actionLoading}
                className="px-4 py-2 rounded-lg text-xs font-bold bg-red-500 text-white cursor-pointer disabled:opacity-50"
              >
                {actionLoading ? "Rejecting..." : "Confirm Rejection"}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
