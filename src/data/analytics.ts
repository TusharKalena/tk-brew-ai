import type { ActivityItem } from "@/types/api";

/** Illustrative daily question counts for the last 14 days, oldest first. Not measurements. */
export const DEMO_QUERY_VOLUME = [62, 71, 58, 44, 39, 77, 85, 92, 88, 67, 49, 53, 96, 104];

const activitySeed: [
  kind: ActivityItem["kind"],
  minutesAgo: number,
  title: string,
  detail: string,
][] = [
  [
    "query",
    4,
    "Brew Buddy answered a storage question",
    "“How long does cold brew last after opening?”",
  ],
  ["ticket", 180, "New ticket from Kabir Singh", "TKT-2014 · WhatsApp · delayed shipment"],
  ["order", 260, "Order DB-1042 packed", "Variety Pack of 6 · Mumbai"],
  ["knowledge", 1440, "Knowledge entry kb-011 updated", "Orders · delivery timelines"],
  ["evaluation", 2100, "Evaluation run completed", "15 questions · baseline vs optimized"],
  ["order", 2900, "Order DB-1038 delivered", "Blue Dart · Chennai"],
];

export function buildActivity(now: Date): ActivityItem[] {
  return activitySeed.map(([kind, minutesAgo, title, detail], index) => ({
    id: `act-${index + 1}`,
    kind,
    title,
    detail,
    at: new Date(now.getTime() - minutesAgo * 60_000).toISOString(),
  }));
}
