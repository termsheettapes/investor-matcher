import { useState } from "react";
import { INVESTORS } from "./data/investors";
import { scoreInvestors } from "./utils/matching";
import * as XLSX from "xlsx";

const STAGES = [
  { label: "Pre-seed", value: "Pre-seed" },
  { label: "Seed", value: "Seed" },
  { label: "Series A", value: "Series A" },
  { label: "Series B", value: "Series B" },
  { label: "Growth/PE", value: "Growth/PE" },
  { label: "Debt", value: "Debt" },
];

const SECTORS = [
  { label: "Fintech", value: "Fintech" },
  { label: "Agritech", value: "Agritech" },
  { label: "Cleantech", value: "Cleantech" },
  { label: "E-commerce", value: "E-commerce" },
  { label: "Edtech", value: "Edtech" },
  { label: "Enterprise", value: "Enterprise" },
  { label: "Healthtech", value: "Healthtech" },
  { label: "Insurtech", value: "Insurtech" },
  { label: "Logistics", value: "Logistics" },
  { label: "Mobility", value: "Mobility" },
  { label: "AI", value: "AI" },
];

const GEOGRAPHIES = [
  { label: "West Africa", value: "West Africa" },
  { label: "East Africa", value: "East Africa" },
  { label: "Southern Africa", value: "Southern Africa" },
  { label: "North Africa", value: "North Africa" },
];

function scoreColor(score) {
  if (score > 75) return "text-emerald-700";
  if (score >= 50) return "text-amber-700";
  return "text-brand-400";
}

function SectorTag({ sector, matched }) {
  return (
    <span
      className={`inline-block px-2.5 py-0.5 rounded-full text-xs mr-1 mb-1 transition-colors ${
        matched
          ? "bg-brand-900 text-white font-medium"
          : "bg-brand-100 text-brand-500"
      }`}
    >
      {sector}
    </span>
  );
}

function GeoTag({ geo, matched }) {
  return (
    <span
      className={`inline-block px-2.5 py-0.5 rounded-full text-xs mr-1 mb-1 transition-colors ${
        matched
          ? "bg-brand-900 text-white font-medium"
          : "bg-brand-100 text-brand-500"
      }`}
    >
      {geo}
    </span>
  );
}

const DISPLAY_GEO_MAP = {
  "South Africa": "Southern Africa",
  Northafrica: "North Africa",
};

function displayGeo(geo) {
  return DISPLAY_GEO_MAP[geo] || geo;
}

export default function App() {
  const [stage, setStage] = useState("");
  const [sector, setSector] = useState("");
  const [geography, setGeography] = useState("");
  const [results, setResults] = useState(null);
  const [fallback, setFallback] = useState(false);

  function handleSubmit(e) {
    e.preventDefault();
    if (!stage || !sector || !geography) return;
    const { results: r, fallback: fb } = scoreInvestors(
      stage,
      sector,
      geography,
      INVESTORS
    );
    setResults(r);
    setFallback(fb);
  }

  function handleReset() {
    setStage("");
    setSector("");
    setGeography("");
    setResults(null);
    setFallback(false);
  }

  function handleExport() {
    if (!results || results.length === 0) return;
    const data = results.map((r) => ({
      "Investor Name": r.name,
      "Match Score (%)": r.score,
      Stages: r.stages.join(", "),
      Sectors: r.sectors.length > 0 ? r.sectors.join(", ") : "Generalist",
      Geographies:
        r.geographies.length > 0
          ? r.geographies.map(displayGeo).join(", ")
          : "Pan-African",
    }));
    const ws = XLSX.utils.json_to_sheet(data);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "Matches");
    const fileName = `investor-matches-${stage}-${sector}-${geography}`
      .toLowerCase()
      .replace(/\s+/g, "-")
      .replace(/\//g, "-");
    XLSX.writeFile(wb, `${fileName}.xlsx`);
  }

  const internalSector = sector === "Logistics" ? "Logistictech" : sector;
  const internalGeo =
    geography === "Southern Africa"
      ? "South Africa"
      : geography === "North Africa"
        ? "Northafrica"
        : geography;

  return (
    <div className="min-h-screen bg-brand-50 font-body text-brand-900">
      {/* Nav */}
      <nav className="border-b border-brand-200/60">
        <div className="max-w-5xl mx-auto px-5 py-4 flex items-center justify-between">
          <a href="https://termsheettapes.com" target="_blank" rel="noopener noreferrer" className="flex items-baseline gap-1 font-display text-lg tracking-[0.05em] text-brand-900 hover:text-brand-700 transition-colors">
            <span className="font-medium">TERM SHEET</span>
            <span className="italic font-normal">TAPES</span>
          </a>
          <span className="text-xs text-brand-400 tracking-wider uppercase hidden sm:block">
            Investor Matcher
          </span>
        </div>
      </nav>

      <div className="max-w-5xl mx-auto px-5 py-14 sm:py-20">
        {/* Header */}
        <header className="mb-14 text-center">
          <h1 className="font-display text-4xl sm:text-5xl font-medium tracking-tight text-brand-900 mb-4">
            Find your <em className="italic font-normal">investors</em>
          </h1>
          <p className="text-base text-brand-500 font-light max-w-md mx-auto leading-relaxed">
            Match with Africa-focused investors based on your stage, sector, and geography.
          </p>
        </header>

        {/* Form */}
        <form onSubmit={handleSubmit} className="mb-14">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">
            <div>
              <label className="block text-[11px] font-medium text-brand-400 uppercase tracking-[0.12em] mb-2">
                Stage
              </label>
              <select
                value={stage}
                onChange={(e) => setStage(e.target.value)}
                required
                className="w-full appearance-none rounded-xl border border-brand-200 bg-white px-4 py-3 text-brand-900 text-sm focus:outline-none focus:ring-2 focus:ring-brand-900 focus:border-transparent transition-all"
              >
                <option value="">Select stage</option>
                {STAGES.map((s) => (
                  <option key={s.value} value={s.value}>
                    {s.label}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-[11px] font-medium text-brand-400 uppercase tracking-[0.12em] mb-2">
                Sector
              </label>
              <select
                value={sector}
                onChange={(e) => setSector(e.target.value)}
                required
                className="w-full appearance-none rounded-xl border border-brand-200 bg-white px-4 py-3 text-brand-900 text-sm focus:outline-none focus:ring-2 focus:ring-brand-900 focus:border-transparent transition-all"
              >
                <option value="">Select sector</option>
                {SECTORS.map((s) => (
                  <option key={s.value} value={s.value}>
                    {s.label}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-[11px] font-medium text-brand-400 uppercase tracking-[0.12em] mb-2">
                Geography
              </label>
              <select
                value={geography}
                onChange={(e) => setGeography(e.target.value)}
                required
                className="w-full appearance-none rounded-xl border border-brand-200 bg-white px-4 py-3 text-brand-900 text-sm focus:outline-none focus:ring-2 focus:ring-brand-900 focus:border-transparent transition-all"
              >
                <option value="">Select geography</option>
                {GEOGRAPHIES.map((g) => (
                  <option key={g.value} value={g.value}>
                    {g.label}
                  </option>
                ))}
              </select>
            </div>
          </div>
          <div className="flex items-center gap-3 justify-center">
            <button
              type="submit"
              className="bg-brand-900 text-white px-8 py-3 rounded-full text-sm font-medium hover:bg-brand-800 transition-colors cursor-pointer"
            >
              Find Investors
            </button>
            {results !== null && (
              <button
                type="button"
                onClick={handleReset}
                className="text-brand-400 hover:text-brand-600 px-4 py-3 text-sm transition-colors cursor-pointer"
              >
                Reset
              </button>
            )}
          </div>
        </form>

        {/* Results */}
        {results !== null && (
          <section>
            <div className="flex items-center justify-between mb-6">
              <div>
                {fallback ? (
                  <p className="text-brand-500 text-sm">
                    No exact matches found. Showing the 5 closest investors
                    across all stages.
                  </p>
                ) : (
                  <p className="text-brand-500 text-sm">
                    Found{" "}
                    <span className="font-medium text-brand-900">
                      {results.length}
                    </span>{" "}
                    investor{results.length !== 1 ? "s" : ""} matching your
                    criteria
                  </p>
                )}
              </div>
              {results.length > 0 && (
                <button
                  onClick={handleExport}
                  className="text-xs text-brand-400 hover:text-brand-700 border border-brand-200 rounded-full px-4 py-2 transition-colors flex-shrink-0 cursor-pointer"
                >
                  Download Excel
                </button>
              )}
            </div>

            {fallback && (
              <p className="text-sm text-brand-400 mb-6">
                Try broadening your stage or geography for better results.
              </p>
            )}

            {/* Results list */}
            <div className="space-y-3">
              {results.map((r, i) => (
                <div
                  key={`${r.name}-${i}`}
                  className="bg-white border border-brand-200/60 rounded-2xl p-5 hover:border-brand-300 transition-colors"
                >
                  <div className="flex items-start justify-between mb-3">
                    <h3 className="font-display text-lg font-medium text-brand-900">
                      {r.name}
                    </h3>
                    <span
                      className={`text-lg font-semibold tabular-nums font-body ${scoreColor(r.score)}`}
                    >
                      {r.score}%
                    </span>
                  </div>

                  <div className="text-xs text-brand-400 mb-3">
                    {r.stages.join(" \u00b7 ")}
                  </div>

                  <div className="flex flex-wrap gap-0.5 mb-2">
                    {r.sectors.length > 0 ? (
                      r.sectors.map((s) => (
                        <SectorTag
                          key={s}
                          sector={s === "Logistictech" ? "Logistics" : s}
                          matched={s === internalSector}
                        />
                      ))
                    ) : (
                      <span className="text-xs text-brand-400 italic">
                        Generalist fund
                      </span>
                    )}
                  </div>

                  <div className="flex flex-wrap gap-0.5">
                    {r.geographies.length > 0 ? (
                      r.geographies.map((g) => (
                        <GeoTag
                          key={g}
                          geo={displayGeo(g)}
                          matched={g === internalGeo}
                        />
                      ))
                    ) : (
                      <span className="text-xs text-brand-400 italic">
                        Pan-African
                      </span>
                    )}
                  </div>
                </div>
              ))}
            </div>

            {results.length === 0 && !fallback && (
              <p className="text-center text-brand-400 py-16 font-display text-lg italic">
                No investors found.
              </p>
            )}
          </section>
        )}
      </div>

      {/* Footer */}
      <footer className="border-t border-brand-200/60 mt-20">
        <div className="max-w-5xl mx-auto px-5 py-6 flex items-center justify-between">
          <a href="https://termsheettapes.com" target="_blank" rel="noopener noreferrer" className="flex items-baseline gap-1 font-display text-sm tracking-[0.05em] text-brand-400 hover:text-brand-700 transition-colors">
            <span className="font-medium">TERM SHEET</span>
            <span className="italic font-normal">TAPES</span>
          </a>
          <span className="text-xs text-brand-300">
            Connecting Africa's builders and backers
          </span>
        </div>
      </footer>
    </div>
  );
}
