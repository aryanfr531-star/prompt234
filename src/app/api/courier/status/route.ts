import { NextResponse } from "next/server";
import { advanceHandoverStatus } from "@/agents/courier";

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as {
      matchId?: string;
      nextStatus?: "handed_over" | "closed";
      pickupCode?: string;
    };

    if (!body.matchId || (body.nextStatus !== "handed_over" && body.nextStatus !== "closed")) {
      return NextResponse.json(
        { error: "matchId and valid nextStatus ('handed_over' or 'closed') are required." },
        { status: 400 }
      );
    }

    const res = await advanceHandoverStatus(body.matchId, body.nextStatus, body.pickupCode);
    return NextResponse.json(res);
  } catch (error) {
    const message = error instanceof Error ? error.message : "Failed to update handover status.";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
