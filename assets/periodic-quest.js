/* Periodic Quest — Regions 1 and 2.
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
    TM: "Metals",
    NM: "Nonmetals",
    ML: "Metalloids",
    RA: "Rare Earth"
  };
  const TYPE_KEYS = ["RM", "HA", "NG", "TM", "NM", "ML", "RA"];
  const ALKALI_Z = { 3: true, 11: true, 19: true, 37: true, 55: true, 87: true };
  const ALKALINE_Z = { 4: true, 12: true, 20: true, 38: true, 56: true, 88: true };

  const PROP = {
    TH: "Thermal",
    OX: "Oxidizer",
    EL: "Electric",
    CR: "Crystal",
    CY: "Cryo",
    ST: "Structural",
    MG: "Magnetic",
    RD: "Radioactive"
  };
  const PROP_KEYS = ["TH", "OX", "EL", "CR", "CY", "ST", "MG", "RD"];
  const PROP_CHART = {
    TH: { TH: 0.5, OX: 1, EL: 1, CR: 2, CY: 2, ST: 0.5, MG: 1, RD: 1 },
    OX: { TH: 2, OX: 1, EL: 1, CR: 0.5, CY: 1, ST: 2, MG: 1, RD: 0.5 },
    EL: { TH: 1, OX: 1, EL: 0.5, CR: 0.5, CY: 2, ST: 1, MG: 2, RD: 1 },
    CR: { TH: 1, OX: 2, EL: 2, CR: 1, CY: 1, ST: 0.5, MG: 1, RD: 0.5 },
    CY: { TH: 2, OX: 1, EL: 2, CR: 1, CY: 0.5, ST: 1, MG: 0.5, RD: 1 },
    ST: { TH: 1, OX: 0.5, EL: 1, CR: 2, CY: 1, ST: 1, MG: 0.5, RD: 2 },
    MG: { TH: 0.5, OX: 0.5, EL: 1, CR: 1, CY: 1, ST: 2, MG: 1, RD: 2 },
    RD: { TH: 1, OX: 2, EL: 0.5, CR: 1, CY: 0.5, ST: 1, MG: 2, RD: 1 }
  };
  const REGION1_PROP = {
    1: ["TH", 2.20], 2: ["CY", null], 3: ["EL", 0.98], 4: ["ST", 1.57],
    5: ["CR", 2.04], 6: ["CR", 2.55], 7: ["CY", 3.04], 8: ["OX", 3.44],
    9: ["OX", 3.98], 10: ["EL", null], 11: ["TH", 0.93], 12: ["TH", 1.31],
    13: ["ST", 1.61], 14: ["EL", 1.90], 15: ["TH", 2.19], 16: ["CR", 2.58],
    17: ["OX", 3.16], 18: ["CY", null], 19: ["TH", 0.82], 20: ["ST", 1.00],
    26: ["MG", 1.83], 29: ["EL", 1.90]
  };
  const PROP_DEFAULT = { TM: "ST", RM: "TH", HA: "OX", NG: "CY", NM: "CR", ML: "EL", RA: "MG" };
  const TABLE_PROP = {
    22: "ST", 24: "ST", 25: "MG", 27: "MG", 28: "MG", 30: "EL",
    32: "CR", 33: "CR", 34: "CR", 35: "OX", 36: "CY",
    37: "TH", 38: "ST", 43: "RD", 47: "EL",
    51: "CR", 52: "CR", 53: "OX", 54: "EL",
    55: "TH", 56: "ST", 61: "RD", 64: "MG",
    74: "ST", 78: "ST", 79: "EL", 80: "EL", 82: "ST"
  };
  const EN_DEFAULT = {
    21: 1.36, 22: 1.54, 23: 1.63, 24: 1.66, 25: 1.55, 27: 1.88, 28: 1.91, 30: 1.65,
    31: 1.81, 32: 2.01, 33: 2.18, 34: 2.55, 35: 2.96, 36: null, 37: 0.82, 38: 0.95,
    39: 1.22, 40: 1.33, 41: 1.60, 42: 2.16, 43: 1.90, 44: 2.20, 45: 2.28, 46: 2.20,
    47: 1.93, 48: 1.69, 49: 1.78, 50: 1.96, 51: 2.05, 52: 2.10, 53: 2.66, 54: null,
    55: 0.79, 56: 0.89, 57: 1.10, 58: 1.12, 59: 1.13, 60: 1.14, 61: 1.13, 62: 1.17,
    63: 1.20, 64: 1.20, 65: 1.10, 66: 1.22, 67: 1.23, 68: 1.24, 69: 1.25, 70: 1.10,
    71: 1.27, 72: 1.30, 73: 1.50, 74: 2.36, 75: 1.90, 76: 2.20, 77: 2.20, 78: 2.28,
    79: 2.54, 80: 2.00, 81: 1.62, 82: 2.33, 83: 2.02, 84: 2.00, 85: 2.20, 86: null,
    87: 0.70, 88: 0.90, 89: 1.10, 90: 1.30, 91: 1.50, 92: 1.38, 93: 1.36, 94: 1.28,
    95: 1.13, 96: 1.28, 97: 1.30, 98: 1.30, 99: 1.30, 100: 1.30, 101: 1.30, 102: 1.30,
    103: 1.30, 104: 1.30, 105: 1.30, 106: 1.30, 107: 1.30, 108: 1.30, 109: 1.30,
    110: 1.30, 111: 1.30, 112: 1.30, 113: 1.30, 114: 1.30, 115: 1.30, 116: 1.30,
    117: 1.30, 118: null
  };
  const PROP_MOVE = { TH: "heat", OX: "pull", EL: "volt", CR: "shard", CY: "frost", ST: "crush", MG: "flux", RD: "decay" };

  /* Attacker -> defender multipliers. Noble gases resist most hits. */
  const CHART = {
    RM: { RM: 1, HA: 0.5, NG: 0.5, TM: 1, NM: 2, ML: 2, RA: 1 },
    HA: { RM: 2, HA: 1, NG: 0.5, TM: 2, NM: 1, ML: 0.5, RA: 1 },
    NG: { RM: 0.5, HA: 0.5, NG: 0.5, TM: 0.5, NM: 0.5, ML: 0.5, RA: 0.5 },
    TM: { RM: 1, HA: 1, NG: 0.5, TM: 1, NM: 2, ML: 1, RA: 2 },
    NM: { RM: 2, HA: 2, NG: 0.5, TM: 0.5, NM: 1, ML: 1, RA: 1 },
    ML: { RM: 0.5, HA: 2, NG: 2, TM: 0.5, NM: 1, ML: 1, RA: 1 },
    RA: { RM: 1, HA: 1, NG: 2, TM: 2, NM: 0.5, ML: 0.5, RA: 1 }
  };

  const MOVES = {
    spark: { name: "Spark Kick", type: "RM", power: 40, acc: 100, maxUses: 15 },
    valence: { name: "Valence Strike", type: "NM", power: 40, acc: 100, maxUses: 15 },
    snatch: { name: "Electron Snatch", type: "HA", power: 45, acc: 95, maxUses: 15 },
    bond: { name: "Covalent Lash", type: "NM", power: 50, acc: 95, maxUses: 10 },
    burst: { name: "Exothermic Burst", type: "RM", power: 55, acc: 90, maxUses: 10 },
    oxide: { name: "Covalent Guard", type: "NM", power: 0, acc: 100, buff: "def", maxUses: 15 },
    catalyst: { name: "Catalyst Boost", type: "TM", power: 0, acc: 100, buff: "atk", maxUses: 15 },
    barrier: { name: "Inert Barrier", type: "NG", power: 0, acc: 100, buff: "def", maxUses: 15 },
    flash: { name: "Plasma Flash", type: "NG", power: 30, acc: 100, maxUses: 15 },
    chill: { name: "Cryo Chill", type: "NG", power: 35, acc: 100, maxUses: 15 },
    alloy: { name: "Alloy Bash", type: "TM", power: 45, acc: 100, maxUses: 15 },
    circuit: { name: "Circuit Pulse", type: "ML", power: 40, acc: 100, maxUses: 15 },
    ionize: { name: "Ion Trail", type: "RA", power: 50, acc: 90, maxUses: 10 },
    rust: { name: "Halide Fang", type: "HA", power: 50, acc: 95, maxUses: 10 },
    kindle: { name: "Kindle Charge", type: "RM", power: 0, acc: 100, buff: "atk", maxUses: 15 },
    veil: { name: "Halide Shell", type: "HA", power: 0, acc: 100, buff: "def", maxUses: 15 },
    lattice: { name: "Lattice Guard", type: "ML", power: 0, acc: 100, buff: "def", maxUses: 15 },
    surge: { name: "Orbital Surge", type: "RA", power: 0, acc: 100, buff: "atk", maxUses: 15 },
    aurora: { name: "Aurora Pulse", type: "NG", power: 40, acc: 100, maxUses: 15 },
    heat: { name: "Heat Surge", type: "TH", kind: "prop", power: 45, acc: 95, maxUses: 15 },
    pull: { name: "Electron Pull", type: "OX", kind: "prop", power: 45, acc: 95, maxUses: 15 },
    volt: { name: "Volt Arc", type: "EL", kind: "prop", power: 45, acc: 95, maxUses: 15 },
    shard: { name: "Lattice Shard", type: "CR", kind: "prop", power: 45, acc: 100, maxUses: 15 },
    frost: { name: "Absolute Frost", type: "CY", kind: "prop", power: 45, acc: 100, maxUses: 15 },
    crush: { name: "Tensile Slam", type: "ST", kind: "prop", power: 45, acc: 100, maxUses: 15 },
    flux: { name: "Flux Slam", type: "MG", kind: "prop", power: 45, acc: 95, maxUses: 15 },
    decay: { name: "Gamma Decay", type: "RD", kind: "prop", power: 45, acc: 95, maxUses: 15 },
    cleave: { name: "Metallic Cleave", type: "TM", power: 52, acc: 95, maxUses: 10 },
    bandgap: { name: "Bandgap Pulse", type: "ML", power: 52, acc: 95, maxUses: 10 },
    flare: { name: "F-Orbital Flare", type: "RA", power: 55, acc: 90, maxUses: 10 },
    collision: { name: "Collision", type: "NM", power: 25, acc: 100, maxUses: Infinity, neutral: true }
  };

  const LEARN = {
    RM: ["spark", "kindle", "burst"],
    HA: ["snatch", "veil", "rust"],
    NG: ["flash", "barrier", "chill"],
    TM: ["alloy", "catalyst", "cleave"],
    NM: ["valence", "oxide", "bond"],
    ML: ["circuit", "lattice", "bandgap"],
    RA: ["ionize", "surge", "flare"]
  };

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
  const REGION2 = [21, 22, 23, 24, 25, 27, 28, 30, 31, 32, 33, 34, 35, 36, 37, 38];
  const PLAYABLE = REGION1.concat(REGION2);

  const GLASSWARE_KEYS = ["beaker", "graduated_cylinder", "erlenmeyer_flask", "volumetric_flask"];
  const ITEM_KEYS = ["buffer", "catalyst", "inhibitor", "recharge"];
  const ITEMS = {
    buffer: { name: "Buffer Solution", article: "a", cost: 25, effect: "Heal 30 HP", badge: "+30 HP", cls: "hp" },
    catalyst: { name: "Catalyst Vial", article: "a", cost: 35, effect: "+35% Attack", badge: "ATK UP", cls: "atk" },
    inhibitor: { name: "Inhibitor Gel", article: "an", cost: 35, effect: "+35% Defense", badge: "DEF UP", cls: "def" },
    recharge: { name: "Ion Recharge", article: "an", cost: 40, effect: "+6 uses", badge: "+6 USES", cls: "uses" }
  };
  const SHOP_GLASS = {
    beaker: 8,
    graduated_cylinder: 15,
    erlenmeyer_flask: 22,
    volumetric_flask: 40
  };
  const PICKUPS = [
    { id: "r1_catalyst", map: "route1", x: 5, y: 8, item: "catalyst", ground: "\"" },
    { id: "r2_inhibitor", map: "route2", x: 6, y: 12, item: "inhibitor", ground: "\"" },
    { id: "r2_recharge", map: "route2", x: 14, y: 6, item: "recharge", ground: "," },
    { id: "r3_buffer", map: "route3", x: 8, y: 7, item: "buffer", ground: "\"" },
    { id: "r4_catalyst", map: "route4", x: 20, y: 13, item: "catalyst", ground: "\"" }
  ];
  const RETIRED_PICKUPS = [
    { id: "town_buffer", map: "town", x: 4, y: 13, ground: "=" },
    { id: "r1_buffer", map: "route1", x: 21, y: 12, ground: "," },
    { id: "r2_catalyst", map: "route2", x: 10, y: 12, ground: "\"" }
  ];
  const BATTLE_BEAT_MS = 620;
  const BATTLE_END_MS = 1600;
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
    29: "Copper is a reddish transition metal prized for electrical wiring and pipes.",
    21: "Scandium is a light transition metal used in strong aerospace alloys.",
    22: "Titanium is a strong, corrosion-resistant transition metal used in implants and aircraft.",
    23: "Vanadium is a transition metal that toughens steel and shows colorful ions.",
    24: "Chromium is a hard transition metal that gives stainless steel its shine.",
    25: "Manganese is a transition metal used in steel and in dry-cell batteries.",
    27: "Cobalt is a magnetic transition metal used in blue pigments and superalloys.",
    28: "Nickel is a transition metal used in coins, stainless steel, and rechargeable batteries.",
    30: "Zinc is a transition metal that galvanizes iron and is needed by enzymes.",
    31: "Gallium is a soft metal that melts in a warm hand.",
    32: "Germanium is a metalloid semiconductor used in electronics and fiber optics.",
    33: "Arsenic is a metalloid; its compounds are toxic and were once used in pesticides.",
    34: "Selenium is a nonmetal used in photocells and as a trace nutrient.",
    35: "Bromine is a reddish-brown halogen liquid at room temperature.",
    36: "Krypton is a noble gas used in some bright lamps and lasers.",
    37: "Rubidium is a soft alkali metal that is even more reactive than potassium.",
    38: "Strontium is an alkaline earth metal whose salts burn bright red in fireworks."
  };

  /* Approximate classroom values used only to shape battle stats. */
  const PROPS = {
    1: { rad: 53, en: 2.2, ie: 1312, mass: 1 },
    2: { rad: 31, en: 2.0, ie: 2372, mass: 4 },
    3: { rad: 167, en: 0.98, ie: 520, mass: 7 },
    4: { rad: 112, en: 1.57, ie: 900, mass: 9 },
    5: { rad: 87, en: 2.04, ie: 801, mass: 11 },
    6: { rad: 67, en: 2.55, ie: 1086, mass: 12 },
    7: { rad: 56, en: 3.04, ie: 1402, mass: 14 },
    8: { rad: 48, en: 3.44, ie: 1314, mass: 16 },
    9: { rad: 42, en: 3.98, ie: 1681, mass: 19 },
    10: { rad: 38, en: 2.0, ie: 2081, mass: 20 },
    11: { rad: 190, en: 0.93, ie: 496, mass: 23 },
    12: { rad: 145, en: 1.31, ie: 738, mass: 24 },
    13: { rad: 118, en: 1.61, ie: 578, mass: 27 },
    14: { rad: 111, en: 1.9, ie: 786, mass: 28 },
    15: { rad: 98, en: 2.19, ie: 1012, mass: 31 },
    16: { rad: 88, en: 2.58, ie: 1000, mass: 32 },
    17: { rad: 79, en: 3.16, ie: 1251, mass: 35 },
    18: { rad: 71, en: 2.0, ie: 1521, mass: 40 },
    19: { rad: 243, en: 0.82, ie: 419, mass: 39 },
    20: { rad: 194, en: 1.0, ie: 590, mass: 40 },
    26: { rad: 156, en: 1.83, ie: 762, mass: 56 },
    29: { rad: 145, en: 1.9, ie: 745, mass: 64 },
    21: { rad: 170, en: 1.36, ie: 633, mass: 45 },
    22: { rad: 160, en: 1.54, ie: 659, mass: 48 },
    23: { rad: 153, en: 1.63, ie: 651, mass: 51 },
    24: { rad: 139, en: 1.66, ie: 653, mass: 52 },
    25: { rad: 139, en: 1.55, ie: 717, mass: 55 },
    27: { rad: 126, en: 1.88, ie: 760, mass: 59 },
    28: { rad: 124, en: 1.91, ie: 737, mass: 59 },
    30: { rad: 134, en: 1.65, ie: 906, mass: 65 },
    31: { rad: 135, en: 1.81, ie: 579, mass: 70 },
    32: { rad: 122, en: 2.01, ie: 762, mass: 73 },
    33: { rad: 119, en: 2.18, ie: 947, mass: 75 },
    34: { rad: 120, en: 2.55, ie: 941, mass: 79 },
    35: { rad: 120, en: 2.96, ie: 1140, mass: 80 },
    36: { rad: 116, en: 2.0, ie: 1351, mass: 84 },
    37: { rad: 265, en: 0.82, ie: 403, mass: 85 },
    38: { rad: 219, en: 0.95, ie: 549, mass: 88 },
    39: { rad: 190, en: 1.22, ie: 600, mass: 89 },
    40: { rad: 175, en: 1.33, ie: 640, mass: 91 },
    41: { rad: 164, en: 1.60, ie: 652, mass: 93 },
    42: { rad: 154, en: 2.16, ie: 684, mass: 96 },
    43: { rad: 147, en: 1.90, ie: 702, mass: 98 },
    44: { rad: 146, en: 2.20, ie: 710, mass: 101 },
    45: { rad: 142, en: 2.28, ie: 720, mass: 103 },
    46: { rad: 139, en: 2.20, ie: 804, mass: 106 },
    47: { rad: 145, en: 1.93, ie: 731, mass: 108 },
    48: { rad: 144, en: 1.69, ie: 868, mass: 112 },
    49: { rad: 142, en: 1.78, ie: 558, mass: 115 },
    50: { rad: 139, en: 1.96, ie: 709, mass: 119 },
    51: { rad: 139, en: 2.05, ie: 834, mass: 122 },
    52: { rad: 138, en: 2.10, ie: 869, mass: 128 },
    53: { rad: 139, en: 2.66, ie: 1008, mass: 127 },
    54: { rad: 140, en: 2.0, ie: 1170, mass: 131 },
    55: { rad: 298, en: 0.79, ie: 376, mass: 133 },
    56: { rad: 253, en: 0.89, ie: 503, mass: 137 },
    57: { rad: 195, en: 1.10, ie: 538, mass: 139 },
    58: { rad: 185, en: 1.12, ie: 534, mass: 140 },
    59: { rad: 247, en: 1.13, ie: 527, mass: 141 },
    60: { rad: 206, en: 1.14, ie: 533, mass: 144 },
    61: { rad: 205, en: 1.13, ie: 540, mass: 145 },
    62: { rad: 238, en: 1.17, ie: 545, mass: 150 },
    63: { rad: 231, en: 1.20, ie: 547, mass: 152 },
    64: { rad: 233, en: 1.20, ie: 593, mass: 157 },
    65: { rad: 225, en: 1.10, ie: 566, mass: 159 },
    66: { rad: 228, en: 1.22, ie: 573, mass: 163 },
    67: { rad: 226, en: 1.23, ie: 581, mass: 165 },
    68: { rad: 226, en: 1.24, ie: 589, mass: 167 },
    69: { rad: 222, en: 1.25, ie: 597, mass: 169 },
    70: { rad: 222, en: 1.10, ie: 603, mass: 173 },
    71: { rad: 217, en: 1.27, ie: 524, mass: 175 },
    72: { rad: 175, en: 1.30, ie: 659, mass: 178 },
    73: { rad: 170, en: 1.50, ie: 761, mass: 181 },
    74: { rad: 162, en: 2.36, ie: 770, mass: 184 },
    75: { rad: 151, en: 1.90, ie: 760, mass: 186 },
    76: { rad: 144, en: 2.20, ie: 840, mass: 190 },
    77: { rad: 141, en: 2.20, ie: 880, mass: 192 },
    78: { rad: 136, en: 2.28, ie: 870, mass: 195 },
    79: { rad: 136, en: 2.54, ie: 890, mass: 197 },
    80: { rad: 132, en: 2.00, ie: 1007, mass: 201 },
    81: { rad: 145, en: 1.62, ie: 589, mass: 204 },
    82: { rad: 146, en: 2.33, ie: 716, mass: 207 },
    83: { rad: 148, en: 2.02, ie: 703, mass: 209 },
    84: { rad: 140, en: 2.00, ie: 812, mass: 209 },
    85: { rad: 150, en: 2.20, ie: 920, mass: 210 },
    86: { rad: 150, en: 2.0, ie: 1037, mass: 222 },
    87: { rad: 348, en: 0.70, ie: 380, mass: 223 },
    88: { rad: 283, en: 0.90, ie: 509, mass: 226 },
    89: { rad: 260, en: 1.10, ie: 499, mass: 227 },
    90: { rad: 237, en: 1.30, ie: 587, mass: 232 },
    91: { rad: 243, en: 1.50, ie: 568, mass: 231 },
    92: { rad: 240, en: 1.38, ie: 598, mass: 238 },
    93: { rad: 221, en: 1.36, ie: 605, mass: 237 },
    94: { rad: 243, en: 1.28, ie: 585, mass: 244 },
    95: { rad: 244, en: 1.13, ie: 578, mass: 243 },
    96: { rad: 245, en: 1.28, ie: 581, mass: 247 },
    97: { rad: 244, en: 1.30, ie: 601, mass: 247 },
    98: { rad: 245, en: 1.30, ie: 608, mass: 251 },
    99: { rad: 245, en: 1.30, ie: 619, mass: 252 },
    100: { rad: 245, en: 1.30, ie: 627, mass: 257 },
    101: { rad: 246, en: 1.30, ie: 635, mass: 258 },
    102: { rad: 246, en: 1.30, ie: 642, mass: 259 },
    103: { rad: 246, en: 1.30, ie: 470, mass: 266 },
    104: { rad: 157, en: 1.30, ie: 580, mass: 267 },
    105: { rad: 149, en: 1.30, ie: 665, mass: 268 },
    106: { rad: 143, en: 1.30, ie: 757, mass: 269 },
    107: { rad: 141, en: 1.30, ie: 740, mass: 270 },
    108: { rad: 134, en: 1.30, ie: 730, mass: 277 },
    109: { rad: 129, en: 1.30, ie: 800, mass: 278 },
    110: { rad: 128, en: 1.30, ie: 960, mass: 281 },
    111: { rad: 121, en: 1.30, ie: 1020, mass: 282 },
    112: { rad: 122, en: 1.30, ie: 1155, mass: 285 },
    113: { rad: 136, en: 1.30, ie: 707, mass: 286 },
    114: { rad: 143, en: 1.30, ie: 832, mass: 289 },
    115: { rad: 162, en: 1.30, ie: 538, mass: 290 },
    116: { rad: 175, en: 1.30, ie: 663, mass: 293 },
    117: { rad: 165, en: 1.30, ie: 743, mass: 294 },
    118: { rad: 157, en: 2.0, ie: 860, mass: 294 }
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
    29: ["#fed7aa", "#d97706", "#b45309", "#78350f"],
    21: ["#dbeafe", "#60a5fa", "#1d4ed8", "#1e3a8a"],
    22: ["#e2e8f0", "#94a3b8", "#475569", "#0f172a"],
    23: ["#ddd6fe", "#8b5cf6", "#6d28d9", "#4c1d95"],
    24: ["#ccfbf1", "#2dd4bf", "#0f766e", "#134e4a"],
    25: ["#fce7f3", "#f472b6", "#be185d", "#831843"],
    27: ["#dbeafe", "#3b82f6", "#1e40af", "#1e3a8a"],
    28: ["#dcfce7", "#4ade80", "#15803d", "#14532d"],
    30: ["#e0f2fe", "#38bdf8", "#0369a1", "#0c4a6e"],
    31: ["#ffedd5", "#fb923c", "#c2410c", "#7c2d12"],
    32: ["#e0e7ff", "#818cf8", "#4338ca", "#312e81"],
    33: ["#fef3c7", "#f59e0b", "#b45309", "#78350f"],
    34: ["#fef9c3", "#eab308", "#a16207", "#713f12"],
    35: ["#fecaca", "#ef4444", "#b91c1c", "#7f1d1d"],
    36: ["#d1fae5", "#34d399", "#047857", "#064e3b"],
    37: ["#fce7f3", "#fb7185", "#be123c", "#881337"],
    38: ["#ffedd5", "#fdba74", "#ea580c", "#9a3412"]
  };

  const ELEMENTS = [null];
  PT_RAW.forEach(function (row) {
    const mapped = REGION1_PROP[row[0]];
    const family = row[3];
    const z = row[0];
    let prop = mapped ? mapped[0] : (TABLE_PROP[z] || (PROP_DEFAULT[family] || "CR"));
    if (!mapped && (z === 43 || z === 61 || z >= 84)) prop = "RD";
    ELEMENTS[row[0]] = {
      z: row[0],
      symbol: row[1],
      name: row[2],
      type: family,
      prop: prop,
      en: mapped ? mapped[1] : (family === "NG" ? null : (EN_DEFAULT[row[0]] != null ? EN_DEFAULT[row[0]] : 1.5)),
      period: row[4],
      region1: REGION1.indexOf(row[0]) !== -1,
      playable: PLAYABLE.indexOf(row[0]) !== -1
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
    dialogueSpeaker: document.getElementById("pq-dialogue-speaker"),
    dialoguePortrait: document.getElementById("pq-dialogue-portrait"),
    starter: document.getElementById("pq-starter"),
    battle: document.getElementById("pq-battle"),
    battleLog: document.getElementById("pq-battle-log"),
    battleTap: document.getElementById("pq-battle-tap"),
    battleMenu: document.getElementById("pq-battle-menu"),
    battleBox: document.getElementById("pq-battle-box"),
    shop: document.getElementById("pq-shop"),
    shopCredits: document.getElementById("pq-shop-credits"),
    shopList: document.getElementById("pq-shop-list"),
    bag: document.getElementById("pq-bag"),
    bagCredits: document.getElementById("pq-bag-credits"),
    bagItems: document.getElementById("pq-bag-items"),
    bagGlass: document.getElementById("pq-bag-glass"),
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
  let trainerAlert = null;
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

  function emptyItems() {
    return { buffer: 0, catalyst: 0, inhibitor: 0, recharge: 0 };
  }

  function starterItems() {
    return { buffer: 1, catalyst: 1, inhibitor: 0, recharge: 0 };
  }

  function totalItems() {
    if (!game || !game.inventory || !game.inventory.items) return 0;
    return ITEM_KEYS.reduce(function (sum, key) {
      return sum + (game.inventory.items[key] || 0);
    }, 0);
  }

  function itemSummary() {
    if (!game || !game.inventory || !game.inventory.items) return "Battle Items: none yet";
    return "Battle Items · " + ITEM_KEYS.map(function (key) {
      return ITEMS[key].name + " " + (game.inventory.items[key] || 0);
    }).join(" · ");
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

  function familyLabel(z) {
    if (ALKALI_Z[z]) return "Alkali Metal";
    if (ALKALINE_Z[z]) return "Alkaline Earth Metal";
    const el = ELEMENTS[z];
    return el ? (TYPE[el.type] || "") : "";
  }

  function familyBadge(z) {
    const el = ELEMENTS[z];
    if (!el) return "";
    if (ALKALI_Z[z]) return "<span class=\"pq-type-badge type-alkali\">Alkali Metal</span>";
    if (ALKALINE_Z[z]) return "<span class=\"pq-type-badge type-alkaline-earth\">Alkaline Earth Metal</span>";
    return typeBadge(el.type);
  }

  function creatureDrawSize(z, base) {
    let mul = 1;
    if (z <= 10) mul = 0.78;
    else if (z <= 20) mul = 0.86;
    else if (z <= 38) mul = 0.96;
    else if (z <= 54) mul = 1.08;
    else mul = 1.18;
    return Math.round(base * mul);
  }

  function playableCount() { return PLAYABLE.length; }

  function badgeLabel() {
    if (!game) return "none";
    if (game.badges[1]) return "Trends";
    if (game.badges[0]) return "Orbital";
    return "none";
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
    const items = emptyItems();
    if (data.inventory.items && typeof data.inventory.items === "object") {
      ITEM_KEYS.forEach(function (key) {
        items[key] = Math.max(0, parseInt(data.inventory.items[key], 10) || 0);
      });
    }
    data.inventory.items = items;
    if (typeof data.credits !== "number" || !isFinite(data.credits)) data.credits = 50;
    data.credits = Math.max(0, Math.floor(data.credits));
    if (!data.flags.pickupsCollected || typeof data.flags.pickupsCollected !== "object") data.flags.pickupsCollected = {};
    if (!data.flags.trainersDefeated || typeof data.flags.trainersDefeated !== "object") data.flags.trainersDefeated = {};
    if (!data.flags.gymTrainers || typeof data.flags.gymTrainers !== "object") data.flags.gymTrainers = {};
    if (!data.flags.gymQuiz || typeof data.flags.gymQuiz !== "object") data.flags.gymQuiz = {};
    if (!data.flags.gym2Trainers || typeof data.flags.gym2Trainers !== "object") data.flags.gym2Trainers = {};
    ["atomGateCleared", "trendsGateCleared", "atomGradGiven", "route2SupplyTaken",
      "radiusGateCleared", "ieGateCleared", "enGateCleared", "gym2Won"].forEach(function (key) {
      if (typeof data.flags[key] !== "boolean") data.flags[key] = false;
    });
    if (data.flags.gymWon) {
      data.flags.trendsGateCleared = true;
      data.flags.gymTrainers.kai = true;
      data.flags.gymTrainers.maya = true;
      data.flags.gymTrainers.devon = true;
    }
    if (data.flags.gym2Won) {
      data.flags.radiusGateCleared = true;
      data.flags.ieGateCleared = true;
      data.flags.enGateCleared = true;
      data.flags.gym2Trainers.iris = true;
      data.flags.gym2Trainers.noah = true;
      data.flags.gym2Trainers.lina = true;
      if (data.badges) data.badges[1] = true;
    }
    migratePartyMoves(data);
    return data;
  }

  function movesFor(z, level) {
    const el = ELEMENTS[z];
    if (!el) return [];
    const family = LEARN[el.type] || LEARN.NM;
    const moves = [family[0], family[1], PROP_MOVE[el.prop] || "heat"];
    if (level >= 8) moves.push(family[2] || family[0]);
    return moves;
  }

  function maxUsesFor(id) {
    const move = MOVES[id];
    if (!move || move.maxUses == null || move.maxUses === Infinity) return Infinity;
    return move.maxUses;
  }

  function ensureUses(mon) {
    if (!mon) return;
    if (!mon.uses || typeof mon.uses !== "object") mon.uses = {};
    (mon.moves || []).forEach(function (id) {
      if (typeof mon.uses[id] !== "number") mon.uses[id] = maxUsesFor(id);
    });
  }

  function restoreUses(mon) {
    if (!mon) return;
    mon.uses = {};
    (mon.moves || []).forEach(function (id) {
      mon.uses[id] = maxUsesFor(id);
    });
  }

  function remainingUses(mon, id) {
    ensureUses(mon);
    if (id === "collision") return Infinity;
    return typeof mon.uses[id] === "number" ? mon.uses[id] : maxUsesFor(id);
  }

  function usesLabel(mon, id) {
    const max = maxUsesFor(id);
    if (max === Infinity) return "∞";
    return remainingUses(mon, id) + "/" + max;
  }

  function allMovesEmpty(mon) {
    ensureUses(mon);
    return (mon.moves || []).every(function (id) { return remainingUses(mon, id) <= 0; });
  }

  function migrateCreature(mon) {
    if (!mon || !ELEMENTS[mon.z]) return;
    mon.moves = movesFor(mon.z, mon.level || 1).filter(function (id) { return !!MOVES[id]; });
    ensureUses(mon);
  }

  function migratePartyMoves(data) {
    (data.party || []).forEach(migrateCreature);
    (data.box || []).forEach(migrateCreature);
  }

  function restoreWorldFlags() {
    if (!game) return;
    setTile(MAPS.route1.tiles, 18, 10, game.flags.routeFlaskTaken ? "=" : "L");
    if (MAPS.route2) setTile(MAPS.route2.tiles, 4, 4, game.flags.route2SupplyTaken ? "," : "L");
    if (!game.flags.pickupsCollected) game.flags.pickupsCollected = {};
    PICKUPS.forEach(function (spot) {
      const map = MAPS[spot.map];
      if (!map) return;
      setTile(map.tiles, spot.x, spot.y, game.flags.pickupsCollected[spot.id] ? spot.ground : "I");
    });
    RETIRED_PICKUPS.forEach(function (spot) {
      const map = MAPS[spot.map];
      if (!map) return;
      if (tileAt(map, spot.x, spot.y) === "I") setTile(map.tiles, spot.x, spot.y, spot.ground);
    });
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
        route2SupplyTaken: false,
        gateCleared: false,
        atomGateCleared: false,
        trendsGateCleared: false,
        atomGradGiven: false,
        trainersDefeated: {},
        gymTrainers: {},
        gymQuiz: {},
        gymWon: false,
        radiusGateCleared: false,
        ieGateCleared: false,
        enGateCleared: false,
        gym2Trainers: {},
        gym2Won: false,
        firstWild: false,
        healedOnce: false,
        pickupsCollected: {}
      },
      party: [],
      box: [],
      inventory: { glassware: emptyGlassware(), items: starterItems() },
      credits: 80,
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
    const p = PROPS[z] || { rad: 100, en: 2.0, ie: 800, mass: 20 };
    const el = ELEMENTS[z];
    let hp = 28 + Math.round(Math.sqrt(p.mass) * 3.0) + (el.type === "NG" ? 14 : 0) + (el.type === "TM" ? 8 : 0);
    const en = (el.en != null ? el.en : (p.en != null ? p.en : 2.0));
    const reactivity = Math.abs(en - 2.0);
    let atk = 12 + Math.round(reactivity * 8) + (el.type === "RM" ? 2 : 0) + (el.type === "HA" ? 2 : 0);
    let def = 8 + Math.round(p.ie / 180) + (el.type === "NG" ? 8 : 0) + (el.type === "TM" ? 4 : 0);
    let spd = 8 + Math.round((220 - Math.min(p.rad, 220)) / 18) + (el.type === "RM" ? 3 : 0);
    if (el.type === "NG") atk = Math.max(8, atk - 5);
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
    const mon = {
      id: "c" + z + "-" + Math.random().toString(36).slice(2, 8),
      z: z,
      level: level,
      xp: 0,
      hp: st.maxHp,
      maxHp: st.maxHp,
      moves: movesFor(z, level),
      uses: {}
    };
    restoreUses(mon);
    return mon;
  }

  function refreshStats(mon) {
    const st = statsAt(mon.z, mon.level);
    const ratio = mon.maxHp ? mon.hp / mon.maxHp : 1;
    mon.maxHp = st.maxHp;
    mon.hp = Math.max(1, Math.round(st.maxHp * ratio));
    mon.moves = movesFor(mon.z, mon.level);
    ensureUses(mon);
  }

  function xpNeed(level) { return 12 + level * 8; }

  function gainXp(mon, amount) {
    const notes = [];
    mon.xp += amount;
    while (mon.xp >= xpNeed(mon.level) && mon.level < 30) {
      mon.xp -= xpNeed(mon.level);
      const beforeMoves = (mon.moves || []).slice();
      mon.level += 1;
      refreshStats(mon);
      mon.hp = mon.maxHp;
      notes.push(ELEMENTS[mon.z].name + " grew to Lv " + mon.level + "!");
      (mon.moves || []).forEach(function (id) {
        if (beforeMoves.indexOf(id) === -1 && MOVES[id]) {
          notes.push(ELEMENTS[mon.z].name + " learned " + MOVES[id].name + "!");
        }
      });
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
    for (let y = 0; y < 22; y++) {
      if (y !== 9 && y !== 10 && y !== 11) setTile(rows, 16, y, "W");
      if (y !== 10 && y !== 11) setTile(rows, 24, y, "W");
    }
    setTile(rows, 16, 9, "G");
    setTile(rows, 16, 10, "G");
    setTile(rows, 16, 11, "G");
    setTile(rows, 24, 10, "G");
    setTile(rows, 24, 11, "G");
    rect(rows, 26, 7, 4, 5, "H");
    setTile(rows, 27, 11, "D");
    setTile(rows, 28, 11, "D");
    setTile(rows, 22, 8, "S");
    setTile(rows, 15, 8, "S");
    setTile(rows, 18, 10, "L");
    setTile(rows, 5, 8, "I");
    return {
      id: "route1",
      name: "Route 1: Atomic Trail",
      w: 32, h: 22, tiles: rows, indoor: false,
      warps: [
        { x: 1, y: 10, to: "town", tx: 21, ty: 12, dir: "left" },
        { x: 1, y: 11, to: "town", tx: 21, ty: 13, dir: "left" },
        { x: 27, y: 11, to: "route2", tx: 2, ty: 8, dir: "right", needGate: "gateCleared" },
        { x: 28, y: 11, to: "route2", tx: 2, ty: 9, dir: "right", needGate: "gateCleared" }
      ],
      npcs: [
        { id: "guide", name: "Trail Guide", x: 6, y: 12, pal: "studentA", lines: ["Hydrogen likes the grass just outside town.", "Weaken a wild element, then open Glassware and throw a Beaker or better flask."] },
        { id: "mia", name: "Marching Band Mia", x: 9, y: 10, pal: "studentA", trainer: true, dir: "left", sight: 3, team: [[1, 4]], lines: ["Marching Band Mia: Keep the tempo! Hydrogen hits on the downbeat."], tip: "Hydrogen is light and speedy, like a piccolo run. Weaken it, then throw glassware." },
        { id: "scoutleo", name: "Varsity Track Leo", x: 13, y: 11, pal: "studentB", trainer: true, dir: "left", sight: 3, team: [[3, 4], [6, 5]], lines: ["Varsity Track Leo: On your mark! Lithium and carbon bring the speed and energy."], tip: "Lithium is a speedy alkali metal. Carbon stores energy in strong networks." },
        { id: "zoe", name: "Theater Kid Zoe", x: 20, y: 10, pal: "studentA", trainer: true, dir: "left", sight: 3, team: [[4, 5], [9, 5]], lines: ["Theater Kid Zoe: Places, everyone! Beryllium and fluorine are ready for a dramatic reaction!"], tip: "Fluorine pulls electrons like a spotlight. Watch those oxidizer matchups." }
      ],
      encounters: true
    };
  }

  function buildRoute2() {
    const rows = fill(24, 18, ",");
    rect(rows, 0, 0, 24, 1, "W");
    rect(rows, 0, 17, 24, 1, "W");
    rect(rows, 0, 0, 1, 18, "W");
    rect(rows, 23, 0, 1, 18, "W");
    rect(rows, 1, 8, 22, 3, "=");
    rect(rows, 4, 3, 5, 4, "\"");
    rect(rows, 11, 12, 6, 4, "\"");
    rect(rows, 17, 3, 5, 4, "\"");
    setTile(rows, 1, 8, "E");
    setTile(rows, 1, 9, "E");
    for (let y = 0; y < 18; y++) {
      if (y !== 8 && y !== 9) setTile(rows, 20, y, "W");
    }
    setTile(rows, 20, 8, "G");
    setTile(rows, 20, 9, "G");
    setTile(rows, 22, 8, "E");
    setTile(rows, 22, 9, "E");
    setTile(rows, 4, 4, "L");
    setTile(rows, 6, 12, "I");
    setTile(rows, 14, 6, "I");
    setTile(rows, 18, 10, "R");
    setTile(rows, 19, 7, "S");
    return {
      id: "route2",
      name: "Route 2: Periodic Ridge",
      w: 24, h: 18, tiles: rows, indoor: false,
      warps: [
        { x: 1, y: 8, to: "route1", tx: 26, ty: 11, dir: "left" },
        { x: 1, y: 9, to: "route1", tx: 26, ty: 12, dir: "left" },
        { x: 22, y: 8, to: "gym", tx: 9, ty: 13, dir: "up", needGate: "trendsGateCleared" },
        { x: 22, y: 9, to: "gym", tx: 10, ty: 13, dir: "up", needGate: "trendsGateCleared" }
      ],
      npcs: [
        { id: "sam", name: "Robotics Club Sam", x: 7, y: 8, pal: "studentB", trainer: true, dir: "left", sight: 3, team: [[12, 6], [14, 6]], lines: ["Robotics Club Sam: Circuit check! Magnesium and silicon keep my bots moving."], tip: "Silicon is a semiconductor. Magnesium burns bright when it reacts." },
        { id: "priya", name: "Art Club Priya", x: 12, y: 9, pal: "studentA", trainer: true, dir: "left", sight: 3, team: [[16, 6], [17, 7]], lines: ["Art Club Priya: Watch the palette! Sulfur and chlorine make the boldest colors."], tip: "Sulfur and chlorine both pull electrons. Check the property chart for matchups." },
        { id: "owen", name: "Shop Class Owen", x: 16, y: 8, pal: "studentB", trainer: true, dir: "left", sight: 3, team: [[13, 7], [26, 7]], lines: ["Shop Class Owen: Safety goggles on. Aluminum and iron are heavy-duty metals."], tip: "Aluminum wears an oxide coat. Iron is magnetic and strong in alloys." },
        { id: "ridgeaide", name: "Field Healer", x: 18, y: 11, pal: "aide", heal: true, lines: ["Field Healing Station ready. Your team is fully restored before the gym!"] },
        { id: "ridgeshop", name: "Lab Supply Clerk", x: 3, y: 10, pal: "aide", shop: true }
      ],
      encounters: true
    };
  }

  function buildGym() {
    const rows = fill(20, 16, ".");
    rect(rows, 0, 0, 20, 1, "#");
    rect(rows, 0, 15, 20, 1, "#");
    rect(rows, 0, 0, 1, 16, "#");
    rect(rows, 19, 0, 1, 16, "#");
    rect(rows, 1, 11, 18, 1, "G");
    rect(rows, 1, 8, 18, 1, "G");
    rect(rows, 1, 5, 18, 1, "G");
    setTile(rows, 9, 11, "G");
    setTile(rows, 10, 11, "G");
    setTile(rows, 9, 8, "G");
    setTile(rows, 10, 8, "G");
    setTile(rows, 9, 5, "G");
    setTile(rows, 10, 5, "G");
    setTile(rows, 9, 14, "D");
    setTile(rows, 10, 14, "D");
    setTile(rows, 19, 7, "E");
    setTile(rows, 19, 8, "E");
    setTile(rows, 16, 3, "S");
    return {
      id: "gym",
      name: "Tsarnix's Orbital Gym",
      w: 20, h: 16, tiles: rows, indoor: true,
      warps: [
        { x: 9, y: 14, to: "route2", tx: 21, ty: 8, dir: "down" },
        { x: 10, y: 14, to: "route2", tx: 21, ty: 9, dir: "down" },
        { x: 19, y: 7, to: "route3", tx: 2, ty: 10, dir: "right", needGate: "gymWon", needMsg: "The east trail to Periodic Plains opens after the Orbital Badge." },
        { x: 19, y: 8, to: "route3", tx: 2, ty: 11, dir: "right", needGate: "gymWon", needMsg: "The east trail to Periodic Plains opens after the Orbital Badge." }
      ],
      npcs: [
        { id: "kai", name: "Honor Roll Kai", x: 10, y: 12, pal: "studentA", trainer: true, gym: true, dir: "down", sight: 2, team: [[5, 7], [10, 7]], lines: ["Honor Roll Kai: Pop quiz first. Then boron and neon take the stage."], tip: "Electron shells fill from the inside out. Neon keeps a full outer shell." },
        { id: "gymmaya", name: "Quiz Bowl Maya", x: 10, y: 9, pal: "studentB", trainer: true, gym: true, dir: "down", sight: 2, team: [[7, 7], [15, 8]], lines: ["Quiz Bowl Maya: Lightning round! Nitrogen and phosphorus, go!"], tip: "Electronegativity rises toward fluorine. Nitrogen holds a tight triple bond." },
        { id: "devon", name: "Lab TA Devon", x: 10, y: 6, pal: "studentA", trainer: true, gym: true, dir: "down", sight: 2, team: [[20, 8], [26, 8]], lines: ["Lab TA Devon: Office hours are over. Calcium and iron, suit up."], tip: "Calcium is a Group 2 metal with two valence electrons. Iron is magnetic." },
        { id: "bohr", name: "Leader Tsarnix", x: 10, y: 3, pal: "leader", leader: true },
        { id: "tease", name: "Lab Aide", x: 15, y: 13, pal: "aide", tease: true }
      ]
    };
  }


  function buildRoute3() {
    const rows = fill(36, 22, ",");
    rect(rows, 0, 0, 36, 1, "W");
    rect(rows, 0, 21, 36, 1, "W");
    rect(rows, 0, 0, 1, 22, "W");
    rect(rows, 35, 0, 1, 22, "W");
    rect(rows, 1, 10, 34, 3, "=");
    rect(rows, 4, 4, 6, 4, "\"");
    rect(rows, 10, 14, 6, 4, "\"");
    rect(rows, 20, 4, 6, 4, "\"");
    rect(rows, 26, 14, 6, 4, "\"");
    setTile(rows, 1, 10, "E");
    setTile(rows, 1, 11, "E");
    for (let y = 0; y < 22; y++) {
      if (y !== 10 && y !== 11) setTile(rows, 16, y, "W");
    }
    setTile(rows, 16, 10, "G");
    setTile(rows, 16, 11, "G");
    setTile(rows, 34, 10, "E");
    setTile(rows, 34, 11, "E");
    setTile(rows, 8, 7, "I");
    setTile(rows, 15, 8, "S");
    setTile(rows, 22, 8, "R");
    return {
      id: "route3",
      name: "Route 3: Radius Trail",
      w: 36, h: 22, tiles: rows, indoor: false,
      warps: [
        { x: 1, y: 10, to: "gym", tx: 18, ty: 7, dir: "left" },
        { x: 1, y: 11, to: "gym", tx: 18, ty: 8, dir: "left" },
        { x: 34, y: 10, to: "town2", tx: 2, ty: 12, dir: "right", needGate: "radiusGateCleared", needMsg: "The Atomic Radius Gate stays sealed until the puzzle is solved." },
        { x: 34, y: 11, to: "town2", tx: 2, ty: 13, dir: "right", needGate: "radiusGateCleared", needMsg: "The Atomic Radius Gate stays sealed until the puzzle is solved." }
      ],
      npcs: [
        { id: "r3guide", name: "Plains Guide", x: 5, y: 12, pal: "studentA", lines: ["Atomic radius grows down a group and shrinks across a period.", "The gate ahead asks you to order elements by size."] },
        { id: "r3tess", name: "Garden Club Tess", x: 9, y: 10, pal: "studentA", trainer: true, dir: "left", sight: 3, team: [[19, 10], [20, 10]], lines: ["Garden Club Tess: Potassium and calcium grow big and bold on the plains!"], tip: "Potassium is an alkali metal. Calcium is an alkaline earth metal." },
        { id: "r3jamal", name: "Track Jamal", x: 22, y: 11, pal: "studentB", trainer: true, dir: "left", sight: 3, team: [[21, 11], [24, 11]], lines: ["Track Jamal: Scandium and chromium, full sprint!"], tip: "Transition metals sit in the middle of the table and often form colorful ions." },
        { id: "r3nina", name: "Photo Club Nina", x: 28, y: 10, pal: "studentA", trainer: true, dir: "left", sight: 3, team: [[31, 12], [34, 12]], lines: ["Photo Club Nina: Gallium and selenium, hold still for the shot!"], tip: "Gallium melts easily. Selenium is a nonmetal used in light sensors." },
        { id: "r3healer", name: "Trail Healer", x: 22, y: 9, pal: "aide", heal: true, lines: ["Trail Recharger ready. Your team is fully restored!"] }
      ],
      encounters: true
    };
  }

  function buildTown2() {
    const rows = fill(24, 18, ",");
    rect(rows, 0, 0, 24, 1, "W");
    rect(rows, 0, 17, 24, 1, "W");
    rect(rows, 0, 0, 1, 18, "W");
    rect(rows, 23, 0, 1, 18, "W");
    rect(rows, 8, 2, 8, 4, "H");
    rect(rows, 3, 8, 5, 4, "H");
    rect(rows, 16, 9, 5, 4, "H");
    rect(rows, 10, 6, 4, 10, "=");
    rect(rows, 4, 12, 16, 2, "=");
    setTile(rows, 1, 12, "E");
    setTile(rows, 1, 13, "E");
    setTile(rows, 22, 12, "E");
    setTile(rows, 22, 13, "E");
    setTile(rows, 6, 13, "R");
    setTile(rows, 18, 13, "S");
    return {
      id: "town2",
      name: "Periodic Plains Town",
      w: 24, h: 18, tiles: rows, indoor: false,
      warps: [
        { x: 1, y: 12, to: "route3", tx: 33, ty: 10, dir: "left" },
        { x: 1, y: 13, to: "route3", tx: 33, ty: 11, dir: "left" },
        { x: 22, y: 12, to: "route4", tx: 2, ty: 10, dir: "right" },
        { x: 22, y: 13, to: "route4", tx: 2, ty: 11, dir: "right" }
      ],
      npcs: [
        { id: "town2aide", name: "Recharger Aide", x: 6, y: 12, pal: "aide", heal: true, lines: ["Plains Recharger ready. Your team is fully restored!"] },
        { id: "town2shop", name: "Lab Supply Clerk", x: 18, y: 12, pal: "aide", shop: true },
        { id: "town2kim", name: "Kim", x: 11, y: 14, pal: "studentB", lines: ["Ionization energy is the energy needed to remove an electron.", "It generally rises up a group and across a period toward fluorine."] },
        { id: "town2rio", name: "Rio", x: 14, y: 8, pal: "studentA", lines: ["Electronegativity pulls shared electrons.", "Fluorine sits at the high corner of that trend."] }
      ]
    };
  }

  function buildRoute4() {
    const rows = fill(36, 22, ",");
    rect(rows, 0, 0, 36, 1, "W");
    rect(rows, 0, 21, 36, 1, "W");
    rect(rows, 0, 0, 1, 22, "W");
    rect(rows, 35, 0, 1, 22, "W");
    rect(rows, 1, 10, 34, 3, "=");
    rect(rows, 4, 4, 5, 4, "\"");
    rect(rows, 14, 14, 6, 4, "\"");
    rect(rows, 26, 4, 6, 4, "\"");
    setTile(rows, 1, 10, "E");
    setTile(rows, 1, 11, "E");
    for (let y = 0; y < 22; y++) {
      if (y !== 10 && y !== 11) {
        setTile(rows, 12, y, "W");
        setTile(rows, 24, y, "W");
      }
    }
    setTile(rows, 12, 10, "G");
    setTile(rows, 12, 11, "G");
    setTile(rows, 24, 10, "G");
    setTile(rows, 24, 11, "G");
    setTile(rows, 34, 10, "E");
    setTile(rows, 34, 11, "E");
    setTile(rows, 11, 8, "S");
    setTile(rows, 23, 8, "S");
    setTile(rows, 20, 13, "I");
    setTile(rows, 30, 8, "R");
    return {
      id: "route4",
      name: "Route 4: Trend Ridge",
      w: 36, h: 22, tiles: rows, indoor: false,
      warps: [
        { x: 1, y: 10, to: "town2", tx: 21, ty: 12, dir: "left" },
        { x: 1, y: 11, to: "town2", tx: 21, ty: 13, dir: "left" },
        { x: 34, y: 10, to: "gym2", tx: 9, ty: 13, dir: "up", needGate: "enGateCleared", needMsg: "The gym road stays sealed until the Electronegativity Gate opens." },
        { x: 34, y: 11, to: "gym2", tx: 10, ty: 13, dir: "up", needGate: "enGateCleared", needMsg: "The gym road stays sealed until the Electronegativity Gate opens." }
      ],
      npcs: [
        { id: "r4omar", name: "Chess Club Omar", x: 7, y: 10, pal: "studentB", trainer: true, dir: "left", sight: 3, team: [[25, 12], [27, 12]], lines: ["Chess Club Omar: Manganese and cobalt, think two moves ahead!"], tip: "Both are transition metals. Check property matchups before you swing." },
        { id: "r4bea", name: "Choir Bea", x: 18, y: 11, pal: "studentA", trainer: true, dir: "left", sight: 3, team: [[32, 13], [35, 13]], lines: ["Choir Bea: Germanium and bromine, hit the high note!"], tip: "Bromine is a halogen. Germanium is a metalloid." },
        { id: "r4luis", name: "Robotics Luis", x: 28, y: 10, pal: "studentB", trainer: true, dir: "left", sight: 3, team: [[37, 14], [38, 14]], lines: ["Robotics Luis: Rubidium and strontium power the next circuit!"], tip: "Rubidium is an alkali metal. Strontium is an alkaline earth metal." },
        { id: "r4healer", name: "Ridge Healer", x: 30, y: 9, pal: "aide", heal: true, lines: ["Ridge Healing Station ready. Your team is fully restored before the gym!"] }
      ],
      encounters: true
    };
  }

  function buildGym2() {
    const rows = fill(20, 16, ".");
    rect(rows, 0, 0, 20, 1, "#");
    rect(rows, 0, 15, 20, 1, "#");
    rect(rows, 0, 0, 1, 16, "#");
    rect(rows, 19, 0, 1, 16, "#");
    rect(rows, 1, 11, 18, 1, "G");
    rect(rows, 1, 8, 18, 1, "G");
    rect(rows, 1, 5, 18, 1, "G");
    setTile(rows, 9, 11, "G");
    setTile(rows, 10, 11, "G");
    setTile(rows, 9, 8, "G");
    setTile(rows, 10, 8, "G");
    setTile(rows, 9, 5, "G");
    setTile(rows, 10, 5, "G");
    setTile(rows, 9, 14, "D");
    setTile(rows, 10, 14, "D");
    setTile(rows, 16, 3, "S");
    return {
      id: "gym2",
      name: "Suchov's Trends Gym",
      w: 20, h: 16, tiles: rows, indoor: true,
      warps: [
        { x: 9, y: 14, to: "route4", tx: 33, ty: 10, dir: "down" },
        { x: 10, y: 14, to: "route4", tx: 33, ty: 11, dir: "down" }
      ],
      npcs: [
        { id: "iris", name: "Honor Roll Iris", x: 10, y: 12, pal: "studentA", trainer: true, gym2: true, quiz: "iris", dir: "down", sight: 2, team: [[22, 13], [30, 13]], lines: ["Honor Roll Iris: Radius check first. Then titanium and zinc take the floor."], tip: "Atomic radius shrinks across a period as nuclear charge pulls electrons in." },
        { id: "noah", name: "Quiz Bowl Noah", x: 10, y: 9, pal: "studentB", trainer: true, gym2: true, quiz: "noah", dir: "down", sight: 2, team: [[28, 14], [33, 14]], lines: ["Quiz Bowl Noah: Ionization lightning round! Nickel and arsenic, go!"], tip: "First ionization energy is higher when the outer electron is held tightly." },
        { id: "lina", name: "Lab TA Lina", x: 10, y: 6, pal: "studentA", trainer: true, gym2: true, quiz: "lina", dir: "down", sight: 2, team: [[36, 15], [35, 15]], lines: ["Lab TA Lina: Electronegativity office hours. Krypton and bromine, suit up."], tip: "Electronegativity rises toward fluorine. Noble gases are the exception students often skip." },
        { id: "suchov", name: "Leader Suchov", x: 10, y: 3, pal: "leader2", leader2: true },
        { id: "gym2aide", name: "Lab Aide", x: 15, y: 13, pal: "aide", lines: ["Clear Iris, Noah, and Lina, then challenge Leader Suchov for the Trends Badge."] }
      ]
    };
  }

  const MAPS = { lab: buildLab(), town: buildTown(), route1: buildRoute(), route2: buildRoute2(), gym: buildGym(), route3: buildRoute3(), town2: buildTown2(), route4: buildRoute4(), gym2: buildGym2() };

  const PUZZLES = {
    atom: [
      { q: "How many protons are in a carbon atom?", choices: ["4", "6", "8", "12"], a: 1 },
      { q: "A sodium atom has 11 protons and 12 neutrons. What is its mass number?", choices: ["11", "12", "23", "1"], a: 2 },
      { q: "How many electrons does a neutral oxygen atom have?", choices: ["6", "8", "16", "2"], a: 1 }
    ],
    spectro: [
      { q: "A sodium ion Na+ has how many electrons?", choices: ["11", "10", "12", "23"], a: 1 },
      { q: "How many valence electrons does chlorine have?", choices: ["1", "5", "7", "8"], a: 2 },
      { q: "The octet rule says many atoms are stable with how many valence electrons?", choices: ["2", "6", "8", "18"], a: 2 }
    ],
    trends: [
      { q: "Which element is more electronegative: sodium or chlorine?", choices: ["Sodium", "Chlorine", "They are equal", "Neither has electronegativity"], a: 1 },
      { q: "Sodium belongs to which periodic family?", choices: ["Halogens", "Noble Gases", "Alkali Metal", "Metalloids"], a: 2 },
      { q: "Atomic radius generally does what across a period from left to right?", choices: ["Increases", "Decreases", "Stays the same", "Becomes zero"], a: 1 }
    ],
    kai: [{ q: "How many electrons can the first electron shell hold?", choices: ["2", "8", "18", "32"], a: 0 }],
    maya: [{ q: "Electronegativity generally increases in which direction on the periodic table?", choices: ["Down a group", "Toward fluorine", "Toward francium", "Only in noble gases"], a: 1 }],
    devon: [{ q: "How many valence electrons does a Group 2 metal such as calcium have?", choices: ["1", "2", "7", "8"], a: 1 }],
    radius: [
      { q: "Which list is ordered from smallest to largest atomic radius?", choices: ["K, Na, Li", "Li, Na, K", "Na, Li, K", "K, Li, Na"], a: 1 },
      { q: "Across Period 3 from left to right, atomic radius generally", choices: ["Increases", "Decreases", "Stays the same", "Doubles each step"], a: 1 },
      { q: "Which atom is larger: potassium or calcium?", choices: ["Potassium", "Calcium", "They are equal", "Neither has a radius"], a: 0 }
    ],
    ie: [
      { q: "First ionization energy generally does what down a group?", choices: ["Increases", "Decreases", "Stays the same", "Becomes zero"], a: 1 },
      { q: "Which atom has the higher first ionization energy: sodium or chlorine?", choices: ["Sodium", "Chlorine", "They are equal", "Neither has ionization energy"], a: 1 },
      { q: "Ionization energy generally increases in which direction?", choices: ["Down and left", "Up and to the right", "Only in noble gases", "Toward francium"], a: 1 }
    ],
    en: [
      { q: "Electronegativity generally increases toward which element?", choices: ["Francium", "Fluorine", "Helium only", "Cesium"], a: 1 },
      { q: "Which atom is more electronegative: potassium or bromine?", choices: ["Potassium", "Bromine", "They are equal", "Neither"], a: 1 },
      { q: "Metallic character generally increases in which direction?", choices: ["Up and to the right", "Down and to the left", "Only across Period 1", "Toward fluorine"], a: 1 }
    ],
    iris: [{ q: "Which atom has the smaller atomic radius: lithium or potassium?", choices: ["Lithium", "Potassium", "They are equal", "Neither"], a: 0 }],
    noah: [{ q: "Which atom has the higher first ionization energy: rubidium or sodium?", choices: ["Rubidium", "Sodium", "They are equal", "Neither"], a: 1 }],
    lina: [{ q: "Which atom is more electronegative: magnesium or chlorine?", choices: ["Magnesium", "Chlorine", "They are equal", "Neither"], a: 1 }]
  };

  function tileAt(map, x, y) {
    if (x < 0 || y < 0 || x >= map.w || y >= map.h) return "#";
    return map.tiles[y][x];
  }

  function gateOpenAt(map, x, y) {
    if (!game) return false;
    if (map.id === "route1" && x === 16) return !!game.flags.atomGateCleared;
    if (map.id === "route1" && x === 24) return !!game.flags.gateCleared;
    if (map.id === "route2") return !!game.flags.trendsGateCleared;
    if (map.id === "route3") return !!game.flags.radiusGateCleared;
    if (map.id === "route4" && x === 12) return !!game.flags.ieGateCleared;
    if (map.id === "route4" && x === 24) return !!game.flags.enGateCleared;
    if (map.id === "gym" && y === 11) return !!game.flags.gymTrainers.kai;
    if (map.id === "gym" && y === 8) return !!game.flags.gymTrainers.maya;
    if (map.id === "gym" && y === 5) return !!game.flags.gymTrainers.devon;
    if (map.id === "gym2" && y === 11) return !!game.flags.gym2Trainers.iris;
    if (map.id === "gym2" && y === 8) return !!game.flags.gym2Trainers.noah;
    if (map.id === "gym2" && y === 5) return !!game.flags.gym2Trainers.lina;
    return !!game.flags.gateCleared;
  }

  function blocked(map, x, y) {
    const t = tileAt(map, x, y);
    if ("#WHTBR123~G".indexOf(t) !== -1) {
      if (t === "G" && gateOpenAt(map, x, y)) return false;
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
    window.PQArt.drawTile(ctx, map, tileAt(map, x, y), x, y, sx, sy, animT, !!(game && game.flags.starter), !!(game && gateOpenAt(map, x, y)));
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
      window.PQArt.drawPerson(ctx, npc.pal === "teacher" ? "teacher" : npc.pal, npc.dir || "down", idle, npc.x * TILE - cam.x, npc.y * TILE - cam.y);
      if (trainerAlert && trainerAlert.npc === npc) {
        const ax = npc.x * TILE - cam.x + 10;
        const ay = npc.y * TILE - cam.y - 18;
        ctx.fillStyle = "#facc15";
        ctx.strokeStyle = "#854d0e";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(ax + 6, ay + 8, 10, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = "#7c2d12";
        ctx.font = "bold 16px Nunito, sans-serif";
        ctx.textAlign = "center";
        ctx.fillText("!", ax + 6, ay + 13);
        ctx.textAlign = "left";
      }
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
    const titleIds = [1, 8, 11, 17, 19, 26, 21, 35, 36, 37, 38, 29, 55, 79, 92, 6, 9, 12];
    for (let i = 0; i < 18; i++) {
      const z = titleIds[i];
      drawMon(z, 70 + (i % 6) * 100, 70 + Math.floor(i / 6) * 90, creatureDrawSize(z, 78), false, 0);
    }
    ctx.fillStyle = "#fde68a";
    ctx.font = "28px Nunito, sans-serif";
    ctx.fillText("PERIODIC QUEST", 196, 400);
    ctx.fillStyle = "#7dd3fc";
    ctx.font = "16px Nunito, sans-serif";
    ctx.fillText("Regions 1 and 2", 248, 424);
  }

  function setBattleLayout(on) {
    const shell = document.getElementById("pq-shell");
    if (shell) shell.classList.toggle("pq-in-battle", !!on);
  }

  function battleSpriteLayout() {
    const foeZ = battle && battle.foe ? battle.foe.z : 11;
    const ally = game && battle ? game.party[battle.allyIndex] : null;
    const allyZ = ally ? ally.z : 11;
    return {
      foe: { x: CANVAS_W * 0.70, y: 168, size: creatureDrawSize(foeZ, 128) },
      ally: { x: CANVAS_W * 0.28, y: 322, size: creatureDrawSize(allyZ, 136) }
    };
  }

  function canvasSpritePageBox(sprite) {
    const stage = canvas.getBoundingClientRect();
    const sx = stage.width / CANVAS_W;
    const sy = stage.height / CANVAS_H;
    return {
      left: stage.left + (sprite.x - sprite.size / 2) * sx,
      top: stage.top + (sprite.y - sprite.size / 2) * sy,
      right: stage.left + (sprite.x + sprite.size / 2) * sx,
      bottom: stage.top + (sprite.y + sprite.size / 2) * sy,
      width: sprite.size * sx,
      height: sprite.size * sy
    };
  }

  function drawBattleScene() {
    const sky = ctx.createLinearGradient(0, 0, 0, CANVAS_H);
    sky.addColorStop(0, "#1e3a5f");
    sky.addColorStop(0.55, "#16324f");
    sky.addColorStop(1, "#0f766e");
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);
    const layout = battleSpriteLayout();
    const foePlatY = layout.foe.y + layout.foe.size * 0.28;
    const allyPlatY = layout.ally.y + layout.ally.size * 0.28;
    ctx.fillStyle = "#0f3d3a";
    ctx.beginPath();
    ctx.ellipse(layout.foe.x, foePlatY, 108, 26, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#134e4a";
    ctx.beginPath();
    ctx.ellipse(layout.foe.x, foePlatY - 6, 94, 18, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#0f3d3a";
    ctx.beginPath();
    ctx.ellipse(layout.ally.x, allyPlatY, 116, 28, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#115e59";
    ctx.beginPath();
    ctx.ellipse(layout.ally.x, allyPlatY - 8, 102, 20, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "rgba(255,255,255,0.10)";
    ctx.beginPath();
    ctx.ellipse(layout.foe.x, foePlatY - 12, 78, 12, 0, 0, Math.PI * 2);
    ctx.fill();
    if (battle) {
      const foe = battle.foe;
      const ally = game.party[battle.allyIndex];
      const bob = Math.sin(animT / 260) * 5;
      const allyLunge = battle.lunge === "ally" ? 18 : 0;
      const foeLunge = battle.lunge === "foe" ? -18 : 0;
      const hitting = battle.hit && animT < (battle.hitUntil || 0);
      const pulse = hitting && Math.floor(animT / 50) % 2 === 0;
      const shake = hitting ? Math.sin(animT / 28) * 3 : 0;
      if (foe) {
        const foeHit = hitting && battle.hit === "foe";
        ctx.save();
        ctx.globalAlpha = foeHit && pulse ? 0.4 : 1;
        drawMon(foe.z, layout.foe.x + foeLunge + (foeHit ? shake : 0), layout.foe.y + bob, layout.foe.size, window.PQArt.foeFlip(foe.z), animT);
        if (foeHit) {
          ctx.globalAlpha = 0.28;
          ctx.fillStyle = "#ffffff";
          ctx.beginPath();
          ctx.ellipse(layout.foe.x + foeLunge + shake, layout.foe.y + bob, layout.foe.size * 0.28, layout.foe.size * 0.32, 0, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      }
      if (ally) {
        const allyHit = hitting && battle.hit === "ally";
        ctx.save();
        ctx.globalAlpha = allyHit && pulse ? 0.4 : 1;
        drawMon(ally.z, layout.ally.x + allyLunge + (allyHit ? shake : 0), layout.ally.y - bob, layout.ally.size, window.PQArt.allyFlip(ally.z), animT);
        if (allyHit) {
          ctx.globalAlpha = 0.28;
          ctx.fillStyle = "#ffffff";
          ctx.beginPath();
          ctx.ellipse(layout.ally.x + allyLunge + shake, layout.ally.y - bob, layout.ally.size * 0.28, layout.ally.size * 0.32, 0, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      }
    }
    if (flash > 0) {
      ctx.fillStyle = "rgba(255,255,255," + Math.min(1, flash) + ")";
      ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);
    }
  }

  /* ---------- UI helpers ---------- */
  function hideAll() {
    ["title", "dialogue", "starter", "battle", "menu", "party", "index", "chart", "puzzle", "save", "shop", "bag"].forEach(function (k) {
      if (ui[k]) ui[k].hidden = true;
    });
    if (ui.battleBox) ui.battleBox.hidden = true;
    syncHudBar();
  }

  function syncHudBar() {
    const bar = document.getElementById("pq-hud-bar");
    if (!bar) return;
    bar.hidden = !game || mode !== "overworld";
  }

  function setStatus() {
    syncHudBar();
    if (!game) {
      ui.status.textContent = "Regions 1 and 2 · original classroom RPG";
      return;
    }
    const caught = game.index.caught.length;
    ui.status.textContent = MAPS[game.player.map].name + " · Glassware " + totalGlassware() + " · Items " + totalItems() + " · Credits " + (game.credits || 0) + " · Caught " + caught + "/" + playableCount() + " · Badge " + badgeLabel();
  }

  function spriteSrc(key) {
    const spriteKey = key === "tsarnix" ? "bohr" : key;
    return window.PQ_SPRITES && window.PQ_SPRITES[spriteKey] ? window.PQ_SPRITES[spriteKey] : "";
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
      ui.dialoguePortrait.alt = key === "carneal" ? "Mr. Carneal" : (key === "bohr" || key === "tsarnix") ? "Leader Tsarnix" : key === "suchov" ? "Leader Suchov" : "";
      ui.dialoguePortrait.hidden = false;
    } else {
      ui.dialoguePortrait.removeAttribute("src");
      ui.dialoguePortrait.hidden = true;
    }
  }

  function setDialogueSpeaker(portrait, line) {
    if (!ui.dialogueSpeaker) return;
    let name = "";
    if (portrait === "carneal") name = "Mr. Carneal";
    else if (portrait === "bohr" || portrait === "tsarnix") name = "Leader Tsarnix";
    else if (portrait === "suchov") name = "Leader Suchov";
    else {
      const match = String(line || "").match(/^([^:]{1,36}):\s+/);
      if (match) name = match[1];
    }
    ui.dialogueSpeaker.textContent = name;
    ui.dialogueSpeaker.hidden = !name;
  }

  function showDialogue(lines, after, portrait) {
    dialogueQueue = lines.slice();
    dialogueAfter = after || null;
    mode = "dialogue";
    hideAll();
    ui.dialogue.hidden = false;
    setDialoguePortrait(portrait || null);
    const line = dialogueQueue.shift() || "";
    ui.dialogueText.textContent = line;
    setDialogueSpeaker(portrait || null, line);
  }

  function advanceDialogue() {
    if (dialogueQueue.length) {
      const line = dialogueQueue.shift();
      ui.dialogueText.textContent = line;
      setDialogueSpeaker(dialoguePortrait, line);
      return;
    }
    ui.dialogue.hidden = true;
    setDialoguePortrait(null);
    setDialogueSpeaker(null, "");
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
    game.inventory.items = starterItems();
    if (typeof game.credits !== "number") game.credits = 80;
    game.flags.capsulesGiven = true;
    game.flags.glasswareGiven = true;
    ui.starter.hidden = true;
    setStatus();
    showDialogue([
      ELEMENTS[z].name + " joined your team!",
      "Take these 8 Beakers, 1 Buffer Solution, 1 Catalyst Vial, and your Periodic Table.",
      "Beakers are starter Lab Glassware. Battle Items go in your Bag.",
      "The table tracks all 118 elements. Regions 1 and 2 have 38 you can meet.",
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
    if (t === "G" && !gateOpenAt(map, f.x, f.y)) {
      openGatePuzzle(map, f.x, f.y);
      return;
    }
    if (t === "L") {
      collectSupply(map.id);
      return;
    }
    const pickup = pickupAt(map.id, f.x, f.y);
    if (pickup) {
      collectPickup(pickup);
      return;
    }
    const herePickup = pickupAt(map.id, game.player.x, game.player.y);
    if (herePickup) {
      collectPickup(herePickup);
      return;
    }
    if (t === "S") {
      if (game.player.map === "route1" && f.x === 15) {
        showDialogue(["Atomic Structure Checkpoint ahead.", "Answer three questions about protons, neutrons, electrons, and mass number."]);
      } else if (game.player.map === "route1") {
        showDialogue(["Spectrometer Barrier ahead.", "Solve the ion, valence, and octet lock to reach Route 2: Periodic Ridge."]);
      } else if (game.player.map === "route2") {
        showDialogue(["Periodic Trends Gate ahead.", "Answer questions about electronegativity, families, and atomic radius to reach Tsarnix's Orbital Gym."]);
      } else if (game.player.map === "gym") {
        showDialogue([game.flags.gymWon ? "The east door opens onto Route 3: Radius Trail." : "Clear the three Gym Trainers, then challenge Leader Tsarnix."], null, game.flags.gymWon ? null : "bohr");
      } else if (game.player.map === "route3") {
        showDialogue(["Atomic Radius Gate ahead.", "Order elements by size. Radius grows down a group and shrinks across a period."]);
      } else if (game.player.map === "route4" && f.x === 11) {
        showDialogue(["Ionization Energy Gate ahead.", "First ionization energy rises up a group and across a period."]);
      } else if (game.player.map === "route4") {
        showDialogue(["Electronegativity Gate ahead.", "Electronegativity rises toward fluorine. Metallic character rises down and left."]);
      } else if (game.player.map === "gym2") {
        showDialogue([game.flags.gym2Won ? "The Trends Badge is yours. Later regions are still being charted." : "Clear Iris, Noah, and Lina, then challenge Leader Suchov."], null, "suchov");
      } else if (game.player.map === "town2") {
        showDialogue(["Periodic Plains Town: heal at the Recharger or restock at the Lab Supply Shop."]);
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
        const lines = game.flags.gym2Won
          ? ["You earned the Orbital Badge and the Trends Badge! Later regions will open later."]
          : game.flags.gymWon
          ? ["You earned the Orbital Badge! The east trail from Tsarnix's Gym leads to Periodic Plains."]
          : ["Your Periodic Table is in the menu buttons.", "Route 1 is east of town. Hydrogen is a friendly first catch.", "Throw Lab Glassware to catch wild elements. Beakers are a good start."];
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
    if (npc.shop) {
      openShop();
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
    if (npc.trainer) {
      startTrainerEncounter(npc);
      return;
    }
    if (npc.heal) {
      healParty();
      game.lastHeal = { map: game.player.map, x: game.player.x, y: game.player.y };
      showDialogue(npc.lines);
      saveGame(false);
      return;
    }
    if (npc.leader) {
      if (game.flags.gymWon) {
        showDialogue(["Leader Tsarnix: The Orbital Badge suits you. The east trail leads to Periodic Plains."], null, "bohr");
      } else if (!game.flags.gymTrainers.kai || !game.flags.gymTrainers.maya || !game.flags.gymTrainers.devon) {
        showDialogue(["Leader Tsarnix: Defeat Kai, Maya, and Devon before you challenge me."], null, "bohr");
      } else {
        showDialogue(["Leader Tsarnix: Show me how well you know atomic structure in battle!"], function () {
          startBattle({ kind: "leader", leaderId: "tsarnix", team: [makeCreature(18, 8), makeCreature(14, 9), makeCreature(29, 10)] });
        }, "bohr");
      }
      return;
    }
    if (npc.leader2) {
      if (game.flags.gym2Won) {
        showDialogue(["Leader Suchov: The Trends Badge suits you. Keep watching how properties shift across the table."], null, "suchov");
      } else if (!game.flags.gym2Trainers.iris || !game.flags.gym2Trainers.noah || !game.flags.gym2Trainers.lina) {
        showDialogue(["Leader Suchov: Defeat Iris, Noah, and Lina before you challenge me."], null, "suchov");
      } else {
        showDialogue(["Leader Suchov: Show me how well you can read periodic trends in battle!"], function () {
          startBattle({ kind: "leader", leaderId: "suchov", team: [makeCreature(19, 14), makeCreature(26, 15), makeCreature(35, 16), makeCreature(36, 16)] });
        }, "suchov");
      }
      return;
    }
    if (npc.tease) {
      showDialogue([
        game.flags.gymWon
          ? "The east door is open. Route 3: Radius Trail leads into Periodic Plains."
          : "Beat Leader Tsarnix to earn the Orbital Badge."
      ]);
      return;
    }
    showDialogue(npc.lines || ["Hello!"]);
  }

  function healParty() {
    game.party.forEach(function (m) {
      m.hp = m.maxHp;
      restoreUses(m);
    });
  }

  function collectSupply(mapId) {
    if (mapId === "route2") {
      if (game.flags.route2SupplyTaken) {
        showDialogue(["The Lab Supply glow has already faded."]);
        return;
      }
      game.flags.route2SupplyTaken = true;
      game.inventory.glassware.erlenmeyer_flask += 1;
      game.inventory.glassware.volumetric_flask += 1;
      setTile(MAPS.route2.tiles, 4, 4, ",");
      setStatus();
      showDialogue(["You found a glowing Lab Supply!", "Inside: 1 Erlenmeyer Flask and 1 Volumetric Flask."], function () { saveGame(false); });
      return;
    }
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

  function pickupAt(mapId, x, y) {
    if (!game) return null;
    if (!game.flags.pickupsCollected) game.flags.pickupsCollected = {};
    for (let i = 0; i < PICKUPS.length; i++) {
      const spot = PICKUPS[i];
      if (spot.map === mapId && spot.x === x && spot.y === y && !game.flags.pickupsCollected[spot.id]) return spot;
    }
    return null;
  }

  function collectPickup(spot) {
    if (!spot || !game) return;
    if (!game.flags.pickupsCollected) game.flags.pickupsCollected = {};
    if (game.flags.pickupsCollected[spot.id]) {
      showDialogue(["The item crate is empty."]);
      return;
    }
    if (!game.inventory.items) game.inventory.items = emptyItems();
    game.flags.pickupsCollected[spot.id] = true;
    game.inventory.items[spot.item] = (game.inventory.items[spot.item] || 0) + 1;
    const map = MAPS[spot.map];
    if (map) setTile(map.tiles, spot.x, spot.y, spot.ground);
    setStatus();
    const spec = ITEMS[spot.item];
    showDialogue(["Found " + spec.article + " " + spec.name + "! Added to Bag."], function () { saveGame(false); });
  }

  function openShop() {
    if (!game) return;
    mode = "shop";
    hideAll();
    renderShop();
    if (ui.shop) ui.shop.hidden = false;
  }

  function closeShop() {
    if (ui.shop) ui.shop.hidden = true;
    mode = "overworld";
    setStatus();
  }

  function renderShop() {
    if (!ui.shopList) return;
    if (ui.shopCredits) ui.shopCredits.textContent = "Lab Credits: " + (game.credits || 0);
    ui.shopList.innerHTML = "";
    function addRow(label, detail, cost, fn) {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "pq-shop-btn";
      btn.disabled = (game.credits || 0) < cost;
      btn.innerHTML = "<strong>" + label + "</strong><small>" + detail + " · " + cost + " credits</small>";
      btn.addEventListener("click", fn);
      ui.shopList.appendChild(btn);
    }
    ITEM_KEYS.forEach(function (key) {
      const spec = ITEMS[key];
      addRow(spec.name, spec.effect, spec.cost, function () { buyShopItem(key); });
    });
    GLASSWARE_KEYS.forEach(function (key) {
      const spec = GLASSWARE[key];
      addRow(spec.name, spec.rateLabel + " catch", SHOP_GLASS[key], function () { buyShopGlass(key); });
    });
  }

  function buyShopItem(key) {
    const spec = ITEMS[key];
    if (!spec) return;
    if ((game.credits || 0) < spec.cost) {
      showDialogue(["Not enough Lab Credits."], openShop);
      return;
    }
    game.credits -= spec.cost;
    if (!game.inventory.items) game.inventory.items = emptyItems();
    game.inventory.items[key] = (game.inventory.items[key] || 0) + 1;
    saveGame(false);
    setStatus();
    renderShop();
  }

  function buyShopGlass(key) {
    const spec = GLASSWARE[key];
    const cost = SHOP_GLASS[key];
    if (!spec || !cost) return;
    if ((game.credits || 0) < cost) {
      showDialogue(["Not enough Lab Credits."], openShop);
      return;
    }
    game.credits -= cost;
    game.inventory.glassware[key] = (game.inventory.glassware[key] || 0) + 1;
    saveGame(false);
    setStatus();
    renderShop();
  }

  function trainerDefeated(id) {
    return !!(game.flags.trainersDefeated && game.flags.trainersDefeated[id]) || !!(game.flags.gymTrainers && game.flags.gymTrainers[id === "gymmaya" ? "maya" : id]) || !!(game.flags.gym2Trainers && game.flags.gym2Trainers[id]);
  }

  function startTrainerEncounter(npc) {
    if (trainerDefeated(npc.id)) {
      showDialogue([npc.name + ": " + (npc.tip || "Good battle. Keep studying the elements.")]);
      return;
    }
    if ((npc.gym || npc.gym2) && !game.flags.gymQuiz[npc.id]) {
      openPuzzle(npc.quiz || (npc.id === "gymmaya" ? "maya" : npc.id), npc);
      return;
    }
    showDialogue(npc.lines && npc.lines.length ? npc.lines : [npc.name + ": Let's compare element teams!"], function () {
      startBattle({
        kind: "trainer",
        trainerId: npc.id,
        trainerName: npc.name,
        tip: npc.tip,
        team: npc.team.map(function (pair) { return makeCreature(pair[0], pair[1]); })
      });
    });
  }

  function faceToward(tx, ty) {
    const dx = tx - game.player.x;
    const dy = ty - game.player.y;
    if (Math.abs(dx) > Math.abs(dy)) game.player.dir = dx > 0 ? "right" : "left";
    else if (dy !== 0) game.player.dir = dy > 0 ? "down" : "up";
  }

  function beginTrainerSpot(npc) {
    moving = null;
    mode = "alert";
    trainerAlert = { npc: npc, until: animT + 450 };
    faceToward(npc.x, npc.y);
  }

  function losBlocked(map, x, y) {
    const t = tileAt(map, x, y);
    if ("#WHTBR123~G".indexOf(t) !== -1) {
      if (t === "G" && gateOpenAt(map, x, y)) return false;
      return true;
    }
    return false;
  }

  function checkTrainerSight() {
    if (!game || mode !== "overworld") return;
    const map = MAPS[game.player.map];
    for (let i = 0; i < map.npcs.length; i++) {
      const npc = map.npcs[i];
      if (!npc.trainer || trainerDefeated(npc.id)) continue;
      const d = { up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] }[npc.dir || "down"];
      for (let step = 1; step <= (npc.sight || 3); step++) {
        const x = npc.x + d[0] * step;
        const y = npc.y + d[1] * step;
        if (losBlocked(map, x, y)) break;
        if (game.player.x === x && game.player.y === y) {
          beginTrainerSpot(npc);
          return;
        }
      }
    }
  }

  let puzzleKind = "spectro";
  let puzzleNpc = null;

  function currentPuzzles() {
    return PUZZLES[puzzleKind] || PUZZLES.spectro;
  }

  function openGatePuzzle(map, x, y) {
    if (map.id === "route1" && x === 16) openPuzzle("atom");
    else if (map.id === "route1") openPuzzle("spectro");
    else if (map.id === "route2") openPuzzle("trends");
    else if (map.id === "route3") openPuzzle("radius");
    else if (map.id === "route4" && x === 12) openPuzzle("ie");
    else if (map.id === "route4") openPuzzle("en");
    else openPuzzle("spectro");
  }

  function openPuzzle(kind, npc) {
    puzzleKind = kind || "spectro";
    puzzleNpc = npc || null;
    mode = "puzzle";
    puzzleIndex = 0;
    puzzleCorrect = 0;
    hideAll();
    ui.puzzle.hidden = false;
    renderPuzzle();
  }

  function renderPuzzle() {
    const list = currentPuzzles();
    const p = list[puzzleIndex];
    const titles = { atom: "Atomic Structure Checkpoint", spectro: "Spectrometer Barrier", trends: "Periodic Trends Gate", kai: "Kai's Orbital Check", maya: "Maya's Electronegativity Check", devon: "Devon's Valence Check", radius: "Atomic Radius Gate", ie: "Ionization Energy Gate", en: "Electronegativity Gate", iris: "Iris's Radius Check", noah: "Noah's Ionization Check", lina: "Lina's Electronegativity Check" };
    ui.puzzleText.textContent = (titles[puzzleKind] || "Chemistry Gate") + " · " + (puzzleIndex + 1) + "/" + list.length + "  " + p.q;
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
    const list = currentPuzzles();
    if (i === list[puzzleIndex].a) puzzleCorrect += 1;
    puzzleIndex += 1;
    if (puzzleIndex < list.length) {
      renderPuzzle();
      return;
    }
    ui.puzzle.hidden = true;
    if (puzzleCorrect === list.length) {
      if (puzzleKind === "atom") {
        game.flags.atomGateCleared = true;
        const lines = ["The Atomic Structure Checkpoint opens!", "The east half of Route 1 is clear."];
        if (!game.flags.atomGradGiven) {
          game.flags.atomGradGiven = true;
          game.inventory.glassware.graduated_cylinder += 2;
          lines.push("You received 2 Graduated Cylinders! Catch rate 1.4x.");
        }
        showDialogue(lines, function () { saveGame(false); setStatus(); });
      } else if (puzzleKind === "spectro") {
        game.flags.gateCleared = true;
        const lines = ["The crystal lock clicks open!", "The path to Route 2: Periodic Ridge is clear."];
        if (!game.flags.flasksGiven) {
          game.flags.flasksGiven = true;
          game.inventory.glassware.erlenmeyer_flask += 2;
          lines.push("A lab cache opens: you received 2 Erlenmeyer Flasks! Catch rate 1.8x.");
        }
        showDialogue(lines, function () { saveGame(false); setStatus(); });
      } else if (puzzleKind === "trends") {
        game.flags.trendsGateCleared = true;
        showDialogue(["The Periodic Trends Gate opens!", "Tsarnix's Orbital Gym is ahead."], function () { saveGame(false); });
      } else if (puzzleKind === "radius") {
        game.flags.radiusGateCleared = true;
        showDialogue(["The Atomic Radius Gate opens!", "Periodic Plains Town is ahead."], function () { saveGame(false); });
      } else if (puzzleKind === "ie") {
        game.flags.ieGateCleared = true;
        showDialogue(["The Ionization Energy Gate opens!", "The east half of Route 4 is clear."], function () { saveGame(false); });
      } else if (puzzleKind === "en") {
        game.flags.enGateCleared = true;
        showDialogue(["The Electronegativity Gate opens!", "Suchov's Trends Gym is ahead."], function () { saveGame(false); });
      } else if (puzzleNpc) {
        game.flags.gymQuiz[puzzleNpc.id] = true;
        const npc = puzzleNpc;
        puzzleNpc = null;
        showDialogue([npc.name + ": Correct. Now show me your element team!"], function () {
          startBattle({
            kind: "trainer",
            trainerId: npc.id,
            trainerName: npc.name,
            tip: npc.tip,
            team: npc.team.map(function (pair) { return makeCreature(pair[0], pair[1]); })
          });
        });
      }
    } else {
      showDialogue(["The gate stays locked. Review the chemistry idea, then try again."]);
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
      if (warp.needGate && !game.flags[warp.needGate]) {
        showDialogue([warp.needMsg || (warp.needGate === "trendsGateCleared" ? "The gym road stays sealed until the Periodic Trends Gate opens." : "The path east stays sealed until the Spectrometer Barrier opens.")]);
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
      collectSupply(map.id);
      return;
    }
    const steppedPickup = pickupAt(map.id, game.player.x, game.player.y);
    if (steppedPickup) {
      collectPickup(steppedPickup);
      return;
    }
    if (map.encounters && tileAt(map, game.player.x, game.player.y) === "\"") {
      if (!game.flags.starter) return;
      let chance = 0.16;
      if (!game.flags.firstWild && map.id === "route1") chance = 1;
      if (Math.random() < chance) {
        startWild();
        return;
      }
    }
    checkTrainerSight();
  }

  function wildPool() {
    if (game.player.map === "route2") return [12, 13, 14, 15, 16, 17, 18, 19, 20, 26, 29];
    if (game.player.map === "route3") return [19, 20, 21, 22, 23, 24, 25, 26, 27, 28, 29, 30];
    if (game.player.map === "route4") return [31, 32, 33, 34, 35, 36, 37, 38, 19, 20, 26, 29];
    const x = game.player.x;
    if (!game.flags.firstWild || x < 10) return [1, 1, 1, 2, 6, 7, 8];
    if (x < 18) return [1, 3, 6, 7, 8, 9, 11, 12, 14];
    return [5, 9, 10, 13, 15, 16, 17, 18, 19, 20, 26, 29, 4];
  }

  function startWild() {
    const pool = wildPool();
    const z = !game.flags.firstWild && game.player.map === "route1" ? 1 : pool[Math.floor(Math.random() * pool.length)];
    if (game.player.map === "route1") game.flags.firstWild = true;
    markSeen(z);
    let level = z === 1 ? 3 : 3 + Math.floor(Math.random() * 4);
    if (game.player.map === "route2") level = 5 + Math.floor(Math.random() * 4);
    if (game.player.map === "route3") level = 9 + Math.floor(Math.random() * 4);
    if (game.player.map === "route4") level = 11 + Math.floor(Math.random() * 4);
    startBattle({ kind: "wild", team: [makeCreature(z, level)] });
  }

  function startBattle(opts) {
    flash = 1;
    mode = "battle";
    hideAll();
    setBattleLayout(true);
    ui.battle.hidden = false;
    if (ui.battleBox) ui.battleBox.hidden = false;
    battle = {
      kind: opts.kind,
      foes: opts.team,
      foeIndex: 0,
      allyIndex: firstHealthy(),
      trainerId: opts.trainerId || null,
      trainerName: opts.trainerName || null,
      leaderId: opts.leaderId || (opts.kind === "leader" ? "tsarnix" : null),
      tip: opts.tip || null,
      log: "",
      menu: "main",
      busy: false,
      waiting: false,
      queue: [],
      afterQueue: null,
      timer: null,
      defBuff: 0,
      atkBuff: 0,
      itemAtk: 0,
      itemDef: 0,
      recapPlayer: null,
      recapFoe: null,
      recapNote: "",
      lunge: null,
      hit: null,
      throwId: null,
      throwLabel: ""
    };
    battle.foe = battle.foes[0];
    markSeen(battle.foe.z);
    battle.recapNote = opts.kind === "wild" ? ("A wild " + ELEMENTS[battle.foe.z].name + " appeared! Family: " + familyLabel(battle.foe.z) + ".") : (opts.kind === "trainer" ? (opts.trainerName + " sent out an element!") : ((opts.leaderId === "suchov" ? "Leader Suchov" : "Leader Tsarnix") + " sent out an element!"));
    battle.log = battle.recapNote;
    renderBattle();
  }

  function battleLater(ms, fn) {
    if (!battle) return;
    if (battle.timer) clearTimeout(battle.timer);
    battle.busy = true;
    battle.menu = battle.menu === "main" || battle.menu === "fight" || battle.menu === "bag" || battle.menu === "party" || battle.menu === "glassware" ? "text" : battle.menu;
    renderBattle();
    battle.timer = setTimeout(function () {
      if (!battle) return;
      battle.timer = null;
      fn();
    }, ms);
  }

  function clearBattleTimer() {
    if (battle && battle.timer) {
      clearTimeout(battle.timer);
      battle.timer = null;
    }
  }

  function advanceBattleText() {}

  function firstHealthy() {
    for (let i = 0; i < game.party.length; i++) if (game.party[i].hp > 0) return i;
    return 0;
  }

  function hpClass(mon) {
    const r = mon.hp / mon.maxHp;
    return r < 0.25 ? "crit" : r < 0.5 ? "low" : "";
  }

  function escHtml(text) {
    return String(text || "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  }

  function formatMult(mult) {
    if (Math.abs(mult - 2) < 0.01) return "2×";
    if (Math.abs(mult - 0.5) < 0.01) return "0.5×";
    if (Math.abs(mult - 1.5) < 0.01) return "1.5×";
    if (Math.abs(mult - 0.7) < 0.01) return "0.7×";
    if (Math.abs(mult - 1) < 0.01) return "1×";
    return (Math.round(mult * 10) / 10) + "×";
  }

  function effBadge(mult) {
    if (mult > 1) return { cls: "super", label: "SUPER EFFECTIVE " + formatMult(mult) };
    if (mult < 1) return { cls: "resist", label: "RESISTED " + formatMult(mult) };
    return { cls: "neutral", label: "NEUTRAL 1×" };
  }

  function recapLineHtml(line) {
    if (!line) return "";
    const badge = line.badge ? " <span class=\"pq-eff-badge " + line.cls + "\">[" + escHtml(line.badge) + "]</span>" : "";
    return "<div class=\"pq-recap-line\">" + escHtml(line.text) + badge + "</div>";
  }

  function recapPlain(line) {
    if (!line) return "";
    return line.text + (line.badge ? " [" + line.badge + "]" : "");
  }

  function syncBattleLog() {
    if (!battle) return;
    const parts = [];
    if (battle.recapPlayer) parts.push(recapPlain(battle.recapPlayer));
    if (battle.recapFoe) parts.push(recapPlain(battle.recapFoe));
    if (battle.recapNote) parts.push(battle.recapNote);
    battle.log = parts.join(" · ");
  }

  function renderBattle() {
    const foe = battle.foe;
    const ally = game.party[battle.allyIndex];
    const fe = ELEMENTS[foe.z];
    const ae = ELEMENTS[ally.z];
    ui.foeHp.innerHTML = fe.name + " Lv" + foe.level + " · " + familyLabel(foe.z) + "<div class=\"bar " + hpClass(foe) + "\"><span style=\"width:" + Math.max(0, (foe.hp / foe.maxHp) * 100) + "%\"></span></div>";
    ui.allyHp.innerHTML = ae.name + " Lv" + ally.level + " · " + familyLabel(ally.z) + "  " + ally.hp + "/" + ally.maxHp + "<div class=\"bar " + hpClass(ally) + "\"><span style=\"width:" + Math.max(0, (ally.hp / ally.maxHp) * 100) + "%\"></span></div>";
    syncBattleLog();
    const recapHtml = recapLineHtml(battle.recapPlayer) + recapLineHtml(battle.recapFoe) + (battle.recapNote ? "<div class=\"pq-recap-note\">" + escHtml(battle.recapNote) + "</div>" : "");
    ui.battleLog.innerHTML = recapHtml || escHtml(battle.log);
    if (ui.battleTap) ui.battleTap.hidden = true;
    ui.battleMenu.innerHTML = "";
    ui.battleMenu.hidden = !!battle.busy;
    const bagOpen = battle.menu === "bag" || battle.menu === "glassware";
    ui.battleMenu.classList.toggle("pq-glass-grid", bagOpen);
    ui.battleMenu.classList.toggle("pq-bag-grid", bagOpen);
    ui.battle.classList.toggle("pq-glass-open", bagOpen || battle.menu === "fight");
    ui.battle.classList.toggle("pq-bag-open", bagOpen);
    if (ui.battleBox) {
      ui.battleBox.classList.toggle("pq-glass-open", bagOpen || battle.menu === "fight");
      ui.battleBox.classList.toggle("pq-bag-open", bagOpen);
    }
    ui.battle.classList.remove("pq-battle-waiting");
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
      addBattleBtn("Bag", function () { openBag(); });
      addBattleBtn("Party", function () { battle.menu = "party"; renderBattle(); });
      addBattleBtn(battle.kind === "wild" ? "Run" : "Chart", function () {
        if (battle.kind === "wild") {
          battle.recapPlayer = { text: "Got away safely!", badge: "ITEM", cls: "item" };
          battle.recapFoe = null;
          battle.recapNote = "";
          battleLater(BATTLE_END_MS, function () { endBattle("run"); });
        }
        else openChart();
      });
    } else if (battle.menu === "fight") {
      ensureUses(ally);
      (ally.moves && ally.moves.length ? ally.moves : movesFor(ally.z, ally.level)).forEach(function (id) {
        addMoveBtn(id, function () { useMove(id); }, ally);
      });
      if (allMovesEmpty(ally)) {
        addMoveBtn("collision", function () { useMove("collision"); }, ally);
      }
      addBattleBtn("Back", function () { battle.menu = "main"; renderBattle(); });
    } else if (battle.menu === "party") {
      game.party.forEach(function (m, i) {
        addBattleBtn(ELEMENTS[m.z].symbol + " " + m.hp + "/" + m.maxHp, function () { switchTo(i); });
      });
      addBattleBtn("Back", function () { battle.menu = "main"; renderBattle(); });
    } else if (bagOpen) {
      addBagLabel("Lab Glassware");
      GLASSWARE_KEYS.forEach(function (key) {
        addGlassBtn(key, function () { tryCatch(key); });
      });
      addBagLabel("Battle Items");
      ITEM_KEYS.forEach(function (key) {
        addItemBtn(key, function () { useBattleItem(key); });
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

  function addBagLabel(text) {
    const label = document.createElement("div");
    label.className = "pq-bag-label";
    label.textContent = text;
    ui.battleMenu.appendChild(label);
  }

  function movePowerLabel(move) {
    if (!move) return "";
    if (move.buff === "atk") return "Buff: +ATK";
    if (move.buff === "def") return "Buff: +DEF";
    return "Power " + move.power;
  }

  function addMoveBtn(id, fn, mon) {
    const move = MOVES[id];
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "pq-move-btn";
    btn.setAttribute("data-move", id);
    const left = mon ? remainingUses(mon, id) : maxUsesFor(id);
    if (id !== "collision" && left <= 0) btn.disabled = true;
    if (!move) {
      btn.textContent = id;
    } else {
      btn.innerHTML = "<strong>" + move.name + "</strong><small>" + moveBadge(move) + " " + movePowerLabel(move) + " · Acc " + move.acc + " · " + (mon ? usesLabel(mon, id) : (maxUsesFor(id) === Infinity ? "∞" : maxUsesFor(id) + "/" + maxUsesFor(id))) + "</small>";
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
    btn.disabled = qty <= 0 || battle.kind !== "wild";
    btn.setAttribute("data-glassware", key);
    btn.innerHTML = spec.svg + "<span><strong>" + spec.name + "</strong><small>" + (battle.kind === "wild" ? spec.rateLabel + " catch · " + qty + " left" : "Wild catches only") + "</small></span>";
    btn.addEventListener("click", fn);
    ui.battleMenu.appendChild(btn);
  }

  function addItemBtn(key, fn) {
    const spec = ITEMS[key];
    const qty = (game.inventory.items && game.inventory.items[key]) || 0;
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "pq-item-btn";
    btn.disabled = qty <= 0;
    btn.setAttribute("data-item", key);
    btn.innerHTML = "<strong>" + spec.name + "</strong><small>" + spec.effect + " · " + qty + " left</small>";
    btn.addEventListener("click", fn);
    ui.battleMenu.appendChild(btn);
  }

  function openBag() {
    battle.menu = "bag";
    renderBattle();
  }

  function openGlassware() {
    openBag();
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
    const ally = battle ? game.party[battle.allyIndex] : null;
    const itemAtk = battle && attacker === ally ? (battle.itemAtk || 0) : 0;
    const itemDef = battle && defender === ally ? (battle.itemDef || 0) : 0;
    const atk = aSt.atk * (1 + 0.3 * (atkBuff || 0) + 0.35 * itemAtk);
    const def = dSt.def * (1 + 0.3 * (defBuff || 0) + 0.35 * itemDef);
    let dmg = Math.floor((((2 * attacker.level) / 5 + 2) * move.power * atk / Math.max(1, def)) / 50) + 2;
    const propMove = move.kind === "prop";
    if (!move.neutral && (propMove ? move.type === aEl.prop : move.type === aEl.type)) dmg = Math.floor(dmg * 1.25);
    const mult = move.neutral ? 1 : (propMove
      ? ((PROP_CHART[move.type] && PROP_CHART[move.type][dEl.prop]) || 1)
      : typeMult(move.type, dEl.type));
    dmg = Math.floor(dmg * mult);
    dmg = Math.floor(dmg * (0.85 + Math.random() * 0.15));
    return { dmg: Math.max(1, dmg), mult: mult };
  }

  function resolveAllyMove(ally, foe, move) {
    battle.lunge = "ally";
    battle.hit = null;
    battle.recapFoe = battle.recapFoe;
    const name = ELEMENTS[ally.z].name;
    if (move.acc < 100 && Math.random() * 100 >= move.acc) {
      battle.recapPlayer = { text: name + " used " + move.name + " → missed.", badge: "MISS", cls: "miss" };
      return;
    }
    if (move.buff === "atk") {
      battle.atkBuff = Math.min(2, battle.atkBuff + 1);
      battle.recapPlayer = { text: name + " used " + move.name + " → Attack rose.", badge: "BUFF", cls: "buff" };
      return;
    }
    if (move.buff === "def") {
      battle.defBuff = Math.min(2, battle.defBuff + 1);
      battle.recapPlayer = { text: name + " used " + move.name + " → Defense rose.", badge: "BUFF", cls: "buff" };
      return;
    }
    const hit = damage(ally, foe, move, battle.atkBuff, 0);
    foe.hp = Math.max(0, foe.hp - hit.dmg);
    battle.hit = "foe";
    battle.hitUntil = animT + 320;
    const badge = effBadge(hit.mult);
    battle.recapPlayer = { text: name + " used " + move.name + " → " + hit.dmg + " dmg", badge: badge.label, cls: badge.cls };
  }

  function resolveFoeMove(ally, foe, foeMove) {
    if (!foeMove || foe.hp <= 0) return;
    battle.lunge = "foe";
    battle.hit = null;
    const foeName = "Foe " + ELEMENTS[foe.z].name;
    if (foeMove.acc < 100 && Math.random() * 100 >= foeMove.acc) {
      battle.recapFoe = { text: foeName + " used " + foeMove.name + " → missed.", badge: "MISS", cls: "miss" };
      return;
    }
    if (foeMove.buff) {
      battle.recapFoe = { text: foeName + " used " + foeMove.name + " → boosted itself.", badge: "BUFF", cls: "buff" };
      return;
    }
    const hit = damage(foe, ally, foeMove, 0, battle.defBuff);
    ally.hp = Math.max(0, ally.hp - hit.dmg);
    battle.hit = "ally";
    battle.hitUntil = animT + 320;
    const badge = effBadge(hit.mult);
    battle.recapFoe = { text: foeName + " used " + foeMove.name + " → " + hit.dmg + " dmg", badge: badge.label, cls: badge.cls };
  }

  function pickFoeMove(foe) {
    const id = foe.moves[Math.floor(Math.random() * foe.moves.length)];
    return MOVES[id];
  }

  function useMove(id) {
    if (!battle || battle.busy) return;
    const ally = game.party[battle.allyIndex];
    ensureUses(ally);
    if (id !== "collision" && remainingUses(ally, id) <= 0) return;
    if (id === "collision" && !allMovesEmpty(ally)) return;
    battle.busy = true;
    battle.menu = "text";
    battle.recapNote = "";
    battle.recapPlayer = null;
    battle.recapFoe = null;
    const foe = battle.foe;
    const move = MOVES[id];
    if (id !== "collision") ally.uses[id] = Math.max(0, remainingUses(ally, id) - 1);
    const aSt = statsAt(ally.z, ally.level);
    const fSt = statsAt(foe.z, foe.level);
    const playerFirst = aSt.spd >= fSt.spd;
    const foeMove = pickFoeMove(foe);
    if (playerFirst) {
      resolveAllyMove(ally, foe, move);
      renderBattle();
      if (foe.hp <= 0) {
        afterTurn();
        return;
      }
      battleLater(BATTLE_BEAT_MS, function () {
        if (ally.hp > 0 && foe.hp > 0) resolveFoeMove(ally, foe, foeMove);
        afterTurn();
      });
      return;
    }
    resolveFoeMove(ally, foe, foeMove);
    renderBattle();
    if (ally.hp <= 0) {
      afterTurn();
      return;
    }
    battleLater(BATTLE_BEAT_MS, function () {
      if (ally.hp > 0 && foe.hp > 0) resolveAllyMove(ally, foe, move);
      afterTurn();
    });
  }

  function afterTurn() {
    if (!battle) return;
    const ally = game.party[battle.allyIndex];
    const foe = battle.foe;
    battle.lunge = null;
    battle.hit = null;
    if (foe.hp <= 0) {
      const notes = gainXp(ally, 8 + foe.level * 3);
      const creditGain = battle.kind === "leader" ? 40 : battle.kind === "trainer" ? 25 : 10;
      game.credits = (game.credits || 0) + creditGain;
      battle.recapNote = ELEMENTS[foe.z].name + " fainted! " + ELEMENTS[ally.z].name + " gained XP! +" + creditGain + " Lab Credits." + (notes.length ? " " + notes.join(" ") : "");
      battle.foeIndex += 1;
      renderBattle();
      if (battle.foeIndex < battle.foes.length) {
        battleLater(BATTLE_END_MS, function () {
          battle.foe = battle.foes[battle.foeIndex];
          markSeen(battle.foe.z);
          battle.recapPlayer = null;
          battle.recapFoe = null;
          battle.recapNote = "Next foe: " + ELEMENTS[battle.foe.z].name + "!";
          battle.busy = false;
          battle.menu = "main";
          renderBattle();
        });
        return;
      }
      battle.recapNote += " You won the battle!";
      renderBattle();
      battleLater(BATTLE_END_MS, function () { endBattle("win"); });
      return;
    }
    if (ally.hp <= 0) {
      battle.recapNote = ELEMENTS[ally.z].name + " fainted!";
      renderBattle();
      if (firstHealthyAlive()) {
        battleLater(BATTLE_END_MS, function () {
          battle.recapNote = "Choose another partner.";
          battle.busy = false;
          battle.menu = "party";
          renderBattle();
        });
        return;
      }
      battle.recapNote += " Your team needs a recharge.";
      renderBattle();
      battleLater(BATTLE_END_MS, function () { endBattle("lose"); });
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
    if (!battle || battle.busy) return;
    if (game.party[i].hp <= 0) return;
    battle.allyIndex = i;
    battle.recapPlayer = { text: "Go, " + ELEMENTS[game.party[i].z].name + "!", badge: "ITEM", cls: "item" };
    battle.recapFoe = null;
    battle.recapNote = "";
    battle.busy = false;
    battle.menu = "main";
    renderBattle();
  }

  function useBattleItem(key) {
    if (!battle || battle.busy) return;
    const spec = ITEMS[key];
    if (!spec) return;
    if (!game.inventory.items) game.inventory.items = emptyItems();
    const qty = game.inventory.items[key] || 0;
    if (qty <= 0) return;
    const ally = game.party[battle.allyIndex];
    ensureUses(ally);
    if (key === "buffer" && ally.hp >= ally.maxHp) {
      battle.recapNote = ELEMENTS[ally.z].name + " is already at full HP.";
      renderBattle();
      return;
    }
    if (key === "catalyst" && battle.itemAtk >= 2) {
      battle.recapNote = "Attack cannot rise any further.";
      renderBattle();
      return;
    }
    if (key === "inhibitor" && battle.itemDef >= 2) {
      battle.recapNote = "Defense cannot rise any further.";
      renderBattle();
      return;
    }
    if (key === "recharge") {
      const needs = (ally.moves || []).some(function (id) {
        return maxUsesFor(id) !== Infinity && remainingUses(ally, id) < maxUsesFor(id);
      });
      if (!needs) {
        battle.recapNote = "Every move already has full uses.";
        renderBattle();
        return;
      }
    }
    game.inventory.items[key] = qty - 1;
    setStatus();
    battle.busy = true;
    battle.menu = "text";
    battle.recapNote = "";
    battle.recapFoe = null;
    if (key === "buffer") {
      const healed = Math.min(30, ally.maxHp - ally.hp);
      ally.hp += healed;
      battle.recapPlayer = { text: "Used Buffer Solution → " + ELEMENTS[ally.z].name + " restored " + healed + " HP.", badge: "+30 HP", cls: "hp" };
    } else if (key === "catalyst") {
      battle.itemAtk = Math.min(2, battle.itemAtk + 1);
      battle.recapPlayer = { text: "Used Catalyst Vial → " + ELEMENTS[ally.z].name + " Attack rose.", badge: "ATK UP", cls: "atk" };
    } else if (key === "inhibitor") {
      battle.itemDef = Math.min(2, battle.itemDef + 1);
      battle.recapPlayer = { text: "Used Inhibitor Gel → " + ELEMENTS[ally.z].name + " Defense rose.", badge: "DEF UP", cls: "def" };
    } else {
      (ally.moves || []).forEach(function (id) {
        const max = maxUsesFor(id);
        if (max === Infinity) return;
        ally.uses[id] = Math.min(max, remainingUses(ally, id) + 6);
      });
      battle.recapPlayer = { text: "Used Ion Recharge → " + ELEMENTS[ally.z].name + " restored move uses.", badge: "+6 USES", cls: "uses" };
    }
    renderBattle();
    const foe = battle.foe;
    const foeMove = pickFoeMove(foe);
    battleLater(BATTLE_BEAT_MS, function () {
      if (ally.hp > 0 && foe.hp > 0) resolveFoeMove(ally, foe, foeMove);
      afterTurn();
    });
  }

  function tryCatch(tierKey) {
    const key = GLASSWARE[tierKey] ? tierKey : "beaker";
    const spec = GLASSWARE[key];
    if (!battle || battle.busy) return;
    if (battle.kind !== "wild") {
      battle.recapNote = "You can only catch wild elements with Lab Glassware.";
      renderBattle();
      return;
    }
    if (!game.inventory.glassware || (game.inventory.glassware[key] || 0) <= 0) {
      battle.recapNote = "No " + spec.name + "s left.";
      battle.menu = "bag";
      renderBattle();
      return;
    }
    battle.busy = true;
    battle.menu = "text";
    game.inventory.glassware[key] -= 1;
    const foe = battle.foe;
    const hpFactor = 1 - foe.hp / foe.maxHp;
    const base = Math.min(0.9, 0.22 + hpFactor * 0.7 + (foe.z === 1 ? 0.15 : 0));
    const chance = Math.min(0.98, base * spec.rate);
    battle.throwId = key;
    battle.throwLabel = "Threw " + spec.article + " " + spec.name + "!";
    battle.recapPlayer = { text: battle.throwLabel, badge: "CATCH", cls: "catch" };
    battle.recapFoe = null;
    battle.recapNote = "";
    setStatus();
    renderBattle();
    battleLater(BATTLE_BEAT_MS, function () {
      if (!battle) return;
      if (Math.random() < chance) {
        markCaught(foe.z);
        const caught = clone(foe);
        caught.hp = Math.max(1, caught.hp);
        if (game.party.length < 6) game.party.push(caught);
        else game.box.push(caught);
        game.credits = (game.credits || 0) + 8;
        battle.throwLabel = "Caught " + ELEMENTS[foe.z].name + " (" + familyLabel(foe.z) + ") in " + spec.article + " " + spec.name + "!";
        battle.recapPlayer = { text: battle.throwLabel, badge: "CATCH", cls: "catch" };
        battle.recapNote = "+8 Lab Credits.";
        renderBattle();
        battleLater(BATTLE_END_MS, function () { endBattle("catch"); });
        return;
      }
      const ally = game.party[battle.allyIndex];
      const fm = MOVES[foe.moves[0]];
      battle.recapPlayer = { text: "The " + spec.name + " could not hold it. " + ELEMENTS[foe.z].name + " broke free!", badge: "CATCH", cls: "catch" };
      battle.throwId = null;
      battle.throwLabel = "";
      if (fm && fm.power) resolveFoeMove(ally, foe, fm);
      afterTurn();
    });
  }

  function endBattle(result) {
    const kind = battle && battle.kind;
    const trainerId = battle && battle.trainerId;
    const tip = battle && battle.tip;
    const leaderId = battle && battle.leaderId;
    clearBattleTimer();
    ui.battle.hidden = true;
    if (ui.battleBox) ui.battleBox.hidden = true;
    battle = null;
    setBattleLayout(false);
    if (result === "win" && kind === "leader" && leaderId === "suchov") {
      game.flags.gym2Won = true;
      game.badges[1] = true;
      showDialogue(["Leader Suchov: Excellent!", "You earned the Trends Badge.", "Periodic trends will keep guiding later routes."], function () { saveGame(false); setStatus(); }, "suchov");
    } else if (result === "win" && kind === "leader") {
      game.flags.gymWon = true;
      game.badges[0] = true;
      const gymLines = ["Leader Tsarnix: Excellent!", "You earned the Orbital Badge."];
      if (!game.flags.gymFlaskGiven) {
        game.flags.gymFlaskGiven = true;
        game.inventory.glassware.volumetric_flask += 1;
        gymLines.push("Take this Volumetric Flask. Catch rate 2.6x.");
      }
      gymLines.push("The east door now opens onto Route 3: Radius Trail.");
      showDialogue(gymLines, function () { saveGame(false); setStatus(); }, "bohr");
    } else if (result === "win" && kind === "trainer" && trainerId) {
      game.flags.trainersDefeated[trainerId] = true;
      if (trainerId === "kai" || trainerId === "gymmaya" || trainerId === "devon") {
        game.flags.gymTrainers[trainerId === "gymmaya" ? "maya" : trainerId] = true;
      }
      if (trainerId === "iris" || trainerId === "noah" || trainerId === "lina") {
        game.flags.gym2Trainers[trainerId] = true;
      }
      showDialogue(["You won the trainer battle!", tip || "Good battle. Keep studying the elements."], function () { saveGame(false); });
    } else if (result === "win") {
      showDialogue(["You won the battle!"], function () { saveGame(false); });
    } else if (result === "catch") {
      showDialogue(["Caught! Check Party below the screen, or Lab Storage from Party."], function () { saveGame(false); });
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

  function returnToOverworld() {
    if (!game) return;
    hideAll();
    mode = "overworld";
    setStatus();
  }

  function openMenu() {
    returnToOverworld();
  }

  let bagReturn = "overworld";

  function openOverworldBag(from) {
    if (!game) return;
    bagReturn = "overworld";
    mode = "bag";
    hideAll();
    renderOverworldBag();
    if (ui.bag) ui.bag.hidden = false;
    syncHudBar();
  }

  function closeOverworldBag() {
    if (ui.bag) ui.bag.hidden = true;
    mode = "overworld";
    setStatus();
    syncHudBar();
  }

  function renderOverworldBag() {
    if (!game) return;
    if (ui.bagCredits) ui.bagCredits.textContent = "Lab Credits: " + (game.credits || 0);
    if (ui.bagItems) {
      ui.bagItems.innerHTML = ITEM_KEYS.map(function (key) {
        const spec = ITEMS[key];
        const qty = (game.inventory.items && game.inventory.items[key]) || 0;
        return "<div class=\"pq-bag-row\" data-bag-item=\"" + key + "\"><strong>" + spec.name + "</strong><span>×" + qty + "</span><small>" + spec.effect + "</small></div>";
      }).join("");
    }
    if (ui.bagGlass) {
      ui.bagGlass.innerHTML = GLASSWARE_KEYS.map(function (key) {
        const spec = GLASSWARE[key];
        const qty = (game.inventory.glassware && game.inventory.glassware[key]) || 0;
        return "<div class=\"pq-bag-row\" data-bag-glass=\"" + key + "\"><strong>" + spec.name + "</strong><span>×" + qty + "</span><small>" + spec.rateLabel + " catch</small></div>";
      }).join("");
    }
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
      "<p>" + familyLabel(z) + " · " + PROP[el.prop] + " · Period " + el.period + (caught ? " · Caught" : " · Seen") + "</p>" +
      "<div class=\"pq-badge-row\">" + familyBadge(z) + propBadge(el.prop) + "</div>" +
      "<p>" + enLabel(el) + "</p>" +
      "<p>HP " + (st.maxHp || st.hp) + " · Atk " + st.atk + " · Def " + st.def + " · Spd " + st.spd + (mon ? " · Lv " + mon.level : "") + "</p>" +
      moveListHtml(moveIds, mon) +
      "<p>" + (FACTS[z] || (el.name + " is element " + z + " on the periodic table.")) + "</p></div>";
  }

  function typeBadge(code) {
    return "<span class=\"pq-type-badge type-" + code + "\">" + TYPE[code] + "</span>";
  }

  function propBadge(code) {
    return "<span class=\"pq-type-badge prop-" + code + "\">" + PROP[code] + "</span>";
  }

  function moveBadge(move) {
    return move && move.kind === "prop" ? propBadge(move.type) : typeBadge(move.type);
  }

  function enLabel(el) {
    if (!el || el.en == null) return "Electronegativity: Inert (Noble Gas)";
    return "Electronegativity: " + Number(el.en).toFixed(2);
  }

  function moveListHtml(ids, mon) {
    return "<ul class=\"pq-move-list\">" + (ids || []).map(function (id) {
      const move = MOVES[id];
      if (!move) return "<li>" + id + "</li>";
      const uses = mon ? usesLabel(mon, id) : (maxUsesFor(id) === Infinity ? "∞" : maxUsesFor(id) + "/" + maxUsesFor(id));
      return "<li><strong>" + move.name + "</strong> " + moveBadge(move) + " · " + movePowerLabel(move) + " · Acc " + move.acc + " · Uses " + uses + "</li>";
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
      "<span class=\"pq-badge-row\">" + familyBadge(mon.z) + propBadge(el.prop) + "</span></span></button>";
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
      "<p>Family: " + familyLabel(mon.z) + " · Property: " + PROP[el.prop] + "</p>" +
      "<p>" + enLabel(el) + "</p>" +
      "<div class=\"pq-badge-row\">" + familyBadge(mon.z) + propBadge(el.prop) + "</div></div></div>" +
      "<p>HP " + mon.hp + " / " + mon.maxHp + "</p>" + hpBarHtml(mon) +
      "<p>Attack " + st.atk + " · Defense " + st.def + " · Speed " + st.spd + "</p>" +
      "<h3>Moves</h3>" + moveListHtml(mon.moves, mon) +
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
    else slot.classList.add(el.playable ? "unknown" : "later");
    slot.innerHTML = "<small>" + z + "</small>" + (caught || seen ? el.symbol : (el.playable ? "?" : z));
    slot.title = caught ? el.name + " · Caught" : seen ? el.name + " · Seen" : (el.playable ? "Unknown catchable element" : "Later region");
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
    renderChartTables();
  }

  function renderChartTables() {
    const table = document.getElementById("pq-chart-table");
    const propTable = document.getElementById("pq-prop-chart-table");
    let html = "<tr><th></th>" + TYPE_KEYS.map(function (k) { return "<th>" + k + "</th>"; }).join("") + "</tr>";
    TYPE_KEYS.forEach(function (a) {
      html += "<tr><th>" + a + "</th>" + TYPE_KEYS.map(function (d) {
        return "<td>" + CHART[a][d] + "</td>";
      }).join("") + "</tr>";
    });
    table.innerHTML = html;
    if (propTable) {
      let phtml = "<tr><th></th>" + PROP_KEYS.map(function (k) { return "<th>" + k + "</th>"; }).join("") + "</tr>";
      PROP_KEYS.forEach(function (a) {
        phtml += "<tr><th>" + a + "</th>" + PROP_KEYS.map(function (d) {
          return "<td>" + PROP_CHART[a][d] + "</td>";
        }).join("") + "</tr>";
      });
      propTable.innerHTML = phtml;
    }
  }

  function closeChart() {
    ui.chart.hidden = true;
    if (battle) {
      mode = "battle";
      setBattleLayout(true);
      ui.battle.hidden = false;
      if (ui.battleBox) ui.battleBox.hidden = false;
      renderBattle();
    } else {
      returnToOverworld();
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
    else returnToOverworld();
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
    if (e.key === " " || e.key === "Enter" || e.key === "z" || e.key === "Z") pendingA = true;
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
  document.getElementById("pq-new").addEventListener("click", startNewGame);
  document.getElementById("pq-continue").addEventListener("click", continueGame);
  document.getElementById("pq-title-import").addEventListener("click", function () { openSavePanel(true); });
  document.getElementById("pq-dialogue").addEventListener("click", function () {
    if (mode === "dialogue") advanceDialogue();
  });
  document.getElementById("pq-pick-na").addEventListener("click", function () { pickStarter(11); });
  document.getElementById("pq-pick-o").addEventListener("click", function () { pickStarter(8); });
  document.getElementById("pq-pick-cl").addEventListener("click", function () { pickStarter(17); });
  document.getElementById("pq-bag-close").addEventListener("click", closeOverworldBag);
  document.getElementById("pq-hud-bag").addEventListener("click", function () {
    if (!game || mode !== "overworld") return;
    openOverworldBag("overworld");
  });
  document.getElementById("pq-hud-party").addEventListener("click", function () {
    if (!game || mode !== "overworld") return;
    openParty();
  });
  document.getElementById("pq-hud-index").addEventListener("click", function () {
    if (!game || mode !== "overworld") return;
    openIndex();
  });
  document.getElementById("pq-hud-chart").addEventListener("click", function () {
    if (!game || mode !== "overworld") return;
    openChart();
  });
  document.getElementById("pq-hud-save").addEventListener("click", function () {
    if (!game || mode !== "overworld") return;
    saveGame(true);
  });
  document.getElementById("pq-hud-code").addEventListener("click", function () {
    if (!game || mode !== "overworld") return;
    openSavePanel(false);
  });
  document.getElementById("pq-party-close").addEventListener("click", returnToOverworld);
  document.getElementById("pq-index-close").addEventListener("click", returnToOverworld);
  document.getElementById("pq-chart-close").addEventListener("click", closeChart);
  document.getElementById("pq-save-close").addEventListener("click", closeSavePanel);
  const shopClose = document.getElementById("pq-shop-close");
  if (shopClose) shopClose.addEventListener("click", closeShop);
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
      if (mode === "party" || mode === "index" || mode === "bag" || mode === "chart" || mode === "save" || mode === "shop") returnToOverworld();
    }
    if (pendingB) {
      pendingB = false;
      if (mode === "dialogue") advanceDialogue();
      else if (mode === "index" || mode === "party") { hideAll(); mode = "overworld"; setStatus(); }
      else if (mode === "bag") closeOverworldBag();
      else if (mode === "chart") closeChart();
      else if (mode === "save") closeSavePanel();
      else if (mode === "shop") closeShop();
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
    } else if (mode === "alert" && trainerAlert && animT >= trainerAlert.until) {
      const npc = trainerAlert.npc;
      trainerAlert = null;
      startTrainerEncounter(npc);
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
        items: game && game.inventory.items ? clone(game.inventory.items) : emptyItems(),
        credits: game ? (game.credits || 0) : 0,
        pickupsCollected: game && game.flags.pickupsCollected ? clone(game.flags.pickupsCollected) : {},
        party: game && game.party.map(function (m) { return { z: m.z, hp: m.hp, maxHp: m.maxHp, level: m.level, xp: m.xp, moves: (m.moves || []).slice(), uses: m.uses ? clone(m.uses) : {} }; }),
        box: game && game.box.map(function (m) { return { z: m.z, hp: m.hp, maxHp: m.maxHp, level: m.level, xp: m.xp, moves: (m.moves || []).slice() }; }),
        caught: game && game.index.caught.slice(),
        gateCleared: game && game.flags.gateCleared,
        atomGateCleared: game && game.flags.atomGateCleared,
        trendsGateCleared: game && game.flags.trendsGateCleared,
        trainersDefeated: game && game.flags.trainersDefeated,
        gymTrainers: game && game.flags.gymTrainers,
        gymWon: game && game.flags.gymWon,
        gym2Won: game && game.flags.gym2Won,
        radiusGateCleared: game && game.flags.radiusGateCleared,
        ieGateCleared: game && game.flags.ieGateCleared,
        enGateCleared: game && game.flags.enGateCleared,
        gym2Trainers: game && game.flags.gym2Trainers,
        badges: game && game.badges.slice(),
        battle: battle && { kind: battle.kind, foe: battle.foe.z, foeHp: battle.foe.hp, log: battle.log, waiting: false, busy: !!battle.busy, menu: battle.menu, recapPlayer: battle.recapPlayer, recapFoe: battle.recapFoe, recapNote: battle.recapNote, itemAtk: battle.itemAtk || 0, itemDef: battle.itemDef || 0 },
        alert: trainerAlert && trainerAlert.npc ? trainerAlert.npc.id : null,
        dir: game && game.player.dir
      };
    },
    newGame: startNewGame,
    pickStarter: pickStarter,
    step: function (dir) { tryMove(dir); },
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
    mapTiles: function (mapId) {
      const map = MAPS[mapId];
      if (!map) return null;
      return { id: map.id, w: map.w, h: map.h, tiles: map.tiles.slice() };
    },
    tilePathExists: function (mapId, sx, sy, tx, ty) {
      const map = MAPS[mapId];
      if (!map || !game) return false;
      function tileBlocked(x, y) {
        const t = tileAt(map, x, y);
        if ("#WHTBR123~G".indexOf(t) !== -1) {
          if (t === "G" && gateOpenAt(map, x, y)) return false;
          return true;
        }
        return false;
      }
      if (tileBlocked(sx, sy) || tileBlocked(tx, ty)) return false;
      const seen = {};
      const queue = [[sx, sy]];
      seen[sx + "," + sy] = true;
      while (queue.length) {
        const cur = queue.shift();
        if (cur[0] === tx && cur[1] === ty) return true;
        [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(function (d) {
          const nx = cur[0] + d[0];
          const ny = cur[1] + d[1];
          const key = nx + "," + ny;
          if (seen[key] || nx < 0 || ny < 0 || nx >= map.w || ny >= map.h || tileBlocked(nx, ny)) return;
          seen[key] = true;
          queue.push([nx, ny]);
        });
      }
      return false;
    },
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
    setMoveUses: function (moveId, remaining) {
      if (!game || !game.party[0]) return;
      ensureUses(game.party[0]);
      game.party[0].uses[moveId] = remaining;
    },
    drainAllUses: function () {
      if (!game || !game.party[0]) return;
      ensureUses(game.party[0]);
      game.party[0].moves.forEach(function (id) { game.party[0].uses[id] = 0; });
    },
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
    openChart: openChart,
    markSeen: markSeen,
    baseStats: baseStats,
    elementInfo: function (z) {
      const el = ELEMENTS[z];
      if (!el) return null;
      return { z: el.z, symbol: el.symbol, name: el.name, type: el.type, family: familyLabel(z), prop: el.prop, en: el.en, period: el.period };
    },
    familyLabel: familyLabel,
    movesFor: movesFor,
    moveInfo: function (id) { return MOVES[id] ? { id: id, name: MOVES[id].name, type: MOVES[id].type, kind: MOVES[id].kind || "family", power: MOVES[id].power, acc: MOVES[id].acc, buff: MOVES[id].buff || null } : null; },
    talkCarneal: function () { talk({ id: "carneal" }); },
    talkBohr: function () { talk({ id: "bohr", leader: true }); },
    talkTsarnix: function () { talk({ id: "bohr", leader: true }); },
    talkSuchov: function () { talk({ id: "suchov", leader2: true }); },
    previewRegion2: startRegion2Preview,
    talkNpc: function (id) {
      if (!game) return;
      const map = MAPS[game.player.map];
      const npc = map.npcs.filter(function (n) { return n.id === id; })[0];
      if (npc) talk(npc);
    },
    setFlag: function (key, value) { if (game) game.flags[key] = value; },
    winBattle: function () {
      if (!battle) return;
      battle.foes.forEach(function (f) { f.hp = 0; });
      battle.foe.hp = 0;
      battle.queue = [];
      battle.waiting = false;
      battle.afterQueue = null;
      endBattle("win");
    },
    advanceBattle: advanceBattleText,
    openBag: function () { if (battle) openBag(); else openOverworldBag("overworld"); },
    listPickups: function () {
      return PICKUPS.map(function (spot) {
        return { id: spot.id, map: spot.map, x: spot.x, y: spot.y, item: spot.item, tile: MAPS[spot.map] ? tileAt(MAPS[spot.map], spot.x, spot.y) : null };
      });
    },
    useItem: function (key) { useBattleItem(key); },
    giveItem: function (key, n) {
      if (!game || !ITEMS[key]) return;
      if (!game.inventory.items) game.inventory.items = emptyItems();
      game.inventory.items[key] = Math.max(0, n | 0);
      setStatus();
    },
    collectPickup: function (id) {
      const spot = PICKUPS.filter(function (p) { return p.id === id; })[0];
      if (spot) collectPickup(spot);
    },
    openShop: openShop,
    buyItem: buyShopItem,
    battleLayout: function () {
      if (!battle) return null;
      const layout = battleSpriteLayout();
      return {
        foe: canvasSpritePageBox(layout.foe),
        ally: canvasSpritePageBox(layout.ally)
      };
    },
    spritesReady: function () {
      if (!window.PQ_SPRITES || !window.PQArt) return false;
      return ["1", "8", "11", "17", "carneal", "bohr"].every(function (k) {
        return window.PQArt.spriteReady(k);
      });
    }
  };

  function region2PreviewRequested() {
    try {
      const q = new URLSearchParams(location.search || "");
      return q.get("region") === "2" || q.get("debug") === "region2";
    } catch (err) {
      return false;
    }
  }

  function startRegion2Preview() {
    game = defaultSave();
    game.flags.starter = 11;
    game.flags.introDone = true;
    game.flags.glasswareGiven = true;
    game.flags.capsulesGiven = true;
    game.flags.gradGiven = true;
    game.flags.flasksGiven = true;
    game.flags.gymFlaskGiven = true;
    game.flags.atomGateCleared = true;
    game.flags.gateCleared = true;
    game.flags.trendsGateCleared = true;
    game.flags.gymWon = true;
    game.flags.gymTrainers = { kai: true, maya: true, devon: true };
    game.flags.firstWild = true;
    game.badges[0] = true;
    game.party = [makeCreature(11, 12), makeCreature(8, 12), makeCreature(17, 12), makeCreature(26, 11)];
    game.party.forEach(function (mon) { markCaught(mon.z); });
    [1, 3, 4, 12, 19, 20].forEach(markCaught);
    game.inventory.glassware = { beaker: 8, graduated_cylinder: 4, erlenmeyer_flask: 3, volumetric_flask: 2 };
    game.inventory.items = { buffer: 3, catalyst: 2, inhibitor: 2, recharge: 2 };
    game.credits = 160;
    game.player = { map: "route3", x: 3, y: 10, dir: "right", name: "Student" };
    game.lastHeal = { map: "route3", x: 22, y: 9 };
    restoreWorldFlags();
    mode = "overworld";
    hideAll();
    showDialogue(["Region 2 preview jump.", "You start on Route 3 with the Orbital Badge. Solve the Atomic Radius Gate to reach Periodic Plains Town."]);
    setStatus();
  }

  if (window.PQArt && window.PQArt.preloadSprites) window.PQArt.preloadSprites();
  applyDomSprites();
  if (region2PreviewRequested()) startRegion2Preview();
  else showTitle();
  requestAnimationFrame(loop);
})();
