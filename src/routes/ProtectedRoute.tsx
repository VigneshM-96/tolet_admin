import {
  selectInitialized,
  selectRole,
  selectUser,
} from "@/redux/api/authSlice";
import { useSelector } from "react-redux";
import { Navigate } from "react-router-dom";
import { ROUTES, landingPathForRole } from "./paths";

interface ProtectedRouteProps {
  allowedRoles?: string[];
  children: React.ReactNode;
}

export default function ProtectedRoute({
  allowedRoles,
  children,
}: ProtectedRouteProps) {
  const initialized = useSelector(selectInitialized);
  const user = useSelector(selectUser);
  const role = useSelector(selectRole);

  if (!initialized) {
    return null;
  }

  if (!user) {
    return <Navigate to={ROUTES.LOGIN} replace />;
  }

  if (allowedRoles && role && !allowedRoles.includes(role)) {
    // Must be role-aware: sending a manager to the dashboard they cannot open
    // would bounce them back here and loop forever.
    return <Navigate to={landingPathForRole(role)} replace />;
  }

  return <>{children}</>;
}
