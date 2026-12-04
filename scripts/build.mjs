// Build data/*.csv from the archived IMF DataMapper JSON (run scripts/fetch.mjs first).
//   node scripts/build.mjs
// Stops with a non-zero exit code if any check fails.

import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { toCSV } from "./csv.mjs";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const A = (f) => JSON.parse(readFileSync(join(ROOT, "archive", f), "utf8"));
const fail = (m) => { console.error(`build: FAILED: ${m}`); process.exit(1); };

const MIN_VINTAGE = "2026-10"; // refuse an older WEO than the one the README quotes
const COLS = [
  ["NGDP_RPCH", "gdp_growth"],
  ["PCPIPCH", "inflation"],
  ["GGXWDG_NGDP", "gov_debt"],
  ["GGXCNL_NGDP", "gov_balance"],
  ["LUR", "unemployment"],
];
const MONTHS = ["January","February","March","April","May","June","July","August","September","October","November","December"];

// WEO vintage, from the indicators' own source string: "World Economic Outlook (October 2026)"
const meta = A("indicators.json").indicators;
const vintages = new Set(COLS.map(([id]) => {
  const m = /World Economic Outlook \((\w+) (\d{4})\)/.exec(meta[id]?.source || "");
  if (!m) fail(`${id}: no WEO vintage in source "${meta[id]?.source}"`);
  return `${m[2]}-${String(MONTHS.indexOf(m[1]) + 1).padStart(2, "0")}`;
}));
if (vintages.size !== 1) fail(`indicators disagree on the WEO vintage: ${[...vintages]}`);
const vintage = [...vintages][0];
if (vintage < MIN_VINTAGE) fail(`vintage ${vintage} is older than ${MIN_VINTAGE}`);
const vintageYear = +vintage.slice(0, 4);

const countries = A("countries.json").countries;
const aggLabels = { ...A("groups.json").groups, ...A("regions.json").regions };
const series = Object.fromEntries(COLS.map(([id]) => [id, A(`${id}.json`).values[id]]));

const entities = new Set(COLS.flatMap(([id]) => Object.keys(series[id])));
const isCountry = (k) => k in countries;
for (const k of entities) if (!isCountry(k) && !(k in aggLabels)) fail(`entity ${k} has data but no label in countries, groups or regions`);

function rowsFor(filter) {
  const rows = [];
  for (const k of [...entities].filter(filter).sort()) {
    const years = new Set(COLS.flatMap(([id]) => Object.keys(series[id][k] || {})));
    for (const y of [...years].sort()) {
      const r = { year: +y, weo_vintage: vintage, is_forecast: +y >= vintageYear };
      let any = false;
      for (const [id, name] of COLS) {
        const v = series[id][k]?.[y];
        if (v !== undefined && v !== null && v !== "") {
          if (typeof v !== "number" || !Number.isFinite(v)) fail(`${id} ${k} ${y}: non-numeric ${v}`);
          r[name] = v; any = true;
        } else r[name] = "";
      }
      if (any) rows.push(r);
    }
  }
  return rows;
}

const nameOf = (k) => (isCountry(k) ? countries[k].label : aggLabels[k].label).trim().replace(/\s+/g, " ");
const cRows = rowsFor(isCountry).map((r) => r);
const aRows = rowsFor((k) => !isCountry(k));
// attach codes and names (re-derive per row from the sorted walk)
function withIds(filter, rows) {
  let i = 0; const out = [];
  for (const k of [...entities].filter(filter).sort()) {
    const years = new Set(COLS.flatMap(([id]) => Object.keys(series[id][k] || {})));
    for (const y of [...years].sort()) {
      const r = rows[i];
      if (!r) break;
      if (r.year === +y) { out.push({ code: k, name: nameOf(k), ...r }); i++; }
    }
  }
  return out;
}
const countryRows = withIds(isCountry, cRows).map(({ code, ...r }) => ({ iso3: code, country: r.name, ...r, name: undefined }));
const aggRows = withIds((k) => !isCountry(k), aRows).map(({ name, code, ...r }) => ({ code, group: name, ...r }));
if (countryRows.length !== cRows.length || aggRows.length !== aRows.length) fail("row/id alignment error");

// Checks
const pk = new Set();
for (const r of countryRows) { const k = `${r.iso3}|${r.year}`; if (pk.has(k)) fail(`duplicate ${k}`); pk.add(k); }
const nCountries = new Set(countryRows.map((r) => r.iso3)).size;
if (nCountries < 180) fail(`only ${nCountries} countries`);
const ys = countryRows.map((r) => r.year);
if (Math.min(...ys) > 1980 || Math.max(...ys) < vintageYear + 4) fail(`year range ${Math.min(...ys)}-${Math.max(...ys)} too short`);
for (const [, name] of COLS) {
  const n = countryRows.filter((r) => r[name] !== "").length;
  if (n < 1000) fail(`${name}: only ${n} values`);
}
if (!aggRows.some((r) => r.code === "WEOWORLD")) fail("no world aggregate");
const w = aggRows.filter((r) => r.code === "WEOWORLD");
if (w.some((r) => r.gdp_growth === "")) fail("world GDP growth has gaps");
const w2020 = w.find((r) => r.year === 2020).gdp_growth;
if (!(w2020 < 0)) fail(`world 2020 growth ${w2020} not negative`);
if (countryRows.some((r) => r.unemployment !== "" && (r.unemployment < 0 || r.unemployment > 100))) fail("unemployment out of range");
if (countryRows.some((r) => r.gov_debt !== "" && r.gov_debt < 0)) fail("negative gross debt");

const base = ["year", "weo_vintage", "is_forecast", ...COLS.map(([, n]) => n)];
mkdirSync(join(ROOT, "data"), { recursive: true });
writeFileSync(join(ROOT, "data/weo-by-country.csv"), toCSV(["iso3", "country", ...base], countryRows));
writeFileSync(join(ROOT, "data/weo-aggregates.csv"), toCSV(["code", "group", ...base], aggRows));
console.log(`vintage ${vintage}; ${countryRows.length} country rows (${nCountries} countries), ${aggRows.length} aggregate rows (${new Set(aggRows.map((r) => r.code)).size} groups); years ${Math.min(...ys)}-${Math.max(...ys)}`);
