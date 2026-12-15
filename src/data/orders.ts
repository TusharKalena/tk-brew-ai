import type { Order, OrderCustomer, OrderItem, OrderStatus, OrderTimelineEvent } from "@/types/api";

/** Demo customers and orders. The real ones come from the orders endpoints. */
const customers = {
  ananya: {
    name: "Ananya Sharma",
    phone: "+91 98765 43210",
    email: "ananya.sharma@example.com",
    city: "Mumbai",
  },
  rohan: {
    name: "Rohan Mehta",
    phone: "+91 99203 11847",
    email: "rohan.mehta@example.com",
    city: "Pune",
  },
  priya: {
    name: "Priya Nair",
    phone: "+91 98450 22931",
    email: "priya.nair@example.com",
    city: "Bengaluru",
  },
  kabir: {
    name: "Kabir Singh",
    phone: "+91 98110 76542",
    email: "kabir.singh@example.com",
    city: "New Delhi",
  },
  meera: {
    name: "Meera Iyer",
    phone: "+91 94440 31876",
    email: "meera.iyer@example.com",
    city: "Chennai",
  },
  arjun: {
    name: "Arjun Kapoor",
    phone: "+91 98200 65431",
    email: "arjun.kapoor@example.com",
    city: "Mumbai",
  },
  sneha: {
    name: "Sneha Reddy",
    phone: "+91 99890 44512",
    email: "sneha.reddy@example.com",
    city: "Hyderabad",
  },
  vikram: {
    name: "Vikram Desai",
    phone: "+91 98250 90317",
    email: "vikram.desai@example.com",
    city: "Ahmedabad",
  },
} satisfies Record<string, OrderCustomer>;

const products = {
  classic: { name: "Classic Cold Brew 250 ml", sku: "DB-CL-250", price: 180 },
  vanilla: { name: "Vanilla Cold Brew 250 ml", sku: "DB-VA-250", price: 199 },
  mocha: { name: "Mocha Cold Brew 250 ml", sku: "DB-MO-250", price: 199 },
  decaf: { name: "Decaf Cold Brew 250 ml", sku: "DB-DC-250", price: 210 },
  concentrate: { name: "Cold Brew Concentrate 500 ml", sku: "DB-CC-500", price: 449 },
  variety: { name: "Variety Pack of 6", sku: "DB-VP-006", price: 999 },
} as const;

type ProductKey = keyof typeof products;

interface OrderSeed {
  id: string;
  customer: keyof typeof customers;
  pincode: string;
  orderedDaysAgo: number;
  status: OrderStatus;
  /** Days ago the courier picked it up; omitted while still packed. */
  shippedDaysAgo?: number;
  /** Days ago it was delivered or came back. */
  closedDaysAgo?: number;
  courier: string;
  awb: string;
  items: [ProductKey, number][];
}

const seeds: OrderSeed[] = [
  {
    id: "DB-1042",
    customer: "ananya",
    pincode: "400050",
    orderedDaysAgo: 0,
    status: "packed",
    courier: "Delhivery",
    awb: "DLV7740192834",
    items: [["variety", 1]],
  },
  {
    id: "DB-1041",
    customer: "sneha",
    pincode: "500081",
    orderedDaysAgo: 1,
    status: "packed",
    courier: "Blue Dart",
    awb: "BLD5519203347",
    items: [
      ["classic", 4],
      ["concentrate", 1],
    ],
  },
  {
    id: "DB-1040",
    customer: "rohan",
    pincode: "411001",
    orderedDaysAgo: 2,
    status: "shipped",
    shippedDaysAgo: 1,
    courier: "Delhivery",
    awb: "DLV7740188120",
    items: [["mocha", 6]],
  },
  {
    id: "DB-1039",
    customer: "priya",
    pincode: "560034",
    orderedDaysAgo: 3,
    status: "shipped",
    shippedDaysAgo: 2,
    courier: "DTDC",
    awb: "DTD3301874465",
    items: [
      ["vanilla", 3],
      ["decaf", 3],
    ],
  },
  {
    id: "DB-1038",
    customer: "meera",
    pincode: "600020",
    orderedDaysAgo: 5,
    status: "delivered",
    shippedDaysAgo: 4,
    closedDaysAgo: 1,
    courier: "Blue Dart",
    awb: "BLD5519187702",
    items: [["concentrate", 2]],
  },
  {
    id: "DB-1037",
    customer: "arjun",
    pincode: "400076",
    orderedDaysAgo: 6,
    status: "shipped",
    shippedDaysAgo: 5,
    courier: "Ecom Express",
    awb: "ECM9082217653",
    items: [["classic", 6]],
  },
  {
    id: "DB-1036",
    customer: "vikram",
    pincode: "380015",
    orderedDaysAgo: 8,
    status: "delivered",
    shippedDaysAgo: 7,
    closedDaysAgo: 3,
    courier: "Delhivery",
    awb: "DLV7740163391",
    items: [["variety", 2]],
  },
  {
    id: "DB-1035",
    customer: "kabir",
    pincode: "110017",
    orderedDaysAgo: 11,
    status: "shipped",
    shippedDaysAgo: 10,
    courier: "DTDC",
    awb: "DTD3301829914",
    items: [
      ["classic", 3],
      ["mocha", 3],
    ],
  },
  {
    id: "DB-1034",
    customer: "ananya",
    pincode: "400050",
    orderedDaysAgo: 13,
    status: "delivered",
    shippedDaysAgo: 12,
    closedDaysAgo: 9,
    courier: "Delhivery",
    awb: "DLV7740140058",
    items: [["vanilla", 6]],
  },
  {
    id: "DB-1033",
    customer: "rohan",
    pincode: "411001",
    orderedDaysAgo: 15,
    status: "shipped",
    shippedDaysAgo: 14,
    courier: "Ecom Express",
    awb: "ECM9082190476",
    items: [
      ["concentrate", 1],
      ["decaf", 2],
    ],
  },
  {
    id: "DB-1032",
    customer: "sneha",
    pincode: "500081",
    orderedDaysAgo: 18,
    status: "returned",
    shippedDaysAgo: 17,
    closedDaysAgo: 10,
    courier: "Blue Dart",
    awb: "BLD5519141286",
    items: [["mocha", 4]],
  },
  {
    id: "DB-1031",
    customer: "priya",
    pincode: "560034",
    orderedDaysAgo: 22,
    status: "delivered",
    shippedDaysAgo: 21,
    closedDaysAgo: 18,
    courier: "DTDC",
    awb: "DTD3301790233",
    items: [
      ["variety", 1],
      ["concentrate", 1],
    ],
  },
  {
    id: "DB-1030",
    customer: "meera",
    pincode: "600020",
    orderedDaysAgo: 27,
    status: "delivered",
    shippedDaysAgo: 26,
    closedDaysAgo: 22,
    courier: "Delhivery",
    awb: "DLV7740109877",
    items: [["classic", 6]],
  },
  {
    id: "DB-1029",
    customer: "kabir",
    pincode: "110017",
    orderedDaysAgo: 34,
    status: "returned",
    shippedDaysAgo: 33,
    closedDaysAgo: 25,
    courier: "Ecom Express",
    awb: "ECM9082155102",
    items: [["vanilla", 2]],
  },
  {
    id: "DB-1028",
    customer: "ananya",
    pincode: "400050",
    orderedDaysAgo: 41,
    status: "delivered",
    shippedDaysAgo: 40,
    closedDaysAgo: 37,
    courier: "Blue Dart",
    awb: "BLD5519098430",
    items: [
      ["decaf", 4],
      ["classic", 2],
    ],
  },
];

export function buildOrders(now: Date): Order[] {
  const at = (daysAgo: number, hour: number) => {
    const date = new Date(now.getTime() - daysAgo * 86_400_000);
    // "Today" events must not land in the future.
    if (daysAgo > 0) date.setHours(hour, 15, 0, 0);
    return date.toISOString();
  };

  return seeds.map((seed) => {
    const items: OrderItem[] = seed.items.map(([key, quantity]) => ({
      ...products[key],
      quantity,
    }));
    const total = items.reduce((sum, item) => sum + item.price * item.quantity, 0);
    const shippedAt = seed.shippedDaysAgo === undefined ? null : at(seed.shippedDaysAgo, 11);
    const closedAt = seed.closedDaysAgo === undefined ? null : at(seed.closedDaysAgo, 16);

    const timeline: OrderTimelineEvent[] = [
      { label: "Order placed", at: at(seed.orderedDaysAgo, 9), note: "Payment confirmed" },
      { label: "Packed", at: at(seed.orderedDaysAgo, 15), note: "Ready for courier pickup" },
    ];
    if (shippedAt) {
      timeline.push({ label: "Shipped", at: shippedAt, note: `Picked up by ${seed.courier}` });
    }
    if (closedAt && seed.status === "delivered") {
      timeline.push({ label: "Delivered", at: closedAt, note: "Handed to customer" });
    }
    if (closedAt && seed.status === "returned") {
      timeline.push({ label: "Returned", at: closedAt, note: "Returned to warehouse" });
    }

    return {
      id: seed.id,
      customer: customers[seed.customer],
      order_date: at(seed.orderedDaysAgo, 9),
      items,
      total,
      courier: seed.courier,
      awb: seed.awb,
      pincode: seed.pincode,
      status: seed.status,
      shipped_at: shippedAt,
      delivered_at: seed.status === "delivered" ? closedAt : null,
      timeline,
    };
  });
}
