"use client";

import { useState } from "react";
import {
  Headphones,
  Droplets,
  Wallet,
  Briefcase,
  KeyRound,
  BookOpen,
  Glasses,
  Umbrella,
  Plug,
  Calculator,
  Package,
} from "lucide-react";

interface ItemImageProps {
  src?: string | null;
  category: string;
  title?: string;
  type: "lost" | "found";
  className?: string;
}

function CategoryIcon({
  category,
  title = "",
  className,
}: {
  category: string;
  title?: string;
  className?: string;
}) {
  const t = title.toLowerCase();
  if (t.includes("umbrella")) return <Umbrella className={className} />;
  if (t.includes("charger") || t.includes("plug")) return <Plug className={className} />;
  if (t.includes("calculator")) return <Calculator className={className} />;

  switch (category.toLowerCase()) {
    case "electronics":
      return <Headphones className={className} />;
    case "bottle":
      return <Droplets className={className} />;
    case "wallet":
      return <Wallet className={className} />;
    case "bag":
      return <Briefcase className={className} />;
    case "keys":
      return <KeyRound className={className} />;
    case "stationery":
      return <BookOpen className={className} />;
    case "accessories":
      return <Glasses className={className} />;
    default:
      return <Package className={className} />;
  }
}

export function ItemImage({
  src,
  category,
  title,
  type,
  className = "",
}: ItemImageProps) {
  const isPlaceholder =
    !src || (src.startsWith("/uploads/seed/") && src.endsWith(".svg"));
  const [failed, setFailed] = useState(false);

  const tintBg =
    type === "lost" ? "bg-[var(--lost-tint)]" : "bg-[var(--found-tint)]";
  const iconTone =
    type === "lost" ? "text-[var(--lost-text)]" : "text-[var(--found-text)]";

  if (isPlaceholder || failed) {
    return (
      <div
        className={`relative aspect-[16/10] w-full overflow-hidden flex items-center justify-center ${tintBg} ${className}`}
        aria-hidden="true"
      >
        <div className="flex h-14 w-14 items-center justify-center rounded-full border border-[var(--border)] bg-[var(--card)] shadow-[var(--card-shadow)]">
          <CategoryIcon
            category={category}
            title={title}
            className={`h-7 w-7 ${iconTone}`}
          />
        </div>
      </div>
    );
  }

  return (
    <div
      className={`relative aspect-[16/10] w-full overflow-hidden ${tintBg} ${className}`}
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={src}
        alt=""
        onError={() => setFailed(true)}
        className="h-full w-full object-cover"
      />
    </div>
  );
}
