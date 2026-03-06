const STAGE_MAP = {
  "Growth/PE": "Private Equity",
  "Debt": "Debt Investors",
};

const SECTOR_MAP = {
  "Logistics": "Logistictech",
};

const GEO_MAP = {
  "Southern Africa": "South Africa",
  "North Africa": "Northafrica",
};

const ALL_GEOS = ["West Africa", "East Africa", "South Africa", "Northafrica"];
const MAX_POSSIBLE = 90;

function sectorPoints(sectorCount) {
  if (sectorCount === 1) return 50;
  if (sectorCount <= 3) return 45;
  if (sectorCount <= 6) return 40;
  return 35;
}

function calcRawScore(investor, internalSector, internalGeo) {
  let raw = 0;

  // Sector scoring — reward specialization
  if (investor.sectors.length === 0) {
    raw += 20; // generalist, partial credit
  } else if (investor.sectors.includes(internalSector)) {
    raw += sectorPoints(investor.sectors.length);
  }

  // Geography scoring
  if (investor.geographies.length === 0) {
    raw += 15; // pan-African (no data)
  } else {
    if (investor.geographies.includes(internalGeo)) {
      raw += 30;
    }
    const geoCount = ALL_GEOS.filter((g) => investor.geographies.includes(g)).length;
    if (geoCount >= 3) {
      raw += 10;
    }
  }

  // Stage depth penalty
  if (investor.stages.length >= 4) {
    raw -= 5;
  }

  return raw;
}

function scoreInvestor(investor, stage, sector, geography) {
  const internalStage = STAGE_MAP[stage] || stage;
  const internalSector = SECTOR_MAP[sector] || sector;
  const internalGeo = GEO_MAP[geography] || geography;

  if (!investor.stages.includes(internalStage)) {
    return null;
  }

  const raw = calcRawScore(investor, internalSector, internalGeo);
  const scorePct = Math.min(100, Math.round((raw / MAX_POSSIBLE) * 100));

  return {
    ...investor,
    score: scorePct,
    matchedSector: investor.sectors.length > 0 && investor.sectors.includes(internalSector),
    matchedGeo: investor.geographies.length > 0 && investor.geographies.includes(internalGeo),
  };
}

export function scoreInvestors(stage, sector, geography, investors) {
  const internalStage = STAGE_MAP[stage] || stage;
  const internalSector = SECTOR_MAP[sector] || sector;
  const internalGeo = GEO_MAP[geography] || geography;

  // Score with stage filter
  const scored = investors
    .map((inv) => scoreInvestor(inv, stage, sector, geography))
    .filter((r) => r !== null && r.score >= 30);

  scored.sort((a, b) => b.score - a.score || a.name.localeCompare(b.name));

  if (scored.length > 0) {
    return { results: scored, fallback: false };
  }

  // Fallback: ignore stage filter, score all, take top 5
  const allScored = investors.map((inv) => {
    const raw = calcRawScore(inv, internalSector, internalGeo);
    return {
      ...inv,
      score: Math.min(100, Math.round((raw / MAX_POSSIBLE) * 100)),
      matchedSector: inv.sectors.length > 0 && inv.sectors.includes(internalSector),
      matchedGeo: inv.geographies.length > 0 && inv.geographies.includes(internalGeo),
    };
  });

  allScored.sort((a, b) => b.score - a.score || a.name.localeCompare(b.name));

  return { results: allScored.slice(0, 5), fallback: true };
}
