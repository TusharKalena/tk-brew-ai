/**
 * API contracts shared by the live FastAPI client and the mock service.
 * These are proposed frontend contracts: adjust them here when the backend is implemented.
 */

export type DataSource = "mock" | "live";

/* ---------- Health ---------- */
export type ServiceState = "operational" | "degraded" | "down" | "unknown";

export interface ServiceCheck {
  status: ServiceState;
  latency_ms?: number;
  detail?: string;
}

export interface HealthResponse {
  status: ServiceState;
  version?: string;
  checked_at: string;
  services: {
    backend: ServiceCheck;
    llm: ServiceCheck;
    database: ServiceCheck;
  };
}

/* ---------- Assistant ---------- */
export interface ChatRequest {
  question: string;
}

export interface ChatSource {
  id: string;
  topic: string;
  snippet?: string;
}

export interface ChatUsage {
  input_tokens: number;
  output_tokens: number;
  latency_s: number;
  estimated_cost: number;
}

export interface ChatResponse {
  answer: string;
  sources: ChatSource[];
  usage: ChatUsage;
  model: string;
  topic?: string;
  retrieval_method?: string;
  /** The knowledge base had nothing relevant; a human should take over. */
  fallback?: boolean;
  /** The question touched on health or medicine; the answer must not be medical advice. */
  medical?: boolean;
  /** Suggested next step for the customer, such as contacting support. */
  handoff?: string;
}

/* ---------- Orders ---------- */
export type OrderStatus = "packed" | "shipped" | "delivered" | "returned";

export interface OrderCustomer {
  name: string;
  phone: string;
  email?: string;
  city?: string;
}

export interface OrderItem {
  name: string;
  sku?: string;
  quantity: number;
  price: number;
}

export interface OrderTimelineEvent {
  label: string;
  at: string;
  note?: string;
}

export interface Order {
  id: string;
  customer: OrderCustomer;
  order_date: string;
  items: OrderItem[];
  total: number;
  courier: string;
  awb: string;
  pincode: string;
  status: OrderStatus;
  shipped_at?: string | null;
  delivered_at?: string | null;
  timeline: OrderTimelineEvent[];
}

export interface OrderSearchResponse {
  query: string;
  orders: Order[];
}

/* ---------- Tickets ---------- */
export type TicketStatus = "open" | "pending" | "resolved";
export type TicketChannel = "whatsapp" | "email" | "instagram" | "phone";

export interface Ticket {
  id: string;
  customer: { name: string; phone: string };
  channel: TicketChannel;
  message: string;
  created_at: string;
  status: TicketStatus;
  latest_order_id?: string | null;
}

export interface SuggestReplyResponse {
  ticket_id: string;
  reply: string;
  based_on_order_id: string | null;
  order_status: OrderStatus | null;
}

/* ---------- Analytics ---------- */
export interface ActivityItem {
  id: string;
  kind: "query" | "order" | "ticket" | "knowledge" | "evaluation";
  title: string;
  detail?: string;
  at: string;
}

export interface OverviewResponse {
  kpis: {
    total_queries: number;
    avg_latency_s: number;
    estimated_cost_usd: number;
    cost_reduction_pct: number;
    total_orders: number;
    open_tickets: number;
  };
  query_volume: { date: string; queries: number }[];
  cost_comparison: { label: string; baseline: number; optimized: number }[];
  quality_comparison: { baseline_good: number; optimized_good: number; total: number };
  order_status: { status: OrderStatus; count: number }[];
  recent_activity: ActivityItem[];
}

export type MetricUnit = "tokens" | "usd" | "seconds" | "count";

export interface ComparisonMetric {
  key: string;
  label: string;
  unit: MetricUnit;
  baseline: number;
  optimized: number;
  higher_is_better: boolean;
  /** For "x out of y" metrics. */
  total?: number;
}

export interface ComparisonResponse {
  metrics: ComparisonMetric[];
  baseline_label: string;
  optimized_label: string;
  question_count: number;
  generated_at: string;
}

/* ---------- Evaluation ---------- */
export type AnswerQuality = "good" | "partial" | "bad";
export type EvaluationStatus = "improved" | "unchanged" | "regressed";

export interface EvaluationRun {
  answer: string;
  quality: AnswerQuality;
  input_tokens: number;
  output_tokens: number;
  latency_s: number;
  sources?: string[];
}

export interface EvaluationResult {
  id: string;
  question: string;
  topic: string;
  expected: string;
  baseline: EvaluationRun;
  optimized: EvaluationRun;
  status: EvaluationStatus;
}

export interface EvaluationResultsResponse {
  results: EvaluationResult[];
}

/* ---------- Knowledge base ---------- */
export const KNOWLEDGE_TOPICS = [
  "storage",
  "brewing",
  "health_safety",
  "orders",
  "caffeine",
  "products",
  "offers",
] as const;

export type KnowledgeTopic = (typeof KNOWLEDGE_TOPICS)[number];

export interface KnowledgeEntry {
  id: string;
  topic: KnowledgeTopic;
  content: string;
  updated_at: string;
}

export interface KnowledgeEntryInput {
  topic: KnowledgeTopic;
  content: string;
}

export interface KnowledgeBaseResponse {
  entries: KnowledgeEntry[];
}

/* ---------- Service interface ---------- */
/** Everything the UI needs. Implemented once against FastAPI and once against mock data. */
export interface DailyBrewApi {
  getHealth(): Promise<HealthResponse>;
  chat(body: ChatRequest): Promise<ChatResponse>;
  getOverview(): Promise<OverviewResponse>;
  getComparison(): Promise<ComparisonResponse>;
  getEvaluationResults(): Promise<EvaluationResultsResponse>;
  searchOrders(query: string): Promise<OrderSearchResponse>;
  getOrder(orderId: string): Promise<Order>;
  getTickets(): Promise<Ticket[]>;
  getTicket(ticketId: string): Promise<Ticket>;
  suggestReply(ticketId: string): Promise<SuggestReplyResponse>;
  getKnowledgeBase(): Promise<KnowledgeBaseResponse>;
  createKnowledgeEntry(body: KnowledgeEntryInput): Promise<KnowledgeEntry>;
  updateKnowledgeEntry(id: string, body: Partial<KnowledgeEntryInput>): Promise<KnowledgeEntry>;
  deleteKnowledgeEntry(id: string): Promise<void>;
}
