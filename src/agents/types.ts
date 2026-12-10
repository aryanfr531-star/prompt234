// Shared typed JSON contracts for all 4 Sleuth agents (Scout, Matcher, Interrogator, Courier).

export type ItemType = "lost" | "found";

export interface ScoutInput {
  type: ItemType;
  title: string;
  description: string;
  zone: string;
  occurredAt: string;
  imagePath?: string; // Absolute local disk path to uploaded image
  imageMimeType?: string;
}

export interface ScoutOutput {
  category: string;
  brand: string;
  color: string;
  material: string;
  size: string;
  distinctiveMarks: string;
  condition: string;
  hiddenDetails: string[];
  usedFallback: boolean;
}

export interface MatchCandidateResult {
  candidateItemId: string;
  totalScore: number;
  attrScore: number;
  textScore: number;
  timeScore: number;
  locationScore: number;
  explanation: string;
  usedFallback: boolean;
}

export interface InterrogatorQuestionsOutput {
  questions: string[];
  usedFallback: boolean;
}

export interface InterrogatorGradeOutput {
  verdict: "verified" | "needs_more" | "rejected";
  confidence: number;
  reasoning: string;
  usedFallback: boolean;
}

export interface CourierOutput {
  pickupCode: string;
  handoverZone: string;
  handoverSpot: string;
  notificationsSent: number;
  outboxMessagesSent: number;
}
