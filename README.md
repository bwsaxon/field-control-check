# Field Control Check

One location search answers three questions for a job site:

1. **Can RTKdata corrections reach it?** Shows the nearest of 4,010 base stations, the expected H/V precision (R12i spec, 8/15 mm + 1 ppm), and whether a backup base is in range.
2. **Will a phone hold NTRIP there?** Shows FCC-reported AT&T, T-Mobile and Verizon coverage within 1.5 km.
3. **Which NGS control is nearby?** Loads marks live from NGS, with quality classes, filters, datasheets, and the expected RTK precision at each mark.

You can search by phone GPS, an address, a ZIP, "City, ST", decimal or DMS coordinates, NGS compact DMS (`N433654.0 W1161208.0`), a PID (`OH1124`), a Google Maps link, or by tapping the map or an office pin. Add `?q=...` to the URL to open a site directly, for example `.../?q=OH1124`.

## Put it online (needs HTTPS for phone GPS)

Use either option. Both are free.

- **Netlify Drop:** open https://app.netlify.com/drop and drag this whole folder onto the page. You get an https link right away.
- **GitHub Pages:** push this folder to a repository, then go to Settings > Pages > Deploy from branch.

On a phone, open the link and choose **Add to Home Screen** (iPhone: Share menu; Android: browser menu > Install app). It then opens full-screen like a native app.

## NGS data and the optional proxy

NGS marks load from NGS's own datasheet feature service on ArcGIS Online, which NGS refreshes weekly and uses for its NGS Map. Browsers can read it directly, so no setup is needed. If it is ever down, the app falls back to the NGS Data Explorer API.

The only thing that needs a proxy is the **Show datasheet text** button, because the NGS datasheet page doesn't allow other sites to read it. The **Official datasheet** link always works. To enable the in-app text, deploy `ngs-proxy-worker.js` or an equivalent route on your own server:

1. Go to dash.cloudflare.com > Workers & Pages > Create > Hello World.
2. Paste the file and deploy.
3. In the app, open **Settings** and paste `https://<your-worker>.workers.dev/?url=`.


## Data sources

| Data | Source | Updates |
|---|---|---|
| RTK base stations | RTKdata Base Station Geofences KMZ, 2026-09-18 (built into index.html) | Rebuild when RTKdata publishes a new file |
| Cellular coverage | FCC Broadband Data Collection, June 30, 2026, H3 tiles from `5.222.73.49.sslip.io` (same host as the RTK site check page) | Live fetch; falls back to a ZIP-density estimate if the host is unreachable |
| NGS marks | NGS Datasheets Feature Service (ArcGIS Online), with the NGS Data Explorer API as backup | Weekly |
| Geocoding | OpenStreetMap Nominatim, with a built-in ZIP and city fallback | Live |
| Basemaps | OpenStreetMap, Esri imagery, USGS Topo | Live |

## Staking out NGS marks in Trimble Access

Open a mark, then use the **Stake out in Trimble Access** panel:

- Choose **US survey ft**, **Intl ft** or **Meters**. NGS publishes State Plane and NAVD 88 values in meters; the app converts them (sft = m × 3937/1200, ift = m ÷ 0.3048). Your choice is remembered.
- Tap **Copy** beside Point name, Northing, Easting, Elevation or Code and paste each into Key in › Points.
- **Copy whole point** gives one line, `P,N,E,Elev,Code`, ready to paste into a .csv.
- On the NGS control tab, **Trimble P,N,E,Elev,Code file** downloads every filtered mark that has State Plane values as a CSV with no header row. Import it into the job as comma-delimited P,N,E,Elev,Code.

Check the panel's line for the zone and NAD 83 adjustment. Many marks are published on older adjustments such as (1986) or (1992), and hand-held positions are good only to several meters. The panel warns about both.

## NGS quality classes

| Class | Horizontal | Vertical |
|---|---|---|
| 1 | Adjusted, with ellipsoid height, network accuracy, or order A/B (GNSS geodetic) | Adjusted NAVD 88, 1st-order leveling |
| 2 | Adjusted, classical (1st–3rd order) | Adjusted or posted, 2nd/3rd order |
| 3 | Hand-held GPS or scaled from a map | GPS-derived, VERTCON, computed |
| 4 | No published horizontal position | No published orthometric height |

"Best of both" colors each mark by whichever of its H or V class is better. Coloring and filtering are separate: the filters below always apply to both horizontal and vertical.

**Presets** (one tap, above the list): All marks · Geodetic H1 · Leveled benchmarks (V1–V2) · Primary control (H1 or V1) · GNSS check-in (H1, open sky, stability A/B, good condition) · Stakeout-ready (H1, NAD 83(2011), good condition).

**Detailed filters** (Classify & filter): horizontal class, vertical class, horizontal position source, horizontal order, NAD 83 adjustment, vertical order and class, maximum horizontal network accuracy (cm), NAD 83(2011) only, plus mark type, condition, stability, sky view, heights and recovery year. Turning a value off is remembered, and values first seen in a new area show by default. Marks recorded as not found or destroyed are hidden by default; turn them on under Condition.

All values are planning estimates. Check into known control on every job.
