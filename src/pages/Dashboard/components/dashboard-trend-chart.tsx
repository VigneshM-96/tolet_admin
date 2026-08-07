import type { DashboardChartPeriod } from "@/redux/api/api";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

const PERIOD_OPTIONS: { value: DashboardChartPeriod; label: string }[] = [
  { value: "week", label: "Last 7 days" },
  { value: "month", label: "Last 30 days" },
  { value: "year", label: "Last 12 months" },
];

type ChartPoint = {
  label: string;
  count: number;
  amountInr?: number;
};

type DashboardTrendChartProps = {
  title: string;
  description?: string;
  period: DashboardChartPeriod;
  onPeriodChange: (period: DashboardChartPeriod) => void;
  data?: ChartPoint[];
  isLoading?: boolean;
  isError?: boolean;
  valueKey?: "count" | "amountInr";
  valueLabel?: string;
  barColor?: string;
};

export function DashboardTrendChart({
  title,
  description,
  period,
  onPeriodChange,
  data = [],
  isLoading,
  isError,
  valueKey = "count",
  valueLabel = "Count",
  barColor = "#0b8be0",
}: DashboardTrendChartProps) {
  return (
    <Card className="rounded-xl border border-[#e5e7eb] shadow-xs">
      <CardHeader className="flex flex-row items-start justify-between gap-4 space-y-0 pb-4">
        <div>
          <CardTitle className="text-base font-semibold text-[#191c1e]">{title}</CardTitle>
          {description ? (
            <p className="mt-1 text-sm text-muted-foreground">{description}</p>
          ) : null}
        </div>

        <Select value={period} onValueChange={(value) => onPeriodChange(value as DashboardChartPeriod)}>
          <SelectTrigger className="w-[150px]">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {PERIOD_OPTIONS.map((option) => (
              <SelectItem key={option.value} value={option.value}>
                {option.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </CardHeader>

      <CardContent>
        {isLoading ? (
          <Skeleton className="h-[280px] w-full rounded-lg" />
        ) : isError ? (
          <div className="flex h-[280px] items-center justify-center text-sm text-red-500">
            Failed to load chart data.
          </div>
        ) : data.length === 0 ? (
          <div className="flex h-[280px] items-center justify-center text-sm text-muted-foreground">
            No data for this period.
          </div>
        ) : (
          <ResponsiveContainer width="100%" height={280}>
            <BarChart data={data} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#eef2f7" vertical={false} />
              <XAxis
                dataKey="label"
                tick={{ fontSize: 11, fill: "#6b7280" }}
                tickFormatter={(value: string) =>
                  period === "year"
                    ? String(value).replace(/\s(\d{2})(\d{2})$/, " '$2")
                    : value
                }
                interval={period === "month" ? 4 : 0}
                angle={period === "year" ? -35 : 0}
                textAnchor={period === "year" ? "end" : "middle"}
                height={period === "year" ? 56 : 30}
                axisLine={false}
                tickLine={false}
              />
              <YAxis
                tick={{ fontSize: 11, fill: "#6b7280" }}
                axisLine={false}
                tickLine={false}
                allowDecimals={false}
              />
              <Tooltip
                cursor={{ fill: "rgba(11, 139, 224, 0.08)" }}
                contentStyle={{
                  borderRadius: "10px",
                  border: "1px solid #e5e7eb",
                  boxShadow: "0 8px 20px rgba(0,0,0,0.08)",
                }}
                formatter={(value) => [
                  valueKey === "amountInr" ? `₹${Number(value).toLocaleString("en-IN")}` : value,
                  valueLabel,
                ]}
              />
              <Bar
                dataKey={valueKey}
                name={valueLabel}
                fill={barColor}
                radius={[6, 6, 0, 0]}
                maxBarSize={42}
              />
            </BarChart>
          </ResponsiveContainer>
        )}
      </CardContent>
    </Card>
  );
}
