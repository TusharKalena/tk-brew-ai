import type { KnowledgeEntry, KnowledgeTopic } from "@/types/api";

/** Demo knowledge entries. The real list comes from GET /api/knowledge-base. */
const seed: [id: string, topic: KnowledgeTopic, updatedDaysAgo: number, content: string][] = [
  [
    "kb-001",
    "storage",
    3,
    "Unopened Daily Brew cold brew keeps for up to 90 days in the refrigerator. Check the best-before date printed on the bottle cap.",
  ],
  [
    "kb-002",
    "storage",
    3,
    "Once opened, keep cold brew refrigerated and finish it within 7 to 10 days for the best flavour. Always close the cap tightly after pouring.",
  ],
  [
    "kb-003",
    "storage",
    12,
    "Do not freeze cold brew in its glass bottle, because the bottle can crack. To freeze it, pour it into an ice tray and use the cubes in iced coffee.",
  ],
  [
    "kb-004",
    "brewing",
    5,
    "To make cold brew at home, mix 1 part coarsely ground coffee with 8 parts cold filtered water, steep for 12 to 18 hours in the fridge, then strain through a fine filter.",
  ],
  [
    "kb-005",
    "brewing",
    5,
    "Cold Brew Concentrate is double strength. Mix 1 part concentrate with 1 part water or milk, and adjust to taste. Serve over ice.",
  ],
  [
    "kb-006",
    "brewing",
    20,
    "Use a coarse grind, similar to sea salt, for cold brew. A fine grind over-extracts and makes the coffee bitter and cloudy.",
  ],
  [
    "kb-007",
    "caffeine",
    8,
    "A 250 ml bottle of Daily Brew Classic Cold Brew contains about 150 mg of caffeine. Flavoured variants contain about 130 mg per bottle.",
  ],
  [
    "kb-008",
    "caffeine",
    8,
    "Daily Brew Decaf Cold Brew contains less than 10 mg of caffeine per 250 ml bottle.",
  ],
  [
    "kb-009",
    "health_safety",
    2,
    "Daily Brew cannot give medical advice. General guidance from health authorities suggests limiting caffeine during pregnancy, often to about 200 mg a day. Customers who are pregnant, breastfeeding or managing a health condition should ask their doctor before drinking coffee.",
  ],
  [
    "kb-010",
    "health_safety",
    2,
    "Daily Brew cold brew contains no added preservatives. Flavoured variants contain milk solids and may not suit people with a dairy allergy. Allergen details are printed on every label.",
  ],
  [
    "kb-011",
    "orders",
    1,
    "Orders are packed within 24 hours and usually delivered in 3 to 5 working days. A tracking link with the AWB number is sent by SMS and email once the order ships.",
  ],
  [
    "kb-012",
    "orders",
    1,
    "If an order has not arrived 7 days after shipping, contact support with the order ID. The team will follow up with the courier and arrange a replacement or refund if needed.",
  ],
  [
    "kb-013",
    "orders",
    15,
    "Damaged or leaking bottles can be reported within 48 hours of delivery with a photo. Daily Brew replaces damaged items free of charge.",
  ],
  [
    "kb-014",
    "products",
    9,
    "Daily Brew sells Classic, Vanilla, Mocha and Decaf cold brew in 250 ml bottles, a 500 ml Cold Brew Concentrate, and a Variety Pack of six bottles.",
  ],
  [
    "kb-015",
    "products",
    9,
    "All Daily Brew coffee is made from 100% Arabica beans grown in Chikmagalur and brewed in small batches for 18 hours.",
  ],
  [
    "kb-016",
    "offers",
    4,
    "First-time customers get 10% off with the code FIRSTBREW. Subscriptions save 15% on every delivery and can be paused or cancelled at any time.",
  ],
  [
    "kb-017",
    "offers",
    4,
    "Shipping is free on orders above ₹499. Orders below that have a flat ₹49 delivery fee.",
  ],
];

export function buildKnowledgeBase(now: Date): KnowledgeEntry[] {
  return seed.map(([id, topic, daysAgo, content]) => ({
    id,
    topic,
    content,
    updated_at: new Date(now.getTime() - daysAgo * 86_400_000).toISOString(),
  }));
}
