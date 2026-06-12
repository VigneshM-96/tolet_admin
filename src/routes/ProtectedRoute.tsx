import {
  selectInitialized,
  selectRole,
  selectUser,
} from "@/redux/api/authSlice";
import { useSelector } from "react-redux";
import { Navigate } from "react-router-dom";
import { ROUTES } from "./paths";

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
    return <Navigate to={ROUTES.DASHBOARD} replace />;
  }

  return <>{children}</>;
}
