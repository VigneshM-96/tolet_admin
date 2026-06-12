import type { DashboardAnalyticsFilter } from "@/common/dashboard.interface";
import { useGetDashboardAnalyticsInfoQuery } from "@/redux/store/endpoints/dashboardEndpoints";
import { ChevronDown } from "lucide-react";
import { useMemo, useState } from "react";
import {
   Area,
   AreaChart,
   CartesianGrid,
   ResponsiveContainer,
   Tooltip,
   XAxis,
   YAxis,
} from "recharts";

type FilterLabel = "All Time" | "2026" | "Last 6 Months" | "Last 3 Months" | "Last Week";

const filterOptions: { value: FilterLabel; label: string; apiValue: DashboardAnalyticsFilter }[] = [
   { value: "All Time", label: "All Time", apiValue: "all_time" },
   { value: "2026", label: "2026", apiValue: "2026" },
   { value: "Last 6 Months", label: "Last 6 Months", apiValue: "last_6_months" },
   { value: "Last 3 Months", label: "Last 3 Months", apiValue: "last_3_months" },
   { value: "Last Week", label: "Last Week", apiValue: "last_week" },
];

type ChartPoint = { period: string; listings: number; enquiries: number };

function toCumulative(data: ChartPoint[]): ChartPoint[] {
   let l = 0;
   let e = 0;

   return data.map((d) => {
      l += Number(d.listings || 0);
      e += Number(d.enquiries || 0);
      return { period: d.period, listings: l, enquiries: e };
   });
}

const StackedGrowthChart = ({ isAnimationActive = true }: { isAnimationActive?: boolean }) => {
   const [selectedFilter, setSelectedFilter] = useState<FilterLabel>("All Time");
   const [isOpen, setIsOpen] = useState(false);

   const apiFilter = useMemo(() => {
      return filterOptions.find((o) => o.value === selectedFilter)?.apiValue ?? "all_time";
   }, [selectedFilter]);

   const { data, isLoading, isError } = useGetDashboardAnalyticsInfoQuery(
      { filter_type: apiFilter },
      { refetchOnMountOrArgChange: true }
   );

   const chartData: ChartPoint[] = useMemo(() => {
      const rows = data?.data ?? [];
      const mapped = rows.map((r) => ({
         period: String(r.period ?? "-"),
         listings: Number(r.listings ?? 0),
         enquiries: Number(r.enquiries ?? 0),
      }));
      return toCumulative(mapped);
   }, [data]);

   return (
      <div
         style={{
            width: "100%",
            backgroundColor: "#f8fbff",
            borderRadius: "16px",
            padding: "10px",
            boxShadow: "0 4px 20px rgba(160, 216, 239, 0.15)",
         }}
      >
         <div style={{ display: "flex", justifyContent: "flex-end", marginBottom: "20px" }}>
            <div style={{ position: "relative", width: "180px" }}>
               <button
                  onClick={() => setIsOpen(!isOpen)}
                  style={{
                     display: "flex",
                     alignItems: "center",
                     justifyContent: "space-between",
                     width: "100%",
                     padding: "10px 16px",
                     fontSize: "14px",
                     fontWeight: "600",
                     color: "#1e293b",
                     backgroundColor: "#ffffff",
                     border: "1px solid #cbd5e1",
                     borderRadius: "10px",
                     boxShadow: "0 2px 8px rgba(0,0,0,0.06)",
                     cursor: "pointer",
                     transition: "all 0.2s ease",
                  }}
                  onMouseEnter={(e) => (e.currentTarget.style.boxShadow = "0 4px 16px rgba(0,0,0,0.1)")}
                  onMouseLeave={(e) => (e.currentTarget.style.boxShadow = "0 2px 8px rgba(0,0,0,0.06)")}
               >
                  <span>{filterOptions.find((o) => o.value === selectedFilter)?.label || "All Time"}</span>
                  <ChevronDown
                     size={18}
                     style={{
                        transition: "transform 0.2s ease",
                        transform: isOpen ? "rotate(180deg)" : "rotate(0deg)",
                        color: "#a0d8ef",
                     }}
                  />
               </button>

               {isOpen && (
                  <div
                     style={{
                        position: "absolute",
                        top: "100%",
                        left: 0,
                        right: 0,
                        marginTop: "6px",
                        backgroundColor: "#ffffff",
                        border: "1px solid #cbd5e1",
                        borderRadius: "10px",
                        boxShadow: "0 10px 24px rgba(0,0,0,0.12)",
                        overflow: "hidden",
                        zIndex: 10,
                     }}
                  >
                     {filterOptions.map((option) => (
                        <div
                           key={option.value}
                           onClick={() => {
                              setSelectedFilter(option.value);
                              setIsOpen(false);
                           }}
                           style={{
                              padding: "10px 16px",
                              fontSize: "14px",
                              cursor: "pointer",
                              backgroundColor: selectedFilter === option.value ? "#ebf8ff" : "transparent",
                              color: selectedFilter === option.value ? "#0c4a6e" : "#1e293b",
                              transition: "background-color 0.2s ease",
                           }}
                           onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = "#f1f5f9")}
                           onMouseLeave={(e) => {
                              e.currentTarget.style.backgroundColor =
                                 selectedFilter === option.value ? "#ebf8ff" : "transparent";
                           }}
                        >
                           {option.label}
                        </div>
                     ))}
                  </div>
               )}
            </div>
         </div>

         {/* Optional: tiny status handling without changing visuals much */}
         {isLoading && (
            <div style={{ padding: "8px 4px", fontSize: 12, color: "#64748b" }}>
               Loading analytics...
            </div>
         )}
         {isError && (
            <div style={{ padding: "8px 4px", fontSize: 12, color: "#b91c1c" }}>
               Failed to load analytics.
            </div>
         )}

         <ResponsiveContainer width="100%" height={290}>
            <AreaChart data={chartData} margin={{ top: 10, right: 20, left: 10, bottom: 30 }}>
               <defs>
                  <linearGradient id="colorListings" x1="0" y1="0" x2="0" y2="1">
                     <stop offset="5%" stopColor="#a0d8ef" stopOpacity={0.8} />
                     <stop offset="95%" stopColor="#a0d8ef" stopOpacity={0} />
                  </linearGradient>
                  <linearGradient id="colorEnquiries" x1="0" y1="0" x2="0" y2="1">
                     <stop offset="5%" stopColor="#b0e0ff" stopOpacity={0.8} />
                     <stop offset="95%" stopColor="#b0e0ff" stopOpacity={0} />
                  </linearGradient>
               </defs>

               <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
               <XAxis dataKey="period" stroke="#64748b" tick={{ fontSize: 13 }} />
               <YAxis stroke="#64748b" tick={{ fontSize: 13 }} />

               <Tooltip
                  contentStyle={{
                     backgroundColor: "#ffffff",
                     border: "1px solid #e2e8f0",
                     borderRadius: "10px",
                     boxShadow: "0 8px 20px rgba(0,0,0,0.08)",
                  }}
               />

               <Area
                  type="monotone"
                  dataKey="listings"
                  name="Cumulative Listings"
                  stackId="1"
                  stroke="#a0d8ef"
                  strokeWidth={3}
                  fillOpacity={1}
                  fill="url(#colorListings)"
                  isAnimationActive={isAnimationActive}
               />
               <Area
                  type="monotone"
                  dataKey="enquiries"
                  name="Cumulative Enquiries"
                  stackId="1"
                  stroke="#b0e0ff"
                  strokeWidth={3}
                  fillOpacity={1}
                  fill="url(#colorEnquiries)"
                  isAnimationActive={isAnimationActive}
               />
            </AreaChart>
         </ResponsiveContainer>
      </div>
   );
};

export default StackedGrowthChart;
