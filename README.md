# Ghana Forest Loss Explorer

Mapping tree cover loss across Ghana's 16 regions and 260 districts from 2001 to 2024, using Hansen Global Forest Change data, Google Earth Engine, Python and an interactive web dashboard.

**[Open the interactive dashboard](https://benjaminokuaddo34.github.io/ghana-forest-loss-explorer/web/)**

![Tree cover loss by district, 2001 to 2024](maps/static/cumulative_loss_2001_2024.png)

## Contents

1. [Overview](#1-overview)
2. [Key findings](#2-key-findings)
3. [Dashboard and maps](#3-dashboard-and-maps)
4. [Data and methods](#4-data-and-methods)
5. [Results tables](#5-results-tables)
6. [Limitations](#6-limitations)
7. [Repository structure](#7-repository-structure)
8. [How to reproduce](#8-how-to-reproduce)
9. [Project status](#9-project-status)
10. [Data credits and license](#10-data-credits-and-license)

## 1. Overview

**Category:** Remote sensing, environmental analysis, GIS, web dashboard
**Study area:** Ghana, summarised by 16 regions and 260 districts
**Period:** annual tree cover loss, 2001 to 2024
**Tools:** Google Earth Engine, Python, GeoPandas, QGIS, HTML, Tailwind CSS, MapLibre GL JS, Chart.js

### Question

Where has Ghana lost tree cover, when did it happen, and how does it differ between regions and districts once each area's starting forest is taken into account?

### What this project does

- Retrieves the Hansen Global Forest Change dataset (version 1.12) through Google Earth Engine.
- Defines forest as at least 30% tree canopy in 2000, and measures tree cover loss in hectares for every district and year.
- Rolls district results up to the 16 regions, and checks that district and national totals agree.
- Tests how sensitive the results are to the canopy threshold (10%, 30% and 50%).
- Publishes an interactive dashboard with a year slider, a district map, region selector and trend charts, plus static maps made in QGIS.

## 2. Key findings

All figures use forest defined as at least 30% tree canopy in 2000, and cover tree cover loss from 2001 to 2024.

- **About a quarter of Ghana's 2000 forest has lost its tree cover.** Ghana had about 6.97 million ha of forest in 2000, and about 1.75 million ha of it was lost by 2024, roughly 25%.
- **Loss is concentrated in the south.** Western, Ashanti, Eastern, Central and Western North regions held about 80% of the 2000 forest and account for about 84% of the loss.
- **Western Region leads.** It lost about 431,000 ha (32% of its 2000 forest), ahead of Ashanti (about 411,000 ha, 27%), Eastern (about 246,000 ha, 25%) and Central (about 227,000 ha, 30%).
- **Hectares and shares tell different stories.** Among the large forest regions, Central ranks fourth by hectares but second by share lost, while Western North has lost the smallest share (17%) despite holding a lot of forest.
- **Peri-urban Greater Accra lost a large share of a small forest.** The region lost about 40% of its roughly 7,700 ha. Districts such as Adenta (about 77%), Ga East (about 66%) and Kpone Katamanso (about 57%) lost the most. This fits urban expansion, but the data cannot confirm the cause.
- **The southern pattern does not depend on the canopy threshold.** Western Region lost 31.7%, 32.1% and 32.2% of its forest at 10%, 30% and 50% canopy.
- **Loss was concentrated in a few districts.** Eight of the ten districts with the most loss are in Western Region. Prestea/Huni Valley lost the most, about 66,300 ha (38% of its 2000 forest), followed by Wassa Amenfi Central (about 51,400 ha) and Atwima Mponua in Ashanti (about 47,300 ha).
- **Annual loss is much higher after 2012, but this should be read with care.** Loss averaged about 36,800 ha a year from 2001 to 2012 and about 109,200 ha a year from 2013 to 2024. Loss was highest in 2018, 2020 and 2014, and lowest in 2004, 2010 and 2003. The Hansen detection method was improved over the years, so part of this difference may come from the data and not from the ground. This project describes the pattern and does not claim a trend.
- **High percentages in the north reflect small forests.** Of the districts with at least 100 ha of forest in 2000, only three lost 75% or more (North East Gonja, East Gonja and Pru East), and each had under 270 ha of forest. In the savanna regions and the forest-to-savanna transition, a few pixels change the percentages a lot, and they swing widely between canopy thresholds.


## 3. Dashboard and maps

### Interactive dashboard

**[Open the interactive dashboard](https://benjaminokuaddo34.github.io/ghana-forest-loss-explorer/web/)**

![Ghana Forest Loss Explorer dashboard](docs/dashboard.png)

- Drag the **year slider** (2001 to 2024) to recolour the district map, or press **play** to animate through the years.
- **Hover** over a district for its loss in the selected year, its total loss since 2001, and its forest area in 2000.
- **Click** a district, or pick a **region** from the dropdown, to see its trend chart and summary cards (total loss, peak year, and share of 2000 forest lost). The chart highlights the selected year.
- **Grey districts** had under 10 ha of forest in 2000, so there is little to lose.
- **Percentages are hidden** where forest in 2000 was under 5,000 ha (regions) or 100 ha (districts), because a few pixels can swing them. Hectares are always shown.
- An **About this data** panel explains the definitions and limits on the page itself.

### Static maps

Made in QGIS from the district results. Both use forest defined as at least 30% canopy in 2000.

**Tree cover loss by district, 2001 to 2024 (hectares)**

![Tree cover loss by district, 2001 to 2024](maps/static/cumulative_loss_2001_2024.png)

**Share of 2000 forest lost by district**

![Share of 2000 forest lost by district](maps/static/pct_forest_lost_2001_2024.png)

Grey on the first map means under 10 ha of forest in 2000. Grey on the second means under 100 ha, where the percentage is not shown. The QGIS project is in [`qgis/ghana_forest_loss.qgz`](qgis/ghana_forest_loss.qgz).

## 4. Data and methods

### Data

| Dataset | Use |
|---|---|
| Hansen Global Forest Change v1.12 (University of Maryland, via Google Earth Engine) | Tree canopy cover in 2000 (`treecover2000`) and year of loss (`lossyear`), 2001 to 2024, at about 30 m |
| geoBoundaries ADM1 | 16 regions (CC BY 4.0) |
| geoBoundaries ADM2 | 260 districts (CC BY 4.0) |

The Hansen `gain` band is not used. It covers 2000 to 2012 only and was not updated in later versions, so it cannot be netted off against recent loss.

### Definitions

- **Forest:** a pixel with at least 30% tree canopy cover in 2000.
- **Tree cover loss:** a forest pixel that Hansen records as lost in a given year. This is the removal of tree cover, not necessarily deforestation (see [Limitations](#6-limitations)).
- **Area:** pixel areas in hectares, calculated from each pixel's true ground area.
- **Share lost:** loss divided by the area's own forest in 2000. Regional shares are calculated from summed hectares, not by averaging district percentages.

### Processing steps

1. **Load Hansen** in Earth Engine and confirm the release covers 2001 to 2024.
2. **Load boundaries** with GeoPandas and check them: 16 regions, 260 districts, EPSG:4326, and unique district IDs.
3. **Assign each district to a region** by testing which region polygon contains a point inside the district. All 260 districts matched a region.
4. **Simplify boundaries slightly** (about 20 m) before sending them to Earth Engine, which is below the size of a Hansen pixel.
5. **Build the forest mask** (canopy of at least 30% in 2000) and a mask of forest pixels that were lost.
6. **Sum forest area in 2000** for each district, then **sum loss by year** for each district, at 30 m. The calculation ran one region at a time, with each result saved to disk.
7. **Fill in zeros** so every district has a row for every year (260 districts × 24 years = 6,240 rows).
8. **Roll up to the 16 regions** by summing districts, so region and district figures always agree.
9. **Test sensitivity** to the canopy threshold at 10%, 30% and 50%.
10. **Export** simplified boundaries (about 50 m) and compact statistics for the dashboard, keyed by district ID, and build a layer for the QGIS maps from the full-detail boundaries.

### Validation

| Check | Result |
|---|---|
| Districts and rows | 260 districts and 6,240 rows, none missing |
| Loss exceeding forest | No district lost more than its 2000 forest |
| District total vs national calculation, forest | 6,969,257 ha vs 6,960,770 ha (+0.12%) |
| District total vs national calculation, loss | 1,752,082 ha vs 1,751,732 ha (+0.02%) |
| Region totals vs district totals | Equal (asserted in the notebook) |

The small differences come from the district and national calculations using slightly different simplified boundaries.

### Canopy threshold sensitivity

| Threshold | Forest in 2000 | Loss 2001 to 2024 | Share lost |
|---|---|---|---|
| 10% | 18.48 million ha | 2.31 million ha | 12.5% |
| 30% (used) | 6.96 million ha | 1.75 million ha | 25.2% |
| 50% | 4.26 million ha | 1.13 million ha | 26.6% |

Absolute totals depend heavily on the definition of forest, so every hectare figure in this project refers to the 30% threshold. The share lost is similar at 30% and 50%. At 10%, much sparse savanna woodland counts as forest and little of it is lost, so the share falls. The large southern forest regions give almost the same share lost at every threshold (Western Region: 31.7%, 32.1% and 32.2%), while the northern regions do not, because they have very little forest. The sensitivity test used the ADM1 region boundaries, so small-area figures differ slightly from the district roll-up.

### Showing results honestly

- **Percentages are hidden where forest was too small to measure.** A single pixel is about 0.09 ha, so a district with a few hectares of forest can show a share of 100% from a handful of pixels. Shares are hidden below 100 ha of forest (districts) and 5,000 ha (regions). Hectares are always shown. These cut-offs are judgment calls, not scientific thresholds.
- **Districts with under 10 ha of forest** are shown in grey on the hectare map, because there is almost nothing there to lose.
- **Districts are the unit of analysis.** Names can repeat or be spelled inconsistently, so every join uses the geoBoundaries district ID.

## 5. Results tables

All tables are in [`reports/`](reports/). Hectares are tree cover loss on forest defined as at least 30% canopy in 2000, except for the sensitivity table.

| File | Rows | Contents |
|---|---|---|
| [`national_loss_by_year.csv`](reports/national_loss_by_year.csv) | 24 | National loss per year in hectares, and that year's loss as a percent of 2000 forest (`pct_of_2000_forest`, not cumulative) |
| [`region_loss_by_year.csv`](reports/region_loss_by_year.csv) | 384 | Loss per year for each of the 16 regions (16 regions × 24 years), with each region's 2000 forest area |
| [`district_loss_by_year.csv`](reports/district_loss_by_year.csv) | 6,240 | Loss per year for each of the 260 districts (260 districts × 24 years), with its region, geoBoundaries ID (`shapeID`) and 2000 forest area |
| [`threshold_sensitivity.csv`](reports/threshold_sensitivity.csv) | 48 | Forest area, total loss and share lost for each of the 16 regions at 10%, 30% and 50% canopy thresholds |

Notes on using the tables:

- Join on `shapeID`, not on district names. Names can repeat or be spelled inconsistently.
- `forest_2000_ha` repeats on every year's row, so take one row per district or region before summing it.
- The sensitivity table uses the ADM1 region boundaries directly, so its 30% rows differ slightly from the district roll-up in `region_loss_by_year.csv`. The difference is negligible for large regions but noticeable where forest is tiny.
- The dashboard reads compact versions of these results from [`web/data/`](web/data/) (`stats.json`, `districts.geojson` and `regions.geojson`), which are generated by notebook 04.

### Notebooks

| Notebook | Contents |
|---|---|
| [`01_data_exploration.ipynb`](notebooks/01_data_exploration.ipynb) | Earth Engine setup, the Hansen bands, Ghana's regions, forest area in 2000 and national loss by year |
| [`02_district_loss.ipynb`](notebooks/02_district_loss.ipynb) | Districts assigned to regions, loss by year for all 260 districts, validation checks, region roll-up |
| [`03_threshold_sensitivity.ipynb`](notebooks/03_threshold_sensitivity.ipynb) | Totals and regional shares at 10%, 30% and 50% canopy |
| [`04_export_dashboard_data.ipynb`](notebooks/04_export_dashboard_data.ipynb) | Simplified boundaries and statistics for the dashboard |
| [`05_qgis_layer.ipynb`](notebooks/05_qgis_layer.ipynb) | District summary layer used for the QGIS maps |

## 6. Limitations

### What the data measures

- **Tree cover loss is not deforestation.** Hansen records the removal of tree cover. That includes plantation harvest, fire and natural disturbance, and it does not show whether the land stays cleared or is later replanted.
- **Regrowth is not netted off.** Hansen's gain layer covers 2000 to 2012 only, so it cannot offset recent loss. The loss figures are gross loss.
- **Only the 2000 forest is counted.** Trees established after 2000 are not part of the baseline, so their loss is not included.
- **Degradation is mostly invisible.** Hansen detects stand-replacing disturbance at about 30 m. Selective logging and clearings smaller than a pixel may be missed.
- **Causes are not identified.** Cocoa and other farming, logging, mining and fire can all look the same from space. Any explanation, such as urban expansion around Accra, is interpretation and not something the data shows.

### Comparing years and thresholds

- **Annual loss is much higher after 2012, but this is not necessarily a trend.** Loss averaged about 36,800 ha a year from 2001 to 2012 and about 109,200 ha a year from 2013 to 2024. The Hansen detection method was improved over the years, so part of this difference may come from the data and not the ground. This project describes the pattern and does not claim a trend.
- **Totals depend on the definition of forest.** Forest area in 2000 ranges from 4.26 million ha (50% canopy) to 18.48 million ha (10% canopy). All hectare figures here use 30%. The share lost is similar at 30% and 50% but lower at 10%.
- **The threshold affects some regions more than others.** The large southern forest regions give almost the same share lost at every threshold. The northern regions and the transition zone, such as Bono East (5.9%, 13.2% and 28.8%), do not.

### Small forests and percentages

- **Shares are unreliable where forest is small.** A single pixel is about 0.09 ha, so a few pixels can swing a percentage. The three districts that lost 75% or more of their forest each had under 270 ha of it. The dashboard and maps hide percentages below 100 ha of forest (districts) and 5,000 ha (regions). These cut-offs are judgment calls, not scientific thresholds.
- **Hectares and shares answer different questions.** Hectares favour large districts, and shares favour areas with little forest to begin with. Read them together.

### Boundaries and processing

- **Boundaries come from geoBoundaries** and may differ from the official Ghana Statistical Service boundaries. Ghana's administrative areas have also changed over time. The files used here contain 16 regions and 260 districts.
- **Districts were assigned to regions with a point-in-polygon test.** All 260 matched a region, but a district that straddles a region boundary is assigned to one region only.
- **Boundaries were simplified.** Calculations used a tolerance of about 20 m, below the size of a Hansen pixel. The web map uses about 50 m, which can leave tiny gaps or overlaps along shared borders. Statistics are not affected by the web simplification.
- **Small differences between tables are expected.** District and national totals agree within 0.12% for forest and 0.02% for loss. The sensitivity table uses the ADM1 region boundaries directly, so its figures differ slightly from the district roll-up.

### Validation

- **The checks are internal.** The pipeline was checked for missing districts, loss exceeding forest, and agreement between district, region and national totals. The results were not compared against ground observations or independent forest datasets.
- **The dashboard shows a fixed snapshot.** It reads pre-computed files, so it does not update when Hansen releases a new version. Re-running the notebooks regenerates them.

## 7. Repository structure

```text
ghana-forest-loss-explorer/
│
├── data/                      # Not tracked by Git (boundaries, local outputs)
│   ├── raw/
│   ├── interim/               # includes the per-region cache from notebook 02
│   ├── processed/             # QGIS layer (GeoPackage)
│   └── external/              # geoBoundaries files go here
│
├── docs/
│   └── dashboard.png          # dashboard screenshot
│
├── maps/
│   └── static/                # QGIS maps
│
├── notebooks/
│   ├── 01_data_exploration.ipynb
│   ├── 02_district_loss.ipynb
│   ├── 03_threshold_sensitivity.ipynb
│   ├── 04_export_dashboard_data.ipynb
│   └── 05_qgis_layer.ipynb
│
├── qgis/
│   └── ghana_forest_loss.qgz
│
├── reports/                   # Results tables (CSV)
│
├── src/                       # Reusable code (planned)
│
├── web/                       # Static dashboard
│   ├── index.html
│   ├── js/app.js
│   └── data/                  # stats.json, districts.geojson, regions.geojson
│
├── .env.example
├── .gitattributes
├── .gitignore
├── requirements.txt
├── LICENSE
└── README.md
```

## 8. How to reproduce

1. **Clone the repository** and create a Python environment:

   ```powershell
   python -m venv .venv
   .venv\Scripts\Activate.ps1
   pip install -r requirements.txt
   ```

2. **Register for Google Earth Engine** (non-commercial use) and create a Google Cloud project. In the project, enable the Earth Engine API and complete the Earth Engine registration. Both steps are needed.
3. **Authenticate:**

   ```powershell
   python -c "import ee; ee.Authenticate()"
   ```

4. **Set your configuration.** Copy `.env.example` to `.env` and set `EE_PROJECT` to your project ID. Check that `HANSEN_ASSET` matches the latest version in the Earth Engine data catalog. `CANOPY_THRESHOLD` is 30 by default.
5. **Download the boundaries** from geoBoundaries for Ghana, as GeoJSON, and save them as:

   ```
   data/external/gha_adm1.geojson   (regions)
   data/external/gha_adm2.geojson   (districts)
   ```

6. **Run the notebooks in order:** `01`, `02`, `03`, `04`, then `05` if you want the QGIS layer. Notebook 02 saves each region's result to `data/interim/district_cache/`, so an interrupted run can be resumed. Notebook 03 is independent of 04 and 05. Notebook 04 writes the dashboard files to `web/data/`.
7. **View the dashboard locally:**

   ```powershell
   python -m http.server 8000 --directory web
   ```

   Then open http://localhost:8000. Use the local server and do not open `index.html` directly, because browsers block the data files when a page is opened from disk.

Boundary files, the QGIS layer and other large outputs are not stored in the repository. Credentials and your `.env` file are never committed. To use the QGIS project, run notebook 05 first so that the layer exists in `data/processed/`.

## 9. Project status

**Current stage:** analysis, dashboard and static maps are complete.

| Item | Status |
|---|---|
| Earth Engine extraction, national totals | Complete |
| District and region loss by year (260 districts) | Complete |
| Validation checks and threshold sensitivity | Complete |
| Interactive dashboard | Complete |
| Static maps (QGIS) | Complete |
| Written README | Complete |
| Published on GitHub Pages | Complete |
| Reusable code in `src/` | Planned |

## 10. Data credits and license

**Data**

- Hansen, M. C., et al. High-Resolution Global Maps of 21st-Century Forest Cover Change. *Science* 342, 850-853 (2013). doi:10.1126/science.1244693. Data from the University of Maryland, Google, USGS and NASA, version 1.12, accessed through Google Earth Engine (CC BY 4.0).
- Region and district boundaries: geoBoundaries (CC BY 4.0).
- Basemap in the dashboard: CARTO, with map data from OpenStreetMap contributors.

**Software:** Google Earth Engine, Python, GeoPandas, pandas, QGIS, MapLibre GL JS, Chart.js, Tailwind CSS.

**License:** this project is published under the MIT License (see [`LICENSE`](LICENSE)). External datasets keep their own licenses.

**Author:** Benjamin Oku Addo