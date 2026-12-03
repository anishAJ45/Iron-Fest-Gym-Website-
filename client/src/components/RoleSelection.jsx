import { User, Building2 } from "lucide-react";

const roles = [
  { id: "USER", label: "User Login", icon: User },
  { id: "OWNER", label: "Owner Login", icon: Building2 },
];

export default function RoleSelection({ selectedRole, onChange }) {
  return (
    <div className="mb-6">
      <label className="block text-[11px] font-bold uppercase tracking-[0.18em] mb-2.5" style={{ color: "#8a7a5a" }}>
        Select Login Role
      </label>
      <div
        className="grid grid-cols-2 gap-1.5 p-1.5 rounded-xl"
        style={{ background: "#101010", border: "1px solid #2A2A2A" }}
      >
        {roles.map((r) => {
          const Icon = r.icon;
          const active = selectedRole === r.id;
          return (
            <button
              key={r.id}
              type="button"
              onClick={() => onChange(r.id)}
              className="flex items-center justify-center gap-2 py-2.5 px-3 rounded-lg text-xs font-bold transition-all cursor-pointer"
              style={
                active
                  ? { background: "#E8A020", color: "#101010" }
                  : { background: "transparent", color: "#c4b89a" }
              }
            >
              <Icon className="w-3.5 h-3.5 shrink-0" />
              <span className="truncate">{r.label}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
