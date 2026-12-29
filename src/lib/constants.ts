export const RESTAURANT_INFO = {
  name: "Saffron & Ember",
  tagline: "Wood-Fired Spice & Heritage Hearth",
  address: "248 Mercer Street, Portland, OR 97205",
  phone: "(503) 555-0194",
  email: "hello@saffronandember.com",
  hours: [
    { days: "Tue – Thu", time: "5:00 PM – 10:00 PM" },
    { days: "Fri – Sat", time: "11:30 AM – 11:00 PM" },
    { days: "Sunday", time: "11:30 AM – 9:30 PM" },
    { days: "Monday", time: "Closed (Resting the Hearth)" },
  ],
  deliveryFeeCents: 499,
  freeDeliveryThresholdCents: 6500,
  taxRate: 0.085,
  promoCodes: {
    EMBER10: { percent: 10, label: "10% off your order" },
    SAFFRON15: { percent: 15, label: "15% off orders over $50", minCents: 5000 },
    FIRSTBITE: { percent: 12, label: "12% welcome discount" },
  } as Record<string, { percent: number; label: string; minCents?: number }>,
};

export const TIME_SLOTS = [
  "17:00",
  "17:30",
  "18:00",
  "18:30",
  "19:00",
  "19:30",
  "20:00",
  "20:30",
  "21:00",
  "21:30",
];

export const SEATING_AREAS = [
  {
    id: "Main Dining",
    label: "Main Dining Room",
    desc: "Warm plaster walls, candlelight & linen tables",
  },
  {
    id: "Chef's Hearth",
    label: "Chef's Hearth Counter",
    desc: "Front-row seating by the glowing oak-fire oven",
  },
  {
    id: "Courtyard",
    label: "Garden Courtyard",
    desc: "Heated lantern-lit patio surrounded by olive trees",
  },
  {
    id: "Private Alcove",
    label: "Private Alcove",
    desc: "Intimate tucked booth ideal for celebrations",
  },
];

export const OCCASIONS = [
  "Casual Dinner",
  "Birthday",
  "Anniversary",
  "Date Night",
  "Business Dinner",
  "Celebration",
];

export const MAX_COVERS_PER_SLOT = 24;

export const ORDER_STATUS_STEPS = [
  { key: "CONFIRMED", label: "Confirmed", desc: "Order received by kitchen" },
  { key: "PREPARING", label: "Over the Embers", desc: "Freshly cooking to order" },
  { key: "READY", label: "Ready", desc: "Packed warm & waiting" },
  { key: "COMPLETED", label: "Completed", desc: "Enjoy your feast!" },
] as const;

export const FAQ_ITEMS = [
  {
    category: "Reservations",
    q: "How far in advance can I book a table?",
    a: "Reservations open 45 days in advance. For weekend evenings and Chef's Hearth seats, we recommend booking at least a week ahead. Walk-ins are always welcome at our bar lounge.",
  },
  {
    category: "Reservations",
    q: "What is your cancellation or modification policy?",
    a: "Plans change! You can cancel directly in My Bookings up to 2 hours before your seating time with no fee. For parties of 6 or more, please reach out at least 24 hours ahead.",
  },
  {
    category: "Reservations",
    q: "Do you accommodate large groups or private dining?",
    a: "Online booking supports parties up to 10 guests. For celebrations of 11–28 guests, our Private Alcove can be reserved for curated family-style tasting menus—email us at hello@saffronandember.com.",
  },
  {
    category: "Online Ordering",
    q: "How long does pickup or delivery take?",
    a: "Most pickup orders are ready in 25–35 minutes because every flatbread and skewer hits the wood hearth after you order. Delivery typically arrives within 40–55 minutes.",
  },
  {
    category: "Online Ordering",
    q: "Is there a promo code for first-time guests?",
    a: "Yes! Use code EMBER10 at checkout for 10% off any order, or SAFFRON15 for 15% off orders over $50.",
  },
  {
    category: "Online Ordering",
    q: "Can I schedule an order for later tonight?",
    a: "Absolutely. On the Order page, select a scheduled pickup or delivery window during checkout and our kitchen will time the hearth firing to perfection.",
  },
  {
    category: "Dietary & Allergens",
    q: "Do you offer vegan and gluten-free options?",
    a: "Over half of our menu is naturally gluten-free, and our plant-based wood-fired dishes—like Charred Heirloom Cauliflower and Black Lentil Dal—are crafted with the same depth of spice and smoke. Use the dietary filters on the Menu page.",
  },
  {
    category: "Dietary & Allergens",
    q: "How do you handle severe food allergies?",
    a: "Every dish displays allergen info in its detail sheet. Always add a note to your reservation or order item so our chefs can prepare on a clean surface. Please note that nuts, dairy, and wheat are handled in our kitchen.",
  },
  {
    category: "About & Experience",
    q: "What makes your hearth cooking different?",
    a: "We cook exclusively over seasoned Oregon white oak and almond wood, letting live embers caramelize marinades steeped in Kashmiri saffron, toasted cardamom, and cold-pressed mustard oil.",
  },
  {
    category: "About & Experience",
    q: "Do you sell gift cards or offer loyalty rewards?",
    a: "Signed-in guests earn 10 Ember Points per dollar spent online, redeemable toward future feasts. Digital gift cards are available at the host stand and by phone.",
  },
];
