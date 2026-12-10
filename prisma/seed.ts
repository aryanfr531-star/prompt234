import { PrismaClient } from "@prisma/client";
import fs from "node:fs";
import path from "node:path";
import { DEMO_USERS } from "../src/lib/demo-users";

const prisma = new PrismaClient();

interface SeedItemInput {
  id: string;
  type: "lost" | "found";
  title: string;
  description: string;
  fileName: string;
  accentHex: string;
  badgeText: string;
  zone: string;
  hoursAgo: number;
  reporterId: string;
  category: string;
  brand: string;
  color: string;
  material: string;
  size: string;
  distinctiveMarks: string;
  condition: string;
  hiddenDetails: string[];
}

const SEED_ITEMS: SeedItemInput[] = [
  // --- TRUE MATCH 1: Sony WH-1000XM4 Headphones ---
  {
    id: "lost-sony-headphones",
    type: "lost",
    title: "Black Sony WH-1000XM4 Headphones",
    description:
      "Left my matte black Sony over-ear wireless headphones in their dark zippered hard case near the quiet reading tables.",
    fileName: "lost-1-sony-headphones.svg",
    accentHex: "#f59e0b",
    badgeText: "LOST • HEADPHONES",
    zone: "Library",
    hoursAgo: 4,
    reporterId: "user-aryan",
    category: "Electronics",
    brand: "Sony",
    color: "Black",
    material: "Matte Plastic & Leatherette",
    size: "Medium",
    distinctiveMarks: "Small silver scratch on right earcup hinge",
    condition: "Good",
    hiddenDetails: [
      "Small silver scratch on the right earcup hinge",
      "Inside the zippered hard case is a 2-prong airplane adapter and a yellow sticky note reading 'CS301'",
      "Tiny speck of red paint on the headband adjustment slider",
    ],
  },
  {
    id: "found-sony-headphones",
    type: "found",
    title: "Black Sony Wireless Over-Ear Headphones in Case",
    description:
      "Found a dark zippered headphone case under a bench outside the main counter. Contains black Sony noise-cancelling headphones.",
    fileName: "found-1-sony-headphones.svg",
    accentHex: "#10b981",
    badgeText: "FOUND • HEADPHONES",
    zone: "Canteen",
    hoursAgo: 1,
    reporterId: "user-priya",
    category: "Electronics",
    brand: "Sony",
    color: "Black",
    material: "Matte Plastic & Faux Leather",
    size: "Medium",
    distinctiveMarks: "Scratch near right hinge, hard carrying case included",
    condition: "Good",
    hiddenDetails: [
      "Silver scratch near the right earcup hinge",
      "Hard case contains a 2-prong airplane adapter and a yellow Post-it note saying 'CS301'",
      "Tiny red paint dot on the slider",
    ],
  },

  // --- TRUE MATCH 2: Teal Hydro Flask Bottle ---
  {
    id: "lost-teal-bottle",
    type: "lost",
    title: "Teal Hydro Flask 32oz Water Bottle",
    description:
      "Insulated wide-mouth teal metal bottle forgotten near the bleachers after evening practice. Has a black rubber base.",
    fileName: "lost-2-hydro-flask.svg",
    accentHex: "#f59e0b",
    badgeText: "LOST • BOTTLE",
    zone: "Sports Ground",
    hoursAgo: 6,
    reporterId: "user-priya",
    category: "Bottle",
    brand: "Hydro Flask",
    color: "Teal",
    material: "Stainless Steel",
    size: "Large",
    distinctiveMarks: "Dented bottom rim and peeling NASA sticker",
    condition: "Fair",
    hiddenDetails: [
      "Dented bottom metal rim on one side",
      "Faded NASA sticker peeling at the corner",
      "Initials 'P.N.' written with black Sharpie under the screw cap and a torn black silicone boot",
    ],
  },
  {
    id: "found-teal-bottle",
    type: "found",
    title: "Teal Insulated Metal Water Bottle with Stickers",
    description:
      "Picked up a teal stainless steel flask left by the lobby water cooler. Has a black silicone boot on the bottom.",
    fileName: "found-2-hydro-flask.svg",
    accentHex: "#10b981",
    badgeText: "FOUND • BOTTLE",
    zone: "Auditorium",
    hoursAgo: 2,
    reporterId: "user-rahul",
    category: "Bottle",
    brand: "Hydro Flask",
    color: "Teal",
    material: "Stainless Steel",
    size: "Large",
    distinctiveMarks: "Dent at bottom edge, peeling space sticker",
    condition: "Fair",
    hiddenDetails: [
      "Noticeable dent on the bottom metal edge",
      "NASA sticker peeling at one corner",
      "Handwritten initials 'P.N.' inside the lid and a small tear in the black silicone boot",
    ],
  },

  // --- TRUE MATCH 3: Lenovo 65W USB-C Charger + Pouch ---
  {
    id: "lost-lenovo-charger",
    type: "lost",
    title: "Lenovo 65W USB-C Laptop Charger in Grey Pouch",
    description:
      "Black Lenovo USB-C power adapter inside a small grey fabric zip pouch. Left plugged into the wall socket in Lab 302.",
    fileName: "lost-3-lenovo-charger.svg",
    accentHex: "#f59e0b",
    badgeText: "LOST • CHARGER",
    zone: "Block C",
    hoursAgo: 18,
    reporterId: "user-rahul",
    category: "Electronics",
    brand: "Lenovo",
    color: "Black / Grey",
    material: "Plastic & Fabric Pouch",
    size: "Small",
    distinctiveMarks: "Green tape wrapped near the USB-C plug",
    condition: "Good",
    hiddenDetails: [
      "Green electrical tape wrapped near the USB-C connector tip",
      "Grey zip pouch also holds a red-and-black SanDisk 32GB pendrive",
      "Initials 'RV' marked on the power brick",
    ],
  },
  {
    id: "found-lenovo-charger",
    type: "found",
    title: "Black 65W USB-C Laptop Charger with Fabric Pouch",
    description:
      "Found a grey zip organizer pouch with a black 65W USB-C laptop charger sitting on the charging bay desk.",
    fileName: "found-3-lenovo-charger.svg",
    accentHex: "#10b981",
    badgeText: "FOUND • CHARGER",
    zone: "Library",
    hoursAgo: 3,
    reporterId: "user-ananya",
    category: "Electronics",
    brand: "Lenovo",
    color: "Black / Grey",
    material: "Plastic & Woven Fabric",
    size: "Small",
    distinctiveMarks: "Green tape near USB-C cable end",
    condition: "Good",
    hiddenDetails: [
      "Green tape wrapped around cable near USB-C plug",
      "Red-and-black SanDisk USB pendrive tucked inside the pouch",
      "Marker initials 'RV' on adapter brick",
    ],
  },

  // --- DECOY 1: Looks like Aryan's Black Headphones, but WRONG brand/time/place/clues ---
  {
    id: "found-decoy-headphones",
    type: "found",
    title: "Black Boat Rockerz Over-Ear Headphones",
    description:
      "Found black wireless over-ear headphones near the hostel common room sofa. No carrying case.",
    fileName: "found-4-decoy-boat.svg",
    accentHex: "#ef4444",
    badgeText: "FOUND • DECOY 1",
    zone: "Hostel A",
    hoursAgo: 9, // Found BEFORE lost-sony-headphones (4h ago) — impossible!
    reporterId: "user-dev",
    category: "Electronics",
    brand: "boAt",
    color: "Black",
    material: "Plastic & Mesh",
    size: "Medium",
    distinctiveMarks: "Peeling headband fabric, Batman sticker on left cup",
    condition: "Worn",
    hiddenDetails: [
      "No carrying case",
      "Uses Micro-USB charging port instead of USB-C",
      "Batman logo sticker on the left earcup",
    ],
  },

  // --- DECOY 2: Looks like Priya's Teal Bottle, but WRONG brand/zone/clues ---
  {
    id: "found-decoy-bottle",
    type: "found",
    title: "Blue Milton Thermosteel Water Bottle",
    description:
      "Found a blue-teal insulated stainless steel water bottle near the security turnstile.",
    fileName: "found-5-decoy-milton.svg",
    accentHex: "#ef4444",
    badgeText: "FOUND • DECOY 2",
    zone: "Main Gate",
    hoursAgo: 5,
    reporterId: "user-ananya",
    category: "Bottle",
    brand: "Milton",
    color: "Blue",
    material: "Stainless Steel",
    size: "Large",
    distinctiveMarks: "Plain silver screw cap, no rubber boot",
    condition: "Good",
    hiddenDetails: [
      "No stickers anywhere on bottle",
      "Name 'Karan' lightly scratched on the side",
      "No silicone base boot",
    ],
  },

  // --- EXTRA OPEN LOST ITEMS (5 more -> total 8 lost) ---
  {
    id: "lost-casio-calc",
    type: "lost",
    title: "Silver Casio Scientific Calculator (fx-991EX)",
    description:
      "Left my Casio ClassWiz fx-991EX calculator with slide-on black cover on desk 14 after the quiz.",
    fileName: "lost-4-casio-calc.svg",
    accentHex: "#f59e0b",
    badgeText: "LOST • CALCULATOR",
    zone: "Block C",
    hoursAgo: 10,
    reporterId: "user-ananya",
    category: "Stationery",
    brand: "Casio",
    color: "Silver / Black",
    material: "Plastic",
    size: "Small",
    distinctiveMarks: "Slide-on cover has a cracked corner",
    condition: "Good",
    hiddenDetails: [
      "Cracked top-left corner on the slide cover",
      "Roll number '24MBA019' written on white sticker on the back",
    ],
  },
  {
    id: "lost-tan-wallet",
    type: "lost",
    title: "Tan Leather Bi-fold Wallet",
    description:
      "Dropped a slim tan leather wallet near the coffee counter during lunch rush.",
    fileName: "lost-5-tan-wallet.svg",
    accentHex: "#f59e0b",
    badgeText: "LOST • WALLET",
    zone: "Canteen",
    hoursAgo: 7,
    reporterId: "user-dev",
    category: "Wallet",
    brand: "Woodland",
    color: "Tan Brown",
    material: "Leather",
    size: "Small",
    distinctiveMarks: "Embossed tree logo on front corner",
    condition: "Good",
    hiddenDetails: [
      "Contains campus library card for Dev Patel",
      "Folded yellow metro token receipt in hidden pocket",
    ],
  },
  {
    id: "lost-blue-backpack",
    type: "lost",
    title: "Blue Wildcraft 15-inch Backpack",
    description:
      "Navy blue Wildcraft laptop backpack accidentally left near the main gate shuttle bench.",
    fileName: "lost-6-backpack.svg",
    accentHex: "#f59e0b",
    badgeText: "LOST • BAG",
    zone: "Main Gate",
    hoursAgo: 14,
    reporterId: "user-aryan",
    category: "Bag",
    brand: "Wildcraft",
    color: "Navy Blue",
    material: "Nylon",
    size: "Large",
    distinctiveMarks: "Orange paracord pull on front zip",
    condition: "Good",
    hiddenDetails: [
      "Orange paracord loop tied to front pocket zipper",
      "Contains a black spiral sketchbook inside",
    ],
  },
  {
    id: "lost-airpods-case",
    type: "lost",
    title: "Apple AirPods Pro (2nd Gen) Charging Case",
    description:
      "White Apple AirPods Pro case in a translucent matte cover. Slipped out of my jacket pocket in row G.",
    fileName: "lost-7-airpods.svg",
    accentHex: "#f59e0b",
    badgeText: "LOST • EARBUDS",
    zone: "Auditorium",
    hoursAgo: 12,
    reporterId: "user-priya",
    category: "Electronics",
    brand: "Apple",
    color: "White",
    material: "Plastic",
    size: "Small",
    distinctiveMarks: "Translucent matte bumper case with silver ring",
    condition: "Good",
    hiddenDetails: [
      "Left earbud has a tiny scuff on the stem",
      "Engraved smiley emoji on the front of the white case",
    ],
  },
  {
    id: "lost-eyeglasses",
    type: "lost",
    title: "Tortoiseshell Eyeglasses in Black Hard Case",
    description:
      "Prescription glasses inside a matte black snap case left on the fee counter bench.",
    fileName: "lost-8-glasses.svg",
    accentHex: "#f59e0b",
    badgeText: "LOST • GLASSES",
    zone: "Admin Block",
    hoursAgo: 20,
    reporterId: "user-rahul",
    category: "Accessories",
    brand: "Lenskart",
    color: "Tortoiseshell Brown",
    material: "Acetate",
    size: "Small",
    distinctiveMarks: "Matte black magnetic case",
    condition: "Good",
    hiddenDetails: [
      "Blue microfiber cloth with 'Lenskart' print inside",
      "Slight looseness on the left temple hinge",
    ],
  },

  // --- EXTRA OPEN FOUND ITEMS (3 more -> total 8 found) ---
  {
    id: "found-hostel-keys",
    type: "found",
    title: "Silver Keychain with Brass Carabiner & Room Key",
    description:
      "Found two silver keys on a heavy brass carabiner near the Hostel A badminton court.",
    fileName: "found-6-keys.svg",
    accentHex: "#10b981",
    badgeText: "FOUND • KEYS",
    zone: "Hostel A",
    hoursAgo: 5,
    reporterId: "user-dev",
    category: "Keys",
    brand: "Godrej",
    color: "Silver / Brass",
    material: "Metal",
    size: "Small",
    distinctiveMarks: "Blue rubber keycap on smaller key",
    condition: "Good",
    hiddenDetails: [
      "Room number 'A-214' stamped on the larger Godrej key",
      "Blue silicone sleeve on the smaller padlock key",
    ],
  },
  {
    id: "found-ds-notebook",
    type: "found",
    title: "Maroon Spiral Notebook (Data Structures Notes)",
    description:
      "Hardcover maroon spiral notebook left in Lecture Hall 204 after the afternoon session.",
    fileName: "found-7-notebook.svg",
    accentHex: "#10b981",
    badgeText: "FOUND • NOTEBOOK",
    zone: "Block C",
    hoursAgo: 4,
    reporterId: "user-priya",
    category: "Stationery",
    brand: "Classmate",
    color: "Maroon",
    material: "Paper & Cardboard",
    size: "Medium",
    distinctiveMarks: "Spiral binding slightly bent at bottom",
    condition: "Good",
    hiddenDetails: [
      "Red sticky tab sticking out at Graph Traversal chapter",
      "Doodle of a coffee cup on the inside back cover",
    ],
  },
  {
    id: "found-black-umbrella",
    type: "found",
    title: "Compact Black Foldable Umbrella",
    description:
      "Left in the umbrella stand beside the Admin Block entrance during the morning drizzle.",
    fileName: "found-8-umbrella.svg",
    accentHex: "#10b981",
    badgeText: "FOUND • UMBRELLA",
    zone: "Admin Block",
    hoursAgo: 8,
    reporterId: "user-aryan",
    category: "Accessories",
    brand: "Citizen",
    color: "Black",
    material: "Polyester & Metal",
    size: "Medium",
    distinctiveMarks: "Silver push-button on handle",
    condition: "Good",
    hiddenDetails: [
      "Velcro strap has a small white thread repair stitch",
      "Inside pouch has a small purple rubber band",
    ],
  },
];

function buildPlaceholderSvg(item: SeedItemInput): string {
  const safeTitle = item.title
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
  const safeZone = item.zone.replace(/&/g, "&amp;");
  return `<svg xmlns="http://www.w3.org/2000/svg" width="640" height="420" viewBox="0 0 640 420">
  <defs>
    <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#0b1324"/>
      <stop offset="100%" stop-color="#172542"/>
    </linearGradient>
  </defs>
  <rect width="640" height="420" rx="20" fill="url(#bg)"/>
  <rect x="20" y="20" width="600" height="380" rx="14" fill="none" stroke="${item.accentHex}" stroke-opacity="0.35" stroke-width="2" stroke-dasharray="8 6"/>
  <rect x="44" y="44" width="210" height="32" rx="16" fill="${item.accentHex}" fill-opacity="0.18" stroke="${item.accentHex}" stroke-opacity="0.6"/>
  <text x="149" y="65" font-family="system-ui, -apple-system, sans-serif" font-size="13" font-weight="700" fill="${item.accentHex}" text-anchor="middle">${item.badgeText}</text>
  <circle cx="320" cy="185" r="58" fill="${item.accentHex}" fill-opacity="0.12" stroke="${item.accentHex}" stroke-opacity="0.45" stroke-width="2"/>
  <text x="320" y="195" font-family="system-ui, -apple-system, sans-serif" font-size="28" font-weight="700" fill="#f8fafc" text-anchor="middle">${item.category.toUpperCase()}</text>
  <text x="320" y="290" font-family="system-ui, -apple-system, sans-serif" font-size="20" font-weight="700" fill="#f8fafc" text-anchor="middle">${safeTitle.slice(0, 40)}</text>
  <text x="320" y="324" font-family="system-ui, -apple-system, sans-serif" font-size="14" fill="#94a3b8" text-anchor="middle">Zone: ${safeZone} • Brand: ${item.brand} • Color: ${item.color}</text>
  <text x="320" y="366" font-family="monospace" font-size="11" fill="#64748b" text-anchor="middle">Replace /public/uploads/seed/${item.fileName} with a real photo anytime</text>
</svg>`;
}

export async function runSeed() {
  const seedDir = path.join(process.cwd(), "public", "uploads", "seed");
  if (!fs.existsSync(seedDir)) {
    fs.mkdirSync(seedDir, { recursive: true });
  }

  // Clear existing records cleanly in dependency order so seed can be re-run safely
  await prisma.outboxMessage.deleteMany();
  await prisma.notification.deleteMany();
  await prisma.caseEvent.deleteMany();
  await prisma.verificationAttempt.deleteMany();
  await prisma.match.deleteMany();
  await prisma.item.deleteMany();
  await prisma.user.deleteMany();

  for (const user of DEMO_USERS) {
    await prisma.user.create({ data: user });
  }

  const publicSeedDir = path.join(process.cwd(), "public", "seed");
  const now = Date.now();
  for (const seed of SEED_ITEMS) {
    const photoFileName = `${seed.id}.jpg`;
    const hasSeedPhoto = fs.existsSync(path.join(publicSeedDir, photoFileName));
    if (!hasSeedPhoto) {
      const svgPath = path.join(seedDir, seed.fileName);
      if (!fs.existsSync(svgPath)) {
        fs.writeFileSync(svgPath, buildPlaceholderSvg(seed), "utf8");
      }
    }

    const occurredAt = new Date(now - seed.hoursAgo * 60 * 60 * 1000);
    await prisma.item.create({
      data: {
        id: seed.id,
        type: seed.type,
        title: seed.title,
        description: seed.description,
        imageUrl: hasSeedPhoto
          ? `/seed/${photoFileName}`
          : `/uploads/seed/${seed.fileName}`,
        zone: seed.zone,
        occurredAt,
        status: "reported",
        category: seed.category,
        brand: seed.brand,
        color: seed.color,
        material: seed.material,
        size: seed.size,
        distinctiveMarks: seed.distinctiveMarks,
        condition: seed.condition,
        hiddenDetails: JSON.stringify(seed.hiddenDetails),
        reporterId: seed.reporterId,
      },
    });

    await prisma.caseEvent.create({
      data: {
        itemId: seed.id,
        agent: "SCOUT",
        action: "INTAKE_COMPLETE",
        summary: `Scout logged ${seed.type.toUpperCase()} ${seed.category} (${seed.brand}, ${seed.color}) at ${seed.zone} with ${seed.hiddenDetails.length} protected ownership clue(s).`,
        detailsJson: JSON.stringify({
          category: seed.category,
          brand: seed.brand,
          color: seed.color,
          zone: seed.zone,
        }),
      },
    });
  }

  console.log(
    `Seeded ${DEMO_USERS.length} demo users and ${SEED_ITEMS.length} items (8 lost, 8 found).`
  );
}

// Run directly when invoked via `npx tsx prisma/seed.ts`
const isDirectRun =
  typeof process !== "undefined" &&
  process.argv[1]?.replace(/\\/g, "/").endsWith("prisma/seed.ts");

if (isDirectRun) {
  runSeed()
    .catch((err) => {
      console.error("Seed failed:", err);
      process.exit(1);
    })
    .finally(async () => {
      await prisma.$disconnect();
    });
}
