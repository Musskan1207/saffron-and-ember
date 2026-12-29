import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSessionUser } from "@/lib/auth";
import { z } from "zod";

const updateSchema = z.object({
  name: z.string().min(2).max(120).optional(),
  description: z.string().min(5).max(500).optional(),
  priceCents: z.number().int().min(100).max(50000).optional(),
  isAvailable: z.boolean().optional(),
  isSignature: z.boolean().optional(),
  spiceLevel: z.number().int().min(0).max(3).optional(),
  imageUrl: z.string().min(1).optional(),
});

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const user = await getSessionUser();
    if (!user || user.role !== "ADMIN") {
      return NextResponse.json({ error: "Admin access required" }, { status: 403 });
    }
    const { id } = await context.params;
    const body = await req.json();
    const parsed = updateSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid update" }, { status: 400 });
    }

    const updated = await prisma.menuItem.update({
      where: { id },
      data: parsed.data,
      include: { category: true },
    });
    return NextResponse.json({ item: updated });
  } catch (err) {
    console.error("PATCH /api/menu/[id] error:", err);
    return NextResponse.json({ error: "Failed to update item" }, { status: 500 });
  }
}

export async function DELETE(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const user = await getSessionUser();
    if (!user || user.role !== "ADMIN") {
      return NextResponse.json({ error: "Admin access required" }, { status: 403 });
    }
    const { id } = await context.params;
    await prisma.menuItem.delete({ where: { id } });
    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("DELETE /api/menu/[id] error:", err);
    return NextResponse.json(
      { error: "Cannot delete item linked to existing orders" },
      { status: 409 }
    );
  }
}
