import { buildActivity, DEMO_QUERY_VOLUME } from "@/data/analytics";
import { buildEvaluationResults, DEMO_LABELS, DEMO_PRICING } from "@/data/evaluation";
import { buildKnowledgeBase } from "@/data/knowledge-base";
import { buildOrders } from "@/data/orders";
import { buildTickets } from "@/data/tickets";
import { ApiError } from "@/services/api/client";
import { APP_VERSION } from "@/services/api/config";
import type {
  ComparisonMetric,
  DailyBrewApi,
  EvaluationResult,
  KnowledgeEntry,
  Order,
  OrderStatus,
  Ticket,
} from "@/types/api";
import { searchOrders, sortNewestFirst } from "@/utils/order-flags";
import { buildSuggestedReply } from "@/utils/suggest-reply";
import { mockChat } from "./chat";

interface MockStore {
  orders: Order[];
  tickets: Ticket[];
  knowledge: KnowledgeEntry[];
  evaluation: EvaluationResult[];
}

/** Built on first use (never at module load) so dates are relative to "now" in the browser. */
let store: MockStore | undefined;
function getStore(): MockStore {
  if (!store) {
    const now = new Date();
    store = {
      orders: buildOrders(now),
      tickets: buildTickets(now),
      knowledge: buildKnowledgeBase(now),
      evaluation: buildEvaluationResults(),
    };
  }
  return store;
}

const wait = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms));
const clone = <T>(value: T): T => structuredClone(value);
const average = (values: number[]) =>
  values.length ? values.reduce((a, b) => a + b, 0) / values.length : 0;
const notFound = (what: string) => new ApiError("http", `${what} was not found.`, 404);

function comparisonMetrics(results: EvaluationResult[]): ComparisonMetric[] {
  const stat = (run: "baseline" | "optimized") => {
    const input = average(results.map((r) => r[run].input_tokens));
    const output = average(results.map((r) => r[run].output_tokens));
    return {
      input,
      output,
      latency: average(results.map((r) => r[run].latency_s)),
      good: results.filter((r) => r[run].quality === "good").length,
      costPer1k:
        ((input * DEMO_PRICING.inputPerMillionUsd + output * DEMO_PRICING.outputPerMillionUsd) /
          1_000_000) *
        1000,
    };
  };
  const b = stat("baseline");
  const o = stat("optimized");
  return [
    {
      key: "avg_input_tokens",
      label: "Average input tokens",
      unit: "tokens",
      baseline: b.input,
      optimized: o.input,
      higher_is_better: false,
    },
    {
      key: "avg_output_tokens",
      label: "Average output tokens",
      unit: "tokens",
      baseline: b.output,
      optimized: o.output,
      higher_is_better: false,
    },
    {
      key: "cost_per_1k",
      label: "Estimated cost per 1,000 questions",
      unit: "usd",
      baseline: b.costPer1k,
      optimized: o.costPer1k,
      higher_is_better: false,
    },
    {
      key: "avg_latency",
      label: "Average latency",
      unit: "seconds",
      baseline: b.latency,
      optimized: o.latency,
      higher_is_better: false,
    },
    {
      key: "good_answers",
      label: `Good answers out of ${results.length}`,
      unit: "count",
      baseline: b.good,
      optimized: o.good,
      higher_is_better: true,
      total: results.length,
    },
  ];
}

const metric = (metrics: ComparisonMetric[], key: string) => metrics.find((m) => m.key === key);

/** In-browser stand-in for the FastAPI backend, with the same interface as the live client. */
export const mockApi: DailyBrewApi = {
  async getHealth() {
    await wait(250);
    return {
      status: "operational",
      version: `${APP_VERSION}-demo`,
      checked_at: new Date().toISOString(),
      services: {
        backend: { status: "unknown", detail: "Not connected: demo data" },
        llm: { status: "unknown", detail: "Not connected: demo data" },
        database: { status: "unknown", detail: "Not connected: demo data" },
      },
    };
  },

  async chat({ question }) {
    const started = performance.now();
    await wait(700 + Math.min(question.length * 12, 700));
    return mockChat(question, getStore().knowledge, (performance.now() - started) / 1000);
  },

  async getOverview() {
    await wait(450);
    const { orders, tickets, evaluation } = getStore();
    const metrics = comparisonMetrics(evaluation);
    const cost = metric(metrics, "cost_per_1k");
    const latency = metric(metrics, "avg_latency");
    const good = metric(metrics, "good_answers");
    const totalQueries = DEMO_QUERY_VOLUME.reduce((a, b) => a + b, 0);
    const now = Date.now();
    const statuses: OrderStatus[] = ["packed", "shipped", "delivered", "returned"];
    return {
      kpis: {
        total_queries: totalQueries,
        avg_latency_s: latency?.optimized ?? 0,
        estimated_cost_usd: ((cost?.optimized ?? 0) / 1000) * totalQueries,
        cost_reduction_pct:
          cost && cost.baseline > 0 ? ((cost.baseline - cost.optimized) / cost.baseline) * 100 : 0,
        total_orders: orders.length,
        open_tickets: tickets.filter((t) => t.status === "open").length,
      },
      query_volume: DEMO_QUERY_VOLUME.map((queries, index) => ({
        date: new Date(now - (DEMO_QUERY_VOLUME.length - 1 - index) * 86_400_000).toISOString(),
        queries,
      })),
      cost_comparison: [1000, 5000, 10000, 25000].map((volume) => ({
        label: `${volume / 1000}k`,
        baseline: ((cost?.baseline ?? 0) / 1000) * volume,
        optimized: ((cost?.optimized ?? 0) / 1000) * volume,
      })),
      quality_comparison: {
        baseline_good: good?.baseline ?? 0,
        optimized_good: good?.optimized ?? 0,
        total: evaluation.length,
      },
      order_status: statuses.map((status) => ({
        status,
        count: orders.filter((order) => order.status === status).length,
      })),
      recent_activity: buildActivity(new Date(now)),
    };
  },

  async getComparison() {
    await wait(400);
    const { evaluation } = getStore();
    return {
      metrics: comparisonMetrics(evaluation),
      baseline_label: DEMO_LABELS.baseline,
      optimized_label: DEMO_LABELS.optimized,
      question_count: evaluation.length,
      generated_at: new Date().toISOString(),
    };
  },

  async getEvaluationResults() {
    await wait(500);
    return { results: clone(getStore().evaluation) };
  },

  async searchOrders(query) {
    await wait(450);
    return { query, orders: clone(searchOrders(getStore().orders, query)) };
  },

  async getOrder(orderId) {
    await wait(300);
    const order = getStore().orders.find((o) => o.id === orderId);
    if (!order) throw notFound(`Order ${orderId}`);
    return clone(order);
  },

  async getTickets() {
    await wait(400);
    return clone(getStore().tickets);
  },

  async getTicket(ticketId) {
    await wait(250);
    const ticket = getStore().tickets.find((t) => t.id === ticketId);
    if (!ticket) throw notFound(`Ticket ${ticketId}`);
    return clone(ticket);
  },

  async suggestReply(ticketId) {
    await wait(600);
    const { tickets, orders } = getStore();
    const ticket = tickets.find((t) => t.id === ticketId);
    if (!ticket) throw notFound(`Ticket ${ticketId}`);
    const latest =
      sortNewestFirst(orders.filter((o) => o.customer.phone === ticket.customer.phone))[0] ?? null;
    return {
      ticket_id: ticketId,
      reply: buildSuggestedReply(ticket.customer.name, latest),
      based_on_order_id: latest?.id ?? null,
      order_status: latest?.status ?? null,
    };
  },

  async getKnowledgeBase() {
    await wait(400);
    return { entries: clone(getStore().knowledge) };
  },

  async createKnowledgeEntry(body) {
    await wait(350);
    const state = getStore();
    const next =
      state.knowledge.reduce(
        (max, entry) => Math.max(max, Number(entry.id.replace(/\D/g, "")) || 0),
        0,
      ) + 1;
    const entry: KnowledgeEntry = {
      id: `kb-${String(next).padStart(3, "0")}`,
      topic: body.topic,
      content: body.content,
      updated_at: new Date().toISOString(),
    };
    state.knowledge = [entry, ...state.knowledge];
    return clone(entry);
  },

  async updateKnowledgeEntry(id, body) {
    await wait(350);
    const state = getStore();
    const current = state.knowledge.find((entry) => entry.id === id);
    if (!current) throw notFound(`Knowledge entry ${id}`);
    const updated: KnowledgeEntry = { ...current, ...body, updated_at: new Date().toISOString() };
    state.knowledge = state.knowledge.map((entry) => (entry.id === id ? updated : entry));
    return clone(updated);
  },

  async deleteKnowledgeEntry(id) {
    await wait(300);
    const state = getStore();
    if (!state.knowledge.some((entry) => entry.id === id)) throw notFound(`Knowledge entry ${id}`);
    state.knowledge = state.knowledge.filter((entry) => entry.id !== id);
  },
};
