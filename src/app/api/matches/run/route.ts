import { NextResponse } from "next/server";
import { runMatcherAgent } from "@/agents/matcher";

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as { itemId?: string };
    if (!body.itemId) {
      return NextResponse.json({ error: "itemId is required" }, { status: 400 });
    }
    const report = await runMatcherAgent(body.itemId);
    return NextResponse.json(report);
  } catch (error) {
    const message = error instanceof Error ? error.message : "Matcher run failed.";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
