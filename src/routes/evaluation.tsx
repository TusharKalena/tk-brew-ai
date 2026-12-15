import { createFileRoute } from "@tanstack/react-router";
import {
  ArrowDown,
  ArrowUp,
  BarChart3,
  ChevronDown,
  ChevronUp,
  Minus,
  Search,
  TrendingDown,
  Zap,
} from "lucide-react";
import { useState } from "react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { EmptyState } from "@/components/shared/EmptyState";
import { useComparison, useEvaluationResults } from "@/hooks/use-api-queries";
import { formatMetric, formatNumber, formatRelative, percentChange } from "@/utils/format";
import type { AnswerQuality, EvaluationResult, EvaluationStatus } from "@/types/api";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/evaluation")({
  component: EvaluationPage,
  head: () => ({ meta: [{ title: "Evaluation & Analytics — Daily Brew AI" }] }),
});

const QUALITY_COLORS: Record<AnswerQuality, { bg: string; text: string }> = {
  good: { bg: "bg-green-100", text: "text-green-700" },
  partial: { bg: "bg-yellow-100", text: "text-yellow-700" },
  bad: { bg: "bg-red-100", text: "text-red-700" },
};

const STATUS_COLORS: Record<EvaluationStatus, { bg: string; text: string }> = {
  improved: { bg: "bg-green-100", text: "text-green-700" },
  unchanged: { bg: "bg-gray-100", text: "text-gray-600" },
  regressed: { bg: "bg-red-100", text: "text-red-700" },
};

function QualityBadge({ quality }: { quality: AnswerQuality }) {
  const cfg = QUALITY_COLORS[quality];
  return (
    <span
      className={cn("rounded-full px-2 py-0.5 text-xs font-medium capitalize", cfg.bg, cfg.text)}
    >
      {quality}
    </span>
  );
}

function StatusBadge({ status }: { status: EvaluationStatus }) {
  const cfg = STATUS_COLORS[status];
  const Icon = status === "improved" ? ArrowUp : status === "regressed" ? ArrowDown : Minus;
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-medium capitalize",
        cfg.bg,
        cfg.text,
      )}
    >
      <Icon className="h-3 w-3" />
      {status}
    </span>
  );
}

function DetailModal({
  result,
  onClose,
}: {
  result: EvaluationResult | null;
  onClose: () => void;
}) {
  return (
    <Dialog open={!!result} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="max-w-5xl max-h-[90vh] overflow-y-auto">
        {result && (
          <>
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2">
                <span className="font-mono text-sm">{result.id}</span>
                <StatusBadge status={result.status} />
              </DialogTitle>
              <p className="text-sm text-gray-600">{result.question}</p>
            </DialogHeader>

            <div className="mt-4 space-y-4">
              {/* Expected */}
              <div className="rounded-lg border border-blue-200 bg-blue-50 p-3">
                <p className="mb-1 text-xs font-semibold uppercase tracking-wider text-blue-700">
                  Expected Result
                </p>
                <p className="text-sm text-blue-900">{result.expected}</p>
              </div>

              {/* Side-by-side comparison */}
              <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
                {/* Baseline */}
                <div className="rounded-lg border border-gray-200 bg-gray-50 p-4">
                  <div className="mb-3 flex items-center justify-between">
                    <span className="text-sm font-semibold text-gray-700">Baseline</span>
                    <QualityBadge quality={result.baseline.quality} />
                  </div>
                  <p className="mb-3 whitespace-pre-wrap text-sm text-gray-700">
                    {result.baseline.answer}
                  </p>
                  <div className="space-y-1 border-t border-gray-200 pt-2 text-xs text-gray-600">
                    <div className="flex justify-between">
                      <span>Input tokens:</span>
                      <span className="font-medium">{result.baseline.input_tokens}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Output tokens:</span>
                      <span className="font-medium">{result.baseline.output_tokens}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Latency:</span>
                      <span className="font-medium">{result.baseline.latency_s.toFixed(2)}s</span>
                    </div>
                  </div>
                </div>

                {/* Optimized */}
                <div className="rounded-lg border border-green-200 bg-green-50 p-4">
                  <div className="mb-3 flex items-center justify-between">
                    <span className="text-sm font-semibold text-green-800">Optimized</span>
                    <QualityBadge quality={result.optimized.quality} />
                  </div>
                  <p className="mb-3 whitespace-pre-wrap text-sm text-green-900">
                    {result.optimized.answer}
                  </p>
                  <div className="space-y-1 border-t border-green-200 pt-2 text-xs text-green-700">
                    <div className="flex justify-between">
                      <span>Input tokens:</span>
                      <span className="font-medium">{result.optimized.input_tokens}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Output tokens:</span>
                      <span className="font-medium">{result.optimized.output_tokens}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Latency:</span>
                      <span className="font-medium">{result.optimized.latency_s.toFixed(2)}s</span>
                    </div>
                    {result.optimized.sources && result.optimized.sources.length > 0 && (
                      <div className="pt-1">
                        <span className="text-xs font-medium">Sources: </span>
                        <span className="text-xs">{result.optimized.sources.join(", ")}</span>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </>
        )}
      </DialogContent>
    </Dialog>
  );
}

function EvaluationPage() {
  const { data: comparison, isLoading: comparisonLoading } = useComparison();
  const { data: evaluation, isLoading: evaluationLoading } = useEvaluationResults();

  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<EvaluationStatus | "all">("all");
  const [qualityFilter, setQualityFilter] = useState<AnswerQuality | "all">("all");
  const [selectedResult, setSelectedResult] = useState<EvaluationResult | null>(null);

  const results = evaluation?.results ?? [];
  const filtered = results.filter((r) => {
    const matchesSearch = searchQuery
      ? r.question.toLowerCase().includes(searchQuery.toLowerCase()) ||
        r.id.toLowerCase().includes(searchQuery.toLowerCase())
      : true;
    const matchesStatus = statusFilter === "all" || r.status === statusFilter;
    const matchesQuality = qualityFilter === "all" || r.optimized.quality === qualityFilter;
    return matchesSearch && matchesStatus && matchesQuality;
  });

  const metrics = comparison?.metrics ?? [];

  // Charts data
  const tokenData = metrics
    .filter((m) => m.unit === "tokens")
    .map((m) => ({
      name: m.label,
      baseline: m.baseline,
      optimized: m.optimized,
    }));

  const latencyData = metrics
    .filter((m) => m.unit === "seconds")
    .map((m) => ({ name: "Latency", baseline: m.baseline, optimized: m.optimized }));
  const costData = metrics
    .filter((m) => m.unit === "usd")
    .map((m) => ({ name: m.label, baseline: m.baseline, optimized: m.optimized }));

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Evaluation & Analytics</h1>
        <p className="mt-0.5 text-sm text-gray-500">Compare baseline vs optimized AI performance</p>
      </div>

      {/* Summary Cards */}
      {comparisonLoading ? (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="h-24 animate-pulse rounded-xl bg-gray-100" />
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <Card className="border border-gray-200 bg-white shadow-sm">
            <CardContent className="p-4">
              <p className="text-xs font-medium uppercase tracking-wider text-gray-500">
                Questions Evaluated
              </p>
              <p className="mt-1 text-2xl font-bold text-gray-900">
                {comparison?.question_count ?? 0}
              </p>
            </CardContent>
          </Card>
          {metrics
            .filter(
              (m) => m.key === "cost_per_1k" || m.key === "avg_latency" || m.key === "good_answers",
            )
            .map((m) => {
              const change = percentChange(m.baseline, m.optimized);
              const isImprovement =
                change !== null && (m.higher_is_better ? change > 0 : change < 0);
              return (
                <Card key={m.key} className="border border-gray-200 bg-white shadow-sm">
                  <CardContent className="p-4">
                    <p className="text-xs font-medium uppercase tracking-wider text-gray-500">
                      {m.label}
                    </p>
                    <p className="mt-1 text-2xl font-bold text-gray-900">
                      {formatMetric(m.optimized, m.unit, m.total)}
                    </p>
                    {change !== null && (
                      <div
                        className={cn(
                          "mt-1 flex items-center gap-1 text-xs",
                          isImprovement ? "text-green-600" : "text-red-600",
                        )}
                      >
                        {isImprovement ? (
                          <TrendingDown className="h-3 w-3" />
                        ) : (
                          <ArrowUp className="h-3 w-3" />
                        )}
                        <span>{Math.abs(change).toFixed(1)}% vs baseline</span>
                      </div>
                    )}
                  </CardContent>
                </Card>
              );
            })}
        </div>
      )}

      {/* Comparison Metrics Table */}
      <Card className="border border-gray-200 bg-white shadow-sm">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-base font-semibold text-gray-700">
            <BarChart3 className="h-4 w-4 text-[#b8956a]" />
            Detailed Metrics Comparison
          </CardTitle>
        </CardHeader>
        <CardContent>
          {comparisonLoading ? (
            <div className="space-y-2">
              {Array.from({ length: 5 }).map((_, i) => (
                <div key={i} className="h-10 animate-pulse rounded bg-gray-100" />
              ))}
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-gray-200 text-xs font-semibold uppercase tracking-wider text-gray-500">
                    <th className="pb-2 text-left">Metric</th>
                    <th className="pb-2 text-right">Baseline</th>
                    <th className="pb-2 text-right">Optimized</th>
                    <th className="pb-2 text-right">Change</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-50">
                  {metrics.map((m) => {
                    const change = percentChange(m.baseline, m.optimized);
                    const isImprovement =
                      change !== null && (m.higher_is_better ? change > 0 : change < 0);
                    return (
                      <tr key={m.key}>
                        <td className="py-2 font-medium text-gray-700">{m.label}</td>
                        <td className="py-2 text-right text-gray-600">
                          {formatMetric(m.baseline, m.unit, m.total)}
                        </td>
                        <td className="py-2 text-right font-medium text-gray-800">
                          {formatMetric(m.optimized, m.unit, m.total)}
                        </td>
                        <td className="py-2 text-right">
                          {change !== null ? (
                            <span
                              className={cn(
                                "font-medium",
                                isImprovement ? "text-green-600" : "text-red-600",
                              )}
                            >
                              {isImprovement ? "↓" : "↑"} {Math.abs(change).toFixed(1)}%
                            </span>
                          ) : (
                            <span className="text-gray-400">—</span>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Charts */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Token Usage */}
        <Card className="border border-gray-200 bg-white shadow-sm">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-semibold text-gray-700">Token Usage</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={180}>
              <BarChart data={tokenData} margin={{ top: 4, right: 4, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                <XAxis dataKey="name" tick={{ fontSize: 10, fill: "#9ca3af" }} tickLine={false} />
                <YAxis tick={{ fontSize: 10, fill: "#9ca3af" }} tickLine={false} axisLine={false} />
                <Tooltip
                  contentStyle={{ fontSize: 11, border: "1px solid #e5e7eb", borderRadius: 6 }}
                />
                <Bar dataKey="baseline" fill="#b8956a" radius={[3, 3, 0, 0]} />
                <Bar dataKey="optimized" fill="#10b981" radius={[3, 3, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Latency */}
        <Card className="border border-gray-200 bg-white shadow-sm">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-semibold text-gray-700">Latency</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={180}>
              <BarChart data={latencyData} margin={{ top: 4, right: 4, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                <XAxis dataKey="name" tick={{ fontSize: 10, fill: "#9ca3af" }} tickLine={false} />
                <YAxis
                  tick={{ fontSize: 10, fill: "#9ca3af" }}
                  tickLine={false}
                  axisLine={false}
                  tickFormatter={(v) => `${v}s`}
                />
                <Tooltip
                  contentStyle={{ fontSize: 11, border: "1px solid #e5e7eb", borderRadius: 6 }}
                  formatter={(v) => [`${Number(v).toFixed(2)}s`, ""]}
                />
                <Bar dataKey="baseline" fill="#b8956a" radius={[3, 3, 0, 0]} />
                <Bar dataKey="optimized" fill="#10b981" radius={[3, 3, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Cost */}
        <Card className="border border-gray-200 bg-white shadow-sm">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-semibold text-gray-700">Cost per 1K</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={180}>
              <BarChart data={costData} margin={{ top: 4, right: 4, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                <XAxis dataKey="name" tick={{ fontSize: 10, fill: "#9ca3af" }} tickLine={false} />
                <YAxis
                  tick={{ fontSize: 10, fill: "#9ca3af" }}
                  tickLine={false}
                  axisLine={false}
                  tickFormatter={(v) => `$${v}`}
                />
                <Tooltip
                  contentStyle={{ fontSize: 11, border: "1px solid #e5e7eb", borderRadius: 6 }}
                  formatter={(v) => [`$${Number(v).toFixed(2)}`, ""]}
                />
                <Bar dataKey="baseline" fill="#b8956a" radius={[3, 3, 0, 0]} />
                <Bar dataKey="optimized" fill="#10b981" radius={[3, 3, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      {/* Evaluation Results Table */}
      <Card className="border border-gray-200 bg-white shadow-sm">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-base font-semibold text-gray-700">
            <Zap className="h-4 w-4 text-[#b8956a]" />
            Detailed Evaluation Results
          </CardTitle>
        </CardHeader>
        <CardContent>
          {/* Filters */}
          <div className="mb-4 flex flex-wrap gap-2">
            <div className="relative flex-1 min-w-[200px]">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
              <Input
                className="pl-9"
                placeholder="Search questions..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>
            <Select
              value={statusFilter}
              onValueChange={(v) => setStatusFilter(v as EvaluationStatus | "all")}
            >
              <SelectTrigger className="w-[140px]">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Status</SelectItem>
                <SelectItem value="improved">Improved</SelectItem>
                <SelectItem value="unchanged">Unchanged</SelectItem>
                <SelectItem value="regressed">Regressed</SelectItem>
              </SelectContent>
            </Select>
            <Select
              value={qualityFilter}
              onValueChange={(v) => setQualityFilter(v as AnswerQuality | "all")}
            >
              <SelectTrigger className="w-[140px]">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Quality</SelectItem>
                <SelectItem value="good">Good</SelectItem>
                <SelectItem value="partial">Partial</SelectItem>
                <SelectItem value="bad">Bad</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Table */}
          {evaluationLoading ? (
            <div className="space-y-2">
              {Array.from({ length: 5 }).map((_, i) => (
                <div key={i} className="h-12 animate-pulse rounded bg-gray-100" />
              ))}
            </div>
          ) : filtered.length === 0 ? (
            <EmptyState
              icon={BarChart3}
              title="No results match filters"
              description="Try adjusting your search or filters"
            />
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-gray-200 text-xs font-semibold uppercase tracking-wider text-gray-500">
                    <th className="pb-2 text-left">ID</th>
                    <th className="pb-2 text-left">Question</th>
                    <th className="pb-2 text-center">Baseline</th>
                    <th className="pb-2 text-center">Optimized</th>
                    <th className="pb-2 text-center">Status</th>
                    <th className="pb-2 text-center">Tokens</th>
                    <th className="pb-2"></th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-50">
                  {filtered.map((r) => (
                    <tr key={r.id} className="group hover:bg-gray-50">
                      <td className="py-2 font-mono text-xs font-semibold text-gray-600">{r.id}</td>
                      <td className="py-2 max-w-xs truncate text-gray-700">{r.question}</td>
                      <td className="py-2 text-center">
                        <QualityBadge quality={r.baseline.quality} />
                      </td>
                      <td className="py-2 text-center">
                        <QualityBadge quality={r.optimized.quality} />
                      </td>
                      <td className="py-2 text-center">
                        <StatusBadge status={r.status} />
                      </td>
                      <td className="py-2 text-center text-xs text-gray-600">
                        <span className="text-gray-400">{r.baseline.input_tokens}</span> →{" "}
                        <span className="font-medium">{r.optimized.input_tokens}</span>
                      </td>
                      <td className="py-2 text-center">
                        <Button
                          size="sm"
                          variant="ghost"
                          className="h-7 text-xs"
                          onClick={() => setSelectedResult(r)}
                        >
                          View
                        </Button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>

      <DetailModal result={selectedResult} onClose={() => setSelectedResult(null)} />
    </div>
  );
}
