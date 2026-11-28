const map = new maplibregl.Map({
  container: "map",
  style: "https://basemaps.cartocdn.com/gl/positron-gl-style/style.json",
  center: [-1.0, 7.9],
  zoom: 6,
});

map.addControl(new maplibregl.NavigationControl(), "top-left");

const yearInput = document.getElementById("year");
const yearLabel = document.getElementById("year-label");

yearInput.addEventListener("input", () => {
  yearLabel.textContent = yearInput.value;
});