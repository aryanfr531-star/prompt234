import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getActiveDemoUser } from "@/lib/active-user";
import { saveUploadedImage } from "@/lib/uploads";
import { toPublicItem } from "@/lib/serializers";
import { ZONE_NAMES } from "@/lib/campus";
import { runScoutAgent } from "@/agents/scout";
import { runMatcherAgent } from "@/agents/matcher";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const type = searchParams.get("type");
  const where = type === "lost" || type === "found" ? { type } : {};

  const items = await db.item.findMany({
    where,
    orderBy: { createdAt: "desc" },
    include: { reporter: { select: { id: true, name: true } } },
  });

  // Always strip hiddenDetails before returning to browser
  return NextResponse.json({ items: items.map(toPublicItem) });
}

export async function POST(request: Request) {
  try {
    const formData = await request.formData();
    const rawType = String(formData.get("type") ?? "").trim();
    const title = String(formData.get("title") ?? "").trim();
    const description = String(formData.get("description") ?? "").trim();
    const zone = String(formData.get("zone") ?? "").trim();
    const occurredAtRaw = String(formData.get("occurredAt") ?? "").trim();
    const imageFile = formData.get("image");

    if (rawType !== "lost" && rawType !== "found") {
      return NextResponse.json({ error: "Invalid report type." }, { status: 400 });
    }
    if (title.length < 3 || description.length < 10) {
      return NextResponse.json(
        { error: "Please enter a clear title (3+ chars) and description (10+ chars)." },
        { status: 400 }
      );
    }
    if (!ZONE_NAMES.includes(zone)) {
      return NextResponse.json({ error: "Please select a valid campus zone." }, { status: 400 });
    }

    const occurredAt = occurredAtRaw ? new Date(occurredAtRaw) : new Date();
    if (Number.isNaN(occurredAt.getTime())) {
      return NextResponse.json({ error: "Invalid date/time provided." }, { status: 400 });
    }

    let imageUrl =
      rawType === "lost"
        ? "/uploads/seed/default-lost.svg"
        : "/uploads/seed/default-found.svg";
    let diskPath: string | undefined;
    let imageMimeType: string | undefined;

    if (imageFile instanceof File && imageFile.size > 0) {
      const saved = await saveUploadedImage(imageFile);
      imageUrl = saved.publicUrl;
      diskPath = saved.diskPath;
      imageMimeType = saved.mimeType;
    }

    const activeUser = await getActiveDemoUser();

    // Run SCOUT agent on server (extracts attributes + secret hiddenDetails)
    const scout = await runScoutAgent({
      type: rawType,
      title,
      description,
      zone,
      occurredAt: occurredAt.toISOString(),
      imagePath: diskPath,
      imageMimeType,
    });

    const created = await db.item.create({
      data: {
        type: rawType,
        title,
        description,
        imageUrl,
        zone,
        occurredAt,
        status: "reported",
        category: scout.category,
        brand: scout.brand,
        color: scout.color,
        material: scout.material,
        size: scout.size,
        distinctiveMarks: scout.distinctiveMarks,
        condition: scout.condition,
        hiddenDetails: JSON.stringify(scout.hiddenDetails),
        reporterId: activeUser.id,
      },
      include: { reporter: { select: { id: true, name: true } } },
    });

    await db.caseEvent.create({
      data: {
        itemId: created.id,
        agent: "SCOUT",
        action: "INTAKE_COMPLETE",
        summary: `Scout (${scout.usedFallback ? "heuristic fallback" : "Gemini Vision"}) extracted ${scout.category} • ${scout.brand} • ${scout.color} and locked ${scout.hiddenDetails.length} secret ownership clue(s) on server.`,
        detailsJson: JSON.stringify({
          category: scout.category,
          brand: scout.brand,
          color: scout.color,
          material: scout.material,
          size: scout.size,
          condition: scout.condition,
          hiddenCluesCount: scout.hiddenDetails.length,
          usedFallback: scout.usedFallback,
        }),
      },
    });

    // Automatically trigger MATCHER on the new item (non-blocking if anything warns)
    let matchesFound = 0;
    try {
      const matchReport = await runMatcherAgent(created.id);
      matchesFound = matchReport.matchesCreated.length;
    } catch (matchErr) {
      console.warn("[Sleuth] Matcher post-intake error:", matchErr);
    }

    return NextResponse.json(
      {
        item: toPublicItem(created),
        scoutMeta: {
          hiddenCluesLocked: scout.hiddenDetails.length,
          usedFallback: scout.usedFallback,
          matchesFound,
        },
      },
      { status: 201 }
    );
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Failed to submit report.";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
