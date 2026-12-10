/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "motion/react";
import { ScanSearch, Check, ArrowRight } from "lucide-react";

export interface Reach {
  tag: string;
  tc: "caution" | "route" | "plain";
  signal: string;
  lab: string;
  line: string;
  rtag: string;
  rc: "caution" | "route" | "plain";
  reply: string;
}

export interface SleuthCrowdHeroProps {
  kicker?: string;
  headline?: [string, string];
  lead?: string;
  data?: Reach[];
}

const PEEPS = [
  "/hero/peeps/01.svg",
  "/hero/peeps/02.svg",
  "/hero/peeps/03.svg",
  "/hero/peeps/04.svg",
  "/hero/peeps/05.svg",
  "/hero/peeps/06.svg",
  "/hero/peeps/07.svg",
  "/hero/peeps/08.svg",
  "/hero/peeps/09.svg",
  "/hero/peeps/10.svg",
  "/hero/peeps/11.svg",
  "/hero/peeps/12.svg",
  "/hero/peeps/13.svg",
  "/hero/peeps/14.svg",
  "/hero/peeps/15.svg",
  "/hero/peeps/16.svg",
  "/hero/peeps/17.svg",
  "/hero/peeps/18.svg",
  "/hero/peeps/19.svg",
  "/hero/peeps/20.svg",
];

const DEFAULT_DATA: Reach[] = [
  {
    tag: "Lost",
    tc: "caution",
    signal: "Maroon notebook lost near Block C",
    lab: "Scout · Reading photo",
    line: "Maroon spiral, ‘Classmate’, Data Structures —",
    rtag: "Verified",
    rc: "route",
    reply: "There’s a coffee stain on the back cover.",
  },
  {
    tag: "Found",
    tc: "route",
    signal: "Black umbrella found at Admin Block",
    lab: "Matcher · 91% match",
    line: "same brand, same zone, 40 min apart",
    rtag: "Verified",
    rc: "route",
    reply: "It has a red thread on the handle.",
  },
  {
    tag: "Lost",
    tc: "caution",
    signal: "AirPods case lost in the Library",
    lab: "Interrogator · 3 questions",
    line: "Which sticker is on the lid?",
    rtag: "Claimed",
    rc: "plain",
    reply: "A small blue star sticker.",
  },
  {
    tag: "Found",
    tc: "route",
    signal: "Silver keychain found near Canteen",
    lab: "Courier · Notifying owner",
    line: "Pickup code sent, meet at Main Gate —",
    rtag: "Recovered",
    rc: "route",
    reply: "Got it, thank you!",
  },
];

// Coupled vertical coordinates: beacon top 414 (BY 444 - 30), compose top 488, crowd top 540 (BH 360)
const BY = 444;
const BH = 360;
const TOP = 540;

interface CrowdSpot {
  x: number; // % across width
  bottom: number; // px from bottom of crowd box
  scale: number;
  z: number;
  src: string;
}

const CROWD_SPOTS: CrowdSpot[] = [
  { x: 6, bottom: 52, scale: 0.9, z: 2, src: PEEPS[0] },
  { x: 11, bottom: -6, scale: 1.04, z: 4, src: PEEPS[1] },
  { x: 16, bottom: 68, scale: 0.86, z: 1, src: PEEPS[2] },
  { x: 21, bottom: 8, scale: 1.0, z: 4, src: PEEPS[3] },
  { x: 26, bottom: 60, scale: 0.88, z: 2, src: PEEPS[4] },
  { x: 31, bottom: -8, scale: 1.06, z: 5, src: PEEPS[5] },
  { x: 36, bottom: 48, scale: 0.92, z: 2, src: PEEPS[6] },
  { x: 41, bottom: 2, scale: 1.02, z: 4, src: PEEPS[7] },
  { x: 46, bottom: 64, scale: 0.88, z: 1, src: PEEPS[8] },
  { x: 50, bottom: -10, scale: 1.08, z: 5, src: PEEPS[9] },
  { x: 55, bottom: 50, scale: 0.9, z: 2, src: PEEPS[10] },
  { x: 60, bottom: 0, scale: 1.02, z: 4, src: PEEPS[11] },
  { x: 65, bottom: 66, scale: 0.86, z: 1, src: PEEPS[12] },
  { x: 70, bottom: -8, scale: 1.06, z: 5, src: PEEPS[13] },
  { x: 75, bottom: 46, scale: 0.92, z: 2, src: PEEPS[14] },
  { x: 80, bottom: 6, scale: 1.0, z: 4, src: PEEPS[15] },
  { x: 85, bottom: 62, scale: 0.88, z: 1, src: PEEPS[16] },
  { x: 89, bottom: -4, scale: 1.04, z: 4, src: PEEPS[17] },
  { x: 93, bottom: 54, scale: 0.9, z: 2, src: PEEPS[18] },
  { x: 97, bottom: 6, scale: 0.96, z: 3, src: PEEPS[19] },
];

const SCENARIO_PAIRS: Array<[number, number]> = [
  [3, 13],
  [5, 15],
  [7, 17],
  [1, 11],
];

const SCOPED_CSS = `
.rch{--base:#fbf9f4;--c1:#f3d9a4;--c2:#e8dfc8;--c3:#cfe0f5;--c4:#f6ead2;--ac:30,41,59;--route2:#0f172a;--tint:#eef1f6;--rline:#f7e2b0;--route:rgb(var(--ac));--panel:#fff;--ink:#1f2933;--ink2:#475569;--muted:#64748b;position:relative;width:100%;height:900px;overflow:hidden;background:radial-gradient(1100px 520px at 14% 12%,var(--c1) 0%,transparent 62%),radial-gradient(960px 520px at 86% 14%,var(--c3) 0%,transparent 60%),radial-gradient(1000px 560px at 52% 92%,var(--c2) 0%,transparent 64%),var(--base);color:var(--ink);font-family:inherit}
.rch::after{content:"";position:absolute;left:0;right:0;bottom:0;height:120px;background:linear-gradient(to bottom,transparent,#fbf9f4);z-index:2;pointer-events:none}
.rch *{box-sizing:border-box}
.rch .hero{position:absolute;top:92px;left:0;right:0;z-index:12;max-width:1180px;margin:0 auto;padding:0 24px;text-align:center}
.rch .kicker{display:inline-flex;align-items:center;gap:8px;padding:6px 14px;border-radius:999px;background:rgba(255,255,255,.82);border:1px solid rgba(31,41,51,.12);font-family:ui-monospace,Menlo,monospace;font-size:12px;font-weight:600;letter-spacing:.04em;text-transform:uppercase;color:var(--ink2);backdrop-filter:blur(6px)}
.rch .kdot{width:7px;height:7px;border-radius:999px;background:#2e7d5b}
.rch h1{margin:18px 0 0;font-family:var(--font-serif),ui-serif,Georgia,serif;font-size:clamp(40px,4.6vw,68px);font-weight:600;letter-spacing:-0.03em;line-height:1.06;color:var(--ink)}
@media (min-width:1024px){.rch h1{white-space:nowrap}}
.rch .ph{position:relative;display:inline-block;z-index:1}
.rch .ph::after{content:"";position:absolute;left:-4px;right:-4px;bottom:5px;height:12px;border-radius:6px;z-index:-1;opacity:.85;transform:scaleX(.98);transition:transform .5s ease,opacity .4s ease}
.rch .ph.p1::after{background:var(--c1)}
.rch .ph.p2::after{background:var(--c3)}
.rch .ph.p2 em{font-style:italic;font-weight:600}
.rch .w{display:inline-block;margin-right:.26em}
.rch .ph .w:last-child{margin-right:0}
.rch .lead{max-width:600px;margin:16px auto 0;font-size:16px;line-height:1.5;color:var(--ink2)}
.rch .ctas{margin-top:24px;display:inline-flex;flex-wrap:wrap;justify-content:center;gap:12px}
.rch .btn{display:inline-flex;align-items:center;gap:8px;height:44px;padding:0 20px;border-radius:12px;font-size:14px;font-weight:600;text-decoration:none;transition:transform .18s ease,background-color .18s ease,box-shadow .18s ease}
.rch .btn.pri{background:var(--ink);color:#fff;box-shadow:0 8px 20px -8px rgba(15,23,42,.5)}
.rch .btn.pri:hover{background:#0f172a;transform:translateY(-1px)}
.rch .btn.sec{background:#fff;color:var(--ink);border:1px solid rgba(31,41,51,.18);box-shadow:0 4px 12px -6px rgba(15,23,42,.15)}
.rch .btn.sec:hover{background:var(--tint);transform:translateY(-1px)}
.rch .beacon{position:absolute;top:414px;left:50%;transform:translateX(-50%);z-index:10;display:flex;align-items:center;justify-content:center}
.rch .btile{position:relative;width:60px;height:60px;border-radius:18px;background:linear-gradient(145deg,var(--route),var(--route2));display:flex;align-items:center;justify-content:center;box-shadow:0 16px 32px -12px rgba(15,23,42,.45),0 0 0 6px rgba(255,255,255,.72)}
.rch .btile svg{width:27px;height:27px;color:#fff}
.rch .compose{position:absolute;top:488px;left:50%;transform:translateX(-50%);z-index:14;width:min(760px,calc(100% - 32px));display:flex;justify-content:center;pointer-events:none}
.rch .pill{display:inline-flex;align-items:center;gap:10px;max-width:100%;padding:8px 14px;border-radius:999px;background:rgba(255,255,255,.95);border:1px solid rgba(31,41,51,.12);box-shadow:0 12px 28px -12px rgba(15,23,42,.22);font-size:13px;color:var(--ink)}
.rch .tg{display:inline-flex;align-items:center;padding:2px 8px;border-radius:999px;font-family:ui-monospace,Menlo,monospace;font-size:11px;font-weight:700;text-transform:uppercase;letter-spacing:.03em;white-space:nowrap}
.rch .tg.caution{background:#fef3c7;color:#92400e;border:1px solid #f59e0b66}
.rch .tg.route{background:#dcfce7;color:#166534;border:1px solid #22c55e66}
.rch .tg.plain{background:#f1f5f9;color:#475569;border:1px solid #cbd5e1}
.rch .sig{font-weight:600;color:var(--ink);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.rch .lab{font-family:ui-monospace,Menlo,monospace;font-size:11px;color:var(--muted);white-space:nowrap}
.rch .crowd{position:absolute;top:540px;left:0;right:0;height:360px;z-index:5;pointer-events:none}
.rch .peep{position:absolute;transform:translateX(-50%);transform-origin:bottom center}
.rch .peep img{display:block;width:120px;height:140px;object-fit:contain;user-select:none}
.rch .peep.active img{filter:drop-shadow(0 12px 18px rgba(15,23,42,.2))}
.rch .ok{position:absolute;top:6px;right:8px;width:22px;height:22px;border-radius:999px;display:flex;align-items:center;justify-content:center;color:#fff;background:#2e7d5b;box-shadow:0 0 0 2.5px #fff,0 6px 12px -4px rgba(46,125,91,.6)}
.rch .bubble{position:absolute;z-index:15;max-width:290px;padding:10px 12px;border-radius:14px;background:#fff;border:1px solid rgba(31,41,51,.14);box-shadow:0 14px 28px -14px rgba(15,23,42,.24);font-size:12px;line-height:1.35;color:var(--ink)}
.rch .bubble .bline{margin-top:4px;color:var(--ink2)}
.rch .fx{position:absolute;inset:0;width:100%;height:100%;pointer-events:none;z-index:7}
@media (max-width:767px){
  .rch{height:auto;min-height:0;padding:56px 0}
  .rch .crowd,.rch .fx,.rch .beacon,.rch .compose,.rch .bubble{display:none}
  .rch .hero{position:relative;top:auto;padding:0 20px}
  .rch h1{font-size:40px;white-space:normal}
  .rch .ph{display:inline;background:linear-gradient(transparent 62%,var(--c1) 62%,var(--c1) 92%,transparent 92%)}
  .rch .ph.p2{background:linear-gradient(transparent 62%,var(--c3) 62%,var(--c3) 92%,transparent 92%)}
  .rch .ph::after{transform:none;opacity:0}
}
`;

function renderWords(phrase: string) {
  return phrase.split(" ").map((word, idx) => (
    <span key={`${word}-${idx}`} className="w">
      {word}
    </span>
  ));
}

export function SleuthCrowdHero({
  kicker = "Autonomous lost & found",
  headline = ["Find what was lost.", "Prove who owns it."],
  lead = "Four AI agents — Scout, Matcher, Interrogator and Courier — match lost items with found ones, then ask the questions only the real owner can answer.",
  data = DEFAULT_DATA,
}: SleuthCrowdHeroProps) {
  const rootRef = useRef<HTMLElement>(null);
  const [activeIdx, setActiveIdx] = useState(0);
  const [phase, setPhase] = useState<"pulse" | "verified">("verified");
  const [isMobile, setIsMobile] = useState(false);

  const items = data.length > 0 ? data : DEFAULT_DATA;
  const current = items[activeIdx % items.length];
  const [senderIdx, receiverIdx] = SCENARIO_PAIRS[activeIdx % SCENARIO_PAIRS.length];

  useEffect(() => {
    if (matchMedia("(max-width: 767px)").matches) {
      const mobileTimer = setTimeout(() => setIsMobile(true), 0);
      return () => clearTimeout(mobileTimer);
    }

    // Automated browsers render one clean deterministic frozen frame
    if (typeof navigator !== "undefined" && navigator.webdriver) {
      return;
    }

    let step = 0;
    const interval = setInterval(() => {
      step = (step + 1) % items.length;
      setPhase("pulse");
      setActiveIdx(step);
      setTimeout(() => setPhase("verified"), 900);
    }, 3800);

    return () => {
      clearInterval(interval);
    };
  }, [items.length]);

  const sender = CROWD_SPOTS[senderIdx];
  const receiver = CROWD_SPOTS[receiverIdx];

  // Coordinates inside a 1200x900 viewBox connecting beacon (600, 444) to sender & receiver tops
  const bx = 600;
  const sx = (sender.x / 100) * 1200;
  const sy = TOP + BH - sender.bottom - 115;
  const rx = (receiver.x / 100) * 1200;
  const ry = TOP + BH - receiver.bottom - 115;

  const arcLeft = `M ${bx} ${BY} Q ${(bx + sx) / 2} ${BY + 15} ${sx} ${sy}`;
  const arcRight = `M ${bx} ${BY} Q ${(bx + rx) / 2} ${BY + 15} ${rx} ${ry}`;

  const isAutomated =
    typeof navigator !== "undefined" && Boolean(navigator.webdriver);

  return (
    <section ref={rootRef} className="rch" aria-label="Sleuth animated campus hero">
      <style>{SCOPED_CSS}</style>

      <div className="hero">
        <span className="kicker">
          <span className="kdot" aria-hidden="true" />
          {kicker}
        </span>

        <h1>
          <span className="ph p1">{renderWords(headline[0])}</span>{" "}
          <span className="ph p2">
            <em>{renderWords(headline[1])}</em>
          </span>
        </h1>

        <p className="lead">{lead}</p>

        <div className="ctas">
          <Link href="/report/lost" className="btn pri">
            Report lost item
            <ArrowRight size={16} />
          </Link>
          <Link href="/report/found" className="btn sec">
            Report found item
          </Link>
        </div>
      </div>

      {!isMobile ? (
        <>
          <div className="beacon" aria-hidden="true">
            <motion.div
              className="btile"
              animate={
                isAutomated
                  ? undefined
                  : { scale: phase === "pulse" ? [1, 1.07, 1] : 1 }
              }
              transition={{ duration: 0.6 }}
            >
              <ScanSearch />
            </motion.div>
          </div>

          <div className="compose">
            <AnimatePresence mode="wait" initial={false}>
              <motion.div
                key={`pill-${activeIdx}`}
                initial={isAutomated ? false : { opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.25 }}
                className="pill"
              >
                <span className={`tg ${current.tc}`}>{current.tag}</span>
                <span className="sig">{current.signal}</span>
                <span className="lab">{current.lab}</span>
              </motion.div>
            </AnimatePresence>
          </div>

          <svg
            className="fx"
            viewBox="0 0 1200 900"
            preserveAspectRatio="none"
            aria-hidden="true"
          >
            <motion.path
              key={`arc-l-${activeIdx}`}
              d={arcLeft}
              fill="none"
              stroke="rgba(30,41,59,0.28)"
              strokeWidth="2"
              strokeDasharray="6 6"
              initial={isAutomated ? false : { pathLength: 0.2, opacity: 0.5 }}
              animate={{ pathLength: 1, opacity: 0.85 }}
              transition={{ duration: 0.7, ease: "easeOut" }}
            />
            <motion.path
              key={`arc-r-${activeIdx}`}
              d={arcRight}
              fill="none"
              stroke="#2e7d5b"
              strokeWidth="2.2"
              strokeDasharray="6 6"
              initial={isAutomated ? false : { pathLength: 0.2, opacity: 0.5 }}
              animate={{ pathLength: 1, opacity: 0.9 }}
              transition={{ duration: 0.8, ease: "easeOut" }}
            />
            <circle cx={sx} cy={sy} r="4.5" fill="#d97706" />
            <circle cx={rx} cy={ry} r="4.5" fill="#2e7d5b" />
          </svg>

          {/* Left prompt bubble cleanly above crowd */}
          <motion.div
            key={`prompt-${activeIdx}`}
            initial={isAutomated ? false : { opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3 }}
            className="bubble"
            style={{
              left: `min(max(${sender.x}% - 125px, 20px), 40%)`,
              top: `${TOP + 46}px`,
            }}
          >
            <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
              <span className={`tg ${current.tc}`}>{current.tag}</span>
              <span className="lab">{current.lab}</span>
            </div>
            <div className="bline">{current.line}</div>
          </motion.div>

          {/* Right verified reply bubble cleanly above crowd */}
          <motion.div
            key={`reply-${activeIdx}`}
            initial={isAutomated ? false : { opacity: 0, scale: 0.96 }}
            animate={{
              opacity: phase === "verified" ? 1 : 0.35,
              scale: phase === "verified" ? 1 : 0.98,
            }}
            transition={{ duration: 0.3 }}
            className="bubble"
            style={{
              left: `min(max(${receiver.x}% - 140px, 54%), calc(100% - 310px))`,
              top: `${TOP + 46}px`,
            }}
          >
            <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
              <span className={`tg ${current.rc}`}>{current.rtag}</span>
              <span className="lab">Owner proof</span>
            </div>
            <div className="bline">{current.reply}</div>
          </motion.div>

          <div className="crowd" aria-hidden="true">
            {CROWD_SPOTS.map((spot, idx) => {
              const isSender = idx === senderIdx;
              const isReceiver = idx === receiverIdx;
              const isActive = isSender || isReceiver;

              return (
                <motion.div
                  key={spot.src}
                  className={`peep ${isActive ? "active" : ""}`}
                  style={{
                    left: `${spot.x}%`,
                    bottom: `${spot.bottom}px`,
                    zIndex: isActive ? 9 : spot.z,
                  }}
                  animate={
                    isActive
                      ? { y: phase === "verified" && isReceiver ? -8 : -4, scale: spot.scale * 1.06 }
                      : { y: 0, scale: spot.scale }
                  }
                  transition={{ type: "spring", stiffness: 260, damping: 20 }}
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={spot.src} alt="" width={120} height={140} />
                  {isReceiver && phase === "verified" ? (
                    <motion.span
                      className="ok"
                      initial={isAutomated ? false : { scale: 0 }}
                      animate={{ scale: 1 }}
                      transition={{ type: "spring", stiffness: 400, damping: 18 }}
                    >
                      <Check size={13} strokeWidth={3} />
                    </motion.span>
                  ) : null}
                </motion.div>
              );
            })}
          </div>
        </>
      ) : null}
    </section>
  );
}

export default SleuthCrowdHero;
