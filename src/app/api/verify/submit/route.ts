import { NextResponse } from "next/server";
import { submitVerificationAnswers } from "@/agents/interrogator";

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as {
      attemptId?: string;
      answers?: string[];
    };
    if (!body.attemptId || !Array.isArray(body.answers)) {
      return NextResponse.json(
        { error: "attemptId and 3 answers are required" },
        { status: 400 }
      );
    }
    const result = await submitVerificationAnswers(body.attemptId, body.answers);
    return NextResponse.json(result);
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Failed to grade verification.";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
