"use client";

import { useState, useEffect, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { Upload, Sparkles, Lock, AlertCircle, Loader2 } from "lucide-react";
import { ZONE_NAMES } from "@/lib/campus";

interface ReportFormProps {
  type: "lost" | "found";
  activeUserName: string;
}

function getLocalIsoNow(): string {
  return new Date(Date.now() - new Date().getTimezoneOffset() * 60000)
    .toISOString()
    .slice(0, 16);
}

export function ReportForm({ type, activeUserName }: ReportFormProps) {
  const router = useRouter();
  const isLost = type === "lost";

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [zone, setZone] = useState("Library");
  const [occurredAt, setOccurredAt] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => {
      setOccurredAt((prev) => prev || getLocalIsoNow());
    }, 0);
    return () => clearTimeout(timer);
  }, []);

  function fillDemoSample() {
    if (isLost) {
      setTitle("Black Logitech MX Master 3S Mouse");
      setDescription(
        "Lost my matte black ergonomic wireless mouse near the third-floor coding tables. Has a tiny silver scratch near the thumb wheel and a small blue 'IEEE' sticker on the bottom."
      );
      setZone("Block C");
    } else {
      setTitle("Matte Black Wireless Ergonomic Mouse");
      setDescription(
        "Found a black wireless mouse plugged with a USB-C receiver near Block C lab exit. Noticeable scratch beside the side scroll wheel and a small blue IEEE sticker underneath."
      );
      setZone("Library");
    }
  }

  function handleFileChange(selected: File | null) {
    setError(null);
    if (!selected) {
      setFile(null);
      setPreviewUrl(null);
      return;
    }

    const allowed = ["image/jpeg", "image/png", "image/webp"];
    if (!allowed.includes(selected.type)) {
      setError("Please choose a JPG, PNG, or WebP image.");
      return;
    }
    if (selected.size > 5 * 1024 * 1024) {
      setError("Image file must be 5 MB or smaller.");
      return;
    }

    setFile(selected);
    setPreviewUrl(URL.createObjectURL(selected));
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setIsSubmitting(true);

    try {
      const formData = new FormData();
      formData.append("type", type);
      formData.append("title", title);
      formData.append("description", description);
      formData.append("zone", zone);
      formData.append(
        "occurredAt",
        occurredAt ? new Date(occurredAt).toISOString() : new Date().toISOString()
      );
      if (file) {
        formData.append("image", file);
      }

      const res = await fetch("/api/items", {
        method: "POST",
        body: formData,
      });

      const payload = (await res.json()) as {
        error?: string;
        item?: { id: string };
      };

      if (!res.ok || !payload.item) {
        setError(payload.error ?? "Something went wrong submitting your report.");
        setIsSubmitting(false);
        return;
      }

      router.push(`/case/${payload.item.id}`);
      router.refresh();
    } catch {
      setError("Network error while contacting Scout agent. Please try again.");
      setIsSubmitting(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[var(--border)] bg-[#f8fafc] px-4 py-3 text-xs text-[var(--muted)]">
        <span>
          Filing as <strong className="text-[var(--ink)]">{activeUserName}</strong>{" "}
          (switch anytime in header)
        </span>
        <button
          type="button"
          onClick={fillDemoSample}
          className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--border)] bg-[var(--card)] px-3 py-1.5 text-xs font-semibold text-[var(--ink)] shadow-[var(--card-shadow)] hover:border-slate-300 transition-all duration-150 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1e293b]/20"
        >
          <Sparkles className="h-3.5 w-3.5 text-[var(--ink-strong)]" /> Fill Sample
        </button>
      </div>

      {error ? (
        <div className="flex items-center gap-2 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs text-rose-800">
          <AlertCircle className="h-4 w-4 text-rose-600 shrink-0" />
          <span>{error}</span>
        </div>
      ) : null}

      <div className="space-y-1.5">
        <label className="block text-xs font-semibold uppercase tracking-wide text-[var(--muted)]">
          Item Name / Headline *
        </label>
        <input
          type="text"
          required
          minLength={3}
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder={
            isLost
              ? "e.g., Black Sony WH-1000XM4 Headphones"
              : "e.g., Teal Insulated Water Bottle"
          }
          className="sleuth-input w-full px-3.5 py-2.5 text-sm placeholder-[#64748b]"
        />
      </div>

      <div className="space-y-1.5">
        <label className="block text-xs font-semibold uppercase tracking-wide text-[var(--muted)]">
          Detailed Description &amp; Hidden Clues *
        </label>
        <textarea
          required
          minLength={10}
          rows={4}
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="Describe brand, color, scratches, stickers, items inside pockets, lock-screen notes, or initials. Scout locks private clues on the server for ownership verification."
          className="sleuth-input w-full px-3.5 py-2.5 text-sm placeholder-[#64748b]"
        />
        <p className="flex items-center gap-1.5 text-xs text-[var(--muted)]">
          <Lock className="h-3.5 w-3.5" />
          Secret clues extracted by Scout are NEVER shown publicly.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-1.5">
          <label className="block text-xs font-semibold uppercase tracking-wide text-[var(--muted)]">
            Campus Zone *
          </label>
          <select
            value={zone}
            onChange={(e) => setZone(e.target.value)}
            className="sleuth-input w-full px-3.5 py-2.5 text-sm"
          >
            {ZONE_NAMES.map((z) => (
              <option key={z} value={z}>
                {z}
              </option>
            ))}
          </select>
        </div>

        <div className="space-y-1.5">
          <label className="block text-xs font-semibold uppercase tracking-wide text-[var(--muted)]">
            {isLost ? "When Was It Lost?" : "When Was It Found?"} *
          </label>
          <input
            type="datetime-local"
            required
            value={occurredAt}
            onChange={(e) => setOccurredAt(e.target.value)}
            className="sleuth-input w-full px-3.5 py-2.5 text-sm"
          />
        </div>
      </div>

      <div className="space-y-1.5">
        <label className="block text-xs font-semibold uppercase tracking-wide text-[var(--muted)]">
          Photo (Optional — JPG, PNG, WebP up to 5 MB)
        </label>
        <label className="flex cursor-pointer flex-col items-center justify-center rounded-xl border border-dashed border-slate-300 bg-[#f8fafc] p-6 text-center hover:border-[var(--ink-strong)] transition-colors duration-150">
          {previewUrl ? (
            <div className="space-y-2">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={previewUrl}
                alt="Upload preview"
                className="mx-auto max-h-44 rounded-xl object-contain"
              />
              <span className="block text-xs text-[var(--ink)]">
                {file?.name} — click to replace
              </span>
            </div>
          ) : (
            <div className="space-y-1.5">
              <Upload className="mx-auto h-6 w-6 text-[var(--muted)]" />
              <p className="text-xs font-medium text-[var(--ink)]">
                Click to upload a photo for Scout Vision analysis
              </p>
              <p className="text-xs text-[var(--muted)]">
                Or submit without a photo to analyze from text description
              </p>
            </div>
          )}
          <input
            type="file"
            accept="image/jpeg,image/png,image/webp"
            className="hidden"
            onChange={(e) => handleFileChange(e.target.files?.[0] ?? null)}
          />
        </label>
      </div>

      <button
        type="submit"
        disabled={isSubmitting}
        className="w-full inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-[var(--ink-strong)] px-5 text-sm font-semibold text-white hover:bg-[#0f172a] transition-all duration-150 disabled:opacity-60 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1e293b]/20"
      >
        {isSubmitting ? (
          <>
            <Loader2 className="h-4 w-4 animate-spin" />
            Scout AI is inspecting report &amp; locking secret clues...
          </>
        ) : (
          <>Submit {isLost ? "Lost" : "Found"} Report to Scout</>
        )}
      </button>
    </form>
  );
}
