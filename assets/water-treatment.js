(function () {
  "use strict";

  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var CAPACITY_GRAINS = 24000;
  var FONT = "Nunito, Segoe UI, sans-serif";

  function clamp(n, a, b) {
    return Math.max(a, Math.min(b, n));
  }

  function lerp(a, b, t) {
    return a + (b - a) * t;
  }

  function hardnessLabel(gpg) {
    if (gpg < 1) return "soft";
    if (gpg < 3.5) return "slightly hard";
    if (gpg < 7) return "moderately hard";
    if (gpg < 10.5) return "hard";
    return "very hard";
  }

  function fitCanvas(canvas) {
    var dpr = window.devicePixelRatio || 1;
    var rect = canvas.getBoundingClientRect();
    var w = Math.max(1, Math.round(rect.width));
    var h = Math.max(1, Math.round(rect.height));
    if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(h * dpr)) {
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
    }
    var ctx = canvas.getContext("2d");
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    return { ctx: ctx, w: w, h: h };
  }

  function roundRect(ctx, x, y, w, h, r) {
    var rr = Math.min(r, w / 2, h / 2);
    ctx.beginPath();
    ctx.moveTo(x + rr, y);
    ctx.arcTo(x + w, y, x + w, y + h, rr);
    ctx.arcTo(x + w, y + h, x, y + h, rr);
    ctx.arcTo(x, y + h, x, y, rr);
    ctx.arcTo(x, y, x + w, y, rr);
    ctx.closePath();
  }

  function label(ctx, text, x, y, size, color, align) {
    ctx.fillStyle = color || "#f4f7fb";
    ctx.font = "800 " + (size || 12) + "px " + FONT;
    ctx.textAlign = align || "center";
    ctx.textBaseline = "middle";
    ctx.fillText(text, x, y);
  }

  function paintStage(ctx, w, h) {
    var g = ctx.createRadialGradient(w * 0.5, h * 0.28, 10, w * 0.5, h * 0.5, Math.max(w, h) * 0.75);
    g.addColorStop(0, "#16345c");
    g.addColorStop(0.5, "#0b1730");
    g.addColorStop(1, "#05070c");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = "rgba(232, 244, 255, 0.55)";
    [[16, 18], [48, 42], [w - 24, 22], [w * 0.4, 14], [22, h - 20], [w - 30, h - 26]].forEach(function (star) {
      ctx.beginPath();
      ctx.arc(star[0], star[1], 1.1, 0, Math.PI * 2);
      ctx.fill();
    });
    ctx.strokeStyle = "rgba(154, 212, 255, 0.08)";
    ctx.lineWidth = 1;
    for (var x = 0; x < w; x += 22) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, h);
      ctx.stroke();
    }
    for (var y = 0; y < h; y += 22) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(w, y);
      ctx.stroke();
    }
  }

  function ion(ctx, x, y, r, fill, stroke, text) {
    ctx.save();
    ctx.shadowColor = stroke;
    ctx.shadowBlur = 12;
    var g = ctx.createRadialGradient(x - r * 0.32, y - r * 0.32, r * 0.08, x, y, r);
    g.addColorStop(0, "#ffffff");
    g.addColorStop(0.38, fill);
    g.addColorStop(1, stroke);
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fillStyle = g;
    ctx.fill();
    ctx.shadowBlur = 0;
    ctx.lineWidth = 1.6;
    ctx.strokeStyle = stroke;
    ctx.stroke();
    if (text) {
      ctx.fillStyle = "#071018";
      ctx.font = "800 " + Math.max(8, r * 0.85) + "px " + FONT;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(text, x, y + 0.5);
    }
    ctx.restore();
  }

  /* -------------------- tabs -------------------- */
  var tabs = [
    { id: "softener", tab: document.getElementById("tab-softener"), panel: document.getElementById("softener") },
    { id: "filter", tab: document.getElementById("tab-filter"), panel: document.getElementById("filter") },
    { id: "ro", tab: document.getElementById("tab-ro"), panel: document.getElementById("ro") }
  ];
  var activeTab = "softener";

  function showTab(id, updateHash) {
    activeTab = id;
    tabs.forEach(function (item) {
      var on = item.id === id;
      item.tab.setAttribute("aria-selected", on ? "true" : "false");
      item.panel.hidden = !on;
    });
    if (updateHash) {
      history.replaceState(null, "", "#" + id);
    }
  }

  tabs.forEach(function (item) {
    item.tab.addEventListener("click", function () {
      showTab(item.id, true);
    });
  });

  document.querySelectorAll(".jumps a").forEach(function (link) {
    link.addEventListener("click", function (event) {
      var id = (link.getAttribute("href") || "").replace("#", "");
      if (id === "softener" || id === "filter" || id === "ro") {
        event.preventDefault();
        showTab(id, true);
        document.getElementById(id).scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "start" });
      }
    });
  });

  var startHash = (location.hash || "").replace("#", "");
  if (startHash === "filter" || startHash === "ro" || startHash === "softener") {
    showTab(startHash, false);
  }

  /* -------------------- softener -------------------- */
  var soft = {
    canvas: document.getElementById("soft-canvas"),
    hardness: 12,
    gallons: 0,
    salt: "nacl",
    running: true,
    regen: false,
    regenT: 0,
    speed: 1,
    beads: [],
    ions: [],
    spawn: 0
  };

  function releasedIon() {
    return soft.salt === "kcl" ? "K⁺" : "Na⁺";
  }

  function grainsUsed() {
    return Math.min(CAPACITY_GRAINS, soft.gallons * soft.hardness);
  }

  function remainingPct() {
    return clamp(100 * (1 - grainsUsed() / CAPACITY_GRAINS), 0, 100);
  }

  function hardnessOut() {
    var rem = remainingPct();
    if (soft.regen) return soft.hardness;
    if (rem > 15) return 0.3;
    var leak = (15 - rem) / 15;
    return +(0.3 + leak * (soft.hardness - 0.3)).toFixed(1);
  }

  function regenNeeded() {
    return remainingPct() <= 15;
  }

  function makeBeads() {
    var beads = [];
    var cols = 7;
    var rows = 6;
    for (var r = 0; r < rows; r++) {
      for (var c = 0; c < cols; c++) {
        beads.push({ c: c, r: r, load: 0 });
      }
    }
    return beads;
  }

  function syncBeadsFromCapacity() {
    var used = 1 - remainingPct() / 100;
    var n = soft.beads.length;
    var filled = Math.round(used * n);
    for (var i = 0; i < n; i++) {
      soft.beads[i].load = i < filled ? 1 : 0;
    }
  }

  function spawnSoftIon() {
    var hard = Math.random() < 0.55 ? "Ca" : "Mg";
    soft.ions.push({
      kind: hard,
      x: 0.05,
      y: 0.42 + Math.random() * 0.12,
      vx: 0.16 + Math.random() * 0.06,
      vy: 0,
      phase: "in"
    });
  }

  function updateSoftReadouts() {
    var rem = remainingPct();
    var out = hardnessOut();
    document.getElementById("soft-hardness-readout").textContent =
      soft.hardness + " gpg · " + hardnessLabel(soft.hardness);
    document.getElementById("soft-gallons-readout").textContent = Math.round(soft.gallons) + " gal";
    document.getElementById("soft-in").textContent = soft.hardness.toFixed(1) + " gpg";
    document.getElementById("soft-out").textContent = out.toFixed(1) + " gpg";
    document.getElementById("soft-ion").textContent = releasedIon();
    document.getElementById("soft-meter-fill").style.width = rem + "%";
    document.getElementById("soft-meter").setAttribute("aria-valuenow", String(Math.round(rem)));
    document.getElementById("soft-meter").setAttribute("aria-valuetext", "Resin capacity " + Math.round(rem) + " percent remaining");
    document.getElementById("soft-meter-label").textContent = "Resin capacity remaining: " + Math.round(rem) + "%";
    var need = regenNeeded();
    document.getElementById("soft-regen-need").textContent = soft.regen ? "In progress" : (need ? "Needed" : "Not yet");
    var card = document.getElementById("soft-regen-card");
    card.className = "readout-card " + (need && !soft.regen ? "is-alert" : "is-ok");
    var outCard = document.getElementById("soft-out").parentNode;
    outCard.className = "readout-card " + (out > 1 ? "is-alert" : "is-ok");
    document.getElementById("soft-gallons").value = String(Math.round(soft.gallons / 10) * 10);

    var title = document.getElementById("soft-status-title");
    var copy = document.getElementById("soft-status");
    if (soft.regen) {
      title.textContent = "Regenerating";
      copy.textContent = "Brine is rinsing the resin. Hardness ions leave the beads and flush to the drain. The beads reload with " + releasedIon() + ".";
    } else if (need) {
      title.textContent = "Resin nearly spent";
      copy.textContent = "Most exchange sites now hold calcium or magnesium. Hardness is leaking through, so outlet hardness is rising. Regenerate to restore the beads.";
    } else {
      title.textContent = "Softening";
      copy.textContent = "Hard water is entering the resin tank. Calcium and magnesium stick to the beads. " + releasedIon() + " ions leave with the softened water.";
    }
  }

  function drawSoft(dt) {
    var fit = fitCanvas(soft.canvas);
    var ctx = fit.ctx;
    var w = fit.w;
    var h = fit.h;
    ctx.clearRect(0, 0, w, h);
    paintStage(ctx, w, h);

    var tankX = w * 0.24;
    var tankY = h * 0.08;
    var tankW = w * 0.42;
    var tankH = h * 0.58;
    var brineX = w * 0.72;
    var brineY = h * 0.10;
    var brineW = w * 0.24;
    var brineH = h * 0.30;

    ctx.fillStyle = "#132033";
    roundRect(ctx, w * 0.03, h * 0.28, w * 0.18, h * 0.16, 10);
    ctx.fill();
    label(ctx, "Hard water in", w * 0.12, h * 0.36, 11, "#9ad4ff");

    ctx.fillStyle = "#10241f";
    roundRect(ctx, w * 0.24, h * 0.78, w * 0.42, h * 0.16, 10);
    ctx.fill();
    label(ctx, soft.regen ? "Softener offline" : "Soft water out", w * 0.45, h * 0.86, 12, "#8ee0c8");

    ctx.save();
    ctx.shadowColor = "rgba(154, 212, 255, 0.55)";
    ctx.shadowBlur = 16;
    ctx.fillStyle = "rgba(16, 32, 52, 0.82)";
    ctx.strokeStyle = "#9ad4ff";
    ctx.lineWidth = 3;
    roundRect(ctx, tankX, tankY, tankW, tankH, 16);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
    label(ctx, "Resin tank", tankX + tankW / 2, tankY + 16, 13, "#9ad4ff");

    ctx.fillStyle = "#2a1810";
    ctx.strokeStyle = "#fb923c";
    ctx.lineWidth = 2.5;
    roundRect(ctx, brineX, brineY, brineW, brineH, 14);
    ctx.fill();
    ctx.stroke();
    label(ctx, "Brine tank", brineX + brineW / 2, brineY + 16, 12, "#fdba74");
    label(ctx, soft.salt === "kcl" ? "KCl brine" : "NaCl brine", brineX + brineW / 2, brineY + brineH - 16, 12, "#fdba74");

    ctx.fillStyle = "#1a2330";
    roundRect(ctx, brineX, h * 0.52, brineW, h * 0.16, 10);
    ctx.fill();
    label(ctx, "Drain", brineX + brineW / 2, h * 0.60, 13, "#d7e3f0");

    var cols = 7;
    var rows = 6;
    var beadR = Math.min(tankW / (cols + 1.4), tankH / (rows + 2.2)) * 0.38;
    for (var i = 0; i < soft.beads.length; i++) {
      var b = soft.beads[i];
      var bx = tankX + tankW * ((b.c + 0.7) / (cols + 0.4));
      var by = tankY + tankH * ((b.r + 1.15) / (rows + 0.7));
      var loaded = b.load > 0.5;
      ion(
        ctx,
        bx,
        by,
        beadR,
        loaded ? "#fecdd3" : (soft.salt === "kcl" ? "#fde68a" : "#bae6fd"),
        loaded ? "#9f1239" : "#0369a1",
        loaded ? "Ca" : (soft.salt === "kcl" ? "K" : "Na")
      );
    }

    if (!reduceMotion) {
      if (soft.regen) {
        soft.regenT += dt;
        if (Math.random() < 0.35 * soft.speed) {
          soft.ions.push({
            kind: Math.random() < 0.5 ? "Ca" : "Mg",
            x: 0.40 + Math.random() * 0.16,
            y: 0.28 + Math.random() * 0.22,
            vx: 0.22,
            vy: 0.04,
            phase: "drain"
          });
        }
        if (soft.regenT > 3.2 / soft.speed) {
          soft.regen = false;
          soft.regenT = 0;
          soft.gallons = 0;
          syncBeadsFromCapacity();
          updateSoftReadouts();
        }
      } else if (soft.running) {
        soft.spawn += dt * soft.speed;
        if (soft.spawn > 0.18) {
          soft.spawn = 0;
          spawnSoftIon();
        }
        soft.gallons = clamp(soft.gallons + dt * soft.speed * 18, 0, 3000);
        syncBeadsFromCapacity();
        updateSoftReadouts();
      }

      for (var k = soft.ions.length - 1; k >= 0; k--) {
        var p = soft.ions[k];
        p.x += p.vx * dt * soft.speed;
        p.y += (p.vy || 0) * dt * soft.speed;
        if (p.phase === "in" && p.x > 0.30 && p.x < 0.60) {
          var empty = soft.beads.find(function (bead) { return bead.load < 0.5; });
          if (empty && remainingPct() > 8 && Math.random() < 0.10) {
            empty.load = 1;
            p.phase = "out";
            p.kind = soft.salt === "kcl" ? "K" : "Na";
            p.vx = 0.02;
            p.vy = 0.28;
          }
        }
        if (p.phase === "in" && p.x > 0.62) {
          p.phase = "out";
          p.kind = remainingPct() > 15 ? (soft.salt === "kcl" ? "K" : "Na") : p.kind;
          p.vx = 0.02;
          p.vy = 0.28;
        }
        if (p.phase === "drain" && p.x > 0.78) {
          soft.ions.splice(k, 1);
          continue;
        }
        if (p.phase === "out" && p.y > 0.90) {
          soft.ions.splice(k, 1);
          continue;
        }
        if (p.x > 1.05 || p.y > 1.05) soft.ions.splice(k, 1);
      }
    } else {
      syncBeadsFromCapacity();
    }

    var drawIons = soft.ions;
    if (reduceMotion) {
      drawIons = [
        { kind: "Ca", x: 0.12, y: 0.36, phase: "in" },
        { kind: "Mg", x: 0.16, y: 0.42, phase: "in" },
        { kind: remainingPct() > 15 ? (soft.salt === "kcl" ? "K" : "Na") : "Ca", x: 0.45, y: 0.84, phase: "out" }
      ];
    }
    drawIons.forEach(function (p) {
      var px = p.x * w;
      var py = p.y * h;
      if (p.kind === "Ca") ion(ctx, px, py, 9, "#fb7185", "#9f1239", "Ca²⁺");
      else if (p.kind === "Mg") ion(ctx, px, py, 9, "#c4b5fd", "#5b21b6", "Mg²⁺");
      else if (p.kind === "K") ion(ctx, px, py, 9, "#fde68a", "#a16207", "K⁺");
      else ion(ctx, px, py, 9, "#7dd3fc", "#0369a1", "Na⁺");
    });

    if (soft.regen) {
      ctx.strokeStyle = "#c2410c";
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(brineX, brineY + brineH * 0.55);
      ctx.lineTo(tankX + tankW, tankY + tankH * 0.45);
      ctx.stroke();
      label(ctx, "brine rinse", (brineX + tankX + tankW) / 2, tankY + tankH * 0.32, 11, "#fdba74");
    }
  }

  document.getElementById("soft-hardness").addEventListener("input", function () {
    soft.hardness = Number(this.value);
    syncBeadsFromCapacity();
    updateSoftReadouts();
  });
  document.getElementById("soft-gallons").addEventListener("input", function () {
    soft.gallons = Number(this.value);
    soft.running = false;
    document.getElementById("soft-run").textContent = "Run water";
    syncBeadsFromCapacity();
    updateSoftReadouts();
  });
  document.getElementById("soft-salt").addEventListener("change", function () {
    soft.salt = this.value;
    syncBeadsFromCapacity();
    updateSoftReadouts();
  });
  document.getElementById("soft-speed").addEventListener("input", function () {
    soft.speed = Number(this.value);
    document.getElementById("soft-speed-readout").textContent = soft.speed + "×";
  });
  document.getElementById("soft-run").addEventListener("click", function () {
    if (soft.regen) return;
    soft.running = !soft.running;
    this.textContent = soft.running ? "Pause" : "Run water";
  });
  document.getElementById("soft-regen").addEventListener("click", function () {
    if (soft.regen) return;
    soft.regen = true;
    soft.regenT = 0;
    soft.running = false;
    document.getElementById("soft-run").textContent = "Run water";
    if (reduceMotion) {
      soft.regen = false;
      soft.gallons = 0;
      syncBeadsFromCapacity();
    }
    updateSoftReadouts();
  });
  document.getElementById("soft-reset").addEventListener("click", function () {
    soft.hardness = 12;
    soft.gallons = 0;
    soft.salt = "nacl";
    soft.running = true;
    soft.regen = false;
    soft.ions = [];
    document.getElementById("soft-hardness").value = "12";
    document.getElementById("soft-gallons").value = "0";
    document.getElementById("soft-salt").value = "nacl";
    document.getElementById("soft-run").textContent = "Pause";
    syncBeadsFromCapacity();
    updateSoftReadouts();
  });

  /* -------------------- filter -------------------- */
  var filt = {
    canvas: document.getElementById("filt-canvas"),
    micron: 20,
    gallons: 0,
    running: true,
    speed: 1,
    particles: [],
    spawn: 0,
    stuck: []
  };

  var FILTER_LIFE = 8000;

  function loadingPct() {
    return clamp(100 * filt.gallons / FILTER_LIFE, 0, 100);
  }

  function pressureDrop() {
    return +(2 + loadingPct() * 0.13).toFixed(1);
  }

  function particleCatalog() {
    return [
      { kind: "sand", size: 80, r: 8, fill: "#d6b48a", stroke: "#92400e", label: "" },
      { kind: "rust", size: 40, r: 6.5, fill: "#fb923c", stroke: "#9a3412", label: "" },
      { kind: "silt", size: 12, r: 4.5, fill: "#a8a29e", stroke: "#44403c", label: "" },
      { kind: "fine", size: 2, r: 3.2, fill: "#78716c", stroke: "#292524", label: "" },
      { kind: "chlorine", size: 0.0004, r: 6, fill: "#86efac", stroke: "#166534", label: "Cl" },
      { kind: "hard", size: 0.0004, r: 7, fill: "#fb7185", stroke: "#9f1239", label: "Ca" }
    ];
  }

  function spawnFilt() {
    var list = particleCatalog();
    var spec = list[Math.floor(Math.random() * list.length)];
    filt.particles.push({
      kind: spec.kind,
      size: spec.size,
      r: spec.r,
      fill: spec.fill,
      stroke: spec.stroke,
      text: spec.label,
      x: 0.04,
      y: 0.42 + Math.random() * 0.16,
      vx: 0.18 + Math.random() * 0.08,
      stuck: false
    });
  }

  function updateFiltReadouts() {
    var load = loadingPct();
    var drop = pressureDrop();
    document.getElementById("filt-gallons-readout").textContent = Math.round(filt.gallons) + " gal";
    document.getElementById("filt-micron-out").textContent = filt.micron + " μm";
    document.getElementById("filt-drop").textContent = drop.toFixed(1) + " psi";
    document.getElementById("filt-hard").textContent = "Unchanged";
    document.getElementById("filt-meter-fill").style.width = load + "%";
    document.getElementById("filt-meter").setAttribute("aria-valuenow", String(Math.round(load)));
    document.getElementById("filt-meter").setAttribute("aria-valuetext", "Filter loading " + Math.round(load) + " percent");
    document.getElementById("filt-meter-label").textContent = "Filter loading: " + Math.round(load) + "%";
    var need = load >= 85 || drop >= 12;
    document.getElementById("filt-need").textContent = need ? "Replace soon" : "In service";
    document.getElementById("filt-replace-card").className = "readout-card " + (need ? "is-alert" : "is-ok");
    document.getElementById("filt-gallons").value = String(Math.round(filt.gallons / 50) * 50);
    document.getElementById("filt-status-title").textContent = need ? "Cartridges loaded" : "Filtering";
    document.getElementById("filt-status").textContent = need
      ? "The cartridges are loaded. Pressure drop is high, so flow is weaker. Replace the filter. Hardness and dissolved salts still pass through."
      : "Particles larger than " + filt.micron + " μm stick in the sediment cartridge. Chlorine sticks to the carbon. Dissolved hardness ions pass through.";
  }

  function drawFilt(dt) {
    var fit = fitCanvas(filt.canvas);
    var ctx = fit.ctx;
    var w = fit.w;
    var h = fit.h;
    ctx.clearRect(0, 0, w, h);
    paintStage(ctx, w, h);

    var sedX = w * 0.26;
    var carX = w * 0.54;
    var boxW = w * 0.22;
    var boxY = h * 0.16;
    var boxH = h * 0.66;

    ctx.fillStyle = "#132033";
    roundRect(ctx, w * 0.03, h * 0.40, w * 0.18, h * 0.18, 10);
    ctx.fill();
    label(ctx, "Raw water", w * 0.12, h * 0.36, 12, "#9ad4ff");

    ctx.fillStyle = "#101722";
    ctx.strokeStyle = "#8ee0c8";
    ctx.lineWidth = 3;
    roundRect(ctx, sedX, boxY, boxW, boxH, 14);
    ctx.fill();
    ctx.stroke();
    label(ctx, "Sediment", sedX + boxW / 2, boxY + 16, 13, "#8ee0c8");
    label(ctx, filt.micron + " μm", sedX + boxW / 2, boxY + boxH - 16, 12, "#8ee0c8");

    ctx.fillStyle = "#334155";
    roundRect(ctx, carX, boxY, boxW, boxH, 14);
    ctx.fill();
    label(ctx, "Activated", carX + boxW / 2, boxY + 16, 13, "#e2e8f0");
    label(ctx, "carbon", carX + boxW / 2, boxY + 34, 13, "#e2e8f0");

    ctx.fillStyle = "#10241f";
    roundRect(ctx, w * 0.80, h * 0.40, w * 0.17, h * 0.18, 10);
    ctx.fill();
    label(ctx, "To house", w * 0.885, h * 0.36, 12, "#8ee0c8");

    var load = loadingPct() / 100;
    ctx.fillStyle = "rgba(146, 64, 14, " + (0.12 + load * 0.45) + ")";
    roundRect(ctx, sedX + 8, boxY + 48, boxW - 16, boxH - 78, 8);
    ctx.fill();
    ctx.fillStyle = "rgba(15, 23, 42, " + (0.15 + load * 0.4) + ")";
    roundRect(ctx, carX + 8, boxY + 48, boxW - 16, boxH - 78, 8);
    ctx.fill();
    for (var c = 0; c < 5; c++) {
      ion(ctx, carX + boxW * (0.28 + (c % 3) * 0.22), boxY + boxH * (0.48 + Math.floor(c / 3) * 0.18), 6, "#86efac", "#166534", "Cl");
    }

    if (!reduceMotion && filt.running) {
      filt.spawn += dt * filt.speed;
      if (filt.spawn > 0.12) {
        filt.spawn = 0;
        spawnFilt();
      }
      filt.gallons = clamp(filt.gallons + dt * filt.speed * 22, 0, FILTER_LIFE);
      updateFiltReadouts();
    }

    if (!reduceMotion) {
      for (var i = filt.particles.length - 1; i >= 0; i--) {
        var p = filt.particles[i];
        if (p.stuck) continue;
        p.x += p.vx * dt * filt.speed * (1 - load * 0.35);
        var px = p.x * w;
        if (p.size >= filt.micron && px > sedX && px < sedX + boxW) {
          p.stuck = true;
          p.x = (sedX + 12 + Math.random() * (boxW - 24)) / w;
          p.y = (boxY + 56 + Math.random() * (boxH - 90)) / h;
          filt.stuck.push(p);
        } else if (p.kind === "chlorine" && px > carX && px < carX + boxW) {
          p.stuck = true;
          p.x = (carX + 12 + Math.random() * (boxW - 24)) / w;
          p.y = (boxY + 56 + Math.random() * (boxH - 90)) / h;
          filt.stuck.push(p);
        }
        if (p.x > 1.05) filt.particles.splice(i, 1);
      }
      if (filt.stuck.length > 80) filt.stuck.splice(0, filt.stuck.length - 80);
    }

    var drawList = reduceMotion
      ? [
          { kind: "sand", size: 80, r: 8, fill: "#d6b48a", stroke: "#92400e", text: "", x: 0.34, y: 0.48, stuck: true },
          { kind: "silt", size: 12, r: 4.5, fill: "#a8a29e", stroke: "#44403c", text: "", x: 0.18, y: 0.5, stuck: false },
          { kind: "chlorine", size: 0, r: 6, fill: "#86efac", stroke: "#166534", text: "Cl", x: 0.64, y: 0.50, stuck: true },
          { kind: "hard", size: 0, r: 7, fill: "#fb7185", stroke: "#9f1239", text: "Ca", x: 0.88, y: 0.5, stuck: false }
        ]
      : filt.particles.concat(filt.stuck);

    drawList.forEach(function (p) {
      ion(ctx, p.x * w, p.y * h, p.r, p.fill, p.stroke, p.text);
    });
  }

  document.getElementById("filt-micron").addEventListener("change", function () {
    filt.micron = Number(this.value);
    updateFiltReadouts();
  });
  document.getElementById("filt-gallons").addEventListener("input", function () {
    filt.gallons = Number(this.value);
    filt.running = false;
    document.getElementById("filt-run").textContent = "Run water";
    updateFiltReadouts();
  });
  document.getElementById("filt-speed").addEventListener("input", function () {
    filt.speed = Number(this.value);
    document.getElementById("filt-speed-readout").textContent = filt.speed + "×";
  });
  document.getElementById("filt-run").addEventListener("click", function () {
    filt.running = !filt.running;
    this.textContent = filt.running ? "Pause" : "Run water";
  });
  document.getElementById("filt-replace").addEventListener("click", function () {
    filt.gallons = 0;
    filt.stuck = [];
    filt.particles = [];
    updateFiltReadouts();
  });
  document.getElementById("filt-reset").addEventListener("click", function () {
    filt.micron = 20;
    filt.gallons = 0;
    filt.running = true;
    filt.particles = [];
    filt.stuck = [];
    document.getElementById("filt-micron").value = "20";
    document.getElementById("filt-run").textContent = "Pause";
    updateFiltReadouts();
  });

  /* -------------------- reverse osmosis -------------------- */
  var ro = {
    canvas: document.getElementById("ro-canvas"),
    pressure: 60,
    tds: 350,
    running: true,
    osmosis: false,
    speed: 1,
    bits: [],
    spawn: 0
  };

  function osmoticPsi() {
    return +(ro.tds * 0.01).toFixed(1);
  }

  function netDrive() {
    return ro.pressure - osmoticPsi();
  }

  function rejectionPct() {
    var drive = netDrive();
    if (ro.osmosis) return 0;
    if (drive < 18) return clamp(55 + drive * 1.1, 40, 78);
    if (drive < 35) return clamp(82 + (drive - 18) * 0.6, 82, 92);
    var rej = 94 + Math.min(3.5, (drive - 35) * 0.08);
    if (ro.tds > 700) rej -= 2;
    return clamp(rej, 88, 98);
  }

  function permeateTds() {
    if (ro.osmosis) return ro.tds;
    return Math.max(4, Math.round(ro.tds * (1 - rejectionPct() / 100)));
  }

  function recoveryPct() {
    if (ro.osmosis) return 0;
    var drive = netDrive();
    if (drive < 12) return 4;
    var rec = 12 + (drive - 12) * 0.28;
    rec -= Math.max(0, ro.tds - 200) * 0.008;
    return clamp(Math.round(rec), 4, 30);
  }

  function updateRoReadouts() {
    var osm = osmoticPsi();
    var perm = permeateTds();
    var rej = rejectionPct();
    var rec = recoveryPct();
    document.getElementById("ro-pressure-readout").textContent = ro.pressure + " psi";
    document.getElementById("ro-tds-readout").textContent = ro.tds + " ppm";
    document.getElementById("ro-osm").textContent = osm.toFixed(1) + " psi";
    document.getElementById("ro-perm").textContent = perm + " ppm";
    document.getElementById("ro-rej").textContent = Math.round(rej) + "%";
    document.getElementById("ro-rec").textContent = rec + "%";
    var waste = rec > 0 ? ((100 - rec) / rec) : 0;
    document.getElementById("ro-ratio").textContent = rec > 0
      ? "About 1 gallon of product for every " + waste.toFixed(1) + " gallons sent to the drain."
      : "In osmosis view, extra feed pressure is off, so the membrane is not making product water.";
    document.getElementById("ro-perm").parentNode.className = "readout-card " + (perm < ro.tds * 0.2 ? "is-ok" : "is-alert");
    document.getElementById("ro-rej").parentNode.className = "readout-card " + (rej >= 90 ? "is-ok" : "is-alert");
    document.getElementById("ro-mode").textContent = ro.osmosis ? "Show reverse osmosis" : "Show osmosis";

    var title = document.getElementById("ro-status-title");
    var copy = document.getElementById("ro-status");
    if (ro.osmosis) {
      title.textContent = "Osmosis";
      copy.textContent = "No extra feed pressure is applied. Water drifts through the membrane toward the saltier side. Osmotic pressure for this feed is about " + osm.toFixed(1) + " psi.";
    } else if (netDrive() < 18) {
      title.textContent = "Pressure too low";
      copy.textContent = "Feed pressure is only a little above osmotic pressure. The membrane makes little product, and rejection falls. Raise feed pressure to drive reverse osmosis.";
    } else {
      title.textContent = "Reverse osmosis";
      copy.textContent = "Feed pressure is higher than osmotic pressure, so water crosses the membrane. Sodium, chloride, lead, and nitrate are mostly rejected to the concentrate drain.";
    }
  }

  function spawnRo() {
    var water = Math.random() < 0.55;
    ro.bits.push({
      water: water,
      ion: water ? "" : (["Na", "Cl", "Pb", "NO3"][Math.floor(Math.random() * 4)]),
      x: 0.12 + Math.random() * 0.08,
      y: 0.60 + Math.random() * 0.22,
      vx: 0.16 + Math.random() * 0.08,
      stage: 0,
      rejected: false
    });
  }

  function drawRo(dt) {
    var fit = fitCanvas(ro.canvas);
    var ctx = fit.ctx;
    var w = fit.w;
    var h = fit.h;
    ctx.clearRect(0, 0, w, h);
    paintStage(ctx, w, h);

    var stages = [
      { x: 0.03, label: "Sediment", fill: "#101722", stroke: "#8ee0c8" },
      { x: 0.22, label: "Carbon", fill: "#1e293b", stroke: "#94a3b8" },
      { x: 0.41, label: w < 420 ? "RO" : "RO membrane", fill: "#132033", stroke: "#9ad4ff" },
      { x: 0.60, label: "Tank", fill: "#102033", stroke: "#7dd3fc" },
      { x: 0.79, label: w < 420 ? "Polish" : "Post-carbon", fill: "#1e293b", stroke: "#94a3b8" }
    ];
    stages.forEach(function (s) {
      ctx.fillStyle = s.fill;
      ctx.strokeStyle = s.stroke;
      ctx.lineWidth = 2.4;
      roundRect(ctx, s.x * w, h * 0.08, w * 0.17, h * 0.24, 12);
      ctx.fill();
      ctx.stroke();
      label(ctx, s.label, (s.x + 0.085) * w, h * 0.20, w < 420 ? 10 : 11, "#f4f7fb");
    });

    ctx.fillStyle = "#101722";
    ctx.strokeStyle = "#9ad4ff";
    ctx.lineWidth = 3;
    roundRect(ctx, w * 0.06, h * 0.42, w * 0.88, h * 0.52, 14);
    ctx.fill();
    ctx.stroke();
    label(ctx, ro.osmosis ? "Osmosis close-up" : "Membrane close-up", w * 0.5, h * 0.48, 13, "#9ad4ff");

    var memX = w * 0.5;
    ctx.save();
    ctx.shadowColor = "rgba(125, 211, 252, 0.9)";
    ctx.shadowBlur = 16;
    var memGrad = ctx.createLinearGradient(memX - 6, 0, memX + 6, 0);
    memGrad.addColorStop(0, "#0369a1");
    memGrad.addColorStop(0.5, "#e0f2fe");
    memGrad.addColorStop(1, "#0369a1");
    ctx.fillStyle = memGrad;
    ctx.fillRect(memX - 6, h * 0.54, 12, h * 0.34);
    ctx.restore();
    label(ctx, "salty feed", w * 0.28, h * 0.90, 11, "#fdba74");
    label(ctx, "permeate", w * 0.72, h * 0.90, 11, "#8ee0c8");

    if (!ro.osmosis) {
      ctx.fillStyle = "#1d4ed8";
      ctx.beginPath();
      ctx.moveTo(w * 0.16, h * 0.70);
      ctx.lineTo(w * 0.26, h * 0.70);
      ctx.lineTo(w * 0.26, h * 0.67);
      ctx.lineTo(w * 0.32, h * 0.73);
      ctx.lineTo(w * 0.26, h * 0.79);
      ctx.lineTo(w * 0.26, h * 0.76);
      ctx.lineTo(w * 0.16, h * 0.76);
      ctx.closePath();
      ctx.fill();
      label(ctx, ro.pressure + " psi", w * 0.22, h * 0.62, 11, "#9ad4ff");
    }

    ctx.fillStyle = "#1a2330";
    roundRect(ctx, w * 0.38, h * 0.34, w * 0.24, 16, 6);
    ctx.fill();
    label(ctx, "concentrate drain", w * 0.5, h * 0.355, 10, "#d7e3f0");

    if (!reduceMotion && ro.running) {
      ro.spawn += dt * ro.speed;
      if (ro.spawn > 0.14) {
        ro.spawn = 0;
        spawnRo();
      }
    }

    if (!reduceMotion) {
      for (var i = ro.bits.length - 1; i >= 0; i--) {
        var p = ro.bits[i];
        if (ro.osmosis) {
          p.x += (p.water ? -0.10 : 0.01) * dt * ro.speed;
          p.y = 0.70 + Math.sin((p.x + i) * 8) * 0.05;
        } else {
          p.x += p.vx * dt * ro.speed * clamp(netDrive() / 50, 0.25, 1.3);
          if (!p.water && p.x > 0.48 && !p.rejected) {
            if (Math.random() < rejectionPct() / 100) {
              p.rejected = true;
              p.vx = -0.04;
              p.y = 0.68;
            }
          }
          if (p.rejected) {
            p.y -= 0.16 * dt * ro.speed;
          } else if (p.x > 0.5) {
            p.y = 0.72;
          }
        }
        if (p.x > 0.96 || p.x < 0.04 || p.y < 0.40) ro.bits.splice(i, 1);
      }
    }

    var bits = reduceMotion
      ? (ro.osmosis
        ? [
            { water: true, x: 0.62, y: 0.70 },
            { water: true, x: 0.38, y: 0.74 },
            { water: false, ion: "Na", x: 0.30, y: 0.68 }
          ]
        : [
            { water: true, x: 0.62, y: 0.72 },
            { water: true, x: 0.72, y: 0.68 },
            { water: false, ion: "Na", x: 0.32, y: 0.70, rejected: true },
            { water: false, ion: "Cl", x: 0.36, y: 0.78, rejected: true }
          ])
      : ro.bits;

    bits.forEach(function (p) {
      if (p.water) ion(ctx, p.x * w, p.y * h, 6, "#38bdf8", "#075985", "");
      else ion(ctx, p.x * w, (p.y || 0.70) * h, 8, "#fda4af", "#9f1239", p.ion);
    });
  }

  document.getElementById("ro-pressure").addEventListener("input", function () {
    ro.pressure = Number(this.value);
    updateRoReadouts();
  });
  document.getElementById("ro-tds").addEventListener("input", function () {
    ro.tds = Number(this.value);
    updateRoReadouts();
  });
  document.getElementById("ro-speed").addEventListener("input", function () {
    ro.speed = Number(this.value);
    document.getElementById("ro-speed-readout").textContent = ro.speed + "×";
  });
  document.getElementById("ro-run").addEventListener("click", function () {
    ro.running = !ro.running;
    this.textContent = ro.running ? "Pause" : "Run system";
  });
  document.getElementById("ro-mode").addEventListener("click", function () {
    ro.osmosis = !ro.osmosis;
    ro.bits = [];
    updateRoReadouts();
  });
  document.getElementById("ro-reset").addEventListener("click", function () {
    ro.pressure = 60;
    ro.tds = 350;
    ro.running = true;
    ro.osmosis = false;
    ro.bits = [];
    document.getElementById("ro-pressure").value = "60";
    document.getElementById("ro-tds").value = "350";
    document.getElementById("ro-run").textContent = "Pause";
    updateRoReadouts();
  });

  /* -------------------- loop -------------------- */
  var last = performance.now();
  function loop(now) {
    var dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    if (activeTab === "softener") drawSoft(dt);
    else if (activeTab === "filter") drawFilt(dt);
    else drawRo(dt);
    requestAnimationFrame(loop);
  }

  soft.beads = makeBeads();
  syncBeadsFromCapacity();
  updateSoftReadouts();
  updateFiltReadouts();
  updateRoReadouts();
  document.getElementById("soft-run").textContent = "Pause";
  document.getElementById("filt-run").textContent = "Pause";
  document.getElementById("ro-run").textContent = "Pause";
  requestAnimationFrame(loop);
})();
