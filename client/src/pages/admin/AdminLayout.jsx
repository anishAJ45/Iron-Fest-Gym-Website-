import { NavLink, Outlet, useNavigate, Link } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import {
  LayoutDashboard,
  Users,
  CreditCard,
  ShieldCheck,
  MessageSquare,
  UserCircle,
  LogOut,
  ShieldAlert,
  ClipboardCheck,
} from "lucide-react";

const links = [
  { to: "/admin/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { to: "/admin/users", label: "User Management", icon: Users },
  { to: "/admin/memberships", label: "Memberships", icon: CreditCard },
  { to: "/admin/staff", label: "Owner / Staff", icon: ShieldCheck },
  { to: "/admin/enquiries-admin", label: "Enquiries", icon: MessageSquare },
  { to: "/admin/approvals", label: "Owner Approvals", icon: ClipboardCheck },
  { to: "/admin/profile", label: "My Profile", icon: UserCircle },
];

export default function AdminLayout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const isAdminAuth = user && (user.role === "ADMIN" || user.role === "SUPER_ADMIN");
  const isDevBypassActive = import.meta.env.DEV && !isAdminAuth;

  function handleLogout() {
    logout();
    navigate("/admin/login");
  }

  return (
    <div className="flex min-h-screen" style={{ background: "#101010", color: "#FFF8E8" }}>
      {/* Sidebar */}
      <aside
        className="w-64 shrink-0 px-4 py-6 flex flex-col justify-between sticky top-0 h-screen overflow-y-auto"
        style={{ background: "#181818", borderRight: "1px solid #2A2A2A" }}
      >
        <div>
          <Link to="/" className="block px-3 mb-1">
            <span className="font-display text-2xl tracking-widest font-black" style={{ color: "#FFF8E8" }}>
              IRON<span style={{ color: "#E8A020" }}>FORGE</span>
            </span>
          </Link>
          <p className="px-3 text-[11px] font-bold uppercase tracking-[0.2em] mb-6" style={{ color: "#E8A020" }}>
            Platform Admin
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
              {user.role === "SUPER_ADMIN" && (
                <span className="inline-block mt-1 text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full" style={{ background: "rgba(232,160,32,0.15)", color: "#E8A020" }}>
                  Super Admin
                </span>
              )}
            </div>
          )}
          <button
            onClick={handleLogout}
            className="flex items-center gap-2.5 w-full text-left px-3 py-2.5 rounded-xl text-sm font-semibold text-red-400 hover:bg-red-500/10 transition-colors cursor-pointer"
          >
            <LogOut className="w-4 h-4" />
            <span>Logout</span>
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 p-6 md:p-8 overflow-y-auto">
        {user?.mustChangePassword && (
          <div
            className="mb-6 px-4 py-3 rounded-xl flex items-center gap-3 text-xs"
            style={{ background: "rgba(239,68,68,0.12)", border: "1px solid rgba(239,68,68,0.4)", color: "#fca5a5" }}
          >
            <ShieldAlert className="w-4 h-4 shrink-0 text-red-400" />
            <span>
              <strong>Security Reminder:</strong> You are using the default Super Admin password. Please change it in{" "}
              <Link to="/admin/profile" className="underline font-semibold">My Profile</Link> before production deployment.
            </span>
          </div>
        )}
        {isDevBypassActive && (
          <div
            className="mb-6 px-4 py-3 rounded-xl flex items-center justify-between gap-4 text-xs"
            style={{ background: "rgba(232,160,32,0.1)", border: "1px solid rgba(232,160,32,0.35)", color: "#F5D080" }}
          >
            <div className="flex items-center gap-2.5">
              <ShieldAlert className="w-4 h-4 shrink-0" style={{ color: "#E8A020" }} />
              <span>
                <strong>Dev Bypass Active:</strong> Admin route protection is temporarily disabled.{" "}
                <Link to="/admin/login" className="underline font-semibold" style={{ color: "#E8A020" }}>Sign in</Link> to load live data.
              </span>
            </div>
          </div>
        )}
        <Outlet />
      </main>
    </div>
  );
}
