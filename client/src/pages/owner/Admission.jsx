import { useEffect, useState } from "react";
import api from "../../api/axios";

export default function Admission() {
  const [plans, setPlans] = useState([]);
  const [form, setForm] = useState({ name: "", phone: "", email: "", planId: "" });
  const [status, setStatus] = useState(null); // { type: 'success' | 'error', message }

  useEffect(() => {
    api.get("/plans").then((res) => setPlans(res.data)).catch(() => {});
  }, []);

  async function handleSubmit(e) {
    e.preventDefault();
    setStatus(null);
    try {
      await api.post("/members", form);
      setStatus({ type: "success", message: "Member admitted successfully." });
      setForm({ name: "", phone: "", email: "", planId: "" });
    } catch (err) {
      setStatus({
        type: "error",
        message: err.response?.data?.error || "Something went wrong",
      });
    }
  }

  return (
    <div className="max-w-md">
      <h1 className="text-2xl font-bold mb-6">New Admission</h1>
      <form onSubmit={handleSubmit} className="space-y-4">
        <input
          placeholder="Full name"
          value={form.name}
          onChange={(e) => setForm({ ...form, name: e.target.value })}
          className="w-full border rounded-lg px-3 py-2"
          required
        />
        <input
          placeholder="Phone number"
          value={form.phone}
          onChange={(e) => setForm({ ...form, phone: e.target.value })}
          className="w-full border rounded-lg px-3 py-2"
          required
        />
        <input
          type="email"
          placeholder="Email (optional)"
          value={form.email}
          onChange={(e) => setForm({ ...form, email: e.target.value })}
          className="w-full border rounded-lg px-3 py-2"
        />
        <select
          value={form.planId}
          onChange={(e) => setForm({ ...form, planId: e.target.value })}
          className="w-full border rounded-lg px-3 py-2"
          required
        >
          <option value="">Select a plan</option>
          {plans.map((p) => (
            <option key={p.id} value={p.id}>
              {p.name} - ₹{(p.price / 100).toLocaleString("en-IN")}
            </option>
          ))}
        </select>

        {status && (
          <p className={status.type === "success" ? "text-green-600" : "text-red-600"}>
            {status.message}
          </p>
        )}

        <button type="submit" className="bg-black text-white px-5 py-2 rounded-lg">
          Admit Member
        </button>
      </form>
    </div>
  );
}
