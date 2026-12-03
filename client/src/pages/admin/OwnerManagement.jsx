import { useEffect, useState } from "react";
import api from "../../api/axios";
import { Power, Search } from "lucide-react";

export default function OwnerManagement() {
  const [owners, setOwners] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [togglingId, setTogglingId] = useState(null);

  async function loadApprovedOwners(query = search) {
    setLoading(true);
    setError("");
    try {
      const res = await api.get(
        `/admin/owners?status=APPROVED&search=${encodeURIComponent(query)}`
      );
      setOwners(res.data.owners || []);
    } catch (err) {
      setError(err.response?.data?.error || "Failed to load approved owners");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    document.title = "Owner Management | Admin";
    loadApprovedOwners("");
  }, []);

  async function handleToggleActive(owner) {
    setTogglingId(owner.id);
    setError("");
    try {
      const res = await api.patch(`/admin/owners/${owner.id}/toggle-active`, {
        isActive: !owner.isActive,
      });
      setOwners((prev) =>
        prev.map((item) => (item.id === owner.id ? res.data.owner : item))
      );
    } catch (err) {
      setError(err.response?.data?.error || "Failed to update owner status");
    } finally {
      setTogglingId(null);
    }
  }

  return (
    <div>
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.2em]" style={{ color: "#E8A020" }}>
            Authorised Accounts
          </p>
          <h1 className="text-2xl md:text-3xl font-black font-display tracking-wide mt-1">
            OWNER MANAGEMENT
          </h1>
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            loadApprovedOwners(search);
          }}
          className="flex items-center gap-2"
        >
          <div className="relative">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2" style={{ color: "#8a7a5a" }} />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search approved owners..."
              className="pl-9 pr-4 py-2 rounded-xl text-xs outline-none"
              style={{ background: "#181818", border: "1px solid #2A2A2A", color: "#FFF8E8" }}
            />
          </div>
          <button
            type="submit"
            className="px-4 py-2 rounded-xl text-xs font-bold uppercase cursor-pointer"
            style={{ background: "#E8A020", color: "#101010" }}
          >
            Search
          </button>
        </form>
      </div>

      {error && (
        <div className="mb-4 p-3.5 rounded-xl bg-red-500/10 border border-red-500/30 text-red-300 text-xs">
          {error}
        </div>
      )}

      <div className="rounded-2xl overflow-hidden" style={{ background: "#181818", border: "1px solid #2A2A2A" }}>
        {loading ? (
          <div className="p-8 text-center text-sm" style={{ color: "#8a7a5a" }}>Loading approved owners...</div>
        ) : owners.length === 0 ? (
          <div className="p-8 text-center text-sm" style={{ color: "#8a7a5a" }}>No approved owners found.</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="text-[11px] uppercase tracking-wider" style={{ background: "#141414", color: "#8a7a5a" }}>
                <tr>
                  <th className="px-5 py-3.5">Owner</th>
                  <th className="px-5 py-3.5">Phone / Gym</th>
                  <th className="px-5 py-3.5">Account State</th>
                  <th className="px-5 py-3.5 text-right">Access Control</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#2A2A2A]">
                {owners.map((owner) => (
                  <tr key={owner.id} className="hover:bg-white/[0.02]">
                    <td className="px-5 py-4">
                      <p className="font-semibold" style={{ color: "#FFF8E8" }}>{owner.name}</p>
                      <p className="text-xs" style={{ color: "#8a7a5a" }}>{owner.email}</p>
                    </td>
                    <td className="px-5 py-4 text-xs" style={{ color: "#c4b89a" }}>
                      <div>{owner.phone || "—"}</div>
                      {owner.gymName && <div style={{ color: "#8a7a5a" }}>{owner.gymName}</div>}
                    </td>
                    <td className="px-5 py-4">
                      {owner.isActive ? (
                        <span className="text-[10px] font-black uppercase px-2.5 py-1 rounded-full bg-emerald-500/15 text-emerald-400">
                          Active
                        </span>
                      ) : (
                        <span className="text-[10px] font-black uppercase px-2.5 py-1 rounded-full bg-red-500/15 text-red-400">
                          Deactivated
                        </span>
                      )}
                    </td>
                    <td className="px-5 py-4 text-right">
                      <button
                        disabled={togglingId === owner.id}
                        onClick={() => handleToggleActive(owner)}
                        className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-bold cursor-pointer transition-colors disabled:opacity-50 ${
                          owner.isActive
                            ? "bg-red-500/15 text-red-300 hover:bg-red-500/25 border border-red-500/30"
                            : "bg-emerald-500/15 text-emerald-300 hover:bg-emerald-500/25 border border-emerald-500/30"
                        }`}
                      >
                        <Power className="w-3.5 h-3.5" />
                        <span>{owner.isActive ? "Deactivate" : "Activate"}</span>
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
