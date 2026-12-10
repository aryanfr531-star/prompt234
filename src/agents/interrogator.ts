// INTERROGATOR AGENT: generates 3 non-leaking ownership questions strictly from
// the FOUND item's hiddenDetails, grades answers, and enforces a max-2-attempt limit.

import { db } from "@/lib/db";
import { callGeminiJson } from "@/lib/gemini";
import { runCourierDispatch } from "./courier";
import type {
  InterrogatorGradeOutput,
  InterrogatorQuestionsOutput,
} from "./types";

const QUESTIONS_SCHEMA = {
  type: "object",
  properties: {
    questions: {
      type: "array",
      items: { type: "string" },
    },
  },
  required: ["questions"],
};

const GRADE_SCHEMA = {
  type: "object",
  properties: {
    verdict: {
      type: "string",
      enum: ["verified", "needs_more", "rejected"],
    },
    confidence: { type: "integer" },
    reasoning: { type: "string" },
  },
  required: ["verdict", "confidence", "reasoning"],
};

function parseHiddenDetails(raw: string): string[] {
  try {
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed)) {
      return parsed.map((s) => String(s).trim()).filter(Boolean);
    }
  } catch {
    // Fallback if plain string
  }
  return raw ? [raw] : [];
}

function clueToSafeQuestion(clue: string, index: number): string {
  const lower = clue.toLowerCase();
  if (/sticker|decal|logo/.test(lower)) {
    return "Are there any stickers or decals on the item? If yes, describe what it shows and where it is placed.";
  }
  if (/scratch|dent|crack|scuff|tear|torn/.test(lower)) {
    return "Does the item have any specific damage (scratch, dent, crack, or tear)? Describe where it is located.";
  }
  if (/inside|case|pouch|pocket|pendrive|adapter|card|cloth|note|post-it|sticky/.test(lower)) {
    return "What extra object, note, accessory, or card is tucked inside the case, pouch, or item?";
  }
  if (/initial|name|written|sharpie|marker|room|roll/.test(lower)) {
    return "Is there any handwritten name, initials, or number marked on it? Where and what does it say?";
  }
  if (/tape|repair|stitch|sleeve|keycap|paracord|port|usb/.test(lower)) {
    return "Is there any distinctive tape, strap modification, sleeve, or connector detail on the item?";
  }
  const fallbacks = [
    "What distinctive mark or wear pattern would only the true owner recognize?",
    "Describe any small accessory, tag, or contents included with the item.",
    "Is there any personal customization, writing, or sticker on this item?",
  ];
  return fallbacks[index % fallbacks.length];
}

export function interrogatorQuestionsFallback(
  hiddenDetails: string[]
): InterrogatorQuestionsOutput {
  const questions: string[] = [];
  for (let i = 0; i < 3; i++) {
    const clue = hiddenDetails[i] ?? "";
    const q = clueToSafeQuestion(clue, i);
    // Avoid duplicating exact fallback phrasing if multiple clues map to same template
    questions.push(
      questions.includes(q)
        ? `Verification Question #${i + 1}: Mention one more specific detail (contents, mark, or customization) only you know.`
        : q
    );
  }
  return { questions, usedFallback: true };
}

function tokenizeClue(text: string): string[] {
  const stop = new Set([
    "the",
    "and",
    "with",
    "near",
    "inside",
    "under",
    "there",
    "small",
    "tiny",
    "item",
    "note",
    "case",
    "pouch",
    "bottle",
    "one",
    "side",
    "has",
    "are",
    "for",
    "from",
    "this",
    "that",
  ]);
  return text
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, " ")
    .split(/\s+/)
    .filter((w) => w.length >= 2 && !stop.has(w));
}

export function interrogatorGradeFallback(
  hiddenDetails: string[],
  answers: string[]
): InterrogatorGradeOutput {
  const combinedAnswer = answers.join(" ").toLowerCase();
  let cluesMatched = 0;
  let totalKeywordsHit = 0;

  for (const clue of hiddenDetails) {
    const tokens = tokenizeClue(clue);
    if (tokens.length === 0) continue;
    const hits = tokens.filter((t) => combinedAnswer.includes(t));
    totalKeywordsHit += hits.length;
    if (hits.length >= Math.min(2, tokens.length)) {
      cluesMatched++;
    }
  }

  const clueCount = Math.max(1, hiddenDetails.length);
  const ratio = cluesMatched / clueCount;

  if (cluesMatched >= 2 || (ratio >= 0.5 && totalKeywordsHit >= 3)) {
    return {
      verdict: "verified",
      confidence: Math.min(95, 76 + cluesMatched * 7),
      reasoning: `Claimant accurately confirmed ${cluesMatched} of ${clueCount} protected ownership clues.`,
      usedFallback: true,
    };
  }

  if (cluesMatched === 1 || totalKeywordsHit >= 2) {
    return {
      verdict: "needs_more",
      confidence: 52,
      reasoning:
        "One detail partially matches, but key specifics (contents, markings, or text) are missing or vague.",
      usedFallback: true,
    };
  }

  return {
    verdict: "rejected",
    confidence: 18,
    reasoning:
      "Claimant answers did not match the protected physical details recorded on the found item.",
    usedFallback: true,
  };
}

export async function startVerificationAttempt(
  matchId: string,
  claimantId: string
) {
  const match = await db.match.findUnique({
    where: { id: matchId },
    include: {
      lostItem: true,
      foundItem: true,
      attempts: { orderBy: { attemptNumber: "desc" } },
    },
  });

  if (!match) {
    throw new Error("Match record not found.");
  }

  if (match.status === "verified") {
    throw new Error("Ownership is already verified for this match.");
  }

  if (match.status === "manual_review") {
    throw new Error(
      "This match has already reached the 2-attempt limit and is flagged for manual review."
    );
  }

  // Resume existing pending attempt if claimant hasn't submitted answers yet
  const pending = match.attempts.find((a) => a.verdict === "pending");
  if (pending) {
    return {
      attemptId: pending.id,
      attemptNumber: pending.attemptNumber,
      questions: JSON.parse(pending.questionsJson) as string[],
      usedFallback: false,
    };
  }

  const completedCount = match.attempts.length;
  if (completedCount >= 2) {
    await db.match.update({
      where: { id: match.id },
      data: { status: "manual_review" },
    });
    throw new Error("Maximum 2 verification attempts reached. Flagged for manual review.");
  }

  const attemptNumber = completedCount + 1;
  const hiddenDetails = parseHiddenDetails(match.foundItem.hiddenDetails);

  const prompt = [
    "You are INTERROGATOR, a fair Lost & Found ownership verification agent.",
    "Generate EXACTLY 3 short questions to test whether a claimant truly owns the found item.",
    "CRITICAL RULES:",
    "1. Base questions ONLY on the FOUND item's hiddenDetails below.",
    "2. NEVER leak or hint at the answers inside the questions (do NOT mention sticker names, exact words on notes, colors of hidden tape, or exact initials).",
    "3. Keep questions concise and easy for a real owner to answer in 1 sentence each.",
    "",
    `Found Item Title: ${match.foundItem.title}`,
    `Found Item Hidden Details (SECRET — DO NOT LEAK): ${JSON.stringify(hiddenDetails)}`,
  ].join("\n");

  const aiRes = await callGeminiJson<Omit<InterrogatorQuestionsOutput, "usedFallback">>({
    prompt,
    schema: QUESTIONS_SCHEMA,
    fallback: () => interrogatorQuestionsFallback(hiddenDetails),
  });

  const questions =
    Array.isArray(aiRes.data.questions) && aiRes.data.questions.length === 3
      ? aiRes.data.questions.map((q) => String(q).trim())
      : interrogatorQuestionsFallback(hiddenDetails).questions;

  const attempt = await db.verificationAttempt.create({
    data: {
      matchId: match.id,
      claimantId,
      attemptNumber,
      questionsJson: JSON.stringify(questions),
      verdict: "pending",
    },
  });

  await db.match.update({
    where: { id: match.id },
    data: { status: "verifying" },
  });

  await db.caseEvent.create({
    data: {
      itemId: match.lostItemId,
      matchId: match.id,
      agent: "INTERROGATOR",
      action: "QUESTIONS_GENERATED",
      summary: `Interrogator prepared 3 secret-clue questions (Attempt ${attemptNumber} of 2) without leaking answers.`,
    },
  });

  return {
    attemptId: attempt.id,
    attemptNumber,
    questions,
    usedFallback: aiRes.usedFallback,
  };
}

export async function submitVerificationAnswers(
  attemptId: string,
  answers: string[]
) {
  if (!Array.isArray(answers) || answers.length !== 3) {
    throw new Error("Please provide answers to all 3 verification questions.");
  }
  const cleanAnswers = answers.map((a) => String(a).trim());
  if (cleanAnswers.some((a) => a.length < 2)) {
    throw new Error("Each answer must be at least 2 characters.");
  }

  const attempt = await db.verificationAttempt.findUnique({
    where: { id: attemptId },
    include: {
      match: {
        include: {
          lostItem: true,
          foundItem: true,
        },
      },
    },
  });

  if (!attempt) {
    throw new Error("Verification attempt not found.");
  }
  if (attempt.verdict !== "pending") {
    throw new Error("This verification attempt has already been graded.");
  }

  const questions = JSON.parse(attempt.questionsJson) as string[];
  const hiddenDetails = parseHiddenDetails(attempt.match.foundItem.hiddenDetails);

  const prompt = [
    "You are INTERROGATOR grading a Lost & Found ownership claim.",
    "Compare the claimant's 3 answers against the FOUND item's secret hiddenDetails.",
    "Return JSON: verdict ('verified' | 'needs_more' | 'rejected'), confidence (0-100), and reasoning (1-2 sentences).",
    "CRITICAL PRIVACY RULE: In 'reasoning', NEVER reveal the actual secret answers from hiddenDetails if the claimant got them wrong.",
    "",
    `Secret hiddenDetails: ${JSON.stringify(hiddenDetails)}`,
    `Questions & Claimant Answers: ${JSON.stringify(
      questions.map((q, idx) => ({ question: q, answer: cleanAnswers[idx] }))
    )}`,
  ].join("\n");

  const aiGrade = await callGeminiJson<Omit<InterrogatorGradeOutput, "usedFallback">>({
    prompt,
    schema: GRADE_SCHEMA,
    fallback: () => interrogatorGradeFallback(hiddenDetails, cleanAnswers),
  });

  const verdict: "verified" | "needs_more" | "rejected" =
    aiGrade.data.verdict === "verified" ||
    aiGrade.data.verdict === "needs_more" ||
    aiGrade.data.verdict === "rejected"
      ? aiGrade.data.verdict
      : "rejected";
  const confidence = Math.max(0, Math.min(100, Math.round(aiGrade.data.confidence ?? 50)));
  const reasoning = aiGrade.data.reasoning?.trim() || "Verification graded.";

  await db.verificationAttempt.update({
    where: { id: attempt.id },
    data: {
      answersJson: JSON.stringify(cleanAnswers),
      verdict,
      confidence,
      reasoning,
    },
  });

  const { match } = attempt;
  let flaggedForManualReview = false;
  let courierResult = null;

  if (verdict === "verified") {
    await db.match.update({
      where: { id: match.id },
      data: { status: "verified" },
    });
    await db.item.updateMany({
      where: { id: { in: [match.lostItemId, match.foundItemId] } },
      data: { status: "verified" },
    });
    await db.caseEvent.create({
      data: {
        itemId: match.lostItemId,
        matchId: match.id,
        agent: "INTERROGATOR",
        action: "OWNERSHIP_VERIFIED",
        summary: `Ownership VERIFIED on Attempt ${attempt.attemptNumber}/2 (${confidence}% confidence): ${reasoning}`,
      },
    });

    // Trigger COURIER automatically on verification
    courierResult = await runCourierDispatch(match.id);
  } else if (attempt.attemptNumber >= 2) {
    flaggedForManualReview = true;
    await db.match.update({
      where: { id: match.id },
      data: { status: "manual_review" },
    });
    await db.item.updateMany({
      where: { id: { in: [match.lostItemId, match.foundItemId] } },
      data: { status: "manual_review" },
    });
    await db.caseEvent.create({
      data: {
        itemId: match.lostItemId,
        matchId: match.id,
        agent: "INTERROGATOR",
        action: "MANUAL_REVIEW_FLAGGED",
        summary: `Attempt 2/2 returned '${verdict}' (${confidence}%). Max attempts reached — flagged for Campus Security manual review.`,
      },
    });
  } else {
    await db.caseEvent.create({
      data: {
        itemId: match.lostItemId,
        matchId: match.id,
        agent: "INTERROGATOR",
        action: "VERIFICATION_RETRY_ALLOWED",
        summary: `Attempt 1/2 returned '${verdict}' (${confidence}%). Claimant has 1 final attempt remaining.`,
      },
    });
  }

  return {
    attemptId: attempt.id,
    attemptNumber: attempt.attemptNumber,
    verdict,
    confidence,
    reasoning,
    flaggedForManualReview,
    canRetry: verdict !== "verified" && attempt.attemptNumber < 2,
    usedFallback: aiGrade.usedFallback,
    courier: courierResult,
  };
}
