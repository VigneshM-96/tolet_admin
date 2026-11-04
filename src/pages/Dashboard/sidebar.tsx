import * as React from "react";
import {
  CreditCard,
  Download,
  FileText,
  FolderTree,
  Home,
  Mail,
  ScrollText,
  SquareTerminal,
  UserCog,
  Users,
  type LucideIcon,
} from "lucide-react";

import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
  SidebarRail,
} from "@/components/ui/sidebar";
import { ToletBrand } from "@/components/shared/ToletBrand";
import { cn } from "@/lib/utils";
import { selectUser } from "@/redux/api/authSlice";
import { useSelector } from "react-redux";
import { NavMain } from "./nav-main";
import { NavUser } from "./nav-user";

type NavItem = {
  title: string;
  url: string;
  icon?: LucideIcon;
  roles?: string[];
};

const NAV: NavItem[] = [
  {
    title: "Dashboard",
    url: "/dashboard",
    icon: SquareTerminal,
    roles: ["admin", "superadmin"],
  },
  {
    title: "Admins",
    url: "/dashboard/admins",
    icon: UserCog,
    roles: ["admin", "superadmin"],
  },
  {
    title: "Users",
    url: "/dashboard/users",
    icon: Users,
    roles: ["admin", "superadmin"],
  },
  {
    title: "Payments",
    url: "/dashboard/payments",
    icon: CreditCard,
    roles: ["admin", "superadmin"],
  },
  {
    title: "Properties",
    url: "/dashboard/properties",
    icon: Home,
    roles: ["admin", "superadmin"],
  },
  {
    title: "Contact Us",
    url: "/dashboard/contact-us",
    icon: Mail,
    roles: ["admin", "superadmin"],
  },
  {
    title: "Blogs",
    url: "/dashboard/blogs",
    icon: FileText,
    roles: ["superadmin", "manager"],
  },
  {
    title: "Blog Categories",
    url: "/dashboard/blogs/categories",
    icon: FolderTree,
    roles: ["superadmin", "manager"],
  },
  {
    title: "Logs",
    url: "/dashboard/logs",
    icon: ScrollText,
    roles: ["superadmin"],
  },
  {
    title: "Data Exports",
    url: "/dashboard/exports",
    icon: Download,
    roles: ["superadmin"],
  },
];

export function AppSidebar(props: React.ComponentProps<typeof Sidebar>) {
  const userData = useSelector(selectUser);
  const userName = userData?.admin?.name ?? "Admin";
  const userEmail = userData?.admin?.email ?? "";
  const role = userData?.admin?.role ?? "";

  const userInfo = React.useMemo(
    () => ({
      name: userName,
      email: userEmail,
      avatar: "/avatar-1.jpg",
      role,
    }),
    [userName, userEmail, role],
  );

  return (
    <Sidebar collapsible="offcanvas" {...props}>
      <SidebarHeader className="bg-primary-950/50">
        <div className={cn("flex items-start justify-start")}>
          <div className={cn("border-b p-3 h-16 w-full")}>
            <ToletBrand height={28} showSubtitle={false} />
          </div>
        </div>
      </SidebarHeader>

      <SidebarContent className="bg-primary-950/50">
        <NavMain items={NAV} role={role} />
      </SidebarContent>

      <SidebarFooter className="bg-primary-950/50">
        <NavUser user={userInfo} />
      </SidebarFooter>

      <SidebarRail />
    </Sidebar>
  );
}
