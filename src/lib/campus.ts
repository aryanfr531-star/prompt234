// Named campus zones with rough (x, y) grid coordinates (0-100 scale)
// Used by the Matcher for distance scoring and by Courier for handover spots.

export interface CampusZone {
  name: string;
  x: number;
  y: number;
  handoverSpot: string;
}

export const CAMPUS_ZONES: CampusZone[] = [
  { name: "Main Gate", x: 15, y: 85, handoverSpot: "Main Gate Security Desk" },
  { name: "Library", x: 50, y: 45, handoverSpot: "Central Library Help Counter" },
  { name: "Canteen", x: 42, y: 60, handoverSpot: "Main Canteen Notice Board" },
  { name: "Block C", x: 68, y: 35, handoverSpot: "Block C Ground Floor Reception" },
  { name: "Hostel A", x: 25, y: 25, handoverSpot: "Hostel A Warden Office" },
  { name: "Sports Ground", x: 82, y: 72, handoverSpot: "Sports Complex Equipment Desk" },
  { name: "Auditorium", x: 60, y: 62, handoverSpot: "Auditorium Lobby Info Desk" },
  { name: "Admin Block", x: 35, y: 78, handoverSpot: "Admin Block Student Helpdesk" },
];

export const ZONE_NAMES = CAMPUS_ZONES.map((z) => z.name);

export function getZoneCoords(zoneName: string): CampusZone {
  return (
    CAMPUS_ZONES.find(
      (z) => z.name.toLowerCase() === zoneName.trim().toLowerCase()
    ) ?? CAMPUS_ZONES[1] // Default to central Library if unknown
  );
}

/**
 * Returns Euclidean distance between two campus zones (0 to ~100 units).
 */
export function getZoneDistance(zoneA: string, zoneB: string): number {
  const a = getZoneCoords(zoneA);
  const b = getZoneCoords(zoneB);
  const dx = a.x - b.x;
  const dy = a.y - b.y;
  return Math.round(Math.sqrt(dx * dx + dy * dy));
}

/**
 * Picks the campus zone closest to the midpoint between two zones for safe handover.
 */
export function suggestHandoverZone(zoneA: string, zoneB: string): CampusZone {
  const a = getZoneCoords(zoneA);
  const b = getZoneCoords(zoneB);
  const midX = (a.x + b.x) / 2;
  const midY = (a.y + b.y) / 2;

  let best = CAMPUS_ZONES[1];
  let bestDist = Infinity;

  for (const zone of CAMPUS_ZONES) {
    const dist = Math.hypot(zone.x - midX, zone.y - midY);
    if (dist < bestDist) {
      bestDist = dist;
      best = zone;
    }
  }
  return best;
}
