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

const map = new maplibregl.Map({
  container: "map",
  style: "https://basemaps.cartocdn.com/gl/positron-gl-style/style.json",
  center: [-1.0, 7.9],
  zoom: 6,
});
map.addControl(new maplibregl.NavigationControl(), "top-left");

const yearInput = document.getElementById("year");
const yearLabel = document.getElementById("year-label");
const popup = new maplibregl.Popup({ closeButton: false, closeOnClick: false });

let stats = null;

const fmt = (v) => (v >= 10 ? Math.round(v).toLocaleString() : v.toFixed(1));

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

yearInput.addEventListener("input", () => {
  yearLabel.textContent = yearInput.value;
  paintYear(Number(yearInput.value));
});

function showPopup(e) {
  if (!stats) return;
  const d = stats.districts[e.features[0].properties.shapeID];
  if (!d) return;
  const year = Number(yearInput.value);
  const i = year - stats.meta.years[0];
  const total = d.loss_ha.reduce((a, b) => a + b, 0);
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

map.on("load", async () => {
  const [geo, st] = await Promise.all([
    fetch("data/districts.geojson").then((r) => r.json()),
    fetch("data/stats.json").then((r) => r.json()),
  ]);
  stats = st;

  const years = stats.meta.years;
  yearInput.min = years[0];
  yearInput.max = years[years.length - 1];
  yearInput.value = years[0];
  yearLabel.textContent = years[0];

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

  buildLegend();
  paintYear(years[0]);
});