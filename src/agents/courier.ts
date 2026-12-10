// COURIER AGENT: coordinates handover once ownership is verified.
// Picks a midpoint campus handover desk, generates a pickup code, sends
// in-app notifications + simulated Email/WhatsApp outbox messages, and tracks status.

import crypto from "node:crypto";
import { db } from "@/lib/db";
import { suggestHandoverZone } from "@/lib/campus";
import { callGeminiJson } from "@/lib/gemini";
import type { CourierOutput } from "./types";

const COURIER_MSG_SCHEMA = {
  type: "object",
  properties: {
    ownerNote: { type: "string" },
    finderNote: { type: "string" },
  },
  required: ["ownerNote", "finderNote"],
};

function generatePickupCode(): string {
  const alphabet = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  let code = "SL-";
  const bytes = crypto.randomBytes(4);
  for (let i = 0; i < 4; i++) {
    code += alphabet[bytes[i] % alphabet.length];
  }
  return code;
}

export async function runCourierDispatch(matchId: string): Promise<CourierOutput> {
  const match = await db.match.findUnique({
    where: { id: matchId },
    include: {
      lostItem: { include: { reporter: true } },
      foundItem: { include: { reporter: true } },
    },
  });

  if (!match) {
    throw new Error("Match not found for Courier dispatch.");
  }

  // Prevent duplicate dispatches if Courier already ran for this match
  if (match.pickupCode && match.handoverZone) {
    return {
      pickupCode: match.pickupCode,
      handoverZone: match.handoverZone,
      handoverSpot: match.handoverZone,
      notificationsSent: 0,
      outboxMessagesSent: 0,
    };
  }

  const midpoint = suggestHandoverZone(match.lostItem.zone, match.foundItem.zone);
  const pickupCode = generatePickupCode();
  const owner = match.lostItem.reporter;
  const finder = match.foundItem.reporter;

  const fallbackNotes = () => ({
    ownerNote: `Great news ${owner.name}! Your ownership of "${match.lostItem.title}" is verified. Meet ${finder.name} at ${midpoint.handoverSpot} (${midpoint.name}) and show pickup code ${pickupCode}.`,
    finderNote: `Hi ${finder.name}, the true owner (${owner.name}) verified "${match.foundItem.title}". Please hand it over at ${midpoint.handoverSpot} (${midpoint.name}) after confirming pickup code ${pickupCode}.`,
  });

  const aiNotes = await callGeminiJson<{ ownerNote: string; finderNote: string }>({
    prompt: [
      "You are COURIER, the campus Lost & Found handover coordinator.",
      "Write two friendly, concise 2-sentence handover instructions (one for the item owner, one for the finder).",
      `Item: ${match.lostItem.title}`,
      `Owner Name: ${owner.name}`,
      `Finder Name: ${finder.name}`,
      `Meeting Spot: ${midpoint.handoverSpot} (${midpoint.name})`,
      `Pickup Code: ${pickupCode}`,
    ].join("\n"),
    schema: COURIER_MSG_SCHEMA,
    fallback: fallbackNotes,
  });

  const ownerNote = aiNotes.data.ownerNote?.trim() || fallbackNotes().ownerNote;
  const finderNote = aiNotes.data.finderNote?.trim() || fallbackNotes().finderNote;

  await db.match.update({
    where: { id: match.id },
    data: {
      pickupCode,
      handoverZone: midpoint.handoverSpot,
    },
  });

  // In-app notifications for both parties
  await db.notification.createMany({
    data: [
      {
        userId: owner.id,
        itemId: match.lostItem.id,
        title: `Match Verified — Pickup Code ${pickupCode}`,
        message: ownerNote,
      },
      {
        userId: finder.id,
        itemId: match.foundItem.id,
        title: `Owner Verified — Handover at ${midpoint.name}`,
        message: finderNote,
      },
    ],
  });

  // Simulated Email + WhatsApp Outbox dispatches for both parties
  await db.outboxMessage.createMany({
    data: [
      {
        recipientName: owner.name,
        channel: "email",
        destination: owner.email,
        subject: `[Sleuth] Verified Match & Pickup Code ${pickupCode}`,
        body: `${ownerNote}\n\nHandover Spot: ${midpoint.handoverSpot}\nPickup Code: ${pickupCode}`,
        itemId: match.lostItem.id,
      },
      {
        recipientName: owner.name,
        channel: "whatsapp",
        destination: owner.phone,
        subject: `Sleuth Alert: Pickup Code ${pickupCode}`,
        body: `SLEUTH CAMPUS ALERT: ${ownerNote}`,
        itemId: match.lostItem.id,
      },
      {
        recipientName: finder.name,
        channel: "email",
        destination: finder.email,
        subject: `[Sleuth] Owner Verified for "${match.foundItem.title}"`,
        body: `${finderNote}\n\nHandover Spot: ${midpoint.handoverSpot}\nExpected Pickup Code: ${pickupCode}`,
        itemId: match.foundItem.id,
      },
      {
        recipientName: finder.name,
        channel: "whatsapp",
        destination: finder.phone,
        subject: `Sleuth Alert: Handover at ${midpoint.name}`,
        body: `SLEUTH CAMPUS ALERT: ${finderNote}`,
        itemId: match.foundItem.id,
      },
    ],
  });

  await db.caseEvent.create({
    data: {
      itemId: match.lostItem.id,
      matchId: match.id,
      agent: "COURIER",
      action: "HANDOVER_DISPATCHED",
      summary: `Courier generated pickup code ${pickupCode}, suggested ${midpoint.handoverSpot} (midpoint between ${match.lostItem.zone} & ${match.foundItem.zone}), and sent Email + WhatsApp alerts to ${owner.name} and ${finder.name}.`,
      detailsJson: JSON.stringify({
        pickupCode,
        handoverZone: midpoint.name,
        handoverSpot: midpoint.handoverSpot,
      }),
    },
  });

  return {
    pickupCode,
    handoverZone: midpoint.name,
    handoverSpot: midpoint.handoverSpot,
    notificationsSent: 2,
    outboxMessagesSent: 4,
  };
}

export async function advanceHandoverStatus(
  matchId: string,
  nextStatus: "handed_over" | "closed",
  enteredCode?: string
) {
  const match = await db.match.findUnique({
    where: { id: matchId },
    include: {
      lostItem: { include: { reporter: true } },
      foundItem: { include: { reporter: true } },
    },
  });

  if (!match) {
    throw new Error("Match not found.");
  }

  if (nextStatus === "handed_over") {
    if (match.status !== "verified") {
      throw new Error("Match must be verified before marking handed over.");
    }
    if (
      enteredCode &&
      match.pickupCode &&
      enteredCode.trim().toUpperCase() !== match.pickupCode.toUpperCase()
    ) {
      throw new Error(
        `Pickup code mismatch. Expected ${match.pickupCode} from the owner's alert.`
      );
    }

    await db.match.update({
      where: { id: match.id },
      data: { status: "handed_over" },
    });
    await db.item.updateMany({
      where: { id: { in: [match.lostItemId, match.foundItemId] } },
      data: { status: "handed_over" },
    });

    await db.notification.create({
      data: {
        userId: match.lostItem.reporterId,
        itemId: match.lostItemId,
        title: `Item Handed Over (${match.pickupCode ?? "Confirmed"})`,
        message: `"${match.lostItem.title}" was marked handed over at ${match.handoverZone ?? "campus desk"}. Please confirm receipt to close the case.`,
      },
    });

    await db.caseEvent.create({
      data: {
        itemId: match.lostItemId,
        matchId: match.id,
        agent: "COURIER",
        action: "ITEM_HANDED_OVER",
        summary: `Courier confirmed physical handover at ${match.handoverZone ?? "campus desk"} using pickup code ${match.pickupCode ?? "verified"}.`,
      },
    });

    return { status: "handed_over" };
  }

  // Closing the case
  if (match.status !== "handed_over" && match.status !== "verified") {
    throw new Error("Item must be handed over before closing the case.");
  }

  await db.match.update({
    where: { id: match.id },
    data: { status: "closed" },
  });
  await db.item.updateMany({
    where: { id: { in: [match.lostItemId, match.foundItemId] } },
    data: { status: "closed" },
  });

  await db.caseEvent.create({
    data: {
      itemId: match.lostItemId,
      matchId: match.id,
      agent: "COURIER",
      action: "CASE_CLOSED",
      summary: `Case closed! "${match.lostItem.title}" was successfully recovered by ${match.lostItem.reporter.name}.`,
    },
  });

  return { status: "closed" };
}
