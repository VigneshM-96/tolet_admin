import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";
import {
  SidebarInset,
  SidebarProvider,
  SidebarTrigger,
} from "@/components/ui/sidebar";
import { AppSidebar } from "@/pages/Dashboard/sidebar";
import { useEffect } from "react";
import { Link, Outlet, useLocation, useNavigate } from "react-router-dom";

const formatLabel = (s: string) =>
  decodeURIComponent(s)
    .split("-")
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(" ");

const DashboardLayout = () => {
  const pathname = useLocation().pathname;
  const navigate = useNavigate();

  useEffect(() => {
    if (pathname === "/") {
      navigate("/dashboard");
    }
  }, [pathname]);

  const allSegs = pathname === "/" ? [] : pathname.split("/").filter(Boolean);
  const hasDashboardPrefix = allSegs[0]?.toLowerCase() === "dashboard";

  const segs = hasDashboardPrefix ? allSegs.slice(1) : allSegs;
  const baseHref = hasDashboardPrefix ? "/dashboard" : "";

  return (
    <SidebarProvider>
      <AppSidebar />

      <SidebarInset>
        <header className="sticky top-0 z-40 flex h-14 sm:h-16 shrink-0 items-center gap-2 border-b bg-background transition-[width,height] ease-linear group-has-data-[collapsible=icon]/sidebar-wrapper:h-12">
          <div className="flex w-full min-w-0 items-center gap-2 px-3 sm:px-4">
            <SidebarTrigger className="md:hidden shrink-0" />

            <Breadcrumb className="min-w-0 overflow-hidden">
              <BreadcrumbList>
                <BreadcrumbItem>
                  {segs.length === 0 &&
                  (pathname === "/" || hasDashboardPrefix) ? (
                    <BreadcrumbPage>Dashboard</BreadcrumbPage>
                  ) : (
                    <BreadcrumbLink asChild>
                      <Link to={hasDashboardPrefix ? "/dashboard" : "/"}>
                        Dashboard
                      </Link>
                    </BreadcrumbLink>
                  )}
                </BreadcrumbItem>

                {segs.map((seg, i) => {
                  const href = baseHref + "/" + segs.slice(0, i + 1).join("/");
                  const isLast = i === segs.length - 1;

                  return (
                    <span key={`${seg}-${i}`} className="flex items-center">
                      <BreadcrumbSeparator className="hidden md:block" />
                      <BreadcrumbItem
                        className={isLast ? "hidden md:block" : ""}
                      >
                        {isLast ? (
                          <BreadcrumbPage>{formatLabel(seg)}</BreadcrumbPage>
                        ) : (
                          <BreadcrumbLink asChild>
                            <Link to={href}>{formatLabel(seg)}</Link>
                          </BreadcrumbLink>
                        )}
                      </BreadcrumbItem>
                    </span>
                  );
                })}
              </BreadcrumbList>
            </Breadcrumb>
          </div>
        </header>

        <div className="flex flex-1 flex-col gap-4 px-3 sm:px-4 pt-0 min-h-screen min-w-0 overflow-x-hidden overflow-y-auto mt-3 sm:mt-4">
          <Outlet />
        </div>
      </SidebarInset>
    </SidebarProvider>
  );
};

export default DashboardLayout;
