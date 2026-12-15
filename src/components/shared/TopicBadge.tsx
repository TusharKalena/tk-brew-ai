import { cn } from "@/lib/utils";
import type { KnowledgeTopic } from "@/types/api";
import { titleCase } from "@/utils/format";

const topicColors: Record<KnowledgeTopic, string> = {
  storage: "bg-blue-50 text-blue-700 ring-blue-200",
  brewing: "bg-amber-50 text-amber-700 ring-amber-200",
  health_safety: "bg-red-50 text-red-700 ring-red-200",
  orders: "bg-purple-50 text-purple-700 ring-purple-200",
  caffeine: "bg-orange-50 text-orange-700 ring-orange-200",
  products: "bg-green-50 text-green-700 ring-green-200",
  offers: "bg-yellow-50 text-yellow-700 ring-yellow-200",
};

interface TopicBadgeProps {
  topic: KnowledgeTopic;
  size?: "sm" | "md";
  className?: string;
}

export function TopicBadge({ topic, size = "md", className }: TopicBadgeProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full font-medium ring-1 ring-inset",
        topicColors[topic] ?? "bg-gray-100 text-gray-600 ring-gray-200",
        size === "sm" ? "px-1.5 py-0.5 text-[10px]" : "px-2 py-0.5 text-xs",
        className,
      )}
    >
      {titleCase(topic)}
    </span>
  );
}
