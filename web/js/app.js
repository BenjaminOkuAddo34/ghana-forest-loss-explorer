const NO_FOREST_HA = 10;
const NO_FOREST_COLOR = "#d4d4d8";
const BASE_COLOR = "#e6f2df";
const BREAKS = [
  [1, "#fee08b"],
  [10, "#fdae61"],
  [50, "#f46d43"],
  [150, "#d73027"],
  [400, "#a50026"],
];
const BAR_COLOR = "#4a7c59";
const BAR_CURRENT = "#a50026";

const map = new maplibregl.Map({
  container: "map",
  style: "https://basemaps.cartocdn.com/gl/positron-gl-style/style.json",
  center: [-1.0, 7.9],
  zoom: 6,
});
map.addControl(new maplibregl.NavigationControl(), "top-left");

const yearInput = document.getElementById("year");
const yearLabel = document.getElementById("year-label");
const regionSelect = document.getElementById("region");
const popup = new maplibregl.Popup({ closeButton: false, closeOnClick: false });

let stats = null;
let geo = null;
let chart = null;
let nationalLoss = null;
let selection = { type: "national" };

const fmt = (v) => (v >= 10 ? Math.round(v).toLocaleString() : v.toFixed(1));
const sum = (arr) => arr.reduce((a, b) => a + b, 0);

function buildLegend() {
  const rows = [
    [NO_FOREST_COLOR, `Negligible forest (under ${NO_FOREST_HA} ha in 2000)`],
    [BASE_COLOR, "Forest, no loss this year"],
  ];
  BREAKS.forEach(([from, color], i) => {
    const next = BREAKS[i + 1];
    rows.push([color, next ? `${from} to ${next[0]}` : `${from}+`]);
  });
  document.getElementById("legend-rows").innerHTML = rows
    .map(
      ([color, label]) =>
        `<div class="flex items-center gap-2">
           <span class="inline-block w-4 h-3 rounded-sm border border-slate-300" style="background:${color}"></span>
           <span>${label}</span>
         </div>`
    )
    .join("");
}

function paintYear(year) {
  if (!stats) return;
  const i = year - stats.meta.years[0];
  for (const [id, d] of Object.entries(stats.districts)) {
    map.setFeatureState(
      { source: "districts", id },
      { loss: d.loss_ha[i], forest: d.forest_2000_ha }
    );
  }
}

function seriesFor(sel) {
  if (sel.type === "district") {
    const d = stats.districts[sel.id];
    return {
      title: `${d.name} (${d.region} Region)`,
      loss: d.loss_ha,
      forest: d.forest_2000_ha,
      reliable: d.pct_reliable,
    };
  }
  if (sel.type === "region") {
    const r = stats.regions[sel.name];
    return {
      title: `${sel.name} Region`,
      loss: r.loss_ha,
      forest: r.forest_2000_ha,
      reliable: r.pct_reliable,
    };
  }
  const forest = sum(Object.values(stats.regions).map((r) => r.forest_2000_ha));
  return { title: "All of Ghana", loss: nationalLoss, forest, reliable: true };
}

function barColors() {
  const current = Number(yearInput.value);
  return stats.meta.years.map((y) => (y === current ? BAR_CURRENT : BAR_COLOR));
}

function drawChart(s) {
  if (chart) {
    chart.data.datasets[0].data = s.loss;
    chart.data.datasets[0].backgroundColor = barColors();
    chart.update();
    return;
  }
  chart = new Chart(document.getElementById("trend"), {
    type: "bar",
    data: {
      labels: stats.meta.years,
      datasets: [{ data: s.loss, backgroundColor: barColors() }],
    },
    options: {
      plugins: {
        legend: { display: false },
        tooltip: { callbacks: { label: (c) => `${fmt(c.parsed.y)} ha lost` } },
      },
      scales: {
        y: { title: { display: true, text: "Hectares lost" }, beginAtZero: true },
        x: { ticks: { maxTicksLimit: 8 } },
      },
    },
  });
}

function updatePanel() {
  const s = seriesFor(selection);
  const years = stats.meta.years;
  const total = sum(s.loss);
  const peak = s.loss.indexOf(Math.max(...s.loss));

  document.getElementById("panel-title").textContent = s.title;
  document.getElementById("card-total").textContent = `${fmt(total)} ha`;
  document.getElementById("card-peak").textContent = total > 0 ? years[peak] : "-";
  document.getElementById("card-pct").textContent = s.reliable
    ? `${((total / s.forest) * 100).toFixed(1)}%`
    : "n/a";
  drawChart(s);
}

function select(sel) {
  selection = sel;
  regionSelect.value =
    sel.type === "region" ? sel.name : sel.type === "district" ? stats.districts[sel.id].region : "";
  updatePanel();
}

function bboxOf(features) {
  let w = 180, s = 90, e = -180, n = -90;
  const walk = (c) => {
    if (typeof c[0] === "number") {
      w = Math.min(w, c[0]); e = Math.max(e, c[0]);
      s = Math.min(s, c[1]); n = Math.max(n, c[1]);
    } else c.forEach(walk);
  };
  features.forEach((f) => walk(f.geometry.coordinates));
  return [[w, s], [e, n]];
}

const playBtn = document.getElementById("play");
const ICON_PLAY = `<svg viewBox="0 0 24 24" class="h-4 w-4 translate-x-px" fill="currentColor" aria-hidden="true"><path d="M8 5v14l11-7z"/></svg>`;
const ICON_PAUSE = `<svg viewBox="0 0 24 24" class="h-4 w-4" fill="currentColor" aria-hidden="true"><path d="M6 5h4v14H6zM14 5h4v14h-4z"/></svg>`;

function setPlayIcon(playing) {
  playBtn.innerHTML = playing ? ICON_PAUSE : ICON_PLAY;
  playBtn.setAttribute("aria-label", playing ? "Pause" : "Play");
}
setPlayIcon(false);
let timer = null;

function setYear(y) {
  yearInput.value = y;
  yearLabel.textContent = y;
  paintYear(y);
  if (chart) {
    chart.data.datasets[0].backgroundColor = barColors();
    chart.update("none");
  }
}

function stopPlay() {
  clearInterval(timer);
  timer = null;
   setPlayIcon(false);
}

function startPlay() {
  const years = stats.meta.years;
  const last = years[years.length - 1];
  if (Number(yearInput.value) >= last) setYear(years[0]);
    setPlayIcon(true);
  timer = setInterval(() => {
    const next = Number(yearInput.value) + 1;
    if (next > last) {
      stopPlay();
      return;
    }
    setYear(next);
  }, 700);
}

yearInput.addEventListener("input", () => {
  stopPlay();
  setYear(Number(yearInput.value));
});

playBtn.addEventListener("click", () => {
  if (!stats) return;
  timer ? stopPlay() : startPlay();
});

regionSelect.addEventListener("change", () => {
  const name = regionSelect.value;
  if (!name) {
    select({ type: "national" });
    map.flyTo({ center: [-1.0, 7.9], zoom: 6 });
    return;
  }
  select({ type: "region", name });
  const feats = geo.features.filter((f) => f.properties.region_name === name);
  map.fitBounds(bboxOf(feats), { padding: 40 });
});

function showPopup(e) {
  if (!stats) return;
  const d = stats.districts[e.features[0].properties.shapeID];
  if (!d) return;
  const year = Number(yearInput.value);
  const i = year - stats.meta.years[0];
  const total = sum(d.loss_ha);
  const pct = d.pct_reliable
    ? `${Math.round((total / d.forest_2000_ha) * 100)}% of its 2000 forest`
    : "share not shown (very little forest)";

  popup
    .setLngLat(e.lngLat)
    .setHTML(
      `<div class="text-sm">
         <div class="font-semibold">${d.name}</div>
         <div class="text-slate-500 mb-1">${d.region} Region</div>
         <div>${year}: <b>${fmt(d.loss_ha[i])} ha</b> lost</div>
         <div>2001 to ${stats.meta.years.at(-1)}: <b>${fmt(total)} ha</b> (${pct})</div>
         <div class="text-slate-500">Forest in 2000: ${fmt(d.forest_2000_ha)} ha</div>
       </div>`
    )
    .addTo(map);
}

function renderNotes() {
  const m = stats.meta;
  const last = m.years[m.years.length - 1];
  document.getElementById("notes").innerHTML = `
    <p><b>Forest</b> means at least ${m.canopy_threshold_pct}% tree canopy in 2000.
    <br>
       <b>Loss</b> is tree cover loss from ${m.years[0]} to ${last}: the removal of tree cover,
       not necessarily deforestation. It includes plantation harvest and fire, and the data cannot say
       what caused it or whether trees grew back.</p>
    <p><b>Grey districts</b> had under ${NO_FOREST_HA} ha of forest in 2000, so there is little to lose.
       Percentages are hidden where forest was under ${m.min_forest_region_ha.toLocaleString()} ha (regions)
       or ${m.min_forest_district_ha.toLocaleString()} ha (districts), because a few pixels can swing them.
       Hectares are always shown.</p>
    <p>The detection method behind the data was updated over the years, so changes between
       years may partly reflect the data and not the ground. Compare patterns, not trends.</p>
    <p><b>Source:</b> Hansen et al. 2013, <i>Science</i> 342, via Google Earth Engine
       (${m.hansen_asset}). <b>Boundaries</b>: geoBoundaries (CC BY 4.0).
       <br>
       <b>Basemap:</b> CARTO, OpenStreetMap contributors. Data generated ${m.generated}.</p>
       <br>
       <p><b>Made by :</b> Benjamin Oku Addo @ https://github.com/BenjaminOkuAddo34/ghana-forest-loss-explorer </p>
     </div>
   </details>
`;

}

map.on("load", async () => {
  const [g, st] = await Promise.all([
    fetch("data/districts.geojson").then((r) => r.json()),
    fetch("data/stats.json").then((r) => r.json()),
  ]);
  geo = g;
  stats = st;

  const years = stats.meta.years;
  yearInput.min = years[0];
  yearInput.max = years[years.length - 1];
  yearInput.value = years[0];
  yearLabel.textContent = years[0];

  nationalLoss = years.map((_, i) =>
    sum(Object.values(stats.regions).map((r) => r.loss_ha[i]))
  );

  Object.keys(stats.regions)
    .sort()
    .forEach((name) => {
      const opt = document.createElement("option");
      opt.value = name;
      opt.textContent = name;
      regionSelect.appendChild(opt);
    });

  map.addSource("districts", { type: "geojson", data: geo, promoteId: "shapeID" });

  map.addLayer({
    id: "districts-fill",
    type: "fill",
    source: "districts",
    paint: {
      "fill-color": [
        "case",
        ["<", ["coalesce", ["feature-state", "forest"], 0], NO_FOREST_HA],
        NO_FOREST_COLOR,
        ["step", ["coalesce", ["feature-state", "loss"], 0], BASE_COLOR, ...BREAKS.flat()],
      ],
      "fill-opacity": 0.85,
    },
  });

  map.addLayer({
    id: "districts-line",
    type: "line",
    source: "districts",
    paint: { "line-color": "#ffffff", "line-width": 0.5 },
  });

  map.on("mousemove", "districts-fill", (e) => {
    map.getCanvas().style.cursor = "pointer";
    showPopup(e);
  });
  map.on("mouseleave", "districts-fill", () => {
    map.getCanvas().style.cursor = "";
    popup.remove();
  });
  map.on("click", "districts-fill", (e) => {
    select({ type: "district", id: e.features[0].properties.shapeID });
  });

  buildLegend();
  paintYear(years[0]);
  updatePanel();
  renderNotes();
});