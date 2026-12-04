# Fact check: imf-world-economic-outlook

All from the IMF DataMapper API, WEO October 2026 (retrieved 2026-12-04, archived in `archive/`). Claims in the README, the description and the three views:

- World (WEOWORLD) gross debt % of GDP: 2007 59.8, 2019 82.2, 2020 97.5, 2022 89.2, 2026 94.6, 2030 100.3, 2031 101.5; first year above 100 is 2030.
- Advanced economies (ADVEC) debt 2026 107.8, 2031 115.2; emerging and developing (OEMDC) 2026 76.2, 2031 84.2; US 2007 65.0, 2026 126.8, 2031 145.0.
- 2026 budget balance: 189 economies with a value, 41 below -5, 155 below 0; US -8.5.
- Real GDP growth 2026 below zero in 14 economies (Kuwait -16.7, Iraq -16.0, Qatar -15.6, Bahrain -11.3, Iran -7.6); 2027 below zero: Bolivia, Equatorial Guinea, Haiti.
- World growth negative only in 2009 (-0.4) and 2020 (-2.7) since 1980; forecasts 2026-2031 between 3.1 and 3.4.
- World inflation: 2022 8.7, 2025 4.1, 2026 4.7, 2031 3.1; 2010-2019 values between 2.7 and 4.9; 2026 inflation above 10 in 23 of 191 economies; Venezuela 467.9.
- World inflation 8.7 in 2022 is the highest since 1996 (9.5 in 1996; every year 1997-2021 is below 8.7).
- Row counts: 9,386 country rows (197 economies), 1,618 aggregate rows (32 groups), years 1980-2031.

Recompute (run in the dataset root; Node 18+, no dependencies):

```sh
node --input-type=module -e '
import {readFileSync} from "node:fs"; import {parseCSV} from "./scripts/csv.mjs";
const R=(f)=>parseCSV(readFileSync(f,"utf8")).records;
const C=R("data/weo-by-country.csv"), A=R("data/weo-aggregates.csv");
const a=(c,y,k)=>+A.find(r=>r.code===c&&+r.year===y)[k], c=(i,y,k)=>+C.find(r=>r.iso3===i&&+r.year===y)[k];
const W=A.filter(r=>r.code==="WEOWORLD");
const yr=(y,k)=>C.filter(r=>+r.year===y&&r[k]!=="");
console.log(JSON.stringify({rows:[C.length,A.length], countries:new Set(C.map(r=>r.iso3)).size, groups:new Set(A.map(r=>r.code)).size,
 world_debt:[2007,2019,2020,2022,2026,2030,2031].map(y=>[y,a("WEOWORLD",y,"gov_debt")]), first_over_100:W.find(r=>+r.gov_debt>100).year,
 adv:[a("ADVEC",2026,"gov_debt"),a("ADVEC",2031,"gov_debt")], em:[a("OEMDC",2026,"gov_debt"),a("OEMDC",2031,"gov_debt")], us:[2007,2026,2031].map(y=>c("USA",y,"gov_debt")), us_bal:c("USA",2026,"gov_balance"),
 bal2026:{n:yr(2026,"gov_balance").length, below5:yr(2026,"gov_balance").filter(r=>+r.gov_balance<-5).length, deficit:yr(2026,"gov_balance").filter(r=>+r.gov_balance<0).length},
 shrink2026:yr(2026,"gdp_growth").filter(r=>+r.gdp_growth<0).map(r=>[r.country,+r.gdp_growth]).sort((x,y)=>x[1]-y[1]),
 shrink2027:yr(2027,"gdp_growth").filter(r=>+r.gdp_growth<0).map(r=>r.country),
 world_growth_negative:W.filter(r=>+r.gdp_growth<0).map(r=>[r.year,r.gdp_growth]), growth_fc:W.filter(r=>+r.year>=2026).map(r=>+r.gdp_growth),
 infl:[2022,2025,2026,2031].map(y=>[y,a("WEOWORLD",y,"inflation")]), infl_2010s:W.filter(r=>+r.year>=2010&&+r.year<=2019).map(r=>+r.inflation),
 infl_over10:[yr(2026,"inflation").filter(r=>+r.inflation>10).length, yr(2026,"inflation").length], ven:c("VEN",2026,"inflation")}))'
```
