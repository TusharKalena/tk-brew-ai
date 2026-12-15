import { cn } from "@/lib/utils";

type ServiceState = "operational" | "degraded" | "down" | "unknown";

const stateConfig: Record<ServiceState, { label: string; cls: string; dot: string }> = {
  operational: {
    label: "Operational",
    cls: "bg-green-50 text-green-700 ring-green-200",
    dot: "bg-green-500",
  },
  degraded: {
    label: "Degraded",
    cls: "bg-yellow-50 text-yellow-700 ring-yellow-200",
    dot: "bg-yellow-500",
  },
  down: { label: "Down", cls: "bg-red-50 text-red-700 ring-red-200", dot: "bg-red-500" },
  unknown: { label: "Unknown", cls: "bg-gray-100 text-gray-500 ring-gray-200", dot: "bg-gray-400" },
};

interface StatusBadgeProps {
  status: ServiceState;
  className?: string;
}

export function StatusBadge({ status, className }: StatusBadgeProps) {
  const cfg = stateConfig[status] ?? stateConfig.unknown;
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full px-2 py-0.5 text-xs font-medium ring-1 ring-inset",
        cfg.cls,
        className,
      )}
    >
      <span className={cn("h-1.5 w-1.5 rounded-full", cfg.dot)} />
      {cfg.label}
    </span>
  );
}
