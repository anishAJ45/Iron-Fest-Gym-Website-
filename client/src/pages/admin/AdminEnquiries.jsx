import { useEffect, useState, useCallback } from "react";
import axios from "axios";
import { Search, X, ChevronDown } from "lucide-react";

const API = import.meta.env.VITE_API_URL || "http://localhost:5000";
const A = "#E8A020";
const CARD_BG = "#181818";
const BORDER = "#2A2A2A";

const statusMeta = {
  NEW:        { label: "New",        bg: "rgba(59,130,246,0.15)",   text: "#93c5fd" },
  CONTACTED:  { label: "Contacted",  bg: "rgba(168,85,247,0.15)",   text: "#c084fc" },
  FOLLOW_UP:  { label: "Follow-up",  bg: "rgba(234,179,8,0.15)",    text: "#fde047" },
  CONVERTED:  { label: "Converted",  bg: "rgba(34,197,94,0.15)",    text: "#86efac" },
  CLOSED:     { label: "Closed",     bg: "rgba(100,116,139,0.15)",  text: "#94a3b8" },
};

function StatusBadge({ status }) {
  const m = statusMeta[status] || statusMeta.NEW;
  return (
    <span className="px-2 py-0.5 rounded-full text-[11px] font-bold" style={{ background: m.bg, color: m.text }}>
      {m.label}
    </span>
  );
}

function EnquiryModal({ enquiry, onClose, onUpdated }) {
  const [status, setStatus] = useState(enquiry.status);
  const [notes, setNotes] = useState(enquiry.internalNotes || "");
  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState("");

  const showToast = (msg) => { setToast(msg); setTimeout(() => setToast(""), 2000); };

  async function saveStatus() {
    setSaving(true);
    try {
      await axios.patch(`${API}/api/admin/enquiries/${enquiry.id}/status`, { status }, { withCredentials: true });
      showToast("Status updated");
      onUpdated();
    } catch { showToast("Failed"); }
    setSaving(false);
  }

  async function saveNotes() {
    setSaving(true);
    try {
      await axios.patch(`${API}/api/admin/enquiries/${enquiry.id}/notes`, { internalNotes: notes }, { withCredentials: true });
      showToast("Notes saved");
      onUpdated();
    } catch { showToast("Failed"); }
    setSaving(false);
  }

  return (
    <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4" onClick={onClose}>
      <div className="rounded-2xl p-6 max-w-lg w-full max-h-[90vh] overflow-y-auto" style={{ background: "#1e1e1e", border: `1px solid ${BORDER}` }} onClick={(e) => e.stopPropagation()}>
        {toast && <div className="mb-3 text-xs font-semibold px-3 py-2 rounded-lg" style={{ background: "rgba(232,160,32,0.15)", color: A }}>{toast}</div>}
        <div className="flex items-center justify-between mb-5">
          <h3 className="font-bold text-lg" style={{ color: "#FFF8E8" }}>Enquiry Details</h3>
          <button onClick={onClose} className="p-1.5 rounded-lg hover:bg-white/5 cursor-pointer"><X className="w-4 h-4" style={{ color: "#c4b89a" }} /></button>
        </div>

        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-3">
            {[
              { label: "Name", val: enquiry.name },
              { label: "Email", val: enquiry.email },
              { label: "Phone", val: enquiry.phone || "—" },
              { label: "Date", val: new Date(enquiry.createdAt).toLocaleDateString() },
            ].map(({ label, val }) => (
              <div key={label}>
                <p className="text-[11px] font-bold uppercase tracking-wider mb-1" style={{ color: "#8a7a5a" }}>{label}</p>
                <p className="text-sm" style={{ color: "#FFF8E8" }}>{val}</p>
              </div>
            ))}
          </div>

          {enquiry.subject && (
            <div>
              <p className="text-[11px] font-bold uppercase tracking-wider mb-1" style={{ color: "#8a7a5a" }}>Subject</p>
              <p className="text-sm" style={{ color: "#FFF8E8" }}>{enquiry.subject}</p>
            </div>
          )}

          <div>
            <p className="text-[11px] font-bold uppercase tracking-wider mb-1" style={{ color: "#8a7a5a" }}>Message</p>
            <p className="text-sm p-3 rounded-xl" style={{ background: "#101010", color: "#c4b89a" }}>{enquiry.message}</p>
          </div>

          {/* Status update */}
          <div>
            <p className="text-[11px] font-bold uppercase tracking-wider mb-2" style={{ color: "#8a7a5a" }}>Status</p>
            <div className="flex gap-2">
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value)}
                className="flex-1 px-3 py-2.5 rounded-xl text-sm outline-none cursor-pointer"
                style={{ background: "#101010", border: `1px solid ${BORDER}`, color: "#FFF8E8" }}
              >
                {Object.entries(statusMeta).map(([k, v]) => (
                  <option key={k} value={k}>{v.label}</option>
                ))}
              </select>
              <button onClick={saveStatus} disabled={saving || status === enquiry.status}
                className="px-4 py-2.5 rounded-xl text-sm font-bold cursor-pointer disabled:opacity-40"
                style={{ background: A, color: "#101010" }}>
                Save
              </button>
            </div>
          </div>

          {/* Internal notes */}
          <div>
            <p className="text-[11px] font-bold uppercase tracking-wider mb-2" style={{ color: "#8a7a5a" }}>Internal Notes</p>
            <textarea
              rows={4}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Add private notes visible only to admins…"
              className="w-full px-3 py-2.5 rounded-xl text-sm outline-none resize-none"
              style={{ background: "#101010", border: `1px solid ${BORDER}`, color: "#FFF8E8" }}
            />
            <button onClick={saveNotes} disabled={saving}
              className="mt-2 px-4 py-2 rounded-xl text-sm font-bold cursor-pointer disabled:opacity-40"
              style={{ background: "rgba(232,160,32,0.15)", color: A, border: `1px solid rgba(232,160,32,0.3)` }}>
              Save Notes
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function AdminEnquiries() {
  const [enquiries, setEnquiries] = useState([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("ALL");
  const [page, setPage] = useState(1);
  const limit = 10;
  const [viewEnquiry, setViewEnquiry] = useState(null);

  const fetchEnquiries = useCallback(() => {
    setLoading(true);
    axios.get(`${API}/api/admin/enquiries`, {
      params: { search: search || undefined, status: status !== "ALL" ? status : undefined, page, limit },
      withCredentials: true,
    })
      .then((r) => { setEnquiries(r.data.enquiries); setTotal(r.data.total); })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [search, status, page]);

  useEffect(() => { fetchEnquiries(); }, [fetchEnquiries]);

  async function openEnquiry(id) {
    try {
      const r = await axios.get(`${API}/api/admin/enquiries/${id}`, { withCredentials: true });
      setViewEnquiry(r.data.enquiry);
    } catch {}
  }

  const totalPages = Math.ceil(total / limit);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-black" style={{ color: "#FFF8E8" }}>Enquiry Management</h1>
        <p className="text-sm mt-1" style={{ color: "#8a7a5a" }}>Monitor and manage customer enquiries</p>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4" style={{ color: "#8a7a5a" }} />
          <input value={search} onChange={(e) => { setSearch(e.target.value); setPage(1); }}
            placeholder="Search by name, email, phone…" className="w-full pl-10 pr-4 py-2.5 rounded-xl text-sm outline-none"
            style={{ background: CARD_BG, border: `1px solid ${BORDER}`, color: "#FFF8E8" }} />
        </div>
        <div className="flex gap-2 flex-wrap">
          {["ALL", ...Object.keys(statusMeta)].map((s) => (
            <button key={s} onClick={() => { setStatus(s); setPage(1); }}
              className="px-3 py-2 rounded-xl text-xs font-bold cursor-pointer transition-all"
              style={status === s ? { background: A, color: "#101010" } : { background: CARD_BG, border: `1px solid ${BORDER}`, color: "#c4b89a" }}>
              {s === "ALL" ? "All" : statusMeta[s].label}
            </button>
          ))}
        </div>
      </div>

      {/* Table */}
      <div className="rounded-2xl overflow-hidden" style={{ background: CARD_BG, border: `1px solid ${BORDER}` }}>
        {loading ? (
          <div className="flex justify-center h-40 items-center"><div className="w-7 h-7 rounded-full border-2 border-t-transparent animate-spin" style={{ borderColor: A, borderTopColor: "transparent" }} /></div>
        ) : enquiries.length === 0 ? (
          <p className="text-center py-16 text-sm" style={{ color: "#8a7a5a" }}>No enquiries found</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead style={{ borderBottom: `1px solid ${BORDER}` }}>
                <tr style={{ color: "#8a7a5a" }}>
                  {["Name", "Email", "Phone", "Subject", "Status", "Date", ""].map((h, i) => (
                    <th key={i} className="text-left px-4 py-3 text-xs font-bold uppercase tracking-wider">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y" style={{ borderColor: BORDER }}>
                {enquiries.map((e) => (
                  <tr key={e.id} className="hover:bg-white/[0.02] transition-colors cursor-pointer" onClick={() => openEnquiry(e.id)}>
                    <td className="px-4 py-3 font-semibold" style={{ color: "#FFF8E8" }}>{e.name}</td>
                    <td className="px-4 py-3 text-xs" style={{ color: "#c4b89a" }}>{e.email}</td>
                    <td className="px-4 py-3 text-xs" style={{ color: "#c4b89a" }}>{e.phone || "—"}</td>
                    <td className="px-4 py-3 text-xs max-w-[120px] truncate" style={{ color: "#c4b89a" }}>{e.subject || "—"}</td>
                    <td className="px-4 py-3"><StatusBadge status={e.status} /></td>
                    <td className="px-4 py-3 text-xs" style={{ color: "#8a7a5a" }}>{new Date(e.createdAt).toLocaleDateString()}</td>
                    <td className="px-4 py-3 text-xs font-semibold" style={{ color: A }}>View →</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {totalPages > 1 && (
        <div className="flex items-center justify-between">
          <p className="text-xs" style={{ color: "#8a7a5a" }}>Showing {(page - 1) * limit + 1}–{Math.min(page * limit, total)} of {total}</p>
          <div className="flex gap-2">
            <button onClick={() => setPage((p) => Math.max(1, p - 1))} disabled={page === 1}
              className="px-3 py-1.5 rounded-lg text-xs font-semibold disabled:opacity-40 cursor-pointer" style={{ background: "#1e1e1e", border: `1px solid ${BORDER}`, color: "#c4b89a" }}>Prev</button>
            <button onClick={() => setPage((p) => Math.min(totalPages, p + 1))} disabled={page === totalPages}
              className="px-3 py-1.5 rounded-lg text-xs font-semibold disabled:opacity-40 cursor-pointer" style={{ background: "#1e1e1e", border: `1px solid ${BORDER}`, color: "#c4b89a" }}>Next</button>
          </div>
        </div>
      )}

      {viewEnquiry && (
        <EnquiryModal
          enquiry={viewEnquiry}
          onClose={() => setViewEnquiry(null)}
          onUpdated={() => { fetchEnquiries(); setViewEnquiry(null); }}
        />
      )}
    </div>
  );
}
