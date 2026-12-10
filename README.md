# Sleuth — The Campus Lost & Found Detective

An AI-powered Lost & Found platform built for **PromptWars** using **Next.js (App Router)**, **TypeScript**, **Tailwind CSS**, **Prisma + SQLite**, and **Google Gemini (`@google/genai`)**.

## Live Deployment

- **Live URL:** https://sleuth-campus.vercel.app
- **GitHub Repository:** https://github.com/aryanfr531-star/prompt234

> **Note on Vercel serverless mode:** Because Sleuth uses a local SQLite file (`prisma/dev.db`) and saves new uploads to `/public/uploads`, the Vercel deployment ships pre-seeded with the campus dataset so pages load cleanly, while **Run Demo** and newly uploaded photos/reports only live ephemerally in that serverless instance (`/tmp`) unless upgraded to a hosted Postgres database and cloud object storage. If visitors outside your Vercel team see a Vercel login gate, you can turn off Vercel Authentication under **Project Settings -> Deployment Protection** in your Vercel dashboard.

## How the 4-Agent Pipeline Works
1. **Scout (`src/agents/scout.ts`)** — Inspects uploaded photos and descriptions, extracts structured attributes (`category`, `brand`, `color`, `material`, `size`, `condition`), and locks secret `hiddenDetails` strictly on the server (never sent to the browser).
2. **Matcher (`src/agents/matcher.ts`)** — Scores opposite-type open items (`50%` visual/attributes + `20%` text + `15%` time plausibility + `15%` campus zone distance), returns top matches, and logs rejected decoys to the timeline.
3. **Interrogator (`src/agents/interrogator.ts`)** — Generates 3 non-leaking questions from the found item's secret `hiddenDetails`, grades claimant answers (`verified` / `needs_more` / `rejected`), and enforces a max-2-attempt manual review limit.
4. **Courier (`src/agents/courier.ts`)** — Generates a pickup code (`SL-XXXX`), suggests a midpoint campus handover desk, dispatches in-app alerts + simulated Email/WhatsApp messages, and tracks `reported -> matched -> verified -> handed_over -> closed`.

*(Every Gemini call retries once and automatically falls back to deterministic keyword heuristics if `GEMINI_API_KEY` is blank or offline, so demos never crash.)*

---

## 5-Step Setup

1. **Install dependencies:**
   ```powershell
   npm.cmd install
   ```
2. **Add your Gemini API key (optional — heuristic fallback works even without a key):**
   Open `.env.local` and paste your Google AI Studio key:
   ```env
   GEMINI_API_KEY="your-key-here"
   GEMINI_MODEL="gemini-3.8-flash"
   ```
3. **Create the local SQLite database (`prisma/dev.db`):**
   ```powershell
   npx.cmd prisma db push
   ```
4. **Seed the 16 demo campus cases (8 lost, 8 found, 3 true matches, 2 decoys):**
   ```powershell
   npm.cmd run seed
   ```
5. **Start the app & run the 1-click demo:**
   ```powershell
   npm.cmd run dev
   ```
   Open [http://localhost:3000](http://localhost:3000) and click **Run Demo Pipeline**!

---

## 2-Minute Live Demo Script
1. Click **Run Demo Pipeline** on `/` — resets to the 16 seed cases, runs Matcher on all 3 pairs (showing decoy rejections!), and runs Interrogator + Courier end-to-end on Rahul's Lenovo charger.
2. Open **Inspect Verified Case** (`/case/lost-lenovo-charger`) to show the 5-step Status Tracker, Pickup Code, Handover Desk, and full 4-agent **Case File Timeline**.
3. Open **Simulated Outbox** (`/outbox`) and **Alerts** (`/notifications`) while switching Demo Users (`Rahul` / `Ananya`).
4. Open `/case/lost-sony-headphones` (Aryan's Sony headphones) to show the **boAt Rockerz decoy rejected** in the timeline and run a live **Verify Ownership** quiz!

## Seed Photos & Remaining Images
Real 4:3 demo item photos live in `public/seed/` (12 generated photos are included; [prisma/seed.ts](prisma/seed.ts) automatically uses `/seed/<item-id>.jpg` whenever present and falls back to `/uploads/seed/*.svg` icon placeholders otherwise). Drop `.jpg` photos for the remaining 4 items (`found-sony-headphones.jpg`, `found-teal-bottle.jpg`, `found-lenovo-charger.jpg`, `found-hostel-keys.jpg`) into `public/seed/` and re-run `npm run seed` to attach them too.
