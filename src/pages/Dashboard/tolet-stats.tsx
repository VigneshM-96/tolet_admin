import { Building2, CreditCard, Home, Users } from "lucide-react";
import { StatCard } from "./components/stat-card";

const TOLET_STATS = [
  { title: "Total Users", value: 0, icon: <Users className="h-5 w-5" /> },
  { title: "Total Properties", value: 0, icon: <Home className="h-5 w-5" /> },
  { title: "Total Payments", value: 0, icon: <CreditCard className="h-5 w-5" /> },
  { title: "Pending Approvals", value: 0, icon: <Building2 className="h-5 w-5" /> },
];

export function ToletDashboardStats() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-[#191c1e]">Dashboard</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Overview of your Tolet platform. Statistics will populate once data is connected.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {TOLET_STATS.map((item) => (
          <StatCard
            key={item.title}
            title={item.title}
            value={item.value}
            icon={item.icon}
          />
        ))}
      </div>

      <div className="rounded-xl border border-dashed border-[#0b8be0]/30 bg-[#eff8ff]/40 p-8 text-center">
        <p className="text-sm font-medium text-[#191c1e]">No activity yet</p>
        <p className="mt-1 text-sm text-muted-foreground">
          User signups, property listings, and payments will appear here once integrated.
        </p>
      </div>
    </div>
  );
}
