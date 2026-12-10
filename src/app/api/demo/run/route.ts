import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { runSeed } from "../../../../../prisma/seed";
import { runMatcherAgent } from "@/agents/matcher";
import {
  startVerificationAttempt,
  submitVerificationAnswers,
} from "@/agents/interrogator";

export async function POST() {
  try {
    // 1. Reset to clean 16-item seed dataset (8 lost, 8 found, 3 true matches, 2 decoys)
    await runSeed();

    // 2. Run MATCHER on our 3 showcase lost items (accepts true matches + logs decoy rejections)
    const [sonyMatch, bottleMatch, chargerMatch] = await Promise.all([
      runMatcherAgent("lost-sony-headphones"),
      runMatcherAgent("lost-teal-bottle"),
      runMatcherAgent("lost-lenovo-charger"),
    ]);

    // 3. Run full INTERROGATOR -> COURIER pipeline on Lenovo Charger for end-to-end showcase
    const chargerMatchRecord = await db.match.findFirst({
      where: { lostItemId: "lost-lenovo-charger" },
    });

    let courierSummary = null;
    if (chargerMatchRecord) {
      const quiz = await startVerificationAttempt(
        chargerMatchRecord.id,
        "user-rahul"
      );
      const grade = await submitVerificationAnswers(quiz.attemptId, [
        "Green electrical tape wrapped near the USB-C connector tip",
        "Inside the grey zip pouch is a red-and-black SanDisk 32GB pendrive",
        "Initials RV written in marker on the Lenovo power brick",
      ]);
      courierSummary = grade.courier ?? null;
    }

    return NextResponse.json({
      ok: true,
      summary: {
        seededItems: 16,
        sonyMatches: sonyMatch.matchesCreated.length,
        sonyDecoysRejected: sonyMatch.rejectedEvaluations.length,
        bottleMatches: bottleMatch.matchesCreated.length,
        bottleDecoysRejected: bottleMatch.rejectedEvaluations.length,
        chargerMatches: chargerMatch.matchesCreated.length,
        verifiedCaseId: "lost-lenovo-charger",
        pickupCode: courierSummary?.pickupCode ?? null,
        handoverSpot: courierSummary?.handoverSpot ?? null,
      },
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Demo run failed.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
