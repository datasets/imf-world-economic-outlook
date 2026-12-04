// Download the IMF World Economic Outlook headline indicators from the IMF DataMapper API
// into archive/ and record each file in archive/sources.json.
//   node scripts/fetch.mjs        (no dependencies; Node 18+)
//
// IMF terms (https://www.imf.org/en/About/copyright-and-terms) allow Data to be copied,
// redistributed and reused with attribution, but "prohibit bulk download of information
// by automated technology without explicit permission". So this job makes a handful of
// requests (5 indicators, 3 code lists, 1 terms page), 1 second apart, and runs only in the
// months the IMF publishes a new WEO. It sends the house User-Agent and never works around a
// block: any HTTP error (e.g. 403) stops the run and nothing is written.
// The IMF API returns 403 to a browser-like User-Agent; do not change the UA to get past that.

import { writeFileSync, readFileSync, existsSync, mkdirSync } from "node:fs";
import { createHash } from "node:crypto";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const ARCHIVE = join(ROOT, "archive");
const UA = "datahub-commons-refresh/1.0 (+https://github.com/datasets; hello@datahub.io)";
const API = "https://www.imf.org/external/datamapper/api/v1";

export const INDICATORS = ["NGDP_RPCH", "PCPIPCH", "GGXWDG_NGDP", "GGXCNL_NGDP", "LUR"];
// [url, local name, required]
const FILES = [
  ...INDICATORS.map((i) => [`${API}/${i}`, `${i}.json`, true]),
  [`${API}/indicators`, "indicators.json", true],
  [`${API}/countries`, "countries.json", true],
  [`${API}/regions`, "regions.json", true],
  [`${API}/groups`, "groups.json", true],
  ["https://www.imf.org/en/About/copyright-and-terms", "imf-copyright-and-terms.html", false],
];

const sha = (b) => createHash("sha256").update(b).digest("hex");
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const retrieved = new Date().toISOString().slice(0, 10);
const srcPath = join(ARCHIVE, "sources.json");
const previous = existsSync(srcPath) ? JSON.parse(readFileSync(srcPath, "utf8")) : [];
mkdirSync(ARCHIVE, { recursive: true });
const out = [];
const pending = []; // write only after every required file has passed

for (const [url, name, required] of FILES) {
  try {
    const res = await fetch(url, { headers: { "User-Agent": UA } });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const type = res.headers.get("content-type") || "";
    const body = Buffer.from(await res.arrayBuffer());
    if (required) {
      if (!type.includes("json")) throw new Error(`content-type ${type}, expected JSON`);
      const j = JSON.parse(body.toString("utf8"));
      if (INDICATORS.includes(name.replace(".json", ""))) {
        const vals = j?.values?.[name.replace(".json", "")];
        if (!vals || Object.keys(vals).length < 100) throw new Error("indicator payload has too few entities");
      } else if (!j[name.replace(".json", "")] || Object.keys(j[name.replace(".json", "")]).length < 10) {
        throw new Error("code list has too few entries");
      }
    } else if (body.length < 500) throw new Error(`only ${body.length} bytes`);
    let data = body;
    if (name.endsWith(".html")) {
      // Redact anything that looks like a publisher API token before archiving.
      data = Buffer.from(body.toString("utf8").replace(/\bpk\.[A-Za-z0-9._-]{30,}/g, "pk.REDACTED"));
    }
    const old = previous.find((p) => p.file === name);
    const same = old && old.sha256 === sha(data);
    pending.push([join(ARCHIVE, name), data]);
    out.push({ url, file: name, retrieved: same ? old.retrieved : retrieved, bytes: data.length, sha256: sha(data) });
    console.log(`${name}: ${data.length} bytes${same ? " (unchanged)" : ""}`);
  } catch (e) {
    if (required) {
      console.error(`fetch: FAILED ${url}: ${e.message}. Nothing written. (A 403 means the IMF is blocking this client: stop, do not work around it.)`);
      process.exit(1);
    }
    const old = previous.find((p) => p.file === name);
    if (!old) { console.error(`fetch: ${url}: ${e.message} and no archived copy`); process.exit(1); }
    out.push(old);
    console.warn(`${name}: ${e.message}; keeping the archived copy from ${old.retrieved}`);
  }
  await sleep(1000);
}

for (const [path, body] of pending) writeFileSync(path, body);
writeFileSync(srcPath, JSON.stringify(out, null, 2) + "\n");
