import type { Order } from "@/types/api";
import { daysSinceShipped, isDelayed } from "./order-flags";

/** Template reply for a ticket, based on the customer's latest order. Used by the mock service. */
export function buildSuggestedReply(
  customerName: string,
  order: Order | null,
  now: Date = new Date(),
): string {
  const first = customerName.split(" ")[0] ?? customerName;
  if (!order) {
    return `Hi ${first}, thanks for reaching out to Daily Brew. I couldn't find a recent order on this number. Could you share your order ID so I can look into it?`;
  }
  const track = `${order.courier} (AWB ${order.awb})`;
  switch (order.status) {
    case "packed":
      return `Hi ${first}, thanks for your message. Your order ${order.id} is packed and waiting for courier pickup. You'll get a tracking link by SMS and email as soon as it ships, usually within 24 hours.`;
    case "shipped":
      if (isDelayed(order, now)) {
        return `Hi ${first}, I'm sorry for the wait. Your order ${order.id} shipped ${daysSinceShipped(order, now)} days ago with ${track} and is taking longer than it should. I've raised it with the courier and will update you within 24 hours. If it can't be located, we'll send a replacement or refund you in full.`;
      }
      return `Hi ${first}, your order ${order.id} is on its way with ${track}. Deliveries usually take 3 to 5 working days from shipping. You can follow it with the tracking link we sent by SMS.`;
    case "delivered":
      return `Hi ${first}, our records show order ${order.id} was delivered by ${order.courier}. If anything is missing or damaged, send us a photo within 48 hours and we'll replace it free of charge.`;
    case "returned":
      return `Hi ${first}, your order ${order.id} was returned to our warehouse by ${order.courier}. Would you like us to resend it or process a refund? A refund reaches your original payment method in 5 to 7 working days.`;
  }
}
