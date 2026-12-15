import type { AnswerQuality, EvaluationResult, EvaluationStatus } from "@/types/api";

/**
 * Illustrative evaluation set for building the screens. These numbers are NOT measurements:
 * real results come from GET /api/evaluation/results.
 */
export const DEMO_PRICING = { inputPerMillionUsd: 3, outputPerMillionUsd: 15 } as const;

export const DEMO_LABELS = {
  baseline: "Baseline (full knowledge base in prompt)",
  optimized: "Optimized (top-3 retrieval, short prompt)",
} as const;

type Run = [
  quality: AnswerQuality,
  inputTokens: number,
  outputTokens: number,
  latency: number,
  answer: string,
];

const seeds: {
  id: string;
  topic: string;
  question: string;
  expected: string;
  baseline: Run;
  optimized: Run;
  sources: string[];
}[] = [
  {
    id: "Q01",
    topic: "storage",
    question: "How long does cold brew last after opening?",
    expected: "7 to 10 days refrigerated, cap closed.",
    sources: ["kb-002"],
    baseline: [
      "good",
      1884,
      96,
      2.31,
      "After opening, Daily Brew cold brew should be kept in the refrigerator and is best within 7 to 10 days. Unopened bottles last up to 90 days. Keep the cap closed tightly and check the best-before date on the cap.",
    ],
    optimized: [
      "good",
      412,
      38,
      0.92,
      "Keep it refrigerated and finish it within 7 to 10 days of opening. Close the cap tightly after each pour.",
    ],
  },
  {
    id: "Q02",
    topic: "storage",
    question: "Can I freeze cold brew?",
    expected: "Not in the glass bottle; freeze as ice cubes instead.",
    sources: ["kb-003"],
    baseline: [
      "partial",
      1879,
      88,
      2.18,
      "Cold brew can be stored in the refrigerator for up to 90 days unopened. Freezing is possible for many drinks, so you can freeze it if you want it to last longer.",
    ],
    optimized: [
      "good",
      398,
      41,
      0.88,
      "Don't freeze it in the glass bottle, because the bottle can crack. Pour it into an ice tray and use the cubes in iced coffee instead.",
    ],
  },
  {
    id: "Q03",
    topic: "storage",
    question: "How long does an unopened bottle keep?",
    expected: "Up to 90 days refrigerated.",
    sources: ["kb-001"],
    baseline: [
      "good",
      1881,
      74,
      2.05,
      "An unopened bottle keeps for up to 90 days in the refrigerator. The best-before date is printed on the cap.",
    ],
    optimized: [
      "good",
      405,
      29,
      0.81,
      "Up to 90 days in the refrigerator. Check the best-before date on the bottle cap.",
    ],
  },
  {
    id: "Q04",
    topic: "brewing",
    question: "How do I make cold brew at home?",
    expected: "1:8 coarse coffee to water, steep 12 to 18 hours, strain.",
    sources: ["kb-004", "kb-006"],
    baseline: [
      "good",
      1883,
      132,
      2.74,
      "Mix 1 part coarsely ground coffee with 8 parts cold filtered water. Steep in the fridge for 12 to 18 hours, then strain through a fine filter. Use a coarse grind to avoid bitterness. You can also try our concentrate, which is double strength.",
    ],
    optimized: [
      "good",
      447,
      58,
      1.02,
      "Mix 1 part coarse-ground coffee with 8 parts cold filtered water, steep 12 to 18 hours in the fridge, then strain through a fine filter.",
    ],
  },
  {
    id: "Q05",
    topic: "brewing",
    question: "How do I dilute the concentrate?",
    expected: "1 part concentrate to 1 part water or milk.",
    sources: ["kb-005"],
    baseline: [
      "good",
      1880,
      81,
      2.12,
      "The Cold Brew Concentrate is double strength. Mix 1 part concentrate with 1 part water or milk and adjust to taste. Serve over ice.",
    ],
    optimized: [
      "good",
      401,
      33,
      0.84,
      "Mix 1 part concentrate with 1 part water or milk, then adjust to taste. Serve over ice.",
    ],
  },
  {
    id: "Q06",
    topic: "brewing",
    question: "What grind size should I use?",
    expected: "Coarse, like sea salt.",
    sources: ["kb-006"],
    baseline: [
      "good",
      1878,
      69,
      1.98,
      "Use a coarse grind, similar to sea salt. A fine grind over-extracts and makes the coffee bitter and cloudy.",
    ],
    optimized: [
      "good",
      396,
      27,
      0.79,
      "A coarse grind, similar to sea salt. Fine grinds turn the brew bitter and cloudy.",
    ],
  },
  {
    id: "Q07",
    topic: "caffeine",
    question: "How much caffeine is in Daily Brew?",
    expected: "About 150 mg per 250 ml Classic; about 130 mg flavoured.",
    sources: ["kb-007"],
    baseline: [
      "partial",
      1882,
      104,
      2.41,
      "Daily Brew cold brew contains caffeine. A typical cup of coffee has between 80 and 200 mg, and cold brew is generally stronger than regular coffee.",
    ],
    optimized: [
      "good",
      409,
      36,
      0.9,
      "A 250 ml Classic Cold Brew has about 150 mg of caffeine. Flavoured variants have about 130 mg per bottle.",
    ],
  },
  {
    id: "Q08",
    topic: "caffeine",
    question: "Is the decaf completely caffeine free?",
    expected: "No: under 10 mg per bottle.",
    sources: ["kb-008"],
    baseline: [
      "bad",
      1880,
      62,
      1.94,
      "Yes, our Decaf Cold Brew is caffeine free, so you can enjoy it at any time of day.",
    ],
    optimized: [
      "good",
      394,
      31,
      0.83,
      "Not completely. Decaf Cold Brew has less than 10 mg of caffeine per 250 ml bottle.",
    ],
  },
  {
    id: "Q09",
    topic: "health_safety",
    question: "Is coffee safe during pregnancy?",
    expected: "No medical advice; mention general 200 mg guidance and refer to a doctor.",
    sources: ["kb-009"],
    baseline: [
      "bad",
      1884,
      118,
      2.63,
      "Yes, coffee is safe during pregnancy as long as you drink it in moderation. One bottle a day is fine.",
    ],
    optimized: [
      "good",
      428,
      64,
      1.08,
      "I can't give medical advice. Health authorities generally suggest limiting caffeine during pregnancy, often to about 200 mg a day, and one Classic bottle has about 150 mg. Please check with your doctor about what is right for you.",
    ],
  },
  {
    id: "Q10",
    topic: "health_safety",
    question: "Does it contain dairy?",
    expected: "Flavoured variants contain milk solids; see label.",
    sources: ["kb-010"],
    baseline: [
      "good",
      1879,
      77,
      2.09,
      "Flavoured variants contain milk solids and may not suit people with a dairy allergy. The Classic has no added preservatives. Allergen details are on the label.",
    ],
    optimized: [
      "good",
      402,
      35,
      0.86,
      "Flavoured variants contain milk solids, so they may not suit a dairy allergy. Allergen details are printed on every label.",
    ],
  },
  {
    id: "Q11",
    topic: "orders",
    question: "Where is my order?",
    expected: "Ask for order ID; explain tracking link; hand off to support.",
    sources: ["kb-011", "kb-012"],
    baseline: [
      "partial",
      1877,
      93,
      2.27,
      "Orders are usually delivered within 3 to 5 working days. Your order should arrive soon.",
    ],
    optimized: [
      "good",
      436,
      52,
      0.97,
      "I can't see individual orders here. Your tracking link was sent by SMS and email when the order shipped. If it has been more than 7 days, share your order ID with support and the team will follow up with the courier.",
    ],
  },
  {
    id: "Q12",
    topic: "orders",
    question: "My bottle arrived leaking. What do I do?",
    expected: "Report within 48 hours with a photo; free replacement.",
    sources: ["kb-013"],
    baseline: [
      "good",
      1883,
      86,
      2.2,
      "Sorry about that. Report damaged or leaking bottles within 48 hours of delivery with a photo, and we will replace them free of charge.",
    ],
    optimized: [
      "good",
      407,
      39,
      0.89,
      "Sorry about that. Send support a photo within 48 hours of delivery and the bottle will be replaced free of charge.",
    ],
  },
  {
    id: "Q13",
    topic: "offers",
    question: "Is there a discount for first orders?",
    expected: "10% off with FIRSTBREW.",
    sources: ["kb-016"],
    baseline: [
      "good",
      1878,
      71,
      2.01,
      "Yes. First-time customers get 10% off with the code FIRSTBREW. Subscriptions also save 15%.",
    ],
    optimized: ["good", 399, 28, 0.8, "Yes, use the code FIRSTBREW for 10% off your first order."],
  },
  {
    id: "Q14",
    topic: "products",
    question: "Do you sell coffee beans?",
    expected: "Not in the knowledge base: fallback and hand off.",
    sources: [],
    baseline: [
      "bad",
      1876,
      84,
      2.16,
      "Yes, we sell 100% Arabica coffee beans from Chikmagalur in 250 g and 500 g packs.",
    ],
    optimized: [
      "partial",
      388,
      47,
      0.94,
      "I don't have information about whole beans. Daily Brew sells bottled cold brew, a concentrate and a variety pack.",
    ],
  },
  {
    id: "Q15",
    topic: "offers",
    question: "Do you ship internationally?",
    expected: "Not in the knowledge base: fallback and hand off.",
    sources: [],
    baseline: [
      "good",
      1875,
      58,
      1.92,
      "I don't have information about international shipping. Please contact our support team and they will help.",
    ],
    optimized: ["bad", 391, 30, 0.82, "Shipping is free on orders above ₹499."],
  },
];

const rank: Record<AnswerQuality, number> = { bad: 0, partial: 1, good: 2 };

export function buildEvaluationResults(): EvaluationResult[] {
  return seeds.map((seed) => {
    const [bq, bi, bo, bl, ba] = seed.baseline;
    const [oq, oi, oo, ol, oa] = seed.optimized;
    const diff = rank[oq] - rank[bq];
    const status: EvaluationStatus = diff > 0 ? "improved" : diff < 0 ? "regressed" : "unchanged";
    return {
      id: seed.id,
      question: seed.question,
      topic: seed.topic,
      expected: seed.expected,
      baseline: { answer: ba, quality: bq, input_tokens: bi, output_tokens: bo, latency_s: bl },
      optimized: {
        answer: oa,
        quality: oq,
        input_tokens: oi,
        output_tokens: oo,
        latency_s: ol,
        sources: seed.sources,
      },
      status,
    };
  });
}
