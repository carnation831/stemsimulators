/* Chemical compound lookup for middle and high school.
   Ionic formulas in the classroom list are built by criss-cross:
   the cation subscript is the anion charge, the anion subscript is the
   cation charge, and both are divided by their greatest common factor.
   Polyatomic ions keep parentheses when that subscript is greater than 1.
   Mercury(I) stays Hg2 because the ion itself is Hg2 2+. */
(function (root, factory) {
  var api = factory();
  if (typeof module === "object" && module.exports) module.exports = api;
  if (root) root.CompoundLookup = api;
  if (typeof document !== "undefined") {
    if (document.readyState === "loading") {
      document.addEventListener("DOMContentLoaded", function () { api.mount(); });
    } else api.mount();
  }
})(typeof globalThis !== "undefined" ? globalThis : this, function () {
  "use strict";

  var SUB_DIGITS = {
    "₀": "0", "₁": "1", "₂": "2", "₃": "3", "₄": "4",
    "₅": "5", "₆": "6", "₇": "7", "₈": "8", "₉": "9"
  };

  var ROMAN_BY_NUMBER = { 1: "I", 2: "II", 3: "III", 4: "IV", 5: "V", 6: "VI", 7: "VII", 8: "VIII" };
  var NUMBER_BY_ROMAN = { i: 1, ii: 2, iii: 3, iv: 4, v: 5, vi: 6, vii: 7, viii: 8 };

  var SYMBOL_LIST = (
    "H He Li Be B C N O F Ne Na Mg Al Si P S Cl Ar K Ca Sc Ti V Cr Mn Fe Co Ni Cu Zn " +
    "Ga Ge As Se Br Kr Rb Sr Y Zr Nb Mo Tc Ru Rh Pd Ag Cd In Sn Sb Te I Xe Cs Ba La Ce " +
    "Pr Nd Pm Sm Eu Gd Tb Dy Ho Er Tm Yb Lu Hf Ta W Re Os Ir Pt Au Hg Tl Pb Bi Po At Rn " +
    "Fr Ra Ac Th Pa U"
  ).split(" ");

  var ELEMENTS = {};
  var BY_LOWER = {};
  SYMBOL_LIST.forEach(function (sym) {
    ELEMENTS[sym] = true;
    BY_LOWER[sym.toLowerCase()] = sym;
  });

  var ELEMENT_NAMES = {
    H: "hydrogen", He: "helium", Li: "lithium", Be: "beryllium", B: "boron", C: "carbon",
    N: "nitrogen", O: "oxygen", F: "fluorine", Ne: "neon", Na: "sodium", Mg: "magnesium",
    Al: "aluminum", Si: "silicon", P: "phosphorus", S: "sulfur", Cl: "chlorine", Ar: "argon",
    K: "potassium", Ca: "calcium", Sc: "scandium", Ti: "titanium", V: "vanadium", Cr: "chromium",
    Mn: "manganese", Fe: "iron", Co: "cobalt", Ni: "nickel", Cu: "copper", Zn: "zinc",
    Ga: "gallium", Ge: "germanium", As: "arsenic", Se: "selenium", Br: "bromine", Kr: "krypton",
    Rb: "rubidium", Sr: "strontium", Ag: "silver", Cd: "cadmium", In: "indium", Sn: "tin",
    Sb: "antimony", Te: "tellurium", I: "iodine", Xe: "xenon", Cs: "cesium", Ba: "barium",
    Pt: "platinum", Au: "gold", Hg: "mercury", Pb: "lead", Bi: "bismuth"
  };

  var ELEMENT_BY_NAME = {};
  Object.keys(ELEMENT_NAMES).forEach(function (sym) {
    ELEMENT_BY_NAME[ELEMENT_NAMES[sym]] = sym;
  });

  var NONMETAL = {
    H: 1, B: 1, C: 1, N: 1, O: 1, F: 1, Si: 1, P: 1, S: 1, Cl: 1,
    As: 1, Se: 1, Br: 1, Te: 1, I: 1, He: 1, Ne: 1, Ar: 1, Kr: 1, Xe: 1
  };

  var IDE_STEM = {
    H: "hydride", B: "boride", C: "carbide", N: "nitride", O: "oxide", F: "fluoride",
    Si: "silicide", P: "phosphide", S: "sulfide", Cl: "chloride", As: "arsenide",
    Se: "selenide", Br: "bromide", Te: "telluride", I: "iodide"
  };

  var PREFIXES = ["", "mono", "di", "tri", "tetra", "penta", "hexa", "hepta", "octa", "nona", "deca"];
  var COUNT_WORDS = ["", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten"];

  var CO_ASIDE = "Co is the element cobalt. The compound with the two-letter formula CO is carbon monoxide.";

  function fromUnicodeSub(s) {
    return String(s).replace(/[₀-₉]/g, function (ch) { return SUB_DIGITS[ch]; });
  }

  function gcd(a, b) {
    a = Math.abs(a);
    b = Math.abs(b);
    while (b) {
      var t = b;
      b = a % b;
      a = t;
    }
    return a || 1;
  }

  function cap(s) {
    s = String(s || "");
    return s ? s.charAt(0).toUpperCase() + s.slice(1) : s;
  }

  function toRoman(n) {
    return ROMAN_BY_NUMBER[n] || String(n);
  }

  function damerau(a, b) {
    var al = a.length;
    var bl = b.length;
    if (Math.abs(al - bl) > 4) return 9;
    var dp = [];
    var i, j;
    for (i = 0; i <= al; i++) {
      dp[i] = new Array(bl + 1);
      dp[i][0] = i;
    }
    for (j = 0; j <= bl; j++) dp[0][j] = j;
    for (i = 1; i <= al; i++) {
      for (j = 1; j <= bl; j++) {
        var cost = a.charAt(i - 1) === b.charAt(j - 1) ? 0 : 1;
        var v = dp[i - 1][j] + 1;
        if (dp[i][j - 1] + 1 < v) v = dp[i][j - 1] + 1;
        if (dp[i - 1][j - 1] + cost < v) v = dp[i - 1][j - 1] + cost;
        if (i > 1 && j > 1 && a.charAt(i - 1) === b.charAt(j - 2) && a.charAt(i - 2) === b.charAt(j - 1)) {
          if (dp[i - 2][j - 2] + 1 < v) v = dp[i - 2][j - 2] + 1;
        }
        dp[i][j] = v;
      }
    }
    return dp[al][bl];
  }

  function maxDist(len) {
    if (len <= 3) return 0;
    if (len <= 5) return 1;
    if (len <= 12) return 2;
    return 3;
  }

  function parseSymbolStrict(symbol) {
    var i = 0;
    var out = [];
    while (i < symbol.length) {
      var two = symbol.slice(i, i + 2);
      var el = null;
      var len = 0;
      if (ELEMENTS[two]) {
        el = two;
        len = 2;
      } else if (ELEMENTS[symbol.charAt(i)]) {
        el = symbol.charAt(i);
        len = 1;
      } else return null;
      i += len;
      var num = "";
      while (i < symbol.length && symbol.charAt(i) >= "0" && symbol.charAt(i) <= "9") {
        num += symbol.charAt(i);
        i++;
      }
      out.push({ el: el, n: num ? parseInt(num, 10) : 1 });
    }
    return out;
  }

  function atomCount(seq) {
    var n = 0;
    for (var i = 0; i < seq.length; i++) n += seq[i].n;
    return n;
  }

  function isComplex(symbol) {
    var seq = parseSymbolStrict(symbol);
    return !!(seq && atomCount(seq) > 1);
  }

  function formatPart(symbol, sub, complex) {
    if (sub === 1) return symbol;
    if (complex) return "(" + symbol + ")" + sub;
    return symbol + String(sub);
  }

  function subDigits(text) {
    return String(text).replace(/\d/g, function (digit) {
      return "₀₁₂₃₄₅₆₇₈₉".charAt(Number(digit));
    });
  }

  function chargeText(charge) {
    var n = Math.abs(charge);
    var sign = charge < 0 ? "⁻" : "⁺";
    var digits = n === 1 ? "" : String(n).replace(/\d/g, function (digit) {
      return "⁰¹²³⁴⁵⁶⁷⁸⁹".charAt(Number(digit));
    });
    return digits + sign;
  }

  function combine(cat, an) {
    var c = cat.charge;
    var a = Math.abs(an.charge);
    var g = gcd(c, a);
    return formatPart(cat.symbol, a / g, cat.complex) + formatPart(an.symbol, c / g, an.complex);
  }

  function stockName(cat) {
    if (!cat.variable) return cat.name;
    return cat.name + "(" + toRoman(cat.roman || cat.charge) + ")";
  }

  function ionicNote(cat, an, formula) {
    if (cat.symbol === "Hg2") {
      return "Mercury(I) is the ion Hg₂²⁺. Each mercury is 1+, so the name uses (I). The formula keeps both mercury atoms.";
    }
    if (cat.variable) {
      var shown = cat.roman || cat.charge;
      return cap(cat.name) + " has a " + shown + "+ charge here, so the name uses (" + toRoman(shown) + ").";
    }
    return cap(cat.name) + " is always " + cat.charge + "+ and " + an.name + " is " +
      subDigits(an.symbol) + chargeText(an.charge) + ". The charges balance as " + subDigits(formula) + ".";
  }

  function prefixForCount(n, oxide) {
    var p = PREFIXES[n] || "";
    if (oxide && p && (p.charAt(p.length - 1) === "a" || p.charAt(p.length - 1) === "o")) {
      p = p.slice(0, -1);
    }
    return p;
  }

  function molecularName(sym1, n1, sym2, n2) {
    if (!ELEMENT_NAMES[sym1] || !IDE_STEM[sym2]) return null;
    if (n1 < 1 || n2 < 1 || n1 > 10 || n2 > 10) return null;
    var left = (n1 === 1 ? "" : prefixForCount(n1, false)) + ELEMENT_NAMES[sym1];
    var right = prefixForCount(n2, sym2 === "O") + IDE_STEM[sym2];
    return left + " " + right;
  }

  function molecularNote(sym1, n1, sym2, n2) {
    var left = n1 === 1
      ? cap(ELEMENT_NAMES[sym1]) + " has no prefix, because mono is left off the first element"
      : COUNT_WORDS[n1] + " " + ELEMENT_NAMES[sym1] + " atoms make " + prefixForCount(n1, false) + ELEMENT_NAMES[sym1];
    var rightWord = prefixForCount(n2, sym2 === "O") + IDE_STEM[sym2];
    return "Both elements are nonmetals, so the name uses prefixes. " + cap(left) +
      ", and " + COUNT_WORDS[n2] + " " + ELEMENT_NAMES[sym2] + " atoms make " + rightWord + ".";
  }

  function cation(symbol, name, charge, opts) {
    opts = opts || {};
    return {
      symbol: symbol,
      name: name,
      charge: charge,
      roman: opts.roman || 0,
      variable: !!opts.variable,
      usual: !!opts.usual,
      inList: opts.inList !== false,
      peroxideOk: !!opts.peroxideOk,
      complex: isComplex(symbol),
      seq: parseSymbolStrict(symbol)
    };
  }

  function anion(symbol, name, charge, aliases) {
    return {
      symbol: symbol,
      name: name,
      charge: -Math.abs(charge),
      aliases: aliases || [],
      complex: isComplex(symbol),
      seq: parseSymbolStrict(symbol)
    };
  }

  var CATIONS = [
    cation("Li", "lithium", 1, { peroxideOk: true }),
    cation("Na", "sodium", 1, { peroxideOk: true }),
    cation("K", "potassium", 1, { peroxideOk: true }),
    cation("Rb", "rubidium", 1, { peroxideOk: true }),
    cation("Cs", "cesium", 1, { peroxideOk: true }),
    cation("Be", "beryllium", 2, { peroxideOk: true }),
    cation("Mg", "magnesium", 2, { peroxideOk: true }),
    cation("Ca", "calcium", 2, { peroxideOk: true }),
    cation("Sr", "strontium", 2, { peroxideOk: true }),
    cation("Ba", "barium", 2, { peroxideOk: true }),
    cation("Al", "aluminum", 3),
    cation("Zn", "zinc", 2),
    cation("Ag", "silver", 1),
    cation("Cd", "cadmium", 2),
    cation("Ga", "gallium", 3),
    cation("Sc", "scandium", 3),
    cation("NH4", "ammonium", 1),
    cation("Cu", "copper", 1, { variable: true }),
    cation("Cu", "copper", 2, { variable: true, usual: true }),
    cation("Fe", "iron", 2, { variable: true }),
    cation("Fe", "iron", 3, { variable: true }),
    cation("Pb", "lead", 2, { variable: true }),
    cation("Pb", "lead", 4, { variable: true }),
    cation("Sn", "tin", 2, { variable: true }),
    cation("Sn", "tin", 4, { variable: true }),
    cation("Cr", "chromium", 2, { variable: true }),
    cation("Cr", "chromium", 3, { variable: true }),
    cation("Mn", "manganese", 2, { variable: true }),
    cation("Mn", "manganese", 3, { variable: true }),
    cation("Mn", "manganese", 4, { variable: true }),
    cation("Co", "cobalt", 2, { variable: true }),
    cation("Co", "cobalt", 3, { variable: true }),
    cation("Ni", "nickel", 2, { variable: true }),
    cation("Ni", "nickel", 3, { variable: true }),
    cation("Hg", "mercury", 2, { variable: true }),
    cation("Hg2", "mercury", 2, { variable: true, roman: 1 }),
    cation("Au", "gold", 1, { variable: true }),
    cation("Au", "gold", 3, { variable: true }),
    cation("Ti", "titanium", 3, { variable: true }),
    cation("Ti", "titanium", 4, { variable: true }),
    cation("Pt", "platinum", 2, { variable: true, inList: false }),
    cation("Pt", "platinum", 4, { variable: true, inList: false }),
    cation("V", "vanadium", 2, { variable: true, inList: false }),
    cation("V", "vanadium", 3, { variable: true, inList: false }),
    cation("V", "vanadium", 4, { variable: true, inList: false }),
    cation("V", "vanadium", 5, { variable: true, inList: false }),
    cation("Bi", "bismuth", 3, { variable: true, inList: false }),
    cation("Sb", "antimony", 3, { variable: true, inList: false })
  ];

  var ANIONS = [
    anion("F", "fluoride", 1),
    anion("Cl", "chloride", 1),
    anion("Br", "bromide", 1),
    anion("I", "iodide", 1),
    anion("O", "oxide", 2),
    anion("S", "sulfide", 2),
    anion("N", "nitride", 3),
    anion("P", "phosphide", 3),
    anion("H", "hydride", 1),
    anion("Se", "selenide", 2),
    anion("OH", "hydroxide", 1),
    anion("CN", "cyanide", 1),
    anion("NO3", "nitrate", 1),
    anion("NO2", "nitrite", 1),
    anion("SO4", "sulfate", 2),
    anion("SO3", "sulfite", 2),
    anion("CO3", "carbonate", 2),
    anion("PO4", "phosphate", 3),
    anion("PO3", "phosphite", 3),
    anion("HCO3", "hydrogen carbonate", 1, ["bicarbonate"]),
    anion("HSO4", "hydrogen sulfate", 1, ["bisulfate"]),
    anion("HSO3", "hydrogen sulfite", 1, ["bisulfite"]),
    anion("HPO4", "hydrogen phosphate", 2),
    anion("H2PO4", "dihydrogen phosphate", 1),
    anion("C2H3O2", "acetate", 1, ["ethanoate"]),
    anion("MnO4", "permanganate", 1),
    anion("CrO4", "chromate", 2),
    anion("Cr2O7", "dichromate", 2),
    anion("ClO", "hypochlorite", 1),
    anion("ClO2", "chlorite", 1),
    anion("ClO3", "chlorate", 1),
    anion("ClO4", "perchlorate", 1),
    anion("BrO", "hypobromite", 1),
    anion("BrO3", "bromate", 1),
    anion("IO3", "iodate", 1),
    anion("IO4", "periodate", 1),
    anion("SCN", "thiocyanate", 1),
    anion("C2O4", "oxalate", 2),
    anion("O2", "peroxide", 2),
    anion("S2O3", "thiosulfate", 2)
  ];

  var OLD_METAL = {
    ferric: { name: "iron", roman: 3 },
    ferrous: { name: "iron", roman: 2 },
    cupric: { name: "copper", roman: 2 },
    cuprous: { name: "copper", roman: 1 },
    stannic: { name: "tin", roman: 4 },
    stannous: { name: "tin", roman: 2 },
    plumbic: { name: "lead", roman: 4 },
    plumbous: { name: "lead", roman: 2 },
    mercuric: { name: "mercury", roman: 2 },
    mercurous: { name: "mercury", roman: 1 },
    auric: { name: "gold", roman: 3 },
    aurous: { name: "gold", roman: 1 }
  };

  var OLD_BY_STOCK = {
    "iron(III)": "ferric",
    "iron(II)": "ferrous",
    "copper(II)": "cupric",
    "copper(I)": "cuprous",
    "tin(IV)": "stannic",
    "tin(II)": "stannous",
    "lead(IV)": "plumbic",
    "lead(II)": "plumbous",
    "mercury(II)": "mercuric",
    "mercury(I)": "mercurous",
    "gold(III)": "auric",
    "gold(I)": "aurous"
  };

  function skipPair(cat, an) {
    if (an.name === "peroxide" && !cat.peroxideOk) return true;
    if ((an.name === "chromate" || an.name === "dichromate") && cat.symbol === "Cr") return true;
    if (an.name === "permanganate" && (cat.symbol === "Mn")) return true;
    return false;
  }

  function acetateAlias(formula) {
    return formula.replace(/C2H3O2/g, "CH3COO");
  }

  var EXTRA = {
    NaCl: { aliases: ["table salt"] },
    NaHCO3: {
      name: "sodium bicarbonate",
      aliases: ["baking soda", "sodium hydrogen carbonate", "bicarbonate of soda"],
      note: "Hydrogen carbonate is also called bicarbonate."
    },
    Fe2O3: { aliases: ["rust", "hematite"] },
    NaOH: { aliases: ["lye", "caustic soda"] },
    CaO: { aliases: ["quicklime"] },
    "Ca(OH)2": { aliases: ["slaked lime"] },
    CaCO3: { aliases: ["limestone", "marble", "chalk", "calcite"] },
    Na2CO3: { aliases: ["washing soda", "soda ash"] },
    K2CO3: { aliases: ["potash"] },
    NaClO: {
      aliases: ["bleach"],
      note: "Household bleach is a solution of sodium hypochlorite."
    },
    "Mg(OH)2": { aliases: ["milk of magnesia"] },
    KNO3: { aliases: ["saltpeter"] },
    "(NH4)2CO3": { aliases: ["baker's ammonia"] },
    TiO2: { aliases: ["titanium dioxide"] },
    MnO2: { aliases: ["manganese dioxide"] },
    PbO2: { aliases: ["lead dioxide"] },
    CuSO4: { aliases: ["copper sulfate"] },
    NaC2H3O2: { formulaAliases: ["CH3COONa"] }
  };

  var compounds = [];
  var nameIndex = {};
  var spacelessIndex = {};
  var formulaIndex = {};
  var vocab = {};
  var cationsByName = {};

  CATIONS.forEach(function (cat) {
    if (!cationsByName[cat.name]) cationsByName[cat.name] = [];
    cationsByName[cat.name].push(cat);
  });

  function nameKey(s) {
    return String(s || "").toLowerCase().replace(/\s+/g, " ").trim()
      .replace(/\s+\(/g, "(").replace(/\(\s+/g, "(").replace(/\s+\)/g, ")");
  }

  function formulaKey(s) {
    return fromUnicodeSub(String(s || "")).replace(/\s+/g, "").replace(/[·•*]/g, "·").replace(/\|/g, "").toLowerCase();
  }

  function indexFormula(c, formula) {
    var key = formulaKey(formula);
    if (!key) return;
    if (!formulaIndex[key]) formulaIndex[key] = [];
    if (formulaIndex[key].indexOf(c) !== -1) return;
    if (c.preferred) formulaIndex[key].unshift(c);
    else formulaIndex[key].push(c);
  }

  function addCompound(c) {
    if (!c.aliases) c.aliases = [];
    if (!c.formulaAliases) c.formulaAliases = [];
    if (!c.note) c.note = "";
    if (!c.type) c.type = "ionic";
    var seen = {};
    var aliases = [];
    c.aliases.forEach(function (alias) {
      var k = nameKey(alias);
      if (!k || k === nameKey(c.name) || seen[k]) return;
      seen[k] = true;
      aliases.push(alias);
    });
    c.aliases = aliases;
    compounds.push(c);
    var labels = [c.name].concat(c.aliases);
    labels.forEach(function (label) {
      var key = nameKey(label);
      if (key && !nameIndex[key]) nameIndex[key] = c;
      var squeezed = key.replace(/[\s()]/g, "");
      if (squeezed && !spacelessIndex[squeezed]) spacelessIndex[squeezed] = c;
      key.split(" ").forEach(function (word) {
        var bare = word.replace(/[()]/g, "");
        if (bare.length >= 3) vocab[bare] = true;
        if (word.length >= 3) vocab[word] = true;
      });
    });
    indexFormula(c, c.formula);
    c.formulaAliases.forEach(function (formula) { indexFormula(c, formula); });
  }

  function makeIonic(cat, an) {
    var formula = combine(cat, an);
    var name = stockName(cat) + " " + an.name;
    var aliases = [];
    an.aliases.forEach(function (alias) {
      aliases.push(stockName(cat) + " " + alias);
    });
    if (an.name.indexOf("hydrogen carbonate") !== -1) {
      aliases.push(name.replace("hydrogen carbonate", "bicarbonate"));
    }
    if (an.name.indexOf("hydrogen sulfate") !== -1) {
      aliases.push(name.replace("hydrogen sulfate", "bisulfate"));
    }
    if (an.name.indexOf("hydrogen sulfite") !== -1) {
      aliases.push(name.replace("hydrogen sulfite", "bisulfite"));
    }
    var old = OLD_BY_STOCK[stockName(cat)];
    if (old) aliases.push(old + " " + an.name);
    var formulaAliases = [];
    if (an.symbol === "C2H3O2") formulaAliases.push(acetateAlias(formula));
    var record = {
      name: name,
      formula: formula,
      type: "ionic",
      aliases: aliases,
      formulaAliases: formulaAliases,
      note: ionicNote(cat, an, formula),
      generated: true,
      cation: cat,
      anion: an
    };
    var extra = EXTRA[formula];
    if (extra) {
      if (extra.name) {
        record.aliases.push(record.name);
        record.name = extra.name;
      }
      if (extra.aliases) record.aliases = record.aliases.concat(extra.aliases);
      if (extra.formulaAliases) record.formulaAliases = record.formulaAliases.concat(extra.formulaAliases);
      if (extra.note) record.note = record.note + " " + extra.note;
    }
    return record;
  }

  CATIONS.forEach(function (cat) {
    if (!cat.inList) return;
    ANIONS.forEach(function (an) {
      if (skipPair(cat, an)) return;
      addCompound(makeIonic(cat, an));
    });
  });

  function addBinary(formula, opts) {
    opts = opts || {};
    var seq = parseSymbolStrict(formula);
    if (!seq || seq.length !== 2) return;
    var auto = molecularName(seq[0].el, seq[0].n, seq[1].el, seq[1].n);
    var name = opts.name || auto;
    var aliases = (opts.aliases || []).slice();
    if (opts.name && auto && nameKey(auto) !== nameKey(name)) aliases.push(auto);
    addCompound({
      name: name,
      formula: formula,
      type: opts.type || "molecular",
      aliases: aliases,
      formulaAliases: opts.formulaAliases || [],
      note: opts.note || molecularNote(seq[0].el, seq[0].n, seq[1].el, seq[1].n),
      preferred: !!opts.preferred
    });
  }

  addBinary("CO", { note: "Carbon monoxide uses the prefix mono on oxygen, and the extra vowel is dropped: monoxide, not monooxide." });
  addBinary("CO2", { aliases: ["dry ice"], note: "Carbon dioxide is a molecular compound. Solid carbon dioxide is called dry ice." });
  addBinary("SO2");
  addBinary("SO3");
  addBinary("NO", { aliases: ["nitric oxide"] });
  addBinary("NO2");
  addBinary("N2O", { aliases: ["nitrous oxide", "laughing gas"] });
  addBinary("N2O3");
  addBinary("N2O4", { note: "Both elements are nonmetals, so the name uses prefixes. Two nitrogen atoms make dinitrogen, and four oxygen atoms make tetroxide." });
  addBinary("N2O5");
  addBinary("P2O3");
  addBinary("P2O5", {
    aliases: ["phosphorus pentoxide"],
    note: "The prefix name is diphosphorus pentoxide. Many classes also call P2O5 phosphorus pentoxide. The molecular formula is P4O10."
  });
  addBinary("P4O6");
  addBinary("P4O10", { note: "Tetraphosphorus decoxide is the molecular formula of phosphorus pentoxide. The empirical formula is P2O5." });
  addBinary("Cl2O");
  addBinary("ClO2");
  addBinary("Cl2O7");
  addBinary("OF2");
  addBinary("SiO2", { aliases: ["silica", "quartz", "sand"], note: "Silicon dioxide is a network solid. Quartz, silica, and the main part of sand are SiO2." });
  addBinary("SF6");
  addBinary("SF4");
  addBinary("PCl3");
  addBinary("PCl5");
  addBinary("PBr3");
  addBinary("PF3");
  addBinary("PF5");
  addBinary("NF3");
  addBinary("NCl3");
  addBinary("CCl4", { aliases: ["carbon tetrachloride"] });
  addBinary("CS2");
  addBinary("BF3");
  addBinary("BCl3");
  addBinary("SiCl4");
  addBinary("SiF4");
  addBinary("SCl2");
  addBinary("S2Cl2");
  addBinary("ClF3");
  addBinary("ICl");
  addBinary("XeF2");
  addBinary("XeF4");
  addBinary("H2O", {
    name: "water",
    aliases: ["dihydrogen monoxide"],
    note: "The classroom name is water. Dihydrogen monoxide is a systematic name you may see as a joke, not the name to write on a quiz."
  });
  addBinary("H2O2", {
    name: "hydrogen peroxide",
    note: "Hydrogen peroxide keeps its common name. Do not call it dihydrogen dioxide."
  });
  addBinary("H2S", {
    name: "hydrogen sulfide",
    aliases: ["hydrosulfuric acid"],
    note: "Hydrogen sulfide is the usual name. Dissolved in water it can also be called hydrosulfuric acid."
  });
  addBinary("NH3", {
    name: "ammonia",
    aliases: ["nitrogen trihydride"],
    note: "Ammonia is NH3, a molecule. It is not the ammonium ion, NH4+."
  });
  addBinary("PH3", { name: "phosphine", aliases: ["phosphorus trihydride"] });
  addBinary("H2", { name: "hydrogen", note: "Hydrogen gas is H2, two hydrogen atoms sharing electrons." });
  addBinary("N2", { name: "nitrogen", note: "Nitrogen gas is N2." });
  addBinary("O2", { name: "oxygen", note: "Oxygen gas is O2. Ozone is a different substance, O3." });
  addBinary("O3", { name: "ozone", note: "Ozone is O3, three oxygen atoms. Oxygen gas is O2." });
  addBinary("F2", { name: "fluorine", note: "Fluorine gas is F2." });
  addBinary("Cl2", { name: "chlorine", note: "Chlorine gas is Cl2." });
  addBinary("Br2", { name: "bromine", note: "Bromine liquid is made of Br2 molecules." });
  addBinary("I2", { name: "iodine", note: "Solid iodine is made of I2 molecules." });
  addBinary("P4", { name: "phosphorus", note: "White phosphorus is P4." });
  addBinary("S8", { name: "sulfur", note: "The common sulfur molecule is a ring of eight atoms, S8." });

  function addAcid(formula, name, aliases, note, formulaAliases) {
    addCompound({
      name: name,
      formula: formula,
      type: "acid",
      aliases: aliases || [],
      formulaAliases: formulaAliases || [],
      note: note,
      preferred: true
    });
  }

  addAcid("HCl", "hydrochloric acid", ["hydrogen chloride", "muriatic acid"],
    "HCl has no oxygen, so the acid name starts with hydro-: hydrochloric acid. The gas by itself is also called hydrogen chloride.");
  addAcid("HBr", "hydrobromic acid", ["hydrogen bromide"],
    "HBr has no oxygen, so the acid name starts with hydro-: hydrobromic acid.");
  addAcid("HI", "hydroiodic acid", ["hydrogen iodide"],
    "HI has no oxygen, so the acid name starts with hydro-: hydroiodic acid.");
  addAcid("HF", "hydrofluoric acid", ["hydrogen fluoride"],
    "HF has no oxygen, so the acid name starts with hydro-: hydrofluoric acid.");
  addAcid("HCN", "hydrocyanic acid", ["hydrogen cyanide"],
    "Hydrogen cyanide dissolved in water is called hydrocyanic acid.");
  addAcid("H2SO4", "sulfuric acid", ["battery acid", "oil of vitriol"],
    "Sulfate ends in -ate, so the acid name ends in -ic: sulfuric acid. The stem is sulfuric, not sulfic.");
  addAcid("H2SO3", "sulfurous acid", [],
    "Sulfite ends in -ite, so the acid name ends in -ous: sulfurous acid.");
  addAcid("HNO3", "nitric acid", [],
    "Nitrate ends in -ate, so the acid name ends in -ic: nitric acid.");
  addAcid("HNO2", "nitrous acid", [],
    "Nitrite ends in -ite, so the acid name ends in -ous: nitrous acid.");
  addAcid("H3PO4", "phosphoric acid", [],
    "Phosphate ends in -ate, so the acid name ends in -ic: phosphoric acid.");
  addAcid("H3PO3", "phosphorous acid", [],
    "Phosphite ends in -ite, so the acid name ends in -ous. The element is phosphorus, but phosphorous acid is spelled with an o.");
  addAcid("H3PO2", "hypophosphorous acid", [],
    "Hypophosphite follows the -ite pattern, so the acid is hypophosphorous acid.");
  addAcid("H2CO3", "carbonic acid", [],
    "Carbonate ends in -ate, so the acid name ends in -ic: carbonic acid.");
  addAcid("HClO", "hypochlorous acid", [],
    "Hypochlorite ends in -ite, so the acid name ends in -ous: hypochlorous acid.");
  addAcid("HClO2", "chlorous acid", [],
    "Chlorite ends in -ite, so the acid name ends in -ous: chlorous acid.");
  addAcid("HClO3", "chloric acid", [],
    "Chlorate ends in -ate, so the acid name ends in -ic: chloric acid.");
  addAcid("HClO4", "perchloric acid", [],
    "Perchlorate ends in -ate, so the acid name ends in -ic: perchloric acid.");
  addAcid("HBrO", "hypobromous acid", [],
    "Hypobromite ends in -ite, so the acid name ends in -ous: hypobromous acid.");
  addAcid("HBrO3", "bromic acid", [],
    "Bromate ends in -ate, so the acid name ends in -ic: bromic acid.");
  addAcid("HIO3", "iodic acid", [],
    "Iodate ends in -ate, so the acid name ends in -ic: iodic acid.");
  addAcid("HIO4", "periodic acid", [],
    "Periodate ends in -ate, so the acid name ends in -ic: periodic acid.");
  addAcid("CH3COOH", "acetic acid", ["ethanoic acid", "vinegar"],
    "Acetic acid is the acid in vinegar. Its systematic name is ethanoic acid. Vinegar is a dilute solution, not pure acid.",
    ["HC2H3O2", "C2H4O2"]);
  addAcid("HCOOH", "formic acid", ["methanoic acid"],
    "Formic acid is the simplest carboxylic acid. Its systematic name is methanoic acid.",
    ["CH2O2"]);
  addAcid("H2C2O4", "oxalic acid", [],
    "Oxalic acid is the acid form of the oxalate ion.",
    ["HOOCCOOH"]);

  function addOrganic(name, formula, aliases, note, opts) {
    opts = opts || {};
    addCompound({
      name: name,
      formula: formula,
      type: "organic",
      aliases: aliases || [],
      formulaAliases: opts.formulaAliases || [],
      note: note || (cap(name) + " is an organic compound. Its molecular formula is " + formula + "."),
      preferred: !!opts.preferred
    });
  }

  addOrganic("methane", "CH4", ["carbon tetrahydride"], "Methane is the smallest alkane. Natural gas is mostly methane, but natural gas is a mixture.");
  addOrganic("ethane", "C2H6", [], "Ethane is an alkane with two carbon atoms.");
  addOrganic("propane", "C3H8", [], "Propane is an alkane with three carbon atoms.");
  addOrganic("butane", "C4H10", [], "Butane is an alkane with four carbon atoms.");
  addOrganic("pentane", "C5H12", [], "Pentane is an alkane with five carbon atoms.");
  addOrganic("hexane", "C6H14", [], "Hexane is an alkane with six carbon atoms.");
  addOrganic("heptane", "C7H16", [], "Heptane is an alkane with seven carbon atoms.");
  addOrganic("octane", "C8H18", [], "Octane is an alkane with eight carbon atoms.");
  addOrganic("nonane", "C9H20", [], "Nonane is an alkane with nine carbon atoms.");
  addOrganic("decane", "C10H22", [], "Decane is an alkane with ten carbon atoms.");
  addOrganic("ethene", "C2H4", ["ethylene"], "Ethene is the smallest alkene. Its common name is ethylene.");
  addOrganic("propene", "C3H6", ["propylene"], "Propene is an alkene. Its common name is propylene.");
  addOrganic("ethyne", "C2H2", ["acetylene"], "Ethyne is the smallest alkyne. Its common name is acetylene.");
  addOrganic("propyne", "C3H4", [], "Propyne is an alkyne with three carbon atoms.");
  addOrganic("benzene", "C6H6", [], "Benzene is a ring of six carbon atoms, C6H6.");
  addOrganic("toluene", "C7H8", ["methylbenzene"], "Toluene is a benzene ring with a methyl group. Its systematic name is methylbenzene.");
  addOrganic("naphthalene", "C10H8", [], "Naphthalene is two fused rings. Mothballs are often naphthalene.");
  addOrganic("cyclohexane", "C6H12", [], "Cyclohexane is a ring of six CH2 groups.", { preferred: true });
  addOrganic("1-hexene", "C6H12", ["hexene"], "1-Hexene is a straight-chain alkene with the formula C6H12, the same count as cyclohexane.");
  addOrganic("methanol", "CH3OH", ["methyl alcohol", "wood alcohol"], "Methanol is the one-carbon alcohol. Wood alcohol is an old name.", { formulaAliases: ["CH4O"] });
  addOrganic("ethanol", "C2H5OH", ["ethyl alcohol", "grain alcohol"], "Ethanol is the alcohol in drinks. Grain alcohol is another name.", { preferred: true, formulaAliases: ["C2H6O"] });
  addOrganic("dimethyl ether", "C2H6O", ["methoxymethane"], "Dimethyl ether has the same molecular formula as ethanol, C2H6O, but the atoms are connected differently.");
  addOrganic("1-propanol", "C3H8O", ["propanol"], "1-Propanol is a three-carbon alcohol.", { preferred: true });
  addOrganic("2-propanol", "C3H8O", ["isopropyl alcohol", "isopropanol", "rubbing alcohol"], "Rubbing alcohol is 2-propanol, also called isopropyl alcohol.");
  addOrganic("glycerol", "C3H8O3", ["glycerin", "glycerine"], "Glycerol is a three-carbon alcohol with three OH groups. Glycerin is the same compound.");
  addOrganic("phenol", "C6H5OH", [], "Phenol is a benzene ring with an OH group.", { formulaAliases: ["C6H6O"] });
  addOrganic("formaldehyde", "CH2O", ["methanal"], "Formaldehyde is the simplest aldehyde. Its systematic name is methanal.");
  addOrganic("acetaldehyde", "C2H4O", ["ethanal"], "Acetaldehyde is the two-carbon aldehyde. Its systematic name is ethanal.", { preferred: true });
  addOrganic("ethylene oxide", "C2H4O", [], "Ethylene oxide is a three-membered ring. It has the same molecular formula as acetaldehyde, C2H4O.");
  addOrganic("acetone", "CH3COCH3", ["propanone"], "Acetone is the simplest ketone. Its systematic name is propanone.", { preferred: true, formulaAliases: ["C3H6O"] });
  addOrganic("propanal", "C3H6O", [], "Propanal is the three-carbon aldehyde. It has the same molecular formula as acetone, C3H6O.");
  addOrganic("citric acid", "C6H8O7", [], "Citric acid is the sour acid in citrus fruit.");
  addOrganic("ascorbic acid", "C6H8O6", ["vitamin C"], "Vitamin C is ascorbic acid.");
  addOrganic("lactic acid", "C3H6O3", [], "Lactic acid is the acid that builds up in tired muscles and is also found in sour milk.");
  addOrganic("glucose", "C6H12O6", ["dextrose", "blood sugar", "grape sugar"], "Glucose is a simple sugar. Fructose and galactose share this molecular formula.", { preferred: true });
  addOrganic("fructose", "C6H12O6", ["fruit sugar"], "Fructose is fruit sugar. Its molecular formula, C6H12O6, is the same as glucose.");
  addOrganic("galactose", "C6H12O6", [], "Galactose is a simple sugar with the same molecular formula as glucose, C6H12O6.");
  addOrganic("sucrose", "C12H22O11", ["table sugar", "cane sugar", "sugar"], "Sucrose is table sugar. It is made from glucose and fructose joined together.", { preferred: true });
  addOrganic("maltose", "C12H22O11", ["malt sugar"], "Maltose is malt sugar. It has the same molecular formula as sucrose, C12H22O11.");
  addOrganic("lactose", "C12H22O11", ["milk sugar"], "Lactose is milk sugar. It has the same molecular formula as sucrose, C12H22O11.");
  addOrganic("chloroform", "CHCl3", ["trichloromethane"], "Chloroform's systematic name is trichloromethane.");
  addOrganic("dichloromethane", "CH2Cl2", ["methylene chloride"], "Dichloromethane is also called methylene chloride.");
  addOrganic("urea", "CH4N2O", [], "Urea is an organic compound found in urine. Its molecular formula is CH4N2O.");
  addOrganic("glycine", "C2H5NO2", [], "Glycine is the smallest amino acid.");
  addOrganic("diethyl ether", "C4H10O", ["ethyl ether", "ethoxyethane"], "Diethyl ether is the ether often just called ether in older labs. The name ether alone also means a whole family of compounds.");

  addCompound({
    name: "vanadium(V) oxide",
    formula: "V2O5",
    type: "ionic",
    aliases: ["vanadium pentoxide"],
    note: "Vanadium has a 5+ charge here, so the name uses (V). Oxide is 2−, and the charges criss-cross to V2O5.",
    preferred: true
  });
  addCompound({
    name: "iron(II,III) oxide",
    formula: "Fe3O4",
    type: "ionic",
    aliases: ["magnetite"],
    note: "Magnetite contains both Fe2+ and Fe3+, so the Roman numeral is written (II,III). The formula is Fe3O4, not a one-charge criss-cross.",
    handbuilt: true
  });
  addCompound({
    name: "iron(II) disulfide",
    formula: "FeS2",
    type: "ionic",
    aliases: ["pyrite", "fool's gold"],
    note: "Pyrite is FeS2. Iron is 2+ and the sulfur is the disulfide ion S2 2−. It is not iron(IV) sulfide.",
    handbuilt: true
  });
  addCompound({
    name: "calcium carbide",
    formula: "CaC2",
    type: "ionic",
    aliases: ["calcium acetylide"],
    note: "Calcium carbide contains the C2 2− ion, so the formula is CaC2. It is not the C4− criss-cross.",
    handbuilt: true
  });
  addCompound({
    name: "silicon carbide",
    formula: "SiC",
    type: "molecular",
    aliases: [],
    note: "Silicon carbide is a covalent network solid. The formula is SiC.",
    handbuilt: true
  });
  addCompound({
    name: "magnesium sulfate heptahydrate",
    formula: "MgSO4·7H2O",
    type: "ionic",
    aliases: ["epsom salt", "epsom salts"],
    note: "Drugstore Epsom salt is the hydrate MgSO4·7H2O. The anhydrous salt, without water, is MgSO4.",
    handbuilt: true
  });
  addCompound({
    name: "calcium sulfate dihydrate",
    formula: "CaSO4·2H2O",
    type: "ionic",
    aliases: ["gypsum"],
    note: "Gypsum is calcium sulfate with two waters of hydration, CaSO4·2H2O.",
    handbuilt: true
  });
  addCompound({
    name: "copper(II) sulfate pentahydrate",
    formula: "CuSO4·5H2O",
    type: "ionic",
    aliases: ["blue vitriol"],
    note: "The blue crystals in many labs are copper(II) sulfate pentahydrate, CuSO4·5H2O. The anhydrous salt is CuSO4.",
    handbuilt: true
  });
  addCompound({
    name: "borax",
    formula: "Na2B4O7·10H2O",
    type: "ionic",
    aliases: ["sodium tetraborate decahydrate"],
    note: "Borax is a hydrate often written Na2B4O7·10H2O. It is not the same thing as baking soda.",
    handbuilt: true
  });

  function applySpelling(s) {
    return s
      .replace(/aluminium/g, "aluminum")
      .replace(/caesium/g, "cesium")
      .replace(/sulph/g, "sulf")
      .replace(/sulfer/g, "sulfur")
      .replace(/flourine/g, "fluorine")
      .replace(/flouride/g, "fluoride")
      .replace(/florine/g, "fluorine")
      .replace(/floride/g, "fluoride")
      .replace(/cloride/g, "chloride")
      .replace(/clorine/g, "chlorine");
  }

  function soften(raw) {
    var s = fromUnicodeSub(String(raw == null ? "" : raw)).trim().toLowerCase();
    s = s.replace(/[‐‑‒–—−]/g, " ");
    s = applySpelling(s);
    s = s.replace(/\s+/g, " ").trim();
    s = s.replace(/\s+\(/g, "(").replace(/\(\s+/g, "(").replace(/\s+\)/g, ")");
    return s;
  }

  var METAL_NAMES = Object.keys(cationsByName).sort(function (a, b) { return b.length - a.length; });
  var METAL_ALT = METAL_NAMES.join("|");
  var ROMAN_ALT = "viii|vii|iii|ii|vi|iv|v|i";

  function repairName(soft) {
    var s = soft;
    s = s.replace(new RegExp("\\b(" + METAL_ALT + ")\\s+([1-8])\\b", "g"), function (_, metal, n) {
      return metal + "(" + ROMAN_BY_NUMBER[Number(n)].toLowerCase() + ")";
    });
    s = s.replace(new RegExp("\\b(" + METAL_ALT + ")([1-8])\\b", "g"), function (_, metal, n) {
      return metal + "(" + ROMAN_BY_NUMBER[Number(n)].toLowerCase() + ")";
    });
    s = s.replace(/\(([1-8])\)/g, function (_, n) {
      return "(" + ROMAN_BY_NUMBER[Number(n)].toLowerCase() + ")";
    });
    var romans = ["viii", "vii", "iii", "ii", "vi", "iv", "v", "i"];
    METAL_NAMES.forEach(function (metal) {
      romans.forEach(function (roman) {
        var re = new RegExp("\\b" + metal + roman + "\\b", "g");
        s = s.replace(re, metal + "(" + roman + ")");
      });
    });
    s = s.replace(new RegExp("\\b(" + METAL_ALT + ")\\s+(" + ROMAN_ALT + ")\\b", "g"), "$1($2)");
    var opens = (s.match(/\(/g) || []).length;
    var closes = (s.match(/\)/g) || []).length;
    if (opens === closes + 1) {
      var fixed = s.replace(/\(([ivx]+)(?=\s)/, "($1)");
      if (fixed === s) fixed = s.replace(/\(([ivx]+)(?=[a-z])/, "($1)");
      if (fixed === s) fixed = s + ")";
      s = fixed;
    } else if (closes === opens + 1) {
      s = s.replace(/\)/, "");
    }
    s = s.replace(/\b([a-z]+)\(([ivx]+)\)/g, function (_, metal, roman) {
      var group = cationsByName[metal];
      if (!group) return metal + "(" + roman + ")";
      var fixedCats = group.filter(function (cat) { return !cat.variable; });
      var value = NUMBER_BY_ROMAN[roman];
      if (fixedCats.length === 1 && fixedCats[0].charge === value) return metal;
      return metal + "(" + roman + ")";
    });
    return s.replace(/\s+/g, " ").trim();
  }

  function formulaClean(raw) {
    var s = fromUnicodeSub(String(raw == null ? "" : raw)).trim();
    s = s.replace(/(\d)\s+(?=\d)/g, "$1|");
    s = s.replace(/\s+/g, "");
    s = s.replace(/[·•*]/g, "·");
    return s;
  }

  function polyWraps(flat) {
    var out = [];
    var lower = flat.toLowerCase();
    var ions = ANIONS.filter(function (an) { return an.complex; }).sort(function (a, b) {
      return b.symbol.length - a.symbol.length;
    });
    ions.forEach(function (an) {
      var sym = an.symbol.toLowerCase();
      var from = 0;
      var idx = lower.indexOf(sym, from);
      while (idx !== -1) {
        var after = idx + sym.length;
        var rest = flat.slice(after);
        var digits = /^\d+/.exec(rest);
        if (digits && parseInt(digits[0], 10) >= 1 && parseInt(digits[0], 10) <= 12) {
          var wrapped = flat.slice(0, idx) + "(" + flat.slice(idx, after) + ")" + rest;
          if (out.indexOf(wrapped) === -1) out.push(wrapped);
        }
        from = idx + 1;
        idx = lower.indexOf(sym, from);
      }
    });
    return out;
  }

  function formulaCandidates(raw) {
    var cleaned = formulaClean(raw);
    var list = [];
    function add(value) {
      if (!value) return;
      var plain = value.replace(/\|/g, "");
      if (plain && list.indexOf(plain) === -1) list.push(plain);
    }
    add(cleaned);
    var opens = (cleaned.match(/\(/g) || []).length;
    var closes = (cleaned.match(/\)/g) || []).length;
    if (opens > closes && /\|\d+$/.test(cleaned)) {
      add(cleaned.replace(/\|(\d+)$/, ")$1"));
    }
    if (opens > closes) {
      var base = cleaned.replace(/\|/g, "");
      var start = base.indexOf("(");
      var need = opens - closes;
      if (need === 1 && start !== -1) {
        for (var i = start + 1; i <= base.length; i++) {
          add(base.slice(0, i) + ")" + base.slice(i));
        }
      }
    }
    if (closes > opens) {
      add(cleaned.replace(/\)/g, function (ch, offset, str) {
        return (str.match(/\)/g) || []).length > (str.match(/\(/g) || []).length ? "" : ch;
      }));
    }
    var flat = cleaned.replace(/[()|]/g, "");
    add(flat);
    polyWraps(flat).forEach(add);
    return list;
  }

  function elementChoices(s, i) {
    var out = [];
    var mixed = /[A-Z]/.test(s) && /[a-z]/.test(s);
    var upper = /[A-Z]/.test(s);
    if (mixed || (upper && !/^[A-Z0-9()|·]+$/.test(s))) {
      if (s.charAt(i) >= "A" && s.charAt(i) <= "Z") {
        var two = s.slice(i, i + 2);
        if (two.length === 2 && two.charAt(1) >= "a" && two.charAt(1) <= "z" && ELEMENTS[two]) {
          out.push({ symbol: two, len: 2 });
        }
        if (ELEMENTS[s.charAt(i)]) out.push({ symbol: s.charAt(i), len: 1 });
      }
      return out;
    }
    var looseTwo = s.slice(i, i + 2).toLowerCase();
    var looseOne = s.slice(i, i + 1).toLowerCase();
    if (BY_LOWER[looseTwo]) out.push({ symbol: BY_LOWER[looseTwo], len: 2 });
    if (BY_LOWER[looseOne]) out.push({ symbol: BY_LOWER[looseOne], len: 1 });
    return out;
  }

  function readCounts(s, j) {
    if (j >= s.length || s.charAt(j) < "0" || s.charAt(j) > "9") return [{ value: 1, next: j }];
    var k = j;
    while (k < s.length && s.charAt(k) >= "0" && s.charAt(k) <= "9") k++;
    var digits = s.slice(j, k);
    var out = [];
    var full = parseInt(digits, 10);
    if (full >= 1 && full <= 30) out.push({ value: full, next: k });
    if (digits.length >= 2) {
      for (var p = 1; p < digits.length; p++) {
        if (digits.charAt(p) === "0") continue;
        var part = parseInt(digits.slice(0, p), 10);
        if (part >= 1 && part <= 30) out.push({ value: part, next: j + p });
      }
    }
    return out;
  }

  function readTerms(s, i) {
    var choices = [];
    if (i >= s.length) return choices;
    if (s.charAt(i) === "(") {
      var inners = collectUntil(s, i + 1, ")");
      inners.forEach(function (inner) {
        var counts = readCounts(s, inner.next);
        counts.forEach(function (count) {
          var nodes = inner.nodes.filter(function (node) { return !node.tail; });
          choices.push({ node: { group: nodes, count: count.value }, next: count.next });
        });
      });
      return choices;
    }
    elementChoices(s, i).forEach(function (sym) {
      readCounts(s, i + sym.len).forEach(function (count) {
        choices.push({ node: { el: sym.symbol, count: count.value }, next: count.next });
      });
    });
    return choices;
  }

  function collectUntil(s, i, stopChar) {
    var parses = [];
    function walk(j, nodes) {
      if (parses.length >= 12) return;
      if (j < s.length && stopChar && s.charAt(j) === stopChar) {
        parses.push({ nodes: nodes.slice(), next: j + 1 });
        return;
      }
      if (j >= s.length) {
        parses.push({ nodes: nodes.slice(), next: j });
        return;
      }
      if (s.charAt(j) === "|") {
        parses.push({ nodes: nodes.slice(), next: j });
        return;
      }
      if (s.charAt(j) >= "0" && s.charAt(j) <= "9") {
        var k = j;
        while (k < s.length && s.charAt(k) >= "0" && s.charAt(k) <= "9") k++;
        if (k === s.length || (stopChar && s.charAt(k) === stopChar)) {
          nodes.push({ tail: parseInt(s.slice(j, k), 10) });
          var next = k;
          if (stopChar && s.charAt(k) === stopChar) next = k + 1;
          parses.push({ nodes: nodes.slice(), next: next });
          nodes.pop();
        }
        return;
      }
      var choices = readTerms(s, j);
      for (var c = 0; c < choices.length; c++) {
        nodes.push(choices[c].node);
        walk(choices[c].next, nodes);
        nodes.pop();
        if (parses.length >= 12) return;
      }
    }
    walk(i, []);
    return parses;
  }

  function collectParses(s) {
    var parses = [];
    function walk(i, nodes) {
      if (parses.length >= 16) return;
      if (i >= s.length) {
        parses.push(nodes.slice());
        return;
      }
      if (s.charAt(i) === "|") {
        var j = i + 1;
        if (j < s.length && s.charAt(j) >= "0" && s.charAt(j) <= "9") {
          var k = j;
          while (k < s.length && s.charAt(k) >= "0" && s.charAt(k) <= "9") k++;
          if (k === s.length) {
            nodes.push({ tail: parseInt(s.slice(j, k), 10) });
            parses.push(nodes.slice());
            nodes.pop();
          }
        }
        return;
      }
      if (s.charAt(i) >= "0" && s.charAt(i) <= "9") {
        var end = i;
        while (end < s.length && s.charAt(end) >= "0" && s.charAt(end) <= "9") end++;
        if (end === s.length && nodes.length) {
          nodes.push({ tail: parseInt(s.slice(i, end), 10) });
          parses.push(nodes.slice());
          nodes.pop();
        }
        return;
      }
      if (s.charAt(i) === ")") return;
      var choices = readTerms(s, i);
      for (var c = 0; c < choices.length; c++) {
        nodes.push(choices[c].node);
        walk(choices[c].next, nodes);
        nodes.pop();
        if (parses.length >= 16) return;
      }
    }
    walk(0, []);
    return parses;
  }

  function absorbTail(nodes) {
    if (!nodes.length || !nodes[nodes.length - 1].tail) return nodes;
    var prev = nodes[nodes.length - 2];
    if (prev && prev.group && prev.count === 1) {
      var copy = nodes.slice(0, -1);
      copy[copy.length - 1] = { group: prev.group, count: nodes[nodes.length - 1].tail };
      return copy;
    }
    return nodes;
  }

  function flatten(nodes) {
    var out = [];
    var tail = null;
    function add(el, n) {
      var last = out[out.length - 1];
      if (last && last.el === el) last.n += n;
      else out.push({ el: el, n: n });
    }
    function rec(list, times) {
      for (var t = 0; t < times; t++) {
        for (var i = 0; i < list.length; i++) {
          var node = list[i];
          if (node.tail) {
            tail = node.tail;
            continue;
          }
          if (node.group) rec(node.group, node.count || 1);
          else add(node.el, node.count || 1);
        }
      }
    }
    rec(nodes, 1);
    return { atoms: out, tail: tail };
  }

  function matchRepeat(seq, pattern) {
    if (!pattern || !pattern.length || !seq.length) return 0;
    if (seq.length % pattern.length === 0) {
      var n = seq.length / pattern.length;
      var ok = true;
      for (var i = 0; i < seq.length; i++) {
        var item = pattern[i % pattern.length];
        if (seq[i].el !== item.el || seq[i].n !== item.n) {
          ok = false;
          break;
        }
      }
      if (ok) return n;
    }
    if (seq.length === pattern.length) {
      var factor = 0;
      for (var j = 0; j < seq.length; j++) {
        if (seq[j].el !== pattern[j].el) return 0;
        if (!pattern[j].n || seq[j].n % pattern[j].n !== 0) return 0;
        var k = seq[j].n / pattern[j].n;
        if (j === 0) factor = k;
        else if (k !== factor) return 0;
      }
      return factor;
    }
    return 0;
  }

  function rankMatches(matches) {
    var oxide = matches.some(function (match) { return match.an.name === "oxide"; });
    var pool = matches.filter(function (match) {
      return !(oxide && match.an.name === "peroxide");
    });
    pool.sort(function (a, b) {
      var aListed = formulaIndex[formulaKey(combine(a.cat, a.an))] ? 1 : 0;
      var bListed = formulaIndex[formulaKey(combine(b.cat, b.an))] ? 1 : 0;
      if (aListed !== bListed) return bListed - aListed;
      return atomCount(b.an.seq) - atomCount(a.an.seq);
    });
    return pool[0] || null;
  }

  function matchIons(atoms, tail) {
    var matches = [];
    if (!atoms || atoms.length < 2) return null;
    for (var split = 1; split < atoms.length; split++) {
      var left = atoms.slice(0, split);
      var right = atoms.slice(split);
      for (var c = 0; c < CATIONS.length; c++) {
        var cat = CATIONS[c];
        var cationCount = matchRepeat(left, cat.seq);
        if (!cationCount) continue;
        for (var a = 0; a < ANIONS.length; a++) {
          var an = ANIONS[a];
          var anionCount = 0;
          if (tail) {
            if (matchRepeat(right, an.seq) === 1) anionCount = tail;
          } else {
            anionCount = matchRepeat(right, an.seq);
          }
          if (!anionCount) continue;
          if (cationCount * cat.charge + anionCount * an.charge !== 0) continue;
          matches.push({ cat: cat, an: an });
        }
      }
    }
    return rankMatches(matches);
  }

  function interpretTree(nodes) {
    nodes = absorbTail(nodes);
    var flat = flatten(nodes);
    if (flat.tail && nodes !== absorbTail(nodes.slice())) {
      /* tail already absorbed when it belonged to a group */
    }
    var matched = matchIons(flat.atoms, nodes[nodes.length - 1] && nodes[nodes.length - 1].tail && !(nodes[nodes.length - 2] && nodes[nodes.length - 2].group) ? flat.tail : flat.tail);
    if (!matched) {
      var absorbed = absorbTail(nodes.slice());
      var again = flatten(absorbed);
      matched = matchIons(again.atoms, again.tail && absorbed[absorbed.length - 1] && absorbed[absorbed.length - 1].tail ? again.tail : null);
      if (!matched && again.tail == null) matched = matchIons(again.atoms, null);
    }
    if (!matched) return null;
    var formula = combine(matched.cat, matched.an);
    return {
      name: stockName(matched.cat) + " " + matched.an.name,
      formula: formula,
      type: "ionic",
      note: ionicNote(matched.cat, matched.an, formula),
      aliases: [],
      score: (formulaIndex[formulaKey(formula)] ? 100 : 40) + atomCount(matched.an.seq)
    };
  }

  function interpretMolecular(nodes) {
    var flat = flatten(absorbTail(nodes));
    if (flat.tail || flat.atoms.length !== 2) return null;
    var a = flat.atoms[0];
    var b = flat.atoms[1];
    if (!NONMETAL[a.el] || !NONMETAL[b.el] || a.el === b.el) return null;
    if (a.n > 10 || b.n > 10) return null;
    var name = molecularName(a.el, a.n, b.el, b.n);
    if (!name) return null;
    var formula = formatPart(a.el, a.n, false) + formatPart(b.el, b.n, false);
    return {
      name: name,
      formula: formula,
      type: "molecular",
      note: molecularNote(a.el, a.n, b.el, b.n),
      aliases: [],
      score: formulaIndex[formulaKey(formula)] ? 90 : 20
    };
  }

  function interpretString(s, allowLooseMolecular) {
    if (!s || s.length > 40) return null;
    var parses = collectParses(s);
    var best = null;
    parses.forEach(function (nodes) {
      var ionic = interpretTree(nodes);
      var molecular = null;
      if (allowLooseMolecular || /\d|[()]/.test(s)) molecular = interpretMolecular(nodes);
      [ionic, molecular].forEach(function (hit) {
        if (hit && (!best || hit.score > best.score)) best = hit;
      });
    });
    return best;
  }

  function cloneCompound(c, prefix) {
    return {
      name: c.name,
      formula: c.formula,
      type: c.type,
      note: prefix ? (prefix + " " + (c.note || "")) : (c.note || ""),
      aliases: (c.aliases || []).slice()
    };
  }

  function formulaCorrection(raw, compound) {
    var typed = fromUnicodeSub(String(raw).trim());
    var accepted = [compound.formula].concat(compound.formulaAliases || []);
    if (accepted.indexOf(typed) !== -1) return null;
    var compact = typed.replace(/\s+/g, "");
    if (accepted.indexOf(compact) !== -1 && !/\s/.test(typed)) return null;
    return compound.formula;
  }

  function nameCorrection(raw, compound) {
    var typed = String(raw).trim();
    if (typed === compound.name) return null;
    return compound.name;
  }

  function isCoQuery(raw) {
    return formulaKey(raw) === "co";
  }

  function packList(compound, raw, queryType, notePrefix) {
    var main = cloneCompound(compound, notePrefix);
    var result = {
      status: "found",
      source: "list",
      queryType: queryType,
      main: main,
      others: [],
      correction: queryType === "formula" ? formulaCorrection(raw, compound) : nameCorrection(raw, compound),
      aside: ""
    };
    if (queryType === "formula") {
      var rawKey = formulaKey(raw);
      var list = formulaIndex[rawKey];
      if (!list || list.indexOf(compound) === -1) list = formulaIndex[formulaKey(compound.formula)] || [];
      result.others = list.filter(function (item) { return item !== compound; }).slice(0, 4).map(function (item) {
        return cloneCompound(item);
      });
      if (isCoQuery(raw)) result.aside = CO_ASIDE;
    }
    return result;
  }

  function packRules(record, raw, queryType) {
    return {
      status: "found",
      source: "rules",
      queryType: queryType,
      main: {
        name: record.name,
        formula: record.formula,
        type: record.type || "ionic",
        note: record.note || "",
        aliases: record.aliases || []
      },
      others: [],
      correction: queryType === "formula" ? formulaCorrection(raw, record) : nameCorrection(raw, record),
      aside: queryType === "formula" && isCoQuery(raw) ? CO_ASIDE : ""
    };
  }

  function tryFormula(raw) {
    var cleaned = formulaClean(raw).replace(/\|/g, "");
    if (cleaned && formulaIndex[formulaKey(cleaned)] && formulaKey(raw) === formulaKey(cleaned)) {
      var directList = formulaIndex[formulaKey(cleaned)];
      if (directList && directList.length && formulaKey(fromUnicodeSub(String(raw).trim()).replace(/\s+/g, "")) === formulaKey(directList[0].formula)) {
        return packList(directList[0], raw, "formula");
      }
    }
    var directKey = formulaKey(fromUnicodeSub(String(raw).trim()));
    if (formulaIndex[directKey]) return packList(formulaIndex[directKey][0], raw, "formula");

    var candidates = formulaCandidates(raw);
    var listed = null;
    for (var i = 0; i < candidates.length; i++) {
      var hit = formulaIndex[formulaKey(candidates[i])];
      if (!hit || !hit.length) continue;
      if (formulaKey(candidates[i]) === formulaKey(hit[0].formula)) {
        listed = hit[0];
        break;
      }
      if (!listed) listed = hit[0];
    }
    if (listed) return packList(listed, raw, "formula");

    var letterOnly = cleaned.replace(/[0-9()|·]/g, "");
    if (!/\d|[()]/.test(cleaned) && cleaned.length > 5) return null;

    var best = null;
    candidates.forEach(function (cand) {
      if (cand.length > 40) return;
      var found = interpretString(cand, /\d|[()]/.test(cand) || letterOnly.length <= 5);
      if (found && (!best || found.score > best.score)) best = found;
    });
    if (!best) return null;
    var known = formulaIndex[formulaKey(best.formula)];
    if (known && known.length) return packList(known[0], raw, "formula");
    // "sc" can be parsed as sulfur monocarbide or as the element scandium.
    // Do not invent a compound when the whole input is an element symbol.
    if (BY_LOWER[formulaKey(cleaned)] && !/\d|[()]/.test(cleaned)) return null;
    return packRules(best, raw, "formula");
  }

  function endsWithWord(text, word) {
    if (!word || text === word) return false;
    return text.length > word.length && text.slice(text.length - word.length - 1) === " " + word;
  }

  function findCation(head) {
    var old = OLD_METAL[head];
    if (old) {
      var oldGroup = cationsByName[old.name] || [];
      for (var o = 0; o < oldGroup.length; o++) {
        if ((oldGroup[o].roman || oldGroup[o].charge) === old.roman) return { cation: oldGroup[o] };
      }
    }
    var roman = head.match(/^([a-z]+)\(([ivx]+)\)$/);
    if (roman) {
      var group = cationsByName[roman[1]] || [];
      var value = NUMBER_BY_ROMAN[roman[2]];
      var matches = group.filter(function (cat) { return (cat.roman || cat.charge) === value; });
      if (matches.length === 1) return { cation: matches[0] };
      if (group.length) {
        var choices = group.map(function (cat) { return stockName(cat); });
        return {
          badCharge: cap(roman[1]) + " is not listed with charge " + value + "+. Try " + choices.join(" or ") + "."
        };
      }
      return null;
    }
    var plain = cationsByName[head];
    if (!plain) return null;
    if (plain.length === 1) return { cation: plain[0] };
    var usual = plain.filter(function (cat) { return cat.usual; });
    if (usual.length === 1) return { cation: usual[0], assumed: true };
    return { ambiguous: plain };
  }

  function buildFromName(repaired) {
    var anionChoices = [];
    ANIONS.forEach(function (an) {
      anionChoices.push({ an: an, name: an.name });
      (an.aliases || []).forEach(function (alias) {
        anionChoices.push({ an: an, name: alias });
      });
    });
    anionChoices.sort(function (a, b) { return b.name.length - a.name.length; });
    for (var i = 0; i < anionChoices.length; i++) {
      if (!endsWithWord(repaired, anionChoices[i].name)) continue;
      var head = repaired.slice(0, repaired.length - anionChoices[i].name.length).trim();
      if (!head) continue;
      var found = findCation(head);
      if (!found) continue;
      if (found.badCharge) return { badCharge: found.badCharge };
      if (found.ambiguous) {
        return {
          ambiguous: found.ambiguous.map(function (cat) {
            return stockName(cat) + " " + anionChoices[i].an.name;
          })
        };
      }
      var formula = combine(found.cation, anionChoices[i].an);
      var name = stockName(found.cation) + " " + anionChoices[i].an.name;
      var note = ionicNote(found.cation, anionChoices[i].an, formula);
      if (found.assumed) {
        note = cap(found.cation.name) + " was written without a Roman numeral. The usual charge is " +
          (found.cation.roman || found.cation.charge) + "+, so this is " + name + ". " + note;
      }
      return {
        name: name,
        formula: formula,
        type: "ionic",
        note: note,
        aliases: [],
        assumed: !!found.assumed
      };
    }
    return null;
  }

  function tryName(raw) {
    var repaired = repairName(soften(raw));
    if (!repaired) return null;
    if (nameIndex[nameKey(repaired)]) return packList(nameIndex[nameKey(repaired)], raw, "name");
    var squeezed = nameKey(repaired).replace(/[\s()]/g, "");
    if (spacelessIndex[squeezed]) return packList(spacelessIndex[squeezed], raw, "name");
    var built = buildFromName(repaired);
    if (!built) return { repaired: repaired };
    if (built.badCharge) {
      return { status: "notfound", skipRemote: true, message: built.badCharge + " Check the spelling and try again.", repaired: repaired };
    }
    if (built.ambiguous) {
      return {
        status: "ambiguous",
        alternatives: built.ambiguous.slice(0, 3),
        message: "That metal has more than one charge. Check the spelling, or pick the charge you mean.",
        skipRemote: true,
        repaired: repaired
      };
    }
    var known = formulaIndex[formulaKey(built.formula)];
    if (known && known.length) {
      var prefix = built.assumed ? built.note.split(". ").slice(0, 2).join(". ") + "." : "";
      var packed = packList(known[0], raw, "name", prefix);
      if (built.assumed) packed.correction = built.name;
      return packed;
    }
    var rules = packRules(built, raw, "name");
    if (nameCorrection(raw, built)) rules.correction = built.name;
    return rules;
  }

  function letterRuns(s) {
    return (String(s).toLowerCase().match(/[a-z]+/g) || []);
  }

  function looksLikeName(s) {
    return letterRuns(s).some(function (run) { return run.length >= 4 && !BY_LOWER[run]; });
  }

  function fuzzyVocab(word) {
    if (vocab[word]) return [{ word: word, dist: 0 }];
    var limit = maxDist(word.length);
    if (!limit) return [];
    var hits = [];
    Object.keys(vocab).forEach(function (cand) {
      if (Math.abs(cand.length - word.length) > limit) return;
      var dist = damerau(word, cand);
      if (dist <= limit && dist / Math.max(word.length, cand.length) <= 0.34) hits.push({ word: cand, dist: dist });
    });
    hits.sort(function (a, b) { return a.dist - b.dist || a.word.localeCompare(b.word); });
    var best = hits.length ? hits[0].dist : 99;
    return hits.filter(function (hit) { return hit.dist <= best + 1; }).slice(0, 3);
  }

  function decideFuzzy(hits, queryLen) {
    hits = hits.filter(function (hit) {
      return hit.dist <= maxDist(queryLen) && hit.dist / Math.max(queryLen, 1) <= 0.34;
    });
    hits.sort(function (a, b) { return a.dist - b.dist; });
    var unique = [];
    var seen = {};
    hits.forEach(function (hit) {
      if (seen[hit.compound.name]) return;
      seen[hit.compound.name] = true;
      unique.push(hit);
    });
    if (!unique.length) return null;
    var best = unique[0].dist;
    var atBest = unique.filter(function (hit) { return hit.dist === best; });
    if (atBest.length === 1 && best <= 2 && (best <= 1 || queryLen >= 8)) {
      var packed = packList(atBest[0].compound, atBest[0].label || atBest[0].compound.name, "name");
      packed.correction = atBest[0].compound.name;
      packed.guessed = true;
      return packed;
    }
    return {
      status: "ambiguous",
      alternatives: atBest.slice(0, 3).map(function (hit) { return hit.compound.name; }),
      message: "Not sure which one you mean. Check the spelling, or pick a close match.",
      skipRemote: true
    };
  }

  function fuzzyName(repaired) {
    if (!repaired || /\d/.test(repaired)) return null;
    var words = repaired.split(" ").filter(Boolean);
    if (words.length >= 2) {
      var options = words.map(fuzzyVocab);
      if (options.some(function (list) { return !list.length; })) return null;
      if (options.every(function (list) { return list.length === 1 && list[0].dist === 0; })) return null;
      var combos = [{ words: [], dist: 0 }];
      options.forEach(function (list) {
        var next = [];
        combos.forEach(function (combo) {
          list.forEach(function (choice) {
            if (next.length < 12) next.push({ words: combo.words.concat(choice.word), dist: combo.dist + choice.dist });
          });
        });
        combos = next;
      });
      var hits = [];
      combos.forEach(function (combo) {
        var phrase = combo.words.join(" ");
        var compound = nameIndex[nameKey(phrase)];
        if (compound) hits.push({ compound: compound, dist: combo.dist, label: phrase });
      });
      return decideFuzzy(hits, repaired.replace(/\s+/g, "").length);
    }
    var token = words[0].replace(/[()]/g, "");
    if (token.length < 4) return null;
    var hits2 = [];
    Object.keys(spacelessIndex).forEach(function (key) {
      if (Math.abs(key.length - token.length) > maxDist(token.length)) return;
      var dist = damerau(token, key);
      if (dist === 0) return;
      if (dist <= maxDist(token.length) && dist / Math.max(token.length, key.length) <= 0.3) {
        hits2.push({ compound: spacelessIndex[key], dist: dist, label: spacelessIndex[key].name });
      }
    });
    return decideFuzzy(hits2, token.length);
  }

  function elementHint(soft) {
    var compact = soft.replace(/\s+/g, "");
    if (BY_LOWER[compact] && compact.length <= 2) {
      var sym = BY_LOWER[compact];
      var name = ELEMENT_NAMES[sym];
      if (!name) return null;
      return {
        status: "notfound",
        skipRemote: true,
        message: sym + " is the element " + name + ", not a compound. Try a compound that contains it, or check the spelling."
      };
    }
    if (ELEMENT_BY_NAME[soft] && !nameIndex[nameKey(soft)]) {
      return {
        status: "notfound",
        skipRemote: true,
        message: cap(soft) + " is the element " + ELEMENT_BY_NAME[soft] + ", not a compound. Try a chloride, oxide, or other compound of it, or check the spelling."
      };
    }
    return null;
  }

  function remotePlan(raw) {
    var soft = soften(raw);
    var repaired = repairName(soft);
    var cleaned = formulaClean(raw).replace(/[()|]/g, "");
    var runs = letterRuns(cleaned);
    var formulaish = /\d/.test(cleaned) && runs.length > 0 && runs.every(function (run) {
      return run.length <= 2 || !!BY_LOWER[run];
    });
    if (formulaish && !looksLikeName(soft)) {
      return { mode: "formula", query: formulaClean(raw).replace(/\|/g, "") };
    }
    var letters = repaired.replace(/[^a-z]/g, "");
    if (/[aeiou]/.test(letters) && letters.length >= 4) return { mode: "name", query: repaired };
    return null;
  }

  function lookupOffline(raw) {
    var text = String(raw == null ? "" : raw);
    if (!text.trim()) return { status: "empty" };
    var soft = soften(text);
    var nameResult = null;
    var formulaResult = null;
    if (!(isCoQuery(text) && soft.indexOf(" ") === -1)) {
      formulaResult = tryFormula(text);
      if (formulaResult && formulaResult.status === "notfound") formulaResult = null;
    } else {
      formulaResult = tryFormula(text);
    }
    if (looksLikeName(soft) || !formulaResult) nameResult = tryName(text);
    if (nameResult && nameResult.status === "ambiguous") return nameResult;
    if (nameResult && nameResult.status === "notfound" && nameResult.skipRemote) return nameResult;

    var nameFound = nameResult && nameResult.status === "found";
    var formulaFound = formulaResult && formulaResult.status === "found";
    if (nameFound && formulaFound) {
      if (/\s/.test(soft) && looksLikeName(soft)) return nameResult;
      return formulaResult;
    }
    if (formulaFound && (!nameFound || !looksLikeName(soft))) return formulaResult;
    if (nameFound) return nameResult;

    var fuzzy = fuzzyName(repairName(soft));
    if (fuzzy && (fuzzy.status === "found" || fuzzy.status === "ambiguous")) {
      if (fuzzy.status === "found") fuzzy.correction = fuzzy.main.name;
      return fuzzy;
    }

    var hint = elementHint(repairName(soft));
    if (hint) return hint;
    var plan = remotePlan(text);
    return {
      status: "notfound",
      message: "Not found. Check the spelling and try again.",
      remote: plan
    };
  }

  function fetchWithTimeout(url, ms) {
    var controller = typeof AbortController !== "undefined" ? new AbortController() : null;
    var timer = setTimeout(function () {
      if (controller) controller.abort();
    }, ms);
    return fetch(url, controller ? { signal: controller.signal } : {}).then(function (res) {
      clearTimeout(timer);
      return res;
    }, function (err) {
      clearTimeout(timer);
      throw err;
    });
  }

  function nameClose(query, title) {
    var a = soften(query).replace(/[^a-z0-9]/g, "");
    var b = soften(title).replace(/[^a-z0-9]/g, "");
    if (!a || !b) return false;
    if (a === b) return true;
    if (a.length >= 5 && (b.indexOf(a) !== -1 || a.indexOf(b) !== -1)) return true;
    var dist = damerau(a, b);
    return dist <= maxDist(a.length) && dist / Math.max(a.length, b.length) <= 0.34;
  }

  function pubchemCompound(row) {
    var title = row.Title || "Unnamed compound";
    var iupac = row.IUPACName || "";
    var note = "This match came from PubChem, a free chemistry database.";
    if (iupac && soften(iupac) !== soften(title)) note += " IUPAC name: " + iupac + ".";
    return {
      name: title,
      formula: row.MolecularFormula || "",
      type: "",
      note: note,
      aliases: []
    };
  }

  function notFound(offline) {
    return {
      status: "notfound",
      offline: !!offline,
      message: offline
        ? "Not found. Check the spelling and try again. The PubChem backup could not be reached, so only the classroom list was searched."
        : "Not found. Check the spelling and try again."
    };
  }

  function searchPubChem(raw, plan) {
    plan = plan || remotePlan(raw) || { mode: "name", query: soften(raw) };
    var query = plan.query || soften(raw);
    var url;
    if (plan.mode === "formula") {
      url = "https://pubchem.ncbi.nlm.nih.gov/rest/pug/compound/fastformula/" +
        encodeURIComponent(query) + "/property/Title,IUPACName,MolecularFormula/JSON?MaxRecords=5";
    } else {
      url = "https://pubchem.ncbi.nlm.nih.gov/rest/pug/compound/name/" +
        encodeURIComponent(query) + "/property/MolecularFormula,Title,IUPACName/JSON";
    }
    return fetchWithTimeout(url, 8000).then(function (res) {
      if (!res.ok) return notFound(false);
      return res.json().then(function (data) {
        var rows = data && data.PropertyTable && data.PropertyTable.Properties;
        if (!rows || !rows.length) return notFound(false);
        if (plan.mode !== "formula") {
          var title = rows[0].Title || "";
          var iupac = rows[0].IUPACName || "";
          if (!nameClose(query, title) && !nameClose(query, iupac)) return notFound(false);
        }
        var main = pubchemCompound(rows[0]);
        var others = plan.mode === "formula" ? rows.slice(1, 5).map(pubchemCompound) : [];
        var correction = null;
        if (plan.mode === "formula") {
          if (fromUnicodeSub(String(raw).trim()).replace(/\s+/g, "") !== main.formula) correction = main.formula;
        } else if (String(raw).trim() !== main.name) {
          correction = main.name;
        }
        return {
          status: "found",
          source: "pubchem",
          queryType: plan.mode,
          main: main,
          others: others,
          correction: correction,
          aside: plan.mode === "formula" && others.length
            ? "The same formula can match different compounds."
            : ""
        };
      });
    }).catch(function () {
      return notFound(true);
    });
  }

  function appendFormula(node, formula) {
    var text = String(formula || "");
    var i = 0;
    while (i < text.length) {
      var ch = text.charAt(i);
      if (ch >= "0" && ch <= "9") {
        var j = i;
        while (j < text.length && text.charAt(j) >= "0" && text.charAt(j) <= "9") j++;
        var prev = i > 0 ? text.charAt(i - 1) : "";
        var num = text.slice(i, j);
        if (/[A-Za-z\)]/.test(prev)) {
          var sub = document.createElement("sub");
          sub.textContent = num;
          node.appendChild(sub);
        } else node.appendChild(document.createTextNode(num));
        i = j;
      } else {
        node.appendChild(document.createTextNode(ch));
        i++;
      }
    }
  }

  function fillFormula(node, formula) {
    while (node.firstChild) node.removeChild(node.firstChild);
    appendFormula(node, formula);
    node.setAttribute("data-formula", formula || "");
  }

  function sourceLabel(source) {
    if (source === "rules") return "built from naming rules";
    if (source === "pubchem") return "from PubChem";
    return "from the classroom list";
  }

  function typeLabel(type) {
    if (type === "ionic") return "Ionic";
    if (type === "molecular") return "Molecular";
    if (type === "acid") return "Acid";
    if (type === "organic") return "Organic";
    return "";
  }

  function mount() {
    var form = document.getElementById("lookup-form");
    var input = document.getElementById("lookup-query");
    var box = document.getElementById("lookup-results");
    if (!form || !input || !box) return;
    var token = 0;

    function showMessage(text, kind) {
      box.textContent = "";
      var p = document.createElement("p");
      p.id = "lookup-message";
      p.className = "lookup-message" + (kind ? " is-" + kind : "");
      p.textContent = text;
      box.appendChild(p);
    }

    function render(result) {
      box.textContent = "";
      if (!result || result.status === "empty") {
        showMessage("Type a name or a formula, then press Look up.");
        return;
      }
      if (result.status === "ambiguous") {
        var ask = document.createElement("p");
        ask.id = "lookup-message";
        ask.className = "lookup-message";
        ask.textContent = result.message || "Not sure which one you mean. Check the spelling, or pick a close match.";
        box.appendChild(ask);
        var heading = document.createElement("h2");
        heading.className = "did-you-mean";
        heading.textContent = "Did you mean";
        box.appendChild(heading);
        var row = document.createElement("div");
        row.id = "alternatives";
        row.className = "chips";
        (result.alternatives || []).slice(0, 3).forEach(function (name) {
          var button = document.createElement("button");
          button.type = "button";
          button.className = "chip";
          button.textContent = name;
          button.addEventListener("click", function () {
            input.value = name;
            run(name);
          });
          row.appendChild(button);
        });
        box.appendChild(row);
        return;
      }
      if (result.status !== "found" || !result.main) {
        showMessage(result.message || "Not found. Check the spelling and try again.", "bad");
        return;
      }
      if (result.correction) {
        var line = document.createElement("p");
        line.id = "correction";
        line.className = "correction";
        line.appendChild(document.createTextNode("Showing results for: "));
        var strong = document.createElement("strong");
        if (/\d/.test(result.correction) || /^[A-Z][A-Za-z0-9()·]+$/.test(result.correction)) fillFormula(strong, result.correction);
        else strong.textContent = result.correction;
        line.appendChild(strong);
        box.appendChild(line);
      }
      var card = document.createElement("article");
      card.className = "lookup-card";
      var kicker = document.createElement("p");
      kicker.id = "result-source";
      kicker.className = "result-source";
      kicker.textContent = sourceLabel(result.source);
      card.appendChild(kicker);
      var name = document.createElement("h2");
      name.id = "result-name";
      name.textContent = result.main.name;
      card.appendChild(name);
      var formula = document.createElement("p");
      formula.id = "result-formula";
      formula.className = "result-formula";
      fillFormula(formula, result.main.formula);
      card.appendChild(formula);
      var type = typeLabel(result.main.type);
      if (type) {
        var typeNode = document.createElement("p");
        typeNode.id = "result-type";
        typeNode.className = "result-type";
        typeNode.textContent = type;
        card.appendChild(typeNode);
      }
      if (result.main.note) {
        var note = document.createElement("p");
        note.id = "result-note";
        note.className = "result-note";
        note.textContent = result.main.note;
        card.appendChild(note);
      }
      if (result.aside) {
        var aside = document.createElement("p");
        aside.id = "result-aside";
        aside.className = "result-aside";
        aside.textContent = result.aside;
        card.appendChild(aside);
      }
      var aliases = (result.main.aliases || []).filter(function (alias) {
        return nameKey(alias) !== nameKey(result.main.name);
      }).slice(0, 4);
      if (aliases.length) {
        var also = document.createElement("p");
        also.id = "result-also";
        also.className = "result-also";
        also.textContent = "Also called: " + aliases.join(", ");
        card.appendChild(also);
      }
      box.appendChild(card);
      if (result.others && result.others.length) {
        var others = document.createElement("section");
        others.id = "result-others";
        others.className = "others";
        var h = document.createElement("h3");
        h.textContent = "Other compounds with this formula";
        others.appendChild(h);
        var same = document.createElement("p");
        same.className = "others-note";
        same.textContent = "The same formula can match different compounds.";
        others.appendChild(same);
        var ul = document.createElement("ul");
        result.others.forEach(function (other) {
          var li = document.createElement("li");
          var button = document.createElement("button");
          button.type = "button";
          button.className = "text-button";
          button.textContent = other.name + " ";
          var formulaBit = document.createElement("span");
          appendFormula(formulaBit, other.formula);
          button.appendChild(formulaBit);
          button.addEventListener("click", function () {
            input.value = other.name;
            run(other.name);
          });
          li.appendChild(button);
          ul.appendChild(li);
        });
        others.appendChild(ul);
        box.appendChild(others);
      }
    }

    function run(query) {
      var current = ++token;
      var offline = lookupOffline(query);
      if (offline.status !== "notfound" || offline.skipRemote || !offline.remote) {
        render(offline);
        return;
      }
      showMessage("Checking PubChem…");
      searchPubChem(query, offline.remote).then(function (remote) {
        if (current !== token) return;
        if (remote.status === "found" && remote.correction == null && String(query).trim() !== remote.main.name) {
          var cleaned = offline.remote && offline.remote.query;
          if (cleaned && nameKey(cleaned) !== nameKey(query) && nameKey(cleaned) !== nameKey(remote.main.name)) {
            remote.correction = remote.main.name;
          }
        }
        render(remote);
      });
    }

    form.addEventListener("submit", function (event) {
      event.preventDefault();
      run(input.value);
    });
    var chips = document.querySelectorAll("[data-example]");
    for (var i = 0; i < chips.length; i++) {
      chips[i].addEventListener("click", function () {
        var example = this.getAttribute("data-example");
        input.value = example;
        run(example);
      });
    }
  }

  return {
    lookupOffline: lookupOffline,
    searchPubChem: searchPubChem,
    mount: mount,
    count: compounds.length,
    compounds: compounds,
    molecularName: molecularName
  };
});
