import { NavLink, Outlet, useNavigate, Link } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import { LayoutDashboard, UserPlus, Users, AlertCircle, Dumbbell, MessageSquare, LogOut, ShieldAlert } from "lucide-react";

const links = [
  { to: "/owner", label: "Owner Overview", icon: LayoutDashboard, end: true },
  { to: "/owner/admission", label: "New Admission", icon: UserPlus },
  { to: "/owner/members", label: "Members", icon: Users },
  { to: "/owner/defaulters", label: "Dues / Defaulters", icon: AlertCircle },
  { to: "/owner/trainers", label: "Trainers", icon: Dumbbell },
  { to: "/owner/enquiries", label: "Public Enquiries", icon: MessageSquare },
];

export default function OwnerLayout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const isDevBypassActive = import.meta.env.DEV && (!user || user.role !== "OWNER");

  function handleLogout() {
    logout();
    navigate("/login");
  }

  return (
    <div className="flex min-h-screen" style={{ background: "#101010", color: "#FFF8E8" }}>
      <aside
        className="w-64 shrink-0 px-4 py-6 flex flex-col justify-between"
        style={{ background: "#181818", borderRight: "1px solid #2A2A2A" }}
      >
        <div>
          <Link to="/" className="block px-3 mb-1">
            <span className="font-display text-2xl tracking-widest font-black" style={{ color: "#FFF8E8" }}>
              IRON<span style={{ color: "#E8A020" }}>FORGE</span>
            </span>
          </Link>
          <p className="px-3 text-[11px] font-bold uppercase tracking-[0.2em] mb-6" style={{ color: "#8a7a5a" }}>
            Owner Portal
          </p>

          <nav className="space-y-1">
            {links.map((l) => {
              const Icon = l.icon;
              return (
                <NavLink
                  key={l.to}
                  to={l.to}
                  end={l.end}
                  className={({ isActive }) =>
                    `flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all ${
                      isActive ? "font-bold" : "hover:bg-white/5"
                    }`
                  }
                  style={({ isActive }) =>
                    isActive
                      ? { background: "#E8A020", color: "#101010" }
                      : { color: "#c4b89a" }
                  }
                >
                  <Icon className="w-4 h-4 shrink-0" />
                  <span>{l.label}</span>
                </NavLink>
              );
            })}
          </nav>
        </div>

        <div className="pt-4 border-t border-[#2A2A2A] space-y-3">
          {user && (
            <div className="px-3">
              <p className="text-xs font-bold truncate" style={{ color: "#FFF8E8" }}>{user.name}</p>
              <p className="text-[11px] truncate" style={{ color: "#8a7a5a" }}>{user.email}</p>
            </div>
          )}
          <button
            onClick={handleLogout}
            className="flex items-center gap-2.5 w-full text-left px-3 py-2.5 rounded-xl text-sm font-semibold text-red-400 hover:bg-red-500/10 transition-colors cursor-pointer"
          >
            <LogOut className="w-4 h-4" />
            <span>{user ? "Logout" : "Go to Login"}</span>
          </button>
        </div>
      </aside>

      <main className="flex-1 p-6 md:p-8 overflow-y-auto">
        {isDevBypassActive && (
          <div
            className="mb-6 px-4 py-3 rounded-xl flex items-center justify-between gap-4 text-xs"
            style={{ background: "rgba(232,160,32,0.1)", border: "1px solid rgba(232,160,32,0.35)", color: "#F5D080" }}
          >
            <div className="flex items-center gap-2.5">
              <ShieldAlert className="w-4 h-4 shrink-0" style={{ color: "#E8A020" }} />
              <span>
                <strong>Development Bypass Active:</strong> Owner frontend route protection is temporarily disabled for local dev. Backend API endpoints still require an approved Owner token.
              </span>
            </div>
            <Link
              to="/login"
              className="shrink-0 font-bold uppercase tracking-wider px-3 py-1.5 rounded-lg"
              style={{ background: "#E8A020", color: "#101010" }}
            >
              Owner Login
            </Link>
          </div>
        )}
        <Outlet />
      </main>
    </div>
  );
}
