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
  Package,
} from "lucide-react";

interface ItemImageProps {
  src?: string | null;
  category: string;
  type: "lost" | "found";
  className?: string;
}

function CategoryIcon({ category, className }: { category: string; className?: string }) {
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

export function ItemImage({ src, category, type, className = "" }: ItemImageProps) {
  const isDefaultPlaceholder =
    !src ||
    src.endsWith("/default-lost.svg") ||
    src.endsWith("/default-found.svg");
  const [failed, setFailed] = useState(false);

  const gradientClass =
    type === "lost"
      ? "bg-gradient-to-br from-[#191826] via-[#13192c] to-[#261c12]"
      : "bg-gradient-to-br from-[#0e1d24] via-[#111c2d] to-[#102822]";
  const iconTone = type === "lost" ? "text-amber-400/80" : "text-emerald-400/80";

  if (isDefaultPlaceholder || failed) {
    return (
      <div
        className={`relative aspect-[4/3] w-full overflow-hidden flex items-center justify-center ${gradientClass} ${className}`}
        aria-hidden="true"
      >
        <div className="flex h-24 w-24 items-center justify-center rounded-full bg-white/[0.04]">
          <CategoryIcon category={category} className={`h-12 w-12 ${iconTone}`} />
        </div>
      </div>
    );
  }

  return (
    <div
      className={`relative aspect-[4/3] w-full overflow-hidden bg-slate-900 ${className}`}
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={src}
        alt=""
        onError={() => setFailed(true)}
        className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
      />
    </div>
  );
}
