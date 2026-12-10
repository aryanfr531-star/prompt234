// MATCHER AGENT: compares an item against open opposite-type items using:
// Attributes/Visual (50%) + Text (20%) + Time Plausibility (15%) + Location Proximity (15%).

import type { Item } from "@prisma/client";
import { db } from "@/lib/db";
import { getZoneDistance } from "@/lib/campus";
import { callGeminiJson } from "@/lib/gemini";
import type { MatchCandidateResult } from "./types";

const MATCH_THRESHOLD = 58;

const STOP_WORDS = new Set([
  "the",
  "and",
  "for",
  "with",
  "near",
  "from",
  "this",
  "that",
  "left",
  "lost",
  "found",
  "has",
  "was",
  "had",
  "inside",
  "outside",
  "item",
  "its",
]);

const MATCHER_SCHEMA = {
  type: "object",
  properties: {
    evaluations: {
      type: "array",
      items: {
        type: "object",
        properties: {
          candidateItemId: { type: "string" },
          attrScore: { type: "integer" },
          textScore: { type: "integer" },
          explanation: { type: "string" },
        },
        required: ["candidateItemId", "attrScore", "textScore", "explanation"],
      },
    },
  },
  required: ["evaluations"],
};

function tokenize(text: string): Set<string> {
  return new Set(
    text
      .toLowerCase()
      .replace(/[^a-z0-9\s]/g, " ")
      .split(/\s+/)
      .filter((w) => w.length >= 3 && !STOP_WORDS.has(w))
  );
}

function computeTimeScore(lostAt: Date, foundAt: Date): { score: number; plausible: boolean; note: string } {
  const diffHours = (foundAt.getTime() - lostAt.getTime()) / (1000 * 60 * 60);
  if (diffHours < 0) {
    return {
      score: 0,
      plausible: false,
      note: `Found ${Math.abs(diffHours).toFixed(1)}h BEFORE lost (impossible timeline)`,
    };
  }
  if (diffHours <= 2) return { score: 15, plausible: true, note: "Found within 2h after loss" };
  if (diffHours <= 6) return { score: 13, plausible: true, note: `Found ${diffHours.toFixed(1)}h after loss` };
  if (diffHours <= 12) return { score: 11, plausible: true, note: `Found ${diffHours.toFixed(1)}h after loss` };
  if (diffHours <= 24) return { score: 9, plausible: true, note: `Found ${diffHours.toFixed(1)}h after loss` };
  if (diffHours <= 48) return { score: 6, plausible: true, note: "Found within 2 days" };
  return { score: 3, plausible: true, note: "Found more than 2 days later" };
}

function computeLocationScore(zoneA: string, zoneB: string): { score: number; distance: number } {
  const distance = getZoneDistance(zoneA, zoneB);
  if (distance === 0) return { score: 15, distance: 0 };
  const score = Math.max(1, Math.round(15 * (1 - Math.min(distance, 90) / 90)));
  return { score, distance };
}

function heuristicSemanticScore(a: Item, b: Item): { attrScore: number; textScore: number; explanation: string } {
  let attrScore = 0;

  const sameCat = a.category.toLowerCase() === b.category.toLowerCase();
  if (sameCat) attrScore += 20;

  const brandA = a.brand.toLowerCase().trim();
  const brandB = b.brand.toLowerCase().trim();
  if (brandA !== "unknown" && brandB !== "unknown") {
    if (brandA === brandB) attrScore += 15;
    else attrScore -= 12; // Explicit brand mismatch strongly penalizes decoys
  } else if (brandA === brandB) {
    attrScore += 6;
  }

  const colorTokensA = tokenize(a.color);
  const colorTokensB = tokenize(b.color);
  const colorOverlap = [...colorTokensA].filter((t) => colorTokensB.has(t)).length;
  if (colorOverlap > 0) attrScore += 10;

  if (
    a.material.toLowerCase().split(/[\s/]+/).some((m) => m.length > 2 && b.material.toLowerCase().includes(m)) ||
    a.size.toLowerCase() === b.size.toLowerCase()
  ) {
    attrScore += 5;
  }

  attrScore = Math.max(0, Math.min(50, attrScore));

  const tokensA = tokenize(`${a.title} ${a.description} ${a.distinctiveMarks}`);
  const tokensB = tokenize(`${b.title} ${b.description} ${b.distinctiveMarks}`);
  const overlap = [...tokensA].filter((t) => tokensB.has(t));
  const unionSize = new Set([...tokensA, ...tokensB]).size || 1;
  const textScore = Math.min(20, Math.round((overlap.length / Math.min(unionSize, 10)) * 20));

  const reasons: string[] = [];
  if (sameCat) reasons.push(`Same category (${a.category})`);
  if (brandA !== "unknown" && brandB !== "unknown") {
    reasons.push(brandA === brandB ? `matching brand (${a.brand})` : `brand conflict (${a.brand} vs ${b.brand})`);
  }
  if (colorOverlap > 0) reasons.push(`matching color (${a.color})`);
  if (overlap.length > 0) reasons.push(`shared keywords: ${overlap.slice(0, 4).join(", ")}`);

  return {
    attrScore,
    textScore,
    explanation: reasons.length > 0 ? reasons.join("; ") + "." : "Low visual and text overlap.",
  };
}

export interface MatcherRunReport {
  matchesCreated: MatchCandidateResult[];
  rejectedEvaluations: MatchCandidateResult[];
  usedFallback: boolean;
}

export async function runMatcherAgent(itemId: string): Promise<MatcherRunReport> {
  const source = await db.item.findUnique({ where: { id: itemId } });
  if (!source) {
    throw new Error("Item not found for matching.");
  }

  const oppositeType = source.type === "lost" ? "found" : "lost";
  const candidates = await db.item.findMany({
    where: {
      type: oppositeType,
      status: { in: ["reported", "matched"] },
      id: { not: source.id },
    },
  });

  if (candidates.length === 0) {
    return { matchesCreated: [], rejectedEvaluations: [], usedFallback: false };
  }

  // Pre-rank candidates quickly by category/keyword heuristic so we send top 6 to Gemini
  const preScored = candidates
    .map((cand) => {
      const lostItem = source.type === "lost" ? source : cand;
      const foundItem = source.type === "found" ? source : cand;
      const time = computeTimeScore(lostItem.occurredAt, foundItem.occurredAt);
      const loc = computeLocationScore(lostItem.zone, foundItem.zone);
      const sem = heuristicSemanticScore(source, cand);
      return { cand, time, loc, sem };
    })
    .sort((x, y) => y.sem.attrScore + y.sem.textScore - (x.sem.attrScore + x.sem.textScore))
    .slice(0, 6);

  // Ask Gemini to evaluate visual/attribute (0-50) & text (0-20) similarity for top candidates
  const prompt = [
    "You are MATCHER, an expert campus Lost & Found detective.",
    "Compare the TARGET item against each CANDIDATE item below (never expose hiddenDetails).",
    "For each candidate return:",
    "- attrScore (0-50): category, brand, color, material, size, distinctive marks match. Heavily penalize conflicting brands!",
    "- textScore (0-20): semantic description similarity.",
    "- explanation: 1 concise plain-English sentence explaining why it matches OR why it is likely a decoy.",
    "",
    `TARGET (${source.type.toUpperCase()}):`,
    JSON.stringify({
      id: source.id,
      title: source.title,
      description: source.description,
      category: source.category,
      brand: source.brand,
      color: source.color,
      material: source.material,
      size: source.size,
      distinctiveMarks: source.distinctiveMarks,
      zone: source.zone,
    }),
    "",
    "CANDIDATES:",
    JSON.stringify(
      preScored.map(({ cand }) => ({
        candidateItemId: cand.id,
        title: cand.title,
        description: cand.description,
        category: cand.category,
        brand: cand.brand,
        color: cand.color,
        material: cand.material,
        size: cand.size,
        distinctiveMarks: cand.distinctiveMarks,
        zone: cand.zone,
      }))
    ),
  ].join("\n");

  const geminiResult = await callGeminiJson<{
    evaluations: Array<{
      candidateItemId: string;
      attrScore: number;
      textScore: number;
      explanation: string;
    }>;
  }>({
    prompt,
    schema: MATCHER_SCHEMA,
    fallback: () => ({
      evaluations: preScored.map(({ cand, sem }) => ({
        candidateItemId: cand.id,
        attrScore: sem.attrScore,
        textScore: sem.textScore,
        explanation: sem.explanation,
      })),
    }),
  });

  const evalMap = new Map(
    (geminiResult.data.evaluations ?? []).map((e) => [e.candidateItemId, e])
  );

  const scoredResults: MatchCandidateResult[] = preScored.map(({ cand, time, loc, sem }) => {
    const aiEval = evalMap.get(cand.id);
    const attrScore = Math.max(0, Math.min(50, Math.round(aiEval?.attrScore ?? sem.attrScore)));
    const textScore = Math.max(0, Math.min(20, Math.round(aiEval?.textScore ?? sem.textScore)));
    let totalScore = attrScore + textScore + time.score + loc.score;

    // Enforce physical plausibility: found BEFORE lost cannot pass the match threshold
    if (!time.plausible) {
      totalScore = Math.min(totalScore, 45);
    }

    const baseExplanation = aiEval?.explanation?.trim() || sem.explanation;
    const explanation = `${baseExplanation} (${time.note}; ${loc.distance === 0 ? "same campus zone" : `${loc.distance} units apart`}).`;

    return {
      candidateItemId: cand.id,
      totalScore,
      attrScore,
      textScore,
      timeScore: time.score,
      locationScore: loc.score,
      explanation,
      usedFallback: geminiResult.usedFallback,
    };
  });

  scoredResults.sort((a, b) => b.totalScore - a.totalScore);

  const accepted = scoredResults.filter((r) => r.totalScore >= MATCH_THRESHOLD).slice(0, 3);
  const rejected = scoredResults.filter(
    (r) => r.totalScore < MATCH_THRESHOLD && r.totalScore >= 25 && r.attrScore >= 10
  );

  const savedMatches: MatchCandidateResult[] = [];
  for (const matchRes of accepted) {
    const lostItemId = source.type === "lost" ? source.id : matchRes.candidateItemId;
    const foundItemId = source.type === "found" ? source.id : matchRes.candidateItemId;

    const existing = await db.match.findFirst({
      where: { lostItemId, foundItemId },
    });

    const matchRecord = existing
      ? await db.match.update({
          where: { id: existing.id },
          data: {
            totalScore: matchRes.totalScore,
            attrScore: matchRes.attrScore,
            textScore: matchRes.textScore,
            timeScore: matchRes.timeScore,
            locationScore: matchRes.locationScore,
            explanation: matchRes.explanation,
          },
        })
      : await db.match.create({
          data: {
            lostItemId,
            foundItemId,
            totalScore: matchRes.totalScore,
            attrScore: matchRes.attrScore,
            textScore: matchRes.textScore,
            timeScore: matchRes.timeScore,
            locationScore: matchRes.locationScore,
            explanation: matchRes.explanation,
            status: "pending",
          },
        });

    // Advance item status from reported -> matched when a strong candidate is found
    await db.item.updateMany({
      where: { id: { in: [lostItemId, foundItemId] }, status: "reported" },
      data: { status: "matched" },
    });

    await db.caseEvent.create({
      data: {
        itemId: source.id,
        matchId: matchRecord.id,
        agent: "MATCHER",
        action: "MATCH_FOUND",
        summary: `Matcher scored candidate ${matchRes.totalScore}/100 (Attr ${matchRes.attrScore}/50, Text ${matchRes.textScore}/20, Time ${matchRes.timeScore}/15, Zone ${matchRes.locationScore}/15). ${matchRes.explanation}`,
        detailsJson: JSON.stringify(matchRes),
      },
    });

    savedMatches.push(matchRes);
  }

  for (const decoy of rejected.slice(0, 2)) {
    await db.caseEvent.create({
      data: {
        itemId: source.id,
        agent: "MATCHER",
        action: "CANDIDATE_REJECTED",
        summary: `Matcher rejected decoy candidate (${decoy.totalScore}/100 < ${MATCH_THRESHOLD} threshold): ${decoy.explanation}`,
        detailsJson: JSON.stringify(decoy),
      },
    });
  }

  if (accepted.length === 0 && rejected.length === 0) {
    await db.caseEvent.create({
      data: {
        itemId: source.id,
        agent: "MATCHER",
        action: "NO_MATCHES_YET",
        summary: `Matcher checked ${candidates.length} open ${oppositeType} item(s); none crossed the ${MATCH_THRESHOLD}/100 threshold yet.`,
      },
    });
  }

  return {
    matchesCreated: savedMatches,
    rejectedEvaluations: rejected,
    usedFallback: geminiResult.usedFallback,
  };
}
