import { createFileRoute } from "@tanstack/react-router";
import {
  AlertTriangle,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Circle,
  Copy,
  ExternalLink,
  Loader2,
  MessageSquare,
  Package,
  Phone,
  Search,
  Tag,
  Ticket as TicketIcon,
  User,
  X,
} from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import { OrderStatusBadge } from "@/components/shared/OrderStatusBadge";
import { EmptyState } from "@/components/shared/EmptyState";
import { useOrderSearch, useSuggestedReply, useTickets } from "@/hooks/use-api-queries";
import { formatDate, formatDateTime, formatInr, formatRelative } from "@/utils/format";
import { isDelayed } from "@/utils/order-flags";
import type { Order, Ticket } from "@/types/api";

export const Route = createFileRoute("/orders")({
  component: OrdersPage,
  head: () => ({ meta: [{ title: "Order Intelligence — Daily Brew AI" }] }),
});

/* ------------------------------------------------------------------ Order Timeline */
function OrderTimeline({ order }: { order: Order }) {
  return (
    <div className="space-y-3">
      {order.timeline.map((event, i) => {
        const isLast = i === order.timeline.length - 1;
        return (
          <div key={i} className="flex gap-3">
            <div className="flex flex-col items-center">
              <div
                className={cn(
                  "h-5 w-5 rounded-full border-2 flex items-center justify-center",
                  isLast ? "border-[#3d2817] bg-[#3d2817]" : "border-green-500 bg-green-500",
                )}
              >
                <CheckCircle2 className="h-3 w-3 text-white" />
              </div>
              {i < order.timeline.length - 1 && <div className="mt-1 h-6 w-0.5 bg-gray-200" />}
            </div>
            <div className="pb-3">
              <p className="text-sm font-medium text-gray-800">{event.label}</p>
              {event.note && <p className="text-xs text-gray-500">{event.note}</p>}
              <p className="mt-0.5 text-[11px] text-gray-400">{formatDateTime(event.at)}</p>
            </div>
          </div>
        );
      })}
    </div>
  );
}

/* ------------------------------------------------------------------ Order Detail Sheet */
function OrderDetailSheet({ order, onClose }: { order: Order | null; onClose: () => void }) {
  const copyAWB = () => {
    if (!order) return;
    navigator.clipboard.writeText(order.awb);
    toast.success("AWB copied to clipboard");
  };

  return (
    <Sheet open={!!order} onOpenChange={(open) => !open && onClose()}>
      <SheetContent className="w-full overflow-y-auto sm:max-w-lg">
        {order && (
          <>
            <SheetHeader className="mb-6">
              <SheetTitle className="flex items-center gap-2">
                <Package className="h-5 w-5 text-[#b8956a]" />
                Order {order.id}
                <OrderStatusBadge status={order.status} className="ml-auto" />
              </SheetTitle>
            </SheetHeader>

            <div className="space-y-5">
              {/* Customer */}
              <Card className="border border-gray-200">
                <CardHeader className="pb-2 pt-4 px-4">
                  <CardTitle className="flex items-center gap-2 text-sm text-gray-700">
                    <User className="h-4 w-4 text-[#b8956a]" /> Customer
                  </CardTitle>
                </CardHeader>
                <CardContent className="px-4 pb-4 space-y-1 text-sm">
                  <p className="font-medium text-gray-900">{order.customer.name}</p>
                  <p className="text-gray-500">{order.customer.phone}</p>
                  {order.customer.email && <p className="text-gray-500">{order.customer.email}</p>}
                  {order.customer.city && (
                    <p className="text-gray-500">
                      {order.customer.city}, {order.pincode}
                    </p>
                  )}
                </CardContent>
              </Card>

              {/* Order items */}
              <Card className="border border-gray-200">
                <CardHeader className="pb-2 pt-4 px-4">
                  <CardTitle className="flex items-center gap-2 text-sm text-gray-700">
                    <Tag className="h-4 w-4 text-[#b8956a]" /> Order Details
                  </CardTitle>
                </CardHeader>
                <CardContent className="px-4 pb-4 space-y-2">
                  <p className="text-xs text-gray-500">Placed {formatDate(order.order_date)}</p>
                  <ul className="space-y-1">
                    {order.items.map((item, i) => (
                      <li key={i} className="flex items-center justify-between text-sm">
                        <span className="text-gray-700">
                          {item.name} × {item.quantity}
                        </span>
                        <span className="font-medium text-gray-900">
                          {formatInr(item.price * item.quantity)}
                        </span>
                      </li>
                    ))}
                  </ul>
                  <div className="border-t border-gray-100 pt-1 flex items-center justify-between text-sm font-semibold">
                    <span>Total</span>
                    <span>{formatInr(order.total)}</span>
                  </div>
                </CardContent>
              </Card>

              {/* Courier */}
              <Card className="border border-gray-200">
                <CardHeader className="pb-2 pt-4 px-4">
                  <CardTitle className="flex items-center gap-2 text-sm text-gray-700">
                    <Package className="h-4 w-4 text-[#b8956a]" /> Courier & Tracking
                  </CardTitle>
                </CardHeader>
                <CardContent className="px-4 pb-4 space-y-2 text-sm">
                  <div className="flex items-center justify-between">
                    <span className="text-gray-500">Courier</span>
                    <span className="font-medium">{order.courier}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-gray-500">AWB</span>
                    <div className="flex items-center gap-1.5">
                      <span className="font-mono text-xs">{order.awb}</span>
                      <button onClick={copyAWB} className="text-gray-400 hover:text-gray-600">
                        <Copy className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                  {order.shipped_at && (
                    <div className="flex items-center justify-between">
                      <span className="text-gray-500">Shipped</span>
                      <span>{formatDate(order.shipped_at)}</span>
                    </div>
                  )}
                  {order.delivered_at && (
                    <div className="flex items-center justify-between">
                      <span className="text-gray-500">Delivered</span>
                      <span>{formatDate(order.delivered_at)}</span>
                    </div>
                  )}
                </CardContent>
              </Card>

              {/* Timeline */}
              <Card className="border border-gray-200">
                <CardHeader className="pb-2 pt-4 px-4">
                  <CardTitle className="flex items-center gap-2 text-sm text-gray-700">
                    <Circle className="h-4 w-4 text-[#b8956a]" /> Timeline
                  </CardTitle>
                </CardHeader>
                <CardContent className="px-4 pb-4">
                  <OrderTimeline order={order} />
                </CardContent>
              </Card>
            </div>
          </>
        )}
      </SheetContent>
    </Sheet>
  );
}

/* ------------------------------------------------------------------ Ticket Details */
function TicketDetails({ ticket, onClose }: { ticket: Ticket; onClose: () => void }) {
  const { data: reply, isLoading } = useSuggestedReply(ticket.id);
  const [edited, setEdited] = useState("");
  const [reviewed, setReviewed] = useState(false);

  useState(() => {
    if (reply) setEdited(reply.reply);
  });

  const copyReply = () => {
    navigator.clipboard.writeText(edited || reply?.reply || "");
    toast.success("Reply copied");
  };

  const CHANNEL_COLORS: Record<string, string> = {
    whatsapp: "bg-green-100 text-green-700",
    email: "bg-blue-100 text-blue-700",
    instagram: "bg-pink-100 text-pink-700",
    phone: "bg-purple-100 text-purple-700",
  };

  return (
    <div className="rounded-xl border border-gray-200 bg-white p-5 space-y-4">
      <div className="flex items-start justify-between gap-2">
        <div>
          <div className="flex items-center gap-2">
            <span className="font-mono text-sm font-semibold text-gray-800">{ticket.id}</span>
            <span
              className={cn(
                "rounded-full px-2 py-0.5 text-[10px] font-medium capitalize",
                CHANNEL_COLORS[ticket.channel] ?? "bg-gray-100 text-gray-600",
              )}
            >
              {ticket.channel}
            </span>
            <span
              className={cn(
                "rounded-full px-2 py-0.5 text-[10px] font-medium capitalize",
                ticket.status === "open"
                  ? "bg-red-100 text-red-700"
                  : ticket.status === "pending"
                    ? "bg-yellow-100 text-yellow-700"
                    : "bg-green-100 text-green-700",
              )}
            >
              {ticket.status}
            </span>
          </div>
          <p className="mt-0.5 text-xs text-gray-500">
            {ticket.customer.name} · {ticket.customer.phone}
          </p>
        </div>
        <button onClick={onClose} className="text-gray-400 hover:text-gray-600">
          <X className="h-4 w-4" />
        </button>
      </div>

      <div className="rounded-lg bg-gray-50 p-3 text-sm text-gray-700">
        <p className="mb-1 text-xs font-medium text-gray-400">Customer message</p>
        {ticket.message}
      </div>
      <p className="text-xs text-gray-400">{formatRelative(ticket.created_at)}</p>

      {/* Suggested Reply */}
      <div>
        <p className="mb-1.5 text-xs font-semibold text-gray-600">Suggested Reply</p>
        {isLoading ? (
          <div className="flex items-center gap-2 text-xs text-gray-400 p-3">
            <Loader2 className="h-3.5 w-3.5 animate-spin" /> Generating…
          </div>
        ) : (
          <>
            {reply && !edited && (setEdited(reply.reply) as unknown as null)}
            <Textarea
              className="text-sm text-gray-700 min-h-[100px] resize-none"
              value={edited || reply?.reply || ""}
              onChange={(e) => setEdited(e.target.value)}
            />
            <div className="mt-2 flex gap-2">
              <Button size="sm" variant="outline" className="gap-1.5 text-xs" onClick={copyReply}>
                <Copy className="h-3.5 w-3.5" /> Copy
              </Button>
              <Button
                size="sm"
                className={cn(
                  "gap-1.5 text-xs",
                  reviewed ? "bg-green-600 hover:bg-green-700" : "bg-[#3d2817] hover:bg-[#5a3a24]",
                )}
                onClick={() => {
                  setReviewed(true);
                  toast.success("Marked as reviewed");
                }}
              >
                <CheckCircle2 className="h-3.5 w-3.5" />
                {reviewed ? "Reviewed" : "Mark Reviewed"}
              </Button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ Main page */
function OrdersPage() {
  const [query, setQuery] = useState("");
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [selectedTicket, setSelectedTicket] = useState<Ticket | null>(null);

  const {
    data: searchResult,
    isLoading: searchLoading,
    error: searchError,
  } = useOrderSearch(searchQuery);
  const { data: tickets, isLoading: ticketsLoading } = useTickets();

  const orders = searchResult?.orders ?? [];
  const openTickets = (tickets ?? []).filter((t) => t.status === "open" || t.status === "pending");

  const handleSearch = () => {
    const q = query.trim();
    if (q) setSearchQuery(q);
  };

  const CHANNEL_COLORS: Record<string, string> = {
    whatsapp: "bg-green-100 text-green-700",
    email: "bg-blue-100 text-blue-700",
    instagram: "bg-pink-100 text-pink-700",
    phone: "bg-purple-100 text-purple-700",
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Order Intelligence</h1>
        <p className="mt-0.5 text-sm text-gray-500">Search orders and manage support tickets</p>
      </div>

      <Tabs defaultValue="orders">
        <TabsList className="bg-white border border-gray-200 rounded-xl p-1">
          <TabsTrigger
            value="orders"
            className="rounded-lg text-sm data-[state=active]:bg-[#3d2817] data-[state=active]:text-white"
          >
            <Package className="mr-1.5 h-3.5 w-3.5" /> Orders
          </TabsTrigger>
          <TabsTrigger
            value="tickets"
            className="rounded-lg text-sm data-[state=active]:bg-[#3d2817] data-[state=active]:text-white"
          >
            <TicketIcon className="mr-1.5 h-3.5 w-3.5" />
            Tickets
            {openTickets.length > 0 && (
              <span className="ml-1.5 rounded-full bg-red-500 px-1.5 py-0.5 text-[10px] font-bold text-white">
                {openTickets.length}
              </span>
            )}
          </TabsTrigger>
        </TabsList>

        {/* ---- ORDERS TAB ---- */}
        <TabsContent value="orders" className="mt-4">
          <div className="flex gap-2 mb-5">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
              <Input
                className="pl-9 border-gray-200 focus-visible:ring-[#b8956a]"
                placeholder="Search by phone number, order ID, or AWB…"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && handleSearch()}
              />
            </div>
            <Button
              className="bg-[#3d2817] hover:bg-[#5a3a24]"
              onClick={handleSearch}
              disabled={!query.trim() || searchLoading}
            >
              {searchLoading ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Search className="h-4 w-4" />
              )}
            </Button>
            {searchQuery && (
              <Button
                variant="outline"
                onClick={() => {
                  setQuery("");
                  setSearchQuery("");
                }}
              >
                <X className="h-4 w-4" />
              </Button>
            )}
          </div>

          {!searchQuery ? (
            <EmptyState
              icon={Package}
              title="Search for orders"
              description="Enter a phone number, order ID (e.g. DB-1042), or AWB tracking number to find orders."
            />
          ) : searchLoading ? (
            <div className="space-y-2">
              {Array.from({ length: 3 }).map((_, i) => (
                <div key={i} className="h-14 animate-pulse rounded-xl bg-gray-100" />
              ))}
            </div>
          ) : searchError ? (
            <EmptyState
              icon={AlertTriangle}
              title="Search failed"
              description="Something went wrong. Please try again."
            />
          ) : orders.length === 0 ? (
            <EmptyState
              icon={Package}
              title="No orders found"
              description={`No orders match "${searchQuery}". Try a different phone, order ID, or AWB.`}
            />
          ) : (
            <>
              <p className="mb-3 text-sm text-gray-500">
                Found <strong>{orders.length}</strong> order{orders.length !== 1 ? "s" : ""} for{" "}
                <strong>{searchResult?.query}</strong>
              </p>
              <div className="overflow-x-auto rounded-xl border border-gray-200 bg-white">
                <table className="min-w-full text-sm">
                  <thead>
                    <tr className="border-b border-gray-100 bg-gray-50 text-xs font-semibold uppercase tracking-wider text-gray-500">
                      {[
                        "Order ID",
                        "Customer",
                        "Date",
                        "Items",
                        "Total",
                        "Courier",
                        "AWB",
                        "Status",
                        "",
                      ].map((h) => (
                        <th key={h} className="px-3 py-3 text-left whitespace-nowrap">
                          {h}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-50">
                    {orders.map((order) => {
                      const delayed = isDelayed(order, new Date());
                      return (
                        <tr key={order.id} className="group hover:bg-gray-50 transition-colors">
                          <td className="px-3 py-3 font-mono text-xs font-semibold text-[#3d2817]">
                            {order.id}
                          </td>
                          <td className="px-3 py-3">
                            <p className="font-medium text-gray-800 whitespace-nowrap">
                              {order.customer.name}
                            </p>
                            <p className="text-xs text-gray-400">{order.customer.phone}</p>
                          </td>
                          <td className="px-3 py-3 text-xs text-gray-500 whitespace-nowrap">
                            {formatDate(order.order_date)}
                          </td>
                          <td className="px-3 py-3 text-xs text-gray-600">
                            {order.items.length} item{order.items.length !== 1 ? "s" : ""}
                          </td>
                          <td className="px-3 py-3 text-xs font-medium text-gray-800 whitespace-nowrap">
                            {formatInr(order.total)}
                          </td>
                          <td className="px-3 py-3 text-xs text-gray-600">{order.courier}</td>
                          <td className="px-3 py-3">
                            <div className="flex items-center gap-1">
                              <span className="font-mono text-xs text-gray-500 truncate max-w-[100px]">
                                {order.awb}
                              </span>
                              <button
                                className="text-gray-300 hover:text-gray-500"
                                onClick={() => {
                                  navigator.clipboard.writeText(order.awb);
                                  toast.success("AWB copied");
                                }}
                              >
                                <Copy className="h-3 w-3" />
                              </button>
                            </div>
                          </td>
                          <td className="px-3 py-3">
                            <div className="flex flex-col gap-1">
                              <OrderStatusBadge status={order.status} size="sm" />
                              {delayed && (
                                <span className="flex items-center gap-0.5 text-[10px] text-orange-600">
                                  <AlertTriangle className="h-2.5 w-2.5" /> Delayed
                                </span>
                              )}
                            </div>
                          </td>
                          <td className="px-3 py-3">
                            <Button
                              size="sm"
                              variant="ghost"
                              className="h-7 text-xs text-[#3d2817] hover:bg-[#3d2817]/5"
                              onClick={() => setSelectedOrder(order)}
                            >
                              View <ExternalLink className="ml-1 h-3 w-3" />
                            </Button>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </>
          )}
        </TabsContent>

        {/* ---- TICKETS TAB ---- */}
        <TabsContent value="tickets" className="mt-4">
          {ticketsLoading ? (
            <div className="space-y-2">
              {Array.from({ length: 3 }).map((_, i) => (
                <div key={i} className="h-24 animate-pulse rounded-xl bg-gray-100" />
              ))}
            </div>
          ) : openTickets.length === 0 ? (
            <EmptyState
              icon={TicketIcon}
              title="No open tickets"
              description="All caught up! No open support tickets at this time."
            />
          ) : (
            <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
              <div className="space-y-3">
                {openTickets.map((ticket) => {
                  const hasMultiple =
                    openTickets.filter((t) => t.customer.phone === ticket.customer.phone).length >
                    1;
                  return (
                    <div
                      key={ticket.id}
                      className={cn(
                        "cursor-pointer rounded-xl border bg-white p-4 transition-all hover:shadow-md",
                        selectedTicket?.id === ticket.id
                          ? "border-[#b8956a] shadow-md"
                          : "border-gray-200",
                      )}
                      onClick={() => setSelectedTicket(ticket)}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="font-mono text-xs font-semibold text-gray-700">
                            {ticket.id}
                          </span>
                          <span
                            className={cn(
                              "rounded-full px-2 py-0.5 text-[10px] font-medium capitalize",
                              CHANNEL_COLORS[ticket.channel] ?? "bg-gray-100",
                            )}
                          >
                            {ticket.channel}
                          </span>
                          {hasMultiple && (
                            <span className="flex items-center gap-0.5 rounded-full bg-orange-100 px-1.5 py-0.5 text-[10px] font-medium text-orange-700">
                              <AlertTriangle className="h-2.5 w-2.5" /> Multiple tickets
                            </span>
                          )}
                        </div>
                        <span
                          className={cn(
                            "rounded-full px-2 py-0.5 text-[10px] font-medium capitalize",
                            ticket.status === "open"
                              ? "bg-red-100 text-red-700"
                              : "bg-yellow-100 text-yellow-700",
                          )}
                        >
                          {ticket.status}
                        </span>
                      </div>
                      <div className="mt-1.5 flex items-center gap-1.5 text-xs text-gray-600">
                        <User className="h-3 w-3 text-gray-400" />
                        {ticket.customer.name}
                        <Phone className="ml-1.5 h-3 w-3 text-gray-400" />
                        {ticket.customer.phone}
                      </div>
                      <p className="mt-2 line-clamp-2 text-sm text-gray-700">{ticket.message}</p>
                      <p className="mt-1 text-xs text-gray-400">
                        {formatRelative(ticket.created_at)}
                      </p>
                    </div>
                  );
                })}
              </div>

              {/* Ticket detail panel */}
              <div>
                {selectedTicket ? (
                  <TicketDetails ticket={selectedTicket} onClose={() => setSelectedTicket(null)} />
                ) : (
                  <EmptyState
                    icon={MessageSquare}
                    title="Select a ticket"
                    description="Click a ticket to view details and generate a suggested reply."
                  />
                )}
              </div>
            </div>
          )}
        </TabsContent>
      </Tabs>

      <OrderDetailSheet order={selectedOrder} onClose={() => setSelectedOrder(null)} />
    </div>
  );
}

function cn(...classes: (string | false | undefined | null)[]) {
  return classes.filter(Boolean).join(" ");
}
