import { Routes, Route, useLocation } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import Home from "./pages/Home";
import Membership from "./pages/Membership";
import TrainersPage from "./pages/Trainers";
import Contact from "./pages/Contact";
import Login from "./pages/Login";
import Register from "./pages/Register";
import OwnerRegister from "./pages/OwnerRegister";
import UserDashboard from "./pages/UserDashboard";
import NotFound from "./pages/NotFound";
import ProtectedRoute from "./components/ProtectedRoute";

// Owner Portal (previously misnamed /admin)
import OwnerLayout from "./pages/owner/OwnerLayout";
import OwnerDashboard from "./pages/owner/OwnerDashboard";
import Admission from "./pages/owner/Admission";
import Members from "./pages/owner/Members";
import Defaulters from "./pages/owner/Defaulters";
import Trainers from "./pages/owner/Trainers";
import Enquiries from "./pages/owner/Enquiries";

// Platform Admin Portal
import AdminLayout from "./pages/admin/AdminLayout";
import AdminDashboard from "./pages/admin/AdminDashboard";
import AdminUsers from "./pages/admin/AdminUsers";
import AdminMemberships from "./pages/admin/AdminMemberships";
import AdminStaff from "./pages/admin/AdminStaff";
import AdminEnquiries from "./pages/admin/AdminEnquiries";
import AdminProfile from "./pages/admin/AdminProfile";
import OwnerApproval from "./pages/admin/OwnerApproval";
import OwnerManagement from "./pages/admin/OwnerManagement";

import Navbar from "./components/Navbar";
import WhatsAppButton from "./components/WhatsAppButton";
import ScrollProgress from "./components/ScrollProgress";

const pageTransition = {
  initial: { opacity: 0, y: 8 },
  animate: { opacity: 1, y: 0 },
  exit: { opacity: 0, y: -8 },
  transition: { duration: 0.25, ease: "easeOut" },
};

function PageWrapper({ children }) {
  return <motion.div {...pageTransition}>{children}</motion.div>;
}

export default function App() {
  const location = useLocation();
  const isAuthModal = location.pathname === "/login" || location.pathname === "/register";
  const isPortal =
    location.pathname.startsWith("/admin") || location.pathname.startsWith("/owner");
  const isHome = location.pathname === "/" || isAuthModal;

  return (
    <>
      {!isPortal && <ScrollProgress />}
      {!isPortal && <Navbar />}
      {!isPortal && <WhatsAppButton />}

      {!isPortal && isHome && (
        <div
          className={`transition-all duration-300 ${
            isAuthModal
              ? "filter blur-[6px] brightness-90 pointer-events-none select-none scale-[0.995] origin-center"
              : ""
          }`}
        >
          <Home />
        </div>
      )}

      <AnimatePresence mode="wait">
        <Routes location={location} key={location.pathname}>
          {/* Public routes */}
          <Route path="/" element={null} />
          <Route path="/membership" element={<PageWrapper><Membership /></PageWrapper>} />
          <Route path="/trainers" element={<PageWrapper><TrainersPage /></PageWrapper>} />
          <Route path="/contact" element={<PageWrapper><Contact /></PageWrapper>} />

          {/* Authentication */}
          <Route path="/login" element={<Login />} />
          <Route path="/admin/login" element={<Login adminMode />} />
          <Route path="/register" element={<Register />} />
          <Route path="/owner-register" element={<PageWrapper><OwnerRegister /></PageWrapper>} />

          {/* User Dashboard */}
          <Route
            path="/dashboard"
            element={
              <ProtectedRoute allowedRoles={["USER", "VISITOR"]}>
                <PageWrapper><UserDashboard /></PageWrapper>
              </ProtectedRoute>
            }
          />

          {/* Owner Portal (temporarily bypassed in local dev via ProtectedRoute) */}
          <Route
            path="/owner"
            element={
              <ProtectedRoute ownerOnly>
                <OwnerLayout />
              </ProtectedRoute>
            }
          >
            <Route index element={<OwnerDashboard />} />
            <Route path="admission" element={<Admission />} />
            <Route path="members" element={<Members />} />
            <Route path="defaulters" element={<Defaulters />} />
            <Route path="trainers" element={<Trainers />} />
            <Route path="enquiries" element={<Enquiries />} />
          </Route>

          {/* Admin Portal (strictly protected for ADMIN role) */}
          <Route
            path="/admin"
            element={
              <ProtectedRoute allowedRoles={["ADMIN"]}>
                <AdminLayout />
              </ProtectedRoute>
            }
          >
            <Route index element={<AdminDashboard />} />
            <Route path="dashboard" element={<AdminDashboard />} />
            <Route path="users" element={<AdminUsers />} />
            <Route path="memberships" element={<AdminMemberships />} />
            <Route path="staff" element={<AdminStaff />} />
            <Route path="enquiries-admin" element={<AdminEnquiries />} />
            <Route path="profile" element={<AdminProfile />} />
            <Route path="approvals" element={<OwnerApproval />} />
            <Route path="owners" element={<OwnerManagement />} />
          </Route>

          {/* 404 Catch-all */}
          <Route path="*" element={<PageWrapper><NotFound /></PageWrapper>} />
        </Routes>
      </AnimatePresence>
    </>
  );
}
