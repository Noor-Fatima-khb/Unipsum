# Unipsum

**Realistic, culturally accurate mock data for designers and developers, so you can stop using Lorem Ipsum and John Doe.**

**[Try the live playground →](https://noor-fatima-khb.github.io/Unipsum/)**

> [!IMPORTANT]
> **Everything Unipsum produces is fake.** Every name, phone number, email, address, restaurant, flight booking and lab result is randomly generated. It is built to *look* realistic so designs can be tested against believable content. It does **not** describe real people, businesses, flights or patients, and it must not be presented as real data. Every API/library response carries `"synthetic": true` and a `notice` field, the playground shows a "Not real" banner, and the API sends an `X-Data-Notice` header.

Placeholder data hides design problems. “John Doe, 123 Main St” never overflows a card. *“Miguel Ángel Hernández García”* does. Neither does a right-to-left Arabic address, a ¥1,280 price with no decimals, a ₹1,66,120 fare in lakh grouping, or a lab value flagged **LL**. Unipsum generates that kind of data for four domains and fifteen locales. You can use it as a **web playground**, a **REST API**, a **JS library**, or a **Figma plugin**.

![People in Egypt: Arabic script, three-part names, Eastern Arabic numerals in the native address](docs/img/people-eg.png)

| Domain | What makes it realistic |
|---|---|
| **People** | Real naming structures: family-name-first CJK in native script plus romanisation, Spanish/Mexican double surnames, Brazilian maternal+paternal order, Egyptian three-part patronymics. **Regionally coherent**: a Tamil name gets a Chennai address, a Pashtun name gets Peshawar, a Yoruba name gets Lagos. Local address formats, phone formats, email providers. |
| **Menus** | 12 cuisines × ~20 real dishes with native names (唐揚げ, 김치찌개, 麻婆豆腐), dietary tags, and **prices in local currency at local price levels**, rounded the way menus write them (¥1,250 · 12,50 € · Rs 1,110 · ₦4,850). |
| **Flights** | 50 real airports and 34 real airlines with their actual hubs. Great-circle distances, jet-stream-adjusted block times, **correct local times, UTC offsets and DST** via `Intl`, sensible connections through real hubs, record locators that skip 0/O/1/I, boarding-pass names (`SATO/HARUTO MR`). |
| **Lab panels** | CBC, BMP, lipid, thyroid, HbA1c and liver panels with published adult reference ranges (sex-specific where they should be), **H/L/HH/LL flags**, and the unit system each country actually reports in (mg/dL in the US, mmol/L and g/L in the UK/EU). **Clinical profiles** (iron deficiency, prediabetes, CKD, hypothyroid…) shift related analytes together, so each panel tells a coherent story. |

<table><tr>
<td><img src="docs/img/menu-ja.png" alt="Japanese izakaya menu priced in yen"></td>
<td><img src="docs/img/flights-pk.png" alt="Flight itineraries from Pakistan with correct time zones"></td>
</tr><tr>
<td><img src="docs/img/labs-gb.png" alt="UK lab report in SI units with iron-deficiency flags"></td>
<td>

### Locales

`en-US` `en-GB` `fr-FR` `de-DE` `es-ES` `es-MX` `pt-BR` `ja-JP` `ko-KR` `zh-CN` `ar-EG` `en-PK` `en-IN` `en-NG` `tr-TR`

### Safe by default

- Emails use `example.com/.net/.org` (pass `safeEmails: false` for realistic providers in mockups)
- US numbers use **555-0100–0199** and UK numbers use **Ofcom’s drama ranges**, both reserved for fiction
- Restaurant names are invented
- Lab reports are stamped **SYNTHETIC: not for clinical use**

</td></tr></table>

---

## 1. Playground

Live at **[noor-fatima-khb.github.io/Unipsum](https://noor-fatima-khb.github.io/Unipsum/)**, or open **`docs/index.html`** locally (a single self-contained file that works offline). Pick a dataset and locale, switch between **Preview / JSON / CSV / API**, and copy or download the data. The URL keeps your settings, so you can share a link to an exact dataset.

## 2. API

```bash
npm install
npm run build    # builds the bundle, playground and Figma UI
npm start        # http://localhost:8787
```

```
GET /api/v1/meta
GET /api/v1/people?locale=ko-KR&count=20&seed=onboarding
GET /api/v1/menu?locale=en-PK&cuisine=pakistani&seed=demo
GET /api/v1/flights?locale=ja-JP&from=HND&to=SFO&cabin=Business
GET /api/v1/labs?locale=en-GB&panels=cbc,bmp&profile=iron-deficiency
        &format=json | rows | csv
```

Zero runtime dependencies (Node’s `http` module only). Includes CORS and a small rate limit. Same seed + same options always returns the same data.

## 3. Library

```js
import { generate, rows, toCSV } from 'unipsum';

const res = generate('flights', { locale: 'en-IN', from: 'BLR', count: 5, seed: 'checkout-v2' });
console.table(rows(res));                 // flat rows for tables
fs.writeFileSync('flights.csv', toCSV(rows(res)));   // Excel-friendly (UTF-8 BOM)
```

A browser build is in `dist/unipsum.js` (`window.Unipsum`).

## 4. Figma plugin

1. Figma → **Plugins → Development → Import plugin from manifest…** → `figma-plugin/manifest.json`
2. Name the text layers in your component after fields: `#fullName`, `#email`, `#price`, `#departTime`… (the plugin lists every field and you can click one to copy it).
3. Select **several cards**, **one list frame** (each child gets filled), or **plain text layers** (pick a field).
4. Pick a domain and locale and press **Fill selection**. Layers named `#avatarColor` get a fill colour.

Data is generated inside the plugin, so it needs **no network access**. Generation runs in the UI iframe (full `Intl` support for currencies and time zones), and the sandboxed main thread only writes text.

---

## How it works

```
src/
  rng.js            seeded PRNG (mulberry32 + murmur3 finaliser), forked per record
  money.js          USD-equivalent → local price level → FX → local rounding → Intl format
  data/locales.js   15 locale packs: names by region, address formats, phones, emails, units
  data/cuisines.js  12 cuisines, dishes with native names, tags, relative prices
  data/aviation.js  airports (lat/lon/IANA tz), airlines + hubs + fleets
  gen/*.js          people · menu · flights · labs  (+ *Rows flatteners)
server/server.js    zero-dependency REST API
web/playground.html → docs/index.html (bundle inlined, single file)
figma-plugin/       manifest, code.js (main thread), src/ui.html → ui.html
```

**Some choices worth pointing out**

- *Forked RNG streams.* Each record gets its own stream (`rng.fork(i)`), so adding a field later doesn’t reshuffle every other value in existing mockups.
- *Time zones without a library.* `zonedToUtc` does two passes against `Intl.DateTimeFormat` offsets, which handles DST edges correctly. The tests check New York in January (UTC−5) and July (UTC−4), and India’s +5:30.
- *No fake nonstops.* A nonstop needs an airline hubbed at one end, and the other end must be a major gateway (or the flight must be domestic/regional). Otherwise the generator routes through a real hub with a detour under 30%.
- *Coherent lab stories.* Profiles are z-score shifts across related analytes, not random out-of-range values.

## Tests

```bash
npm test   # 18 tests
```

They cover determinism, every locale × domain, CJK name order, double surnames, regional coherence, fictional phone ranges, local price rounding, published great-circle distances, DST, itinerary consistency, flag-vs-range agreement, SI conversion, CSV escaping, the HTTP API, and the Figma plugin (run against a mocked `figma` global).

## Limitations

- Exchange rates and price levels are static approximations, chosen so prices look right, not for accounting.
- Flight numbers, schedules and fares are generated, not real timetables.
- Reference ranges follow commonly published adult values; real labs vary. **Never use for clinical decisions.**
- 15 locales is a start. Adding one means adding one object in `src/data/locales.js`, and PRs are welcome.

## License

MIT
