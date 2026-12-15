/**
 * Every backend path in one place. These are proposed contracts, not existing endpoints:
 * change a path here and the whole app follows.
 */
const enc = encodeURIComponent;

export const endpoints = {
  health: () => "/api/health",
  chat: () => "/api/assistant/chat",
  overview: () => "/api/analytics/overview",
  comparison: () => "/api/analytics/comparison",
  evaluationResults: () => "/api/evaluation/results",
  orderSearch: (query: string) => `/api/orders/search?q=${enc(query)}`,
  order: (orderId: string) => `/api/orders/${enc(orderId)}`,
  tickets: () => "/api/tickets",
  ticket: (ticketId: string) => `/api/tickets/${enc(ticketId)}`,
  suggestReply: (ticketId: string) => `/api/tickets/${enc(ticketId)}/suggest-reply`,
  knowledgeBase: () => "/api/knowledge-base",
  knowledgeEntry: (id: string) => `/api/knowledge-base/${enc(id)}`,
} as const;

/** Shown on the Settings page so the contract is visible to whoever builds the backend. */
export const endpointCatalog: {
  method: "GET" | "POST" | "PATCH" | "DELETE";
  path: string;
  purpose: string;
}[] = [
  { method: "GET", path: "/api/health", purpose: "Backend, LLM and database status" },
  { method: "POST", path: "/api/assistant/chat", purpose: "Ask Brew Buddy a question" },
  { method: "GET", path: "/api/analytics/overview", purpose: "Overview KPIs and charts" },
  { method: "GET", path: "/api/analytics/comparison", purpose: "Baseline vs optimized metrics" },
  { method: "GET", path: "/api/evaluation/results", purpose: "Per-question evaluation results" },
  {
    method: "GET",
    path: "/api/orders/search?q={query}",
    purpose: "Find orders by phone, order ID or AWB",
  },
  { method: "GET", path: "/api/orders/{order_id}", purpose: "One order with its timeline" },
  { method: "GET", path: "/api/tickets", purpose: "Support tickets" },
  { method: "GET", path: "/api/tickets/{ticket_id}", purpose: "One ticket" },
  {
    method: "POST",
    path: "/api/tickets/{ticket_id}/suggest-reply",
    purpose: "Suggested reply for a ticket",
  },
  { method: "GET", path: "/api/knowledge-base", purpose: "Knowledge entries" },
  { method: "POST", path: "/api/knowledge-base", purpose: "Create an entry" },
  { method: "PATCH", path: "/api/knowledge-base/{id}", purpose: "Update an entry" },
  { method: "DELETE", path: "/api/knowledge-base/{id}", purpose: "Delete an entry" },
];
