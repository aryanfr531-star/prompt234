// Strips server-only fields (like hiddenDetails) before any Item reaches the browser.

import type { Item, User } from "@prisma/client";

export interface PublicItem {
  id: string;
  type: "lost" | "found";
  title: string;
  description: string;
  imageUrl: string;
  zone: string;
  occurredAt: string;
  status: string;
  category: string;
  brand: string;
  color: string;
  material: string;
  size: string;
  distinctiveMarks: string;
  condition: string;
  reporterId: string;
  reporterName?: string;
  createdAt: string;
}

export function toPublicItem(
  item: Item & { reporter?: Pick<User, "id" | "name"> | null }
): PublicItem {
  return {
    id: item.id,
    type: item.type === "found" ? "found" : "lost",
    title: item.title,
    description: item.description,
    imageUrl: item.imageUrl,
    zone: item.zone,
    occurredAt: item.occurredAt.toISOString(),
    status: item.status,
    category: item.category,
    brand: item.brand,
    color: item.color,
    material: item.material,
    size: item.size,
    distinctiveMarks: item.distinctiveMarks,
    condition: item.condition,
    reporterId: item.reporterId,
    reporterName: item.reporter?.name,
    createdAt: item.createdAt.toISOString(),
  };
}
