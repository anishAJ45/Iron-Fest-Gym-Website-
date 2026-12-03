import { useEffect, useState } from "react";
import api from "../../api/axios";

const statusColors = {
  ACTIVE: "text-green-600",
  EXPIRED: "text-orange-600",
  CANCELLED: "text-gray-400",
};

const paymentColors = {
  PAID: "text-green-600",
  PENDING: "text-orange-600",
  OVERDUE: "text-red-600",
  FAILED: "text-red-600",
};

export default function Members() {
  const [members, setMembers] = useState([]);
  const [statusFilter, setStatusFilter] = useState("");

  useEffect(() => {
    const params = statusFilter ? { status: statusFilter } : {};
    api.get("/members", { params }).then((res) => setMembers(res.data));
  }, [statusFilter]);

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold">Members</h1>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="border rounded-lg px-3 py-2 text-sm"
        >
          <option value="">All statuses</option>
          <option value="ACTIVE">Active</option>
          <option value="EXPIRED">Expired</option>
          <option value="CANCELLED">Cancelled</option>
        </select>
      </div>

      <table className="w-full text-sm border-collapse">
        <thead>
          <tr className="text-left border-b">
            <th className="py-2">Name</th>
            <th>Phone</th>
            <th>Plan</th>
            <th>Status</th>
            <th>Latest Payment</th>
          </tr>
        </thead>
        <tbody>
          {members.map((m) => (
            <tr key={m.id} className="border-b">
              <td className="py-2">{m.name}</td>
              <td>{m.phone}</td>
              <td>{m.plan?.name}</td>
              <td className={statusColors[m.status]}>{m.status}</td>
              <td className={paymentColors[m.payments?.[0]?.status] || ""}>
                {m.payments?.[0]?.status || "—"}
              </td>
            </tr>
          ))}
          {members.length === 0 && (
            <tr>
              <td colSpan={5} className="py-6 text-center text-gray-400">
                No members found.
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
}
