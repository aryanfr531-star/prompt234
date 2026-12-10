// SCOUT AGENT (Intake): extracts structured attributes and server-only hidden_details
// from an item's photo + description + location + time.

import fs from "node:fs";
import { callGeminiJson } from "@/lib/gemini";
import type { ScoutInput, ScoutOutput } from "./types";

const SCOUT_SCHEMA = {
  type: "object",
  properties: {
    category: { type: "string" },
    brand: { type: "string" },
    color: { type: "string" },
    material: { type: "string" },
    size: { type: "string" },
    distinctiveMarks: { type: "string" },
    condition: { type: "string" },
    hiddenDetails: {
      type: "array",
      items: { type: "string" },
    },
  },
  required: [
    "category",
    "brand",
    "color",
    "material",
    "size",
    "distinctiveMarks",
    "condition",
    "hiddenDetails",
  ],
};

function detectKeyword(text: string, entries: [RegExp, string][], fallback: string): string {
  for (const [pattern, label] of entries) {
    if (pattern.test(text)) return label;
  }
  return fallback;
}

export function scoutFallback(input: ScoutInput): ScoutOutput {
  const combined = `${input.title} ${input.description}`;

  const category = detectKeyword(
    combined,
    [
      [/headphone|earbud|airpod|charger|laptop|phone|mouse|pendrive|usb|watch/i, "Electronics"],
      [/bottle|flask|thermos/i, "Bottle"],
      [/wallet|purse|cardholder/i, "Wallet"],
      [/backpack|bag|pouch|tote/i, "Bag"],
      [/key|keychain|carabiner/i, "Keys"],
      [/calculator|notebook|book|pen|casio/i, "Stationery"],
      [/glass|spectacle|umbrella|cap|scarf/i, "Accessories"],
    ],
    "Other"
  );

  const brand = detectKeyword(
    combined,
    [
      [/\bsony\b/i, "Sony"],
      [/\bapple\b|\bairpods\b|\biphone\b|\bmacbook\b/i, "Apple"],
      [/\blenovo\b/i, "Lenovo"],
      [/\bboat\b/i, "boAt"],
      [/\bhydro\s*flask\b/i, "Hydro Flask"],
      [/\bmilton\b/i, "Milton"],
      [/\bcasio\b/i, "Casio"],
      [/\bsamsung\b/i, "Samsung"],
      [/\bwildcraft\b/i, "Wildcraft"],
      [/\bwoodland\b/i, "Woodland"],
      [/\blenskart\b/i, "Lenskart"],
      [/\bdell\b/i, "Dell"],
      [/\bhp\b/i, "HP"],
    ],
    "Unknown"
  );

  const color = detectKeyword(
    combined,
    [
      [/\bblack\b|\bmatte black\b/i, "Black"],
      [/\bteal\b/i, "Teal"],
      [/\bnavy\b|\bblue\b/i, "Blue"],
      [/\bwhite\b/i, "White"],
      [/\bsilver\b/i, "Silver"],
      [/\bgrey\b|\bgray\b/i, "Grey"],
      [/\btan\b|\bbrown\b|\btortoiseshell\b/i, "Brown / Tan"],
      [/\bmaroon\b|\bred\b/i, "Red / Maroon"],
      [/\bgreen\b/i, "Green"],
    ],
    "Unknown"
  );

  const material = detectKeyword(
    combined,
    [
      [/\bleather\b/i, "Leather"],
      [/\bstainless\b|\bsteel\b|\bmetal\b|\bbrass\b/i, "Metal / Stainless Steel"],
      [/\bnylon\b|\bfabric\b|\bcloth\b|\bmesh\b/i, "Fabric / Nylon"],
      [/\bpaper\b|\bcardboard\b/i, "Paper"],
      [/\bplastic\b|\bsilicone\b/i, "Plastic"],
    ],
    "Mixed"
  );

  const size = detectKeyword(
    combined,
    [
      [/\bbackpack\b|\blarge\b|\b32oz\b|\bumbrella\b/i, "Large"],
      [/\bwallet\b|\bkey\b|\bairpod\b|\bcharger\b|\bcalculator\b|\bpouch\b/i, "Small"],
    ],
    "Medium"
  );

  const condition = /broken|cracked|torn|dent|worn|peeling/i.test(combined)
    ? "Fair / Used"
    : "Good";

  // Extract sentences or phrases with distinguishing details as protected hidden clues
  const clauses = input.description
    .split(/[.;,\n]+/)
    .map((s) => s.trim())
    .filter((s) => s.length >= 6);

  const clueKeywords =
    /scratch|dent|sticker|inside|note|tape|crack|initial|name|lock|serial|keycap|pouch|zip|mark|scuff|pendrive|card/i;
  const matchedClues = clauses.filter((c) => clueKeywords.test(c));
  const hiddenDetails =
    matchedClues.length > 0
      ? matchedClues.slice(0, 4)
      : clauses.slice(0, 2).length > 0
      ? clauses.slice(0, 2)
      : [`Reported at ${input.zone}: ${input.title}`];

  return {
    category,
    brand,
    color,
    material,
    size,
    distinctiveMarks: matchedClues[0] ?? "See case description",
    condition,
    hiddenDetails,
    usedFallback: true,
  };
}

export async function runScoutAgent(input: ScoutInput): Promise<ScoutOutput> {
  let imageBytes: Buffer | undefined;
  if (
    input.imagePath &&
    input.imageMimeType &&
    ["image/jpeg", "image/png", "image/webp"].includes(input.imageMimeType) &&
    fs.existsSync(input.imagePath)
  ) {
    imageBytes = fs.readFileSync(input.imagePath);
  }

  const prompt = [
    "You are SCOUT, the intake detective for Sleuth (a college campus Lost & Found AI).",
    "Analyze the item photo (if attached) and the user's report below.",
    "Extract clean, concise structured attributes AND 2 to 4 'hiddenDetails':",
    "- 'hiddenDetails' must capture specific ownership clues only the true owner would know",
    "  (scratches, dents, stickers, contents inside a case/pouch/wallet, lock-screen notes, initials, serial hints).",
    "- Keep 'distinctiveMarks' brief and public-safe; put exact private verification details in 'hiddenDetails'.",
    "",
    `Report Type: ${input.type.toUpperCase()}`,
    `Title: ${input.title}`,
    `Description: ${input.description}`,
    `Campus Zone: ${input.zone}`,
    `Time Reported: ${input.occurredAt}`,
  ].join("\n");

  const result = await callGeminiJson<Omit<ScoutOutput, "usedFallback">>({
    prompt,
    schema: SCOUT_SCHEMA,
    imageBytes,
    imageMimeType: input.imageMimeType,
    fallback: () => scoutFallback(input),
  });

  const cleanHidden = Array.isArray(result.data.hiddenDetails)
    ? result.data.hiddenDetails.map((s) => String(s).trim()).filter(Boolean).slice(0, 5)
    : [];

  return {
    category: result.data.category || "Other",
    brand: result.data.brand || "Unknown",
    color: result.data.color || "Unknown",
    material: result.data.material || "Mixed",
    size: result.data.size || "Medium",
    distinctiveMarks: result.data.distinctiveMarks || "",
    condition: result.data.condition || "Good",
    hiddenDetails:
      cleanHidden.length > 0 ? cleanHidden : scoutFallback(input).hiddenDetails,
    usedFallback: result.usedFallback,
  };
}
