/* Bloodstain angle and origin.
   Classroom model: sin(theta) = width / length, the tail points in the
   direction of travel, and height is about distance times tan(theta).
   three.js r128 (MIT) is loaded by the page. Distances in the model are
   centimeters. Stain width and length are millimeters. */
(function () {
  "use strict";

  var M = 0.01;
  var reduceMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  var SANDBOX_ROOM = { x: 0, z: 0, w: 420, d: 330 };
  var STAIN1 = { x: 240, z: 165 };
  var STAIN2 = { x: 170, z: 255 };

  var CASES = {
    floor: {
      id: "floor",
      kind: "floor",
      name: "Where on the floor?",
      story: "Two stains are on a bare floor. Measure each one, find the impact angle, and string it back opposite the tail. The floor lines meet at the area of convergence. Which star marks where the person was most likely standing?",
      room: { x: 0, z: 0, w: 400, d: 340 },
      origin: { x: 180, y: 70, z: 175 },
      door: null,
      chair: null,
      drops: [
        { id: "1", name: "Drop 1", bearing: 348, wMm: 10, lMm: 20 },
        { id: "2", name: "Drop 2", bearing: 32, wMm: 10, lMm: 23.7 }
      ],
      choices: [
        { id: "A", label: "A", x: 165, z: 110 },
        { id: "B", label: "B", x: 95, z: 240 },
        { id: "C", label: "C", x: 230, z: 130 },
        { id: "D", label: "D", x: 228, z: 100 },
        { id: "E", label: "E", x: 180, z: 175 }
      ],
      correct: "E",
      explain: "The two strings cross at E. A and D each sit on only one of those lines, so one stain is not enough. The strings rise to about 70 cm above E. That height is where the drops came from."
    },
    height: {
      id: "height",
      kind: "height",
      name: "How high was the source?",
      story: "Four stains are on the floor of a room. A chair and a doorway are marked, each with a height. Trace at least two stains. The floor lines show the place. The angles show the height. Which story fits the area of origin?",
      room: { x: 0, z: 0, w: 450, d: 470 },
      origin: { x: 200, y: 100, z: 200 },
      door: 200,
      chair: { x: 200, z: 200 },
      drops: [
        { id: "1", name: "Drop 1", bearing: 6, wMm: 10, lMm: 15.6 },
        { id: "2", name: "Drop 2", bearing: 84, wMm: 10, lMm: 20 },
        { id: "3", name: "Drop 3", bearing: 172, wMm: 8, lMm: 18 },
        { id: "4", name: "Drop 4", bearing: 250, wMm: 9, lMm: 12 }
      ],
      choices: [
        { id: "sitting", label: "Sitting in the chair", detail: "About 100 cm above the floor, at the chair.", x: 200, z: 200, y: 100 },
        { id: "standing", label: "Standing at the chair", detail: "About 165 cm up, in the same place.", x: 200, z: 200, y: 165 },
        { id: "door", label: "Standing in the doorway", detail: "About 160 cm up, by the west door.", x: 40, z: 200, y: 160 }
      ],
      correct: "sitting",
      explain: "All four tails point back toward the chair, not the door. A standing source at 165 cm would leave steeper, rounder stains. These angles give a height of about 100 cm, which matches someone sitting in the chair."
    }
  };

  function clamp(n, a, b) { return Math.max(a, Math.min(b, n)); }
  function round1(n) { return Math.round(n * 10) / 10; }
  function n1(n) { return round1(n).toFixed(1); }
  function rad(d) { return d * Math.PI / 180; }
  function deg(r) { return r * 180 / Math.PI; }

  function cssColor(n) {
    var s = (n >>> 0).toString(16);
    while (s.length < 6) s = "0" + s;
    return "#" + s.slice(-6);
  }

  function dirVec(angle) {
    return { x: Math.cos(angle), z: Math.sin(angle) };
  }

  function compassPhrase(travel) {
    var d = (deg(Math.atan2(Math.sin(travel), Math.cos(travel))) + 360) % 360;
    var labels = ["east", "southeast", "south", "southwest", "west", "northwest", "north", "northeast"];
    var name = labels[Math.round(d / 45) % 8];
    if (name === "east") return "to the right (east on the top view)";
    if (name === "west") return "to the left (west on the top view)";
    return "toward the " + name + " (north is up on the top view)";
  }

  function ratioFor(theta, angTenth) {
    var sin = Math.sin(theta);
    var places = [3, 4, 5];
    for (var i = 0; i < places.length; i++) {
      var p = places[i];
      var r = Math.round(sin * Math.pow(10, p)) / Math.pow(10, p);
      if (r <= 0 || r > 1) continue;
      if (round1(deg(Math.asin(r))) === angTenth) return r.toFixed(p);
    }
    return sin.toFixed(4);
  }

  function lineHit(p, d, q, e) {
    var rx = q.x - p.x;
    var rz = q.z - p.z;
    var det = d.x * e.z - d.z * e.x;
    if (Math.abs(det) < 1e-6) return null;
    var t = (rx * e.z - rz * e.x) / det;
    var s = (d.z * rx - d.x * rz) / det;
    return { t: t, s: s, x: p.x + d.x * t, z: p.z + d.z * t };
  }

  function traceRay(x, z, dir, thetaDeg, room) {
    var ux = Math.cos(dir);
    var uz = Math.sin(dir);
    var ang = clamp(thetaDeg, 1, 89);
    var tan = Math.tan(rad(ang));
    var maxH = 240;
    var t = maxH / tan;
    function bound(origin, u, min, max) {
      if (Math.abs(u) < 1e-8) return Infinity;
      var lim = u > 0 ? max : min;
      return (lim - origin) / u;
    }
    t = Math.min(
      t,
      bound(x, ux, room.x - 6, room.x + room.w + 6),
      bound(z, uz, room.z - 6, room.z + room.d + 6)
    );
    if (!(t > 12)) t = 12;
    return { x: x + ux * t, y: Math.min(maxH, tan * t), z: z + uz * t };
  }

  function realizeDrop(spec, drop) {
    var theta = Math.asin(drop.wMm / drop.lMm);
    var D = spec.origin.y / Math.tan(theta);
    var b = rad(drop.bearing);
    var x = spec.origin.x + Math.sin(b) * D;
    var z = spec.origin.z - Math.cos(b) * D;
    var travel = Math.atan2(z - spec.origin.z, x - spec.origin.x);
    return {
      id: drop.id,
      name: drop.name,
      x: x,
      z: z,
      D: D,
      travel: travel,
      theta: theta,
      wMm: drop.wMm,
      lMm: drop.lMm
    };
  }

  function geometryBetween(source, point, wMm) {
    var dx = point.x - source.x;
    var dz = point.z - source.z;
    var D = Math.max(0.5, Math.hypot(dx, dz));
    var theta = Math.atan2(source.y, D);
    return {
      x: point.x,
      z: point.z,
      D: D,
      H: source.y,
      theta: theta,
      travel: Math.atan2(dz, dx),
      wMm: wMm,
      lMm: wMm / Math.sin(theta)
    };
  }

  function visualScale(lengths) {
    var maxL = 1;
    for (var i = 0; i < lengths.length; i++) if (lengths[i] > maxL) maxL = lengths[i];
    var natural = 22;
    var cm = (maxL / 10) * natural;
    return cm > 90 ? 90 / (maxL / 10) : natural;
  }

  function emptyWorld(room) {
    return {
      room: room,
      boxes: [],
      stains: [],
      spheres: [],
      segments: [],
      arcs: [],
      badges: [],
      picks: [],
      droplet: null,
      focus: { x: room.x + room.w / 2, y: 40, z: room.z + room.d / 2 }
    };
  }

  function addWalls(world, doorZ) {
    var room = world.room;
    var h = 96;
    var t = 6;
    var wall = 0x1b2a3c;
    world.boxes.push({ x: room.x + room.w / 2, y: h / 2, z: room.z + t / 2, w: room.w, h: h, d: t, color: wall });
    if (doorZ == null) {
      world.boxes.push({ x: room.x + t / 2, y: h / 2, z: room.z + room.d / 2, w: t, h: h, d: room.d, color: wall });
    } else {
      var gap = 76;
      var z1 = doorZ - gap / 2;
      var z2 = doorZ + gap / 2;
      function seg(za, zb) {
        world.boxes.push({
          x: room.x + t / 2, y: h / 2, z: (za + zb) / 2,
          w: t, h: h, d: Math.max(4, zb - za), color: wall
        });
      }
      seg(room.z, z1);
      seg(z2, room.z + room.d);
      var wood = 0xb45309;
      world.boxes.push({ x: room.x + 4, y: h - 5, z: doorZ, w: 10, h: 8, d: gap + 10, color: wood });
      world.boxes.push({ x: room.x + 10, y: h / 2, z: z1, w: 8, h: h, d: 6, color: wood });
      world.boxes.push({ x: room.x + 10, y: h / 2, z: z2, w: 8, h: h, d: 6, color: wood });
      world.badges.push({ x: room.x + 36, y: 62, z: doorZ, text: "Door", bg: "#ffedd5", fg: "#7c2d12", wCm: 28, hCm: 14, shape: "tag" });
    }
    world.badges.push({
      x: room.x + room.w / 2, y: 78, z: room.z + 24,
      text: "N", bg: "#1d4ed8", fg: "#ffffff", wCm: 16, hCm: 16, shape: "tag"
    });
  }

  function addScale(world) {
    var x = world.room.x + 18;
    var z = world.room.z + world.room.d - 18;
    world.segments.push({ a: { x: x, y: 1.2, z: z }, b: { x: x + 100, y: 1.2, z: z }, color: 0x142033, r: 0.7 });
    world.badges.push({ x: x + 50, y: 12, z: z - 12, text: "100 cm", bg: "#142033", fg: "#ffffff", wCm: 36, hCm: 14, shape: "tag" });
  }

  function addChair(world, x, z) {
    world.boxes.push({ x: x, y: 46, z: z, w: 48, h: 6, d: 46, color: 0x64748b });
    world.boxes.push({ x: x, y: 74, z: z - 20, w: 48, h: 48, d: 6, color: 0x475569 });
    world.badges.push({ x: x, y: 52, z: z + 40, text: "Chair", bg: "#e2e8f0", fg: "#142033", wCm: 30, hCm: 14, shape: "tag" });
  }

  function pushStain(world, g, scale, selected, hidden) {
    world.stains.push({
      id: g.id || "",
      name: g.name || "",
      x: g.x,
      z: g.z,
      lCm: (g.lMm / 10) * scale,
      wCm: (g.wMm / 10) * scale,
      travel: g.travel,
      selected: !!selected,
      hidden: !!hidden
    });
    if (g.id) {
      world.picks.push({ id: g.id, x: g.x, z: g.z, r: Math.max((g.lMm / 10) * scale, 14) * 0.75 });
      world.badges.push({
        x: g.x, y: 24, z: g.z,
        text: g.name,
        bg: selected ? "#1d4ed8" : "#ffffff",
        fg: selected ? "#ffffff" : "#142033",
        wCm: 36, hCm: 14, shape: "tag"
      });
    }
  }

  function pushArc(world, x, z, dir, thetaDeg) {
    var pts = [];
    var radius = 40;
    var steps = 12;
    var theta = rad(clamp(thetaDeg, 2, 88));
    for (var i = 0; i <= steps; i++) {
      var a = theta * (i / steps);
      pts.push({
        x: x + Math.cos(dir) * Math.cos(a) * radius,
        y: Math.sin(a) * radius,
        z: z + Math.sin(dir) * Math.cos(a) * radius
      });
    }
    world.arcs.push({ points: pts, color: 0xb45309, r: 0.35 });
  }

  function pushTick(world, g, toward) {
    var dir = g.travel + (toward ? Math.PI : 0);
    var len = 18;
    world.segments.push({
      a: { x: g.x, y: 0.9, z: g.z },
      b: { x: g.x + Math.cos(dir) * len, y: 0.9, z: g.z + Math.sin(dir) * len },
      color: 0x64748b,
      r: 0.35
    });
  }

  function pushString(world, g, thetaDeg, toward, opts) {
    var raised = opts && opts.raised;
    var arc = opts && opts.arc;
    var dir = g.travel + (toward ? Math.PI : 0);
    var end = traceRay(g.x, g.z, dir, thetaDeg, world.room);
    world.segments.push({
      a: { x: g.x, y: 0.8, z: g.z },
      b: { x: end.x, y: 0.8, z: end.z },
      color: 0x115e59, r: 0.45
    });
    if (raised) {
      world.segments.push({ a: { x: g.x, y: 4, z: g.z }, b: end, color: 0x0f766e, r: 0.85 });
      if (arc) pushArc(world, g.x, g.z, dir, thetaDeg);
    }
  }

  function selfCheck() {
    var ids = ["floor", "height"];
    for (var i = 0; i < ids.length; i++) {
      var spec = CASES[ids[i]];
      var built = spec.drops.map(function (d) { return realizeDrop(spec, d); });
      var hit = lineHit(
        { x: built[0].x, z: built[0].z },
        dirVec(built[0].travel + Math.PI),
        { x: built[1].x, z: built[1].z },
        dirVec(built[1].travel + Math.PI)
      );
      if (!hit) return "The case lines do not meet (" + ids[i] + ").";
      if (hit.t < 0 || hit.s < 0) return "A tail direction is reversed (" + ids[i] + ").";
      var err = Math.hypot(hit.x - spec.origin.x, hit.z - spec.origin.z);
      if (err > 1.5) return "The case origin is off by " + err.toFixed(1) + " cm.";
    }
    return "";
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

  function starPath(ctx, cx, cy, r) {
    ctx.beginPath();
    for (var i = 0; i < 5; i++) {
      var a = -Math.PI / 2 + i * (Math.PI * 2 / 5);
      var b = a + Math.PI / 5;
      if (i === 0) ctx.moveTo(cx + Math.cos(a) * r, cy + Math.sin(a) * r);
      else ctx.lineTo(cx + Math.cos(a) * r, cy + Math.sin(a) * r);
      ctx.lineTo(cx + Math.cos(b) * r * 0.42, cy + Math.sin(b) * r * 0.42);
    }
    ctx.closePath();
  }

  function fitCam(world, w, h) {
    var ppm = Math.min(w / world.room.w, h / world.room.d) * 0.9;
    return {
      cx: world.room.x + world.room.w / 2,
      cz: world.room.z + world.room.d / 2,
      ppm: Math.max(0.2, ppm)
    };
  }

  function paintTop(ctx, world, box, cam) {
    ctx.save();
    ctx.beginPath();
    ctx.rect(box.x, box.y, box.w, box.h);
    ctx.clip();
    var stage = ctx.createRadialGradient(box.x + box.w * 0.5, box.y + box.h * 0.35, 8, box.x + box.w * 0.5, box.y + box.h * 0.5, Math.max(box.w, box.h) * 0.75);
    stage.addColorStop(0, "#16345c");
    stage.addColorStop(0.55, "#0b1730");
    stage.addColorStop(1, "#05070c");
    ctx.fillStyle = stage;
    ctx.fillRect(box.x, box.y, box.w, box.h);
    function sx(x) { return box.x + box.w / 2 + (x - cam.cx) * cam.ppm; }
    function sy(z) { return box.y + box.h / 2 + (z - cam.cz) * cam.ppm; }
    var room = world.room;
    ctx.fillStyle = "#132033";
    ctx.strokeStyle = "#8aa0b8";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.rect(sx(room.x), sy(room.z), room.w * cam.ppm, room.d * cam.ppm);
    ctx.fill();
    ctx.stroke();
    ctx.strokeStyle = "#d5e0eb";
    ctx.lineWidth = 1;
    ctx.beginPath();
    var x, z;
    for (x = room.x; x <= room.x + room.w + 0.1; x += 20) {
      ctx.moveTo(sx(x), sy(room.z));
      ctx.lineTo(sx(x), sy(room.z + room.d));
    }
    for (z = room.z; z <= room.z + room.d + 0.1; z += 20) {
      ctx.moveTo(sx(room.x), sy(z));
      ctx.lineTo(sx(room.x + room.w), sy(z));
    }
    ctx.stroke();
    world.boxes.forEach(function (b) {
      ctx.fillStyle = cssColor(b.color);
      ctx.strokeStyle = "#94a3b8";
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.rect(sx(b.x - b.w / 2), sy(b.z - b.d / 2), b.w * cam.ppm, b.d * cam.ppm);
      ctx.fill();
      ctx.stroke();
    });
    world.segments.forEach(function (seg) {
      ctx.strokeStyle = cssColor(seg.color);
      ctx.lineWidth = Math.max(2, seg.r * cam.ppm * 1.4);
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(sx(seg.a.x), sy(seg.a.z));
      ctx.lineTo(sx(seg.b.x), sy(seg.b.z));
      ctx.stroke();
    });
    world.stains.forEach(function (stain) {
      if (stain.hidden) return;
      var px = sx(stain.x);
      var py = sy(stain.z);
      ctx.save();
      ctx.translate(px, py);
      ctx.rotate(stain.travel);
      ctx.shadowColor = "rgba(251, 113, 133, 0.85)";
      ctx.shadowBlur = 10;
      ctx.fillStyle = "#fb7185";
      ctx.beginPath();
      var base = stain.lCm * 0.18 * cam.ppm;
      var tip = (stain.lCm * 0.5 + stain.lCm * 0.42) * cam.ppm;
      var half = stain.wCm * 0.22 * cam.ppm;
      ctx.moveTo(base, -half);
      ctx.lineTo(tip, 0);
      ctx.lineTo(base, half);
      ctx.fill();
      ctx.beginPath();
      ctx.ellipse(0, 0, Math.max(1.5, stain.lCm / 2 * cam.ppm), Math.max(1.5, stain.wCm / 2 * cam.ppm), 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
      if (stain.selected) {
        ctx.strokeStyle = "#1d4ed8";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(px, py, Math.max(10, stain.lCm * 0.55 * cam.ppm), 0, Math.PI * 2);
        ctx.stroke();
      }
    });
    world.spheres.forEach(function (s) {
      ctx.fillStyle = cssColor(s.color);
      ctx.beginPath();
      ctx.arc(sx(s.x), sy(s.z), Math.max(5, s.r * cam.ppm), 0, Math.PI * 2);
      ctx.fill();
    });
    if (world.droplet) {
      ctx.fillStyle = "#9f1239";
      ctx.beginPath();
      ctx.arc(sx(world.droplet.x), sy(world.droplet.z), Math.max(4, world.droplet.r * cam.ppm), 0, Math.PI * 2);
      ctx.fill();
    }
    world.badges.forEach(function (b) {
      var px = sx(b.x);
      var py = sy(b.z);
      ctx.fillStyle = b.bg;
      ctx.strokeStyle = "#334155";
      ctx.lineWidth = 1;
      if (b.shape === "star") {
        starPath(ctx, px, py, 11);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = b.fg;
        ctx.font = "800 11px Nunito, sans-serif";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText(b.text, px, py + 1);
      } else {
        ctx.font = "800 11px Nunito, sans-serif";
        var tw = ctx.measureText(b.text).width + 12;
        roundRect(ctx, px - tw / 2, py - 9, tw, 18, 8);
        ctx.fill();
        ctx.fillStyle = b.fg;
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText(b.text, px, py + 1);
      }
    });
    ctx.restore();
  }

  function plateGeom(w, h, lMm, wMm) {
    var tail = lMm * 0.6;
    var spanX = lMm + tail + 8;
    var spanY = Math.max(wMm + 14, 18);
    var scale = Math.min((w - 64) / spanX, (h - 56) / spanY);
    scale = Math.max(2.2, scale);
    return { scale: scale, cx: 48 + (lMm * 0.55 + 2) * scale, cy: h / 2 + 4 };
  }

  function drawPlate(canvas, opts) {
    var rect = canvas.getBoundingClientRect();
    var w = Math.max(280, rect.width || canvas.clientWidth || 320);
    var h = Math.max(180, rect.height || canvas.clientHeight || 220);
    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    var ctx = canvas.getContext("2d");
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, w, h);
    ctx.fillStyle = "#0b1220";
    ctx.fillRect(0, 0, w, h);
    if (!opts || !opts.lMm) {
      ctx.fillStyle = "#b7c3d2";
      ctx.font = "700 16px Nunito, sans-serif";
      ctx.textAlign = "center";
      ctx.fillText("Select a stain.", w / 2, h / 2);
      return null;
    }
    var g = plateGeom(w, h, opts.lMm, opts.wMm);
    function px(xMm, yMm) { return { x: g.cx + xMm * g.scale, y: g.cy - yMm * g.scale }; }
    ctx.save();
    ctx.beginPath();
    ctx.rect(8, 8, w - 16, h - 16);
    ctx.clip();
    ctx.strokeStyle = "#e2e8f0";
    ctx.lineWidth = 1;
    ctx.beginPath();
    var mm;
    for (mm = -40; mm <= 80; mm += 1) {
      var major = mm % 5 === 0;
      ctx.strokeStyle = major ? "rgba(154, 212, 255, 0.28)" : "rgba(154, 212, 255, 0.1)";
      var vx = px(mm, 0).x;
      var hy = px(0, mm).y;
      ctx.moveTo(vx, 10);
      ctx.lineTo(vx, h - 10);
      ctx.moveTo(10, hy);
      ctx.lineTo(w - 10, hy);
    }
    ctx.stroke();
    var tail = opts.lMm * 0.48;
    ctx.fillStyle = "#be123c";
    ctx.beginPath();
    var p1 = px(opts.lMm * 0.22, -opts.wMm * 0.2);
    var p2 = px(opts.lMm * 0.5 + tail, 0);
    var p3 = px(opts.lMm * 0.22, opts.wMm * 0.2);
    ctx.moveTo(p1.x, p1.y);
    ctx.lineTo(p2.x, p2.y);
    ctx.lineTo(p3.x, p3.y);
    ctx.fill();
    ctx.fillStyle = "#9f1239";
    ctx.strokeStyle = "#4c0519";
    ctx.lineWidth = 2;
    ctx.beginPath();
    var c = px(0, 0);
    ctx.ellipse(c.x, c.y, (opts.lMm / 2) * g.scale, (opts.wMm / 2) * g.scale, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    if (opts.mode === "guide") {
      drawArrow(ctx, px(-opts.lMm / 2, -opts.wMm / 2 - 4), px(opts.lMm / 2, -opts.wMm / 2 - 4), "#1d4ed8");
      drawArrow(ctx, px(-opts.lMm / 2 - 4, -opts.wMm / 2), px(-opts.lMm / 2 - 4, opts.wMm / 2), "#0f766e");
      ctx.fillStyle = "#9ad4ff";
      ctx.textAlign = "center";
      ctx.fillText("L = " + n1(opts.lMm) + " mm", c.x, px(0, -opts.wMm / 2 - 4).y + 16);
      ctx.save();
      ctx.translate(px(-opts.lMm / 2 - 4, 0).x - 8, c.y);
      ctx.rotate(-Math.PI / 2);
      ctx.fillStyle = "#8ee0c8";
      ctx.fillText("W = " + n1(opts.wMm) + " mm", 0, 0);
      ctx.restore();
    } else if (opts.jaws) {
      var jaws = opts.jaws;
      drawCaliper(ctx, g, jaws.l0, "l", opts, w, h);
      drawCaliper(ctx, g, jaws.l1, "l", opts, w, h);
      drawCaliper(ctx, g, jaws.w0, "w", opts, w, h);
      drawCaliper(ctx, g, jaws.w1, "w", opts, w, h);
      var wl = jawsToWL(jaws);
      ctx.fillStyle = "#f4f7fb";
      ctx.font = "800 14px Nunito, sans-serif";
      ctx.textAlign = "left";
      ctx.fillText("Width " + n1(wl.w) + " mm", 14, 22);
      ctx.fillText("Length " + n1(wl.l) + " mm", 14, 40);
      if (p2.x < w - 64) {
        ctx.fillStyle = "#fdba74";
        ctx.font = "800 13px Nunito, sans-serif";
        ctx.fillText("travel", p2.x + 6, p2.y + 4);
      }
    }
    ctx.restore();
    if (opts.mode === "guide") {
      ctx.fillStyle = "#fdba74";
      ctx.font = "800 13px Nunito, sans-serif";
      ctx.textAlign = "right";
      ctx.fillText("tail = direction of travel", w - 12, 20);
    }
    return g;
  }

  function drawArrow(ctx, a, b, color) {
    ctx.strokeStyle = color;
    ctx.fillStyle = color;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(a.x, a.y);
    ctx.lineTo(b.x, b.y);
    ctx.stroke();
    var ang = Math.atan2(b.y - a.y, b.x - a.x);
    ctx.beginPath();
    ctx.moveTo(b.x, b.y);
    ctx.lineTo(b.x - Math.cos(ang - 0.4) * 8, b.y - Math.sin(ang - 0.4) * 8);
    ctx.lineTo(b.x - Math.cos(ang + 0.4) * 8, b.y - Math.sin(ang + 0.4) * 8);
    ctx.fill();
  }

  function jawOnEdge(value, edges) {
    for (var i = 0; i < edges.length; i++) if (Math.abs(value - edges[i]) <= 0.2) return true;
    return false;
  }

  function drawCaliper(ctx, g, value, axis, opts, w, h) {
    var edges = axis === "l" ? [-opts.lMm / 2, opts.lMm / 2] : [-opts.wMm / 2, opts.wMm / 2];
    var good = jawOnEdge(value, edges);
    ctx.strokeStyle = good ? "#15803d" : (axis === "l" ? "#1d4ed8" : "#0f766e");
    ctx.fillStyle = ctx.strokeStyle;
    ctx.lineWidth = 3;
    ctx.beginPath();
    if (axis === "l") {
      var x = g.cx + value * g.scale;
      ctx.moveTo(x, 48);
      ctx.lineTo(x, h - 16);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(x, h - 28, 8, 0, Math.PI * 2);
      ctx.fill();
    } else {
      var y = g.cy - value * g.scale;
      ctx.moveTo(36, y);
      ctx.lineTo(w - 16, y);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(w - 28, y, 8, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  function jawsToWL(jaws) {
    return {
      w: round1(Math.abs(jaws.w1 - jaws.w0)),
      l: round1(Math.abs(jaws.l1 - jaws.l0))
    };
  }

  function mountMeasure(canvas, getOpts, onChange) {
    var drag = null;
    function redraw() { drawPlate(canvas, getOpts()); }
    function edgesFor(opts, axis) {
      return axis === "l" ? [-opts.lMm / 2, opts.lMm / 2] : [-opts.wMm / 2, opts.wMm / 2];
    }
    function local(e) {
      var r = canvas.getBoundingClientRect();
      return { x: e.clientX - r.left, y: e.clientY - r.top };
    }
    function hitJaw(pt, opts) {
      var rect = canvas.getBoundingClientRect();
      var g = plateGeom(rect.width, rect.height, opts.lMm, opts.wMm);
      var keys = ["l0", "l1", "w0", "w1"];
      var best = null;
      var bestD = 18;
      for (var i = 0; i < keys.length; i++) {
        var key = keys[i];
        var axis = key.charAt(0);
        var value = opts.jaws[key];
        var hx = axis === "l" ? g.cx + value * g.scale : rect.width - 28;
        var hy = axis === "l" ? rect.height - 28 : g.cy - value * g.scale;
        var dist = Math.hypot(pt.x - hx, pt.y - hy);
        if (dist < bestD) { bestD = dist; best = { key: key, axis: axis }; }
      }
      return { hit: best, geom: g };
    }
    canvas.addEventListener("pointerdown", function (e) {
      var opts = getOpts();
      if (!opts || !opts.jaws) return;
      var found = hitJaw(local(e), opts);
      if (!found.hit) return;
      drag = {
        key: found.hit.key,
        axis: found.hit.axis,
        pointer: e.pointerId,
        scale: found.geom.scale,
        startX: e.clientX,
        startY: e.clientY,
        start: opts.jaws[found.hit.key]
      };
      canvas.setPointerCapture(e.pointerId);
    });
    canvas.addEventListener("pointermove", function (e) {
      if (!drag || e.pointerId !== drag.pointer) return;
      var opts = getOpts();
      if (!opts) return;
      var delta = drag.axis === "l" ? (e.clientX - drag.startX) / drag.scale : -(e.clientY - drag.startY) / drag.scale;
      var value = drag.start + delta;
      var edges = edgesFor(opts, drag.axis);
      for (var i = 0; i < edges.length; i++) {
        if (Math.abs(value - edges[i]) <= 0.45) value = edges[i];
      }
      opts.jaws[drag.key] = value;
      if (opts.jaws.l0 > opts.jaws.l1 - 0.3) {
        if (drag.key === "l0") opts.jaws.l0 = opts.jaws.l1 - 0.3;
        else opts.jaws.l1 = opts.jaws.l0 + 0.3;
      }
      if (opts.jaws.w0 > opts.jaws.w1 - 0.3) {
        if (drag.key === "w0") opts.jaws.w0 = opts.jaws.w1 - 0.3;
        else opts.jaws.w1 = opts.jaws.w0 + 0.3;
      }
      onChange();
    });
    function endDrag(e) {
      if (!drag || e.pointerId !== drag.pointer) return;
      drag = null;
      onChange();
    }
    canvas.addEventListener("pointerup", endDrag);
    canvas.addEventListener("pointercancel", endDrag);
    if (window.ResizeObserver) new ResizeObserver(redraw).observe(canvas);
    redraw();
    return redraw;
  }

  function drawWedge(canvas, opts) {
    var rect = canvas.getBoundingClientRect();
    var w = Math.max(280, rect.width || 320);
    var h = Math.max(160, rect.height || 200);
    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    var ctx = canvas.getContext("2d");
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.fillStyle = "#0b1220";
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = "#f4f7fb";
    ctx.font = "800 14px Nunito, sans-serif";
    ctx.textAlign = "left";
    ctx.fillText("Protractor: angle with the floor", 12, 22);
    if (!opts || opts.thetaDeg == null || !isFinite(opts.thetaDeg)) {
      ctx.fillStyle = "#b7c3d2";
      ctx.font = "700 15px Nunito, sans-serif";
      ctx.fillText(opts && opts.angleOnly ? "Calculate the angle to see it here." : "The angle appears here.", 12, h / 2);
      return;
    }
    var theta = clamp(opts.thetaDeg, 0, 90);
    if (opts.angleOnly) {
      var originX = 56;
      var baseY = h - 46;
      var ray = Math.min(w - 100, h - 90);
      ctx.strokeStyle = "#64748b";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(originX, baseY);
      ctx.lineTo(w - 24, baseY);
      ctx.stroke();
      ctx.strokeStyle = "#1d4ed8";
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(originX, baseY);
      ctx.lineTo(originX + Math.cos(rad(theta)) * ray, baseY - Math.sin(rad(theta)) * ray);
      ctx.stroke();
      ctx.strokeStyle = "#b45309";
      ctx.lineWidth = 2;
      ctx.beginPath();
      for (var k = 0; k <= 16; k++) {
        var ak = rad(theta) * (k / 16);
        var px = originX + Math.cos(ak) * 48;
        var py = baseY - Math.sin(ak) * 48;
        if (k === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.stroke();
      ctx.fillStyle = "#fdba74";
      ctx.font = "800 16px Nunito, sans-serif";
      ctx.fillText(n1(theta) + "°", originX + 56, baseY - 18);
      ctx.fillStyle = "#b7c3d2";
      ctx.font = "700 13px Nunito, sans-serif";
      ctx.fillText("angle with the floor", originX, baseY + 22);
      return;
    }
    var D = opts.distanceCm || 120;
    var H = opts.heightCm != null ? opts.heightCm : D * Math.tan(rad(theta));
    var pad = 36;
    var scale = Math.min((w - pad * 2) / Math.max(D, 20), (h - 70) / Math.max(H, 20));
    var stainX = w - pad;
    var floorY = h - 28;
    var srcX = stainX - D * scale;
    var srcY = floorY - H * scale;
    ctx.strokeStyle = "#64748b";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(srcX, floorY);
    ctx.lineTo(stainX + 8, floorY);
    ctx.moveTo(srcX, floorY);
    ctx.lineTo(srcX, srcY);
    ctx.stroke();
    ctx.strokeStyle = "#1d4ed8";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(stainX, floorY);
    ctx.lineTo(srcX, srcY);
    ctx.stroke();
    ctx.fillStyle = "#9f1239";
    ctx.beginPath();
    ctx.ellipse(stainX, floorY, 14, 6, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#d97706";
    ctx.beginPath();
    ctx.arc(srcX, srcY, 6, 0, Math.PI * 2);
    ctx.fill();
    var radius = Math.min(54, D * scale * 0.45);
    ctx.strokeStyle = "#b45309";
    ctx.lineWidth = 2;
    ctx.beginPath();
    for (var i = 0; i <= 16; i++) {
      var a = rad(theta) * (i / 16);
      var x = stainX - Math.cos(a) * radius;
      var y = floorY - Math.sin(a) * radius;
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();
    ctx.fillStyle = "#fdba74";
    ctx.font = "800 14px Nunito, sans-serif";
    var mid = rad(theta) * 0.55;
    ctx.fillText(n1(theta) + "°", stainX - Math.cos(mid) * (radius + 16) - 10, floorY - Math.sin(mid) * (radius + 16));
    ctx.fillStyle = "#b7c3d2";
    ctx.font = "700 13px Nunito, sans-serif";
    if (opts.distanceCm != null) {
      ctx.textAlign = "center";
      ctx.fillText("D = " + n1(D) + " cm", (srcX + stainX) / 2, floorY - 8);
      ctx.save();
      ctx.translate(srcX - 8, (srcY + floorY) / 2);
      ctx.rotate(-Math.PI / 2);
      ctx.fillText("H = " + n1(H) + " cm", 0, 0);
      ctx.restore();
    }
    ctx.textAlign = "left";
    ctx.fillText("stain", stainX - 36, floorY + 16);
  }

  function hasWebGL() {
    try {
      var c = document.createElement("canvas");
      return !!(window.WebGLRenderingContext && (c.getContext("webgl") || c.getContext("experimental-webgl")));
    } catch (e) {
      return false;
    }
  }

  function createView(container, handlers) {
    if (window.THREE && hasWebGL()) {
      try {
        var made = create3D(container, handlers);
        if (made) return made;
      } catch (err) {
        console.error(err);
      }
    }
    if (handlers.onFallback) handlers.onFallback();
    return create2D(container, handlers);
  }

  function create3D(container, handlers) {
    var renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false, preserveDrawingBuffer: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setClearColor(0x0b1220, 1);
    container.textContent = "";
    container.appendChild(renderer.domElement);
    var scene = new THREE.Scene();
    scene.add(new THREE.AmbientLight(0xffffff, 0.72));
    scene.add(new THREE.HemisphereLight(0xd7e7f7, 0x0b1220, 0.42));
    var sun = new THREE.DirectionalLight(0xffffff, 0.55);
    sun.position.set(4, 8, 3);
    scene.add(sun);
    var persp = new THREE.PerspectiveCamera(42, 1, 0.05, 80);
    var ortho = new THREE.OrthographicCamera(-1, 1, 1, -1, 0.01, 40);
    var root = new THREE.Group();
    scene.add(root);
    var raycaster = new THREE.Raycaster();
    var mouse = new THREE.Vector2();
    var floorPlane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);
    var matCache = {};
    var gridMat = new THREE.LineBasicMaterial({ color: 0x4d6d88 });
    var ghostMat = new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false });
    var texCache = {};
    var world = null;
    var width = 1;
    var height = 1;
    var camMode = "persp";
    var moveMode = false;
    var viewpoint = "3d";
    var userMovedTop = false;
    var orbit = { target: new THREE.Vector3(2, 0.3, 1.6), yaw: 0.7, polar: 0.95, dist: 4.2 };
    var top = { cx: 200, cz: 160, span: 200 };

    function lambert(color) {
      var key = String(color);
      if (!matCache[key]) matCache[key] = new THREE.MeshLambertMaterial({ color: color });
      return matCache[key];
    }

    function badgeTexture(b) {
      var key = b.shape + "|" + b.text + "|" + b.bg + "|" + b.fg;
      if (texCache[key]) return texCache[key];
      var c = document.createElement("canvas");
      c.width = b.shape === "star" ? 256 : 512;
      c.height = 256;
      var g = c.getContext("2d");
      g.clearRect(0, 0, c.width, c.height);
      g.fillStyle = b.bg;
      if (b.shape === "star") {
        starPath(g, 128, 128, 112);
        g.fill();
        g.lineWidth = 8;
        g.strokeStyle = "#854d0e";
        g.stroke();
        g.fillStyle = b.fg;
        g.font = "800 96px Nunito, sans-serif";
        g.textAlign = "center";
        g.textBaseline = "middle";
        g.fillText(b.text, 128, 136);
      } else {
        roundRect(g, 12, 70, c.width - 24, 116, 40);
        g.fill();
        g.fillStyle = b.fg;
        g.font = "800 64px Nunito, sans-serif";
        g.textAlign = "center";
        g.textBaseline = "middle";
        g.fillText(b.text, c.width / 2, 132);
      }
      var tex = new THREE.CanvasTexture(c);
      tex.needsUpdate = true;
      texCache[key] = tex;
      return tex;
    }

    function clearGroup(group) {
      var kids = group.children.slice();
      for (var i = 0; i < kids.length; i++) {
        group.remove(kids[i]);
        kids[i].traverse(function (o) {
          if (o.geometry) o.geometry.dispose();
          if (o.material && o.material.userData && o.material.userData.owned) o.material.dispose();
        });
      }
    }

    function addTube(a, b, rCm, material) {
      var A = new THREE.Vector3(a.x * M, a.y * M, a.z * M);
      var B = new THREE.Vector3(b.x * M, b.y * M, b.z * M);
      var dir = new THREE.Vector3().subVectors(B, A);
      var len = dir.length();
      if (len < 0.001) return;
      var mesh = new THREE.Mesh(new THREE.CylinderGeometry(rCm * M, rCm * M, len, 7), material);
      mesh.position.copy(A).add(B).multiplyScalar(0.5);
      mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.normalize());
      root.add(mesh);
    }

    function build(next) {
      clearGroup(root);
      var room = next.room;
      var floor = new THREE.Mesh(
        new THREE.PlaneGeometry(room.w * M, room.d * M),
        lambert(0x132033)
      );
      floor.rotation.x = -Math.PI / 2;
      floor.position.set((room.x + room.w / 2) * M, 0, (room.z + room.d / 2) * M);
      root.add(floor);
      var verts = [];
      function push(x1, z1, x2, z2) {
        verts.push(x1 * M, 0.002, z1 * M, x2 * M, 0.002, z2 * M);
      }
      var gx, gz;
      for (gx = room.x; gx <= room.x + room.w + 0.1; gx += 20) push(gx, room.z, gx, room.z + room.d);
      for (gz = room.z; gz <= room.z + room.d + 0.1; gz += 20) push(room.x, gz, room.x + room.w, gz);
      var gridGeo = new THREE.BufferGeometry();
      gridGeo.setAttribute("position", new THREE.Float32BufferAttribute(verts, 3));
      root.add(new THREE.LineSegments(gridGeo, gridMat));
      next.boxes.forEach(function (b) {
        var mesh = new THREE.Mesh(new THREE.BoxGeometry(b.w * M, b.h * M, b.d * M), lambert(b.color));
        mesh.position.set(b.x * M, b.y * M, b.z * M);
        root.add(mesh);
      });
      next.segments.forEach(function (seg) { addTube(seg.a, seg.b, seg.r, lambert(seg.color)); });
      next.arcs.forEach(function (arc) {
        for (var i = 0; i < arc.points.length - 1; i++) addTube(arc.points[i], arc.points[i + 1], arc.r, lambert(arc.color));
      });
      next.stains.forEach(function (stain) {
        if (stain.hidden) return;
        var group = new THREE.Group();
        group.position.set(stain.x * M, 0, stain.z * M);
        group.rotation.y = -stain.travel;
        var ell = new THREE.Mesh(new THREE.CircleGeometry(1, 40), lambert(0x9f1239));
        ell.scale.set(Math.max(0.01, stain.lCm * M / 2), Math.max(0.008, stain.wCm * M / 2), 1);
        ell.rotation.x = -Math.PI / 2;
        ell.position.y = 0.02;
        group.add(ell);
        var shape = new THREE.Shape();
        var base = stain.lCm * M * 0.15;
        var tip = stain.lCm * M * 0.85;
        var half = Math.max(0.01, stain.wCm * M * 0.28);
        shape.moveTo(base, -half);
        shape.lineTo(tip, 0);
        shape.lineTo(base, half);
        shape.closePath();
        var tail = new THREE.Mesh(new THREE.ShapeGeometry(shape), lambert(0xfb7185));
        tail.rotation.x = -Math.PI / 2;
        tail.position.y = 0.022;
        group.add(tail);
        if (stain.selected) {
          var ring = new THREE.Mesh(
            new THREE.RingGeometry(Math.max(stain.lCm, stain.wCm) * M * 0.62, Math.max(stain.lCm, stain.wCm) * M * 0.62 + 0.012, 40),
            new THREE.MeshBasicMaterial({ color: 0x1d4ed8, side: THREE.DoubleSide })
          );
          ring.material.userData.owned = true;
          ring.rotation.x = -Math.PI / 2;
          ring.position.y = 0.012;
          group.add(ring);
        }
        root.add(group);
      });
      next.spheres.forEach(function (s) {
        var mesh = new THREE.Mesh(new THREE.SphereGeometry(s.r * M, 20, 14), lambert(s.color));
        mesh.position.set(s.x * M, s.y * M, s.z * M);
        root.add(mesh);
      });
      if (next.droplet) {
        var drop = new THREE.Mesh(new THREE.SphereGeometry(next.droplet.r * M, 16, 12), lambert(0x9f1239));
        drop.position.set(next.droplet.x * M, next.droplet.y * M, next.droplet.z * M);
        root.add(drop);
      }
      next.badges.forEach(function (b) {
        var mat = new THREE.SpriteMaterial({ map: badgeTexture(b), transparent: true, depthWrite: false });
        mat.userData.owned = true;
        var sprite = new THREE.Sprite(mat);
        sprite.position.set(b.x * M, b.y * M, b.z * M);
        sprite.scale.set(b.wCm * M, b.hCm * M, 1);
        root.add(sprite);
      });
      next.picks.forEach(function (p) {
        var mesh = new THREE.Mesh(new THREE.CylinderGeometry(p.r * M, p.r * M, 0.45, 12), ghostMat);
        mesh.position.set(p.x * M, 0.22, p.z * M);
        mesh.userData.pickId = p.id;
        root.add(mesh);
      });
    }

    function frame(next) {
      var focus = next.focus || { x: next.room.x + next.room.w / 2, y: 40, z: next.room.z + next.room.d / 2 };
      var span = Math.max(next.room.w, next.room.d) * M;
      orbit.target.set(focus.x * M, (focus.y || 40) * M, focus.z * M);
      orbit.yaw = 0.72;
      orbit.polar = 1.02;
      orbit.dist = next.viewDist || clamp(span * 0.92, 1.4, 9);
      top.cx = next.room.x + next.room.w / 2;
      top.cz = next.room.z + next.room.d / 2;
      top.span = Math.max(next.room.w, next.room.d) * 0.58;
      userMovedTop = false;
      viewpoint = "3d";
      camMode = "persp";
    }

    function sideOrbit() {
      if (!world) return;
      var stain = null;
      for (var i = 0; i < world.stains.length; i++) if (world.stains[i].selected && !world.stains[i].hidden) stain = world.stains[i];
      if (!stain) {
        for (var j = 0; j < world.stains.length; j++) if (!world.stains[j].hidden) { stain = world.stains[j]; break; }
      }
      if (!stain) return;
      var room = world.room;
      var back = stain.travel + Math.PI;
      var look = {
        x: stain.x + Math.cos(back) * 45,
        y: 24,
        z: stain.z + Math.sin(back) * 45
      };
      var cam = null;
      var sides = [back + Math.PI / 2, back - Math.PI / 2];
      for (var s = 0; s < sides.length; s++) {
        var trial = {
          x: look.x + Math.cos(sides[s]) * 110,
          y: 62,
          z: look.z + Math.sin(sides[s]) * 110
        };
        if (trial.x > room.x + 30 && trial.x < room.x + room.w - 30 &&
            trial.z > room.z + 30 && trial.z < room.z + room.d - 30) {
          cam = trial;
          break;
        }
      }
      if (!cam) {
        cam = {
          x: clamp(look.x, room.x + 40, room.x + room.w - 40),
          y: 80,
          z: clamp(look.z + 90, room.z + 40, room.z + room.d - 40)
        };
      }
      var dx = (cam.x - look.x) * M;
      var dy = (cam.y - look.y) * M;
      var dz = (cam.z - look.z) * M;
      orbit.target.set(look.x * M, look.y * M, look.z * M);
      orbit.dist = Math.max(0.8, Math.hypot(dx, dy, dz));
      orbit.yaw = Math.atan2(dx, dz);
      orbit.polar = clamp(Math.atan2(Math.hypot(dx, dz), dy), 0.2, 1.25);
      camMode = "persp";
    }

    function apply() {
      if (width < 2 || height < 2) return;
      if (camMode === "ortho") {
        var aspect = width / height;
        var halfH = top.span;
        var halfW = halfH * aspect;
        var needW = world ? world.room.w * 0.5 : halfW;
        if (!userMovedTop && halfW < needW) {
          halfH = needW / aspect;
          halfW = needW;
        }
        ortho.left = -halfW * M;
        ortho.right = halfW * M;
        ortho.top = halfH * M;
        ortho.bottom = -halfH * M;
        ortho.near = 0.01;
        ortho.far = 40;
        ortho.up.set(0, 0, -1);
        ortho.position.set(top.cx * M, 12, top.cz * M);
        ortho.lookAt(top.cx * M, 0, top.cz * M);
        ortho.updateProjectionMatrix();
        renderer.render(scene, ortho);
      } else {
        persp.up.set(0, 1, 0);
        persp.aspect = width / height;
        persp.updateProjectionMatrix();
        var sinP = Math.sin(orbit.polar);
        var cosP = Math.cos(orbit.polar);
        persp.position.set(
          orbit.target.x + orbit.dist * sinP * Math.sin(orbit.yaw),
          orbit.target.y + orbit.dist * cosP,
          orbit.target.z + orbit.dist * sinP * Math.cos(orbit.yaw)
        );
        persp.lookAt(orbit.target.x, orbit.target.y, orbit.target.z);
        renderer.render(scene, persp);
      }
    }

    function resize() {
      width = container.clientWidth || 640;
      height = container.clientHeight || 480;
      if (width < 2 || height < 2) return;
      renderer.setSize(width, height, false);
      renderer.domElement.style.width = "100%";
      renderer.domElement.style.height = "100%";
      apply();
    }

    function activeCamera() {
      var cam = camMode === "ortho" ? ortho : persp;
      cam.updateMatrixWorld();
      return cam;
    }

    function pickAt(clientX, clientY) {
      var rect = renderer.domElement.getBoundingClientRect();
      mouse.x = ((clientX - rect.left) / rect.width) * 2 - 1;
      mouse.y = -((clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(mouse, activeCamera());
      var hits = raycaster.intersectObjects(root.children, true);
      for (var i = 0; i < hits.length; i++) {
        var obj = hits[i].object;
        while (obj && !obj.userData.pickId) obj = obj.parent;
        if (obj && obj.userData.pickId) {
          handlers.onPick(obj.userData.pickId);
          return;
        }
      }
    }

    function floorAt(clientX, clientY) {
      var rect = renderer.domElement.getBoundingClientRect();
      mouse.x = ((clientX - rect.left) / rect.width) * 2 - 1;
      mouse.y = -((clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(mouse, activeCamera());
      var hit = new THREE.Vector3();
      if (!raycaster.ray.intersectPlane(floorPlane, hit)) return null;
      return { x: hit.x / M, z: hit.z / M };
    }

    var pointers = {};
    var gesture = null;
    var canvas = renderer.domElement;
    canvas.addEventListener("contextmenu", function (e) { e.preventDefault(); });
    canvas.addEventListener("pointerdown", function (e) {
      pointers[e.pointerId] = { x: e.clientX, y: e.clientY };
      canvas.setPointerCapture(e.pointerId);
      var ids = Object.keys(pointers);
      if (ids.length >= 2) {
        gesture = { type: "pinch", dist: pinchDist() };
      } else {
        gesture = { type: "drag", id: e.pointerId, x: e.clientX, y: e.clientY, moved: 0 };
      }
      try { container.focus({ preventScroll: true }); } catch (err) { container.focus(); }
    });
    canvas.addEventListener("pointermove", function (e) {
      if (!pointers[e.pointerId]) return;
      pointers[e.pointerId] = { x: e.clientX, y: e.clientY };
      if (!gesture) return;
      if (gesture.type === "pinch") {
        var d = pinchDist();
        if (gesture.dist > 0 && d > 0) zoomBy(gesture.dist / d);
        gesture.dist = d;
        return;
      }
      if (gesture.type !== "drag" || e.pointerId !== gesture.id) return;
      var dx = e.clientX - gesture.x;
      var dy = e.clientY - gesture.y;
      gesture.x = e.clientX;
      gesture.y = e.clientY;
      gesture.moved += Math.abs(dx) + Math.abs(dy);
      if (moveMode) {
        var point = floorAt(e.clientX, e.clientY);
        if (point && handlers.onFloor) handlers.onFloor(point.x, point.z);
        return;
      }
      if (camMode === "ortho") {
        userMovedTop = true;
        var aspect = width / Math.max(1, height);
        top.cx -= dx * (top.span * 2 * aspect) / width;
        top.cz -= dy * (top.span * 2) / height;
        apply();
      } else {
        orbit.yaw -= dx * 0.007;
        orbit.polar = clamp(orbit.polar + dy * 0.007, 0.12, 1.28);
        apply();
      }
    });
    function endPointer(e) {
      var g = gesture;
      delete pointers[e.pointerId];
      if (Object.keys(pointers).length < 2 && g && g.type === "pinch") gesture = null;
      if (g && g.type === "drag" && e.pointerId === g.id) {
        if (g.moved < 7 && !moveMode) pickAt(e.clientX, e.clientY);
        gesture = null;
      }
      if (Object.keys(pointers).length === 0) gesture = null;
    }
    canvas.addEventListener("pointerup", endPointer);
    canvas.addEventListener("pointercancel", endPointer);
    canvas.addEventListener("wheel", function (e) {
      e.preventDefault();
      zoomBy(e.deltaY > 0 ? 1.08 : 0.92);
    }, { passive: false });
    container.addEventListener("keydown", function (e) {
      var used = true;
      if (e.key === "ArrowLeft") nudge(-18, 0);
      else if (e.key === "ArrowRight") nudge(18, 0);
      else if (e.key === "ArrowUp") nudge(0, -18);
      else if (e.key === "ArrowDown") nudge(0, 18);
      else if (e.key === "+" || e.key === "=") zoomBy(0.88);
      else if (e.key === "-" || e.key === "_") zoomBy(1.12);
      else used = false;
      if (used) e.preventDefault();
    });
    function nudge(dx, dy) {
      if (camMode === "ortho") {
        userMovedTop = true;
        var aspect = width / Math.max(1, height);
        top.cx += dx * (top.span * 2 * aspect) / width;
        top.cz += dy * (top.span * 2) / height;
      } else {
        orbit.yaw -= dx * 0.007;
        orbit.polar = clamp(orbit.polar + dy * 0.007, 0.12, 1.28);
      }
      apply();
    }
    function pinchDist() {
      var pts = [];
      for (var id in pointers) if (Object.prototype.hasOwnProperty.call(pointers, id)) pts.push(pointers[id]);
      if (pts.length < 2) return 0;
      return Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y);
    }
    function zoomBy(factor) {
      if (camMode === "ortho") {
        userMovedTop = true;
        top.span = clamp(top.span * factor, 40, 700);
      } else {
        orbit.dist = clamp(orbit.dist * factor, 0.7, 12);
      }
      apply();
    }
    if (window.ResizeObserver) new ResizeObserver(resize).observe(container);
    if (window.IntersectionObserver) {
      var seen = new IntersectionObserver(function (entries) {
        if (entries[0].isIntersecting) apply();
      });
      seen.observe(container);
    }
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(function () {
        Object.keys(texCache).forEach(function (key) { texCache[key].dispose(); });
        texCache = {};
        if (world) {
          build(world);
          apply();
        }
      });
    }
    resize();
    return {
      is3D: true,
      setMoveMode: function (on) { moveMode = !!on; container.classList.toggle("is-move", !!on); },
      setWorld: function (next, frameNow) {
        world = next;
        build(next);
        if (frameNow) frame(next);
        if (viewpoint === "side") sideOrbit();
        apply();
      },
      setViewpoint: function (name) {
        viewpoint = name;
        if (!world) return;
        if (name === "top") {
          camMode = "ortho";
          if (!userMovedTop) {
            top.cx = world.room.x + world.room.w / 2;
            top.cz = world.room.z + world.room.d / 2;
            var aspect = width / Math.max(1, height);
            top.span = Math.max(world.room.d * 0.56, world.room.w * 0.56 / aspect);
          }
        } else if (name === "side") {
          sideOrbit();
        } else {
          camMode = "persp";
          frame(world);
          viewpoint = "3d";
        }
        apply();
      },
      zoomBy: zoomBy,
      resize: resize
    };
  }

  function create2D(container, handlers) {
    container.textContent = "";
    var canvas = document.createElement("canvas");
    container.appendChild(canvas);
    var ctx = canvas.getContext("2d");
    var world = null;
    var cam = { cx: 200, cz: 160, ppm: 1.4 };
    var moveMode = false;
    var width = 1;
    var height = 1;
    var drag = null;
    function resize() {
      width = container.clientWidth || 640;
      height = container.clientHeight || 480;
      var dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      canvas.style.width = "100%";
      canvas.style.height = "100%";
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      draw();
    }
    function draw() {
      if (!world) return;
      paintTop(ctx, world, { x: 0, y: 0, w: width, h: height }, cam);
    }
    function frame(next) {
      cam = fitCam(next, width, height);
    }
    function worldAt(e) {
      var r = canvas.getBoundingClientRect();
      var px = e.clientX - r.left;
      var py = e.clientY - r.top;
      return { x: cam.cx + (px - width / 2) / cam.ppm, z: cam.cz + (py - height / 2) / cam.ppm };
    }
    canvas.addEventListener("pointerdown", function (e) {
      drag = { id: e.pointerId, x: e.clientX, y: e.clientY, moved: 0 };
      canvas.setPointerCapture(e.pointerId);
    });
    canvas.addEventListener("pointermove", function (e) {
      if (!drag || e.pointerId !== drag.id) return;
      var dx = e.clientX - drag.x;
      var dy = e.clientY - drag.y;
      drag.x = e.clientX;
      drag.y = e.clientY;
      drag.moved += Math.abs(dx) + Math.abs(dy);
      if (moveMode && handlers.onFloor) {
        var p = worldAt(e);
        handlers.onFloor(p.x, p.z);
      } else if (!moveMode) {
        cam.cx -= dx / cam.ppm;
        cam.cz -= dy / cam.ppm;
        draw();
      }
    });
    canvas.addEventListener("pointerup", function (e) {
      if (!drag || e.pointerId !== drag.id) return;
      if (drag.moved < 7 && world && handlers.onPick) {
        var p = worldAt(e);
        var best = null;
        var bestD = 1e9;
        world.picks.forEach(function (pick) {
          var dist = Math.hypot(pick.x - p.x, pick.z - p.z);
          if (dist < pick.r + 6 && dist < bestD) { bestD = dist; best = pick; }
        });
        if (best) handlers.onPick(best.id);
      }
      drag = null;
    });
    canvas.addEventListener("wheel", function (e) {
      e.preventDefault();
      cam.ppm = clamp(cam.ppm * (e.deltaY > 0 ? 0.92 : 1.08), 0.3, 8);
      draw();
    }, { passive: false });
    if (window.ResizeObserver) new ResizeObserver(resize).observe(container);
    resize();
    return {
      is3D: false,
      setMoveMode: function (on) { moveMode = !!on; container.classList.toggle("is-move", !!on); },
      setWorld: function (next, frameNow) {
        world = next;
        if (frameNow) frame(next);
        draw();
      },
      setViewpoint: function (name) {
        if (name === "top" && world) frame(world);
        draw();
      },
      zoomBy: function (factor) {
        cam.ppm = clamp(cam.ppm / factor, 0.3, 8);
        draw();
      },
      resize: resize
    };
  }

  function $(id) { return document.getElementById(id); }

  function showSupport(text) {
    var note = $("support-note");
    note.hidden = false;
    note.textContent = text;
  }

  function setPressed(prefix, name) {
    ["3d", "top", "side"].forEach(function (n) {
      var btn = $(prefix + n);
      if (btn) btn.setAttribute("aria-pressed", n === name ? "true" : "false");
    });
  }

  var sandbox = {
    height: 80,
    distance: 80,
    azimuth: Math.PI,
    widthMm: 10,
    second: false,
    showPath: true,
    selected: "1",
    flying: null
  };

  function sandboxSource() {
    return {
      x: STAIN1.x + Math.cos(sandbox.azimuth) * sandbox.distance,
      y: sandbox.height,
      z: STAIN1.z + Math.sin(sandbox.azimuth) * sandbox.distance
    };
  }

  function setSandboxSource(x, z) {
    var room = SANDBOX_ROOM;
    x = clamp(x, room.x + 18, room.x + room.w - 18);
    z = clamp(z, room.z + 18, room.z + room.d - 18);
    var dx = x - STAIN1.x;
    var dz = z - STAIN1.z;
    var dist = Math.hypot(dx, dz);
    var az = dist < 0.001 ? sandbox.azimuth : Math.atan2(dz, dx);
    if (dist < 12) {
      dist = 12;
      x = STAIN1.x + Math.cos(az) * dist;
      z = STAIN1.z + Math.sin(az) * dist;
    }
    sandbox.azimuth = Math.atan2(z - STAIN1.z, x - STAIN1.x);
    sandbox.distance = Math.hypot(x - STAIN1.x, z - STAIN1.z);
  }

  function sandboxGeoms() {
    var source = sandboxSource();
    var list = [geometryBetween(source, STAIN1, sandbox.widthMm)];
    list[0].id = "1";
    list[0].name = "Drop 1";
    if (sandbox.second) {
      var g2 = geometryBetween(source, STAIN2, sandbox.widthMm);
      g2.id = "2";
      g2.name = "Drop 2";
      list.push(g2);
    }
    return { source: source, list: list };
  }

  function worldForSandbox() {
    var data = sandboxGeoms();
    var world = emptyWorld(SANDBOX_ROOM);
    addWalls(world, null);
    addScale(world);
    var scale = visualScale(data.list.map(function (g) { return g.lMm; }));
    var hidden = sandbox.flying != null && sandbox.flying < 0.98;
    data.list.forEach(function (g) {
      pushStain(world, g, scale, g.id === sandbox.selected, hidden && g.id === "1");
      if (sandbox.showPath || sandbox.flying != null) {
        world.segments.push({
          a: { x: data.source.x, y: data.source.y, z: data.source.z },
          b: { x: g.x, y: 2, z: g.z },
          color: 0x1d4ed8, r: 0.7
        });
        world.segments.push({
          a: { x: data.source.x, y: 0.7, z: data.source.z },
          b: { x: g.x, y: 0.7, z: g.z },
          color: 0x94a3b8, r: 0.35
        });
      }
    });
    if (sandbox.showPath) {
      world.segments.push({
        a: { x: data.source.x, y: data.source.y, z: data.source.z },
        b: { x: data.source.x, y: 0, z: data.source.z },
        color: 0x64748b, r: 0.45
      });
      var selected = data.list[0];
      for (var i = 0; i < data.list.length; i++) if (data.list[i].id === sandbox.selected) selected = data.list[i];
      pushArc(world, selected.x, selected.z, selected.travel + Math.PI, deg(selected.theta));
    }
    world.spheres.push({ x: data.source.x, y: data.source.y, z: data.source.z, r: 5.5, color: 0xd97706 });
    world.badges.push({
      x: data.source.x, y: data.source.y + 16, z: data.source.z,
      text: "Source", bg: "#ffedd5", fg: "#7c2d12", wCm: 34, hCm: 14, shape: "tag"
    });
    if (sandbox.flying != null) {
      var t = sandbox.flying;
      var g1 = data.list[0];
      world.droplet = {
        x: data.source.x + (g1.x - data.source.x) * t,
        y: data.source.y * (1 - t) + 2 * t,
        z: data.source.z + (g1.z - data.source.z) * t,
        r: 3.2
      };
    }
    world.focus = {
      x: (data.source.x + STAIN1.x) / 2,
      y: Math.max(30, data.source.y * 0.4),
      z: (data.source.z + STAIN1.z) / 2
    };
    var reach = sandbox.distance;
    if (sandbox.second) {
      var extra = Math.hypot(STAIN2.x - data.source.x, STAIN2.z - data.source.z);
      reach = Math.max(reach, extra);
    }
    world.viewDist = clamp(1.7 + reach * 0.011, 2.2, 4.8);
    return { world: world, data: data };
  }

  function selectedGeom(data) {
    for (var i = 0; i < data.list.length; i++) if (data.list[i].id === sandbox.selected) return data.list[i];
    return data.list[0];
  }

  function publishLearn(frame) {
    var built = worldForSandbox();
    learnView.setWorld(built.world, frame);
    var g = selectedGeom(built.data);
    var ang = round1(deg(g.theta));
    $("stat-w").textContent = n1(g.wMm) + " mm";
    $("stat-l").textContent = n1(g.lMm) + " mm";
    $("stat-ratio").textContent = ratioFor(g.theta, ang);
    $("stat-angle").textContent = n1(ang) + "°";
    $("stat-dir").textContent = deg(g.theta) > 80
      ? "Almost straight down. The stain is nearly round, so the tail is tiny."
      : "The tail points " + compassPhrase(g.travel) + ". The source is the opposite way.";
    $("height-val").textContent = Math.round(sandbox.height) + " cm";
    $("distance-val").textContent = Math.round(sandbox.distance) + " cm";
    $("width-val").textContent = n1(sandbox.widthMm) + " mm";
    $("height").value = String(Math.round(sandbox.height));
    $("distance").value = String(Math.round(sandbox.distance));
    $("drop-width").value = String(sandbox.widthMm);
    drawPlate($("learn-closeup"), { mode: "guide", wMm: g.wMm, lMm: g.lMm });
    drawWedge($("learn-angle"), { thetaDeg: ang, distanceCm: g.D, heightCm: g.H });
    var Hcheck = g.D * Math.tan(rad(ang));
    $("learn-math").textContent = [
      "W = " + n1(g.wMm) + " mm",
      "L = " + n1(g.lMm) + " mm",
      "W / L = " + ratioFor(g.theta, ang),
      "Angle = arcsin(W / L) = " + n1(ang) + "°",
      "",
      "Height ≈ distance × tan(angle)",
      "H ≈ " + n1(g.D) + " × tan(" + n1(ang) + "°) = " + n1(Hcheck) + " cm"
    ].join("\n");
  }

  function learnSummary() {
    $("learn-live").textContent = "Width " + $("stat-w").textContent + ", length " + $("stat-l").textContent + ", angle " + $("stat-angle").textContent + ". " + $("stat-dir").textContent;
  }

  var caseState = {
    id: "floor",
    work: {},
    selected: "1",
    choice: null,
    floorChecked: false,
    heightChoice: null,
    heightChecked: false,
    view: null
  };
  var HEIGHT_CHOICES = [
    { id: "70", label: "About 70 cm above the floor" },
    { id: "165", label: "Standing height, about 165 cm" },
    { id: "0", label: "Right on the floor" }
  ];
  var lastFeedback = "";

  function spec() { return CASES[caseState.id]; }

  function caseBuilt() {
    return spec().drops.map(function (d) { return realizeDrop(spec(), d); });
  }

  function worldForCase() {
    var s = spec();
    var built = caseBuilt();
    var world = emptyWorld(s.room);
    addWalls(world, s.door);
    addScale(world);
    if (s.chair) addChair(world, s.chair.x, s.chair.z);
    var scale = visualScale(built.map(function (g) { return g.lMm; }));
    var step = phase();
    built.forEach(function (g) {
      var wk = caseState.work[g.id];
      pushStain(world, g, scale, g.id === caseState.selected, false);
      if (!wk || wk.toward == null) return;
      if (!wk.strung) {
        pushTick(world, g, wk.toward === true);
        return;
      }
      pushString(world, g, wk.angle || 30, wk.toward === true, {
        raised: step === "height" && wk.toward === true,
        arc: step === "height" && wk.toward === true && g.id === caseState.selected
      });
    });
    s.choices.forEach(function (c) {
      world.badges.push({ x: c.x, y: 10, z: c.z, text: c.id, bg: "#facc15", fg: "#142033", wCm: 26, hCm: 26, shape: "star" });
    });
    if (caseState.heightChecked) {
      world.spheres.push({ x: s.origin.x, y: s.origin.y, z: s.origin.z, r: 4.2, color: 0xf59e0b });
      world.segments.push({
        a: { x: s.origin.x, y: 0, z: s.origin.z },
        b: { x: s.origin.x, y: s.origin.y, z: s.origin.z },
        color: 0xf59e0b, r: 0.55
      });
      world.badges.push({
        x: s.origin.x + 28, y: s.origin.y + 18, z: s.origin.z,
        text: "Origin · " + n1(s.origin.y) + " cm",
        bg: "#fef3c7", fg: "#78350f", wCm: 64, hCm: 14, shape: "tag"
      });
    }
    world.focus = { x: s.origin.x, y: s.kind === "height" ? 80 : 36, z: s.origin.z };
    return world;
  }

  function freshWork(s) {
    var work = {};
    s.drops.forEach(function (d) {
      work[d.id] = {
        jaws: { l0: -2, l1: 2, w0: -2, w1: 2 },
        ratio: null,
        ratioChecked: false,
        angle: null,
        angleChecked: false,
        toward: null,
        strung: false
      };
    });
    return work;
  }

  function renderStainButtons() {
    var box = $("case-stains");
    var s = spec();
    if (box.childElementCount !== s.drops.length) {
      box.textContent = "";
      s.drops.forEach(function (d) {
        var btn = document.createElement("button");
        btn.type = "button";
        btn.className = "stain-btn";
        btn.dataset.id = d.id;
        btn.addEventListener("click", function () { selectStain(d.id); });
        box.appendChild(btn);
      });
    }
    Array.prototype.forEach.call(box.children, function (btn) {
      var wk = caseState.work[btn.dataset.id];
      var drop = null;
      s.drops.forEach(function (d) { if (d.id === btn.dataset.id) drop = d; });
      btn.textContent = drop.name + (drop ? " · " + dropStatus(drop, wk) : "");
      btn.setAttribute("aria-pressed", btn.dataset.id === caseState.selected ? "true" : "false");
    });
  }

  function renderChoices() {
    var box = $("case-choices");
    var s = spec();
    box.className = "choice-grid" + (s.kind === "floor" ? " stars" : "");
    box.textContent = "";
    s.choices.forEach(function (c) {
      var btn = document.createElement("button");
      btn.type = "button";
      btn.className = "choice";
      btn.dataset.id = c.id;
      btn.appendChild(document.createTextNode(c.label));
      if (c.detail) {
        var small = document.createElement("small");
        small.textContent = c.detail;
        btn.appendChild(small);
      }
      btn.setAttribute("aria-pressed", caseState.choice === c.id ? "true" : "false");
      if (caseState.floorChecked && c.id === s.correct) btn.classList.add("is-right");
      btn.addEventListener("click", function () {
        if (caseState.floorChecked) return;
        caseState.choice = c.id;
        renderChoices();
      });
      box.appendChild(btn);
    });
  }

  function selectStain(id) {
    caseState.selected = id;
    renderStainButtons();
    syncFields();
    refreshCase(false);
  }

  function syncFields() {
    var wk = caseState.work[caseState.selected];
    if (!wk) return;
    var wl = jawsToWL(wk.jaws);
    $("in-w").value = n1(wl.w);
    $("in-l").value = n1(wl.l);
    $("in-ratio").value = wk.ratio == null ? "" : round2(wk.ratio).toFixed(2);
    $("in-angle").value = wk.angle == null ? "" : n1(wk.angle);
    var ratioOpen = !!(wk.ratioChecked && ratioMatches(currentBuilt(), wk));
    $("in-angle").disabled = !ratioOpen;
    $("check-angle").disabled = !ratioOpen;
    $("dir-back").checked = wk.toward === true;
    $("dir-forward").checked = wk.toward === false;
    redrawCasePlate();
    redrawCaseWedge();
  }

  function currentBuilt() {
    var built = caseBuilt();
    for (var i = 0; i < built.length; i++) if (built[i].id === caseState.selected) return built[i];
    return built[0];
  }

  function redrawCasePlate() {
    var g = currentBuilt();
    var wk = caseState.work[g.id];
    drawPlate($("case-closeup"), { mode: "measure", wMm: g.wMm, lMm: g.lMm, jaws: wk.jaws });
  }

  function redrawCaseWedge() {
    var wk = caseState.work[caseState.selected];
    drawWedge($("case-angle"), {
      thetaDeg: wk && wk.angle != null ? wk.angle : null,
      angleOnly: true
    });
  }

  function publishCase(frame) {
    caseView.setWorld(worldForCase(), frame);
    redrawCasePlate();
    redrawCaseWedge();
    renderStainButtons();
    updateSteps();
  }

  function round2(n) { return Math.round(n * 100) / 100; }

  function expectedRatio(drop) {
    return round2(drop.wMm / drop.lMm);
  }

  function expectedAngle(drop) {
    return round1(deg(Math.asin(Math.min(1, expectedRatio(drop)))));
  }

  function measuredWell(drop, wk) {
    var wl = jawsToWL(wk.jaws);
    return Math.abs(wl.w - drop.wMm) <= 1.5 && Math.abs(wl.l - drop.lMm) <= 1.5;
  }

  function ratioMatches(drop, wk) {
    if (wk.ratio == null || !isFinite(wk.ratio)) return false;
    var typed = round2(wk.ratio);
    if (Math.abs(typed - expectedRatio(drop)) < 0.001) return true;
    return Math.abs(typed - drop.wMm / drop.lMm) <= 0.005;
  }

  function angleMatches(drop, wk) {
    if (!drop || wk.angle == null || !isFinite(wk.angle)) return false;
    return Math.abs(wk.angle - expectedAngle(drop)) <= 0.05;
  }

  function angleReady(drop, wk) {
    return !!(wk && measuredWell(drop, wk) && wk.ratioChecked && ratioMatches(drop, wk) &&
      wk.angleChecked && angleMatches(drop, wk) && wk.toward === true && wk.strung);
  }

  function dropStatus(drop, wk) {
    if (!wk) return "measure";
    if (angleReady(drop, wk)) return "done";
    if (!measuredWell(drop, wk)) return "measure";
    if (!wk.ratioChecked || !ratioMatches(drop, wk)) return "needs ratio";
    if (!wk.angleChecked || !angleMatches(drop, wk)) return "needs angle";
    if (wk.toward !== true) return "needs direction";
    return "string it";
  }

  function angleDone() {
    var built = caseBuilt();
    if (!built.length) return false;
    for (var i = 0; i < built.length; i++) {
      if (!angleReady(built[i], caseState.work[built[i].id])) return false;
    }
    return true;
  }

  function phase() {
    if (!angleDone()) return "angle";
    if (!caseState.floorChecked) return "floor";
    return "height";
  }

  function stepOrder() { return ["angle", "floor", "height"]; }

  function shownStep() {
    var order = stepOrder();
    var view = caseState.view || phase();
    if (order.indexOf(view) > order.indexOf(phase())) return phase();
    return view;
  }

  function updateSteps() {
    var order = stepOrder();
    var unlocked = order.indexOf(phase());
    var viewing = order.indexOf(shownStep());
    for (var i = 0; i < order.length; i++) {
      var el = $("step-" + order[i]);
      var locked = i > unlocked;
      el.classList.toggle("is-locked", locked);
      el.classList.toggle("is-done", i < unlocked || (order[i] === "height" && caseState.heightChecked));
      el.classList.toggle("is-now", i === viewing);
      el.setAttribute("aria-disabled", locked ? "true" : "false");
      el.setAttribute("aria-selected", i === viewing ? "true" : "false");
    }
  }

  function updateCoach() {
    var step = shownStep();
    var real = phase();
    var wk = caseState.work[caseState.selected];
    var g = currentBuilt();
    var text = "Measure the oval, then type the roundness ratio yourself. Width divided by length, to 2 decimals.";
    var hint = "No answer lines yet. The tail only shows direction.";
    if (step === "angle" && real !== "angle") {
      text = "Both drops are done. Use Floor when you want to pick the star.";
    } else if (step === "angle" && wk && !measuredWell(g, wk)) {
      text = "Fit the rulers to the oval, or type the millimeters. Leave the tail out.";
    } else if (step === "angle" && wk && !wk.ratioChecked) {
      text = "Type W divided by L, rounded to 2 decimal places, then check it.";
    } else if (step === "angle" && wk && wk.ratioChecked && !wk.angleChecked) {
      text = "Now type the impact angle. It is the inverse sine of your ratio, to the nearest tenth.";
    } else if (step === "angle" && wk && wk.angleChecked && wk.toward !== true) {
      text = "The tail points where the drop was going. Choose the opposite way.";
    } else if (step === "angle" && wk && wk.toward === true && !wk.strung) {
      text = "String this drop. That draws your line back opposite the tail.";
    } else if (step === "angle" && angleReady(g, wk)) {
      text = "This drop is done. Finish the other drop the same way.";
    } else if (step === "floor") {
      text = "Your lines are on the floor. Which star do they meet at?";
      hint = "Top view helps. Height stays locked until you pick the star.";
    } else if (step === "height") {
      text = "The strings now rise at the impact angle. How high do they meet?";
      hint = "The raised strings show the height above the star you chose.";
    }
    $("case-coach").textContent = text;
    $("case-hint").textContent = hint;
    var summary = $("done-summary");
    if (real === "angle") {
      summary.hidden = true;
      summary.textContent = "";
    } else {
      var bits = caseBuilt().map(function (drop) {
        var work = caseState.work[drop.id];
        return drop.name + " · " + n1(work.angle) + "°";
      });
      if (real === "height") bits.push("star " + spec().correct);
      summary.hidden = false;
      summary.textContent = bits.join("   ");
    }
    $("panel-angle").hidden = step !== "angle";
    $("panel-floor").hidden = step !== "floor";
    $("panel-height").hidden = step !== "height";
    if (step === "height") writeHeightMath();
  }

  function reconstruct(built, work) {
    var used = [];
    built.forEach(function (g) {
      var wk = work[g.id];
      if (!wk || wk.angle == null || wk.toward !== true) return;
      var dir = g.travel + (wk.toward ? Math.PI : 0);
      used.push({ id: g.id, name: g.name, x: g.x, z: g.z, angle: wk.angle, dir: dirVec(dir) });
    });
    if (used.length < 2) return null;
    var hits = [];
    for (var i = 0; i < used.length; i++) {
      for (var j = i + 1; j < used.length; j++) {
        var hit = lineHit(used[i], used[i].dir, used[j], used[j].dir);
        if (!hit || hit.t < 8 || hit.s < 8) continue;
        var H0 = hit.t * Math.tan(rad(clamp(used[i].angle, 1, 89)));
        var H1 = hit.s * Math.tan(rad(clamp(used[j].angle, 1, 89)));
        hits.push({ x: hit.x, z: hit.z, H: (H0 + H1) / 2, spread: Math.abs(H0 - H1), i: i, j: j, t: hit.t, s: hit.s });
      }
    }
    if (!hits.length) return { meet: false, used: used };
    hits.sort(function (a, b) { return a.spread - b.spread; });
    var best = hits[0];
    var per = [];
    used.forEach(function (item) {
      var D = Math.hypot(item.x - best.x, item.z - best.z);
      per.push({ id: item.id, name: item.name, D: D, angle: item.angle, H: D * Math.tan(rad(clamp(item.angle, 1, 89))) });
    });
    return { meet: true, x: best.x, z: best.z, H: best.H, spread: best.spread, per: per, used: used };
  }

  function findChoice(s, id) {
    for (var i = 0; i < s.choices.length; i++) if (s.choices[i].id === id) return s.choices[i];
    return null;
  }

  function evaluate() {
    var s = spec();
    var choice = findChoice(s, caseState.choice);
    var correct = findChoice(s, s.correct);
    var recon = reconstruct(caseBuilt(), caseState.work);
    var paras = [];
    var close = false;
    if (recon && recon.meet) {
      var distC = Math.hypot(recon.x - correct.x, recon.z - correct.z);
      close = distC < 45 && (s.kind === "floor" || (recon.spread < 25 && Math.abs(recon.H - s.origin.y) < 18));
      paras.push(distC < 8
        ? "Your backward floor lines meet at " + correct.label + "."
        : "Your backward floor lines meet about " + n1(distC) + " cm from " + correct.label + ".");
      if (recon.spread > 25) {
        paras.push("The heights from your angles disagree by about " + n1(recon.spread) + " cm, so they are not describing one point in the air. Recheck the width and length.");
      } else {
        paras.push("Using H ≈ D × tan(θ), the strings put the source about " + n1(recon.H) + " cm above the floor. The real source in this case is " + n1(s.origin.y) + " cm up.");
      }
    } else {
      paras.push("String at least two drops opposite the tail. Lines aimed the same way as the tail run out of the room and do not meet.");
    }
    var ok = caseState.choice === s.correct;
    var title;
    if (ok && close) title = "That matches the reconstruction.";
    else if (ok) title = "That is the right position. The strings do not show it yet.";
    else if (s.kind === "floor") title = choice.label + " is not where the lines meet.";
    else title = "That story does not fit the stains.";
    if (!ok && s.kind === "floor") paras.unshift("The area of convergence is at " + correct.label + ".");
    if (!ok && s.kind === "height") paras.unshift("The source is at the chair, about 100 cm up, which is sitting — not standing, and not the doorway.");
    paras.push(s.explain);
    return { ok: ok && close, choiceOk: ok, title: title, paragraphs: paras };
  }

  function showFeedback(id, result) {
    var box = $(id);
    box.className = "feedback " + (result.choiceOk ? "ok" : "no");
    box.textContent = "";
    var h = document.createElement("h3");
    h.textContent = result.title;
    box.appendChild(h);
    result.paragraphs.forEach(function (text) {
      var p = document.createElement("p");
      p.textContent = text;
      box.appendChild(p);
    });
    lastFeedback = result.title + " " + result.paragraphs.join(" ");
  }

  function renderHeightChoices() {
    var box = $("height-choices");
    if (!box) return;
    box.textContent = "";
    HEIGHT_CHOICES.forEach(function (c) {
      var btn = document.createElement("button");
      btn.type = "button";
      btn.className = "choice";
      btn.textContent = c.label;
      btn.setAttribute("aria-pressed", caseState.heightChoice === c.id ? "true" : "false");
      if (caseState.heightChecked && c.id === "70") btn.classList.add("is-right");
      if (caseState.heightChecked && caseState.heightChoice === c.id && c.id !== "70") btn.classList.add("is-wrong");
      btn.addEventListener("click", function () {
        if (caseState.heightChecked) return;
        caseState.heightChoice = c.id;
        renderHeightChoices();
      });
      box.appendChild(btn);
    });
  }

  function checkFloor() {
    if (phase() !== "floor") return;
    if (!caseState.choice) {
      showFeedback("floor-feedback", {
        choiceOk: false,
        title: "Choose a star first.",
        paragraphs: ["The lines cross at one of the stars, A through E."]
      });
      return;
    }
    if (caseState.choice === spec().correct) {
      caseState.floorChecked = true;
      showFeedback("floor-feedback", {
        choiceOk: true,
      title: "The lines meet at " + spec().correct + ".",
      paragraphs: ["That is the spot on the floor. The height step is open now."]
      });
      setPressed("case-", "3d");
      refreshCase(true);
      return;
    }
    showFeedback("floor-feedback", {
      choiceOk: false,
      title: "Not that star.",
      paragraphs: ["Follow both lines back from the stains. They cross at one star."]
    });
  }

  function checkHeight() {
    if (phase() !== "height") return;
    if (!caseState.heightChoice) {
      showFeedback("height-feedback", {
        choiceOk: false,
        title: "Choose a height first.",
        paragraphs: ["Use height ≈ distance × tan(angle)."]
      });
      return;
    }
    caseState.heightChecked = true;
    var ok = caseState.heightChoice === "70";
    showFeedback("height-feedback", ok ? {
      choiceOk: true,
      title: "About 70 cm up.",
      paragraphs: ["Both strings meet near that height. That spot in the air is where the drops came from."]
    } : {
      choiceOk: false,
      title: "Not that height.",
      paragraphs: ["Standing height is about 165 cm. The floor is 0. These angles put the source about 70 cm up."]
    });
    renderHeightChoices();
    publishCase(false);
  }

  function writeHeightMath() {
    var recon = reconstruct(caseBuilt(), caseState.work);
    var lines = ["Height ≈ distance × tan(angle)"];
    if (recon && recon.per) {
      recon.per.forEach(function (item) {
        lines.push(item.name + ":  H ≈ " + n1(item.D) + " × tan(" + n1(item.angle) + "°) = " + n1(item.H) + " cm");
      });
    }
    $("height-out").textContent = lines.join("\n");
  }

  function rulerMessage() {
    var g = currentBuilt();
    var wl = jawsToWL(caseState.work[g.id].jaws);
    function part(name, student, truth, longHint) {
      var d = student - truth;
      if (Math.abs(d) <= 0.5) return name + " matches the oval.";
      if (d < 0) return name + " is short. Open the jaws to the edge of the oval.";
      return name + " is long. " + longHint;
    }
    $("measure-note").textContent = part("Width", wl.w, g.wMm, "Stop at the widest part of the oval.") + " " + part("Length", wl.l, g.lMm, "Do not include the tail.");
  }

  function showSteps(text) {
    var steps = $("angle-steps");
    steps.hidden = false;
    steps.textContent = text;
  }

  function checkRatio() {
    var g = currentBuilt();
    var wk = caseState.work[g.id];
    var raw = parseFloat($("in-ratio").value);
    wk.ratio = isFinite(raw) ? raw : null;
    wk.ratioChecked = false;
    wk.angleChecked = false;
    wk.strung = false;
    if (wk.ratio == null) {
      showSteps("Type the roundness ratio to 2 decimal places. It is width divided by length.");
      syncFields();
      refreshCase(false);
      return;
    }
    if (!ratioMatches(g, wk)) {
      showSteps([
        "Not quite. Divide the width by the length, then round to 2 decimals.",
        "W = " + n1(g.wMm) + " mm",
        "L = " + n1(g.lMm) + " mm",
        "W / L = " + expectedRatio(g).toFixed(2)
      ].join("\n"));
      syncFields();
      refreshCase(false);
      return;
    }
    wk.ratioChecked = true;
    showSteps([
      "W = " + n1(g.wMm) + " mm",
      "L = " + n1(g.lMm) + " mm",
      "W / L = " + expectedRatio(g).toFixed(2),
      "Now type the angle: arcsin of that ratio, to the nearest tenth."
    ].join("\n"));
    syncFields();
    refreshCase(false);
  }

  function checkAngle() {
    var g = currentBuilt();
    var wk = caseState.work[g.id];
    if (!wk.ratioChecked || !ratioMatches(g, wk)) return;
    var raw = parseFloat($("in-angle").value);
    wk.angle = isFinite(raw) ? raw : null;
    wk.angleChecked = false;
    wk.strung = false;
    var expect = expectedAngle(g);
    var ratioText = expectedRatio(g).toFixed(2);
    if (!angleMatches(g, wk)) {
      showSteps([
        "Not quite. Take the inverse sine of the ratio, to the nearest tenth of a degree.",
        "W / L = " + ratioText,
        "Angle = arcsin(" + ratioText + ") = " + n1(expect) + "°"
      ].join("\n"));
      syncFields();
      refreshCase(false);
      return;
    }
    wk.angleChecked = true;
    showSteps([
      "W / L = " + ratioText,
      "Angle = arcsin(W / L) = " + n1(expect) + "°"
    ].join("\n"));
    syncFields();
    refreshCase(false);
  }

  function stringDrop() {
    var g = currentBuilt();
    var wk = caseState.work[g.id];
    var note = $("measure-note");
    if (!wk.ratioChecked || !ratioMatches(g, wk)) {
      note.textContent = "Check the roundness ratio before you string this drop.";
      return;
    }
    if (!wk.angleChecked || !angleMatches(g, wk)) {
      note.textContent = "Check the impact angle before you string this drop.";
      return;
    }
    if (wk.toward == null) {
      note.textContent = "Choose a direction. The source is opposite the tail.";
      return;
    }
    var before = phase();
    wk.strung = true;
    note.textContent = wk.toward === true
      ? "String placed, back opposite the tail."
      : "That string follows the tail, away from the source. Choose the opposite way and string it again.";
    refreshCase(false);
    if (phase() !== before) scrollToEl($("panel-" + phase()));
    else if (angleReady(g, wk)) scrollToEl($("case-stains"));
  }

  function scrollToEl(el) {
    if (!el) return;
    var root = document.documentElement;
    var previous = root.style.scrollBehavior;
    root.style.scrollBehavior = "auto";
    var y = el.getBoundingClientRect().top + window.pageYOffset - 96;
    window.scrollTo(0, Math.max(0, y));
    root.style.scrollBehavior = previous;
  }

  function goStep(name) {
    var order = stepOrder();
    if (order.indexOf(name) > order.indexOf(phase())) {
      $("case-coach").textContent = name === "height"
        ? "Height is locked until you choose the right star."
        : "Floor is locked until both drops have a checked ratio, a checked angle, the right direction, and a string.";
      return;
    }
    caseState.view = name;
    updateCoach();
    updateSteps();
    scrollToEl($("panel-" + name) || $("case-steps"));
  }

  var casePhaseSeen = "angle";

  function refreshCase(frame) {
    var next = phase();
    var changed = next !== casePhaseSeen;
    if (changed) {
      caseState.view = next;
      casePhaseSeen = next;
    }
    publishCase(!!frame);
    updateCoach();
    renderHeightChoices();
    if (changed && next !== "angle") scrollToEl($("panel-" + next));
  }

  function loadCase(id) {
    caseState.id = id;
    caseState.work = freshWork(spec());
    caseState.selected = spec().drops[0].id;
    caseState.choice = null;
    caseState.floorChecked = false;
    caseState.heightChoice = null;
    caseState.heightChecked = false;
    caseState.view = null;
    casePhaseSeen = "angle";
    lastFeedback = "";
    $("floor-feedback").textContent = "";
    $("floor-feedback").className = "feedback";
    $("height-feedback").textContent = "";
    $("height-feedback").className = "feedback";
    $("angle-steps").hidden = true;
    $("height-out").textContent = "";
    $("measure-note").textContent = "";
    setPressed("case-", "3d");
    renderChoices();
    renderHeightChoices();
    renderStainButtons();
    syncFields();
    refreshCase(true);
  }

  function downloadDiagram() {
    var s = spec();
    var canvas = document.createElement("canvas");
    canvas.width = 1400;
    canvas.height = 980;
    var ctx = canvas.getContext("2d");
    ctx.fillStyle = "#f4f7fb";
    ctx.fillRect(0, 0, 1400, 980);
    ctx.fillStyle = "#ffffff";
    roundRect(ctx, 36, 28, 1328, 924, 24);
    ctx.fill();
    ctx.fillStyle = "#142033";
    ctx.font = "800 36px Nunito, sans-serif";
    ctx.fillText("Bloodstain angle and origin", 64, 86);
    ctx.font = "700 22px Nunito, sans-serif";
    ctx.fillStyle = "#3d5168";
    ctx.fillText(s.name, 64, 122);
    var world = worldForCase();
    ctx.save();
    roundRect(ctx, 64, 150, 760, 620, 16);
    ctx.clip();
    paintTop(ctx, world, { x: 64, y: 150, w: 760, h: 620 }, fitCam(world, 760, 620));
    ctx.restore();
    ctx.strokeStyle = "#d5e0eb";
    ctx.strokeRect(64.5, 150.5, 760, 620);
    var built = caseBuilt();
    var lines = ["Measurements"];
    built.forEach(function (g) {
      var wk = caseState.work[g.id];
      var wl = jawsToWL(wk.jaws);
      var dir = wk.toward == null ? "direction not set" : (wk.toward ? "opposite the tail" : "same way as the tail");
      lines.push(g.name + ":  W " + n1(wl.w) + " mm,  L " + n1(wl.l) + " mm,  angle " + (wk.angle == null ? "—" : n1(wk.angle) + "°"));
      lines.push("    " + dir);
    });
    lines.push("");
    lines.push("Floor star: " + (caseState.choice || "not chosen"));
    lines.push("Height: " + (caseState.heightChoice ? caseState.heightChoice + " cm" : "not chosen"));
    if (lastFeedback) lines.push(lastFeedback);
    lines.push("");
    lines.push("Angle = arcsin(W / L)");
    lines.push("Height ≈ distance × tan(angle)");
    lines.push("Straight-line classroom model.");
    ctx.fillStyle = "#142033";
    ctx.font = "700 18px Nunito, sans-serif";
    var y = 170;
    lines.forEach(function (line) {
      var words = line.split(" ");
      var row = "";
      for (var i = 0; i < words.length; i++) {
        var trial = row ? row + " " + words[i] : words[i];
        if (ctx.measureText(trial).width > 460 && row) {
          ctx.fillText(row, 860, y);
          y += 26;
          row = words[i];
        } else row = trial;
      }
      ctx.fillText(row, 860, y);
      y += 28;
    });
    ctx.fillStyle = "#3d5168";
    ctx.font = "700 16px Nunito, sans-serif";
    ctx.fillText("STEM Simulators · diagram only, stains not to room scale", 64, 900);
    var link = document.createElement("a");
    link.href = canvas.toDataURL("image/png");
    link.download = "bloodstain-origin.png";
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  }

  var learnView;
  var caseView;

  function boot() {
    var problem = selfCheck();
    if (problem) showSupport(problem);

    document.querySelectorAll(".jumps a").forEach(function (a) {
      a.addEventListener("click", function (e) {
        var id = (a.getAttribute("href") || "").replace("#", "");
        var node = document.getElementById(id);
        if (!node) return;
        e.preventDefault();
        node.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "start" });
      });
    });

    var fellBack = false;
    learnView = createView($("learn-view"), {
      onPick: function (id) {
        sandbox.selected = id;
        $("pick-drop-1").setAttribute("aria-pressed", id === "1" ? "true" : "false");
        $("pick-drop-2").setAttribute("aria-pressed", id === "2" ? "true" : "false");
        publishLearn(false);
      },
      onFloor: function (x, z) {
        setSandboxSource(x, z);
        publishLearn(false);
      },
      onFallback: function () { fellBack = true; }
    });
    caseView = createView($("case-view"), {
      onPick: function (id) { selectStain(id); },
      onFallback: function () { fellBack = true; }
    });
    if (fellBack) {
      showSupport("This browser could not start the 3D view, so the scene is a top-down diagram. Measuring, the angle, and the strings still work. The protractor picture is the side view.");
    }

    function bindView(prefix, view, angleId) {
      ["3d", "top", "side"].forEach(function (name) {
        $(prefix + name).addEventListener("click", function () {
          setPressed(prefix, name);
          if (!view.is3D && name !== "top") {
            showSupport("3D and the camera side view need WebGL. This page is showing a top-down diagram, and the protractor picture is the side view.");
            if (name === "side") {
              var node = $(angleId);
              if (node) node.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "center" });
            }
            view.setViewpoint("top");
            return;
          }
          view.setViewpoint(name);
        });
      });
      $(prefix + "zoom-in").addEventListener("click", function () { view.zoomBy(0.85); });
      $(prefix + "zoom-out").addEventListener("click", function () { view.zoomBy(1.15); });
    }
    bindView("learn-", learnView, "learn-angle");
    bindView("case-", caseView, "case-angle");

    function readSliders() {
      sandbox.height = Number($("height").value);
      sandbox.distance = Number($("distance").value);
      sandbox.widthMm = Number($("drop-width").value);
      publishLearn(false);
    }
    ["height", "distance", "drop-width"].forEach(function (id) {
      $(id).addEventListener("input", readSliders);
      $(id).addEventListener("change", learnSummary);
    });
    function applyPreset(height, distance) {
      sandbox.height = height;
      sandbox.distance = distance;
      sandbox.azimuth = Math.PI;
      setPressed("learn-", "3d");
      publishLearn(true);
      learnSummary();
    }
    $("preset-steep").addEventListener("click", function () { applyPreset(160, 18); });
    $("preset-45").addEventListener("click", function () { applyPreset(80, 80); });
    $("preset-shallow").addEventListener("click", function () { applyPreset(36, 204); });
    $("show-path").addEventListener("change", function () {
      sandbox.showPath = $("show-path").checked;
      publishLearn(false);
    });
    $("second-drop").addEventListener("change", function () {
      sandbox.second = $("second-drop").checked;
      $("which-drop").hidden = !sandbox.second;
      if (!sandbox.second) sandbox.selected = "1";
      setPressed("learn-", "3d");
      publishLearn(true);
    });
    $("pick-drop-1").addEventListener("click", function () {
      sandbox.selected = "1";
      $("pick-drop-1").setAttribute("aria-pressed", "true");
      $("pick-drop-2").setAttribute("aria-pressed", "false");
      publishLearn(false);
    });
    $("pick-drop-2").addEventListener("click", function () {
      sandbox.selected = "2";
      $("pick-drop-1").setAttribute("aria-pressed", "false");
      $("pick-drop-2").setAttribute("aria-pressed", "true");
      publishLearn(false);
    });
    $("mode-look").addEventListener("click", function () {
      learnView.setMoveMode(false);
      $("mode-look").setAttribute("aria-pressed", "true");
      $("mode-move").setAttribute("aria-pressed", "false");
      $("learn-hint").textContent = "Drag to look around. The grid is 20 cm. Stains are drawn larger than real life so you can see the shape.";
    });
    $("mode-move").addEventListener("click", function () {
      learnView.setMoveMode(true);
      $("mode-look").setAttribute("aria-pressed", "false");
      $("mode-move").setAttribute("aria-pressed", "true");
      $("learn-hint").textContent = "Drag on the floor to move the source. Distance is measured to Drop 1. The tail points away from the source.";
    });
    $("release").addEventListener("click", function () {
      if (reduceMotion) {
        sandbox.flying = null;
        publishLearn(false);
        return;
      }
      var t0 = performance.now();
      function step(now) {
        var u = Math.min(1, (now - t0) / 900);
        sandbox.flying = u >= 1 ? null : u;
        publishLearn(false);
        if (u < 1) requestAnimationFrame(step);
      }
      sandbox.flying = 0;
      publishLearn(false);
      requestAnimationFrame(step);
    });

    mountMeasure($("case-closeup"), function () {
      var g = currentBuilt();
      var wk = caseState.work[g.id];
      if (!wk) return null;
      return { mode: "measure", wMm: g.wMm, lMm: g.lMm, jaws: wk.jaws };
    }, function () {
      var wk = caseState.work[caseState.selected];
      var wl = jawsToWL(wk.jaws);
      $("in-w").value = n1(wl.w);
      $("in-l").value = n1(wl.l);
      redrawCasePlate();
      if (angleDone()) refreshCase(false);
      else { updateSteps(); updateCoach(); }
    });
    $("in-w").addEventListener("input", function () {
      var wk = caseState.work[caseState.selected];
      var w = parseFloat($("in-w").value);
      if (isFinite(w) && w >= 0) {
        wk.jaws.w0 = -w / 2;
        wk.jaws.w1 = w / 2;
        redrawCasePlate();
        if (angleDone()) refreshCase(false);
        else { updateSteps(); updateCoach(); }
      }
    });
    $("in-l").addEventListener("input", function () {
      var wk = caseState.work[caseState.selected];
      var l = parseFloat($("in-l").value);
      if (isFinite(l) && l >= 0) {
        wk.jaws.l0 = -l / 2;
        wk.jaws.l1 = l / 2;
        redrawCasePlate();
        if (angleDone()) refreshCase(false);
        else { updateSteps(); updateCoach(); }
      }
    });
    $("in-angle").addEventListener("input", function () {
      var wk = caseState.work[caseState.selected];
      var a = parseFloat($("in-angle").value);
      wk.angle = isFinite(a) ? a : null;
      wk.angleChecked = false;
      wk.strung = false;
      updateSteps();
      updateCoach();
      renderStainButtons();
    });
    $("check-measure").addEventListener("click", rulerMessage);
    $("check-ratio").addEventListener("click", checkRatio);
    $("check-angle").addEventListener("click", checkAngle);
    $("string-btn").addEventListener("click", stringDrop);
    $("in-ratio").addEventListener("input", function () {
      var wk = caseState.work[caseState.selected];
      var raw = parseFloat($("in-ratio").value);
      wk.ratio = isFinite(raw) ? raw : null;
      wk.ratioChecked = false;
      wk.angleChecked = false;
      wk.strung = false;
      $("in-angle").disabled = true;
      $("check-angle").disabled = true;
      updateSteps();
      updateCoach();
      renderStainButtons();
    });
    $("dir-back").addEventListener("change", function () {
      var wk = caseState.work[caseState.selected];
      wk.toward = true;
      wk.strung = false;
      refreshCase(false);
    });
    $("dir-forward").addEventListener("change", function () {
      var wk = caseState.work[caseState.selected];
      wk.toward = false;
      wk.strung = false;
      refreshCase(false);
    });
    ["angle", "floor", "height"].forEach(function (name) {
      $("step-" + name).addEventListener("click", function () { goStep(name); });
    });
    $("check-floor").addEventListener("click", checkFloor);
    $("check-height").addEventListener("click", checkHeight);
    $("download").addEventListener("click", downloadDiagram);
    $("reset-case").addEventListener("click", function () { loadCase("floor"); });

    if (window.ResizeObserver) {
      new ResizeObserver(function () { publishLearn(false); }).observe($("learn-closeup"));
      new ResizeObserver(function () { drawWedge($("learn-angle"), wedgeFromLearn()); }).observe($("learn-angle"));
    }

    publishLearn(true);
    learnSummary();
    loadCase("floor");
  }

  function wedgeFromLearn() {
    var data = sandboxGeoms();
    var g = selectedGeom(data);
    return { thetaDeg: round1(deg(g.theta)), distanceCm: g.D, heightCm: g.H };
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();
})();
