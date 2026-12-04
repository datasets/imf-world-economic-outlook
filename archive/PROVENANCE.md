# Provenance

Retrieved 2026-12-04 by `scripts/fetch.mjs`. No key or login is needed. Every request sends `User-Agent: datahub-commons-refresh/1.0 (+https://github.com/datasets; hello@datahub.io)`; no personal details. Terms were read before any download. The IMF API returns 403 to a browser-like User-Agent and 200 to this honest one; the fetch script fails on any non-200 and does not work around blocks.

## What was fetched

The IMF DataMapper API (https://www.imf.org/external/datamapper/api/v1/), the IMF's own interface to the World Economic Outlook database (the primary source; no republisher). Five indicators (JSON, entity -> year -> value) and four code lists, plus the IMF terms page.

| File | URL | Bytes | sha256 (first 16) |
|---|---|---|---|
| `NGDP_RPCH.json` | https://www.imf.org/external/datamapper/api/v1/NGDP_RPCH | 121784 | `5200170b0f19f025` |
| `PCPIPCH.json` | https://www.imf.org/external/datamapper/api/v1/PCPIPCH | 121340 | `e36fb78dc58c5b50` |
| `GGXWDG_NGDP.json` | https://www.imf.org/external/datamapper/api/v1/GGXWDG_NGDP | 97769 | `bacd0d83be00b655` |
| `GGXCNL_NGDP.json` | https://www.imf.org/external/datamapper/api/v1/GGXCNL_NGDP | 104392 | `3998423e86939c05` |
| `LUR.json` | https://www.imf.org/external/datamapper/api/v1/LUR | 57997 | `26869cca52f939f4` |
| `indicators.json` | https://www.imf.org/external/datamapper/api/v1/indicators | 48417 | `0237c9006063522f` |
| `countries.json` | https://www.imf.org/external/datamapper/api/v1/countries | 7095 | `dd2681215a17614e` |
| `regions.json` | https://www.imf.org/external/datamapper/api/v1/regions | 1080 | `a9c092fae8d2a71a` |
| `groups.json` | https://www.imf.org/external/datamapper/api/v1/groups | 5974 | `cffcc28ae91766ca` |
| `imf-copyright-and-terms.html` | https://www.imf.org/en/About/copyright-and-terms | 12908 | `c1d932fb11f68f22` |

`sources.json` has full hashes and retrieval dates. Indicator metadata (`indicators.json`) gives each indicator's label, unit and `source`: "World Economic Outlook (October 2026)", last modified 2026-10-08. The build reads the vintage from that string and stops if the five indicators disagree.

## Terms

Page: https://www.imf.org/en/About/copyright-and-terms ("IMF Copyright and Usage"), retrieved 2026-12-04 (archived as `imf-copyright-and-terms.html`; checked for embedded tokens, none found). The sections that matter, verbatim (the page's headings and bullets, in order):

> Permission and Allowed Uses
> Users may use Content without written permission under these conditions:
> Creating links to IMF websites is freely permitted provided the link is not misleading and does not imply endorsement or affiliation with the IMF.
> Free non-systematic downloading and/or printing of Content for personal, noncommercial usage only is permitted without any right to resell, redistribute, compile, or create derivative works.
> When reusing IMF Content, include a citation giving credit to the source material. One suggested format is:
> Author. Year of publication. Title of the work. City of publication: Publisher. © IMF. URL or DOI/
> Example provided:
> IMF. 2023. World Economic Outlook, October 2023. Washington, DC: International Monetary Fund. ©IMF. https://doi.org/10.5089/9798400235801.081
> IMF written permission must be obtained for other uses, including:
> Copying or downloading IMF Content in any systematic way.
> Re-using, publishing, and disseminating a substantial amount beyond “Fair Use,” whether for commercial or noncommercial purposes.
> Requests for permissions may be obtained via the Copyright Clearance Center (CCC) at www.marketplace.copyright.com or by emailing copyright@IMF.org.
> Fair Use Definition and Limits
> Fair use is authorized for noncommercial purposes such as criticism, comment, news reporting, teaching, scholarship, or research.
> Fair use limits:
> Up to 1000 words or no more than one-quarter of the content, whichever is less, from any one source.
> A complete citation to clearly identify the source(s) of the excerpted/quoted IMF material should accompany the material.
> Special Terms for Statistical Data (“Data”)
> For the purposes of these special terms, “Data” refers to published statistical data produced or curated by the IMF, including:
> IMF Statistical Data, including but not limited to, International Financial Statistics (IFS), Balance of Payments (BOP), Direction of Trade (DOT), and Government Finance Statistics (GFS);
> World Economic Outlook database;
> Primary Commodity Prices;
> IMF Financial Data;
> Exchange Rate Data; and
> Most statistical data available on www.IMF.org, www.data.IMF.org, or the iData Portal that explicitly identify the International Monetary Fund as the source.
> Users may download, extract, copy, create derivative works, publish, distribute, and use Data obtained from IMF Sites subject to these conditions:
> Distributed or reproduced Data must appear accurately with attribution to the IMF as the source, e.g. “Source: International Monetary Fund, Database Name, <<link to the dataset>>.”
> Users shall not infringe upon the integrity of the Data and shall refrain from any act of alteration of the Data that intentionally affects its nature or accuracy. If material transformation occurs, it must be stated explicitly along with the required source citation.
> Users who make IMF Data available to other Users through any type of distribution or download environment agree to take reasonable efforts to communicate and promote compliance by their users with these terms.
> If IMF Data is sold by Users as a standalone product, sellers must inform purchasers that the Data is available free of charge from the IMF.
> The Data is provided to Users “as is” and without warranty of any kind, either express or implied, including, without limitation, warranties of merchantability, fitness for a particular purpose, and noninfringement.
> The policy of free access and free reuse of IMF Data does not imply a right to obtain confidential or any unpublished data, over which the IMF reserves all rights.
> Except as stated in the Section on Data Usage, all other terms set forth in the general terms and conditions continue to apply to use of IMF Data.
> For any potential commercial reuse of IMF Data, email copyright@imf.org to request permission.
> Prohibitions and Restrictions
> Users may not use the Sites or Content in a manner that:
> 1. disrupts, disables, or overburdens the IMF’s administration and management of the Sites; 2. interferes with another User’s ability to access the Sites, as determined by the IMF at its sole discretion; 3. is disparaging, fraudulent, or unlawful; or 4. is misleading or implies endorsement by or affiliation with the IMF.
> The IMF prohibits bulk download of information by automated technology without explicit permission and reserves the right to terminate access to its Sites or Content.
> The IMF does not permit use of its Content or Sites for the training of large language models (LLMs) without explicit permission.
> For material not attributed to the IMF, users should obtain permission directly from the respective third-party copyright holder.

Reading: the World Economic Outlook database is named as "Data" in the special terms, which allow download, copying, derivative works, publication and distribution with attribution to the IMF, a stated note of any material transformation, and no alteration of the data's nature or accuracy. Commercial reuse needs the IMF's permission (copyright@imf.org). Automated bulk download is prohibited without explicit permission. The terms set no request count or pacing that counts as allowed, so whether a small scripted refresh complies is not settled without the IMF's clarification or permission; the refresh job keeps it minimal (about 10 requests, one second apart, in April, May, October and November only) and stops on any block. Rufus approved publishing semi-closed sources on 2026-12-04 (Factory `raw/2026-12-04-closed-sources-ok.md`). The IMF's terms about training large language models are noted: this dataset is not for that purpose and the README does not grant it.

## What the build does

`scripts/build.mjs` reshapes the five indicator files into `data/weo-by-country.csv` (entities in the IMF country list) and `data/weo-aggregates.csv` (IMF groups and regions), one row per entity and year, adding `weo_vintage` and `is_forecast` (year >= vintage year). Values are copied unchanged (the IMF gives them to one decimal). Rows with no value in any indicator are dropped.

Checks (the build stops if any fails): all five indicators carry the same WEO vintage, not older than 2026-10 (`MIN_VINTAGE`); every entity with data has a label in the IMF country, group or region lists; values are numbers; no duplicate entity-year; at least 180 countries; years 1980 to at least vintage year + 4; at least 1,000 values per indicator; unemployment between 0 and 100; no negative gross debt; the world aggregate exists, has no gaps in GDP growth and is negative in 2020.

## Notes on the IMF's own data

- The country list has 241 entries; 197 have data in at least one indicator. Debt and balance series (gov_debt, gov_balance) mostly start in 2001; unemployment covers about 120 economies.
- The IMF's group codes are not all labelled in one list: `groups.json` and `regions.json` together label every aggregate that has data. The IMF's own label for code `WE` is "Latin America and the Caribbean".
- Entity key `KOS` is Kosovo and `WBG` West Bank and Gaza, as the IMF codes them.
- The IMF's per-country "estimates start after" year is not in the API, so `is_forecast` uses the year rule only.
