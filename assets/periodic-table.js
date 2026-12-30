/* Interactive classroom periodic table. */
(function () {
  "use strict";

  var STORAGE_KEY = "stemsimulators.periodicTable.v1";
  var DATA = window.PERIODIC_TABLE_DATA;
  if (!DATA || !DATA.elements) return;

  var ELEMENTS = DATA.elements;
  var BY_Z = {};
  ELEMENTS.forEach(function (el) { BY_Z[el.z] = el; });

  var TOGGLE_KEYS = [
    "atomicNumber", "name", "mass", "valence", "ions", "en", "config",
    "stateColors", "headerBar", "familyColors", "groupPeriod",
    "legend", "search", "colorBy", "fblock"
  ];

  var PRESETS = {
    simple: {
      atomicNumber: true, name: true, mass: false, valence: true, ions: true,
      en: false, config: false, stateColors: true, headerBar: true,
      familyColors: true, groupPeriod: true, legend: true, search: true,
      colorBy: false, fblock: true
    },
    detailed: {
      atomicNumber: true, name: true, mass: true, valence: true, ions: true,
      en: true, config: false, stateColors: true, headerBar: true,
      familyColors: true, groupPeriod: true, legend: true, search: true,
      colorBy: true, fblock: true
    }
  };

  var PRESET_ALIASES = {
    physical: "simple",
    chemistry: "detailed",
    simple: "simple",
    detailed: "detailed",
    custom: "custom"
  };

  var HEAT_PROPS = {
    en: { label: "Electronegativity", unit: "", key: "en" },
    radius: { label: "Atomic radius", unit: " pm", key: "radius" },
    ie: { label: "1st ionization energy", unit: " kJ/mol", key: "ie" },
    melt: { label: "Melting point", unit: " K", key: "melt" },
    boil: { label: "Boiling point", unit: " K", key: "boil" },
    density: { label: "Density", unit: " g/cm³", key: "density" },
    valence: { label: "Valence electrons", unit: "", key: "valence" }
  };

  var state = {
    preset: "simple",
    lastPreset: "simple",
    toggles: clone(PRESETS.simple),
    heatProp: "en",
    selectedZ: null,
    hoverZ: 1,
    highlight: null,
    query: ""
  };

  var els = {};

  function clone(obj) {
    return JSON.parse(JSON.stringify(obj));
  }

  function $(id) { return document.getElementById(id); }

  function loadState() {
    try {
      var raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return;
      var saved = JSON.parse(raw);
      var mapped = PRESET_ALIASES[saved.preset] || "simple";
      state.preset = mapped;
      state.lastPreset = PRESET_ALIASES[saved.lastPreset] || (mapped === "custom" ? "simple" : mapped);
      if (state.lastPreset === "custom") state.lastPreset = "simple";
      if (saved.toggles) {
        TOGGLE_KEYS.forEach(function (key) {
          if (typeof saved.toggles[key] === "boolean") state.toggles[key] = saved.toggles[key];
        });
      } else if (PRESETS[state.preset]) {
        state.toggles = clone(PRESETS[state.preset]);
      } else {
        state.preset = "simple";
        state.toggles = clone(PRESETS.simple);
      }
      if (saved.heatProp && HEAT_PROPS[saved.heatProp]) state.heatProp = saved.heatProp;
    } catch (err) {}
  }

  function saveState() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({
        preset: state.preset,
        lastPreset: state.lastPreset,
        toggles: state.toggles,
        heatProp: state.heatProp
      }));
    } catch (err) {}
  }

  function togglesMatchPreset(name) {
    var preset = PRESETS[name];
    if (!preset) return false;
    return TOGGLE_KEYS.every(function (key) { return !!state.toggles[key] === !!preset[key]; });
  }

  function isCustomized() {
    if (state.preset === "custom") return true;
    return !togglesMatchPreset(state.preset);
  }

  function formatMass(el) { return el.massText; }

  function formatValue(value, unit) {
    if (value == null || value === "") return "Unknown";
    return String(value) + (unit || "");
  }

  function tileInner(el, extraClass) {
    var ve = el.valence == null ? "" : el.valence + " ve";
    var ion = el.ions || "";
    return (
      '<span class="pt-z">' + el.z + "</span>" +
      '<span class="pt-name">' + el.name + "</span>" +
      '<span class="pt-symbol">' + el.symbol + "</span>" +
      '<span class="pt-mass">' + formatMass(el) + "</span>" +
      '<span class="pt-en">' + (el.en == null ? "—" : el.en.toFixed(2)) + "</span>" +
      '<span class="pt-config">' + el.configShort + "</span>" +
      '<span class="pt-foot"><span class="pt-ve">' + ve + '</span><span class="pt-ion">' + ion + "</span></span>"
    );
  }

  function tileClasses(el) {
    return [
      "pt-tile",
      "class-" + el.class,
      "fam-" + el.family,
      "state-" + el.state
    ].join(" ");
  }

  function place(node, col, row) {
    node.style.gridColumn = String(col);
    node.style.gridRow = String(row);
  }

  function renderBoard() {
    var board = els.board;
    board.innerHTML = "";
    board.className = "pt-board";

    if (state.toggles.groupPeriod) {
      var corner = document.createElement("div");
      place(corner, 1, 1);
      board.appendChild(corner);
      for (var g = 1; g <= 18; g++) {
        var gl = document.createElement("div");
        gl.className = "pt-group-label";
        gl.textContent = String(g);
        place(gl, g + 1, 1);
        board.appendChild(gl);
      }
      for (var p = 1; p <= 7; p++) {
        var pl = document.createElement("div");
        pl.className = "pt-period-label";
        pl.textContent = String(p);
        place(pl, 1, p + 1);
        board.appendChild(pl);
      }
    }

    var rowOffset = state.toggles.groupPeriod ? 1 : 0;
    var colOffset = state.toggles.groupPeriod ? 1 : 0;

    if (state.toggles.legend) {
      var legend = buildLegend();
      legend.style.gridColumn = (3 + colOffset) + " / " + (13 + colOffset);
      legend.style.gridRow = (1 + rowOffset) + " / " + (4 + rowOffset);
      board.appendChild(legend);
    }

    ELEMENTS.forEach(function (el) {
      if (!state.toggles.fblock && (el.family === "lanthanide" || el.family === "actinide")) return;
      var btn = document.createElement("button");
      btn.type = "button";
      btn.className = tileClasses(el);
      btn.dataset.z = String(el.z);
      btn.setAttribute("aria-label", el.name + ", atomic number " + el.z);
      btn.innerHTML = tileInner(el);
      var row = el.row;
      if (el.family === "lanthanide" || el.family === "actinide") {
        row = state.toggles.fblock ? el.row : el.row;
      }
      place(btn, el.col + colOffset, row + rowOffset);
      board.appendChild(btn);
    });

    if (state.toggles.fblock) {
      var m1 = marker("57–71", "Lanthanides");
      place(m1, 3 + colOffset, 6 + rowOffset);
      board.appendChild(m1);
      var m2 = marker("89–103", "Actinides");
      place(m2, 3 + colOffset, 7 + rowOffset);
      board.appendChild(m2);

      var lab1 = document.createElement("div");
      lab1.className = "pt-fblock-label";
      lab1.textContent = "Lanthanides";
      place(lab1, 1, 8 + rowOffset);
      lab1.style.gridColumn = "1 / " + (3 + colOffset);
      board.appendChild(lab1);

      var lab2 = document.createElement("div");
      lab2.className = "pt-fblock-label";
      lab2.textContent = "Actinides";
      place(lab2, 1, 9 + rowOffset);
      lab2.style.gridColumn = "1 / " + (3 + colOffset);
      board.appendChild(lab2);
    }

    applyBoardFlags();
    applyHeatmap();
    applyHighlight();
    applySearch();
    updateLegendTile();
    renderMobileLegend();
  }

  function marker(range, label) {
    var btn = document.createElement("button");
    btn.type = "button";
    btn.className = "pt-marker";
    btn.dataset.marker = label.toLowerCase();
    btn.innerHTML = range + "<br>" + label;
    btn.setAttribute("aria-label", label + " " + range);
    return btn;
  }

  function buildLegend() {
    var wrap = document.createElement("div");
    wrap.className = "pt-legend";
    wrap.innerHTML =
      '<div class="pt-legend-card">' +
        "<h2>Symbol Legend</h2>" +
        '<button type="button" class="pt-tile pt-legend-tile" id="pt-legend-tile"></button>' +
        '<ul class="pt-callouts" id="pt-callouts"></ul>' +
      "</div>" +
      '<div class="pt-legend-card">' +
        "<h2>Standard States</h2>" +
        '<div class="pt-state-list">' +
          '<button type="button" class="pt-chip state-gas" data-highlight="state:gas">Gas</button>' +
          '<button type="button" class="pt-chip state-liquid" data-highlight="state:liquid">Liquid</button>' +
          '<button type="button" class="pt-chip state-solid" data-highlight="state:solid">Solid</button>' +
          '<button type="button" class="pt-chip state-unknown" data-highlight="state:unknown">Unknown</button>' +
        "</div>" +
      "</div>" +
      '<div class="pt-legend-card">' +
        "<h2>Chemical Classification</h2>" +
        '<div class="pt-class-list">' +
          '<button type="button" class="pt-class-head metal" data-highlight="class:metal">Metals</button>' +
          '<button type="button" class="pt-chip fam-alkali" data-highlight="family:alkali">Alkali Metals</button>' +
          '<button type="button" class="pt-chip fam-alkaline" data-highlight="family:alkaline">Alkaline Earth</button>' +
          '<button type="button" class="pt-chip fam-transition" data-highlight="family:transition">Transition Metals</button>' +
          '<button type="button" class="pt-chip fam-post" data-highlight="family:post">Post-Transition</button>' +
          '<button type="button" class="pt-chip fam-lanthanide" data-highlight="family:lanthanide">Lanthanides</button>' +
          '<button type="button" class="pt-chip fam-actinide" data-highlight="family:actinide">Actinides</button>' +
          '<button type="button" class="pt-class-head metalloid" data-highlight="class:metalloid">Metalloids</button>' +
          '<button type="button" class="pt-chip fam-metalloid span-2" data-highlight="family:metalloid">Semi-conductors</button>' +
          '<button type="button" class="pt-class-head nonmetal" data-highlight="class:nonmetal">Nonmetals</button>' +
          '<button type="button" class="pt-chip fam-nonmetal" data-highlight="family:nonmetal">Other Nonmetals</button>' +
          '<button type="button" class="pt-chip fam-halogen" data-highlight="family:halogen">Halogens</button>' +
          '<button type="button" class="pt-chip fam-noble span-2" data-highlight="family:noble">Noble Gases</button>' +
        "</div>" +
      "</div>";
    return wrap;
  }

  function renderMobileLegend() {
    if (!els.legendMobile) return;
    els.legendMobile.innerHTML = "";
    if (!state.toggles.legend) {
      els.legendMobile.hidden = true;
      return;
    }
    els.legendMobile.hidden = false;
    var legend = buildLegend();
    legend.querySelector("#pt-legend-tile").id = "pt-legend-tile-mobile";
    legend.querySelector("#pt-callouts").id = "pt-callouts-mobile";
    els.legendMobile.appendChild(legend);
    updateLegendTile();
  }

  function applyBoardFlags() {
    var board = els.board;
    var t = state.toggles;
    board.classList.toggle("show-z", t.atomicNumber);
    board.classList.toggle("show-name", t.name);
    board.classList.toggle("show-mass", t.mass);
    board.classList.toggle("show-valence", t.valence);
    board.classList.toggle("show-ions", t.ions);
    board.classList.toggle("show-en", t.en);
    board.classList.toggle("show-config", t.config);
    board.classList.toggle("show-header", t.headerBar);
    board.classList.toggle("family-colors", t.familyColors && !t.colorBy);
    board.classList.toggle("state-colors", t.stateColors && !t.colorBy);
    board.classList.toggle("color-by", t.colorBy);
    document.querySelectorAll(".pt-legend-tile").forEach(function (tile) {
      tile.classList.toggle("show-z", t.atomicNumber);
      tile.classList.toggle("show-name", t.name);
      tile.classList.toggle("show-mass", t.mass);
      tile.classList.toggle("show-valence", t.valence);
      tile.classList.toggle("show-ions", t.ions);
      tile.classList.toggle("show-en", t.en);
      tile.classList.toggle("show-config", t.config);
      tile.classList.toggle("show-header", t.headerBar);
    });
    if (els.searchWrap) els.searchWrap.hidden = !t.search;
    if (els.heatmap) els.heatmap.classList.toggle("is-on", t.colorBy);
  }

  function heatValue(el, key) {
    var value = el[key];
    if (key === "valence" && value == null) return null;
    return value;
  }

  function heatRange(key) {
    var values = ELEMENTS.map(function (el) { return heatValue(el, key); }).filter(function (v) {
      return typeof v === "number" && isFinite(v);
    });
    return { min: Math.min.apply(null, values), max: Math.max.apply(null, values) };
  }

  function heatRgb(t) {
    var stops = [
      [219, 234, 254],
      [96, 165, 250],
      [29, 78, 216],
      [124, 45, 18]
    ];
    var x = Math.max(0, Math.min(1, t)) * (stops.length - 1);
    var i = Math.min(stops.length - 2, Math.floor(x));
    var f = x - i;
    var a = stops[i];
    var b = stops[i + 1];
    return a.map(function (c, idx) { return Math.round(c + (b[idx] - c) * f); });
  }

  function heatColor(t) {
    return "rgb(" + heatRgb(t).join(",") + ")";
  }

  function heatInk(rgb) {
    var luma = (0.2126 * rgb[0] + 0.7152 * rgb[1] + 0.0722 * rgb[2]) / 255;
    return luma < 0.55 ? "#f8fafc" : "#111111";
  }

  function applyHeatmap() {
    var tiles = document.querySelectorAll(".pt-tile[data-z]");
    if (!state.toggles.colorBy) {
      tiles.forEach(function (tile) {
        tile.style.background = "";
        tile.style.color = "";
        var symbol = tile.querySelector(".pt-symbol");
        if (symbol) symbol.style.color = "";
      });
      return;
    }
    var prop = HEAT_PROPS[state.heatProp];
    var range = heatRange(prop.key);
    tiles.forEach(function (tile) {
      var el = BY_Z[Number(tile.dataset.z)];
      var value = heatValue(el, prop.key);
      var ink = "#111111";
      if (typeof value !== "number") {
        tile.style.background = "#cbd5e1";
      } else {
        var t = range.max === range.min ? 0.5 : (value - range.min) / (range.max - range.min);
        var rgb = heatRgb(t);
        tile.style.background = "rgb(" + rgb.join(",") + ")";
        ink = heatInk(rgb);
      }
      tile.style.color = ink;
      var symbol = tile.querySelector(".pt-symbol");
      if (symbol) symbol.style.color = ink;
    });
    if (els.scaleMin) els.scaleMin.textContent = range.min + prop.unit;
    if (els.scaleMax) els.scaleMax.textContent = range.max + prop.unit;
    if (els.scaleName) els.scaleName.textContent = prop.label;
  }

  function matchesHighlight(el, highlight) {
    if (!highlight) return true;
    var parts = highlight.split(":");
    if (parts[0] === "state") return el.state === parts[1];
    if (parts[0] === "class") return el.class === parts[1];
    if (parts[0] === "family") return el.family === parts[1];
    return true;
  }

  function applyHighlight() {
    document.querySelectorAll(".pt-tile[data-z]").forEach(function (tile) {
      var el = BY_Z[Number(tile.dataset.z)];
      var on = matchesHighlight(el, state.highlight);
      tile.classList.toggle("is-dim", !!state.highlight && !on);
      tile.classList.toggle("is-selected", state.selectedZ === el.z);
    });
  }

  function applySearch() {
    var q = state.query.trim().toLowerCase();
    document.querySelectorAll(".pt-tile[data-z]").forEach(function (tile) {
      tile.classList.remove("is-hit");
    });
    if (!q) return;
    var hit = ELEMENTS.find(function (el) {
      return String(el.z) === q || el.symbol.toLowerCase() === q || el.name.toLowerCase() === q;
    }) || ELEMENTS.find(function (el) {
      return el.name.toLowerCase().indexOf(q) === 0 || el.symbol.toLowerCase().indexOf(q) === 0;
    });
    if (!hit) return;
    var tile = document.querySelector('.pt-tile[data-z="' + hit.z + '"]');
    if (tile) {
      tile.classList.add("is-hit");
      tile.scrollIntoView({ block: "nearest", inline: "nearest" });
    }
    state.hoverZ = hit.z;
    updateLegendTile();
  }

  function updateLegendTile() {
    var el = BY_Z[state.hoverZ] || BY_Z[1];
    document.querySelectorAll(".pt-legend-tile").forEach(function (tile) {
      tile.className = tileClasses(el) + " pt-legend-tile";
      tile.removeAttribute("data-z");
      tile.innerHTML = tileInner(el);
      tile.setAttribute("aria-label", "Sample tile for " + el.name);
    });
    var callouts = [];
    if (state.toggles.atomicNumber) callouts.push("Atomic Number: " + el.z);
    if (state.toggles.name) callouts.push("Element Name: " + el.name);
    callouts.push("Symbol: " + el.symbol);
    if (state.toggles.mass) callouts.push("Atomic Mass: " + el.massText);
    if (state.toggles.valence) callouts.push("Valence Electrons: " + (el.valence == null ? "—" : el.valence + " ve"));
    if (state.toggles.ions) callouts.push("Charge as an Ion: " + (el.ions || "—"));
    if (state.toggles.en) callouts.push("Electronegativity: " + (el.en == null ? "—" : el.en));
    if (state.toggles.stateColors) callouts.push("Standard State: " + el.stateLabel);
    var html = callouts.map(function (line) { return "<li>" + line + "</li>"; }).join("");
    ["pt-callouts", "pt-callouts-mobile"].forEach(function (id) {
      var node = document.getElementById(id);
      if (node) node.innerHTML = html;
    });
    applyBoardFlags();
  }

  function bohrSvg(el) {
    var shells = el.shells;
    var size = 240;
    var cx = 120;
    var cy = 120;
    var maxR = 104;
    var parts = [
      '<svg class="pt-bohr" viewBox="0 0 ' + size + " " + size + '" role="img" aria-label="Bohr diagram for ' + el.name + '">'
    ];
    parts.push('<circle cx="' + cx + '" cy="' + cy + '" r="108" fill="#071018"/>');
    parts.push('<circle cx="' + cx + '" cy="' + cy + '" r="16" fill="#f0c36a" stroke="#fde68a"/>');
    parts.push('<text x="' + cx + '" y="' + (cy + 4) + '" text-anchor="middle" font-size="11" font-weight="800" fill="#142033">' + el.symbol + "</text>");
    shells.forEach(function (count, index) {
      var r = 28 + (maxR - 28) * ((index + 1) / shells.length);
      parts.push('<circle cx="' + cx + '" cy="' + cy + '" r="' + r + '" fill="none" stroke="#9ad4ff" stroke-width="1.6" opacity="0.7"/>');
      for (var i = 0; i < count; i++) {
        var angle = (Math.PI * 2 * i) / count - Math.PI / 2;
        var x = cx + r * Math.cos(angle);
        var y = cy + r * Math.sin(angle);
        parts.push('<circle cx="' + x.toFixed(2) + '" cy="' + y.toFixed(2) + '" r="3.4" fill="#7dd3fc"/>');
      }
    });
    parts.push("</svg>");
    return parts.join("");
  }

  function openInspector(z) {
    var el = BY_Z[z];
    if (!el) return;
    state.selectedZ = z;
    state.hoverZ = z;
    els.inspector.classList.add("is-open");
    els.layout.classList.add("has-inspector");
    els.inspector.hidden = false;
    els.inspName.textContent = el.name;
    els.inspSymbol.textContent = el.symbol;
    els.inspSymbol.className = "pt-inspector-symbol state-" + el.state;
    els.inspMeta.textContent = "Atomic number " + el.z + " · " + el.familyLabel + " · " + el.classLabel;
    els.inspBohr.innerHTML = bohrSvg(el);
    els.inspFacts.innerHTML = [
      fact("Atomic mass", el.massText),
      fact("Standard state", el.stateLabel + " at 25°C"),
      fact("Valence electrons", el.valence == null ? "Not used for this block" : String(el.valence)),
      fact("Common ion charge", el.ions || "None listed"),
      fact("Configuration", el.config),
      fact("Shorthand", el.configShort),
      fact("Electronegativity", formatValue(el.en, "")),
      fact("1st ionization energy", formatValue(el.ie, " kJ/mol")),
      fact("Atomic radius", formatValue(el.radius, " pm")),
      fact("Density", formatValue(el.density, " g/cm³")),
      fact("Melting point", formatValue(el.melt, " K")),
      fact("Boiling point", formatValue(el.boil, " K")),
      fact("Discovered", el.yearText)
    ].join("");
    els.inspUses.textContent = el.uses;
    els.inspFact.textContent = el.fact;
    applyHighlight();
    updateLegendTile();
  }

  function fact(label, value) {
    return '<div class="pt-fact"><dt>' + label + "</dt><dd>" + value + "</dd></div>";
  }

  function closeInspector() {
    state.selectedZ = null;
    els.inspector.classList.remove("is-open");
    els.layout.classList.remove("has-inspector");
    els.inspector.hidden = true;
    applyHighlight();
  }

  function syncCustomizeUi() {
    TOGGLE_KEYS.forEach(function (key) {
      var input = document.querySelector('[data-toggle="' + key + '"]');
      if (input) input.checked = !!state.toggles[key];
    });
    document.querySelectorAll("[data-preset]").forEach(function (btn) {
      btn.setAttribute("aria-pressed", state.preset === btn.dataset.preset && !isCustomized() ? "true" : "false");
    });
    if (els.customBadge) els.customBadge.hidden = !isCustomized();
    if (els.heatSelect) els.heatSelect.value = state.heatProp;
  }

  function applyPreset(name) {
    if (!PRESETS[name]) return;
    state.preset = name;
    state.lastPreset = name;
    state.toggles = clone(PRESETS[name]);
    saveState();
    renderBoard();
    syncCustomizeUi();
  }

  function bind() {
    els.board.addEventListener("click", function (event) {
      var tile = event.target.closest(".pt-tile[data-z]");
      if (tile) {
        openInspector(Number(tile.dataset.z));
        return;
      }
      var markerBtn = event.target.closest(".pt-marker");
      if (markerBtn) {
        state.highlight = markerBtn.dataset.marker === "lanthanides" ? "family:lanthanide" : "family:actinide";
        applyHighlight();
      }
      var chip = event.target.closest("[data-highlight]");
      if (chip) {
        state.highlight = state.highlight === chip.dataset.highlight ? null : chip.dataset.highlight;
        applyHighlight();
      }
    });

    els.board.addEventListener("mouseover", function (event) {
      var tile = event.target.closest(".pt-tile[data-z]");
      if (!tile) return;
      state.hoverZ = Number(tile.dataset.z);
      updateLegendTile();
    });

    els.board.addEventListener("focusin", function (event) {
      var tile = event.target.closest(".pt-tile[data-z]");
      if (!tile) return;
      state.hoverZ = Number(tile.dataset.z);
      updateLegendTile();
    });

    document.addEventListener("mouseover", function (event) {
      var chip = event.target.closest("[data-highlight]");
      if (!chip) return;
      state.highlight = chip.dataset.highlight;
      applyHighlight();
    });

    document.addEventListener("mouseout", function (event) {
      var chip = event.target.closest("[data-highlight]");
      if (!chip) return;
      if (chip.contains(event.relatedTarget)) return;
      if (state.highlight === chip.dataset.highlight) {
        state.highlight = null;
        applyHighlight();
      }
    });

    if (els.legendMobile) {
      els.legendMobile.addEventListener("click", function (event) {
        var chip = event.target.closest("[data-highlight]");
        if (!chip) return;
        state.highlight = state.highlight === chip.dataset.highlight ? null : chip.dataset.highlight;
        applyHighlight();
      });
    }

    document.querySelectorAll("[data-preset]").forEach(function (btn) {
      btn.addEventListener("click", function () { applyPreset(btn.dataset.preset); });
    });

    els.customizeBtn.addEventListener("click", function () {
      var open = !els.customize.classList.contains("is-open");
      els.customize.classList.toggle("is-open", open);
      els.customizeBtn.setAttribute("aria-expanded", open ? "true" : "false");
    });

    els.customize.addEventListener("change", function (event) {
      var input = event.target.closest("[data-toggle]");
      if (!input) return;
      state.toggles[input.dataset.toggle] = input.checked;
      state.preset = "custom";
      saveState();
      renderBoard();
      syncCustomizeUi();
    });

    els.resetBtn.addEventListener("click", function () {
      var name = PRESETS[state.lastPreset] ? state.lastPreset : "simple";
      applyPreset(name);
    });

    els.search.addEventListener("input", function () {
      state.query = els.search.value;
      applySearch();
    });

    els.search.addEventListener("keydown", function (event) {
      if (event.key !== "Enter") return;
      var hit = document.querySelector(".pt-tile.is-hit");
      if (hit) openInspector(Number(hit.dataset.z));
    });

    els.heatSelect.addEventListener("change", function () {
      state.heatProp = els.heatSelect.value;
      saveState();
      applyHeatmap();
    });

    els.inspectorClose.addEventListener("click", closeInspector);
    document.addEventListener("keydown", function (event) {
      if (event.key === "Escape") closeInspector();
    });
  }

  function init() {
    els.board = $("pt-board");
    els.layout = $("pt-layout");
    els.inspector = $("pt-inspector");
    els.inspectorClose = $("pt-inspector-close");
    els.inspName = $("pt-insp-name");
    els.inspSymbol = $("pt-insp-symbol");
    els.inspMeta = $("pt-insp-meta");
    els.inspBohr = $("pt-insp-bohr");
    els.inspFacts = $("pt-insp-facts");
    els.inspUses = $("pt-insp-uses");
    els.inspFact = $("pt-insp-fact");
    els.customize = $("pt-customize");
    els.customizeBtn = $("pt-customize-btn");
    els.customBadge = $("pt-custom-badge");
    els.resetBtn = $("pt-reset");
    els.search = $("pt-search");
    els.searchWrap = $("pt-search-wrap");
    els.heatmap = $("pt-heatmap");
    els.heatSelect = $("pt-heat-select");
    els.scaleMin = $("pt-scale-min");
    els.scaleMax = $("pt-scale-max");
    els.scaleName = $("pt-scale-name");
    els.legendMobile = $("pt-legend-mobile");
    if (!els.board) return;
    loadState();
    bind();
    renderBoard();
    syncCustomizeUi();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
