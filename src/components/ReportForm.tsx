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
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-white/[0.08] bg-white/[0.03] px-4 py-3 text-xs text-slate-300">
        <span>
          Filing as <strong className="text-white">{activeUserName}</strong>{" "}
          (switch anytime in header)
        </span>
        <button
          type="button"
          onClick={fillDemoSample}
          className="inline-flex items-center gap-1.5 rounded-xl border border-white/[0.12] bg-white/[0.06] px-3 py-1.5 text-xs font-semibold text-slate-200 hover:bg-white/[0.12] cursor-pointer"
        >
          <Sparkles className="h-3.5 w-3.5 text-sky-400" /> Fill Sample
        </button>
      </div>

      {error ? (
        <div className="flex items-center gap-2 rounded-xl border border-rose-500/40 bg-rose-500/10 px-4 py-3 text-xs text-rose-200">
          <AlertCircle className="h-4 w-4 text-rose-400 shrink-0" />
          <span>{error}</span>
        </div>
      ) : null}

      <div className="space-y-2">
        <label className="block text-xs font-semibold uppercase tracking-wide text-slate-300">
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
          className="w-full rounded-xl border border-white/[0.10] bg-slate-950/70 px-3.5 py-2.5 text-sm text-white placeholder-slate-400 focus:border-sky-400 focus:outline-none"
        />
      </div>

      <div className="space-y-2">
        <label className="block text-xs font-semibold uppercase tracking-wide text-slate-300">
          Detailed Description &amp; Hidden Clues *
        </label>
        <textarea
          required
          minLength={10}
          rows={4}
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="Describe brand, color, scratches, stickers, items inside pockets, lock-screen notes, or initials. Scout locks private clues on the server for ownership verification."
          className="w-full rounded-xl border border-white/[0.10] bg-slate-950/70 px-3.5 py-2.5 text-sm text-white placeholder-slate-400 focus:border-sky-400 focus:outline-none"
        />
        <p className="flex items-center gap-1.5 text-xs text-slate-400">
          <Lock className="h-3.5 w-3.5 text-slate-300" />
          Secret clues extracted by Scout are NEVER shown publicly.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-2">
          <label className="block text-xs font-semibold uppercase tracking-wide text-slate-300">
            Campus Zone *
          </label>
          <select
            value={zone}
            onChange={(e) => setZone(e.target.value)}
            className="w-full rounded-xl border border-white/[0.10] bg-slate-950/70 px-3.5 py-2.5 text-sm text-white focus:border-sky-400 focus:outline-none"
          >
            {ZONE_NAMES.map((z) => (
              <option key={z} value={z} className="bg-slate-900">
                {z}
              </option>
            ))}
          </select>
        </div>

        <div className="space-y-2">
          <label className="block text-xs font-semibold uppercase tracking-wide text-slate-300">
            {isLost ? "When Was It Lost?" : "When Was It Found?"} *
          </label>
          <input
            type="datetime-local"
            required
            value={occurredAt}
            onChange={(e) => setOccurredAt(e.target.value)}
            className="w-full rounded-xl border border-white/[0.10] bg-slate-950/70 px-3.5 py-2.5 text-sm text-white focus:border-sky-400 focus:outline-none"
          />
        </div>
      </div>

      <div className="space-y-2">
        <label className="block text-xs font-semibold uppercase tracking-wide text-slate-300">
          Photo (Optional — JPG, PNG, WebP up to 5 MB)
        </label>
        <label className="flex cursor-pointer flex-col items-center justify-center rounded-2xl border border-white/[0.10] bg-white/[0.02] p-6 text-center hover:border-white/25 transition-colors">
          {previewUrl ? (
            <div className="space-y-2">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={previewUrl}
                alt="Upload preview"
                className="mx-auto max-h-44 rounded-xl object-contain"
              />
              <span className="block text-xs text-slate-200">
                {file?.name} — click to replace
              </span>
            </div>
          ) : (
            <div className="space-y-2">
              <Upload className="mx-auto h-6 w-6 text-slate-300" />
              <p className="text-xs font-medium text-slate-200">
                Click to upload a photo for Scout Vision analysis
              </p>
              <p className="text-xs text-slate-400">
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
        className={`w-full inline-flex h-11 items-center justify-center gap-2 rounded-xl px-5 text-sm font-semibold transition-colors disabled:opacity-60 cursor-pointer ${
          isLost
            ? "bg-amber-500 text-slate-950 hover:bg-amber-400"
            : "bg-emerald-500 text-slate-950 hover:bg-emerald-400"
        }`}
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
