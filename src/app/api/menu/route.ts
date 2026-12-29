import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSessionUser } from "@/lib/auth";
import { z } from "zod";

const createMenuItemSchema = z.object({
  name: z.string().min(2).max(120),
  description: z.string().min(5).max(500),
  priceCents: z.number().int().min(100).max(50000),
  imageUrl: z.string().min(1),
  categoryId: z.string().min(1),
  spiceLevel: z.number().int().min(0).max(3).default(0),
  isVegetarian: z.boolean().default(false),
  isVegan: z.boolean().default(false),
  isGlutenFree: z.boolean().default(false),
  isSignature: z.boolean().default(false),
  isAvailable: z.boolean().default(true),
  prepTimeMins: z.number().int().min(1).max(120).default(15),
  allergens: z.string().optional().nullable(),
});

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const categorySlug = searchParams.get("category");
    const q = searchParams.get("q")?.trim().toLowerCase();
    const diet = searchParams.get("diet");
    const signature = searchParams.get("signature") === "true";
    const includeUnavailableParam =
      searchParams.get("includeUnavailable") === "true";
    const sessionUser = includeUnavailableParam ? await getSessionUser() : null;
    const includeUnavailable =
      includeUnavailableParam && sessionUser?.role === "ADMIN";

    const categories = await prisma.menuCategory.findMany({
      orderBy: { sortOrder: "asc" },
    });

    const items = await prisma.menuItem.findMany({
      where: {
        ...(includeUnavailable ? {} : { isAvailable: true }),
        ...(categorySlug && categorySlug !== "all"
          ? { category: { slug: categorySlug } }
          : {}),
        ...(signature ? { isSignature: true } : {}),
        ...(diet === "vegetarian" ? { isVegetarian: true } : {}),
        ...(diet === "vegan" ? { isVegan: true } : {}),
        ...(diet === "gf" ? { isGlutenFree: true } : {}),
        ...(diet === "spicy" ? { spiceLevel: { gte: 2 } } : {}),
      },
      include: {
        category: {
          select: { id: true, slug: true, name: true, sortOrder: true },
        },
      },
      orderBy: [{ isSignature: "desc" }, { name: "asc" }],
    });

    const filtered = q
      ? items.filter(
          (item) =>
            item.name.toLowerCase().includes(q) ||
            item.description.toLowerCase().includes(q) ||
            item.category.name.toLowerCase().includes(q)
        )
      : items;

    return NextResponse.json({ categories, items: filtered });
  } catch (err) {
    console.error("GET /api/menu error:", err);
    return NextResponse.json({ error: "Failed to load menu" }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const user = await getSessionUser();
    if (!user || user.role !== "ADMIN") {
      return NextResponse.json({ error: "Admin access required" }, { status: 403 });
    }
    const body = await req.json();
    const parsed = createMenuItemSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid menu item", details: parsed.error.flatten() },
        { status: 400 }
      );
    }

    const baseSlug = parsed.data.name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "");
    const slug = `${baseSlug}-${Date.now().toString(36).slice(-4)}`;

    const created = await prisma.menuItem.create({
      data: {
        ...parsed.data,
        slug,
      },
      include: { category: true },
    });

    return NextResponse.json({ item: created }, { status: 201 });
  } catch (err) {
    console.error("POST /api/menu error:", err);
    return NextResponse.json({ error: "Failed to create item" }, { status: 500 });
  }
}
