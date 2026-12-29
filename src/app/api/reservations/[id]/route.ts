import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSessionUser } from "@/lib/auth";
import { z } from "zod";

const patchSchema = z.object({
  status: z.enum(["CONFIRMED", "SEATED", "COMPLETED", "CANCELLED"]),
  code: z.string().optional(),
});

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const user = await getSessionUser();
    const { id } = await context.params;
    const body = await req.json();
    const parsed = patchSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid status" }, { status: 400 });
    }

    const existing = await prisma.reservation.findUnique({ where: { id } });
    if (!existing) {
      return NextResponse.json({ error: "Reservation not found" }, { status: 404 });
    }

    const isAdmin = user?.role === "ADMIN";
    const isOwner =
      (user && (existing.userId === user.id || existing.guestEmail === user.email.toLowerCase())) ||
      (parsed.data.code && parsed.data.code.toUpperCase() === existing.code);

    if (!isAdmin) {
      if (!isOwner || parsed.data.status !== "CANCELLED") {
        return NextResponse.json({ error: "Unauthorized" }, { status: 403 });
      }
    }

    const updated = await prisma.reservation.update({
      where: { id },
      data: { status: parsed.data.status },
    });

    return NextResponse.json({ reservation: updated });
  } catch (err) {
    console.error("PATCH /api/reservations/[id] error:", err);
    return NextResponse.json(
      { error: "Failed to update reservation" },
      { status: 500 }
    );
  }
}
