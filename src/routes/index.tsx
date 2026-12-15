import { createFileRoute } from "@tanstack/react-router";
import {
  AlertCircle,
  BarChart3,
  BookOpen,
  Coffee,
  DollarSign,
  MessageSquare,
  Package,
  ShoppingCart,
  Timer,
  TrendingDown,
  TrendingUp,
  Zap,
} from "lucide-react";
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { StatusBadge } from "@/components/shared/StatusBadge";
import { useHealth, useOverview } from "@/hooks/use-api-queries";
import {
  formatDate,
  formatInr,
  formatNumber,
  formatRelative,
  formatSeconds,
  formatUsd,
} from "@/utils/format";
import { cn } from "@/lib/utils";
import type { ActivityItem } from "@/types/api";

export const Route = createFileRoute("/")({
  component: OverviewPage,
  head: () => ({ meta: [{ title: "Overview — Daily Brew AI" }] }),
});

/* ------------------------------------------------------------------ KPI Card */
interface KPICardProps {
  title: string;
  value: string;
  icon: React.ElementType;
  sub?: string;
  positive?: boolean;
  iconBg?: string;
}
function KPICard({
  title,
  value,
  icon: Icon,
  sub,
  positive,
  iconBg = "bg-[#3d2817]",
}: KPICardProps) {
  return (
    <Card className="border border-gray-200 bg-white shadow-sm transition-shadow hover:shadow-md">
      <CardContent className="p-5">
        <div className="flex items-start justify-between">
          <div>
            <p className="text-xs font-medium uppercase tracking-wider text-gray-500">{title}</p>
            <p className="mt-1.5 text-2xl font-bold text-gray-900">{value}</p>
            {sub && (
              <div className="mt-1.5 flex items-center gap-1 text-xs text-gray-500">
                {positive === true && <TrendingUp className="h-3 w-3 text-green-500" />}
                {positive === false && <TrendingDown className="h-3 w-3 text-red-500" />}
                <span>{sub}</span>
              </div>
            )}
          </div>
          <div className={cn("flex h-10 w-10 items-center justify-center rounded-xl", iconBg)}>
            <Icon className="h-5 w-5 text-white" />
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

/* ------------------------------------------------------------------ Activity icon */
const activityIcons: Record<ActivityItem["kind"], typeof Coffee> = {
  query: MessageSquare,
  ticket: AlertCircle,
  order: Package,
  knowledge: BookOpen,
  evaluation: BarChart3,
};

/* ------------------------------------------------------------------ Main page */
function OverviewPage() {
  const { data: overview, isLoading: overviewLoading } = useOverview();
  const { data: health } = useHealth();

  const queryVolume =
    overview?.query_volume.map((d, i) => ({
      day: i + 1,
      queries: d.queries,
    })) ?? [];

  const costData = overview?.cost_comparison ?? [];

  const qualityData = overview
    ? [
        {
          name: "Good",
          baseline: overview.quality_comparison.baseline_good,
          optimized: overview.quality_comparison.optimized_good,
        },
        {
          name: "Other",
          baseline: overview.quality_comparison.total - overview.quality_comparison.baseline_good,
          optimized: overview.quality_comparison.total - overview.quality_comparison.optimized_good,
        },
      ]
    : [];

  const orderStatusData = overview?.order_status ?? [];
  const STATUS_COLORS: Record<string, string> = {
    packed: "#3b82f6",
    shipped: "#f59e0b",
    delivered: "#10b981",
    returned: "#ef4444",
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Overview</h1>
        <p className="mt-0.5 text-sm text-gray-500">Platform health and performance at a glance</p>
      </div>

      {/* KPI Grid */}
      {overviewLoading ? (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, i) => (
            <Card key={i} className="border border-gray-200 bg-white shadow-sm">
              <CardContent className="p-5">
                <div className="h-14 animate-pulse rounded-lg bg-gray-100" />
              </CardContent>
            </Card>
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <KPICard
            title="Total AI Queries"
            value={formatNumber(overview?.kpis.total_queries ?? 0)}
            icon={MessageSquare}
            sub="Last 14 days"
            iconBg="bg-[#3d2817]"
          />
          <KPICard
            title="Avg Response Latency"
            value={formatSeconds(overview?.kpis.avg_latency_s ?? 0)}
            icon={Timer}
            sub="Optimized model"
            iconBg="bg-blue-600"
          />
          <KPICard
            title="Estimated AI Cost"
            value={formatUsd(overview?.kpis.estimated_cost_usd ?? 0)}
            icon={DollarSign}
            sub="All queries"
            iconBg="bg-purple-600"
          />
          <KPICard
            title="Cost Reduction"
            value={`${(overview?.kpis.cost_reduction_pct ?? 0).toFixed(1)}%`}
            icon={TrendingDown}
            sub="vs baseline"
            positive={true}
            iconBg="bg-green-600"
          />
          <KPICard
            title="Total Orders"
            value={formatNumber(overview?.kpis.total_orders ?? 0)}
            icon={ShoppingCart}
            sub="All time demo data"
            iconBg="bg-orange-500"
          />
          <KPICard
            title="Open Support Tickets"
            value={formatNumber(overview?.kpis.open_tickets ?? 0)}
            icon={AlertCircle}
            sub="Needs attention"
            positive={false}
            iconBg="bg-red-500"
          />
        </div>
      )}

      {/* Charts Row 1 */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* Query Volume */}
        <Card className="border border-gray-200 bg-white shadow-sm">
          <CardHeader className="pb-2">
            <CardTitle className="flex items-center gap-2 text-sm font-semibold text-gray-700">
              <Zap className="h-4 w-4 text-[#b8956a]" />
              AI Query Volume
              <span className="ml-auto text-xs font-normal text-gray-400">Last 14 days</span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={180}>
              <AreaChart data={queryVolume} margin={{ top: 4, right: 4, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="queryGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#3d2817" stopOpacity={0.15} />
                    <stop offset="95%" stopColor="#3d2817" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                <XAxis dataKey="day" tick={{ fontSize: 11, fill: "#9ca3af" }} tickLine={false} />
                <YAxis tick={{ fontSize: 11, fill: "#9ca3af" }} tickLine={false} axisLine={false} />
                <Tooltip
                  contentStyle={{ fontSize: 12, border: "1px solid #e5e7eb", borderRadius: 8 }}
                  formatter={(v) => [v, "Queries"]}
                />
                <Area
                  type="monotone"
                  dataKey="queries"
                  stroke="#3d2817"
                  strokeWidth={2}
                  fill="url(#queryGrad)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Cost Comparison */}
        <Card className="border border-gray-200 bg-white shadow-sm">
          <CardHeader className="pb-2">
            <CardTitle className="flex items-center gap-2 text-sm font-semibold text-gray-700">
              <DollarSign className="h-4 w-4 text-[#b8956a]" />
              Cost Comparison
              <span className="ml-auto text-xs font-normal text-gray-400">
                Baseline vs Optimized
              </span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={180}>
              <BarChart data={costData} margin={{ top: 4, right: 4, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                <XAxis dataKey="label" tick={{ fontSize: 11, fill: "#9ca3af" }} tickLine={false} />
                <YAxis
                  tick={{ fontSize: 11, fill: "#9ca3af" }}
                  tickLine={false}
                  axisLine={false}
                  tickFormatter={(v) => `$${v}`}
                />
                <Tooltip
                  contentStyle={{ fontSize: 12, border: "1px solid #e5e7eb", borderRadius: 8 }}
                  formatter={(v, name) => [
                    `$${Number(v).toFixed(2)}`,
                    name === "baseline" ? "Baseline" : "Optimized",
                  ]}
                />
                <Bar dataKey="baseline" name="baseline" fill="#b8956a" radius={[3, 3, 0, 0]} />
                <Bar dataKey="optimized" name="optimized" fill="#10b981" radius={[3, 3, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
            <div className="mt-2 flex justify-center gap-6 text-xs text-gray-500">
              <span className="flex items-center gap-1.5">
                <span className="h-2 w-2 rounded-sm bg-[#b8956a]" />
                Baseline
              </span>
              <span className="flex items-center gap-1.5">
                <span className="h-2 w-2 rounded-sm bg-[#10b981]" />
                Optimized
              </span>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Charts Row 2 */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* Quality Comparison */}
        <Card className="border border-gray-200 bg-white shadow-sm">
          <CardHeader className="pb-2">
            <CardTitle className="flex items-center gap-2 text-sm font-semibold text-gray-700">
              <BarChart3 className="h-4 w-4 text-[#b8956a]" />
              Answer Quality
            </CardTitle>
          </CardHeader>
          <CardContent className="flex items-center gap-6">
            <ResponsiveContainer width="40%" height={160}>
              <PieChart>
                <Pie
                  data={[
                    { name: "Good", value: overview?.quality_comparison.optimized_good ?? 0 },
                    {
                      name: "Other",
                      value:
                        (overview?.quality_comparison.total ?? 0) -
                        (overview?.quality_comparison.optimized_good ?? 0),
                    },
                  ]}
                  cx="50%"
                  cy="50%"
                  innerRadius={42}
                  outerRadius={62}
                  paddingAngle={3}
                  dataKey="value"
                >
                  <Cell fill="#10b981" />
                  <Cell fill="#e5e7eb" />
                </Pie>
                <Tooltip contentStyle={{ fontSize: 11 }} />
              </PieChart>
            </ResponsiveContainer>
            <div className="flex-1 space-y-3">
              <div>
                <div className="mb-1 flex items-center justify-between text-xs">
                  <span className="text-gray-500">Good (optimized)</span>
                  <span className="font-semibold text-green-600">
                    {overview?.quality_comparison.optimized_good}/
                    {overview?.quality_comparison.total}
                  </span>
                </div>
                <div className="h-1.5 overflow-hidden rounded-full bg-gray-100">
                  <div
                    className="h-full rounded-full bg-green-500"
                    style={{
                      width: `${overview ? (overview.quality_comparison.optimized_good / overview.quality_comparison.total) * 100 : 0}%`,
                    }}
                  />
                </div>
              </div>
              <div>
                <div className="mb-1 flex items-center justify-between text-xs">
                  <span className="text-gray-500">Good (baseline)</span>
                  <span className="font-semibold text-[#b8956a]">
                    {overview?.quality_comparison.baseline_good}/
                    {overview?.quality_comparison.total}
                  </span>
                </div>
                <div className="h-1.5 overflow-hidden rounded-full bg-gray-100">
                  <div
                    className="h-full rounded-full bg-[#b8956a]"
                    style={{
                      width: `${overview ? (overview.quality_comparison.baseline_good / overview.quality_comparison.total) * 100 : 0}%`,
                    }}
                  />
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Order Status */}
        <Card className="border border-gray-200 bg-white shadow-sm">
          <CardHeader className="pb-2">
            <CardTitle className="flex items-center gap-2 text-sm font-semibold text-gray-700">
              <Package className="h-4 w-4 text-[#b8956a]" />
              Order Status Distribution
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={160}>
              <BarChart
                layout="vertical"
                data={orderStatusData}
                margin={{ top: 0, right: 20, left: 10, bottom: 0 }}
              >
                <XAxis
                  type="number"
                  tick={{ fontSize: 11, fill: "#9ca3af" }}
                  tickLine={false}
                  axisLine={false}
                />
                <YAxis
                  dataKey="status"
                  type="category"
                  tick={{ fontSize: 11, fill: "#9ca3af" }}
                  tickLine={false}
                  axisLine={false}
                  width={60}
                />
                <Tooltip
                  contentStyle={{ fontSize: 12, border: "1px solid #e5e7eb", borderRadius: 8 }}
                />
                <Bar dataKey="count" radius={[0, 4, 4, 0]}>
                  {orderStatusData.map((entry) => (
                    <Cell key={entry.status} fill={STATUS_COLORS[entry.status] ?? "#9ca3af"} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      {/* Bottom Row: Activity + System Health */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Recent Activity */}
        <Card className="border border-gray-200 bg-white shadow-sm lg:col-span-2">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-semibold text-gray-700">Recent Activity</CardTitle>
          </CardHeader>
          <CardContent>
            {overviewLoading ? (
              <div className="space-y-3">
                {Array.from({ length: 4 }).map((_, i) => (
                  <div key={i} className="flex gap-3">
                    <div className="h-8 w-8 animate-pulse rounded-full bg-gray-100" />
                    <div className="flex-1 space-y-1">
                      <div className="h-3 w-3/4 animate-pulse rounded bg-gray-100" />
                      <div className="h-2.5 w-1/2 animate-pulse rounded bg-gray-100" />
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <ul className="divide-y divide-gray-50">
                {(overview?.recent_activity ?? []).map((item) => {
                  const Icon = activityIcons[item.kind] ?? Coffee;
                  return (
                    <li
                      key={item.id}
                      className="flex items-start gap-3 py-2.5 first:pt-0 last:pb-0"
                    >
                      <div className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-gray-100">
                        <Icon className="h-3.5 w-3.5 text-gray-500" />
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-xs font-medium text-gray-800">{item.title}</p>
                        {item.detail && (
                          <p className="truncate text-[11px] text-gray-500">{item.detail}</p>
                        )}
                      </div>
                      <span className="shrink-0 text-[11px] text-gray-400">
                        {formatRelative(item.at)}
                      </span>
                    </li>
                  );
                })}
              </ul>
            )}
          </CardContent>
        </Card>

        {/* System Health */}
        <Card className="border border-gray-200 bg-white shadow-sm">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-semibold text-gray-700">System Health</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {(
                [
                  ["Backend API", health?.services.backend],
                  ["LLM Provider", health?.services.llm],
                  ["Database", health?.services.database],
                ] as const
              ).map(([name, svc]) => (
                <div
                  key={name}
                  className="flex items-center justify-between gap-2 rounded-lg border border-gray-100 bg-gray-50 px-3 py-2"
                >
                  <span className="text-xs font-medium text-gray-700">{name}</span>
                  <div className="flex flex-col items-end gap-0.5">
                    <StatusBadge status={svc?.status ?? "unknown"} />
                    {svc?.detail && (
                      <span className="text-[10px] text-gray-400 text-right max-w-[120px] truncate">
                        {svc.detail}
                      </span>
                    )}
                  </div>
                </div>
              ))}
            </div>
            {health?.checked_at && (
              <p className="mt-3 text-[10px] text-gray-400">
                Checked {formatRelative(health.checked_at)}
              </p>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Demo banner */}
      <div className="flex items-center gap-2 rounded-lg border border-amber-200 bg-amber-50 px-4 py-2.5 text-xs text-amber-700">
        <Coffee className="h-3.5 w-3.5 shrink-0" />
        <span>
          All metrics shown use <strong>demo data</strong>. Connect a live backend in Settings to
          see real measurements.
        </span>
      </div>
    </div>
  );
}
