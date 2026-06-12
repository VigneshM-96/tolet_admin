import { useGetAllDashboardSummaryQuery } from "@/redux/store/endpoints/dashboardEndpoints";
import StackedGrowthChart from "./event-line-charts";
import InquiriesTable from "./inquiry-table";
import ListingsStatusChart from "./listing-chart";
import { StatCard } from "./stat-card";
import { DASHBOARD_STATS } from "./stats-map";
import { EnquiriesOverview } from "./events-overview";

export function StatsSection() {
    const { data, isLoading, error } = useGetAllDashboardSummaryQuery();
    const stats = data?.data;

    return (
        <div className="w-full space-y-4">
            <div className="w-full">
                <div className="lg:hidden -mx-1">
                    <div className="flex gap-3 overflow-x-auto px-1 pb-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
                        {DASHBOARD_STATS.map((item) => (
                            <div key={item.key} className="min-w-[240px] sm:min-w-[260px] shrink-0">
                                <StatCard
                                    title={item.title}
                                    value={stats?.[item.key]}
                                    icon={item.icon}
                                    isLoading={isLoading}
                                    error={error}
                                />
                            </div>
                        ))}
                    </div>
                </div>

                <div className="hidden lg:grid grid-cols-5 gap-4 w-full">
                    {DASHBOARD_STATS.map((item) => (
                        <StatCard
                            key={item.key}
                            title={item.title}
                            value={stats?.[item.key]}
                            icon={item.icon}
                            isLoading={isLoading}
                            error={error}
                        />
                    ))}
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-6 gap-4 w-full">
                <div className="lg:col-span-4">
                    <StackedGrowthChart />
                </div>

                <div className="lg:col-span-2">
                    <ListingsStatusChart />
                </div>

                <div className="lg:col-span-3">
                    <InquiriesTable />
                </div>

                <div className="lg:col-span-3">
                    <EnquiriesOverview />
                </div>
            </div>
        </div>
    );
}
