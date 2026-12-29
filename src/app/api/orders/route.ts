import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { generateConfirmationCode, getSessionUser } from "@/lib/auth";
import { RESTAURANT_INFO } from "@/lib/constants";
import { z } from "zod";

const orderItemSchema = z.object({
  menuItemId: z.string().min(1),
  quantity: z.number().int().min(1).max(20),
  notes: z.string().max(200).optional().nullable(),
});

const createOrderSchema = z.object({
  customerName: z.string().min(2, "Please enter your name").max(100),
  customerEmail: z.string().email("Please enter a valid email"),
  customerPhone: z.string().min(7, "Please enter a valid phone number").max(30),
  fulfillmentType: z.enum(["PICKUP", "DELIVERY"]),
  scheduledTime: z.string().max(40).default("ASAP"),
  deliveryAddress: z.string().max(240).optional().nullable(),
  specialNotes: z.string().max(400).optional().nullable(),
  promoCode: z.string().max(30).optional().nullable(),
  tipPercent: z.number().min(0).max(50).default(15),
  items: z.array(orderItemSchema).min(1, "Your order is empty"),
});

export async function GET(req: NextRequest) {
  try {
    const user = await getSessionUser();
    const { searchParams } = new URL(req.url);
    const scope = searchParams.get("scope");
    const email = searchParams.get("email")?.trim().toLowerCase();
    const code = searchParams.get("code")?.trim().toUpperCase();

    if (scope === "all") {
      if (!user || user.role !== "ADMIN") {
        return NextResponse.json({ error: "Admin access required" }, { status: 403 });
      }
      const orders = await prisma.order.findMany({
        include: { items: true },
        orderBy: { createdAt: "desc" },
      });
      return NextResponse.json({ orders });
    }

    if (code) {
      const order = await prisma.order.findUnique({
        where: { code },
        include: { items: true },
      });
      return NextResponse.json({ orders: order ? [order] : [] });
    }

    if (email) {
      if (!user || (user.role !== "ADMIN" && user.email.toLowerCase() !== email)) {
        return NextResponse.json(
          { error: "Sign in to look up orders by email, or search by confirmation code." },
          { status: 403 }
        );
      }
      const orders = await prisma.order.findMany({
        where: { customerEmail: email },
        include: { items: true },
        orderBy: { createdAt: "desc" },
      });
      return NextResponse.json({ orders });
    }

    if (user) {
      const orders = await prisma.order.findMany({
        where: {
          OR: [{ userId: user.id }, { customerEmail: user.email.toLowerCase() }],
        },
        include: { items: true },
        orderBy: { createdAt: "desc" },
      });
      return NextResponse.json({ orders });
    }

    return NextResponse.json({ orders: [] });
  } catch (err) {
    console.error("GET /api/orders error:", err);
    return NextResponse.json({ error: "Failed to load orders" }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const user = await getSessionUser();
    const body = await req.json();
    const parsed = createOrderSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid order details" },
        { status: 400 }
      );
    }

    const data = parsed.data;
    if (data.fulfillmentType === "DELIVERY" && !data.deliveryAddress?.trim()) {
      return NextResponse.json(
        { error: "Please provide a delivery address" },
        { status: 400 }
      );
    }

    const uniqueIds = [...new Set(data.items.map((i) => i.menuItemId))];
    const dbItems = await prisma.menuItem.findMany({
      where: { id: { in: uniqueIds }, isAvailable: true },
    });
    const itemMap = new Map(dbItems.map((i) => [i.id, i]));

    let subtotalCents = 0;
    const orderItemsData: {
      menuItemId: string;
      name: string;
      priceCents: number;
      quantity: number;
      notes: string | null;
    }[] = [];

    for (const line of data.items) {
      const dbItem = itemMap.get(line.menuItemId);
      if (!dbItem) {
        return NextResponse.json(
          { error: "One of the items in your cart is currently unavailable." },
          { status: 400 }
        );
      }
      subtotalCents += dbItem.priceCents * line.quantity;
      orderItemsData.push({
        menuItemId: dbItem.id,
        name: dbItem.name,
        priceCents: dbItem.priceCents,
        quantity: line.quantity,
        notes: line.notes?.trim() || null,
      });
    }

    // Promo code check
    let appliedPromo: string | null = null;
    let discountCents = 0;
    if (data.promoCode) {
      const normalized = data.promoCode.trim().toUpperCase();
      const promo = RESTAURANT_INFO.promoCodes[normalized];
      if (promo && (!promo.minCents || subtotalCents >= promo.minCents)) {
        appliedPromo = normalized;
        discountCents = Math.round((subtotalCents * promo.percent) / 100);
      }
    }

    const discountedSubtotal = Math.max(0, subtotalCents - discountCents);
    const deliveryFeeCents =
      data.fulfillmentType === "DELIVERY" &&
      subtotalCents < RESTAURANT_INFO.freeDeliveryThresholdCents
        ? RESTAURANT_INFO.deliveryFeeCents
        : 0;
    const taxCents = Math.round(discountedSubtotal * RESTAURANT_INFO.taxRate);
    const tipCents = Math.round((discountedSubtotal * data.tipPercent) / 100);
    const totalCents = discountedSubtotal + deliveryFeeCents + taxCents + tipCents;

    const code = generateConfirmationCode("ORD");
    const order = await prisma.order.create({
      data: {
        code,
        userId: user?.id ?? null,
        customerName: data.customerName.trim(),
        customerEmail: data.customerEmail.trim().toLowerCase(),
        customerPhone: data.customerPhone.trim(),
        fulfillmentType: data.fulfillmentType,
        scheduledTime: data.scheduledTime || "ASAP",
        deliveryAddress:
          data.fulfillmentType === "DELIVERY"
            ? data.deliveryAddress?.trim() || null
            : null,
        specialNotes: data.specialNotes?.trim() || null,
        promoCode: appliedPromo,
        subtotalCents,
        discountCents,
        taxCents,
        deliveryFeeCents,
        tipCents,
        totalCents,
        status: "CONFIRMED",
        items: { create: orderItemsData },
      },
      include: { items: true },
    });

    // Award loyalty points if signed in (10 pts per $1)
    if (user) {
      const earnedPts = Math.floor(totalCents / 10);
      await prisma.user.update({
        where: { id: user.id },
        data: { loyaltyPts: { increment: earnedPts } },
      });
    }

    return NextResponse.json({ order }, { status: 201 });
  } catch (err) {
    console.error("POST /api/orders error:", err);
    return NextResponse.json(
      { error: "Failed to place order" },
      { status: 500 }
    );
  }
}
