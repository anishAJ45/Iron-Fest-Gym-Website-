import { useEffect, useState } from "react";
import api from "../../api/axios";

export default function Defaulters() {
  const [payments, setPayments] = useState([]);

  useEffect(() => {
    api.get("/members/defaulters").then((res) => setPayments(res.data));
  }, []);

  async function collectNow(paymentId) {
    const { data } = await api.post("/payments/create-order", { paymentId });
    // In a real app: open Razorpay Checkout here with data.order + data.keyId.
    alert(`Order created: ${data.order.id} — wire this up to Razorpay Checkout.`);
  }

  return (
    <div>
      <h1 className="text-2xl font-bold mb-6">Dues / Defaulters</h1>
      <table className="w-full text-sm border-collapse">
        <thead>
          <tr className="text-left border-b">
            <th className="py-2">Member</th>
            <th>Phone</th>
            <th>Plan</th>
            <th>Amount Due</th>
            <th>Due Date</th>
            <th></th>
          </tr>
        </thead>
        <tbody>
          {payments.map((p) => (
            <tr key={p.id} className="border-b">
              <td className="py-2">{p.member?.name}</td>
              <td>{p.member?.phone}</td>
              <td>{p.member?.plan?.name}</td>
              <td>₹{(p.amount / 100).toLocaleString("en-IN")}</td>
              <td className="text-red-600">
                {new Date(p.dueDate).toLocaleDateString("en-IN")}
              </td>
              <td>
                <button
                  onClick={() => collectNow(p.id)}
                  className="text-xs bg-black text-white px-3 py-1 rounded-lg"
                >
                  Collect
                </button>
              </td>
            </tr>
          ))}
          {payments.length === 0 && (
            <tr>
              <td colSpan={6} className="py-6 text-center text-gray-400">
                No outstanding dues. 🎉
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
}
