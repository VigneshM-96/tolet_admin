import { Building2, CreditCard, Eye, Handshake, Home, Users } from "lucide-react";
import { useState } from "react";
import type { DashboardChartPeriod } from "@/redux/api/api";
import {
  useGetDashboardSummaryQuery,
  useGetPaymentsChartQuery,
  useGetPropertiesChartQuery,
} from "@/redux/api/api";
import { ROUTES } from "@/routes/paths";
import { DashboardTrendChart } from "./components/dashboard-trend-chart";
import { StatCard } from "./components/stat-card";

export function ToletDashboardStats() {
  const [propertiesPeriod, setPropertiesPeriod] = useState<DashboardChartPeriod>("month");
  const [paymentsPeriod, setPaymentsPeriod] = useState<DashboardChartPeriod>("month");

  const {
    data: summary,
    isLoading: summaryLoading,
    isError: summaryError,
  } = useGetDashboardSummaryQuery();

  const {
    data: propertiesChart,
    isLoading: propertiesChartLoading,
    isError: propertiesChartError,
  } = useGetPropertiesChartQuery(propertiesPeriod);

  const {
    data: paymentsChart,
    isLoading: paymentsChartLoading,
    isError: paymentsChartError,
  } = useGetPaymentsChartQuery(paymentsPeriod);

  const statCards = [
    {
      title: "Total Users",
      value: summary?.totalUsers ?? 0,
      icon: <Users className="h-5 w-5" />,
      to: ROUTES.USERS,
    },
    {
      title: "Total Properties",
      value: summary?.totalProperties ?? 0,
      icon: <Home className="h-5 w-5" />,
      to: ROUTES.PROPERTIES,
    },
    {
      title: "Total Payments",
      value: summary?.totalPayments ?? 0,
      icon: <CreditCard className="h-5 w-5" />,
      to: ROUTES.PAYMENTS,
    },
    {
      title: "Pending Approvals",
      value: summary?.pendingApprovals ?? 0,
      icon: <Building2 className="h-5 w-5" />,
      to: `${ROUTES.PROPERTIES}?status=pending`,
    },
  ];

  const viewCards = [
    {
      title: "Total Property Views",
      value: summary?.totalPropertyViews ?? 0,
      icon: <Eye className="h-5 w-5" />,
      to: ROUTES.PROPERTIES,
    },
    {
      title: "Landlord Property Views",
      value: summary?.landlordPropertyViews ?? 0,
      icon: <Home className="h-5 w-5" />,
    },
    {
      title: "Channel Partner Property Views",
      value: summary?.channelPartnerPropertyViews ?? 0,
      icon: <Handshake className="h-5 w-5" />,
    },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-[#191c1e]">Dashboard</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Overview of users, properties, payments, and moderation activity.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {statCards.map((item) => (
          <StatCard
            key={item.title}
            title={item.title}
            value={item.value}
            icon={item.icon}
            to={item.to}
            isLoading={summaryLoading}
            error={summaryError}
          />
        ))}
      </div>

      <div>
        <p className="mb-3 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
          Unique Property Views
        </p>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          {viewCards.map((item) => (
            <StatCard
              key={item.title}
              title={item.title}
              value={item.value}
              icon={item.icon}
              to={item.to}
              isLoading={summaryLoading}
              error={summaryError}
            />
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
        <DashboardTrendChart
          title="Properties Added"
          description="New property listings over time."
          period={propertiesPeriod}
          onPeriodChange={setPropertiesPeriod}
          data={propertiesChart?.data}
          isLoading={propertiesChartLoading}
          isError={propertiesChartError}
          valueKey="count"
          valueLabel="Properties"
          barColor="#0b8be0"
        />

        <DashboardTrendChart
          title="Payments Received"
          description="Successful payments by period."
          period={paymentsPeriod}
          onPeriodChange={setPaymentsPeriod}
          data={paymentsChart?.data}
          isLoading={paymentsChartLoading}
          isError={paymentsChartError}
          valueKey="count"
          valueLabel="Payments"
          barColor="#006c47"
        />
      </div>
    </div>
  );
}
