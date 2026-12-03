import { useEffect, useState } from "react";
import api from "../../api/axios";
import { Users, CheckCircle, AlertTriangle } from "lucide-react";

export default function OwnerDashboard() {
  const [counts, setCounts] = useState({ total: 0, active: 0, defaulters: 0 });
  const [apiNotice, setApiNotice] = useState("");

  useEffect(() => {
    document.title = "Owner Dashboard | IronForge";
    Promise.all([
      api.get("/members"),
      api.get("/members/defaulters"),
    ])
      .then(([membersRes, defaultersRes]) => {
        const members = membersRes.data || [];
        setCounts({
          total: members.length,
          active: members.filter((m) => m.status === "ACTIVE").length,
          defaulters: (defaultersRes.data || []).length,
        });
      })
      .catch((err) => {
        if (err.response?.status === 401 || err.response?.status === 403) {
          setApiNotice(
            "Sign in with an approved Owner account to load live gym member and dues data from protected backend APIs."
          );
        }
      });
  }, []);

  const cards = [
    { label: "Total Members", value: counts.total, icon: Users },
    { label: "Active Members", value: counts.active, icon: CheckCircle },
    { label: "Pending Dues", value: counts.defaulters, icon: AlertTriangle },
  ];

  return (
    <div>
      <div className="mb-6">
        <p className="text-xs font-bold uppercase tracking-[0.2em]" style={{ color: "#E8A020" }}>
          Gym Operations
        </p>
        <h1 className="text-2xl md:text-3xl font-black font-display tracking-wide mt-1" style={{ color: "#FFF8E8" }}>
          OWNER DASHBOARD
        </h1>
      </div>

      {apiNotice && (
        <div
          className="mb-6 p-4 rounded-xl text-xs"
          style={{ background: "#181818", border: "1px solid #2A2A2A", color: "#c4b89a" }}
        >
          {apiNotice}
        </div>
      )}

      <div className="grid sm:grid-cols-3 gap-4">
        {cards.map((c) => {
          const Icon = c.icon;
          return (
            <div
              key={c.label}
              className="rounded-2xl p-6"
              style={{ background: "#181818", border: "1px solid #2A2A2A" }}
            >
              <div className="flex items-center justify-between">
                <p className="text-xs font-bold uppercase tracking-wider" style={{ color: "#8a7a5a" }}>
                  {c.label}
                </p>
                <Icon className="w-5 h-5" style={{ color: "#E8A020" }} />
              </div>
              <p className="text-4xl font-black font-display mt-3" style={{ color: "#FFF8E8" }}>
                {c.value}
              </p>
            </div>
          );
        })}
      </div>
    </div>
  );
}
