// US Power Map, chunk 1: ISO/RTO market map, hubs, interconnections. No build step.
(function () {
  // ---------- light/dark toggle (default: follow the system) ----------
  const btn = document.querySelector(".theme-btn");
  const sysDark = () => matchMedia("(prefers-color-scheme: dark)").matches;
  const isDark = () => document.documentElement.dataset.theme ? document.documentElement.dataset.theme === "dark" : sysDark();
  function applyTheme(t) {
    if (t) document.documentElement.dataset.theme = t; else delete document.documentElement.dataset.theme;
    btn.textContent = isDark() ? "☀ Light" : "☾ Dark";
    btn.setAttribute("aria-label", isDark() ? "Switch to light mode" : "Switch to dark mode");
  }
  let theme = null; try { theme = localStorage.getItem("upm-theme"); } catch (e) {}
  applyTheme(theme);
  btn.addEventListener("click", () => {
    theme = isDark() ? "light" : "dark"; applyTheme(theme);
    try { localStorage.setItem("upm-theme", theme); } catch (e) {}
  });

  // ---------- map ----------
  const COLORS = { CAISO: "#e6a100", ERCOT: "#d6452d", SPP: "#2a9d8f", MISO: "#3b82c4", PJM: "#7b4fc2", NYISO: "#d9559a", ISONE: "#5a8f29" };
  const LABEL = { ISONE: "ISO-NE" };
  const LABEL_POS = { CAISO: [-120.5, 37.2], ERCOT: [-98.8, 31.2], SPP: [-98.2, 38.6], MISO: [-92.5, 42.6], PJM: [-80.5, 39.6], NYISO: [-75.8, 43.0], ISONE: [-71.6, 44.4] };
  const svg = d3.select("#map");
  const proj = d3.geoAlbersUsa().scale(1300).translate([487.5, 305]); // same as us-atlas states-albers-10m
  const path = d3.geoPath(proj);
  const pt = (lon, lat) => proj([lon, lat]);
  // GeoJSON ring winding from the source is unreliable (d3 would fill the complement), so draw every ring with even-odd fill
  const flat = f => (f.geometry.type === "Polygon" ? [f.geometry.coordinates] : f.geometry.coordinates).flat();
  const ringsPath = f => flat(f).map(r => { const q = r.map(c => pt(c[0], c[1])).filter(Boolean); return q.length > 2 ? "M" + q.join("L") + "Z" : ""; }).join("");
  const j = u => fetch(u).then(r => { if (!r.ok) throw new Error(u); return r.json(); });

  Promise.all([
    j("https://cdn.jsdelivr.net/npm/us-atlas@3.0.1/states-10m.json"),
    j("data/iso_boundaries.json"), j("data/hubs.json"), j("data/interconnections.json"),
  ]).then(([us, iso, hubs, ic]) => {
    // states are the grey "bilateral" background; ISOs are drawn on top
    svg.append("g").selectAll("path").data(topojson.feature(us, us.objects.states).features).join("path")
      .attr("class", "state").attr("d", path);
    const isoG = svg.append("g");
    isoG.selectAll("path").data(iso.features).join("path").attr("class", "iso").attr("d", ringsPath)
      .attr("fill", d => COLORS[d.properties.iso])
      .on("click", (e, d) => select(d.properties));
    const seam = ic.seam.map(p => pt(p[0], p[1])).filter(Boolean);
    svg.append("path").attr("class", "seam").attr("d", d3.line()(seam));
    svg.append("path").attr("class", "ercot-outline").attr("d", ringsPath(iso.features.find(f => f.properties.iso === "ERCOT")));
    const lab = (x, y, t, cls) => { const p = pt(x, y); if (p) svg.append("text").attr("class", "lbl " + (cls || "")).attr("x", p[0]).attr("y", p[1]).text(t); };
    iso.features.forEach(f => lab(...LABEL_POS[f.properties.iso], LABEL[f.properties.iso] || f.properties.iso));
    lab(-83.5, 32.3, "Bilateral (no ISO market)", "grey");
    lab(-112.5, 41.5, "Bilateral (no ISO market)", "grey");
    lab(-104.6, 47.6, "Western | Eastern (approx.)", "small");
    lab(-100.2, 28.2, "ERCOT interconnection", "small");
    const hg = svg.append("g");
    hubs.hubs.forEach(h => {
      const p = pt(h.lon, h.lat); if (!p) return;
      hg.append("circle").attr("class", "hub" + (h.bilateral ? " bilat" : "")).attr("cx", p[0]).attr("cy", p[1]).attr("r", 4)
        .append("title").text(h.name + (h.bilateral ? " (bilateral)" : ""));
      hg.append("text").attr("class", "lbl small").attr("x", p[0] + 6).attr("y", p[1] + 3).text(h.name);
    });

    function select(p) {
      isoG.selectAll("path").classed("sel", d => d.properties.iso === p.iso);
      document.querySelector("#panel h2").textContent = (LABEL[p.iso] || p.iso) + " – ISO panel";
      document.getElementById("panel-body").textContent = "ISO panel — data in next chunk";
    }

    const items = Object.keys(COLORS).map(k => `<span><i style="background:${COLORS[k]}"></i>${LABEL[k] || k}</span>`);
    items.push('<span><i style="background:var(--bilat)"></i>Bilateral (no ISO market)</span>',
      '<span><i style="background:#e8a317"></i>Bilateral hub</span>',
      '<span><i style="background:var(--hub)"></i>ISO hub</span>',
      '<span><i style="border:2px solid var(--ink)"></i>ERCOT interconnection</span>',
      '<span><i style="border-top:2px dashed var(--ink);height:0;width:16px"></i>Western | Eastern seam (approx.)</span>');
    document.getElementById("legend").innerHTML = items.join("");

    const srcs = [iso.source, hubs.source, ic.source, { name: "US Atlas (Census cartographic boundaries), us-atlas@3.0.1", url: "https://github.com/topojson/us-atlas", license: "ISC / public domain", downloaded: "CDN, loaded at runtime" }];
    document.getElementById("sources").innerHTML = "Sources: " + srcs.map(s =>
      (s.url ? `<a href="${s.url}">${s.name}</a>` : s.name) + ` (${s.license}; downloaded ${s.downloaded})`).join(" &middot; ");
  }).catch(e => { document.getElementById("sources").textContent = "Data not available (" + e.message + ")"; });
})();
