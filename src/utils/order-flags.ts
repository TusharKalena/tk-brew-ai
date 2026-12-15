import { differenceInCalendarDays, parseISO } from "date-fns";
import type { Order, Ticket } from "@/types/api";

export const DELAY_THRESHOLD_DAYS = 7;

/** Days since the order was handed to the courier, or null when it hasn't shipped. */
export function daysSinceShipped(order: Order, now: Date = new Date()): number | null {
  if (!order.shipped_at) return null;
  return differenceInCalendarDays(now, parseISO(order.shipped_at));
}

/** Delayed: shipped more than seven days ago and still not delivered. */
export function isDelayed(order: Order, now: Date = new Date()): boolean {
  if (order.status !== "shipped") return false;
  const days = daysSinceShipped(order, now);
  return days !== null && days > DELAY_THRESHOLD_DAYS;
}

/** Open ticket count per customer phone, for customers with more than one open ticket. */
export function customersWithMultipleOpenTickets(tickets: Ticket[]): Map<string, number> {
  const counts = new Map<string, number>();
  for (const ticket of tickets) {
    if (ticket.status !== "open") continue;
    counts.set(ticket.customer.phone, (counts.get(ticket.customer.phone) ?? 0) + 1);
  }
  for (const [phone, count] of counts) {
    if (count <= 1) counts.delete(phone);
  }
  return counts;
}

export function sortNewestFirst(orders: Order[]): Order[] {
  return [...orders].sort((a, b) => b.order_date.localeCompare(a.order_date));
}

const digits = (value: string) => value.replace(/\D/g, "");

/** Matches by phone number, order ID or AWB. A hit returns every order of that customer. */
export function searchOrders(orders: Order[], rawQuery: string): Order[] {
  const query = rawQuery.trim().toLowerCase();
  if (!query) return sortNewestFirst(orders);
  const queryDigits = digits(query);
  const phones = new Set<string>();
  for (const order of orders) {
    const phone = digits(order.customer.phone);
    const phoneHit =
      queryDigits.length >= 4 && /^[\d\s+()-]+$/.test(query) && phone.includes(queryDigits);
    const idHit = order.id.toLowerCase().includes(query);
    const awbHit = order.awb.toLowerCase().includes(query);
    if (phoneHit || idHit || awbHit) phones.add(order.customer.phone);
  }
  return sortNewestFirst(orders.filter((order) => phones.has(order.customer.phone)));
}
