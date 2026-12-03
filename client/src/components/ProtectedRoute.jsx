import { Navigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

// ============================================================================
// TEMPORARY DEVELOPMENT-ONLY BYPASS FOR OWNER & ADMIN ROUTES
// Allows direct access to /owner and /admin pages during local development.
// Automatically disabled in production builds (import.meta.env.DEV === false).
// Backend API endpoints still enforce requireAuth + requireOwner / requireAdmin.
// ============================================================================
const DEV_BYPASS_OWNER_AUTH = import.meta.env.DEV && true;
const DEV_BYPASS_ADMIN_AUTH = import.meta.env.DEV && true;

export default function ProtectedRoute({
  children,
  ownerOnly = false,
  allowedRoles = null,
}) {
  const { user, loading } = useAuth();

  if (loading) return null;

  const isOwnerRoute =
    ownerOnly || (Array.isArray(allowedRoles) && allowedRoles.includes("OWNER"));
  const isAdminRoute =
    Array.isArray(allowedRoles) && allowedRoles.includes("ADMIN");

  if (isOwnerRoute && DEV_BYPASS_OWNER_AUTH) {
    return children;
  }

  if (isAdminRoute && DEV_BYPASS_ADMIN_AUTH) {
    return children;
  }

  if (!user) {
    return <Navigate to={isAdminRoute ? "/admin/login" : "/login"} replace />;
  }

  const normalizedRole = user.role === "VISITOR" ? "USER" : user.role;

  if (ownerOnly && normalizedRole !== "OWNER") {
    return <Navigate to="/" replace />;
  }

  if (Array.isArray(allowedRoles) && allowedRoles.length > 0) {
    const normalizedAllowed = allowedRoles.flatMap((r) =>
      r === "VISITOR" ? ["USER"] : r === "ADMIN" ? ["ADMIN", "SUPER_ADMIN"] : [r]
    );
    if (!normalizedAllowed.includes(normalizedRole)) {
      return <Navigate to="/" replace />;
    }
  }

  return children;
}
