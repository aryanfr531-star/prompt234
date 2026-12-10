// Server-only Gemini helper using @google/genai with 1 automatic retry + fallback.

import { GoogleGenAI, type Part } from "@google/genai";

const DEFAULT_GEMINI_MODEL = "gemini-3.8-flash";

export interface GeminiJsonCallOptions<T> {
  prompt: string;
  schema: Record<string, unknown>;
  imageBytes?: Buffer;
  imageMimeType?: string;
  fallback: () => T;
}

export interface GeminiJsonResult<T> {
  data: T;
  usedFallback: boolean;
  model: string;
}

function getClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey || apiKey === "your-gemini-api-key-here") {
    return null;
  }
  return new GoogleGenAI({ apiKey });
}

export async function callGeminiJson<T>(
  options: GeminiJsonCallOptions<T>
): Promise<GeminiJsonResult<T>> {
  const model = process.env.GEMINI_MODEL?.trim() || DEFAULT_GEMINI_MODEL;
  const client = getClient();

  // If no API key is configured yet, fall back immediately without crashing the demo
  if (!client) {
    return {
      data: options.fallback(),
      usedFallback: true,
      model,
    };
  }

  const parts: Part[] = [{ text: options.prompt }];
  if (
    options.imageBytes &&
    options.imageMimeType &&
    ["image/jpeg", "image/png", "image/webp"].includes(options.imageMimeType)
  ) {
    parts.push({
      inlineData: {
        data: options.imageBytes.toString("base64"),
        mimeType: options.imageMimeType,
      },
    });
  }

  for (let attempt = 1; attempt <= 2; attempt++) {
    try {
      const response = await client.models.generateContent({
        model,
        contents: parts,
        config: {
          responseMimeType: "application/json",
          responseJsonSchema: options.schema,
          temperature: 0.2,
        },
      });

      const raw = response.text?.trim();
      if (!raw) {
        throw new Error("Empty Gemini JSON response");
      }

      const parsed = JSON.parse(raw) as T;
      return {
        data: parsed,
        usedFallback: false,
        model,
      };
    } catch (error) {
      console.warn(
        `[Sleuth Gemini] Attempt ${attempt}/2 failed for model ${model}:`,
        error instanceof Error ? error.message : error
      );
      if (attempt === 1) {
        await new Promise((r) => setTimeout(r, 350));
      }
    }
  }

  return {
    data: options.fallback(),
    usedFallback: true,
    model,
  };
}
