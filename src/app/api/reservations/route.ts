import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { generateConfirmationCode, getSessionUser } from "@/lib/auth";
import { MAX_COVERS_PER_SLOT } from "@/lib/constants";
import { z } from "zod";

const createReservationSchema = z.object({
  guestName: z.string().min(2, "Please enter your name").max(100),
  guestEmail: z.string().email("Please enter a valid email"),
  guestPhone: z.string().min(7, "Please enter a valid phone number").max(30),
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Invalid date"),
  timeSlot: z.string().regex(/^\d{2}:\d{2}$/, "Invalid time slot"),
  partySize: z.number().int().min(1).max(10),
  seatingArea: z.enum([
    "Main Dining",
    "Chef's Hearth",
    "Courtyard",
    "Private Alcove",
  ]),
  occasion: z.string().max(60).optional().nullable(),
  specialNotes: z.string().max(400).optional().nullable(),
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
      const reservations = await prisma.reservation.findMany({
        orderBy: [{ date: "asc" }, { timeSlot: "asc" }],
      });
      return NextResponse.json({ reservations });
    }

    if (code) {
      const reservation = await prisma.reservation.findUnique({
        where: { code },
      });
      return NextResponse.json({
        reservations: reservation ? [reservation] : [],
      });
    }

    if (email) {
      if (!user || (user.role !== "ADMIN" && user.email.toLowerCase() !== email)) {
        return NextResponse.json(
          { error: "Sign in to look up reservations by email, or search by confirmation code." },
          { status: 403 }
        );
      }
      const reservations = await prisma.reservation.findMany({
        where: { guestEmail: email },
        orderBy: [{ date: "desc" }, { timeSlot: "desc" }],
      });
      return NextResponse.json({ reservations });
    }

    if (user) {
      const reservations = await prisma.reservation.findMany({
        where: {
          OR: [{ userId: user.id }, { guestEmail: user.email.toLowerCase() }],
        },
        orderBy: [{ date: "desc" }, { timeSlot: "desc" }],
      });
      return NextResponse.json({ reservations });
    }

    return NextResponse.json({ reservations: [] });
  } catch (err) {
    console.error("GET /api/reservations error:", err);
    return NextResponse.json(
      { error: "Failed to load reservations" },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest) {
  try {
    const user = await getSessionUser();
    const body = await req.json();
    const parsed = createReservationSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        {
          error: parsed.error.issues[0]?.message || "Invalid reservation details",
          details: parsed.error.flatten(),
        },
        { status: 400 }
      );
    }

    const data = parsed.data;
    const existing = await prisma.reservation.findMany({
      where: {
        date: data.date,
        timeSlot: data.timeSlot,
        status: { in: ["CONFIRMED", "SEATED"] },
      },
      select: { partySize: true },
    });
    const currentCovers = existing.reduce((sum, r) => sum + r.partySize, 0);
    if (currentCovers + data.partySize > MAX_COVERS_PER_SLOT) {
      return NextResponse.json(
        {
          error:
            "That time slot just filled up. Please pick another time nearby.",
        },
        { status: 409 }
      );
    }

    const code = generateConfirmationCode("SE");
    const reservation = await prisma.reservation.create({
      data: {
        code,
        userId: user?.id ?? null,
        guestName: data.guestName.trim(),
        guestEmail: data.guestEmail.trim().toLowerCase(),
        guestPhone: data.guestPhone.trim(),
        date: data.date,
        timeSlot: data.timeSlot,
        partySize: data.partySize,
        seatingArea: data.seatingArea,
        occasion: data.occasion || null,
        specialNotes: data.specialNotes?.trim() || null,
        status: "CONFIRMED",
      },
    });

    return NextResponse.json({ reservation }, { status: 201 });
  } catch (err) {
    console.error("POST /api/reservations error:", err);
    return NextResponse.json(
      { error: "Could not complete reservation" },
      { status: 500 }
    );
  }
}
