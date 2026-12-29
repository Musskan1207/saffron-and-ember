import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSessionUser } from "@/lib/auth";
import { z } from "zod";

const updateProfileSchema = z.object({
  name: z.string().min(2).max(100).optional(),
  phone: z.string().max(30).optional().nullable(),
  dietaryPrefs: z.string().max(240).optional().nullable(),
  address: z.string().max(240).optional().nullable(),
});

export async function GET() {
  const user = await getSessionUser();
  return NextResponse.json({ user });
}

export async function PATCH(req: NextRequest) {
  try {
    const user = await getSessionUser();
    if (!user) {
      return NextResponse.json({ error: "Sign in required" }, { status: 401 });
    }
    const body = await req.json();
    const parsed = updateProfileSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid profile data" }, { status: 400 });
    }

    const updated = await prisma.user.update({
      where: { id: user.id },
      data: {
        ...(parsed.data.name !== undefined ? { name: parsed.data.name.trim() } : {}),
        ...(parsed.data.phone !== undefined
          ? { phone: parsed.data.phone?.trim() || null }
          : {}),
        ...(parsed.data.dietaryPrefs !== undefined
          ? { dietaryPrefs: parsed.data.dietaryPrefs?.trim() || null }
          : {}),
        ...(parsed.data.address !== undefined
          ? { address: parsed.data.address?.trim() || null }
          : {}),
      },
      select: {
        id: true,
        name: true,
        email: true,
        phone: true,
        role: true,
        dietaryPrefs: true,
        address: true,
        loyaltyPts: true,
      },
    });
    return NextResponse.json({ user: updated });
  } catch (err) {
    console.error("PATCH /api/auth/me error:", err);
    return NextResponse.json({ error: "Update failed" }, { status: 500 });
  }
}
