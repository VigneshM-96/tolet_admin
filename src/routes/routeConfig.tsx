import { Route, Routes, Navigate } from "react-router-dom";
import ErrorBoundary from "@/components/ErrorBoundary";
import AuthLayout from "@/layouts/AuthLayout";
import DashboardLayout from "@/layouts/DashboardLayout";
import AdminLogin from "@/pages/Auth/LoginPage";
import DashboardHome from "@/pages/Dashboard";
import AdminsPage from "@/pages/Dashboard/AdminsPage";
import UsersPage from "@/pages/Dashboard/UsersPage";
import PaymentsPage from "@/pages/Dashboard/PaymentsPage";
import PropertiesPage from "@/pages/Dashboard/PropertiesPage";
import AllBlogs from "@/pages/Dashboard/Blog";
import AddBlogPage from "@/pages/Dashboard/Blog/add";
import EditBlogPage from "@/pages/Dashboard/Blog/edit";
import LogsPage from "@/pages/Dashboard/LogsPage";
import { ROUTES } from "./paths";
import ProtectedRoute from "./ProtectedRoute";

export default function AppRoutes() {
  return (
    <ErrorBoundary>
      <Routes>
        <Route element={<AuthLayout />}>
          <Route path={ROUTES.LOGIN} element={<AdminLogin />} />
        </Route>

        <Route
          path="/"
          element={
            <ProtectedRoute allowedRoles={["admin", "superadmin", "manager"]}>
              <DashboardLayout />
            </ProtectedRoute>
          }
        >
          <Route index element={<Navigate to={ROUTES.DASHBOARD} replace />} />
          <Route path={ROUTES.DASHBOARD} element={<DashboardHome />} />
          <Route path={ROUTES.ADMINS} element={<AdminsPage />} />
          <Route path={ROUTES.USERS} element={<UsersPage />} />
          <Route path={ROUTES.PAYMENTS} element={<PaymentsPage />} />
          <Route path={ROUTES.PROPERTIES} element={<PropertiesPage />} />
          <Route
            path={ROUTES.BLOGS}
            element={
              <ProtectedRoute allowedRoles={["superadmin"]}>
                <AllBlogs />
              </ProtectedRoute>
            }
          />
          <Route
            path={ROUTES.BLOGS_ADD}
            element={
              <ProtectedRoute allowedRoles={["superadmin"]}>
                <AddBlogPage />
              </ProtectedRoute>
            }
          />
          {/* The audit trail is superadmin-only, matching the backend route guard. */}
          <Route
            path={ROUTES.LOGS}
            element={
              <ProtectedRoute allowedRoles={["superadmin"]}>
                <LogsPage />
              </ProtectedRoute>
            }
          />
          <Route
            path={ROUTES.BLOGS_EDIT}
            element={
              <ProtectedRoute allowedRoles={["superadmin"]}>
                <EditBlogPage />
              </ProtectedRoute>
            }
          />
        </Route>

        <Route path="*" element={<Navigate to={ROUTES.DASHBOARD} replace />} />
      </Routes>
    </ErrorBoundary>
  );
}
