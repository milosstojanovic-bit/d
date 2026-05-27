/* BusGo live map: draws routes, stations and animated buses on the SVG. */
(function () {
  "use strict";

  const SVG_NS = "http://www.w3.org/2000/svg";

  // Route data: simplified Banja Luka layout (SVG coordinates 0..800 x 0..520).
  const ROUTES = {
    "1": {
      label: "Linija 1",
      color: "#1677ff",
      stations: [
        { name: "Lazarevo", x: 80, y: 110 },
        { name: "Borik", x: 240, y: 170 },
        { name: "Centar", x: 400, y: 270 },
        { name: "Obilićevo", x: 540, y: 360 },
        { name: "Starčevica", x: 700, y: 440 }
      ]
    },
    "2": {
      label: "Linija 2",
      color: "#ef4444",
      stations: [
        { name: "Lauš", x: 110, y: 380 },
        { name: "Mejdan", x: 260, y: 320 },
        { name: "Centar", x: 400, y: 270 },
        { name: "Park", x: 530, y: 220 },
        { name: "Borik", x: 690, y: 130 }
      ]
    },
    "3": {
      label: "Linija 3",
      color: "#10b981",
      stations: [
        { name: "Kampus", x: 90, y: 250 },
        { name: "Petrićevac", x: 240, y: 230 },
        { name: "Centar", x: 400, y: 270 },
        { name: "Hipodrom", x: 560, y: 290 },
        { name: "Obilićevo", x: 720, y: 320 }
      ]
    }
  };

  function el(name, attrs) {
    const node = document.createElementNS(SVG_NS, name);
    if (attrs) {
      for (const k in attrs) node.setAttribute(k, attrs[k]);
    }
    return node;
  }

  function pathDFor(stations) {
    return stations
      .map((s, i) => (i === 0 ? "M" : "L") + " " + s.x + " " + s.y)
      .join(" ");
  }

  function pointAt(stations, t) {
    // t in [0, stations.length-1]
    const segCount = stations.length - 1;
    const seg = Math.min(Math.floor(t), segCount - 1);
    const local = t - seg;
    const a = stations[seg];
    const b = stations[seg + 1];
    return { x: a.x + (b.x - a.x) * local, y: a.y + (b.y - a.y) * local };
  }

  function nearestStation(stations, t) {
    const idx = Math.round(t);
    return stations[Math.max(0, Math.min(stations.length - 1, idx))];
  }

  let buses = [];
  let visibleRoutes = new Set(Object.keys(ROUTES));

  function drawRoutesAndStations() {
    const routesG = document.getElementById("map-routes");
    const stationsG = document.getElementById("map-stations");
    if (!routesG || !stationsG) return;

    routesG.innerHTML = "";
    stationsG.innerHTML = "";

    Object.keys(ROUTES).forEach((id) => {
      const r = ROUTES[id];
      const path = el("path", {
        d: pathDFor(r.stations),
        stroke: r.color,
        "stroke-width": "5",
        fill: "none",
        "stroke-linecap": "round",
        "stroke-linejoin": "round",
        opacity: visibleRoutes.has(id) ? "0.85" : "0.12",
        "data-route-id": id
      });
      routesG.appendChild(path);

      r.stations.forEach((s) => {
        const dot = el("circle", {
          cx: s.x,
          cy: s.y,
          r: "6",
          fill: "#fff",
          stroke: r.color,
          "stroke-width": "3",
          opacity: visibleRoutes.has(id) ? "1" : "0.25",
          "data-station": s.name
        });
        stationsG.appendChild(dot);
        const label = el("text", {
          x: s.x + 10,
          y: s.y - 8,
          "font-size": "11",
          "font-weight": "700",
          fill: "#0f172a",
          opacity: visibleRoutes.has(id) ? "0.85" : "0.2"
        });
        label.textContent = s.name;
        stationsG.appendChild(label);
      });
    });
  }

  function spawnBuses() {
    buses = [];
    Object.keys(ROUTES).forEach((id) => {
      const r = ROUTES[id];
      const last = r.stations.length - 1;
      // Two buses per route, going opposite directions
      buses.push({ routeId: id, t: Math.random() * last, dir: 1, speed: 0.000020 + Math.random() * 0.000012 });
      buses.push({ routeId: id, t: Math.random() * last, dir: -1, speed: 0.000020 + Math.random() * 0.000012 });
    });
  }

  function busSvg(color, label) {
    const g = el("g", { class: "live-bus", "data-route-id": "" });
    const body = el("rect", {
      x: -16, y: -10, width: 32, height: 20, rx: 5,
      fill: color, stroke: "#0f172a", "stroke-width": "1.2"
    });
    const win1 = el("rect", { x: -12, y: -7, width: 8, height: 6, rx: 1, fill: "#e0f2fe" });
    const win2 = el("rect", { x: -2, y: -7, width: 8, height: 6, rx: 1, fill: "#e0f2fe" });
    const win3 = el("rect", { x: 8, y: -7, width: 5, height: 6, rx: 1, fill: "#e0f2fe" });
    const wheelL = el("circle", { cx: -10, cy: 11, r: 3, fill: "#0f172a" });
    const wheelR = el("circle", { cx: 10, cy: 11, r: 3, fill: "#0f172a" });
    const num = el("text", {
      x: 0, y: 4, "text-anchor": "middle", "font-size": "10",
      "font-weight": "900", fill: "#0f172a"
    });
    num.textContent = label;
    g.appendChild(body);
    g.appendChild(win1);
    g.appendChild(win2);
    g.appendChild(win3);
    g.appendChild(wheelL);
    g.appendChild(wheelR);
    g.appendChild(num);
    return g;
  }

  function ensureBusElements() {
    const g = document.getElementById("map-buses");
    if (!g) return;
    if (g.children.length === buses.length) return;
    g.innerHTML = "";
    buses.forEach((b) => {
      const route = ROUTES[b.routeId];
      const node = busSvg(route.color, b.routeId);
      node.dataset.routeId = b.routeId;
      g.appendChild(node);
      b.node = node;
    });
  }

  function tick() {
    const g = document.getElementById("map-buses");
    if (!g) return;
    buses.forEach((b) => {
      const route = ROUTES[b.routeId];
      const last = route.stations.length - 1;
      b.t += b.dir * b.speed * 60; // px/s-ish speed
      if (b.t >= last) { b.t = last; b.dir = -1; }
      else if (b.t <= 0) { b.t = 0; b.dir = 1; }
      const p = pointAt(route.stations, b.t);
      if (b.node) {
        b.node.setAttribute("transform", `translate(${p.x}, ${p.y})`);
        b.node.style.opacity = visibleRoutes.has(b.routeId) ? "1" : "0.15";
      }
    });
    requestAnimationFrame(tick);
  }

  function updateOverlayForRoute(routeId) {
    const r = ROUTES[routeId];
    if (!r) return;
    const overlayRoute = document.getElementById("map-overlay-route");
    const overlayStation = document.getElementById("map-overlay-station");
    const overlayTime = document.getElementById("map-overlay-time");
    if (overlayRoute) overlayRoute.textContent = r.label;
    // Find first bus on this route
    const bus = buses.find((b) => b.routeId === routeId);
    const station = bus ? nearestStation(r.stations, bus.t).name : r.stations[1].name;
    if (overlayStation) overlayStation.textContent = station;
    if (overlayTime) overlayTime.textContent = "Dolazak za " + (3 + Math.floor(Math.random() * 8)) + " min";
  }

  function highlightRoutes(ids) {
    visibleRoutes = new Set(ids && ids.length ? ids : Object.keys(ROUTES));
    drawRoutesAndStations();
  }

  function search(query) {
    const q = (query || "").trim().toLowerCase();
    if (!q) { highlightRoutes(Object.keys(ROUTES)); return; }
    const matches = [];
    Object.keys(ROUTES).forEach((id) => {
      const r = ROUTES[id];
      if (
        id === q ||
        r.label.toLowerCase().includes(q) ||
        r.stations.some((s) => s.name.toLowerCase().includes(q))
      ) {
        matches.push(id);
      }
    });
    if (matches.length) {
      highlightRoutes(matches);
      updateOverlayForRoute(matches[0]);
      const select = document.getElementById("route-select");
      if (select && select.value !== matches[0]) {
        select.value = matches[0];
        select.dispatchEvent(new Event("change"));
      }
    }
  }

  function init() {
    if (!document.getElementById("live-map-svg")) return;
    drawRoutesAndStations();
    spawnBuses();
    ensureBusElements();
    requestAnimationFrame(tick);

    const form = document.getElementById("bus-search-form");
    const input = document.getElementById("bus-search-input");
    const clear = document.getElementById("bus-search-clear");
    if (form && input) {
      form.addEventListener("submit", (e) => {
        e.preventDefault();
        search(input.value);
      });
    }
    if (clear) {
      clear.addEventListener("click", () => {
        if (input) input.value = "";
        highlightRoutes(Object.keys(ROUTES));
      });
    }

    const select = document.getElementById("route-select");
    if (select) {
      select.addEventListener("change", () => updateOverlayForRoute(select.value));
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
