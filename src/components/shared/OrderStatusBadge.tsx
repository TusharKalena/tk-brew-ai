import { cn } from "@/lib/utils";
import type { OrderStatus } from "@/types/api";

const statusConfig: Record<OrderStatus, { label: string; cls: string; dot: string }> = {
  packed: { label: "Packed", cls: "bg-blue-50 text-blue-700 ring-blue-200", dot: "bg-blue-500" },
  shipped: {
    label: "Shipped",
    cls: "bg-orange-50 text-orange-700 ring-orange-200",
    dot: "bg-orange-500",
  },
  delivered: {
    label: "Delivered",
    cls: "bg-green-50 text-green-700 ring-green-200",
    dot: "bg-green-500",
  },
  returned: { label: "Returned", cls: "bg-red-50 text-red-700 ring-red-200", dot: "bg-red-500" },
};

interface OrderStatusBadgeProps {
  status: OrderStatus;
  size?: "sm" | "md";
  className?: string;
}

export function OrderStatusBadge({ status, size = "md", className }: OrderStatusBadgeProps) {
  const cfg = statusConfig[status];
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-full font-medium ring-1 ring-inset",
        cfg.cls,
        size === "sm" ? "px-1.5 py-0.5 text-[10px]" : "px-2 py-0.5 text-xs",
        className,
      )}
    >
      <span className={cn("h-1.5 w-1.5 rounded-full", cfg.dot)} />
      {cfg.label}
    </span>
  );
}
