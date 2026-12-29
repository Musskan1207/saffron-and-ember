import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  console.log("Seeding Saffron & Ember database...");

  // 1. Seed Users (Admin + Demo Customer)
  const adminEmail = (process.env.ADMIN_EMAIL || "admin@saffronandember.com")
    .trim()
    .toLowerCase();
  const adminPassword = process.env.ADMIN_PASSWORD || "emberadmin";
  const adminHash = await bcrypt.hash(adminPassword, 10);
  const guestHash = await bcrypt.hash("guest1234", 10);

  const adminUser = await prisma.user.upsert({
    where: { email: adminEmail },
    update: {},
    create: {
      name: "Maya Kulkarni",
      email: adminEmail,
      phone: "(503) 555-0194",
      passwordHash: adminHash,
      role: "ADMIN",
      dietaryPrefs: "No shellfish",
      address: "248 Mercer Street, Portland, OR 97205",
      loyaltyPts: 840,
    },
  });

  const demoUser = await prisma.user.upsert({
    where: { email: "elena@example.com" },
    update: {},
    create: {
      name: "Elena Rostova",
      email: "elena@example.com",
      phone: "(503) 555-0142",
      passwordHash: guestHash,
      role: "CUSTOMER",
      dietaryPrefs: "Vegetarian friendly, medium spice",
      address: "1142 NW Glisan St, Apt 4B, Portland, OR 97209",
      loyaltyPts: 360,
    },
  });

  // 2. Seed Menu Categories
  const categoryDefs = [
    {
      slug: "starters",
      name: "Small Plates & Starters",
      description: "Bright, smoky bites built for sharing around the table.",
      sortOrder: 1,
    },
    {
      slug: "hearth-grill",
      name: "Wood-Fired Hearth",
      description: "Marinated overnight and kissed by Oregon white oak embers.",
      sortOrder: 2,
    },
    {
      slug: "curries",
      name: "Curries & Slow Braises",
      description: "Velvety, aromatic sauces simmered patiently in copper & clay.",
      sortOrder: 3,
    },
    {
      slug: "biryani-rice",
      name: "Biryani & Rice",
      description: "Saffron-infused heirloom basmati sealed under flaky pastry.",
      sortOrder: 4,
    },
    {
      slug: "breads",
      name: "Hearth Breads",
      description: "Hand-stretched sourdough flatbreads blistered on hot clay.",
      sortOrder: 5,
    },
    {
      slug: "desserts",
      name: "Sweets & Desserts",
      description: "Delicate finishes perfumed with cardamom, rose, and honey.",
      sortOrder: 6,
    },
    {
      slug: "drinks",
      name: "Cellar & Zero-Proof",
      description: "Botanical cocktails, saffron infusions, and house lassis.",
      sortOrder: 7,
    },
  ];

  const categories: Record<string, string> = {};
  for (const cat of categoryDefs) {
    const saved = await prisma.menuCategory.upsert({
      where: { slug: cat.slug },
      update: {
        name: cat.name,
        description: cat.description,
        sortOrder: cat.sortOrder,
      },
      create: cat,
    });
    categories[cat.slug] = saved.id;
  }

  // 3. Seed Menu Items
  const items = [
    // Starters
    {
      slug: "burrata-chaat",
      name: "Heirloom Burrata Chaat",
      description:
        "Creamy Pugliese burrata resting over tamarind-date chutney, roasted heirloom beets, spiced chickpea crisp, pomegranate jewels, and mint oil.",
      priceCents: 1650,
      imageUrl: "/images/hero-feast.jpg",
      categorySlug: "starters",
      spiceLevel: 1,
      isVegetarian: true,
      isVegan: false,
      isGlutenFree: true,
      isSignature: true,
      prepTimeMins: 10,
      calories: 410,
      allergens: "Dairy",
    },
    {
      slug: "crispy-spinach-pakora",
      name: "Blistered Spinach & Fennel Fritters",
      description:
        "Lacy crispy spinach leaves tossed in sweet spiced yogurt, charred plum glaze, and toasted sesame crunch.",
      priceCents: 1350,
      imageUrl: "/images/starter-cauliflower.jpg",
      categorySlug: "starters",
      spiceLevel: 1,
      isVegetarian: true,
      isVegan: false,
      isGlutenFree: true,
      isSignature: false,
      prepTimeMins: 12,
      calories: 320,
      allergens: "Dairy, Sesame",
    },
    {
      slug: "smoked-lamb-seekh",
      name: "Ember Lamb Seekh Sliders",
      description:
        "Hand-minced spiced lamb grilled over white oak, served with pickled shallots, green mango slaw, and charred scallion crema.",
      priceCents: 1750,
      imageUrl: "/images/lamb-chops.jpg",
      categorySlug: "starters",
      spiceLevel: 2,
      isVegetarian: false,
      isVegan: false,
      isGlutenFree: false,
      isSignature: false,
      prepTimeMins: 14,
      calories: 480,
      allergens: "Wheat, Dairy",
    },
    {
      slug: "charred-sweet-potato-tikki",
      name: "Crisp Saffron Sweet Potato Cakes",
      description:
        "Golden pan-seared sweet potato & pea medallions drizzled with smoked tomato relish and toasted pine nuts.",
      priceCents: 1250,
      imageUrl: "/images/starter-tikki.jpg",
      categorySlug: "starters",
      spiceLevel: 1,
      isVegetarian: true,
      isVegan: true,
      isGlutenFree: true,
      isSignature: false,
      prepTimeMins: 12,
      calories: 290,
      allergens: "Tree Nuts (Pine Nuts)",
    },

    // Hearth Grill
    {
      slug: "saffron-lamb-chops",
      name: "Kashmiri Saffron Lamb Chops",
      description:
        "Double-cut pasture-raised lamb marinated 24 hours in Kashmiri chili, ginger, hung yogurt, and saffron honey, seared over live embers.",
      priceCents: 3800,
      imageUrl: "/images/lamb-chops.jpg",
      categorySlug: "hearth-grill",
      spiceLevel: 2,
      isVegetarian: false,
      isVegan: false,
      isGlutenFree: true,
      isSignature: true,
      prepTimeMins: 22,
      calories: 640,
      allergens: "Dairy",
    },
    {
      slug: "ember-tiger-prawns",
      name: "Chili-Garlic Ember Tiger Prawns",
      description:
        "Wild-caught jumbo prawns basted in smoked ghee, Tellicherry pepper, curry leaf butter, and blistered Meyer lemon.",
      priceCents: 3100,
      imageUrl: "/images/ember-prawns.jpg",
      categorySlug: "hearth-grill",
      spiceLevel: 2,
      isVegetarian: false,
      isVegan: false,
      isGlutenFree: true,
      isSignature: true,
      prepTimeMins: 18,
      calories: 420,
      allergens: "Shellfish, Dairy",
    },
    {
      slug: "charred-heirloom-cauliflower",
      name: "Wood-Fired Cauliflower Steak",
      description:
        "Whole-roasted heirloom cauliflower over whipped golden saffron labneh, toasted pistachios, crispy sage, and Aleppo chili oil.",
      priceCents: 2300,
      imageUrl: "/images/starter-cauliflower.jpg",
      categorySlug: "hearth-grill",
      spiceLevel: 1,
      isVegetarian: true,
      isVegan: false,
      isGlutenFree: true,
      isSignature: true,
      prepTimeMins: 20,
      calories: 380,
      allergens: "Dairy, Tree Nuts",
    },
    {
      slug: "coal-smoked-chicken-tikka",
      name: "Coal-Smoked Chicken Malai",
      description:
        "Free-range chicken thighs steeped in roasted garlic, green cardamom cream, and fenugreek, finished under roaring hearth flames.",
      priceCents: 2600,
      imageUrl: "/images/chicken-tikka.jpg",
      categorySlug: "hearth-grill",
      spiceLevel: 1,
      isVegetarian: false,
      isVegan: false,
      isGlutenFree: true,
      isSignature: false,
      prepTimeMins: 20,
      calories: 520,
      allergens: "Dairy, Tree Nuts (Cashew)",
    },

    // Curries & Slow Braises
    {
      slug: "saffron-butter-chicken",
      name: "Velvet Saffron Butter Chicken",
      description:
        "Our signature heirloom tomato & smoked butter gravy simmered slowly with hearth-charred chicken, kasuri methi, and cream.",
      priceCents: 2550,
      imageUrl: "/images/butter-chicken.jpg",
      categorySlug: "curries",
      spiceLevel: 1,
      isVegetarian: false,
      isVegan: false,
      isGlutenFree: true,
      isSignature: true,
      prepTimeMins: 18,
      calories: 610,
      allergens: "Dairy, Tree Nuts (Cashew)",
    },
    {
      slug: "24-hour-dal-ember",
      name: "24-Hour Hearth Black Dal",
      description:
        "Whole black urad lentils slow-cooked overnight atop cooling hearth embers with cultured butter, charred tomato, and fresh ginger.",
      priceCents: 2050,
      imageUrl: "/images/black-dal.jpg",
      categorySlug: "curries",
      spiceLevel: 1,
      isVegetarian: true,
      isVegan: false,
      isGlutenFree: true,
      isSignature: true,
      prepTimeMins: 15,
      calories: 470,
      allergens: "Dairy",
    },
    {
      slug: "malabar-coconut-fish",
      name: "Malabar Halibut Moilee",
      description:
        "Pacific halibut poached gently in golden coconut milk, green chili, mustard seed, kokum plum, and fragrant curry leaves.",
      priceCents: 3200,
      imageUrl: "/images/fish-curry.jpg",
      categorySlug: "curries",
      spiceLevel: 2,
      isVegetarian: false,
      isVegan: false,
      isGlutenFree: true,
      isSignature: false,
      prepTimeMins: 20,
      calories: 440,
      allergens: "Fish",
    },
    {
      slug: "smoked-eggplant-bharta",
      name: "Fire-Roasted Aubergine Bharta",
      description:
        "Whole eggplants blistered directly over glowing coals, mashed with sweet charred tomatoes, shallots, garlic confit, and mustard oil.",
      priceCents: 2100,
      imageUrl: "/images/eggplant-curry.jpg",
      categorySlug: "curries",
      spiceLevel: 2,
      isVegetarian: true,
      isVegan: true,
      isGlutenFree: true,
      isSignature: false,
      prepTimeMins: 16,
      calories: 310,
      allergens: "None",
    },
    {
      slug: "kashmiri-lamb-rogan-josh",
      name: "Slow-Braised Lamb Rogan Josh",
      description:
        "Fork-tender lamb shoulder braised in Kashmiri red chili, fennel seed, dried ginger, and saffron-rose aromatic broth.",
      priceCents: 2950,
      imageUrl: "/images/lamb-curry.jpg",
      categorySlug: "curries",
      spiceLevel: 3,
      isVegetarian: false,
      isVegan: false,
      isGlutenFree: true,
      isSignature: false,
      prepTimeMins: 20,
      calories: 590,
      allergens: "Dairy",
    },

    // Biryani & Rice
    {
      slug: "royal-saffron-lamb-biryani",
      name: "Clay-Pot Saffron Lamb Biryani",
      description:
        "Aged Dehradun basmati layered with spiced lamb, crispy shallots, saffron milk, and mint, sealed under hearth bread and served with cucumber raita.",
      priceCents: 2900,
      imageUrl: "/images/biryani.jpg",
      categorySlug: "biryani-rice",
      spiceLevel: 2,
      isVegetarian: false,
      isVegan: false,
      isGlutenFree: false,
      isSignature: true,
      prepTimeMins: 25,
      calories: 720,
      allergens: "Dairy, Wheat (pastry lid)",
    },
    {
      slug: "wild-mushroom-jackfruit-biryani",
      name: "Truffle Mushroom & Jackfruit Biryani",
      description:
        "Fragrant saffron rice steamed with roasted chanterelles, pulled spiced jackfruit, toasted cashews, and caramelized leeks.",
      priceCents: 2400,
      imageUrl: "/images/biryani.jpg",
      categorySlug: "biryani-rice",
      spiceLevel: 1,
      isVegetarian: true,
      isVegan: true,
      isGlutenFree: true,
      isSignature: false,
      prepTimeMins: 22,
      calories: 540,
      allergens: "Tree Nuts (Cashew)",
    },

    // Breads
    {
      slug: "truffle-garlic-naan",
      name: "Blistered Truffle Garlic Naan",
      description:
        "48-hour fermented sourdough naan slapped onto the clay wall, brushed with black garlic ghee, black truffle oil, and flaky sea salt.",
      priceCents: 750,
      imageUrl: "/images/garlic-naan.jpg",
      categorySlug: "breads",
      spiceLevel: 0,
      isVegetarian: true,
      isVegan: false,
      isGlutenFree: false,
      isSignature: false,
      prepTimeMins: 8,
      calories: 280,
      allergens: "Wheat, Dairy",
    },
    {
      slug: "smoked-chilli-cheese-kulcha",
      name: "Aged Cheddar & Serrano Kulcha",
      description:
        "Pillowy hearth bread stuffed with sharp Tillamook cheddar, roasted serrano chili, and fresh cilantro.",
      priceCents: 850,
      imageUrl: "/images/garlic-naan.jpg",
      categorySlug: "breads",
      spiceLevel: 2,
      isVegetarian: true,
      isVegan: false,
      isGlutenFree: false,
      isSignature: false,
      prepTimeMins: 10,
      calories: 360,
      allergens: "Wheat, Dairy",
    },
    {
      slug: "heirloom-roti",
      name: "Stone-Ground Whole Wheat Roti",
      description:
        "Thin, smoky unleavened flatbread brushed lightly with olive oil—simple, crisp, and ideal for scooping dal.",
      priceCents: 550,
      imageUrl: "/images/roti.jpg",
      categorySlug: "breads",
      spiceLevel: 0,
      isVegetarian: true,
      isVegan: true,
      isGlutenFree: false,
      isSignature: false,
      prepTimeMins: 7,
      calories: 170,
      allergens: "Wheat",
    },

    // Desserts
    {
      slug: "saffron-cardamom-panna-cotta",
      name: "Saffron Cardamom Panna Cotta",
      description:
        "Silky green cardamom cream set lightly with Kashmiri saffron, crowned with crushed Iranian pistachios, rose petals, and warm clover honey.",
      priceCents: 1300,
      imageUrl: "/images/dessert-pannacotta.jpg",
      categorySlug: "desserts",
      spiceLevel: 0,
      isVegetarian: true,
      isVegan: false,
      isGlutenFree: true,
      isSignature: true,
      prepTimeMins: 5,
      calories: 340,
      allergens: "Dairy, Tree Nuts (Pistachio)",
    },
    {
      slug: "warm-gulab-jamun-tarte",
      name: "Warm Gulab Jamun Mille-Feuille",
      description:
        "Caramelized milk dumplings soaked in spiced orange-blossom syrup over warm puff pastry and mascarpone chantilly.",
      priceCents: 1400,
      imageUrl: "/images/dessert-tart.jpg",
      categorySlug: "desserts",
      spiceLevel: 0,
      isVegetarian: true,
      isVegan: false,
      isGlutenFree: false,
      isSignature: false,
      prepTimeMins: 8,
      calories: 460,
      allergens: "Dairy, Wheat",
    },

    // Drinks
    {
      slug: "smoked-saffron-old-fashioned",
      name: "Smoked Saffron Old Fashioned",
      description:
        "Small-batch bourbon infused with roasted saffron, demerara syrup, cardamom bitters, and applewood ember smoke.",
      priceCents: 1600,
      imageUrl: "/images/cocktail.jpg",
      categorySlug: "drinks",
      spiceLevel: 0,
      isVegetarian: true,
      isVegan: true,
      isGlutenFree: true,
      isSignature: true,
      prepTimeMins: 5,
      calories: 185,
      allergens: "None",
    },
    {
      slug: "mango-cardamom-lassi",
      name: "Alphonso Mango & Cardamom Lassi",
      description:
        "Chilled house-cultured yogurt blended with ripe Alphonso mango purée, crushed green cardamom, and a whisper of saffron.",
      priceCents: 850,
      imageUrl: "/images/mango-lassi.jpg",
      categorySlug: "drinks",
      spiceLevel: 0,
      isVegetarian: true,
      isVegan: false,
      isGlutenFree: true,
      isSignature: false,
      prepTimeMins: 4,
      calories: 230,
      allergens: "Dairy",
    },
    {
      slug: "hibiscus-ginger-spritz",
      name: "Charred Citrus & Hibiscus Spritz",
      description:
        "Zero-proof botanical refresher with steeped hibiscus flower, fresh pressed ginger, grilled blood orange, and sparkling mineral water.",
      priceCents: 950,
      imageUrl: "/images/cocktail.jpg",
      categorySlug: "drinks",
      spiceLevel: 0,
      isVegetarian: true,
      isVegan: true,
      isGlutenFree: true,
      isSignature: false,
      prepTimeMins: 4,
      calories: 95,
      allergens: "None",
    },
  ];

  const menuItemIds: Record<string, { id: string; name: string; priceCents: number }> = {};

  for (const item of items) {
    const { categorySlug, ...rest } = item;
    const saved = await prisma.menuItem.upsert({
      where: { slug: rest.slug },
      update: {
        ...rest,
        categoryId: categories[categorySlug],
      },
      create: {
        ...rest,
        categoryId: categories[categorySlug],
      },
    });
    menuItemIds[saved.slug] = {
      id: saved.id,
      name: saved.name,
      priceCents: saved.priceCents,
    };
  }

  // 4. Seed Guest Reviews
  const existingReviews = await prisma.review.count();
  if (existingReviews === 0) {
    await prisma.review.createMany({
      data: [
        {
          author: "Clara Whitfield",
          role: "Portland Food Journal",
          rating: 5,
          quote:
            "The Kashmiri lamb chops practically melt beneath that saffron-honey glaze. Warm plaster, candlelight, and a hearth you feel the moment you walk in.",
          dish: "Kashmiri Saffron Lamb Chops",
        },
        {
          author: "Marcus Chen",
          role: "Regular Guest",
          rating: 5,
          quote:
            "Even ordered online for Friday night dinner, the blistered truffle naan and clay-pot biryani arrived piping hot and impossibly aromatic.",
          dish: "Clay-Pot Saffron Lamb Biryani",
        },
        {
          author: "Nadia Al-Mansoor",
          role: "Local Guide",
          rating: 5,
          quote:
            "Rare to find a dining room this refined that still feels cozy and unhurried. The charred cauliflower steak over saffron labneh is unforgettable.",
          dish: "Wood-Fired Cauliflower Steak",
        },
      ],
    });
  }

  // 5. Seed Sample Reservations & Orders (idempotent)
  const today = new Date();
  const fmt = (offsetDays: number) => {
    const d = new Date(today);
    d.setDate(d.getDate() + offsetDays);
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(
      d.getDate()
    ).padStart(2, "0")}`;
  };

  await prisma.reservation.upsert({
    where: { code: "SE-4821KP" },
    update: {},
    create: {
      code: "SE-4821KP",
      userId: demoUser.id,
      guestName: "Elena Rostova",
      guestEmail: "elena@example.com",
      guestPhone: "(503) 555-0142",
      date: fmt(1),
      timeSlot: "19:30",
      partySize: 4,
      seatingArea: "Chef's Hearth",
      occasion: "Anniversary",
      specialNotes: "One vegetarian guest; would love window light if available.",
      status: "CONFIRMED",
    },
  });

  await prisma.reservation.upsert({
    where: { code: "SE-3910TR" },
    update: {},
    create: {
      code: "SE-3910TR",
      guestName: "Julian & Priya Brooks",
      guestEmail: "julian.brooks@example.com",
      guestPhone: "(503) 555-0188",
      date: fmt(0),
      timeSlot: "18:30",
      partySize: 2,
      seatingArea: "Main Dining",
      occasion: "Date Night",
      specialNotes: "Mild spice preference.",
      status: "CONFIRMED",
    },
  });

  await prisma.reservation.upsert({
    where: { code: "SE-5120MN" },
    update: {},
    create: {
      code: "SE-5120MN",
      guestName: "David Lindqvist",
      guestEmail: "david.l@example.com",
      guestPhone: "(503) 555-0167",
      date: fmt(0),
      timeSlot: "20:00",
      partySize: 6,
      seatingArea: "Private Alcove",
      occasion: "Birthday",
      specialNotes: "Bringing a small cake; extra plates please.",
      status: "CONFIRMED",
    },
  });

  const existingOrder = await prisma.order.findUnique({
    where: { code: "ORD-7742SE" },
  });
  if (!existingOrder) {
    const itemA = menuItemIds["saffron-butter-chicken"];
    const itemB = menuItemIds["truffle-garlic-naan"];
    const itemC = menuItemIds["saffron-cardamom-panna-cotta"];
    const subtotal = itemA.priceCents + itemB.priceCents * 2 + itemC.priceCents;
    const tax = Math.round(subtotal * 0.085);
    const tip = 600;
    await prisma.order.create({
      data: {
        code: "ORD-7742SE",
        userId: demoUser.id,
        customerName: "Elena Rostova",
        customerEmail: "elena@example.com",
        customerPhone: "(503) 555-0142",
        fulfillmentType: "PICKUP",
        scheduledTime: "ASAP",
        specialNotes: "Extra mint chutney on the side, thank you!",
        subtotalCents: subtotal,
        discountCents: 0,
        taxCents: tax,
        deliveryFeeCents: 0,
        tipCents: tip,
        totalCents: subtotal + tax + tip,
        status: "PREPARING",
        items: {
          create: [
            {
              menuItemId: itemA.id,
              name: itemA.name,
              priceCents: itemA.priceCents,
              quantity: 1,
            },
            {
              menuItemId: itemB.id,
              name: itemB.name,
              priceCents: itemB.priceCents,
              quantity: 2,
            },
            {
              menuItemId: itemC.id,
              name: itemC.name,
              priceCents: itemC.priceCents,
              quantity: 1,
            },
          ],
        },
      },
    });
  }

  console.log(
    `Seeded successfully! Admin user ensured: ${adminUser.email} | Sample guest: ${demoUser.email}`
  );
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
