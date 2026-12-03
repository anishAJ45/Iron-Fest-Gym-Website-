import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import axios from "axios";
import {
  Users, UserCheck, UserX, CreditCard, MessageSquare, TrendingUp,
  ArrowRight, Calendar, Phone,
} from "lucide-react";
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
} from "recharts";

const API = import.meta.env.VITE_API_URL || "http://localhost:5000";
const A = "#E8A020";
const CARD_BG = "#181818";
const BORDER = "#2A2A2A";

function StatCard({ icon: Icon, label, value, color = A, sub }) {
  return (
    <div className="rounded-2xl p-5 flex flex-col gap-3" style={{ background: CARD_BG, border: `1px solid ${BORDER}` }}>
      <div className="flex items-center justify-between">
        <span className="text-xs font-bold uppercase tracking-widest" style={{ color: "#8a7a5a" }}>{label}</span>
        <div className="w-9 h-9 rounded-xl flex items-center justify-center" style={{ background: `${color}18` }}>
          <Icon className="w-4 h-4" style={{ color }} />
        </div>
      </div>
      <p className="text-3xl font-black" style={{ color: "#FFF8E8" }}>{value ?? "—"}</p>
      {sub && <p className="text-xs" style={{ color: "#8a7a5a" }}>{sub}</p>}
    </div>
  );
}

function SectionTitle({ children, to, linkLabel }) {
  return (
    <div className="flex items-center justify-between mb-4">
      <h2 className="text-base font-bold" style={{ color: "#FFF8E8" }}>{children}</h2>
      {to && (
        <Link to={to} className="flex items-center gap-1 text-xs font-semibold hover:underline" style={{ color: A }}>
          {linkLabel || "View all"} <ArrowRight className="w-3 h-3" />
        </Link>
      )}
    </div>
  );
}

const statusColors = {
  NEW: { bg: "rgba(59,130,246,0.15)", text: "#93c5fd" },
  CONTACTED: { bg: "rgba(168,85,247,0.15)", text: "#c084fc" },
  FOLLOW_UP: { bg: "rgba(234,179,8,0.15)", text: "#fde047" },
  CONVERTED: { bg: "rgba(34,197,94,0.15)", text: "#86efac" },
  CLOSED: { bg: "rgba(100,116,139,0.15)", text: "#94a3b8" },
};

export default function AdminDashboard() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    axios.get(`${API}/api/admin/stats`, { withCredentials: true })
      .then((r) => setData(r.data))
      .catch((e) => setError(e.response?.data?.error || "Failed to load dashboard data"))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return (
    <div className="flex items-center justify-center h-64">
      <div className="w-8 h-8 rounded-full border-2 border-t-transparent animate-spin" style={{ borderColor: A, borderTopColor: "transparent" }} />
    </div>
  );

  if (error) return (
    <div className="p-4 rounded-xl text-sm" style={{ background: "rgba(239,68,68,0.1)", color: "#fca5a5", border: "1px solid rgba(239,68,68,0.3)" }}>
      {error}
    </div>
  );

  const { stats, recentUsers, recentEnquiries, upcomingExpirations, registrationChart } = data;

  return (
    <div className="space-y-8">
      {/* Page header */}
      <div>
        <h1 className="text-2xl font-black" style={{ color: "#FFF8E8" }}>Admin Dashboard</h1>
        <p className="text-sm mt-1" style={{ color: "#8a7a5a" }}>IronForge gym management overview</p>
      </div>

      {/* Stat cards */}
      <div className="grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
        <StatCard icon={Users} label="Total Users" value={stats.totalUsers} color={A} />
        <StatCard icon={UserCheck} label="Active Members" value={stats.activeMembers} color="#22c55e" />
        <StatCard icon={UserX} label="Expired Members" value={stats.expiredMembers} color="#ef4444" />
        <StatCard icon={CreditCard} label="Active Plans" value={stats.activePlans} sub={`${stats.totalPlans} total`} />
        <StatCard icon={MessageSquare} label="Total Enquiries" value={stats.totalEnquiries} />
        <StatCard icon={TrendingUp} label="New Enquiries" value={stats.newEnquiries} color="#3b82f6" />
      </div>

      {/* Chart + upcoming expirations */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
        {/* Registration chart */}
        <div className="rounded-2xl p-5" style={{ background: CARD_BG, border: `1px solid ${BORDER}` }}>
          <SectionTitle>User Registrations (Last 6 Months)</SectionTitle>
          <ResponsiveContainer width="100%" height={200}>
            <LineChart data={registrationChart} margin={{ top: 4, right: 8, left: -20, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#2A2A2A" />
              <XAxis dataKey="month" tick={{ fill: "#8a7a5a", fontSize: 11 }} />
              <YAxis tick={{ fill: "#8a7a5a", fontSize: 11 }} allowDecimals={false} />
              <Tooltip
                contentStyle={{ background: "#1e1e1e", border: `1px solid ${BORDER}`, borderRadius: 10, color: "#FFF8E8", fontSize: 12 }}
              />
              <Line type="monotone" dataKey="count" stroke={A} strokeWidth={2} dot={{ fill: A, r: 4 }} />
            </LineChart>
          </ResponsiveContainer>
        </div>

        {/* Upcoming expirations */}
        <div className="rounded-2xl p-5" style={{ background: CARD_BG, border: `1px solid ${BORDER}` }}>
          <SectionTitle to="/admin/memberships" linkLabel="All members">
            Upcoming Expirations (30 days)
          </SectionTitle>
          {upcomingExpirations.length === 0 ? (
            <p className="text-sm py-8 text-center" style={{ color: "#8a7a5a" }}>No expirations in the next 30 days</p>
          ) : (
            <div className="space-y-2 overflow-y-auto max-h-52">
              {upcomingExpirations.map((m) => (
                <div key={m.id} className="flex items-center justify-between py-2 border-b" style={{ borderColor: BORDER }}>
                  <div>
                    <p className="text-sm font-semibold" style={{ color: "#FFF8E8" }}>{m.name}</p>
                    <p className="text-xs flex items-center gap-1" style={{ color: "#8a7a5a" }}>
                      <Phone className="w-3 h-3" /> {m.phone}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-xs font-bold" style={{ color: A }}>{m.planName}</p>
                    <p className="text-xs flex items-center gap-1 justify-end" style={{ color: "#ef4444" }}>
                      <Calendar className="w-3 h-3" />
                      {new Date(m.expiryDate).toLocaleDateString()}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Recent Users + Recent Enquiries */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
        <div className="rounded-2xl p-5" style={{ background: CARD_BG, border: `1px solid ${BORDER}` }}>
          <SectionTitle to="/admin/users" linkLabel="Manage users">Recent Registrations</SectionTitle>
          {recentUsers.length === 0 ? (
            <p className="text-sm py-6 text-center" style={{ color: "#8a7a5a" }}>No users yet</p>
          ) : (
            <table className="w-full text-sm">
              <thead>
                <tr style={{ color: "#8a7a5a" }}>
                  <th className="text-left pb-2 text-xs font-semibold uppercase tracking-wider">Name</th>
                  <th className="text-left pb-2 text-xs font-semibold uppercase tracking-wider">Email</th>
                  <th className="text-left pb-2 text-xs font-semibold uppercase tracking-wider">Date</th>
                </tr>
              </thead>
              <tbody className="divide-y" style={{ borderColor: BORDER }}>
                {recentUsers.map((u) => (
                  <tr key={u.id}>
                    <td className="py-2 font-medium" style={{ color: "#FFF8E8" }}>{u.name}</td>
                    <td className="py-2 text-xs" style={{ color: "#8a7a5a" }}>{u.email}</td>
                    <td className="py-2 text-xs" style={{ color: "#8a7a5a" }}>{new Date(u.createdAt).toLocaleDateString()}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>

        <div className="rounded-2xl p-5" style={{ background: CARD_BG, border: `1px solid ${BORDER}` }}>
          <SectionTitle to="/admin/enquiries-admin" linkLabel="Manage enquiries">Recent Enquiries</SectionTitle>
          {recentEnquiries.length === 0 ? (
            <p className="text-sm py-6 text-center" style={{ color: "#8a7a5a" }}>No enquiries yet</p>
          ) : (
            <table className="w-full text-sm">
              <thead>
                <tr style={{ color: "#8a7a5a" }}>
                  <th className="text-left pb-2 text-xs font-semibold uppercase tracking-wider">Name</th>
                  <th className="text-left pb-2 text-xs font-semibold uppercase tracking-wider">Status</th>
                  <th className="text-left pb-2 text-xs font-semibold uppercase tracking-wider">Date</th>
                </tr>
              </thead>
              <tbody className="divide-y" style={{ borderColor: BORDER }}>
                {recentEnquiries.map((e) => {
                  const sc = statusColors[e.status] || statusColors.NEW;
                  return (
                    <tr key={e.id}>
                      <td className="py-2 font-medium" style={{ color: "#FFF8E8" }}>{e.name}</td>
                      <td className="py-2">
                        <span className="px-2 py-0.5 rounded-full text-[11px] font-bold" style={{ background: sc.bg, color: sc.text }}>
                          {e.status}
                        </span>
                      </td>
                      <td className="py-2 text-xs" style={{ color: "#8a7a5a" }}>{new Date(e.createdAt).toLocaleDateString()}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}
        </div>
      </div>

      {/* Quick nav */}
      <div>
        <h2 className="text-base font-bold mb-4" style={{ color: "#FFF8E8" }}>Quick Navigation</h2>
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-3">
          {[
            { to: "/admin/users", label: "Users", icon: Users },
            { to: "/admin/memberships", label: "Memberships", icon: CreditCard },
            { to: "/admin/staff", label: "Staff", icon: Users },
            { to: "/admin/enquiries-admin", label: "Enquiries", icon: MessageSquare },
            { to: "/admin/approvals", label: "Owner Approvals", icon: UserCheck },
          ].map((q) => {
            const Icon = q.icon;
            return (
              <Link
                key={q.to}
                to={q.to}
                className="rounded-xl p-4 flex flex-col items-center gap-2 text-center hover:scale-[1.02] transition-transform"
                style={{ background: "#1e1e1e", border: `1px solid ${BORDER}` }}
              >
                <Icon className="w-5 h-5" style={{ color: A }} />
                <span className="text-xs font-semibold" style={{ color: "#FFF8E8" }}>{q.label}</span>
              </Link>
            );
          })}
        </div>
      </div>
    </div>
  );
}
