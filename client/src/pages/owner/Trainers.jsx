import { useEffect, useState } from "react";
import api from "../../api/axios";

export default function Trainers() {
  const [trainers, setTrainers] = useState([]);
  const [form, setForm] = useState({ name: "", specialty: "", bio: "" });

  function refresh() {
    api.get("/trainers").then((res) => setTrainers(res.data));
  }

  useEffect(refresh, []);

  async function handleSubmit(e) {
    e.preventDefault();
    await api.post("/trainers", form);
    setForm({ name: "", specialty: "", bio: "" });
    refresh();
  }

  async function handleDelete(id) {
    await api.delete(`/trainers/${id}`);
    refresh();
  }

  return (
    <div>
      <h1 className="text-2xl font-bold mb-6">Trainers</h1>

      <form onSubmit={handleSubmit} className="flex gap-2 mb-6 flex-wrap">
        <input
          placeholder="Name"
          value={form.name}
          onChange={(e) => setForm({ ...form, name: e.target.value })}
          className="border rounded-lg px-3 py-2 text-sm"
          required
        />
        <input
          placeholder="Specialty"
          value={form.specialty}
          onChange={(e) => setForm({ ...form, specialty: e.target.value })}
          className="border rounded-lg px-3 py-2 text-sm"
          required
        />
        <input
          placeholder="Bio (optional)"
          value={form.bio}
          onChange={(e) => setForm({ ...form, bio: e.target.value })}
          className="border rounded-lg px-3 py-2 text-sm flex-1"
        />
        <button className="bg-black text-white px-4 py-2 rounded-lg text-sm">
          Add
        </button>
      </form>

      <div className="grid sm:grid-cols-2 gap-4">
        {trainers.map((t) => (
          <div key={t.id} className="border rounded-lg p-4 flex justify-between">
            <div>
              <h3 className="font-medium">{t.name}</h3>
              <p className="text-sm text-gray-500">{t.specialty}</p>
            </div>
            <button
              onClick={() => handleDelete(t.id)}
              className="text-red-600 text-xs self-start"
            >
              Remove
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
