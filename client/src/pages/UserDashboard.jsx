import { useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { Dumbbell, CreditCard, PhoneCall, LogOut, User } from "lucide-react";

export default function UserDashboard() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    document.title = "Member Dashboard | IronForge";
  }, []);

  function handleLogout() {
    logout();
    navigate("/");
  }

  return (
    <main
      className="min-h-screen pt-28 pb-20 px-6 md:px-12"
      style={{ background: "#101010", color: "#FFF8E8" }}
    >
      <div className="max-w-5xl mx-auto">
        <div
          className="rounded-2xl p-8 mb-8 flex flex-col sm:flex-row sm:items-center justify-between gap-6"
          style={{ background: "#181818", border: "1px solid #2A2A2A" }}
        >
          <div className="flex items-center gap-4">
            <div
              className="w-14 h-14 rounded-2xl flex items-center justify-center shrink-0"
              style={{ background: "rgba(232,160,32,0.12)", border: "1px solid rgba(232,160,32,0.35)" }}
            >
              <User className="w-7 h-7" style={{ color: "#E8A020" }} />
            </div>
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.2em]" style={{ color: "#E8A020" }}>
                User Dashboard
              </p>
              <h1 className="text-2xl md:text-3xl font-black font-display tracking-wide mt-0.5">
                Welcome, {user?.name || "Athlete"}
              </h1>
              <p className="text-xs mt-1" style={{ color: "#8a7a5a" }}>
                {user?.email}
              </p>
            </div>
          </div>

          <button
            onClick={handleLogout}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs font-bold uppercase tracking-wider text-red-400 hover:bg-red-500/10 border border-red-500/30 transition-colors cursor-pointer self-start sm:self-center"
          >
            <LogOut className="w-4 h-4" />
            <span>Logout</span>
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {[
            {
              title: "Membership Plans",
              desc: "Compare Standard, Pro Performance, and VIP Elite gym memberships.",
              to: "/membership",
              cta: "View Plans",
              icon: CreditCard,
            },
            {
              title: "Certified Trainers",
              desc: "Explore our coaching roster, specialties, and training hours.",
              to: "/trainers",
              cta: "Meet Coaches",
              icon: Dumbbell,
            },
            {
              title: "Book a Tour / Support",
              desc: "Have questions or want a 1-on-1 facility walkthrough? Reach out.",
              to: "/contact",
              cta: "Contact Us",
              icon: PhoneCall,
            },
          ].map((card) => {
            const Icon = card.icon;
            return (
              <div
                key={card.title}
                className="rounded-2xl p-6 flex flex-col justify-between"
                style={{ background: "#181818", border: "1px solid #2A2A2A" }}
              >
                <div>
                  <div
                    className="w-11 h-11 rounded-xl flex items-center justify-center mb-4"
                    style={{ background: "rgba(232,160,32,0.12)", color: "#E8A020" }}
                  >
                    <Icon className="w-5 h-5" />
                  </div>
                  <h2 className="text-lg font-bold mb-2" style={{ color: "#FFF8E8" }}>
                    {card.title}
                  </h2>
                  <p className="text-xs leading-relaxed mb-6" style={{ color: "#c4b89a" }}>
                    {card.desc}
                  </p>
                </div>

                <Link
                  to={card.to}
                  className="inline-flex items-center justify-center py-2.5 px-4 rounded-xl text-xs font-bold uppercase tracking-wider transition-all"
                  style={{ border: "1px solid #E8A020", color: "#E8A020" }}
                >
                  {card.cta} →
                </Link>
              </div>
            );
          })}
        </div>
      </div>
    </main>
  );
}
