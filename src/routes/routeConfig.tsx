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
import BlogCategoriesPage from "@/pages/Dashboard/Blog/categories";
import EditBlogPage from "@/pages/Dashboard/Blog/edit";
import LogsPage from "@/pages/Dashboard/LogsPage";
import ExportsPage from "@/pages/Dashboard/ExportsPage";
import ContactUsPage from "@/pages/Dashboard/ContactUsPage";
import { ROUTES, landingPathForRole } from "./paths";
import ProtectedRoute from "./ProtectedRoute";
import { useSelector } from "react-redux";
import { selectRole } from "@/redux/api/authSlice";

export default function AppRoutes() {
  const role = useSelector(selectRole);
  // Managers have no dashboard home, so "/" and every unknown path resolve to
  // whatever that role is actually allowed to open.
  const landing = landingPathForRole(role);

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
          <Route index element={<Navigate to={landing} replace />} />
          <Route
            path={ROUTES.DASHBOARD}
            element={
              <ProtectedRoute allowedRoles={["admin", "superadmin"]}>
                <DashboardHome />
              </ProtectedRoute>
            }
          />
          <Route
            path={ROUTES.ADMINS}
            element={
              <ProtectedRoute allowedRoles={["admin", "superadmin"]}>
                <AdminsPage />
              </ProtectedRoute>
            }
          />
          <Route
            path={ROUTES.USERS}
            element={
              <ProtectedRoute allowedRoles={["admin", "superadmin"]}>
                <UsersPage />
              </ProtectedRoute>
            }
          />
          <Route
            path={ROUTES.PAYMENTS}
            element={
              <ProtectedRoute allowedRoles={["admin", "superadmin"]}>
                <PaymentsPage />
              </ProtectedRoute>
            }
          />
          <Route
            path={ROUTES.PROPERTIES}
            element={
              <ProtectedRoute allowedRoles={["admin", "superadmin"]}>
                <PropertiesPage />
              </ProtectedRoute>
            }
          />
          {/* Messages carry personal details — scoped like users, matching the backend. */}
          <Route
            path={ROUTES.CONTACT_US}
            element={
              <ProtectedRoute allowedRoles={["admin", "superadmin"]}>
                <ContactUsPage />
              </ProtectedRoute>
            }
          />
          <Route
            path={ROUTES.BLOGS}
            element={
              <ProtectedRoute allowedRoles={["superadmin", "manager"]}>
                <AllBlogs />
              </ProtectedRoute>
            }
          />
          <Route
            path={ROUTES.BLOGS_ADD}
            element={
              <ProtectedRoute allowedRoles={["superadmin", "manager"]}>
                <AddBlogPage />
              </ProtectedRoute>
            }
          />
          {/* Scoped like blogs themselves — categories are part of a manager's remit. */}
          <Route
            path={ROUTES.BLOG_CATEGORIES}
            element={
              <ProtectedRoute allowedRoles={["superadmin", "manager"]}>
                <BlogCategoriesPage />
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
          {/* Exports hand over the whole user base, so superadmin-only here too —
              the backing endpoints enforce it independently. */}
          <Route
            path={ROUTES.EXPORTS}
            element={
              <ProtectedRoute allowedRoles={["superadmin"]}>
                <ExportsPage />
              </ProtectedRoute>
            }
          />
          <Route
            path={ROUTES.BLOGS_EDIT}
            element={
              <ProtectedRoute allowedRoles={["superadmin", "manager"]}>
                <EditBlogPage />
              </ProtectedRoute>
            }
          />
        </Route>

        <Route path="*" element={<Navigate to={landing} replace />} />
      </Routes>
    </ErrorBoundary>
  );
}
