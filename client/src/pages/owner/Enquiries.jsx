import { useEffect, useState } from "react";
import api from "../../api/axios";

export default function Enquiries() {
  const [enquiries, setEnquiries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  function fetchEnquiries() {
    setLoading(true);
    api.get("/enquiries")
      .then((res) => {
        setEnquiries(res.data || []);
        setLoading(false);
      })
      .catch((err) => {
        console.error("Failed to fetch enquiries:", err);
        setError("Failed to load enquiries");
        setLoading(false);
      });
  }

  useEffect(() => {
    fetchEnquiries();
  }, []);

  async function handleDelete(id) {
    if (!window.confirm("Are you sure you want to delete this enquiry?")) return;
    try {
      await api.delete(`/enquiries/${id}`);
      setEnquiries((prev) => prev.filter((e) => e.id !== id));
    } catch (err) {
      alert("Failed to delete enquiry.");
    }
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold">Public Enquiries</h1>
          <p className="text-sm text-gray-500">Messages and membership requests submitted via the Contact form.</p>
        </div>
        <button 
          onClick={fetchEnquiries}
          className="text-xs border px-3 py-1.5 rounded-lg hover:bg-gray-50"
        >
          Refresh
        </button>
      </div>

      {loading && <div className="text-sm text-gray-500">Loading enquiries...</div>}
      {error && <div className="text-sm text-red-600">{error}</div>}

      {!loading && !error && enquiries.length === 0 && (
        <div className="text-center text-gray-500 py-12 border rounded-xl bg-gray-50">
          No enquiries submitted yet.
        </div>
      )}

      {!loading && !error && enquiries.length > 0 && (
        <div className="space-y-4">
          {enquiries.map((e) => (
            <div key={e.id} className="border rounded-xl p-5 bg-white shadow-sm flex flex-col md:flex-row justify-between gap-4">
              <div className="space-y-1">
                <div className="flex items-center gap-3 flex-wrap">
                  <span className="font-bold text-base">{e.name}</span>
                  <span className="text-xs bg-lime-100 text-lime-800 font-medium px-2 py-0.5 rounded-full">
                    {e.subject || "General Inquiry"}
                  </span>
                  <span className="text-xs text-gray-400">
                    {new Date(e.createdAt).toLocaleString()}
                  </span>
                </div>
                <div className="text-sm text-gray-600 flex flex-wrap gap-4 pt-1">
                  <span>✉️ {e.email}</span>
                  {e.phone && <span>📞 {e.phone}</span>}
                </div>
                <p className="text-sm text-gray-800 pt-2 whitespace-pre-wrap leading-relaxed">
                  "{e.message}"
                </p>
              </div>

              <div className="flex items-start">
                <button
                  onClick={() => handleDelete(e.id)}
                  className="text-red-600 hover:text-red-800 text-xs font-semibold px-3 py-1 border border-red-200 hover:border-red-300 rounded-lg transition-colors"
                >
                  Delete
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
