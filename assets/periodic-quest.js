/* Periodic Quest — Region 1 playable preview.
   Original classroom RPG. No external engine or sprite CDNs. */
(function () {
  "use strict";

  const SAVE_KEY = "periodic-quest-save-v1";
  const TILE = 32;
  const VIEW_W = 20;
  const VIEW_H = 15;
  const CANVAS_W = VIEW_W * TILE;
  const CANVAS_H = VIEW_H * TILE;
  const STEP_MS = 140;

  const TYPE = {
    RM: "Reactive Metals",
    HA: "Halogens",
    NG: "Noble Gases",
    TM: "Transition Metals",
    NM: "Nonmetals",
    ML: "Metalloids",
    RA: "Rare Earth"
  };
  const TYPE_KEYS = ["RM", "HA", "NG", "TM", "NM", "ML", "RA"];

  /* Attacker -> defender multipliers. Noble gases resist most hits. */
  const CHART = {
    RM: { RM: 1, HA: 0.5, NG: 0.5, TM: 1, NM: 2, ML: 2, RA: 1 },
    HA: { RM: 2, HA: 1, NG: 0.5, TM: 2, NM: 1, ML: 1, RA: 1 },
    NG: { RM: 0.5, HA: 0.5, NG: 0.5, TM: 0.5, NM: 0.5, ML: 0.5, RA: 0.5 },
    TM: { RM: 1, HA: 0.5, NG: 0.5, TM: 1, NM: 2, ML: 2, RA: 1 },
    NM: { RM: 2, HA: 0.5, NG: 0.5, TM: 0.5, NM: 1, ML: 1, RA: 2 },
    ML: { RM: 0.5, HA: 1, NG: 2, TM: 0.5, NM: 1, ML: 1, RA: 1 },
    RA: { RM: 1, HA: 1, NG: 2, TM: 2, NM: 0.5, ML: 1, RA: 1 }
  };

  const MOVES = {
    spark: { name: "Spark Kick", type: "RM", power: 40, acc: 100 },
    valence: { name: "Valence Strike", type: "NM", power: 40, acc: 100 },
    snatch: { name: "Electron Snatch", type: "HA", power: 45, acc: 95 },
    bond: { name: "Hydrogen Bond", type: "NM", power: 35, acc: 100 },
    burst: { name: "Exothermic Burst", type: "RM", power: 55, acc: 90 },
    oxide: { name: "Oxide Shield", type: "NM", power: 0, acc: 100, buff: "def" },
    catalyst: { name: "Catalyst Boost", type: "TM", power: 0, acc: 100, buff: "atk" },
    barrier: { name: "Inert Barrier", type: "NG", power: 0, acc: 100, buff: "def" },
    flash: { name: "Neon Flash", type: "NG", power: 30, acc: 100 },
    chill: { name: "Cryo Chill", type: "NG", power: 35, acc: 100 },
    alloy: { name: "Alloy Bash", type: "TM", power: 45, acc: 100 },
    circuit: { name: "Circuit Pulse", type: "ML", power: 40, acc: 100 },
    ionize: { name: "Ion Trail", type: "RA", power: 50, acc: 90 },
    rust: { name: "Oxidation Bite", type: "HA", power: 50, acc: 95 },
    kindle: { name: "Kindle Charge", type: "RM", power: 0, acc: 100, buff: "atk" },
    veil: { name: "Halide Veil", type: "HA", power: 0, acc: 100, buff: "def" },
    lattice: { name: "Lattice Guard", type: "ML", power: 0, acc: 100, buff: "def" },
    surge: { name: "Orbital Surge", type: "RA", power: 0, acc: 100, buff: "atk" }
  };

  const LEARN = {
    RM: ["spark", "kindle", "burst"],
    HA: ["snatch", "veil", "rust"],
    NG: ["flash", "barrier", "chill"],
    TM: ["alloy", "catalyst"],
    NM: ["valence", "oxide", "bond"],
    ML: ["circuit", "lattice"],
    RA: ["ionize", "surge"]
  };

  const SECONDARY_ATTACK = {
    RM: ["burst", "spark"],
    HA: ["rust", "snatch"],
    NG: ["chill", "flash"],
    TM: ["alloy"],
    NM: ["valence", "bond"],
    ML: ["circuit"],
    RA: ["ionize"]
  };

  const SECONDARY_REGION1 = {
    1: "RM", 2: "RA", 3: "ML", 4: "TM", 5: "NM", 6: "ML", 7: "NG", 8: "RM",
    9: "RM", 10: "ML", 11: "HA", 12: "TM", 13: "RM", 14: "NM", 15: "RM", 16: "HA",
    17: "NM", 18: "TM", 19: "NM", 20: "TM", 26: "HA", 29: "ML"
  };

  const SECONDARY_DEFAULT = { TM: "ML", RM: "TM", HA: "NM", NG: "ML", NM: "HA", ML: "NM", RA: "TM" };

  const PT_RAW = [
    [1, "H", "Hydrogen", "NM", 1], [2, "He", "Helium", "NG", 1],
    [3, "Li", "Lithium", "RM", 2], [4, "Be", "Beryllium", "RM", 2],
    [5, "B", "Boron", "ML", 2], [6, "C", "Carbon", "NM", 2],
    [7, "N", "Nitrogen", "NM", 2], [8, "O", "Oxygen", "NM", 2],
    [9, "F", "Fluorine", "HA", 2], [10, "Ne", "Neon", "NG", 2],
    [11, "Na", "Sodium", "RM", 3], [12, "Mg", "Magnesium", "RM", 3],
    [13, "Al", "Aluminum", "TM", 3], [14, "Si", "Silicon", "ML", 3],
    [15, "P", "Phosphorus", "NM", 3], [16, "S", "Sulfur", "NM", 3],
    [17, "Cl", "Chlorine", "HA", 3], [18, "Ar", "Argon", "NG", 3],
    [19, "K", "Potassium", "RM", 4], [20, "Ca", "Calcium", "RM", 4],
    [21, "Sc", "Scandium", "TM", 4], [22, "Ti", "Titanium", "TM", 4],
    [23, "V", "Vanadium", "TM", 4], [24, "Cr", "Chromium", "TM", 4],
    [25, "Mn", "Manganese", "TM", 4], [26, "Fe", "Iron", "TM", 4],
    [27, "Co", "Cobalt", "TM", 4], [28, "Ni", "Nickel", "TM", 4],
    [29, "Cu", "Copper", "TM", 4], [30, "Zn", "Zinc", "TM", 4],
    [31, "Ga", "Gallium", "TM", 4], [32, "Ge", "Germanium", "ML", 4],
    [33, "As", "Arsenic", "ML", 4], [34, "Se", "Selenium", "NM", 4],
    [35, "Br", "Bromine", "HA", 4], [36, "Kr", "Krypton", "NG", 4],
    [37, "Rb", "Rubidium", "RM", 5], [38, "Sr", "Strontium", "RM", 5],
    [39, "Y", "Yttrium", "TM", 5], [40, "Zr", "Zirconium", "TM", 5],
    [41, "Nb", "Niobium", "TM", 5], [42, "Mo", "Molybdenum", "TM", 5],
    [43, "Tc", "Technetium", "TM", 5], [44, "Ru", "Ruthenium", "TM", 5],
    [45, "Rh", "Rhodium", "TM", 5], [46, "Pd", "Palladium", "TM", 5],
    [47, "Ag", "Silver", "TM", 5], [48, "Cd", "Cadmium", "TM", 5],
    [49, "In", "Indium", "TM", 5], [50, "Sn", "Tin", "TM", 5],
    [51, "Sb", "Antimony", "ML", 5], [52, "Te", "Tellurium", "ML", 5],
    [53, "I", "Iodine", "HA", 5], [54, "Xe", "Xenon", "NG", 5],
    [55, "Cs", "Cesium", "RM", 6], [56, "Ba", "Barium", "RM", 6],
    [57, "La", "Lanthanum", "RA", 6], [58, "Ce", "Cerium", "RA", 6],
    [59, "Pr", "Praseodymium", "RA", 6], [60, "Nd", "Neodymium", "RA", 6],
    [61, "Pm", "Promethium", "RA", 6], [62, "Sm", "Samarium", "RA", 6],
    [63, "Eu", "Europium", "RA", 6], [64, "Gd", "Gadolinium", "RA", 6],
    [65, "Tb", "Terbium", "RA", 6], [66, "Dy", "Dysprosium", "RA", 6],
    [67, "Ho", "Holmium", "RA", 6], [68, "Er", "Erbium", "RA", 6],
    [69, "Tm", "Thulium", "RA", 6], [70, "Yb", "Ytterbium", "RA", 6],
    [71, "Lu", "Lutetium", "RA", 6], [72, "Hf", "Hafnium", "TM", 6],
    [73, "Ta", "Tantalum", "TM", 6], [74, "W", "Tungsten", "TM", 6],
    [75, "Re", "Rhenium", "TM", 6], [76, "Os", "Osmium", "TM", 6],
    [77, "Ir", "Iridium", "TM", 6], [78, "Pt", "Platinum", "TM", 6],
    [79, "Au", "Gold", "TM", 6], [80, "Hg", "Mercury", "TM", 6],
    [81, "Tl", "Thallium", "TM", 6], [82, "Pb", "Lead", "TM", 6],
    [83, "Bi", "Bismuth", "TM", 6], [84, "Po", "Polonium", "ML", 6],
    [85, "At", "Astatine", "HA", 6], [86, "Rn", "Radon", "NG", 6],
    [87, "Fr", "Francium", "RM", 7], [88, "Ra", "Radium", "RM", 7],
    [89, "Ac", "Actinium", "RA", 7], [90, "Th", "Thorium", "RA", 7],
    [91, "Pa", "Protactinium", "RA", 7], [92, "U", "Uranium", "RA", 7],
    [93, "Np", "Neptunium", "RA", 7], [94, "Pu", "Plutonium", "RA", 7],
    [95, "Am", "Americium", "RA", 7], [96, "Cm", "Curium", "RA", 7],
    [97, "Bk", "Berkelium", "RA", 7], [98, "Cf", "Californium", "RA", 7],
    [99, "Es", "Einsteinium", "RA", 7], [100, "Fm", "Fermium", "RA", 7],
    [101, "Md", "Mendelevium", "RA", 7], [102, "No", "Nobelium", "RA", 7],
    [103, "Lr", "Lawrencium", "RA", 7], [104, "Rf", "Rutherfordium", "TM", 7],
    [105, "Db", "Dubnium", "TM", 7], [106, "Sg", "Seaborgium", "TM", 7],
    [107, "Bh", "Bohrium", "TM", 7], [108, "Hs", "Hassium", "TM", 7],
    [109, "Mt", "Meitnerium", "TM", 7], [110, "Ds", "Darmstadtium", "TM", 7],
    [111, "Rg", "Roentgenium", "TM", 7], [112, "Cn", "Copernicium", "TM", 7],
    [113, "Nh", "Nihonium", "TM", 7], [114, "Fl", "Flerovium", "TM", 7],
    [115, "Mc", "Moscovium", "TM", 7], [116, "Lv", "Livermorium", "TM", 7],
    [117, "Ts", "Tennessine", "HA", 7], [118, "Og", "Oganesson", "NG", 7]
  ];

  const REGION1 = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 26, 29];

  const GLASSWARE_KEYS = ["beaker", "graduated_cylinder", "erlenmeyer_flask", "volumetric_flask"];
  const GLASSWARE = {
    beaker: {
      name: "Beaker",
      article: "a",
      rate: 1.0,
      rateLabel: "1.0x",
      svg: "<svg viewBox=\"0 0 32 32\" aria-hidden=\"true\"><path d=\"M8 6h16l-1.2 3H9.2L8 6zm1.4 4.2h13.2L24 26.5A2 2 0 0 1 22 28H10a2 2 0 0 1-2-1.5L9.4 10.2z\" fill=\"#dbeafe\" stroke=\"#1e3a8a\" stroke-width=\"1.4\"/><path d=\"M10.2 16h11.6\" stroke=\"#38bdf8\" stroke-width=\"1.2\"/><path d=\"M11 8.5h10\" stroke=\"#93c5fd\" stroke-width=\"1\"/></svg>"
    },
    graduated_cylinder: {
      name: "Graduated Cylinder",
      article: "a",
      rate: 1.4,
      rateLabel: "1.4x",
      svg: "<svg viewBox=\"0 0 32 32\" aria-hidden=\"true\"><rect x=\"12\" y=\"4\" width=\"8\" height=\"22\" rx=\"1.4\" fill=\"#e0f2fe\" stroke=\"#1e3a8a\" stroke-width=\"1.4\"/><rect x=\"10\" y=\"26\" width=\"12\" height=\"2.4\" rx=\"0.6\" fill=\"#1e3a8a\"/><path d=\"M13.2 8h3.2M13.2 11.5h4.4M13.2 15h3.2M13.2 18.5h4.4M13.2 22h3.2\" stroke=\"#0369a1\" stroke-width=\"1\"/></svg>"
    },
    erlenmeyer_flask: {
      name: "Erlenmeyer Flask",
      article: "an",
      rate: 1.8,
      rateLabel: "1.8x",
      svg: "<svg viewBox=\"0 0 32 32\" aria-hidden=\"true\"><path d=\"M13 4h6v7.2L25.5 26A2 2 0 0 1 23.7 28H8.3A2 2 0 0 1 6.5 26L13 11.2V4z\" fill=\"#dcfce7\" stroke=\"#14532d\" stroke-width=\"1.4\"/><path d=\"M12.2 4h7.6\" stroke=\"#14532d\" stroke-width=\"1.6\"/><path d=\"M10.4 20.5h11.2\" stroke=\"#22c55e\" stroke-width=\"1.2\"/></svg>"
    },
    volumetric_flask: {
      name: "Volumetric Flask",
      article: "a",
      rate: 2.6,
      rateLabel: "2.6x",
      svg: "<svg viewBox=\"0 0 32 32\" aria-hidden=\"true\"><path d=\"M14 3.5h4v9.2c3.8 1.4 6.2 4.6 6.2 8.3A8.2 8.2 0 0 1 16 29a8.2 8.2 0 0 1-8.2-8c0-3.7 2.4-6.9 6.2-8.3V3.5z\" fill=\"#fef3c7\" stroke=\"#92400e\" stroke-width=\"1.4\"/><path d=\"M13.2 3.5h5.6\" stroke=\"#92400e\" stroke-width=\"1.6\"/><path d=\"M14 12.2h4\" stroke=\"#d97706\" stroke-width=\"1.3\"/><circle cx=\"16\" cy=\"21.5\" r=\"3.4\" fill=\"#fde68a\"/></svg>"
    }
  };

  const FACTS = {
    1: "Hydrogen is the lightest element and the most abundant atom in the universe.",
    2: "Helium is a noble gas with a full outer shell, so it rarely forms compounds.",
    3: "Lithium is the lightest metal and reacts with water to make hydrogen gas.",
    4: "Beryllium is a hard, lightweight alkaline-earth metal used in aerospace alloys.",
    5: "Boron is a metalloid; borax and borosilicate glass both depend on it.",
    6: "Carbon forms more compounds than any other element because it bonds in chains and rings.",
    7: "Nitrogen makes up about 78% of Earth's atmosphere and is locked in a strong triple bond.",
    8: "Oxygen is highly electronegative and supports combustion and respiration.",
    9: "Fluorine is the most electronegative element and the most reactive nonmetal.",
    10: "Neon is a noble gas whose excited atoms glow red-orange in discharge tubes.",
    11: "Sodium is a soft alkali metal that reacts vigorously with water.",
    12: "Magnesium burns with a bright white flame and is essential in chlorophyll.",
    13: "Aluminum is a lightweight metal protected by a thin oxide coating.",
    14: "Silicon is a metalloid and the backbone of rocks, glass, and computer chips.",
    15: "Phosphorus is essential in DNA, ATP, and fertilizers.",
    16: "Sulfur is a yellow nonmetal found in proteins, volcanoes, and sulfuric acid.",
    17: "Chlorine is a halogen used to disinfect water and form table salt with sodium.",
    18: "Argon is the most abundant noble gas in air and is used in welding shields.",
    19: "Potassium is an alkali metal that is vital for nerve signals in living cells.",
    20: "Calcium is an alkaline-earth metal found in bones, shells, and limestone.",
    26: "Iron is a transition metal that rusts in moist air and carries oxygen in hemoglobin.",
    29: "Copper is a reddish transition metal prized for electrical wiring and pipes."
  };

  /* Approximate classroom values used only to shape battle stats. */
  const PROPS = {
    1: { rad: 53, en: 2.2, ie: 1312, mass: 1 },
    2: { rad: 31, en: 0, ie: 2372, mass: 4 },
    3: { rad: 167, en: 0.98, ie: 520, mass: 7 },
    4: { rad: 112, en: 1.57, ie: 900, mass: 9 },
    5: { rad: 87, en: 2.04, ie: 801, mass: 11 },
    6: { rad: 67, en: 2.55, ie: 1086, mass: 12 },
    7: { rad: 56, en: 3.04, ie: 1402, mass: 14 },
    8: { rad: 48, en: 3.44, ie: 1314, mass: 16 },
    9: { rad: 42, en: 3.98, ie: 1681, mass: 19 },
    10: { rad: 38, en: 0, ie: 2081, mass: 20 },
    11: { rad: 190, en: 0.93, ie: 496, mass: 23 },
    12: { rad: 145, en: 1.31, ie: 738, mass: 24 },
    13: { rad: 118, en: 1.61, ie: 578, mass: 27 },
    14: { rad: 111, en: 1.9, ie: 786, mass: 28 },
    15: { rad: 98, en: 2.19, ie: 1012, mass: 31 },
    16: { rad: 88, en: 2.58, ie: 1000, mass: 32 },
    17: { rad: 79, en: 3.16, ie: 1251, mass: 35 },
    18: { rad: 71, en: 0, ie: 1521, mass: 40 },
    19: { rad: 243, en: 0.82, ie: 419, mass: 39 },
    20: { rad: 194, en: 1.0, ie: 590, mass: 40 },
    26: { rad: 156, en: 1.83, ie: 762, mass: 56 },
    29: { rad: 145, en: 1.9, ie: 745, mass: 64 }
  };

  const PALETTES = {
    1: ["#f8fafc", "#38bdf8", "#0ea5e9", "#082f49"],
    2: ["#fef9c3", "#fde047", "#eab308", "#713f12"],
    3: ["#fecaca", "#f87171", "#dc2626", "#7f1d1d"],
    4: ["#d9f99d", "#84cc16", "#4d7c0f", "#365314"],
    5: ["#e9d5ff", "#a78bfa", "#7c3aed", "#4c1d95"],
    6: ["#e5e7eb", "#6b7280", "#374151", "#111827"],
    7: ["#bfdbfe", "#60a5fa", "#2563eb", "#1e3a8a"],
    8: ["#fecdd3", "#fb7185", "#e11d48", "#881337"],
    9: ["#fef08a", "#facc15", "#ca8a04", "#713f12"],
    10: ["#fbcfe8", "#f472b6", "#db2777", "#831843"],
    11: ["#fed7aa", "#fb923c", "#ea580c", "#7c2d12"],
    12: ["#d1fae5", "#34d399", "#059669", "#064e3b"],
    13: ["#e2e8f0", "#94a3b8", "#64748b", "#1e293b"],
    14: ["#ddd6fe", "#818cf8", "#4f46e5", "#312e81"],
    15: ["#fde68a", "#f59e0b", "#d97706", "#78350f"],
    16: ["#fef08a", "#eab308", "#a16207", "#422006"],
    17: ["#bbf7d0", "#4ade80", "#16a34a", "#14532d"],
    18: ["#e0e7ff", "#818cf8", "#6366f1", "#312e81"],
    19: ["#f5d0fe", "#e879f9", "#c026d3", "#701a75"],
    20: ["#ffedd5", "#fdba74", "#f97316", "#9a3412"],
    26: ["#fecaca", "#b91c1c", "#7f1d1d", "#450a0a"],
    29: ["#fed7aa", "#d97706", "#b45309", "#78350f"]
  };

  const ELEMENTS = [null];
  PT_RAW.forEach(function (row) {
    ELEMENTS[row[0]] = {
      z: row[0],
      symbol: row[1],
      name: row[2],
      type: row[3],
      secondaryType: SECONDARY_REGION1[row[0]] || SECONDARY_DEFAULT[row[3]] || "NM",
      period: row[4],
      region1: REGION1.indexOf(row[0]) !== -1
    };
  });

  const canvas = document.getElementById("pq-canvas");
  canvas.width = CANVAS_W;
  canvas.height = CANVAS_H;
  const ctx = canvas.getContext("2d");
  ctx.imageSmoothingEnabled = true;

  const ui = {
    title: document.getElementById("pq-title"),
    dialogue: document.getElementById("pq-dialogue"),
    dialogueText: document.getElementById("pq-dialogue-text"),
    dialoguePortrait: document.getElementById("pq-dialogue-portrait"),
    starter: document.getElementById("pq-starter"),
    battle: document.getElementById("pq-battle"),
    battleLog: document.getElementById("pq-battle-log"),
    battleMenu: document.getElementById("pq-battle-menu"),
    throwPreview: document.getElementById("pq-throw-preview"),
    menuInv: document.getElementById("pq-menu-inv"),
    foeHp: document.getElementById("pq-foe-hp"),
    allyHp: document.getElementById("pq-ally-hp"),
    menu: document.getElementById("pq-menu"),
    index: document.getElementById("pq-index"),
    indexGrid: document.getElementById("pq-index-grid"),
    lanthanides: document.getElementById("pq-lanthanides"),
    actinides: document.getElementById("pq-actinides"),
    detail: document.getElementById("pq-detail"),
    party: document.getElementById("pq-party"),
    partyList: document.getElementById("pq-party-list"),
    partyBox: document.getElementById("pq-party-box"),
    boxList: document.getElementById("pq-box-list"),
    partyDetail: document.getElementById("pq-party-detail"),
    chart: document.getElementById("pq-chart"),
    puzzle: document.getElementById("pq-puzzle"),
    puzzleText: document.getElementById("pq-puzzle-text"),
    puzzleChoices: document.getElementById("pq-puzzle-choices"),
    save: document.getElementById("pq-save"),
    saveCode: document.getElementById("pq-save-code"),
    status: document.getElementById("pq-status")
  };

  const keys = {};
  const touch = { up: false, down: false, left: false, right: false, a: false, b: false };
  let lastTime = 0;
  let animT = 0;
  let mode = "title";
  let game = null;
  let moving = null;
  let dialogueQueue = [];
  let dialogueAfter = null;
  let battle = null;
  let puzzleIndex = 0;
  let puzzleCorrect = 0;
  let flash = 0;
  let particles = [];
  let pendingA = false;
  let pendingB = false;
  let pendingMenu = false;
  let dialoguePortrait = null;

  function clone(obj) { return JSON.parse(JSON.stringify(obj)); }

  function emptyGlassware() {
    return { beaker: 0, graduated_cylinder: 0, erlenmeyer_flask: 0, volumetric_flask: 0 };
  }

  function totalGlassware() {
    if (!game || !game.inventory || !game.inventory.glassware) return 0;
    return GLASSWARE_KEYS.reduce(function (sum, key) {
      return sum + (game.inventory.glassware[key] || 0);
    }, 0);
  }

  function glasswareSummary() {
    if (!game || !game.inventory || !game.inventory.glassware) return "Lab Glassware: none yet";
    return "Lab Glassware · " + GLASSWARE_KEYS.map(function (key) {
      return GLASSWARE[key].name + " " + (game.inventory.glassware[key] || 0);
    }).join(" · ");
  }

  function normalizeSave(data) {
    if (!data.flags) data.flags = {};
    if (!data.inventory) data.inventory = {};
    const next = emptyGlassware();
    if (data.inventory.glassware && typeof data.inventory.glassware === "object") {
      GLASSWARE_KEYS.forEach(function (key) {
        next[key] = Math.max(0, parseInt(data.inventory.glassware[key], 10) || 0);
      });
    } else if (typeof data.inventory.capsules === "number") {
      next.beaker = Math.max(0, data.inventory.capsules | 0);
    }
    data.inventory.glassware = next;
    delete data.inventory.capsules;
    migratePartyMoves(data);
    return data;
  }

  function firstUnused(ids, used) {
    for (let i = 0; i < ids.length; i++) {
      if (used.indexOf(ids[i]) === -1) return ids[i];
    }
    return null;
  }

  function movesFor(z, level) {
    const el = ELEMENTS[z];
    if (!el) return [];
    const primary = LEARN[el.type] || LEARN.NM;
    const moves = [];
    if (primary[0]) moves.push(primary[0]);
    if (primary[1] && moves.indexOf(primary[1]) === -1) moves.push(primary[1]);
    const secondary = firstUnused(SECONDARY_ATTACK[el.secondaryType] || SECONDARY_ATTACK.NM, moves);
    if (secondary) moves.push(secondary);
    if (level >= 8) {
      const fourth = firstUnused(primary, moves) ||
        firstUnused(SECONDARY_ATTACK[el.secondaryType] || [], moves) ||
        firstUnused(["oxide", "catalyst", "barrier", "bond"], moves);
      if (fourth) moves.push(fourth);
    }
    return moves;
  }

  function migrateCreature(mon) {
    if (!mon || !ELEMENTS[mon.z]) return;
    mon.moves = movesFor(mon.z, mon.level || 1);
  }

  function migratePartyMoves(data) {
    (data.party || []).forEach(migrateCreature);
    (data.box || []).forEach(migrateCreature);
  }

  function restoreWorldFlags() {
    if (!game) return;
    setTile(MAPS.route1.tiles, 18, 10, game.flags.routeFlaskTaken ? "=" : "L");
  }

  function defaultSave() {
    return {
      version: 1,
      player: { map: "lab", x: 10, y: 10, dir: "up", name: "Student" },
      flags: {
        introDone: false,
        starter: 0,
        capsulesGiven: false,
        glasswareGiven: false,
        gradGiven: false,
        flasksGiven: false,
        gymFlaskGiven: false,
        routeFlaskTaken: false,
        gateCleared: false,
        gymWon: false,
        firstWild: false,
        healedOnce: false
      },
      party: [],
      box: [],
      inventory: { glassware: emptyGlassware() },
      index: { seen: [], caught: [] },
      badges: [false, false, false, false, false, false, false, false, false],
      lastHeal: { map: "lab", x: 10, y: 10 }
    };
  }

  function markSeen(z) {
    if (game.index.seen.indexOf(z) === -1) game.index.seen.push(z);
  }
  function markCaught(z) {
    markSeen(z);
    if (game.index.caught.indexOf(z) === -1) game.index.caught.push(z);
  }

  function baseStats(z) {
    const p = PROPS[z] || { rad: 100, en: 1.5, ie: 800, mass: 20 };
    const el = ELEMENTS[z];
    let hp = 28 + Math.round(p.mass / 3) + (el.type === "NG" ? 14 : 0) + (el.type === "TM" ? 8 : 0);
    let atk = 10 + Math.round((4 - Math.min(p.en || 1, 4)) * 4) + Math.round((900 - Math.min(p.ie, 900)) / 80);
    let def = 8 + Math.round(p.ie / 180) + (el.type === "NG" ? 8 : 0) + (el.type === "TM" ? 4 : 0);
    let spd = 8 + Math.round((220 - Math.min(p.rad, 220)) / 18) + (el.type === "RM" ? 3 : 0);
    if (el.type === "NG") atk = Math.max(6, atk - 6);
    if (el.type === "HA") atk += 3;
    if (z === 11) { atk += 4; spd += 4; }
    if (z === 8) { hp += 2; atk += 1; def += 1; spd += 1; }
    if (z === 17) { atk += 5; }
    if (z === 1) { spd += 6; hp -= 4; }
    return { hp: hp, atk: atk, def: def, spd: spd };
  }

  function statsAt(z, level) {
    const b = baseStats(z);
    return {
      maxHp: b.hp + level * 3,
      atk: b.atk + Math.floor(level * 1.4),
      def: b.def + Math.floor(level * 1.2),
      spd: b.spd + Math.floor(level * 1.1)
    };
  }

  function makeCreature(z, level) {
    const st = statsAt(z, level);
    return {
      id: "c" + z + "-" + Math.random().toString(36).slice(2, 8),
      z: z,
      level: level,
      xp: 0,
      hp: st.maxHp,
      maxHp: st.maxHp,
      moves: movesFor(z, level)
    };
  }

  function refreshStats(mon) {
    const st = statsAt(mon.z, mon.level);
    const ratio = mon.maxHp ? mon.hp / mon.maxHp : 1;
    mon.maxHp = st.maxHp;
    mon.hp = Math.max(1, Math.round(st.maxHp * ratio));
    mon.moves = movesFor(mon.z, mon.level);
  }

  function xpNeed(level) { return 12 + level * 8; }

  function gainXp(mon, amount) {
    const notes = [];
    mon.xp += amount;
    while (mon.xp >= xpNeed(mon.level) && mon.level < 30) {
      mon.xp -= xpNeed(mon.level);
      mon.level += 1;
      refreshStats(mon);
      mon.hp = mon.maxHp;
      notes.push(ELEMENTS[mon.z].name + " grew to Lv " + mon.level + "!");
    }
    return notes;
  }

  /* ---------- maps ---------- */
  function fill(w, h, ch) {
    const rows = [];
    for (let y = 0; y < h; y++) rows.push(ch.repeat(w));
    return rows;
  }
  function setTile(rows, x, y, ch) {
    rows[y] = rows[y].substring(0, x) + ch + rows[y].substring(x + 1);
  }
  function rect(rows, x, y, w, h, ch) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) setTile(rows, x + i, y + j, ch);
  }

  function buildLab() {
    const rows = fill(20, 15, ".");
    rect(rows, 0, 0, 20, 1, "#");
    rect(rows, 0, 14, 20, 1, "#");
    rect(rows, 0, 0, 1, 15, "#");
    rect(rows, 19, 0, 1, 15, "#");
    rect(rows, 2, 2, 4, 2, "B");
    rect(rows, 14, 2, 4, 2, "B");
    rect(rows, 6, 5, 8, 1, "T");
    setTile(rows, 8, 5, "1");
    setTile(rows, 10, 5, "2");
    setTile(rows, 12, 5, "3");
    setTile(rows, 3, 8, "R");
    setTile(rows, 9, 13, "D");
    setTile(rows, 10, 13, "D");
    return {
      id: "lab",
      name: "Mr. Carneal's Lab",
      w: 20, h: 15, tiles: rows, indoor: true,
      warps: [{ x: 9, y: 13, to: "town", tx: 11, ty: 6, dir: "down" }, { x: 10, y: 13, to: "town", tx: 12, ty: 6, dir: "down" }],
      npcs: [{ id: "carneal", name: "Mr. Carneal", x: 10, y: 8, pal: "teacher" }]
    };
  }

  function buildTown() {
    const rows = fill(24, 18, ",");
    rect(rows, 0, 0, 24, 1, "W");
    rect(rows, 0, 17, 24, 1, "W");
    rect(rows, 0, 0, 1, 18, "W");
    rect(rows, 23, 0, 1, 18, "W");
    rect(rows, 8, 2, 8, 4, "H");
    setTile(rows, 11, 5, "D");
    setTile(rows, 12, 5, "D");
    rect(rows, 3, 8, 5, 4, "H");
    rect(rows, 16, 9, 5, 4, "H");
    rect(rows, 10, 6, 4, 10, "=");
    rect(rows, 4, 12, 16, 2, "=");
    setTile(rows, 6, 13, "R");
    setTile(rows, 18, 13, "S");
    rect(rows, 20, 12, 3, 2, "=");
    setTile(rows, 22, 12, "E");
    setTile(rows, 22, 13, "E");
    return {
      id: "town",
      name: "Element Town",
      w: 24, h: 18, tiles: rows, indoor: false,
      warps: [
        { x: 11, y: 5, to: "lab", tx: 9, ty: 12, dir: "up" },
        { x: 12, y: 5, to: "lab", tx: 10, ty: 12, dir: "up" },
        { x: 22, y: 12, to: "route1", tx: 2, ty: 10, dir: "right" },
        { x: 22, y: 13, to: "route1", tx: 2, ty: 11, dir: "right" }
      ],
      npcs: [
        { id: "maya", name: "Maya", x: 8, y: 12, pal: "studentA", lines: ["Reactive metals share their valence electrons easily.", "That makes sodium speedy and eager to react!"] },
        { id: "leo", name: "Leo", x: 15, y: 14, pal: "studentB", lines: ["Halogens grab electrons. They are strong against metals.", "Noble gases mostly ignore everyone. Bring a metalloid!"] },
        { id: "nurse", name: "Recharger Aide", x: 6, y: 12, pal: "aide", heal: true, lines: ["Town Recharger ready. Your team is fully restored!"] },
        { id: "labtech", name: "Lab Tech", x: 18, y: 12, pal: "aide", labtech: true }
      ]
    };
  }

  function buildRoute() {
    const rows = fill(32, 22, ",");
    rect(rows, 0, 0, 32, 1, "W");
    rect(rows, 0, 21, 32, 1, "W");
    rect(rows, 0, 0, 1, 22, "W");
    rect(rows, 31, 0, 1, 22, "W");
    rect(rows, 1, 9, 30, 3, "=");
    rect(rows, 4, 4, 6, 4, "\"");
    rect(rows, 12, 13, 7, 4, "\"");
    rect(rows, 20, 4, 6, 4, "\"");
    rect(rows, 14, 3, 3, 3, "~");
    setTile(rows, 1, 10, "E");
    setTile(rows, 1, 11, "E");
    setTile(rows, 24, 10, "G");
    setTile(rows, 24, 11, "G");
    rect(rows, 26, 7, 4, 5, "H");
    setTile(rows, 27, 11, "D");
    setTile(rows, 28, 11, "D");
    setTile(rows, 22, 8, "S");
    setTile(rows, 18, 10, "L");
    return {
      id: "route1",
      name: "Route 1: Atomic Trail",
      w: 32, h: 22, tiles: rows, indoor: false,
      warps: [
        { x: 1, y: 10, to: "town", tx: 21, ty: 12, dir: "left" },
        { x: 1, y: 11, to: "town", tx: 21, ty: 13, dir: "left" },
        { x: 27, y: 11, to: "gym", tx: 9, ty: 12, dir: "up", needGate: true },
        { x: 28, y: 11, to: "gym", tx: 10, ty: 12, dir: "up", needGate: true }
      ],
      npcs: [
        { id: "guide", name: "Trail Guide", x: 6, y: 12, pal: "studentA", lines: ["Hydrogen likes the grass just outside town.", "Weaken a wild element, then open Glassware and throw a Beaker or better flask."] }
      ],
      encounters: true
    };
  }

  function buildGym() {
    const rows = fill(20, 15, ".");
    rect(rows, 0, 0, 20, 1, "#");
    rect(rows, 0, 14, 20, 1, "#");
    rect(rows, 0, 0, 1, 15, "#");
    rect(rows, 19, 0, 1, 15, "#");
    rect(rows, 4, 3, 12, 1, "T");
    setTile(rows, 9, 13, "D");
    setTile(rows, 10, 13, "D");
    setTile(rows, 16, 4, "S");
    return {
      id: "gym",
      name: "Lab Gym 1: Atomic Lab",
      w: 20, h: 15, tiles: rows, indoor: true,
      warps: [
        { x: 9, y: 13, to: "route1", tx: 27, ty: 12, dir: "down" },
        { x: 10, y: 13, to: "route1", tx: 28, ty: 12, dir: "down" }
      ],
      npcs: [
        { id: "bohr", name: "Leader Bohr", x: 10, y: 4, pal: "leader", leader: true },
        { id: "tease", name: "Lab Aide", x: 15, y: 8, pal: "aide", tease: true }
      ]
    };
  }

  const MAPS = { lab: buildLab(), town: buildTown(), route1: buildRoute(), gym: buildGym() };

  const PUZZLES = [
    {
      q: "Sodium has 11 electrons. Which ground-state configuration is correct?",
      choices: ["1s2 2s2 2p6 3s1", "1s2 2s2 2p6 3s2", "1s2 2s2 2p5 3s2", "1s2 2s2 2p6 2s1"],
      a: 0
    },
    {
      q: "Which atom is larger: sodium or chlorine?",
      choices: ["Sodium, because it has fewer protons pulling the same shell", "Chlorine, because it has more electrons", "They are the same size", "Chlorine, because it is a halogen"],
      a: 0
    },
    {
      q: "How many protons are in an oxygen atom?",
      choices: ["6", "8", "16", "2"],
      a: 1
    }
  ];

  function tileAt(map, x, y) {
    if (x < 0 || y < 0 || x >= map.w || y >= map.h) return "#";
    return map.tiles[y][x];
  }

  function blocked(map, x, y) {
    const t = tileAt(map, x, y);
    if ("#WHTBR123~G".indexOf(t) !== -1) {
      if (t === "G" && game.flags.gateCleared) return false;
      return true;
    }
    for (let i = 0; i < map.npcs.length; i++) {
      if (map.npcs[i].x === x && map.npcs[i].y === y) return true;
    }
    return false;
  }

  function warpAt(map, x, y) {
    for (let i = 0; i < map.warps.length; i++) {
      if (map.warps[i].x === x && map.warps[i].y === y) return map.warps[i];
    }
    return null;
  }

  /* ---------- drawing ---------- */
  function px(x, y, c, s) {
    ctx.fillStyle = c;
    ctx.fillRect(x, y, s || 1, s || 1);
  }

  function drawTile(map, x, y, sx, sy) {
    window.PQArt.drawTile(ctx, map, tileAt(map, x, y), x, y, sx, sy, animT, !!(game && game.flags.starter), !!(game && game.flags.gateCleared));
  }

  function camera() {
    const map = MAPS[game.player.map];
    let cx = game.player.x * TILE + TILE / 2 - CANVAS_W / 2;
    let cy = game.player.y * TILE + TILE / 2 - CANVAS_H / 2;
    if (moving) {
      cx = moving.px + TILE / 2 - CANVAS_W / 2;
      cy = moving.py + TILE / 2 - CANVAS_H / 2;
    }
    cx = Math.max(0, Math.min(cx, map.w * TILE - CANVAS_W));
    cy = Math.max(0, Math.min(cy, map.h * TILE - CANVAS_H));
    if (map.w * TILE < CANVAS_W) cx = (map.w * TILE - CANVAS_W) / 2;
    if (map.h * TILE < CANVAS_H) cy = (map.h * TILE - CANVAS_H) / 2;
    return { x: Math.round(cx), y: Math.round(cy) };
  }

  function drawWorld() {
    const map = MAPS[game.player.map];
    const cam = camera();
    ctx.fillStyle = "#071018";
    ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);
    const x0 = Math.floor(cam.x / TILE) - 1;
    const y0 = Math.floor(cam.y / TILE) - 1;
    for (let y = y0; y < y0 + VIEW_H + 2; y++) {
      for (let x = x0; x < x0 + VIEW_W + 2; x++) {
        drawTile(map, x, y, x * TILE - cam.x, y * TILE - cam.y);
      }
    }
    map.npcs.forEach(function (npc) {
      const idle = Math.floor(animT / 420 + npc.x) % 2;
      window.PQArt.drawPerson(ctx, npc.pal === "teacher" ? "teacher" : npc.pal, "down", idle, npc.x * TILE - cam.x, npc.y * TILE - cam.y);
    });
    let pxp = game.player.x * TILE;
    let pyp = game.player.y * TILE;
    let frame = 0;
    if (moving) {
      pxp = moving.px;
      pyp = moving.py;
      frame = Math.floor(animT / 90) % 2;
    }
    const dir = (moving && moving.dir) || game.player.dir;
    window.PQArt.drawPerson(ctx, "player", dir, frame, Math.round(pxp - cam.x), Math.round(pyp - cam.y));
    particles.forEach(function (p) {
      ctx.globalAlpha = p.life;
      px(p.x - cam.x, p.y - cam.y, "#fef3c7", 3);
      ctx.globalAlpha = 1;
    });
    ctx.fillStyle = "rgba(15,23,42,0.72)";
    ctx.fillRect(0, 0, CANVAS_W, 22);
    ctx.fillStyle = "#f8fafc";
    ctx.font = "14px Nunito, sans-serif";
    ctx.fillText(map.name, 8, 16);
    if (flash > 0) {
      ctx.fillStyle = "rgba(255,255,255," + Math.min(1, flash) + ")";
      ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);
    }
  }

  function drawTitleArt() {
    ctx.fillStyle = "#0b1220";
    ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);
    for (let i = 0; i < 18; i++) {
      const z = REGION1[i % REGION1.length];
      drawMon(z, 70 + (i % 6) * 100, 70 + Math.floor(i / 6) * 90, 78, false, 0);
    }
    ctx.fillStyle = "#fde68a";
    ctx.font = "28px Nunito, sans-serif";
    ctx.fillText("PERIODIC QUEST", 196, 400);
    ctx.fillStyle = "#7dd3fc";
    ctx.font = "16px Nunito, sans-serif";
    ctx.fillText("Region 1 Preview", 248, 424);
  }

  function drawBattleScene() {
    const sky = ctx.createLinearGradient(0, 0, 0, CANVAS_H);
    sky.addColorStop(0, "#1e3a5f");
    sky.addColorStop(0.55, "#16324f");
    sky.addColorStop(1, "#0f766e");
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);
    const pickerOpen = !!(battle && (battle.menu === "glassware" || battle.menu === "fight"));
    const foePlatY = pickerOpen ? 142 : 214;
    const allyPlatY = pickerOpen ? 228 : 348;
    const foeY = pickerOpen ? 98 : 162;
    const allyY = pickerOpen ? 176 : 268;
    ctx.fillStyle = "#0f3d3a";
    ctx.beginPath();
    ctx.ellipse(CANVAS_W * 0.72, foePlatY, 118, 30, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#134e4a";
    ctx.beginPath();
    ctx.ellipse(CANVAS_W * 0.72, foePlatY - 6, 104, 22, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#0f3d3a";
    ctx.beginPath();
    ctx.ellipse(CANVAS_W * 0.28, allyPlatY, 128, 32, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#115e59";
    ctx.beginPath();
    ctx.ellipse(CANVAS_W * 0.28, allyPlatY - 8, 112, 24, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "rgba(255,255,255,0.10)";
    ctx.beginPath();
    ctx.ellipse(CANVAS_W * 0.72, foePlatY - 12, 86, 14, 0, 0, Math.PI * 2);
    ctx.fill();
    if (battle) {
      const foe = battle.foe;
      const ally = game.party[battle.allyIndex];
      const bob = Math.sin(animT / 260) * 5;
      const allyLunge = battle.lunge === "ally" ? 18 : 0;
      const foeLunge = battle.lunge === "foe" ? -18 : 0;
      const flashOn = battle.hit && Math.floor(animT / 70) % 2 === 0;
      if (foe && !(flashOn && battle.hit === "foe")) {
        drawMon(foe.z, CANVAS_W * 0.72 + foeLunge, foeY + bob, pickerOpen ? 108 : 140, window.PQArt.foeFlip(foe.z), animT);
      }
      if (ally && !(flashOn && battle.hit === "ally")) {
        drawMon(ally.z, CANVAS_W * 0.28 + allyLunge, allyY - bob, pickerOpen ? 112 : 148, window.PQArt.allyFlip(ally.z), animT);
      }
    }
    if (flash > 0) {
      ctx.fillStyle = "rgba(255,255,255," + Math.min(1, flash) + ")";
      ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);
    }
  }

  /* ---------- UI helpers ---------- */
  function hideAll() {
    ["title", "dialogue", "starter", "battle", "menu", "party", "index", "chart", "puzzle", "save"].forEach(function (k) {
      if (ui[k]) ui[k].hidden = true;
    });
  }

  function setStatus() {
    if (!game) {
      ui.status.textContent = "Region 1 preview · original classroom RPG";
      return;
    }
    const caught = game.index.caught.length;
    ui.status.textContent = MAPS[game.player.map].name + " · Glassware " + totalGlassware() + " · Caught " + caught + "/22 · Badge " + (game.badges[0] ? "Orbital" : "none");
  }

  function spriteSrc(key) {
    return window.PQ_SPRITES && window.PQ_SPRITES[key] ? window.PQ_SPRITES[key] : "";
  }

  function applyDomSprites() {
    document.querySelectorAll("[data-sprite]").forEach(function (img) {
      const src = spriteSrc(img.getAttribute("data-sprite"));
      if (src) img.src = src;
    });
  }

  function drawMon(z, x, y, size, flip, t) {
    if (window.PQArt.drawSpriteImage(ctx, String(z), x, y, size, flip)) return;
    window.PQArt.drawCreature(ctx, z, x, y, size, t || 0, flip);
  }

  function setDialoguePortrait(key) {
    dialoguePortrait = key || null;
    if (!ui.dialoguePortrait) return;
    const src = key ? spriteSrc(key) : "";
    if (src) {
      ui.dialoguePortrait.src = src;
      ui.dialoguePortrait.alt = key === "carneal" ? "Mr. Carneal" : key === "bohr" ? "Leader Bohr" : "";
      ui.dialoguePortrait.hidden = false;
    } else {
      ui.dialoguePortrait.removeAttribute("src");
      ui.dialoguePortrait.hidden = true;
    }
  }

  function showDialogue(lines, after, portrait) {
    dialogueQueue = lines.slice();
    dialogueAfter = after || null;
    mode = "dialogue";
    hideAll();
    ui.dialogue.hidden = false;
    setDialoguePortrait(portrait || null);
    ui.dialogueText.textContent = dialogueQueue.shift() || "";
  }

  function advanceDialogue() {
    if (dialogueQueue.length) {
      ui.dialogueText.textContent = dialogueQueue.shift();
      return;
    }
    ui.dialogue.hidden = true;
    setDialoguePortrait(null);
    const cb = dialogueAfter;
    dialogueAfter = null;
    mode = "overworld";
    if (cb) cb();
    setStatus();
  }

  function saveGame(manual) {
    if (!game) return;
    try {
      localStorage.setItem(SAVE_KEY, JSON.stringify(game));
      if (manual) showDialogue(["Progress saved in this browser."]);
    } catch (err) {
      if (manual) showDialogue(["Save failed. You can still export a save code."]);
    }
  }

  function loadGame() {
    try {
      const raw = localStorage.getItem(SAVE_KEY);
      if (!raw) return null;
      const data = JSON.parse(raw);
      if (!data || data.version !== 1) return null;
      return normalizeSave(data);
    } catch (err) {
      return null;
    }
  }

  function encodeSave(data) {
    return "PQ1." + btoa(unescape(encodeURIComponent(JSON.stringify(data))));
  }

  function decodeSave(code) {
    const trimmed = String(code || "").trim();
    let json = trimmed;
    if (trimmed.indexOf("PQ1.") === 0) {
      json = decodeURIComponent(escape(atob(trimmed.slice(4))));
    }
    const data = JSON.parse(json);
    if (!data || data.version !== 1 || !data.player || !data.party) throw new Error("bad save");
    return normalizeSave(data);
  }

  function startNewGame() {
    game = defaultSave();
    mode = "overworld";
    hideAll();
    showDialogue([
      "Welcome to Periodic Quest!",
      "I am Mr. Carneal. This lab is where young chemists meet the elements.",
      "Three starter elements sit on the table. Walk up and press A, or talk to me."
    ], function () {
      game.flags.introDone = true;
      saveGame(false);
    }, "carneal");
    restoreWorldFlags();
    setStatus();
  }

  function continueGame() {
    const data = loadGame();
    if (!data) {
      showTitle();
      return;
    }
    game = normalizeSave(data);
    restoreWorldFlags();
    mode = "overworld";
    hideAll();
    setStatus();
  }

  function showTitle() {
    mode = "title";
    hideAll();
    ui.title.hidden = false;
    const cont = document.getElementById("pq-continue");
    cont.disabled = !loadGame();
    setStatus();
  }

  function openStarter() {
    if (game.flags.starter) {
      showDialogue(["You already chose a starter partner."]);
      return;
    }
    mode = "starter";
    hideAll();
    ui.starter.hidden = false;
  }

  function pickStarter(z) {
    game.flags.starter = z;
    const mon = makeCreature(z, 5);
    game.party = [mon];
    markCaught(z);
    game.inventory.glassware = emptyGlassware();
    game.inventory.glassware.beaker = 8;
    game.flags.capsulesGiven = true;
    game.flags.glasswareGiven = true;
    ui.starter.hidden = true;
    setStatus();
    showDialogue([
      ELEMENTS[z].name + " joined your team!",
      "Take these 8 Beakers and your Periodic Table.",
      "Beakers are starter Lab Glassware. Better glassware catches more reliably.",
      "The table tracks all 118 elements. Region 1 has 22 you can meet now.",
      "Heal at a Recharger, then explore Element Town and Route 1."
    ], function () { saveGame(false); }, "carneal");
  }

  function facingTile() {
    const d = { up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] }[game.player.dir];
    return { x: game.player.x + d[0], y: game.player.y + d[1] };
  }

  function npcAt(map, x, y) {
    for (let i = 0; i < map.npcs.length; i++) {
      if (map.npcs[i].x === x && map.npcs[i].y === y) return map.npcs[i];
    }
    return null;
  }

  function interact() {
    const map = MAPS[game.player.map];
    const f = facingTile();
    const t = tileAt(map, f.x, f.y);
    const npc = npcAt(map, f.x, f.y);
    if (npc) {
      talk(npc);
      return;
    }
    if (t === "1" || t === "2" || t === "3" || (t === "T" && game.player.map === "lab")) {
      openStarter();
      return;
    }
    if (t === "R") {
      healParty();
      showDialogue(["The Recharger hums. Your element team is fully restored."]);
      game.lastHeal = { map: game.player.map, x: game.player.x, y: game.player.y };
      saveGame(false);
      return;
    }
    if (t === "G" && !game.flags.gateCleared) {
      openPuzzle();
      return;
    }
    if (t === "L") {
      collectRouteFlask();
      return;
    }
    if (t === "S") {
      if (game.player.map === "route1") {
        showDialogue(["Spectrometer Barrier ahead.", "Solve the atomic structure lock to reach Lab Gym 1."]);
      } else if (game.player.map === "gym") {
        showDialogue([game.flags.gymWon ? "Region 2: Periodic Plains is still being charted. Come back soon!" : "Lab Leader Bohr waits with a team of three elements."], null, game.flags.gymWon ? null : "bohr");
      } else {
        showDialogue(["Element Town notice: Route 1 grass is lively today."]);
      }
      return;
    }
    if (!game.flags.starter && game.player.map === "lab") {
      showDialogue(["Choose a starter from the table first."], null, "carneal");
    }
  }

  function talk(npc) {
    if (npc.id === "carneal") {
      if (!game.flags.starter) {
        showDialogue(["Pick a starter element: Sodium, Oxygen, or Chlorine."], openStarter, "carneal");
      } else {
        const lines = game.flags.gymWon
          ? ["You earned the Orbital Badge! Region 2 will open later."]
          : ["Your Periodic Table is in the Menu.", "Route 1 is east of town. Hydrogen is a friendly first catch.", "Throw Lab Glassware to catch wild elements. Beakers are a good start."];
        if ((game.inventory.glassware.beaker || 0) < 8) {
          game.inventory.glassware.beaker = 8;
          lines.push("I topped up your Beakers. You have 8 again.");
          saveGame(false);
          setStatus();
        } else {
          lines.push("If you run low on Beakers, come back and I will restock you.");
        }
        showDialogue(lines, null, "carneal");
      }
      return;
    }
    if (npc.labtech) {
      if (!game.flags.starter) {
        showDialogue(["Lab Tech: Pick a starter in Mr. Carneal's Lab first."]);
        return;
      }
      if (!game.flags.gradGiven) {
        game.flags.gradGiven = true;
        game.inventory.glassware.graduated_cylinder += 2;
        showDialogue([
          "Lab Tech: Beakers work, but Graduated Cylinders are more precise.",
          "You received 2 Graduated Cylinders! Catch rate 1.4x."
        ], function () { saveGame(false); setStatus(); });
      } else {
        showDialogue(["Lab Tech: Graduated Cylinders catch more reliably than Beakers. Good luck on Route 1!"]);
      }
      return;
    }
    if (npc.heal) {
      healParty();
      game.lastHeal = { map: "town", x: 6, y: 13 };
      showDialogue(npc.lines);
      saveGame(false);
      return;
    }
    if (npc.leader) {
      if (game.flags.gymWon) {
        showDialogue(["Leader Bohr: The Orbital Badge suits you. Study Region 2 when it arrives."], null, "bohr");
      } else {
        showDialogue(["Leader Bohr: Show me how well you know atomic structure in battle!"], function () {
          startBattle({ kind: "leader", team: [makeCreature(4, 8), makeCreature(10, 9), makeCreature(18, 10)] });
        }, "bohr");
      }
      return;
    }
    if (npc.tease) {
      showDialogue([
        game.flags.gymWon
          ? "A trail marker points east: Region 2, Periodic Plains — coming soon."
          : "Beat Leader Bohr to earn the Orbital Badge."
      ]);
      return;
    }
    showDialogue(npc.lines || ["Hello!"]);
  }

  function healParty() {
    game.party.forEach(function (m) { m.hp = m.maxHp; });
  }

  function collectRouteFlask() {
    if (!game || game.flags.routeFlaskTaken) {
      showDialogue(["The Lab Supply glow has already faded."]);
      return;
    }
    game.flags.routeFlaskTaken = true;
    game.inventory.glassware.volumetric_flask += 1;
    setTile(MAPS.route1.tiles, 18, 10, "=");
    setStatus();
    showDialogue([
      "You found a glowing Lab Supply!",
      "Inside is 1 Volumetric Flask. Catch rate 2.6x."
    ], function () { saveGame(false); });
  }

  function openPuzzle() {
    mode = "puzzle";
    puzzleIndex = 0;
    puzzleCorrect = 0;
    hideAll();
    ui.puzzle.hidden = false;
    renderPuzzle();
  }

  function renderPuzzle() {
    const p = PUZZLES[puzzleIndex];
    ui.puzzleText.textContent = "Spectrometer Barrier · " + (puzzleIndex + 1) + "/3  " + p.q;
    ui.puzzleChoices.innerHTML = "";
    p.choices.forEach(function (choice, i) {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "pq-choice ghost";
      btn.textContent = choice;
      btn.addEventListener("click", function () { answerPuzzle(i); });
      ui.puzzleChoices.appendChild(btn);
    });
  }

  function answerPuzzle(i) {
    if (i === PUZZLES[puzzleIndex].a) puzzleCorrect += 1;
    puzzleIndex += 1;
    if (puzzleIndex < PUZZLES.length) {
      renderPuzzle();
      return;
    }
    ui.puzzle.hidden = true;
    if (puzzleCorrect === 3) {
      game.flags.gateCleared = true;
      const lines = ["The crystal lock clicks open!", "The path to Lab Gym 1 is clear."];
      if (!game.flags.flasksGiven) {
        game.flags.flasksGiven = true;
        game.inventory.glassware.erlenmeyer_flask += 2;
        lines.push("A lab cache opens: you received 2 Erlenmeyer Flasks! Catch rate 1.8x.");
      }
      showDialogue(lines, function () { saveGame(false); setStatus(); });
    } else {
      showDialogue(["The barrier stays locked. Review electron configuration and periodic trends, then try again."]);
    }
  }

  function tryMove(dir) {
    if (mode !== "overworld" || moving) return;
    game.player.dir = dir;
    const d = { up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] }[dir];
    const nx = game.player.x + d[0];
    const ny = game.player.y + d[1];
    const map = MAPS[game.player.map];
    if (blocked(map, nx, ny)) return;
    moving = {
      dir: dir,
      t: 0,
      sx: game.player.x * TILE,
      sy: game.player.y * TILE,
      tx: nx * TILE,
      ty: ny * TILE,
      px: game.player.x * TILE,
      py: game.player.y * TILE,
      nx: nx,
      ny: ny
    };
  }

  function finishMove() {
    game.player.x = moving.nx;
    game.player.y = moving.ny;
    particles.push({ x: moving.tx + TILE / 2, y: moving.ty + TILE - 4, life: 1 });
    const map = MAPS[game.player.map];
    const warp = warpAt(map, game.player.x, game.player.y);
    moving = null;
    if (warp) {
      if (warp.needGate && !game.flags.gateCleared) {
        showDialogue(["The gym door is sealed until the Spectrometer Barrier opens."]);
        return;
      }
      flash = 1;
      game.player.map = warp.to;
      game.player.x = warp.tx;
      game.player.y = warp.ty;
      game.player.dir = warp.dir;
      saveGame(false);
      setStatus();
      return;
    }
    if (tileAt(map, game.player.x, game.player.y) === "L") {
      collectRouteFlask();
      return;
    }
    if (map.encounters && tileAt(map, game.player.x, game.player.y) === "\"") {
      if (!game.flags.starter) return;
      let chance = 0.16;
      if (!game.flags.firstWild) chance = 1;
      if (Math.random() < chance) startWild();
    }
  }

  function wildPool() {
    const x = game.player.x;
    if (!game.flags.firstWild || x < 10) return [1, 1, 1, 2, 6, 7, 8];
    if (x < 18) return [1, 3, 6, 7, 8, 9, 11, 12, 14];
    return [5, 9, 10, 13, 15, 16, 17, 18, 19, 20, 26, 29, 4];
  }

  function startWild() {
    const pool = wildPool();
    const z = !game.flags.firstWild ? 1 : pool[Math.floor(Math.random() * pool.length)];
    game.flags.firstWild = true;
    markSeen(z);
    const level = z === 1 ? 3 : 3 + Math.floor(Math.random() * 4);
    startBattle({ kind: "wild", team: [makeCreature(z, level)] });
  }

  function startBattle(opts) {
    flash = 1;
    mode = "battle";
    hideAll();
    ui.battle.hidden = false;
    battle = {
      kind: opts.kind,
      foes: opts.team,
      foeIndex: 0,
      allyIndex: firstHealthy(),
      log: opts.kind === "wild" ? "A wild element appeared!" : "Leader Bohr sent out an element!",
      menu: "main",
      busy: false,
      defBuff: 0,
      atkBuff: 0,
      lunge: null,
      hit: null,
      throwId: null,
      throwLabel: ""
    };
    battle.foe = battle.foes[0];
    markSeen(battle.foe.z);
    renderBattle();
  }

  function firstHealthy() {
    for (let i = 0; i < game.party.length; i++) if (game.party[i].hp > 0) return i;
    return 0;
  }

  function hpClass(mon) {
    const r = mon.hp / mon.maxHp;
    return r < 0.25 ? "crit" : r < 0.5 ? "low" : "";
  }

  function renderBattle() {
    const foe = battle.foe;
    const ally = game.party[battle.allyIndex];
    const fe = ELEMENTS[foe.z];
    const ae = ELEMENTS[ally.z];
    ui.foeHp.innerHTML = fe.name + " Lv" + foe.level + "<div class=\"bar " + hpClass(foe) + "\"><span style=\"width:" + Math.max(0, (foe.hp / foe.maxHp) * 100) + "%\"></span></div>";
    ui.allyHp.innerHTML = ae.name + " Lv" + ally.level + "  " + ally.hp + "/" + ally.maxHp + "<div class=\"bar " + hpClass(ally) + "\"><span style=\"width:" + Math.max(0, (ally.hp / ally.maxHp) * 100) + "%\"></span></div>";
    ui.battleLog.textContent = battle.log;
    ui.battleMenu.innerHTML = "";
    ui.battleMenu.classList.toggle("pq-glass-grid", battle.menu === "glassware");
    ui.battle.classList.toggle("pq-glass-open", battle.menu === "glassware" || battle.menu === "fight");
    if (ui.throwPreview) {
      if (battle.throwId && GLASSWARE[battle.throwId]) {
        ui.throwPreview.hidden = false;
        ui.throwPreview.innerHTML = GLASSWARE[battle.throwId].svg + "<span>" + battle.throwLabel + "</span>";
      } else {
        ui.throwPreview.hidden = true;
        ui.throwPreview.innerHTML = "";
      }
    }
    if (battle.busy) return;
    if (battle.menu === "main") {
      addBattleBtn("Fight", function () { battle.menu = "fight"; renderBattle(); });
      addBattleBtn("Glassware", function () { openGlassware(); });
      addBattleBtn("Party", function () { battle.menu = "party"; renderBattle(); });
      addBattleBtn(battle.kind === "wild" ? "Run" : "Chart", function () {
        if (battle.kind === "wild") endBattle("run");
        else openChart();
      });
    } else if (battle.menu === "fight") {
      (ally.moves && ally.moves.length ? ally.moves : movesFor(ally.z, ally.level)).forEach(function (id) {
        addMoveBtn(id, function () { useMove(id); });
      });
      addBattleBtn("Back", function () { battle.menu = "main"; renderBattle(); });
    } else if (battle.menu === "party") {
      game.party.forEach(function (m, i) {
        addBattleBtn(ELEMENTS[m.z].symbol + " " + m.hp + "/" + m.maxHp, function () { switchTo(i); });
      });
      addBattleBtn("Back", function () { battle.menu = "main"; renderBattle(); });
    } else if (battle.menu === "glassware") {
      GLASSWARE_KEYS.forEach(function (key) {
        addGlassBtn(key, function () { tryCatch(key); });
      });
      const back = document.createElement("button");
      back.type = "button";
      back.textContent = "Back";
      back.style.gridColumn = "1 / -1";
      back.addEventListener("click", function () { battle.menu = "main"; renderBattle(); });
      ui.battleMenu.appendChild(back);
    }
  }

  function addBattleBtn(label, fn) {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.textContent = label;
    btn.addEventListener("click", fn);
    ui.battleMenu.appendChild(btn);
  }

  function movePowerLabel(move) {
    if (!move) return "";
    if (move.buff === "atk") return "Buff: +ATK";
    if (move.buff === "def") return "Buff: +DEF";
    return "Power " + move.power;
  }

  function addMoveBtn(id, fn) {
    const move = MOVES[id];
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "pq-move-btn";
    btn.setAttribute("data-move", id);
    if (!move) {
      btn.textContent = id;
    } else {
      btn.innerHTML = "<strong>" + move.name + "</strong><small>" + move.type + " · " + movePowerLabel(move) + " · Acc " + move.acc + "</small>";
    }
    btn.addEventListener("click", fn);
    ui.battleMenu.appendChild(btn);
  }

  function addGlassBtn(key, fn) {
    const spec = GLASSWARE[key];
    const qty = (game.inventory.glassware && game.inventory.glassware[key]) || 0;
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "pq-glass-btn";
    btn.disabled = qty <= 0;
    btn.setAttribute("data-glassware", key);
    btn.innerHTML = spec.svg + "<span><strong>" + spec.name + "</strong><small>" + spec.rateLabel + " catch · " + qty + " left</small></span>";
    btn.addEventListener("click", fn);
    ui.battleMenu.appendChild(btn);
  }

  function openGlassware() {
    if (battle.kind !== "wild") {
      battle.log = "You can only catch wild elements with Lab Glassware.";
      renderBattle();
      return;
    }
    battle.menu = "glassware";
    battle.log = "Choose Lab Glassware.";
    renderBattle();
  }

  function typeMult(atkType, defType) {
    return (CHART[atkType] && CHART[atkType][defType]) || 1;
  }

  function damage(attacker, defender, move, atkBuff, defBuff) {
    if (!move.power) return 0;
    const aEl = ELEMENTS[attacker.z];
    const dEl = ELEMENTS[defender.z];
    const aSt = statsAt(attacker.z, attacker.level);
    const dSt = statsAt(defender.z, defender.level);
    const atk = aSt.atk * (1 + 0.3 * (atkBuff || 0));
    const def = dSt.def * (1 + 0.3 * (defBuff || 0));
    let dmg = Math.floor((((2 * attacker.level) / 5 + 2) * move.power * atk / Math.max(1, def)) / 50) + 2;
    if (move.type === aEl.type || move.type === aEl.secondaryType) dmg = Math.floor(dmg * 1.25);
    const mult = typeMult(move.type, dEl.type);
    dmg = Math.floor(dmg * mult);
    dmg = Math.floor(dmg * (0.85 + Math.random() * 0.15));
    return { dmg: Math.max(1, dmg), mult: mult };
  }

  function useMove(id) {
    if (battle.busy) return;
    battle.busy = true;
    const ally = game.party[battle.allyIndex];
    const foe = battle.foe;
    const move = MOVES[id];
    const aSt = statsAt(ally.z, ally.level);
    const fSt = statsAt(foe.z, foe.level);
    const playerFirst = aSt.spd >= fSt.spd;
    const foeMoveId = foe.moves[Math.floor(Math.random() * foe.moves.length)];
    const sequence = playerFirst ? ["ally", "foe"] : ["foe", "ally"];
    let i = 0;
    function next() {
      if (!battle) return;
      if (ally.hp <= 0 || foe.hp <= 0 || i >= sequence.length) {
        afterTurn();
        return;
      }
      const who = sequence[i++];
      battle.lunge = who;
      battle.hit = null;
      if (who === "ally") {
        if (move.buff === "atk") {
          battle.atkBuff = Math.min(2, battle.atkBuff + 1);
          battle.log = ELEMENTS[ally.z].name + " used " + move.name + "! Attack rose.";
        } else if (move.buff === "def") {
          battle.defBuff = Math.min(2, battle.defBuff + 1);
          battle.log = ELEMENTS[ally.z].name + " used " + move.name + "! Defense rose.";
        } else {
          const hit = damage(ally, foe, move, battle.atkBuff, 0);
          foe.hp = Math.max(0, foe.hp - hit.dmg);
          battle.hit = "foe";
          battle.log = ELEMENTS[ally.z].name + " used " + move.name + "! " + (hit.mult > 1 ? "Strong matchup! " : hit.mult < 1 ? "Weak matchup. " : "") + hit.dmg + " damage.";
        }
      } else if (foe.hp > 0) {
        const fm = MOVES[foeMoveId];
        if (fm.buff) {
          battle.log = "Wild " + ELEMENTS[foe.z].name + " used " + fm.name + ".";
        } else {
          const hit = damage(foe, ally, fm, 0, battle.defBuff);
          ally.hp = Math.max(0, ally.hp - hit.dmg);
          battle.hit = "ally";
          battle.log = ELEMENTS[foe.z].name + " used " + fm.name + "! " + hit.dmg + " damage.";
        }
      }
      renderBattle();
      setTimeout(function () {
        if (battle) { battle.lunge = null; battle.hit = null; }
        next();
      }, 520);
    }
    next();
  }

  function afterTurn() {
    const ally = game.party[battle.allyIndex];
    const foe = battle.foe;
    if (foe.hp <= 0) {
      const notes = gainXp(ally, 8 + foe.level * 3);
      battle.log = ELEMENTS[foe.z].name + " fainted! " + notes.join(" ");
      battle.foeIndex += 1;
      if (battle.foeIndex < battle.foes.length) {
        battle.foe = battle.foes[battle.foeIndex];
        markSeen(battle.foe.z);
        battle.log += " Next foe: " + ELEMENTS[battle.foe.z].name + "!";
        battle.busy = false;
        battle.menu = "main";
        renderBattle();
        return;
      }
      renderBattle();
      setTimeout(function () { endBattle("win"); }, 700);
      return;
    }
    if (ally.hp <= 0) {
      if (firstHealthyAlive()) {
        battle.log = ELEMENTS[ally.z].name + " fainted! Choose another partner.";
        battle.busy = false;
        battle.menu = "party";
        renderBattle();
        return;
      }
      renderBattle();
      setTimeout(function () { endBattle("lose"); }, 700);
      return;
    }
    battle.busy = false;
    battle.menu = "main";
    renderBattle();
  }

  function firstHealthyAlive() {
    return game.party.some(function (m) { return m.hp > 0; });
  }

  function switchTo(i) {
    if (game.party[i].hp <= 0) return;
    battle.allyIndex = i;
    battle.menu = "main";
    battle.log = "Go, " + ELEMENTS[game.party[i].z].name + "!";
    renderBattle();
  }

  function tryCatch(tierKey) {
    const key = GLASSWARE[tierKey] ? tierKey : "beaker";
    const spec = GLASSWARE[key];
    if (battle.kind !== "wild") {
      battle.log = "You can only catch wild elements with Lab Glassware.";
      renderBattle();
      return;
    }
    if (!game.inventory.glassware || (game.inventory.glassware[key] || 0) <= 0) {
      battle.log = "No " + spec.name + "s left.";
      battle.menu = "glassware";
      renderBattle();
      return;
    }
    battle.busy = true;
    battle.menu = "main";
    game.inventory.glassware[key] -= 1;
    const foe = battle.foe;
    const hpFactor = 1 - foe.hp / foe.maxHp;
    const base = Math.min(0.9, 0.22 + hpFactor * 0.7 + (foe.z === 1 ? 0.15 : 0));
    const chance = Math.min(0.98, base * spec.rate);
    battle.throwId = key;
    battle.throwLabel = "Threw " + spec.article + " " + spec.name + "!";
    battle.log = battle.throwLabel;
    setStatus();
    renderBattle();
    setTimeout(function () {
      if (!battle) return;
      if (Math.random() < chance) {
        markCaught(foe.z);
        const caught = clone(foe);
        caught.hp = Math.max(1, caught.hp);
        if (game.party.length < 6) game.party.push(caught);
        else game.box.push(caught);
        battle.throwLabel = "Caught " + ELEMENTS[foe.z].name + " in " + spec.article + " " + spec.name + "!";
        battle.log = battle.throwLabel;
        renderBattle();
        setTimeout(function () { endBattle("catch"); }, 700);
      } else {
        battle.throwLabel = "The " + spec.name + " could not hold it. " + ELEMENTS[foe.z].name + " broke free!";
        battle.log = battle.throwLabel;
        const fm = MOVES[foe.moves[0]];
        const ally = game.party[battle.allyIndex];
        if (fm.power) {
          const hit = damage(foe, ally, fm, 0, battle.defBuff);
          ally.hp = Math.max(0, ally.hp - hit.dmg);
        }
        battle.busy = false;
        battle.throwId = null;
        renderBattle();
        if (ally.hp <= 0 && !firstHealthyAlive()) setTimeout(function () { endBattle("lose"); }, 600);
      }
    }, 700);
  }

  function endBattle(result) {
    ui.battle.hidden = true;
    battle = null;
    if (result === "win" && game.player.map === "gym") {
      game.flags.gymWon = true;
      game.badges[0] = true;
      const gymLines = ["Leader Bohr: Excellent!", "You earned the Orbital Badge."];
      if (!game.flags.gymFlaskGiven) {
        game.flags.gymFlaskGiven = true;
        game.inventory.glassware.volumetric_flask += 1;
        gymLines.push("Take this Volumetric Flask. Catch rate 2.6x.");
      }
      gymLines.push("A sign now hints at Region 2: Periodic Plains.");
      showDialogue(gymLines, function () { saveGame(false); setStatus(); }, "bohr");
    } else if (result === "win") {
      showDialogue(["You won the battle!"], function () { saveGame(false); });
    } else if (result === "catch") {
      showDialogue(["Caught! Check your party or Lab Storage in the Menu."], function () { saveGame(false); });
    } else if (result === "lose") {
      healParty();
      game.player.map = game.lastHeal.map;
      game.player.x = game.lastHeal.x;
      game.player.y = game.lastHeal.y;
      showDialogue(["Your team needs a recharge. You return to the last Recharger."], function () { saveGame(false); });
    } else {
      mode = "overworld";
      saveGame(false);
    }
    setStatus();
  }

  function openMenu() {
    if (!game) return;
    mode = "menu";
    hideAll();
    if (ui.menuInv) ui.menuInv.textContent = glasswareSummary();
    ui.menu.hidden = false;
  }

  function tablePos(z) {
    if (z === 1) return { row: 1, col: 1 };
    if (z === 2) return { row: 1, col: 18 };
    if (z >= 3 && z <= 4) return { row: 2, col: z - 2 };
    if (z >= 5 && z <= 10) return { row: 2, col: z + 8 };
    if (z >= 11 && z <= 12) return { row: 3, col: z - 10 };
    if (z >= 13 && z <= 18) return { row: 3, col: z };
    if (z >= 19 && z <= 36) return { row: 4, col: z - 18 };
    if (z >= 37 && z <= 54) return { row: 5, col: z - 36 };
    if (z === 55) return { row: 6, col: 1 };
    if (z === 56) return { row: 6, col: 2 };
    if (z >= 72 && z <= 86) return { row: 6, col: z - 68 };
    if (z === 87) return { row: 7, col: 1 };
    if (z === 88) return { row: 7, col: 2 };
    if (z >= 104 && z <= 118) return { row: 7, col: z - 100 };
    return null;
  }

  function ownedCreature(z) {
    if (!game) return null;
    for (let i = 0; i < game.party.length; i++) if (game.party[i].z === z) return game.party[i];
    for (let i = 0; i < game.box.length; i++) if (game.box[i].z === z) return game.box[i];
    return null;
  }

  function showDetail(z) {
    const el = ELEMENTS[z];
    if (!el || !ui.detail) return;
    const caught = game.index.caught.indexOf(z) !== -1;
    const seen = game.index.seen.indexOf(z) !== -1;
    if (!caught && !seen) return;
    const mon = ownedCreature(z);
    const st = mon ? statsAt(z, mon.level) : baseStats(z);
    const moveIds = mon ? mon.moves : movesFor(z, 5);
    const src = spriteSrc(String(z));
    ui.detail.hidden = false;
    ui.detail.innerHTML = (src ? "<img src=\"" + src + "\" alt=\"" + el.name + " creature\">" : "<div></div>") +
      "<div><h3>" + el.name + " · " + el.symbol + " · #" + z + "</h3>" +
      "<p>Primary Type: " + TYPE[el.type] + " · Secondary Attack Type: " + TYPE[el.secondaryType] + " · Period " + el.period + (caught ? " · Caught" : " · Seen") + "</p>" +
      "<p>HP " + (st.maxHp || st.hp) + " · Atk " + st.atk + " · Def " + st.def + " · Spd " + st.spd + (mon ? " · Lv " + mon.level : "") + "</p>" +
      moveListHtml(moveIds) +
      "<p>" + (FACTS[z] || (el.name + " is element " + z + " on the periodic table.")) + "</p></div>";
  }

  function typeBadge(code) {
    return "<span class=\"pq-type-badge type-" + code + "\">" + code + " · " + TYPE[code] + "</span>";
  }

  function moveListHtml(ids) {
    return "<ul class=\"pq-move-list\">" + (ids || []).map(function (id) {
      const move = MOVES[id];
      if (!move) return "<li>" + id + "</li>";
      return "<li><strong>" + move.name + "</strong> <span class=\"pq-type-badge type-" + move.type + "\">" + move.type + "</span> · " + movePowerLabel(move) + " · Acc " + move.acc + "</li>";
    }).join("") + "</ul>";
  }

  function hpBarHtml(mon) {
    const pct = Math.max(0, Math.round((mon.hp / Math.max(1, mon.maxHp)) * 100));
    return "<div class=\"pq-mini-hp\"><span style=\"width:" + pct + "%\"></span></div><small>" + mon.hp + "/" + mon.maxHp + " HP</small>";
  }

  function partyCardHtml(mon, source, index) {
    const el = ELEMENTS[mon.z];
    const src = spriteSrc(String(mon.z));
    return "<button type=\"button\" class=\"pq-party-card\" data-source=\"" + source + "\" data-index=\"" + index + "\">" +
      (src ? "<img src=\"" + src + "\" alt=\"" + el.name + " creature\">" : "") +
      "<span class=\"pq-party-copy\"><strong>" + el.name + " · " + el.symbol + " · #" + mon.z + "</strong>" +
      "<span>Lv " + mon.level + (source === "party" && index === 0 ? " · Lead" : "") + "</span>" +
      hpBarHtml(mon) +
      "<span class=\"pq-badge-row\">" + typeBadge(el.type) + typeBadge(el.secondaryType) + "</span></span></button>";
  }

  function renderPartyScreen() {
    if (!ui.partyList) return;
    ui.partyDetail.hidden = true;
    ui.partyDetail.innerHTML = "";
    ui.party.classList.remove("pq-party-inspect");
    ui.partyList.hidden = false;
    ui.partyList.innerHTML = game.party.map(function (mon, i) { return partyCardHtml(mon, "party", i); }).join("") || "<p>No party elements yet.</p>";
    if (game.box.length) {
      ui.partyBox.hidden = false;
      ui.boxList.innerHTML = game.box.map(function (mon, i) { return partyCardHtml(mon, "box", i); }).join("");
    } else {
      ui.partyBox.hidden = true;
      ui.boxList.innerHTML = "";
    }
    ui.partyList.querySelectorAll(".pq-party-card").forEach(function (btn) {
      btn.addEventListener("click", function () { openPartyDetail(btn.getAttribute("data-source"), parseInt(btn.getAttribute("data-index"), 10)); });
    });
    ui.boxList.querySelectorAll(".pq-party-card").forEach(function (btn) {
      btn.addEventListener("click", function () { openPartyDetail(btn.getAttribute("data-source"), parseInt(btn.getAttribute("data-index"), 10)); });
    });
  }

  function openParty() {
    if (!game) return;
    hideAll();
    mode = "party";
    ui.party.hidden = false;
    renderPartyScreen();
  }

  function openPartyDetail(source, index) {
    const list = source === "box" ? game.box : game.party;
    const mon = list[index];
    if (!mon) return;
    const el = ELEMENTS[mon.z];
    const st = statsAt(mon.z, mon.level);
    const src = spriteSrc(String(mon.z));
    ui.partyList.hidden = true;
    ui.partyBox.hidden = true;
    ui.party.classList.add("pq-party-inspect");
    ui.partyDetail.hidden = false;
    let actions = "<button type=\"button\" id=\"pq-party-back\">Back to Party</button>";
    if (source === "party" && index > 0) actions += "<button type=\"button\" id=\"pq-set-lead\">Set as Lead</button>";
    if (source === "party" && game.party.length > 1) actions += "<button type=\"button\" class=\"ghost\" id=\"pq-move-box\">Move to Box</button>";
    if (source === "box") actions += "<button type=\"button\" id=\"pq-add-party\">Add to Party</button>";
    ui.partyDetail.innerHTML =
      "<div class=\"pq-party-detail-head\">" +
      (src ? "<img src=\"" + src + "\" alt=\"" + el.name + " creature\">" : "") +
      "<div><h3>" + el.name + " · " + el.symbol + " · #" + mon.z + "</h3>" +
      "<p>Lv " + mon.level + " · XP " + mon.xp + " / " + xpNeed(mon.level) + "</p>" +
      "<p>Primary Type: " + TYPE[el.type] + "</p>" +
      "<p>Secondary Attack Type: " + TYPE[el.secondaryType] + "</p>" +
      "<div class=\"pq-badge-row\">" + typeBadge(el.type) + typeBadge(el.secondaryType) + "</div></div></div>" +
      "<p>HP " + mon.hp + " / " + mon.maxHp + "</p>" + hpBarHtml(mon) +
      "<p>Attack " + st.atk + " · Defense " + st.def + " · Speed " + st.spd + "</p>" +
      "<h3>Moves</h3>" + moveListHtml(mon.moves) +
      "<div class=\"pq-actions\">" + actions + "</div>";
    document.getElementById("pq-party-back").addEventListener("click", renderPartyScreen);
    const leadBtn = document.getElementById("pq-set-lead");
    if (leadBtn) leadBtn.addEventListener("click", function () { setLead(index); });
    const boxBtn = document.getElementById("pq-move-box");
    if (boxBtn) boxBtn.addEventListener("click", function () { moveToBox(index); });
    const addBtn = document.getElementById("pq-add-party");
    if (addBtn) addBtn.addEventListener("click", function () { addToParty(index); });
  }

  function setLead(index) {
    if (index <= 0 || index >= game.party.length) return;
    const mon = game.party.splice(index, 1)[0];
    game.party.unshift(mon);
    saveGame(false);
    openPartyDetail("party", 0);
  }

  function moveToBox(index) {
    if (game.party.length <= 1) return;
    const mon = game.party.splice(index, 1)[0];
    game.box.push(mon);
    saveGame(false);
    renderPartyScreen();
  }

  function addToParty(index) {
    const mon = game.box[index];
    if (!mon) return;
    if (game.party.length < 6) {
      game.box.splice(index, 1);
      game.party.push(mon);
    } else {
      const swapped = game.party.pop();
      game.box.splice(index, 1);
      game.party.push(mon);
      game.box.push(swapped);
    }
    saveGame(false);
    renderPartyScreen();
  }

  function makeSlot(z) {
    const el = ELEMENTS[z];
    const slot = document.createElement("button");
    slot.type = "button";
    slot.className = "pq-slot";
    const caught = game.index.caught.indexOf(z) !== -1;
    const seen = game.index.seen.indexOf(z) !== -1;
    if (caught) slot.classList.add("caught", "type-" + el.type);
    else if (seen) slot.classList.add("seen", "type-" + el.type);
    else slot.classList.add(el.region1 ? "unknown" : "later");
    slot.innerHTML = "<small>" + z + "</small>" + (caught || seen ? el.symbol : (el.region1 ? "?" : z));
    slot.title = caught ? el.name + " · Caught" : seen ? el.name + " · Seen" : (el.region1 ? "Unknown Region 1 element" : "Later region");
    slot.setAttribute("data-z", String(z));
    if (caught || seen) slot.addEventListener("click", function () { showDetail(z); });
    return slot;
  }

  function fillMainTable() {
    ui.indexGrid.innerHTML = "";
    const cells = [];
    for (let i = 0; i < 7 * 18; i++) cells[i] = null;
    for (let z = 1; z <= 118; z++) {
      const pos = tablePos(z);
      if (pos) cells[(pos.row - 1) * 18 + (pos.col - 1)] = z;
    }
    for (let row = 1; row <= 7; row++) {
      for (let col = 1; col <= 18; col++) {
        const z = cells[(row - 1) * 18 + (col - 1)];
        if ((row === 6 && col === 3) || (row === 7 && col === 3)) {
          const marker = document.createElement("div");
          marker.className = "pq-slot marker";
          marker.textContent = row === 6 ? "57-71" : "89-103";
          marker.style.gridColumn = String(col);
          marker.style.gridRow = String(row);
          ui.indexGrid.appendChild(marker);
          continue;
        }
        if (!z) {
          const empty = document.createElement("div");
          empty.className = "pq-slot empty";
          empty.style.gridColumn = String(col);
          empty.style.gridRow = String(row);
          ui.indexGrid.appendChild(empty);
          continue;
        }
        const slot = makeSlot(z);
        slot.style.gridColumn = String(col);
        slot.style.gridRow = String(row);
        ui.indexGrid.appendChild(slot);
      }
    }
  }

  function fillFBlock(host, start) {
    host.innerHTML = "";
    for (let z = start; z < start + 15; z++) host.appendChild(makeSlot(z));
  }

  function openIndex() {
    hideAll();
    mode = "index";
    ui.index.hidden = false;
    if (ui.detail) {
      ui.detail.hidden = true;
      ui.detail.innerHTML = "";
    }
    fillMainTable();
    fillFBlock(ui.lanthanides, 57);
    fillFBlock(ui.actinides, 89);
    const first = game.index.caught[0] || game.index.seen[0];
    if (first) showDetail(first);
  }

  function openChart() {
    const prev = mode;
    hideAll();
    mode = "chart";
    ui.chart.hidden = false;
    ui.chart.dataset.prev = prev;
    const table = document.getElementById("pq-chart-table");
    let html = "<tr><th></th>" + TYPE_KEYS.map(function (k) { return "<th>" + k + "</th>"; }).join("") + "</tr>";
    TYPE_KEYS.forEach(function (a) {
      html += "<tr><th>" + a + "</th>" + TYPE_KEYS.map(function (d) {
        return "<td>" + CHART[a][d] + "</td>";
      }).join("") + "</tr>";
    });
    table.innerHTML = html;
  }

  function closeChart() {
    ui.chart.hidden = true;
    if (battle) {
      mode = "battle";
      ui.battle.hidden = false;
      renderBattle();
    } else {
      openMenu();
    }
  }

  function openSavePanel(fromTitle) {
    hideAll();
    mode = "save";
    ui.save.hidden = false;
    ui.save.dataset.from = fromTitle ? "title" : "menu";
    ui.saveCode.value = game ? encodeSave(game) : "";
  }

  function closeSavePanel() {
    ui.save.hidden = true;
    if (ui.save.dataset.from === "title") showTitle();
    else openMenu();
  }

  /* ---------- input ---------- */
  function pressedDir() {
    if (keys.ArrowUp || keys.w || keys.W || touch.up) return "up";
    if (keys.ArrowDown || keys.s || keys.S || touch.down) return "down";
    if (keys.ArrowLeft || keys.a || keys.A || touch.left) return "left";
    if (keys.ArrowRight || keys.d || keys.D || touch.right) return "right";
    return null;
  }

  function consumeA() {
    const hit = pendingA || touch.a;
    pendingA = false;
    touch.a = false;
    return hit;
  }

  document.addEventListener("keydown", function (e) {
    const tag = document.activeElement ? document.activeElement.tagName : "";
    if (tag === "TEXTAREA" || tag === "INPUT") return;
    keys[e.key] = true;
    if (["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", " ", "Enter"].indexOf(e.key) !== -1) e.preventDefault();
    if (e.key === " " || e.key === "Enter") pendingA = true;
    if (e.key === "b" || e.key === "B" || e.key === "Escape") pendingB = true;
    if (e.key === "m" || e.key === "M") pendingMenu = true;
  });
  document.addEventListener("keyup", function (e) { keys[e.key] = false; });

  function bindHold(el, prop) {
    if (!el) return;
    const on = function (ev) { ev.preventDefault(); touch[prop] = true; };
    const off = function (ev) { ev.preventDefault(); touch[prop] = false; };
    el.addEventListener("pointerdown", on);
    el.addEventListener("pointerup", off);
    el.addEventListener("pointerleave", off);
    el.addEventListener("pointercancel", off);
  }
  bindHold(document.getElementById("pq-up"), "up");
  bindHold(document.getElementById("pq-down"), "down");
  bindHold(document.getElementById("pq-left"), "left");
  bindHold(document.getElementById("pq-right"), "right");
  document.getElementById("pq-btn-a").addEventListener("pointerdown", function (e) { e.preventDefault(); pendingA = true; });
  document.getElementById("pq-btn-b").addEventListener("pointerdown", function (e) { e.preventDefault(); pendingB = true; });
  document.getElementById("pq-btn-menu").addEventListener("pointerdown", function (e) { e.preventDefault(); pendingMenu = true; });

  document.getElementById("pq-new").addEventListener("click", startNewGame);
  document.getElementById("pq-continue").addEventListener("click", continueGame);
  document.getElementById("pq-title-import").addEventListener("click", function () { openSavePanel(true); });
  document.getElementById("pq-dialogue-next").addEventListener("click", advanceDialogue);
  document.getElementById("pq-pick-na").addEventListener("click", function () { pickStarter(11); });
  document.getElementById("pq-pick-o").addEventListener("click", function () { pickStarter(8); });
  document.getElementById("pq-pick-cl").addEventListener("click", function () { pickStarter(17); });
  document.getElementById("pq-menu-resume").addEventListener("click", function () { ui.menu.hidden = true; mode = "overworld"; });
  document.getElementById("pq-menu-party").addEventListener("click", openParty);
  document.getElementById("pq-party-close").addEventListener("click", openMenu);
  document.getElementById("pq-menu-index").addEventListener("click", openIndex);
  document.getElementById("pq-menu-chart").addEventListener("click", openChart);
  document.getElementById("pq-menu-save").addEventListener("click", function () { saveGame(true); ui.menu.hidden = true; });
  document.getElementById("pq-menu-code").addEventListener("click", function () { openSavePanel(false); });
  document.getElementById("pq-index-close").addEventListener("click", openMenu);
  document.getElementById("pq-chart-close").addEventListener("click", closeChart);
  document.getElementById("pq-save-close").addEventListener("click", closeSavePanel);
  document.getElementById("pq-save-copy").addEventListener("click", function () {
    ui.saveCode.select();
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(ui.saveCode.value);
  });
  document.getElementById("pq-save-download").addEventListener("click", function () {
    if (!game) return;
    const blob = new Blob([JSON.stringify(game, null, 2)], { type: "application/json" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = "periodic-quest-save.json";
    a.click();
  });
  document.getElementById("pq-save-import").addEventListener("click", function () {
    try {
      game = decodeSave(ui.saveCode.value);
      restoreWorldFlags();
      localStorage.setItem(SAVE_KEY, JSON.stringify(game));
      ui.save.hidden = true;
      mode = "overworld";
      hideAll();
      showDialogue(["Save code imported."]);
      setStatus();
    } catch (err) {
      ui.saveCode.value = "";
      ui.saveCode.placeholder = "That code could not be read. Paste a PQ1. code or JSON save.";
    }
  });
  document.getElementById("pq-save-file").addEventListener("change", function (e) {
    const file = e.target.files && e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = function () { ui.saveCode.value = String(reader.result || ""); };
    reader.readAsText(file);
  });

  function handleUiButtons() {
    if (pendingMenu) {
      pendingMenu = false;
      if (mode === "overworld") openMenu();
      else if (mode === "menu") { ui.menu.hidden = true; mode = "overworld"; }
    }
    if (pendingB) {
      pendingB = false;
      if (mode === "dialogue") advanceDialogue();
      else if (mode === "menu" || mode === "index" || mode === "party") { hideAll(); mode = "overworld"; }
      else if (mode === "chart") closeChart();
      else if (mode === "save") closeSavePanel();
      else if (mode === "starter" || mode === "puzzle") { hideAll(); mode = "overworld"; }
    }
    if (consumeA()) {
      if (mode === "title") startNewGame();
      else if (mode === "dialogue") advanceDialogue();
      else if (mode === "overworld") interact();
    }
  }

  function update(dt) {
    animT += dt;
    if (flash > 0) flash = Math.max(0, flash - dt / 280);
    particles.forEach(function (p) { p.life -= dt / 280; });
    particles = particles.filter(function (p) { return p.life > 0; });
    handleUiButtons();
    if (mode === "overworld") {
      const dir = pressedDir();
      if (dir) tryMove(dir);
      if (moving) {
        moving.t += dt;
        const k = Math.min(1, moving.t / STEP_MS);
        moving.px = moving.sx + (moving.tx - moving.sx) * k;
        moving.py = moving.sy + (moving.ty - moving.sy) * k;
        if (k >= 1) finishMove();
      }
    }
  }

  function draw() {
    ctx.imageSmoothingEnabled = true;
    if (mode === "title" || mode === "save" && !game) drawTitleArt();
    else if (mode === "battle") drawBattleScene();
    else if (game) drawWorld();
    else drawTitleArt();
  }

  function loop(ts) {
    const dt = Math.min(40, ts - lastTime || 16);
    lastTime = ts;
    update(dt);
    draw();
    requestAnimationFrame(loop);
  }

  /* Test / classroom helpers. They drive the same systems the player uses. */
  window.PQ = {
    getState: function () {
      return {
        mode: mode,
        map: game && game.player.map,
        x: game && game.player.x,
        y: game && game.player.y,
        starter: game && game.flags.starter,
        capsules: game && game.inventory.glassware ? game.inventory.glassware.beaker : 0,
        glassware: game && game.inventory.glassware ? clone(game.inventory.glassware) : emptyGlassware(),
        party: game && game.party.map(function (m) { return { z: m.z, hp: m.hp, maxHp: m.maxHp, level: m.level, xp: m.xp, moves: (m.moves || []).slice() }; }),
        box: game && game.box.map(function (m) { return { z: m.z, hp: m.hp, maxHp: m.maxHp, level: m.level, xp: m.xp, moves: (m.moves || []).slice() }; }),
        caught: game && game.index.caught.slice(),
        gateCleared: game && game.flags.gateCleared,
        gymWon: game && game.flags.gymWon,
        badges: game && game.badges.slice(),
        battle: battle && { kind: battle.kind, foe: battle.foe.z, foeHp: battle.foe.hp, log: battle.log }
      };
    },
    newGame: startNewGame,
    pickStarter: pickStarter,
    warp: function (map, x, y, dir) {
      if (!game) return;
      game.player.map = map;
      game.player.x = x;
      game.player.y = y;
      game.player.dir = dir || "down";
      moving = null;
      mode = "overworld";
      hideAll();
      setStatus();
    },
    startWild: function (z) {
      if (!game) return;
      markSeen(z || 1);
      startBattle({ kind: "wild", team: [makeCreature(z || 1, 3)] });
    },
    weakenFoe: function () {
      if (battle) {
        battle.foe.hp = 1;
        renderBattle();
      }
    },
    catchNow: function (tierKey) { tryCatch(tierKey || "beaker"); },
    openGlassware: openGlassware,
    openPuzzle: openPuzzle,
    answerPuzzle: answerPuzzle,
    save: function () { saveGame(false); },
    exportCode: function () { return game ? encodeSave(game) : ""; },
    importCode: function (code) {
      game = decodeSave(code);
      restoreWorldFlags();
      localStorage.setItem(SAVE_KEY, JSON.stringify(game));
      mode = "overworld";
      hideAll();
      setStatus();
    },
    heal: healParty,
    giveCapsules: function (n) { if (game) game.inventory.glassware.beaker = n; },
    giveGlassware: function (counts) {
      if (!game) return;
      GLASSWARE_KEYS.forEach(function (key) {
        if (counts && typeof counts[key] === "number") game.inventory.glassware[key] = counts[key];
      });
      setStatus();
    },
    openIndex: openIndex,
    openParty: openParty,
    movesFor: movesFor,
    talkCarneal: function () { talk({ id: "carneal" }); },
    talkBohr: function () { talk({ id: "bohr", leader: true }); },
    spritesReady: function () {
      if (!window.PQ_SPRITES || !window.PQArt) return false;
      return ["1", "8", "11", "17", "carneal", "bohr"].every(function (k) {
        return window.PQArt.spriteReady(k);
      });
    }
  };

  if (window.PQArt && window.PQArt.preloadSprites) window.PQArt.preloadSprites();
  applyDomSprites();
  showTitle();
  requestAnimationFrame(loop);
})();
