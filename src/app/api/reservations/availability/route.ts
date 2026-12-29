import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { MAX_COVERS_PER_SLOT, TIME_SLOTS } from "@/lib/constants";

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const date = searchParams.get("date");
    const partySize = Math.max(1, Math.min(10, Number(searchParams.get("partySize")) || 2));

    if (!date || !/^\d{4}-\d{2}-\d{2}$/.test(date)) {
      return NextResponse.json({ error: "Valid YYYY-MM-DD date required" }, { status: 400 });
    }

    const existing = await prisma.reservation.findMany({
      where: {
        date,
        status: { in: ["CONFIRMED", "SEATED"] },
      },
      select: { timeSlot: true, partySize: true },
    });

    const bookedBySlot: Record<string, number> = {};
    for (const r of existing) {
      bookedBySlot[r.timeSlot] = (bookedBySlot[r.timeSlot] || 0) + r.partySize;
    }

    const slots = TIME_SLOTS.map((time) => {
      const booked = bookedBySlot[time] || 0;
      const remaining = Math.max(0, MAX_COVERS_PER_SLOT - booked);
      return {
        time,
        remaining,
        available: remaining >= partySize,
      };
    });

    return NextResponse.json({ date, partySize, slots });
  } catch (err) {
    console.error("GET /api/reservations/availability error:", err);
    return NextResponse.json(
      { error: "Failed to check availability" },
      { status: 500 }
    );
  }
}
