import type {
  ChatResponse,
  ComparisonResponse,
  DailyBrewApi,
  EvaluationResultsResponse,
  HealthResponse,
  KnowledgeBaseResponse,
  KnowledgeEntry,
  Order,
  OrderSearchResponse,
  OverviewResponse,
  SuggestReplyResponse,
  Ticket,
} from "@/types/api";
import { createApiClient } from "./client";
import { endpoints } from "./endpoints";

/** Talks to the FastAPI backend. Components never call this directly: they use the hooks. */
export function createLiveApi(getBaseUrl: () => string): DailyBrewApi {
  const request = createApiClient(getBaseUrl);
  return {
    getHealth: () => request<HealthResponse>(endpoints.health(), { timeoutMs: 5_000 }),
    chat: (body) =>
      request<ChatResponse>(endpoints.chat(), { method: "POST", body, timeoutMs: 60_000 }),
    getOverview: () => request<OverviewResponse>(endpoints.overview()),
    getComparison: () => request<ComparisonResponse>(endpoints.comparison()),
    getEvaluationResults: () => request<EvaluationResultsResponse>(endpoints.evaluationResults()),
    searchOrders: (query) => request<OrderSearchResponse>(endpoints.orderSearch(query)),
    getOrder: (orderId) => request<Order>(endpoints.order(orderId)),
    getTickets: () => request<Ticket[]>(endpoints.tickets()),
    getTicket: (ticketId) => request<Ticket>(endpoints.ticket(ticketId)),
    suggestReply: (ticketId) =>
      request<SuggestReplyResponse>(endpoints.suggestReply(ticketId), {
        method: "POST",
        timeoutMs: 60_000,
      }),
    getKnowledgeBase: () => request<KnowledgeBaseResponse>(endpoints.knowledgeBase()),
    createKnowledgeEntry: (body) =>
      request<KnowledgeEntry>(endpoints.knowledgeBase(), { method: "POST", body }),
    updateKnowledgeEntry: (id, body) =>
      request<KnowledgeEntry>(endpoints.knowledgeEntry(id), { method: "PATCH", body }),
    deleteKnowledgeEntry: (id) => request<void>(endpoints.knowledgeEntry(id), { method: "DELETE" }),
  };
}
