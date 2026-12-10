import { NextResponse } from "next/server";
import { getActiveDemoUser } from "@/lib/active-user";
import { startVerificationAttempt } from "@/agents/interrogator";

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as { matchId?: string };
    if (!body.matchId) {
      return NextResponse.json({ error: "matchId is required" }, { status: 400 });
    }
    const activeUser = await getActiveDemoUser();
    const result = await startVerificationAttempt(body.matchId, activeUser.id);
    return NextResponse.json(result);
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Failed to start verification.";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
