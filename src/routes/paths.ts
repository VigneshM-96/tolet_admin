export const ROUTES = {
  LOGIN: "/login",
  DASHBOARD: "/dashboard",
  ADMINS: "/dashboard/admins",
  USERS: "/dashboard/users",
  PAYMENTS: "/dashboard/payments",
  PROPERTIES: "/dashboard/properties",
  BLOGS: "/dashboard/blogs",
  BLOGS_ADD: "/dashboard/blogs/add",
  BLOG_CATEGORIES: "/dashboard/blogs/categories",
  BLOGS_EDIT: "/dashboard/blogs/edit/:id",
  LOGS: "/dashboard/logs",
  EXPORTS: "/dashboard/exports",
  CONTACT_US: "/dashboard/contact-us",
} as const;

/**
 * Where a role belongs when it lands with no destination of its own — after
 * sign-in, at "/", or when a guard turns it away.
 *
 * Managers have no access to the dashboard home, so sending them there would
 * bounce them straight back out and loop. Blogs is their whole remit.
 */
export function landingPathForRole(role?: string | null): string {
  return role === "manager" ? ROUTES.BLOGS : ROUTES.DASHBOARD;
}
