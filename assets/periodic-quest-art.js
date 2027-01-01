/* Periodic Quest HD-retro art. Original Canvas drawings, no sprite CDNs. */
(function () {
  "use strict";

  function outlined(ctx, draw, fill, stroke, width) {
    ctx.beginPath();
    draw();
    ctx.fillStyle = fill;
    ctx.fill();
    ctx.lineWidth = width || 2.4;
    ctx.strokeStyle = stroke || "#0f172a";
    ctx.lineJoin = "round";
    ctx.stroke();
  }

  function ellipse(ctx, x, y, rx, ry, fill, stroke, width) {
    outlined(ctx, function () { ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2); }, fill, stroke, width);
  }

  function circle(ctx, x, y, r, fill, stroke, width) {
    ellipse(ctx, x, y, r, r, fill, stroke, width);
  }

  function poly(ctx, pts, fill, stroke, width) {
    outlined(ctx, function () {
      ctx.moveTo(pts[0][0], pts[0][1]);
      for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]);
      ctx.closePath();
    }, fill, stroke, width);
  }

  function glow(ctx, x, y, r, color) {
    const g = ctx.createRadialGradient(x, y, 1, x, y, r);
    g.addColorStop(0, color);
    g.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }

  function eyes(ctx, x, y, s, mood) {
    const dx = 7 * s;
    circle(ctx, x - dx, y, 4.2 * s, "#f8fafc", "#0f172a", 1.4);
    circle(ctx, x + dx, y, 4.2 * s, "#f8fafc", "#0f172a", 1.4);
    ctx.fillStyle = "#0f172a";
    ctx.beginPath();
    ctx.arc(x - dx + 0.8 * s, y + 0.4 * s, 2.1 * s, 0, Math.PI * 2);
    ctx.arc(x + dx + 0.8 * s, y + 0.4 * s, 2.1 * s, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#fff";
    ctx.beginPath();
    ctx.arc(x - dx + 1.6 * s, y - 1.1 * s, 0.9 * s, 0, Math.PI * 2);
    ctx.arc(x + dx + 1.6 * s, y - 1.1 * s, 0.9 * s, 0, Math.PI * 2);
    ctx.fill();
    if (mood === "angry") {
      ctx.strokeStyle = "#0f172a";
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(x - dx - 4 * s, y - 6 * s);
      ctx.lineTo(x - dx + 3 * s, y - 3.5 * s);
      ctx.moveTo(x + dx + 4 * s, y - 6 * s);
      ctx.lineTo(x + dx - 3 * s, y - 3.5 * s);
      ctx.stroke();
    }
  }

  function highlight(ctx, x, y, rx, ry) {
    ctx.fillStyle = "rgba(255,255,255,0.45)";
    ctx.beginPath();
    ctx.ellipse(x, y, rx, ry, -0.5, 0, Math.PI * 2);
    ctx.fill();
  }

  function ring(ctx, x, y, r, color, t) {
    ctx.save();
    ctx.strokeStyle = color;
    ctx.lineWidth = 2;
    ctx.globalAlpha = 0.85;
    ctx.beginPath();
    ctx.ellipse(x, y, r, r * 0.38, t * 0.001, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }

  const DRAW = {
    1: function (ctx, t) {
      glow(ctx, 0, 0, 34, "rgba(56,189,248,0.55)");
      ring(ctx, 0, 0, 26, "#7dd3fc", t);
      circle(ctx, 0, 0, 16, "#38bdf8", "#082f49", 2.6);
      circle(ctx, 0, 0, 7, "#e0f2fe", "#0369a1", 1.6);
      highlight(ctx, -5, -6, 5, 3);
      eyes(ctx, 0, 1, 0.85);
      const a = t / 280;
      circle(ctx, Math.cos(a) * 24, Math.sin(a) * 10, 3.2, "#fde68a", "#0f172a", 1.2);
    },
    2: function (ctx, t) {
      glow(ctx, 0, -2, 32, "rgba(253,224,71,0.4)");
      ellipse(ctx, 0, 2, 18, 22, "#fef9c3", "#713f12", 2.4);
      ellipse(ctx, 0, -8, 14, 12, "#fde047", "#a16207", 1.8);
      highlight(ctx, -6, -12, 5, 3);
      eyes(ctx, 0, -2, 0.9);
      ctx.strokeStyle = "#c4b5fd";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(0, 22);
      ctx.quadraticCurveTo(6, 30 + Math.sin(t / 200) * 2, 0, 34);
      ctx.stroke();
    },
    3: function (ctx, t) {
      glow(ctx, 0, -8, 30, "rgba(248,113,113,0.45)");
      poly(ctx, [[-8, -8], [-16, -28], [-2, -16], [0, -32], [4, -16], [16, -28], [8, -8]], "#ef4444", "#7f1d1d", 2.2);
      ellipse(ctx, 0, 4, 16, 18, "#fecaca", "#7f1d1d", 2.4);
      highlight(ctx, -6, -2, 5, 3);
      eyes(ctx, 0, 2, 0.9);
      circle(ctx, -18, 8 + Math.sin(t / 160) * 2, 3, "#fb7185", "#7f1d1d", 1.2);
    },
    4: function (ctx, t) {
      glow(ctx, 0, 4, 28, "rgba(132,204,22,0.35)");
      poly(ctx, [[0, -24], [20, -8], [16, 18], [-16, 18], [-20, -8]], "#84cc16", "#365314", 2.6);
      poly(ctx, [[0, -16], [12, -6], [10, 10], [-10, 10], [-12, -6]], "#d9f99d", "#3f6212", 1.6);
      highlight(ctx, -4, -8, 4, 2.5);
      eyes(ctx, 0, -2, 0.85);
      ctx.fillStyle = "#4d7c0f";
      ctx.fillRect(-14, 16, 8, 6);
      ctx.fillRect(6, 16, 8, 6);
    },
    5: function (ctx, t) {
      glow(ctx, 0, 0, 28, "rgba(167,139,250,0.4)");
      poly(ctx, [[0, -26], [18, -8], [12, 20], [-12, 20], [-18, -8]], "#a78bfa", "#4c1d95", 2.5);
      poly(ctx, [[0, -16], [10, -4], [6, 10], [-6, 10], [-10, -4]], "#ede9fe", "#6d28d9", 1.5);
      highlight(ctx, -4, -10, 4, 2);
      eyes(ctx, 0, 0, 0.85);
      circle(ctx, 16, -10 + Math.sin(t / 180), 4, "#c4b5fd", "#4c1d95", 1.3);
    },
    6: function (ctx, t) {
      glow(ctx, 0, 2, 30, "rgba(148,163,184,0.3)");
      poly(ctx, [[0, -24], [22, -10], [18, 16], [0, 24], [-18, 16], [-22, -10]], "#334155", "#020617", 2.6);
      poly(ctx, [[0, -14], [12, -6], [10, 8], [0, 14], [-10, 8], [-12, -6]], "#e2e8f0", "#475569", 1.6);
      highlight(ctx, -5, -8, 5, 3);
      eyes(ctx, 0, -1, 0.9);
      ctx.strokeStyle = "#94a3b8";
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(-10, 4); ctx.lineTo(10, 4);
      ctx.moveTo(0, -8); ctx.lineTo(0, 12);
      ctx.stroke();
    },
    7: function (ctx, t) {
      glow(ctx, 0, 0, 30, "rgba(96,165,250,0.4)");
      ellipse(ctx, 0, 4, 17, 18, "#60a5fa", "#1e3a8a", 2.5);
      poly(ctx, [[-10, -10], [-18, -26], [-4, -14]], "#93c5fd", "#1e3a8a", 1.8);
      poly(ctx, [[10, -10], [18, -26], [4, -14]], "#93c5fd", "#1e3a8a", 1.8);
      highlight(ctx, -6, -2, 5, 3);
      eyes(ctx, 0, 2, 0.9);
      ctx.strokeStyle = "#dbeafe";
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.arc(0, 8, 10, 0.2, Math.PI - 0.2);
      ctx.stroke();
    },
    8: function (ctx, t) {
      glow(ctx, 0, 0, 34, "rgba(125,211,252,0.5)");
      const flap = Math.sin(t / 160) * 4;
      ellipse(ctx, -20, -2 + flap, 14, 8, "#7dd3fc", "#0c4a6e", 2);
      ellipse(ctx, 20, -2 - flap, 14, 8, "#7dd3fc", "#0c4a6e", 2);
      ellipse(ctx, 0, 2, 15, 18, "#38bdf8", "#0c4a6e", 2.5);
      circle(ctx, 0, 2, 6, "#e0f2fe", "#0369a1", 1.4);
      highlight(ctx, -5, -6, 5, 3);
      eyes(ctx, 0, 0, 0.85);
    },
    9: function (ctx, t) {
      glow(ctx, 0, 0, 30, "rgba(250,204,21,0.45)");
      ellipse(ctx, 0, 2, 16, 18, "#facc15", "#713f12", 2.5);
      poly(ctx, [[-8, 10], [-4, 20], [0, 12]], "#fef08a", "#713f12", 1.4);
      poly(ctx, [[8, 10], [4, 20], [0, 12]], "#fef08a", "#713f12", 1.4);
      highlight(ctx, -5, -6, 4, 2.5);
      eyes(ctx, 0, 0, 0.9, "angry");
      ctx.globalAlpha = 0.35;
      circle(ctx, 14, 10 + Math.sin(t / 140) * 2, 6, "#fde047");
      ctx.globalAlpha = 1;
    },
    10: function (ctx, t) {
      glow(ctx, 0, 0, 34, "rgba(244,114,182,0.5)");
      ring(ctx, 0, 0, 28, "#fb7185", t);
      ellipse(ctx, 0, 0, 16, 20, "#f472b6", "#831843", 2.5);
      highlight(ctx, -5, -8, 5, 3);
      eyes(ctx, 0, -1, 0.9);
      circle(ctx, 0, 10, 3, "#fce7f3", "#9d174d", 1.2);
    },
    11: function (ctx, t) {
      glow(ctx, 0, -6, 32, "rgba(251,146,60,0.5)");
      poly(ctx, [[-6, -10], [-14, -30], [0, -20], [8, -34], [10, -16], [18, -26], [8, -8]], "#fb923c", "#9a3412", 2.2);
      ellipse(ctx, 0, 6, 16, 18, "#e2e8f0", "#334155", 2.6);
      ellipse(ctx, 0, 8, 10, 12, "#f8fafc", "#64748b", 1.4);
      highlight(ctx, -6, -2, 5, 3);
      eyes(ctx, 0, 4, 0.9);
      circle(ctx, 16, 0 + Math.sin(t / 120) * 3, 2.6, "#fde68a", "#9a3412", 1.1);
      circle(ctx, -17, 6 + Math.cos(t / 140) * 2, 2.2, "#fdba74", "#9a3412", 1.1);
    },
    12: function (ctx, t) {
      glow(ctx, 0, 0, 30, "rgba(52,211,153,0.4)");
      ellipse(ctx, 0, 4, 17, 18, "#d1fae5", "#064e3b", 2.5);
      poly(ctx, [[-12, -8], [0, -26], [12, -8]], "#34d399", "#065f46", 2);
      highlight(ctx, -6, -2, 5, 3);
      eyes(ctx, 0, 2, 0.9);
      circle(ctx, 0, -18, 4, "#fef08a", "#a16207", 1.3);
    },
    13: function (ctx, t) {
      glow(ctx, 0, 2, 28, "rgba(148,163,184,0.35)");
      poly(ctx, [[-16, -16], [16, -16], [20, 8], [12, 22], [-12, 22], [-20, 8]], "#cbd5e1", "#1e293b", 2.6);
      poly(ctx, [[-10, -10], [10, -10], [12, 6], [-12, 6]], "#f8fafc", "#64748b", 1.5);
      highlight(ctx, -6, -8, 5, 2.5);
      eyes(ctx, 0, -2, 0.9);
      ctx.fillStyle = "#94a3b8";
      ctx.fillRect(-18, 8, 6, 10);
      ctx.fillRect(12, 8, 6, 10);
    },
    14: function (ctx, t) {
      glow(ctx, 0, 0, 30, "rgba(129,140,248,0.4)");
      poly(ctx, [[0, -24], [20, -6], [14, 20], [-14, 20], [-20, -6]], "#818cf8", "#312e81", 2.5);
      ctx.strokeStyle = "#c7d2fe";
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(-8, -4); ctx.lineTo(8, -4);
      ctx.moveTo(-8, 4); ctx.lineTo(8, 4);
      ctx.moveTo(0, -10); ctx.lineTo(0, 12);
      ctx.stroke();
      eyes(ctx, 0, -2, 0.85);
      circle(ctx, 0, 10, 3, "#a5b4fc", "#312e81", 1.2);
    },
    15: function (ctx, t) {
      glow(ctx, 0, 4, 28, "rgba(245,158,11,0.4)");
      ellipse(ctx, 0, 6, 16, 16, "#78350f", "#451a03", 2.5);
      circle(ctx, -10, -8, 6, "#f59e0b", "#78350f", 1.6);
      circle(ctx, 10, -8, 6, "#f59e0b", "#78350f", 1.6);
      circle(ctx, 0, -16, 6, "#fbbf24", "#78350f", 1.6);
      eyes(ctx, 0, 4, 0.85);
      glow(ctx, -10, -8, 10, "rgba(251,191,36,0.55)");
      glow(ctx, 10, -8, 10, "rgba(251,191,36,0.55)");
    },
    16: function (ctx, t) {
      glow(ctx, 0, 2, 30, "rgba(234,179,8,0.4)");
      poly(ctx, [[0, -26], [10, -8], [24, -4], [12, 8], [16, 24], [0, 14], [-16, 24], [-12, 8], [-24, -4], [-10, -8]], "#eab308", "#713f12", 2.4);
      highlight(ctx, -4, -8, 4, 2.5);
      eyes(ctx, 0, 0, 0.85);
    },
    17: function (ctx, t) {
      glow(ctx, 0, 2, 32, "rgba(74,222,128,0.4)");
      ctx.globalAlpha = 0.28;
      ellipse(ctx, 0, 10, 24, 12, "#86efac");
      ctx.globalAlpha = 1;
      ellipse(ctx, 2, 4, 18, 14, "#4ade80", "#14532d", 2.5);
      poly(ctx, [[10, -4], [26, -10], [16, 2]], "#bbf7d0", "#14532d", 1.6);
      poly(ctx, [[-6, 12], [-2, 22], [2, 12]], "#dcfce7", "#14532d", 1.3);
      poly(ctx, [[6, 12], [10, 22], [14, 12]], "#dcfce7", "#14532d", 1.3);
      highlight(ctx, -4, -2, 5, 3);
      eyes(ctx, 0, 0, 0.9, "angry");
    },
    18: function (ctx, t) {
      glow(ctx, 0, 0, 34, "rgba(129,140,248,0.5)");
      ring(ctx, 0, 0, 28, "#a5b4fc", t + 400);
      ellipse(ctx, 0, 0, 16, 20, "#818cf8", "#312e81", 2.5);
      highlight(ctx, -5, -8, 5, 3);
      eyes(ctx, 0, -1, 0.9);
      circle(ctx, 0, 11, 3.2, "#e0e7ff", "#4338ca", 1.2);
    },
    19: function (ctx, t) {
      glow(ctx, 0, -6, 32, "rgba(232,121,249,0.45)");
      poly(ctx, [[-8, -8], [-18, -28], [-2, -16], [2, -32], [8, -16], [18, -26], [8, -8]], "#e879f9", "#701a75", 2.2);
      ellipse(ctx, 0, 6, 16, 18, "#f5d0fe", "#701a75", 2.5);
      highlight(ctx, -6, -2, 5, 3);
      eyes(ctx, 0, 4, 0.9);
    },
    20: function (ctx, t) {
      glow(ctx, 0, 2, 28, "rgba(251,146,60,0.35)");
      ellipse(ctx, 0, 6, 18, 16, "#ffedd5", "#9a3412", 2.5);
      poly(ctx, [[-16, -4], [-24, -16], [-10, -8]], "#fdba74", "#9a3412", 1.8);
      poly(ctx, [[16, -4], [24, -16], [10, -8]], "#fdba74", "#9a3412", 1.8);
      highlight(ctx, -6, 0, 5, 3);
      eyes(ctx, 0, 4, 0.9);
      ctx.fillStyle = "#fb923c";
      ctx.fillRect(-12, 18, 7, 6);
      ctx.fillRect(5, 18, 7, 6);
    },
    26: function (ctx, t) {
      glow(ctx, 0, 4, 30, "rgba(248,113,113,0.35)");
      poly(ctx, [[-18, -14], [18, -14], [22, 10], [12, 24], [-12, 24], [-22, 10]], "#64748b", "#0f172a", 2.7);
      poly(ctx, [[-12, -8], [12, -8], [14, 8], [-14, 8]], "#94a3b8", "#334155", 1.6);
      circle(ctx, 0, 8, 6, "#f97316", "#7c2d12", 1.6);
      glow(ctx, 0, 8, 12, "rgba(251,146,60,0.55)");
      eyes(ctx, 0, -4, 0.9);
      ctx.fillStyle = "#cbd5e1";
      ctx.fillRect(-20, 0, 6, 14);
      ctx.fillRect(14, 0, 6, 14);
    },
    29: function (ctx, t) {
      glow(ctx, 0, 2, 30, "rgba(217,119,6,0.4)");
      poly(ctx, [[-16, -14], [16, -14], [20, 10], [10, 22], [-10, 22], [-20, 10]], "#d97706", "#78350f", 2.6);
      ellipse(ctx, 0, 0, 10, 12, "#f59e0b", "#92400e", 1.6);
      ctx.strokeStyle = "#5eead4";
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.arc(-18, -6, 7, 0.2, Math.PI * 1.4);
      ctx.arc(18, -6, 7, Math.PI * 0.6, Math.PI * 1.8);
      ctx.stroke();
      highlight(ctx, -5, -6, 4, 2.5);
      eyes(ctx, 0, -2, 0.9);
      circle(ctx, 0, 10, 3, "#99f6e4", "#0f766e", 1.2);
    }
  };

  function drawCreature(ctx, z, x, y, size, t, flip) {
    const fn = DRAW[z] || DRAW[1];
    ctx.save();
    ctx.translate(x, y);
    const s = size / 72;
    ctx.scale(flip ? -s : s, s);
    fn(ctx, t || 0);
    ctx.restore();
  }

  const FACE_LEFT = { 2: 1, 3: 1, 4: 1, 5: 1, 7: 1, 8: 1, 9: 1, 10: 1, 11: 1, 12: 1, 15: 1, 16: 1, 17: 1, 19: 1, 20: 1 };
  const FACE_RIGHT = { 1: 1, 6: 1 };
  const images = {};

  function preloadSprites() {
    const bundle = window.PQ_SPRITES || {};
    Object.keys(bundle).forEach(function (key) {
      if (images[key]) return;
      const img = new Image();
      img.src = bundle[key];
      images[key] = img;
    });
  }

  function spriteReady(key) {
    const img = images[key];
    return !!(img && img.complete && img.naturalWidth);
  }

  function drawSpriteImage(ctx, key, x, y, size, flip) {
    if (!spriteReady(key)) return false;
    ctx.save();
    ctx.translate(x, y);
    if (flip) ctx.scale(-1, 1);
    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(images[key], -size / 2, -size / 2, size, size);
    ctx.restore();
    return true;
  }

  function drawPortrait(canvas, z, t) {
    const c = canvas.getContext("2d");
    c.clearRect(0, 0, canvas.width, canvas.height);
    if (!drawSpriteImage(c, String(z), canvas.width / 2, canvas.height / 2, canvas.width - 4, false)) {
      c.imageSmoothingEnabled = true;
      drawCreature(c, z, canvas.width / 2, canvas.height / 2 + 4, 58, t || 0, false);
    }
  }

  function allyFlip(z) { return !!FACE_LEFT[z]; }
  function foeFlip(z) { return !!FACE_RIGHT[z]; }

  function tileFloor(ctx, x, y, indoor, checker) {
    if (indoor) {
      ctx.fillStyle = checker ? "#0b1c33" : "#102844";
      ctx.fillRect(x, y, 32, 32);
      ctx.fillStyle = "rgba(154, 212, 255, 0.16)";
      ctx.fillRect(x, y, 32, 2);
      ctx.fillRect(x, y, 2, 32);
      ctx.fillStyle = "rgba(56, 189, 248, 0.08)";
      ctx.fillRect(x + 8, y + 8, 2, 2);
      ctx.fillRect(x + 22, y + 20, 2, 2);
    } else {
      ctx.fillStyle = checker ? "#12351f" : "#184628";
      ctx.fillRect(x, y, 32, 32);
      ctx.fillStyle = "#2f7a45";
      ctx.fillRect(x + 6, y + 18, 3, 3);
      ctx.fillRect(x + 20, y + 10, 2, 2);
    }
  }

  function drawTile(ctx, map, tile, x, y, sx, sy, t, starterChosen, gateCleared) {
    const indoor = map.indoor;
    const checker = (x + y) % 2 === 0;
    if (tile === "#") {
      ctx.fillStyle = "#071525";
      ctx.fillRect(sx, sy, 32, 32);
      ctx.fillStyle = "#123a5c";
      ctx.fillRect(sx, sy, 32, 6);
      ctx.fillStyle = "#04101c";
      ctx.fillRect(sx, sy + 26, 32, 6);
      ctx.fillStyle = "#67e8f9";
      ctx.fillRect(sx + 6, sy + 12, 5, 5);
      ctx.fillRect(sx + 20, sy + 16, 4, 4);
    } else if (tile === "W") {
      tileFloor(ctx, sx, sy, false, checker);
      ctx.fillStyle = "#14532d";
      ctx.fillRect(sx + 14, sy + 20, 4, 12);
      outlined(ctx, function () { ctx.ellipse(sx + 16, sy + 14, 12, 11, 0, 0, Math.PI * 2); }, "#166534", "#052e16", 2);
      ctx.fillStyle = "#22c55e";
      ctx.beginPath();
      ctx.ellipse(sx + 12, sy + 11, 5, 4, 0, 0, Math.PI * 2);
      ctx.fill();
    } else if (tile === "H") {
      ctx.fillStyle = "#9a3412";
      ctx.fillRect(sx, sy, 32, 32);
      ctx.fillStyle = "#c2410c";
      ctx.fillRect(sx, sy, 32, 8);
      ctx.fillStyle = "#7c2d12";
      ctx.fillRect(sx, sy + 26, 32, 6);
      ctx.fillStyle = "#fde68a";
      ctx.fillRect(sx + 6, sy + 12, 8, 8);
      ctx.fillRect(sx + 18, sy + 12, 8, 8);
      ctx.strokeStyle = "#7c2d12";
      ctx.strokeRect(sx + 6, sy + 12, 8, 8);
      ctx.strokeRect(sx + 18, sy + 12, 8, 8);
    } else if (tile === "~") {
      const wave = Math.sin((t + x * 40) / 280);
      ctx.fillStyle = "#0369a1";
      ctx.fillRect(sx, sy, 32, 32);
      ctx.fillStyle = "#0ea5e9";
      ctx.fillRect(sx, sy + 8 + wave * 2, 32, 6);
      ctx.fillStyle = "#7dd3fc";
      ctx.fillRect(sx + 4, sy + 18 - wave * 2, 12, 3);
    } else if (tile === "\"") {
      tileFloor(ctx, sx, sy, false, checker);
      ctx.fillStyle = "#365314";
      for (let i = 0; i < 5; i++) {
        ctx.fillRect(sx + 4 + i * 5, sy + 8 + (i % 2) * 3, 3, 18);
      }
      ctx.fillStyle = "#4d7c0f";
      ctx.fillRect(sx + 6, sy + 6, 2, 8);
    } else if (tile === "=") {
      ctx.fillStyle = "#d6d3d1";
      ctx.fillRect(sx, sy, 32, 32);
      ctx.fillStyle = "#e7e5e4";
      ctx.fillRect(sx, sy, 32, 4);
      ctx.fillStyle = "#a8a29e";
      ctx.fillRect(sx, sy + 15, 32, 2);
    } else if (tile === ",") {
      tileFloor(ctx, sx, sy, false, checker);
    } else if (tile === "B") {
      tileFloor(ctx, sx, sy, true, checker);
      ctx.fillStyle = "#57534e";
      ctx.fillRect(sx + 2, sy + 12, 28, 14);
      ctx.fillStyle = "#a8a29e";
      ctx.fillRect(sx + 3, sy + 13, 26, 4);
      ctx.fillStyle = "#38bdf8";
      ctx.fillRect(sx + 6, sy + 6, 6, 8);
      ctx.fillStyle = "#f472b6";
      ctx.fillRect(sx + 16, sy + 5, 5, 9);
      ctx.fillStyle = "#e0f2fe";
      ctx.fillRect(sx + 7, sy + 7, 4, 3);
    } else if (tile === "T" || tile === "1" || tile === "2" || tile === "3") {
      tileFloor(ctx, sx, sy, true, checker);
      ctx.fillStyle = "#78716c";
      ctx.fillRect(sx, sy + 14, 32, 18);
      ctx.fillStyle = "#d6d3d1";
      ctx.fillRect(sx, sy + 14, 32, 4);
      if ((tile === "1" || tile === "2" || tile === "3") && !starterChosen) {
        const cols = tile === "1" ? "#fb923c" : tile === "2" ? "#38bdf8" : "#4ade80";
        ctx.fillStyle = "#0f172a";
        ctx.fillRect(sx + 9, sy + 4, 14, 16);
        ctx.fillStyle = cols;
        ctx.fillRect(sx + 11, sy + 6, 10, 12);
        ctx.fillStyle = "#f8fafc";
        ctx.fillRect(sx + 13, sy + 8, 6, 3);
      } else {
        ctx.fillStyle = "#38bdf8";
        ctx.fillRect(sx + 8, sy + 6, 6, 9);
        ctx.fillStyle = "#fde68a";
        ctx.fillRect(sx + 18, sy + 7, 7, 8);
      }
    } else if (tile === "R") {
      tileFloor(ctx, sx, sy, indoor, checker);
      const glowOn = Math.floor(t / 220) % 2;
      ctx.fillStyle = "#334155";
      ctx.fillRect(sx + 6, sy + 4, 20, 26);
      ctx.fillStyle = glowOn ? "#22d3ee" : "#67e8f9";
      ctx.fillRect(sx + 9, sy + 8, 14, 16);
      ctx.fillStyle = "#0f172a";
      ctx.fillRect(sx + 13, sy + 13, 6, 6);
    } else if (tile === "D" || tile === "E") {
      tileFloor(ctx, sx, sy, tile === "E" ? false : indoor, checker);
      ctx.fillStyle = "#7c2d12";
      ctx.fillRect(sx + 6, sy + 4, 20, 28);
      ctx.fillStyle = "#fbbf24";
      ctx.fillRect(sx + 20, sy + 16, 3, 3);
    } else if (tile === "G") {
      ctx.fillStyle = "#d6d3d1";
      ctx.fillRect(sx, sy, 32, 32);
      if (!gateCleared) {
        ctx.fillStyle = "#6d28d9";
        ctx.fillRect(sx + 4, sy + 2, 24, 28);
        ctx.fillStyle = "#ddd6fe";
        ctx.fillRect(sx + 12, sy + 10, 8, 8);
        glow(ctx, sx + 16, sy + 14, 12, "rgba(196,181,253,0.55)");
      }
    } else if (tile === "S") {
      tileFloor(ctx, sx, sy, indoor, checker);
      ctx.fillStyle = "#f8fafc";
      ctx.fillRect(sx + 6, sy + 6, 20, 14);
      ctx.fillStyle = "#1e293b";
      ctx.fillRect(sx + 14, sy + 20, 4, 10);
    } else if (tile === "L") {
      tileFloor(ctx, sx, sy, indoor, checker);
      glow(ctx, sx + 16, sy + 16, 14, "rgba(125,211,252,0.7)");
      ctx.fillStyle = "#e0f2fe";
      ctx.fillRect(sx + 14, sy + 6, 4, 8);
      ctx.beginPath();
      ctx.moveTo(sx + 12, sy + 14);
      ctx.lineTo(sx + 20, sy + 14);
      ctx.lineTo(sx + 23, sy + 26);
      ctx.lineTo(sx + 9, sy + 26);
      ctx.closePath();
      ctx.fillStyle = "#7dd3fc";
      ctx.fill();
      ctx.strokeStyle = "#0f172a";
      ctx.lineWidth = 1.4;
      ctx.stroke();
    } else if (tile === "I") {
      tileFloor(ctx, sx, sy, indoor, checker);
      glow(ctx, sx + 16, sy + 16, 15, "rgba(250,204,21,0.72)");
      ctx.fillStyle = "#f59e0b";
      ctx.fillRect(sx + 8, sy + 12, 16, 13);
      ctx.fillStyle = "#fde68a";
      ctx.fillRect(sx + 8, sy + 10, 16, 5);
      ctx.strokeStyle = "#78350f";
      ctx.lineWidth = 1.4;
      ctx.strokeRect(sx + 8, sy + 10, 16, 15);
      ctx.fillStyle = "#fff7ed";
      ctx.fillRect(sx + 14, sy + 15, 4, 6);
    } else {
      tileFloor(ctx, sx, sy, indoor, checker);
    }
  }

  function drawPerson(ctx, kind, dir, frame, x, y) {
    const step = frame ? 1 : 0;
    ctx.save();
    ctx.translate(Math.round(x) - 4, Math.round(y) - 8);
    ctx.scale(1.28, 1.28);
    ctx.imageSmoothingEnabled = false;
    const pal = {
      player: { hair: "#1d4ed8", hairDark: "#1e3a8a", skin: "#f6d7a8", shirt: "#2563eb", shirtDark: "#1e40af", pants: "#1e293b", coat: null, accent: "#f59e0b", pack: "#0f766e", shoe: "#0f172a" },
      teacher: { hair: "#8b5a2b", hairDark: "#6b3f1d", skin: "#f0c7a0", shirt: "#1e3a8a", shirtDark: "#172554", pants: "#1e293b", coat: "#f8fafc", accent: "#f8fafc", pack: null, shoe: "#0f172a" },
      studentA: { hair: "#9a3412", hairDark: "#7c2d12", skin: "#fdba74", shirt: "#ea580c", shirtDark: "#c2410c", pants: "#1e3a8a", coat: null, accent: "#fde68a", pack: "#7c2d12", shoe: "#0f172a" },
      studentB: { hair: "#6d28d9", hairDark: "#5b21b6", skin: "#fde68a", shirt: "#7c3aed", shirtDark: "#6d28d9", pants: "#1e293b", coat: null, accent: "#c4b5fd", pack: "#4c1d95", shoe: "#0f172a" },
      aide: { hair: "#9f1239", hairDark: "#881337", skin: "#fecdd3", shirt: "#e11d48", shirtDark: "#be123c", pants: "#1e293b", coat: "#fff1f2", accent: "#fb7185", pack: null, shoe: "#0f172a" },
      leader: { hair: "#1e3a8a", hairDark: "#0f172a", skin: "#e8d5c4", shirt: "#1e3a8a", shirtDark: "#172554", pants: "#0f172a", coat: "#1e293b", accent: "#38bdf8", pack: null, shoe: "#020617" },
      leader2: { hair: "#1e3a8a", hairDark: "#0f172a", skin: "#e8d5c4", shirt: "#0f766e", shirtDark: "#115e59", pants: "#0f172a", coat: "#134e4a", accent: "#5eead4", pack: null, shoe: "#020617" }
    }[kind] || { hair: "#1e293b", hairDark: "#0f172a", skin: "#f6d7a8", shirt: "#2563eb", shirtDark: "#1e40af", pants: "#1e293b", coat: null, accent: "#f59e0b", pack: null, shoe: "#0f172a" };

    function r(px, py, w, h, c) {
      ctx.fillStyle = c;
      ctx.fillRect(px, py, w, h);
    }

    r(9, 2, 14, 14, "#0f172a");
    r(7, 13, 18, 16, "#0f172a");

    ctx.fillStyle = "rgba(15,23,42,0.28)";
    ctx.beginPath();
    ctx.ellipse(16, 30, 9, 3, 0, 0, Math.PI * 2);
    ctx.fill();

    const leftLift = step && dir !== "up" ? 1 : 0;
    const rightLift = !step && dir !== "up" ? 1 : 0;
    r(10, 22 + leftLift, 5, 7 - leftLift, pal.pants);
    r(17, 22 + rightLift, 5, 7 - rightLift, pal.pants);
    r(10, 28, 5, 2, pal.shoe);
    r(17, 28, 5, 2, pal.shoe);

    if (pal.pack) {
      if (dir === "up") r(10, 14, 12, 9, pal.pack);
      else if (dir === "left") r(20, 15, 6, 9, pal.pack);
      else r(6, 15, 6, 9, pal.pack);
      r(dir === "left" ? 21 : 7, 16, 4, 2, pal.accent);
    }

    if (pal.coat) {
      r(6, 13, 20, kind === "leader" ? 13 : 12, pal.coat);
      r(14, 14, 4, 10, pal.shirt);
      r(4, 15 + step, 4, 8, pal.coat);
      r(24, 15 + (step ? 0 : 1), 4, 8, pal.coat);
      r(4, 22 + step, 4, 2, pal.skin);
      r(24, 22 + (step ? 0 : 1), 4, 2, pal.skin);
      if (kind === "teacher") {
        r(14, 15, 4, 1, "#f8fafc");
        r(14, 17, 4, 1, "#f8fafc");
        r(14, 19, 4, 1, "#f8fafc");
        r(14, 21, 4, 1, "#f8fafc");
      }
      if (kind === "leader" || kind === "leader2") {
        r(7, 13, 18, 2, pal.shirtDark);
        r(15, 16, 3, 3, pal.accent);
      }
    } else {
      r(8, 14, 16, 9, pal.shirt);
      r(8, 14, 16, 2, pal.shirtDark);
      r(5, 16 + step, 4, 6, pal.shirt);
      r(23, 16 + (step ? 0 : 1), 4, 6, pal.shirt);
      r(5, 21 + step, 4, 2, pal.skin);
      r(23, 21 + (step ? 0 : 1), 4, 2, pal.skin);
      if (kind === "player") r(14, 16, 4, 3, pal.accent);
    }

    r(12, 12, 8, 3, pal.skin);
    r(11, 6, 10, 8, pal.skin);
    if (dir === "up") {
      r(10, 4, 12, 10, pal.hair);
      r(11, 3, 10, 3, pal.hairDark);
    } else {
      r(10, 3, 12, 5, pal.hair);
      r(11, 2, 10, 2, pal.hairDark);
      if (dir === "left") r(9, 5, 4, 6, pal.hair);
      if (dir === "right") r(19, 5, 4, 6, pal.hair);
      if (dir === "down") {
        r(10, 5, 3, 4, pal.hair);
        r(19, 5, 3, 4, pal.hair);
      }
      if (kind === "teacher") {
        r(9, 4, 2, 3, pal.hair);
        r(21, 4, 2, 3, pal.hair);
        r(12, 2, 3, 2, pal.hairDark);
        r(17, 2, 3, 2, pal.hair);
      }
    }

    if (dir !== "up") {
      ctx.fillStyle = "#0f172a";
      if (dir === "down") {
        ctx.fillRect(13, 9, 2, 2);
        ctx.fillRect(18, 9, 2, 2);
        ctx.fillStyle = "#fff";
        ctx.fillRect(13, 9, 1, 1);
        ctx.fillRect(18, 9, 1, 1);
      } else if (dir === "left") {
        ctx.fillRect(12, 9, 2, 2);
      } else {
        ctx.fillRect(19, 9, 2, 2);
      }
    }

    ctx.restore();
  }

  preloadSprites();

  window.PQArt = {
    drawCreature: drawCreature,
    drawPortrait: drawPortrait,
    drawTile: drawTile,
    drawPerson: drawPerson,
    preloadSprites: preloadSprites,
    drawSpriteImage: drawSpriteImage,
    spriteReady: spriteReady,
    allyFlip: allyFlip,
    foeFlip: foeFlip,
    images: images
  };
})();
