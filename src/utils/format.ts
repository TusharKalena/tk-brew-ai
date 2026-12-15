import { format, formatDistanceToNowStrict, parseISO } from "date-fns";
import type { MetricUnit } from "@/types/api";

const inr = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
  maximumFractionDigits: 0,
});
const int = new Intl.NumberFormat("en-US");

export const formatInr = (value: number) => inr.format(value);
export const formatNumber = (value: number) => int.format(value);

export function formatUsd(value: number): string {
  if (value === 0) return "$0";
  const digits = Math.abs(value) < 0.01 ? 5 : Math.abs(value) < 1 ? 4 : 2;
  return `$${value.toFixed(digits)}`;
}

export const formatSeconds = (value: number) => `${value.toFixed(2)}s`;

export function formatDate(iso: string): string {
  return format(parseISO(iso), "d MMM yyyy");
}

export function formatDateTime(iso: string): string {
  return format(parseISO(iso), "d MMM yyyy, h:mm a");
}

export function formatTime(iso: string): string {
  return format(parseISO(iso), "h:mm a");
}

export function formatRelative(iso: string): string {
  return `${formatDistanceToNowStrict(parseISO(iso))} ago`;
}

export function formatMetric(value: number, unit: MetricUnit, total?: number): string {
  switch (unit) {
    case "tokens":
      return formatNumber(Math.round(value));
    case "usd":
      return formatUsd(value);
    case "seconds":
      return formatSeconds(value);
    case "count":
      return total === undefined ? formatNumber(value) : `${value} / ${total}`;
  }
}

/** Signed percentage change from baseline to optimized, or null when it can't be computed. */
export function percentChange(baseline: number, optimized: number): number | null {
  if (!Number.isFinite(baseline) || baseline === 0) return null;
  return ((optimized - baseline) / baseline) * 100;
}

export function titleCase(value: string): string {
  return value
    .split(/[_\s-]+/)
    .filter(Boolean)
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ");
}

export function initials(name: string): string {
  return name
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part.charAt(0).toUpperCase())
    .join("");
}
