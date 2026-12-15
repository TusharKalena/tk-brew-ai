import { DEMO_PRICING } from "@/data/evaluation";
import type { ChatResponse, KnowledgeEntry } from "@/types/api";

const STOPWORDS = new Set(
  "a an and are as at be can do does for from how i in is it my of on or the to what when where which who why will with you your daily brew much long after me have has get".split(
    " ",
  ),
);

const MEDICAL =
  /pregnan|breastfeed|nursing|medic|doctor|heart|blood pressure|diabet|anxiety|allerg|health condition|safe for (kids|children|babies)/i;
const ORDER_LOOKUP =
  /\b(my|our)\b.*\b(order|parcel|package|delivery|shipment|refund)\b|where is my|track my/i;

const tokenize = (text: string) =>
  text
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, " ")
    .split(/\s+/)
    .filter((word) => word.length > 1 && !STOPWORDS.has(word))
    .map((word) => word.replace(/(ing|s)$/, ""));

const estimateTokens = (text: string) => Math.max(1, Math.ceil(text.length / 4));

/** Keyword retrieval over the demo knowledge base: a stand-in for the real retrieval pipeline. */
function retrieve(question: string, entries: KnowledgeEntry[], limit = 3) {
  const terms = new Set(tokenize(question));
  return entries
    .map((entry) => {
      const words = new Set(tokenize(`${entry.topic.replace("_", " ")} ${entry.content}`));
      let score = 0;
      for (const term of terms) if (words.has(term)) score += 1;
      return { entry, score };
    })
    .filter((hit) => hit.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, limit);
}

/** Builds a canned answer from the demo knowledge base. No language model is involved. */
export function mockChat(
  question: string,
  entries: KnowledgeEntry[],
  latencySeconds: number,
): ChatResponse {
  const medical = MEDICAL.test(question);
  const orderLookup = ORDER_LOOKUP.test(question);

  let hits = retrieve(question, entries);
  if (medical) {
    const safety = entries
      .filter((entry) => entry.topic === "health_safety")
      .map((entry) => ({ entry, score: 99 }));
    hits = [...safety, ...hits.filter((hit) => hit.entry.topic !== "health_safety")].slice(0, 3);
  }
  if (orderLookup) {
    const orders = entries
      .filter((entry) => entry.topic === "orders")
      .map((entry) => ({ entry, score: 99 }));
    hits = orders.slice(0, 2);
  }

  const top = hits[0]?.entry;
  let answer: string;
  let handoff: string | undefined;
  let fallback = false;

  if (orderLookup) {
    answer =
      "I can't look up individual orders from this chat. A tracking link with your AWB number was sent by SMS and email when your order shipped, and deliveries usually take 3 to 5 working days.";
    handoff =
      "Share your order ID or phone number with the support team so an agent can check the order status.";
  } else if (medical) {
    const general = top?.content.replace(/^Daily Brew cannot give medical advice\.\s*/, "") ?? "";
    answer =
      `I can't give medical advice, so please treat this as general information only. ${general}`.trim();
    handoff = "For anything about your own health, please speak to your doctor.";
  } else if (!top) {
    fallback = true;
    answer =
      "I don't have that information in the Daily Brew knowledge base, so I'd rather not guess.";
    handoff = "Contact the support team and a person will help you with this question.";
  } else {
    answer = top.content;
  }

  const context = hits.map((hit) => hit.entry.content).join("\n");
  const inputTokens = estimateTokens(question) + estimateTokens(context) + 120;
  const outputTokens = estimateTokens(answer);
  const cost =
    (inputTokens * DEMO_PRICING.inputPerMillionUsd +
      outputTokens * DEMO_PRICING.outputPerMillionUsd) /
    1_000_000;

  const response: ChatResponse = {
    answer,
    sources: hits.map((hit) => ({
      id: hit.entry.id,
      topic: hit.entry.topic,
      snippet: hit.entry.content,
    })),
    usage: {
      input_tokens: inputTokens,
      output_tokens: outputTokens,
      latency_s: Number(latencySeconds.toFixed(2)),
      estimated_cost: cost,
    },
    model: "demo-responder (no LLM)",
    retrieval_method: "Keyword match (demo)",
    fallback,
    medical,
  };
  if (top) response.topic = top.topic;
  if (handoff) response.handoff = handoff;
  return response;
}
