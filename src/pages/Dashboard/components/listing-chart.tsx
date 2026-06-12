import { useGetListingPieChartStatsQuery } from "@/redux/store/endpoints/dashboardEndpoints";
import { Cell, Legend, Pie, PieChart, ResponsiveContainer, Tooltip } from "recharts";

type ApiData = {
   totalPending?: number;
   totalSuspended?: number;
   totalRejected?: number;
   totalApproved?: number;
   totalFeatured?: number;
   totalSold?: number;
};

const COLORS: Record<string, string> = {
   approved: "#3b82f6",
   featured: "#60a5fa",
   pending: "#93c5fd",
   rejected: "#dbeafe",
   sold: "#1e40af",
   suspended: "#bfdbfe",
};

const toNum = (v: unknown) => (typeof v === "number" && Number.isFinite(v) ? v : 0);

export default function ListingStatusPieChart() {
   const { data, isLoading, isError } = useGetListingPieChartStatsQuery();

   if (isLoading) {
      return (
         <div className="h-[320px] w-full flex items-center justify-center text-sm text-muted-foreground">
            Loading chart...
         </div>
      );
   }

   if (isError || !data?.data) {
      return (
         <div className="h-[320px] w-full flex items-center justify-center text-sm text-red-500">
            Failed to load chart data
         </div>
      );
   }

   const d = data.data as ApiData;

   const chartData = [
      { name: "Approved", value: toNum(d.totalApproved) },
      { name: "Featured", value: toNum(d.totalFeatured) },
      { name: "Pending", value: toNum(d.totalPending) },
      { name: "Rejected", value: toNum(d.totalRejected) },
      { name: "Suspended", value: toNum(d.totalSuspended) },
      ...(d.totalSold !== undefined ? [{ name: "Sold", value: toNum(d.totalSold) }] : []),
   ].map((item) => ({
      ...item,
      fill: COLORS[item.name.toLowerCase()] ?? "#e2e8f0",
   }));

   const total = chartData.reduce((sum, item) => sum + toNum(item.value), 0);

   console.log('data ===> ', total)
   return (
      <div className="h-[320px] w-full">
         <ResponsiveContainer width="100%" height="100%">
            <PieChart>
               <Pie
                  data={chartData}
                  dataKey="value"
                  innerRadius="68%"
                  outerRadius="90%"
                  paddingAngle={4}
                  stroke="white"
                  strokeWidth={3}
                  isAnimationActive
               >
                  {chartData.map((entry, index) => (
                     <Cell key={index} fill={entry.fill} />
                  ))}
               </Pie>

               <text
                  x="50%"
                  y="46%"
                  textAnchor="middle"
                  dominantBaseline="middle"
                  className="fill-slate-900 text-xl font-semibold"
               >
                  {total}
               </text>
               <text
                  x="50%"
                  y="55%"
                  textAnchor="middle"
                  dominantBaseline="middle"
                  className="fill-slate-500 text-sm"
               >
                  Total Listings
               </text>

               <Tooltip
                  contentStyle={{
                     borderRadius: 8,
                     border: "1px solid #E5E7EB",
                     fontSize: 13,
                     backgroundColor: "#ffffff",
                  }}
               />

               <Legend
                  verticalAlign="bottom"
                  iconType="circle"
                  iconSize={10}
                  wrapperStyle={{ fontSize: 13 }}
               />
            </PieChart>
         </ResponsiveContainer>
      </div>
   );
}
