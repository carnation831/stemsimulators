/* Lewis structure generator for middle and high school.
   Built-in drawings cover classroom elements, molecules, ions, and ionic
   compounds. A one-center generator fills in many other small formulas.
   Larger names fall back to PubChem. A 3D model can be rotated beside the Lewis drawing. */
(function (root, factory) {
  var api = factory();
  if (typeof module === "object" && module.exports) module.exports = api;
  if (root) root.LewisGenerator = api;
  if (typeof document !== "undefined") {
    if (document.readyState === "loading") {
      document.addEventListener("DOMContentLoaded", function () { api.mount(); });
    } else api.mount();
  }
})(typeof globalThis !== "undefined" ? globalThis : this, function () {
  "use strict";

  var SUB = { "₀": "0", "₁": "1", "₂": "2", "₃": "3", "₄": "4", "₅": "5", "₆": "6", "₇": "7", "₈": "8", "₉": "9" };
  var SUPER = { "⁺": "+", "⁻": "-", "⁰": "0", "¹": "1", "²": "2", "³": "3", "⁴": "4", "⁵": "5", "⁶": "6", "⁷": "7", "⁸": "8", "⁹": "9" };

  var ELEMENT_ROWS = [
    [1, "H", "hydrogen", 1, 1, 1], [2, "He", "helium", 18, 1, 2],
    [3, "Li", "lithium", 1, 2, 1], [4, "Be", "beryllium", 2, 2, 2], [5, "B", "boron", 13, 2, 3],
    [6, "C", "carbon", 14, 2, 4], [7, "N", "nitrogen", 15, 2, 5], [8, "O", "oxygen", 16, 2, 6],
    [9, "F", "fluorine", 17, 2, 7], [10, "Ne", "neon", 18, 2, 8],
    [11, "Na", "sodium", 1, 3, 1], [12, "Mg", "magnesium", 2, 3, 2], [13, "Al", "aluminum", 13, 3, 3],
    [14, "Si", "silicon", 14, 3, 4], [15, "P", "phosphorus", 15, 3, 5], [16, "S", "sulfur", 16, 3, 6],
    [17, "Cl", "chlorine", 17, 3, 7], [18, "Ar", "argon", 18, 3, 8],
    [19, "K", "potassium", 1, 4, 1], [20, "Ca", "calcium", 2, 4, 2], [21, "Sc", "scandium", 3, 4, 3],
    [22, "Ti", "titanium", 4, 4, 4], [23, "V", "vanadium", 5, 4, 5], [24, "Cr", "chromium", 6, 4, 6],
    [25, "Mn", "manganese", 7, 4, 7], [26, "Fe", "iron", 8, 4, 8], [27, "Co", "cobalt", 9, 4, 9],
    [28, "Ni", "nickel", 10, 4, 10], [29, "Cu", "copper", 11, 4, 11], [30, "Zn", "zinc", 12, 4, 12],
    [31, "Ga", "gallium", 13, 4, 3], [32, "Ge", "germanium", 14, 4, 4], [33, "As", "arsenic", 15, 4, 5],
    [34, "Se", "selenium", 16, 4, 6], [35, "Br", "bromine", 17, 4, 7], [36, "Kr", "krypton", 18, 4, 8],
    [37, "Rb", "rubidium", 1, 5, 1], [38, "Sr", "strontium", 2, 5, 2], [39, "Y", "yttrium", 3, 5, 3],
    [40, "Zr", "zirconium", 4, 5, 4], [41, "Nb", "niobium", 5, 5, 5], [42, "Mo", "molybdenum", 6, 5, 6],
    [43, "Tc", "technetium", 7, 5, 7], [44, "Ru", "ruthenium", 8, 5, 8], [45, "Rh", "rhodium", 9, 5, 9],
    [46, "Pd", "palladium", 10, 5, 10], [47, "Ag", "silver", 11, 5, 11], [48, "Cd", "cadmium", 12, 5, 12],
    [49, "In", "indium", 13, 5, 3], [50, "Sn", "tin", 14, 5, 4], [51, "Sb", "antimony", 15, 5, 5],
    [52, "Te", "tellurium", 16, 5, 6], [53, "I", "iodine", 17, 5, 7], [54, "Xe", "xenon", 18, 5, 8],
    [55, "Cs", "cesium", 1, 6, 1], [56, "Ba", "barium", 2, 6, 2], [57, "La", "lanthanum", 3, 6, 3],
    [58, "Ce", "cerium", 0, 6, 4], [59, "Pr", "praseodymium", 0, 6, 5], [60, "Nd", "neodymium", 0, 6, 6],
    [61, "Pm", "promethium", 0, 6, 7], [62, "Sm", "samarium", 0, 6, 8], [63, "Eu", "europium", 0, 6, 9],
    [64, "Gd", "gadolinium", 0, 6, 10], [65, "Tb", "terbium", 0, 6, 11], [66, "Dy", "dysprosium", 0, 6, 12],
    [67, "Ho", "holmium", 0, 6, 13], [68, "Er", "erbium", 0, 6, 14], [69, "Tm", "thulium", 0, 6, 15],
    [70, "Yb", "ytterbium", 0, 6, 16], [71, "Lu", "lutetium", 3, 6, 3],
    [72, "Hf", "hafnium", 4, 6, 4], [73, "Ta", "tantalum", 5, 6, 5], [74, "W", "tungsten", 6, 6, 6],
    [75, "Re", "rhenium", 7, 6, 7], [76, "Os", "osmium", 8, 6, 8], [77, "Ir", "iridium", 9, 6, 9],
    [78, "Pt", "platinum", 10, 6, 10], [79, "Au", "gold", 11, 6, 11], [80, "Hg", "mercury", 12, 6, 12],
    [81, "Tl", "thallium", 13, 6, 3], [82, "Pb", "lead", 14, 6, 4], [83, "Bi", "bismuth", 15, 6, 5],
    [84, "Po", "polonium", 16, 6, 6], [85, "At", "astatine", 17, 6, 7], [86, "Rn", "radon", 18, 6, 8],
    [87, "Fr", "francium", 1, 7, 1], [88, "Ra", "radium", 2, 7, 2], [89, "Ac", "actinium", 3, 7, 3],
    [90, "Th", "thorium", 0, 7, 4], [91, "Pa", "protactinium", 0, 7, 5], [92, "U", "uranium", 0, 7, 6],
    [93, "Np", "neptunium", 0, 7, 7], [94, "Pu", "plutonium", 0, 7, 8], [95, "Am", "americium", 0, 7, 9],
    [96, "Cm", "curium", 0, 7, 10], [97, "Bk", "berkelium", 0, 7, 11], [98, "Cf", "californium", 0, 7, 12],
    [99, "Es", "einsteinium", 0, 7, 13], [100, "Fm", "fermium", 0, 7, 14], [101, "Md", "mendelevium", 0, 7, 15],
    [102, "No", "nobelium", 0, 7, 16], [103, "Lr", "lawrencium", 3, 7, 3],
    [104, "Rf", "rutherfordium", 4, 7, 4], [105, "Db", "dubnium", 5, 7, 5], [106, "Sg", "seaborgium", 6, 7, 6],
    [107, "Bh", "bohrium", 7, 7, 7], [108, "Hs", "hassium", 8, 7, 8], [109, "Mt", "meitnerium", 9, 7, 9],
    [110, "Ds", "darmstadtium", 10, 7, 10], [111, "Rg", "roentgenium", 11, 7, 11], [112, "Cn", "copernicium", 12, 7, 12],
    [113, "Nh", "nihonium", 13, 7, 3], [114, "Fl", "flerovium", 14, 7, 4], [115, "Mc", "moscovium", 15, 7, 5],
    [116, "Lv", "livermorium", 16, 7, 6], [117, "Ts", "tennessine", 17, 7, 7], [118, "Og", "oganesson", 18, 7, 8]
  ];

  var ELEMENTS = {};
  var ELEMENT_BY_NAME = {};
  var Z_TO_SYMBOL = {};
  var BY_LOWER = {};
  ELEMENT_ROWS.forEach(function (row) {
    var rec = { z: row[0], symbol: row[1], name: row[2], group: row[3], period: row[4], valence: row[5] };
    ELEMENTS[rec.symbol] = rec;
    ELEMENT_BY_NAME[rec.name] = rec;
    Z_TO_SYMBOL[rec.z] = rec.symbol;
    BY_LOWER[rec.symbol.toLowerCase()] = rec.symbol;
  });
  ELEMENT_BY_NAME.aluminium = ELEMENTS.Al;
  ELEMENT_BY_NAME.caesium = ELEMENTS.Cs;
  ELEMENT_BY_NAME.sulfur = ELEMENTS.S;
  ELEMENT_BY_NAME.sulphur = ELEMENTS.S;

  var METAL = {
    Li: 1, Na: 1, K: 1, Rb: 1, Cs: 1, Fr: 1, Be: 1, Mg: 1, Ca: 1, Sr: 1, Ba: 1, Ra: 1,
    Al: 1, Ga: 1, In: 1, Sn: 1, Tl: 1, Pb: 1, Bi: 1, Zn: 1, Cd: 1, Ag: 1, Sc: 1, Ti: 1,
    V: 1, Cr: 1, Mn: 1, Fe: 1, Co: 1, Ni: 1, Cu: 1, Y: 1, Zr: 1, Au: 1, Hg: 1, Pt: 1
  };

  var EN = {
    H: 2.2, He: 0, Li: 1.0, Be: 1.6, B: 2.0, C: 2.6, N: 3.0, O: 3.4, F: 4.0, Ne: 0,
    Na: 0.9, Mg: 1.3, Al: 1.6, Si: 1.9, P: 2.2, S: 2.6, Cl: 3.2, Ar: 0,
    K: 0.8, Ca: 1.0, Fe: 1.8, Cu: 1.9, Zn: 1.7, Br: 3.0, I: 2.7, Xe: 2.6
  };

  function cap(s) {
    s = String(s || "");
    return s ? s.charAt(0).toUpperCase() + s.slice(1) : s;
  }

  function fromUnicode(s) {
    return String(s == null ? "" : s)
      .replace(/[₀-₉]/g, function (ch) { return SUB[ch]; })
      .replace(/[⁺⁻⁰¹²³⁴⁵⁶⁷⁸⁹]/g, function (ch) { return SUPER[ch]; });
  }

  function subDigits(text) {
    return String(text).replace(/\d/g, function (digit) {
      return "₀₁₂₃₄₅₆₇₈₉".charAt(Number(digit));
    });
  }

  function chargeMark(charge) {
    if (!charge) return "";
    var n = Math.abs(charge);
    return (n === 1 ? "" : String(n)) + (charge < 0 ? "−" : "+");
  }

  function chargeText(charge) {
    if (!charge) return "";
    var n = Math.abs(charge);
    var sign = charge < 0 ? "⁻" : "⁺";
    var digits = n === 1 ? "" : String(n).replace(/\d/g, function (digit) {
      return "⁰¹²³⁴⁵⁶⁷⁸⁹".charAt(Number(digit));
    });
    return digits + sign;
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

  function soften(raw) {
    var s = fromUnicode(raw).trim().toLowerCase();
    s = s.replace(/[‐‑‒–—−]/g, "-");
    s = s.replace(/aluminium/g, "aluminum").replace(/caesium/g, "cesium").replace(/sulph/g, "sulf");
    s = s.replace(/\s+/g, " ").trim();
    return s;
  }

  function parseChargeToken(text) {
    var raw = fromUnicode(text).trim().replace(/\[|\]/g, "");
    var spaced = raw.replace(/\s+/g, " ");
    var m = spaced.match(/^(.*?)\s+(\d+)\s*([+-])$/);
    if (m) return { body: m[1].replace(/\s+/g, ""), charge: (m[3] === "-" ? -1 : 1) * parseInt(m[2], 10) };
    var s = spaced.replace(/\s+/g, "");
    m = s.match(/^(.*?)\^(\d+)?([+-])$/);
    if (m) return { body: m[1], charge: (m[3] === "-" ? -1 : 1) * (m[2] ? parseInt(m[2], 10) : 1) };
    m = s.match(/^(.*?)([+-])(\d+)$/);
    if (m) return { body: m[1], charge: (m[2] === "-" ? -1 : 1) * parseInt(m[3], 10) };
    m = s.match(/^(.*\d)([+-])$/);
    if (m) return { body: m[1], charge: m[2] === "-" ? -1 : 1 };
    m = s.match(/^(.*?[A-Za-z\)])([+-])$/);
    if (m) return { body: m[1], charge: m[2] === "-" ? -1 : 1 };
    return { body: s, charge: 0 };
  }

  function parseFormula(formula) {
    var s = fromUnicode(formula).replace(/\s+/g, "").replace(/[·•].*$/, "");
    var i = 0;
    function readNum() {
      var n = "";
      while (i < s.length && s.charAt(i) >= "0" && s.charAt(i) <= "9") n += s.charAt(i++);
      return n ? parseInt(n, 10) : 1;
    }
    function readGroup(stop) {
      var counts = {};
      while (i < s.length && s.charAt(i) !== stop) {
        if (s.charAt(i) === "(") {
          i++;
          var inner = readGroup(")");
          var mul = readNum();
          Object.keys(inner).forEach(function (el) {
            counts[el] = (counts[el] || 0) + inner[el] * mul;
          });
          continue;
        }
        var two = s.slice(i, i + 2);
        var el = null;
        if (two.length === 2 && ELEMENTS[two]) {
          el = two;
          i += 2;
        } else if (ELEMENTS[s.charAt(i)]) {
          el = s.charAt(i);
          i += 1;
        } else return null;
        counts[el] = (counts[el] || 0) + readNum();
      }
      if (stop && s.charAt(i) === stop) i++;
      return counts;
    }
    var counts = readGroup("");
    if (!counts || i < s.length) return null;
    return counts;
  }

  function countsTotal(counts) {
    var n = 0;
    Object.keys(counts || {}).forEach(function (el) { n += counts[el]; });
    return n;
  }

  function valenceOf(sym) {
    return ELEMENTS[sym] ? ELEMENTS[sym].valence : 4;
  }

  function valenceSum(counts, charge) {
    var n = 0;
    Object.keys(counts).forEach(function (el) { n += valenceOf(el) * counts[el]; });
    return n - (charge || 0);
  }

  function canExpand(sym) {
    return ELEMENTS[sym] && ELEMENTS[sym].period >= 3 && !METAL[sym];
  }

  function electronegativity(sym) {
    if (EN[sym] != null) return EN[sym];
    if (METAL[sym]) return 1.4;
    return 2.2;
  }

  function cloneMol(mol) {
    return JSON.parse(JSON.stringify(mol));
  }

  function addAtom(mol, el, x, y, extra) {
    extra = extra || {};
    mol.atoms.push({
      el: el,
      x: x,
      y: y,
      lone: extra.lone || 0,
      charge: extra.charge || 0,
      hide: !!extra.hide
    });
    return mol.atoms.length - 1;
  }

  function addBond(mol, a, b, order) {
    mol.bonds.push({ a: a, b: b, order: order || 1 });
  }

  function emptyMol() {
    return { atoms: [], bonds: [], brackets: false, charge: 0, ionic: false, pieces: null };
  }

  function neighbors(mol, i) {
    var out = [];
    mol.bonds.forEach(function (bond) {
      if (bond.a === i) out.push({ j: bond.b, order: bond.order });
      if (bond.b === i) out.push({ j: bond.a, order: bond.order });
    });
    return out;
  }

  function bondOrderSum(mol, i) {
    var n = 0;
    neighbors(mol, i).forEach(function (nb) { n += nb.order; });
    return n;
  }

  function recomputeLoneAndCharge(mol) {
    mol.atoms.forEach(function (atom, i) {
      var v = valenceOf(atom.el);
      var bonds = bondOrderSum(mol, i);
      var target = atom.el === "H" || atom.el === "He" ? 2 : 8;
      if (canExpand(atom.el) && bonds > 4) target = bonds * 2;
      var loneElectrons;
      if (atom.el === "H") loneElectrons = 0;
      else if (mol.keepLone) {
        loneElectrons = (atom.lone || 0) * 2;
      } else {
        var used = bonds * 2;
        var need = Math.max(0, target - used);
        loneElectrons = need;
      }
      atom.lone = Math.round(loneElectrons / 2);
      var nonbonding = atom.lone * 2;
      atom.charge = v - nonbonding - bonds;
      if (atom.el === "H") atom.charge = 1 - bonds;
    });
  }

  function assignElectrons(mol, totalValence) {
    var remaining = totalValence;
    mol.bonds.forEach(function (bond) { remaining -= bond.order * 2; });
    mol.atoms.forEach(function (atom) { atom.lone = 0; });
    var terminals = [];
    var centrals = [];
    mol.atoms.forEach(function (atom, i) {
      if (atom.el === "H") return;
      if (neighbors(mol, i).length <= 1 && mol.atoms.length > 1) terminals.push(i);
      else centrals.push(i);
    });
    if (!centrals.length) centrals = terminals.splice(0, 1);
    terminals.forEach(function (i) {
      var atom = mol.atoms[i];
      var need = Math.max(0, 8 - bondOrderSum(mol, i) * 2);
      var give = Math.min(need, remaining);
      atom.lone = Math.floor(give / 2);
      remaining -= atom.lone * 2;
    });
    centrals.forEach(function (i) {
      var atom = mol.atoms[i];
      var target = atom.el === "He" ? 2 : 8;
      var need = Math.max(0, target - bondOrderSum(mol, i) * 2);
      var give = Math.min(need, remaining);
      atom.lone = Math.floor(give / 2);
      remaining -= atom.lone * 2;
    });
    if (remaining > 0 && centrals.length) {
      mol.atoms[centrals[0]].lone += Math.floor(remaining / 2);
      remaining = remaining % 2;
    }
    function octetGap(i) {
      var atom = mol.atoms[i];
      if (atom.el === "H") return 0;
      var have = bondOrderSum(mol, i) * 2 + atom.lone * 2;
      var target = canExpand(atom.el) ? Math.max(8, have) : 8;
      if (atom.el === "B" || atom.el === "Be" || atom.el === "Al") return 0;
      return Math.max(0, target - have);
    }
    var guard = 0;
    while (guard++ < 12) {
      var needy = centrals.filter(function (i) { return octetGap(i) >= 2; })[0];
      if (needy == null) break;
      var donor = -1;
      neighbors(mol, needy).forEach(function (nb) {
        if (donor !== -1) return;
        if (mol.atoms[nb.j].lone > 0 && mol.atoms[nb.j].el !== "H") donor = nb.j;
      });
      if (donor < 0) break;
      mol.atoms[donor].lone -= 1;
      mol.bonds.forEach(function (bond) {
        if ((bond.a === needy && bond.b === donor) || (bond.b === needy && bond.a === donor)) {
          bond.order += 1;
        }
      });
    }
    recomputeLoneAndCharge(mol);
    mol.keepLone = true;
    mol.atoms.forEach(function (atom, i) {
      var v = valenceOf(atom.el);
      var bonds = bondOrderSum(mol, i);
      atom.charge = v - atom.lone * 2 - bonds;
    });
    mol.radical = remaining === 1;
  }

  function angleDiff(a, b) {
    return Math.abs(Math.atan2(Math.sin(a - b), Math.cos(a - b)));
  }

  function placeLonePairs(mol) {
    mol.atoms.forEach(function (atom, i) {
      atom.loneDirs = [];
      atom.chargeDir = -Math.PI / 4;
      if (!atom.lone && !atom.charge) return;
      var nbs = neighbors(mol, i);
      var used = nbs.map(function (nb) {
        return Math.atan2(mol.atoms[nb.j].y - atom.y, mol.atoms[nb.j].x - atom.x);
      });
      var candidates = [];
      var k;
      for (k = 0; k < 16; k++) candidates.push((k * Math.PI) / 8);
      function minGap(angle, extra) {
        var pool = used.concat(extra || []);
        if (!pool.length) return Math.PI;
        var best = Math.PI;
        pool.forEach(function (u) {
          var d = angleDiff(angle, u);
          if (d < best) best = d;
        });
        return best;
      }
      var chosen = [];
      if (nbs.length === 1) {
        var bond = used[0];
        var outward = bond + Math.PI;
        if (atom.lone === 1) chosen = [outward];
        else if (atom.lone === 2) chosen = [bond + Math.PI / 2, bond - Math.PI / 2];
        else if (atom.lone === 3) chosen = [outward, bond + Math.PI / 2, bond - Math.PI / 2];
        else if (atom.lone >= 4) chosen = [bond, bond + Math.PI / 2, bond + Math.PI, bond - Math.PI / 2].slice(0, atom.lone);
      }
      if (!chosen.length && nbs.length === 2 && atom.lone) {
        var bx = Math.cos(used[0]) + Math.cos(used[1]);
        var by = Math.sin(used[0]) + Math.sin(used[1]);
        var open = Math.atan2(by, bx) + Math.PI;
        if (atom.lone === 1) chosen = [open];
        else if (atom.lone === 2) chosen = [open - 0.55, open + 0.55];
        else chosen = [open - 0.7, open, open + 0.7].slice(0, atom.lone);
      }
      if (!chosen.length) {
        for (k = 0; k < atom.lone; k++) {
          var bestA = -Math.PI / 2;
          var bestG = -1;
          candidates.forEach(function (angle) {
            var g = minGap(angle, chosen);
            if (g > bestG + 0.01) {
              bestG = g;
              bestA = angle;
            }
          });
          chosen.push(bestA);
        }
      }
      atom.loneDirs = chosen;
      var chargeBest = -Math.PI / 4;
      var chargeGap = -1;
      if (nbs.length === 1 && atom.lone === 3) {
        chargeBest = used[0] + Math.PI + 0.7;
      } else {
        candidates.forEach(function (angle) {
          var g = minGap(angle, chosen);
          if (g > chargeGap) {
            chargeGap = g;
            chargeBest = angle;
          }
        });
      }
      atom.chargeDir = chargeBest;
    });
  }

  function layoutOneCenter(center, terminals) {
    var mol = emptyMol();
    var c = addAtom(mol, center, 0, 0);
    var n = terminals.length;
    var i;
    if (n === 1) {
      addBond(mol, c, addAtom(mol, terminals[0], 1.35, 0), 1);
    } else if (n === 2) {
      addBond(mol, c, addAtom(mol, terminals[0], -1.35, 0), 1);
      addBond(mol, c, addAtom(mol, terminals[1], 1.35, 0), 1);
    } else if (n === 3) {
      var angs = [-Math.PI / 2, Math.PI / 6, Math.PI - Math.PI / 6];
      for (i = 0; i < 3; i++) {
        addBond(mol, c, addAtom(mol, terminals[i], Math.cos(angs[i]) * 1.35, Math.sin(angs[i]) * 1.35), 1);
      }
    } else if (n === 4) {
      var dirs = [[0, -1.4], [1.4, 0], [0, 1.4], [-1.4, 0]];
      for (i = 0; i < 4; i++) addBond(mol, c, addAtom(mol, terminals[i], dirs[i][0], dirs[i][1]), 1);
    } else if (n === 5) {
      var five = [[0, -1.45], [1.4, -0.35], [0.85, 1.25], [-0.85, 1.25], [-1.4, -0.35]];
      for (i = 0; i < 5; i++) addBond(mol, c, addAtom(mol, terminals[i], five[i][0], five[i][1]), 1);
    } else {
      var six = [[0, -1.5], [1.5, 0], [0, 1.5], [-1.5, 0], [1.15, -1.15], [-1.15, 1.15]];
      for (i = 0; i < n; i++) {
        var p = six[i] || [Math.cos(i) * 1.5, Math.sin(i) * 1.5];
        addBond(mol, c, addAtom(mol, terminals[i], p[0], p[1]), 1);
      }
    }
    return mol;
  }

  function bendIfNeeded(mol) {
    if (mol.atoms.length !== 3) return;
    var c = 0;
    if (neighbors(mol, 1).length === 2) c = 1;
    if (neighbors(mol, 2).length === 2) c = 2;
    var nbs = neighbors(mol, c);
    if (nbs.length !== 2) return;
    var lone = mol.atoms[c].lone || 0;
    if (lone <= 0 && bondOrderSum(mol, c) === 4) return;
    if (lone <= 0) return;
    var a = mol.atoms[nbs[0].j];
    var b = mol.atoms[nbs[1].j];
    a.x = -1.15; a.y = 0.7;
    b.x = 1.15; b.y = 0.7;
    mol.atoms[c].x = 0; mol.atoms[c].y = 0;
  }

  function attachHydrogens(mol, hydrogens) {
    var oxy = [];
    mol.atoms.forEach(function (atom, i) {
      if (atom.el === "O" && neighbors(mol, i).length === 1) oxy.push(i);
    });
    var h = hydrogens;
    var k = 0;
    while (h > 0 && oxy.length) {
      var oi = oxy[k % oxy.length];
      var o = mol.atoms[oi];
      var dx = o.x;
      var dy = o.y;
      var len = Math.sqrt(dx * dx + dy * dy) || 1;
      var hx = o.x + (dx / len) * 1.15;
      var hy = o.y + (dy / len) * 1.15;
      addBond(mol, oi, addAtom(mol, "H", hx, hy), 1);
      h--;
      k++;
      if (k > 12) break;
    }
    return h === 0;
  }

  function generateFromCounts(counts, charge) {
    counts = JSON.parse(JSON.stringify(counts || {}));
    var els = Object.keys(counts);
    if (!els.length) return null;
    if (els.length === 1 && counts[els[0]] === 1) return null;
    var hydrogens = counts.H || 0;
    var heavy = [];
    els.forEach(function (el) {
      if (el === "H") return;
      for (var i = 0; i < counts[el]; i++) heavy.push(el);
    });
    if (!heavy.length) {
      var hmol = emptyMol();
      addBond(hmol, addAtom(hmol, "H", -0.7, 0), addAtom(hmol, "H", 0.7, 0), 1);
      assignElectrons(hmol, 2);
      return hmol;
    }
    if (heavy.length === 1 && hydrogens) {
      var molH = layoutOneCenter(heavy[0], Array(hydrogens).fill("H"));
      if (hydrogens === 2 && (heavy[0] === "O" || heavy[0] === "S")) {
        molH.atoms[1].x = -1.15; molH.atoms[1].y = 0.7;
        molH.atoms[2].x = 1.15; molH.atoms[2].y = 0.7;
      }
      assignElectrons(molH, valenceSum(counts, charge));
      return molH;
    }
    if (heavy.length === 2 && !hydrogens) {
      var d = emptyMol();
      addBond(d, addAtom(d, heavy[0], -0.75, 0), addAtom(d, heavy[1], 0.75, 0), 1);
      assignElectrons(d, valenceSum(counts, charge));
      return d;
    }
    var central = heavy[0];
    heavy.forEach(function (el) {
      if (el === "C") central = "C";
    });
    if (central !== "C") {
      heavy.forEach(function (el) {
        if (electronegativity(el) < electronegativity(central) && el !== "H") central = el;
      });
    }
    var terminals = heavy.filter(function (el, idx) {
      if (el !== central) return true;
      return heavy.indexOf(central) !== idx;
    });
    var oxyCount = counts.O || 0;
    var otherHeavy = heavy.filter(function (el) { return el !== "O" && el !== central; });
    if (hydrogens && oxyCount && otherHeavy.length === 0 && heavy.filter(function (el) { return el === central; }).length === 1) {
      var oxyTerms = Array(oxyCount).fill("O");
      var molO = layoutOneCenter(central, oxyTerms);
      attachHydrogens(molO, hydrogens);
      assignElectrons(molO, valenceSum(counts, charge));
      minimizeFormal(molO);
      return molO;
    }
    if (terminals.length + 1 === heavy.length && hydrogens === 0) {
      var molC = layoutOneCenter(central, terminals);
      assignElectrons(molC, valenceSum(counts, charge));
      bendIfNeeded(molC);
      minimizeFormal(molC);
      return molC;
    }
    if (counts.C && countsTotal(counts) <= 16) {
      return generateCarbonChain(counts, charge);
    }
    return null;
  }

  function minimizeFormal(mol) {
    var guard = 0;
    while (guard++ < 8) {
      var best = null;
      mol.bonds.forEach(function (bond, bi) {
        var a = mol.atoms[bond.a];
        var b = mol.atoms[bond.b];
        if (bond.order >= 3) return;
        var donor = a.lone > 0 && a.charge < 0 ? bond.a : (b.lone > 0 && b.charge < 0 ? bond.b : -1);
        var acceptor = donor === bond.a ? bond.b : bond.a;
        if (donor < 0) {
          if (a.lone > 0 && b.charge > 0) { donor = bond.a; acceptor = bond.b; }
          else if (b.lone > 0 && a.charge > 0) { donor = bond.b; acceptor = bond.a; }
        }
        if (donor < 0) return;
        var acc = mol.atoms[acceptor];
        if (acc.el === "H") return;
        if (!canExpand(acc.el) && bondOrderSum(mol, acceptor) >= 4) return;
        best = { bond: bond, donor: donor };
      });
      if (!best) break;
      mol.atoms[best.donor].lone -= 1;
      best.bond.order += 1;
      mol.atoms.forEach(function (atom, i) {
        atom.charge = valenceOf(atom.el) - atom.lone * 2 - bondOrderSum(mol, i);
      });
    }
    mol.keepLone = true;
  }

  function generateCarbonChain(counts, charge) {
    var carbons = counts.C || 0;
    if (!carbons) return null;
    var mol = emptyMol();
    var ids = [];
    var i;
    for (i = 0; i < carbons; i++) ids.push(addAtom(mol, "C", i * 1.4, 0));
    for (i = 1; i < carbons; i++) addBond(mol, ids[i - 1], ids[i], 1);
    var others = [];
    Object.keys(counts).forEach(function (el) {
      if (el === "C" || el === "H") return;
      for (var k = 0; k < counts[el]; k++) others.push(el);
    });
    others.forEach(function (el, idx) {
      var host = ids[Math.min(ids.length - 1, idx)];
      var y = idx % 2 === 0 ? -1.25 : 1.25;
      addBond(mol, host, addAtom(mol, el, mol.atoms[host].x, y), 1);
    });
    var hLeft = counts.H || 0;
    ids.forEach(function (cid) {
      var used = bondOrderSum(mol, cid);
      var need = Math.max(0, 4 - used);
      for (var n = 0; n < need && hLeft > 0; n++) {
        var dir = n === 0 ? -1 : 1;
        addBond(mol, cid, addAtom(mol, "H", mol.atoms[cid].x, dir * 1.15), 1);
        hLeft--;
      }
    });
    mol.atoms.forEach(function (atom, idx) {
      if (atom.el === "O" && neighbors(mol, idx).length === 1 && hLeft > 0) {
        addBond(mol, idx, addAtom(mol, "H", atom.x, atom.y + (atom.y >= 0 ? 1.15 : -1.15)), 1);
        hLeft--;
      }
    });
    assignElectrons(mol, valenceSum(counts, charge));
    minimizeFormal(mol);
    return mol;
  }

  function builtIn() {
    var lib = {};
    function put(keys, mol, meta) {
      keys.forEach(function (key) { lib[key] = { mol: mol, meta: meta }; });
    }

    function diatomic(a, b, order, loneA, loneB, chargeA, chargeB) {
      var mol = emptyMol();
      addAtom(mol, a, -0.8, 0, { lone: loneA, charge: chargeA || 0 });
      addAtom(mol, b, 0.8, 0, { lone: loneB, charge: chargeB || 0 });
      addBond(mol, 0, 1, order);
      mol.keepLone = true;
      return mol;
    }

    put(["h2", "H2"], diatomic("H", "H", 1, 0, 0), { name: "hydrogen", formula: "H2", kind: "covalent", geometry: "linear", angle: "180°", polar: "nonpolar", resonance: 1 });
    put(["n2", "N2"], diatomic("N", "N", 3, 1, 1), { name: "nitrogen", formula: "N2", kind: "covalent", geometry: "linear", angle: "180°", polar: "nonpolar" });
    put(["o2", "O2"], diatomic("O", "O", 2, 2, 2), { name: "oxygen", formula: "O2", kind: "covalent", geometry: "linear", angle: "180°", polar: "nonpolar" });
    put(["f2", "F2"], diatomic("F", "F", 1, 3, 3), { name: "fluorine", formula: "F2", kind: "covalent", geometry: "linear", polar: "nonpolar" });
    put(["cl2", "Cl2"], diatomic("Cl", "Cl", 1, 3, 3), { name: "chlorine", formula: "Cl2", kind: "covalent", geometry: "linear", polar: "nonpolar" });
    put(["br2", "Br2"], diatomic("Br", "Br", 1, 3, 3), { name: "bromine", formula: "Br2", kind: "covalent", geometry: "linear", polar: "nonpolar" });
    put(["i2", "I2"], diatomic("I", "I", 1, 3, 3), { name: "iodine", formula: "I2", kind: "covalent", geometry: "linear", polar: "nonpolar" });
    put(["co", "CO", "carbon monoxide"], diatomic("C", "O", 3, 1, 1, -1, 1), { name: "carbon monoxide", formula: "CO", kind: "covalent", geometry: "linear", polar: "polar" });
    put(["hcl", "HCl", "hydrogen chloride"], diatomic("H", "Cl", 1, 0, 3), { name: "hydrogen chloride", formula: "HCl", kind: "covalent", geometry: "linear", polar: "polar" });
    put(["hf", "HF"], diatomic("H", "F", 1, 0, 3), { name: "hydrogen fluoride", formula: "HF", kind: "covalent", polar: "polar" });
    put(["hbr", "HBr"], diatomic("H", "Br", 1, 0, 3), { name: "hydrogen bromide", formula: "HBr", kind: "covalent", polar: "polar" });
    put(["hi", "HI"], diatomic("H", "I", 1, 0, 3), { name: "hydrogen iodide", formula: "HI", kind: "covalent", polar: "polar" });

    var water = emptyMol();
    addAtom(water, "O", 0, 0, { lone: 2 });
    addAtom(water, "H", -1.15, 0.75);
    addAtom(water, "H", 1.15, 0.75);
    addBond(water, 0, 1, 1); addBond(water, 0, 2, 1);
    water.keepLone = true;
    put(["h2o", "H2O", "water"], water, { name: "water", formula: "H2O", kind: "covalent", geometry: "bent", angle: "about 104.5°", polar: "polar" });

    var co2 = emptyMol();
    addAtom(co2, "O", -1.5, 0, { lone: 2 });
    addAtom(co2, "C", 0, 0, { lone: 0 });
    addAtom(co2, "O", 1.5, 0, { lone: 2 });
    addBond(co2, 0, 1, 2); addBond(co2, 1, 2, 2);
    co2.keepLone = true;
    put(["co2", "CO2", "carbon dioxide"], co2, { name: "carbon dioxide", formula: "CO2", kind: "covalent", geometry: "linear", angle: "180°", polar: "nonpolar" });

    var nh3 = emptyMol();
    addAtom(nh3, "N", 0, 0, { lone: 1 });
    addAtom(nh3, "H", 0, -1.25);
    addAtom(nh3, "H", -1.15, 0.7);
    addAtom(nh3, "H", 1.15, 0.7);
    addBond(nh3, 0, 1, 1); addBond(nh3, 0, 2, 1); addBond(nh3, 0, 3, 1);
    nh3.keepLone = true;
    put(["nh3", "NH3", "ammonia"], nh3, { name: "ammonia", formula: "NH3", kind: "covalent", geometry: "trigonal pyramidal", angle: "about 107°", polar: "polar" });

    var ch4 = layoutOneCenter("C", ["H", "H", "H", "H"]);
    ch4.keepLone = true;
    put(["ch4", "CH4", "methane"], ch4, { name: "methane", formula: "CH4", kind: "covalent", geometry: "tetrahedral", angle: "109.5°", polar: "nonpolar" });

    var bf3 = emptyMol();
    addAtom(bf3, "B", 0, 0, { lone: 0 });
    addAtom(bf3, "F", 0, -1.35, { lone: 3 });
    addAtom(bf3, "F", 1.2, 0.7, { lone: 3 });
    addAtom(bf3, "F", -1.2, 0.7, { lone: 3 });
    addBond(bf3, 0, 1, 1); addBond(bf3, 0, 2, 1); addBond(bf3, 0, 3, 1);
    bf3.keepLone = true;
    put(["bf3", "BF3", "boron trifluoride"], bf3, { name: "boron trifluoride", formula: "BF3", kind: "covalent", geometry: "trigonal planar", angle: "120°", polar: "nonpolar", note: "Boron has only six electrons around it. That incomplete octet is the usual classroom drawing." });

    var sf6 = layoutOneCenter("S", ["F", "F", "F", "F", "F", "F"]);
    sf6.atoms.forEach(function (atom, i) { if (i) atom.lone = 3; });
    sf6.keepLone = true;
    put(["sf6", "SF6", "sulfur hexafluoride"], sf6, { name: "sulfur hexafluoride", formula: "SF6", kind: "covalent", geometry: "octahedral", angle: "90°", polar: "nonpolar", note: "Sulfur has an expanded octet of 12 electrons." });

    var h2so4 = emptyMol();
    addAtom(h2so4, "S", 0, 0, { lone: 0 });
    addAtom(h2so4, "O", 0, -1.4, { lone: 2 });
    addAtom(h2so4, "O", 0, 1.4, { lone: 2 });
    addAtom(h2so4, "O", -1.4, 0, { lone: 2 });
    addAtom(h2so4, "O", 1.4, 0, { lone: 2 });
    addAtom(h2so4, "H", -2.5, 0);
    addAtom(h2so4, "H", 2.5, 0);
    addBond(h2so4, 0, 1, 2); addBond(h2so4, 0, 2, 2); addBond(h2so4, 0, 3, 1); addBond(h2so4, 0, 4, 1);
    addBond(h2so4, 3, 5, 1); addBond(h2so4, 4, 6, 1);
    h2so4.keepLone = true;
    put(["h2so4", "H2SO4", "sulfuric acid"], h2so4, { name: "sulfuric acid", formula: "H2SO4", kind: "covalent", geometry: "tetrahedral around sulfur", angle: "about 109.5°", polar: "polar" });

    var so2 = emptyMol();
    addAtom(so2, "S", 0, 0, { lone: 1 });
    addAtom(so2, "O", -1.3, 0.55, { lone: 2, charge: 0 });
    addAtom(so2, "O", 1.3, 0.55, { lone: 3, charge: -1 });
    addBond(so2, 0, 1, 2); addBond(so2, 0, 2, 1);
    so2.atoms[0].charge = 1;
    so2.keepLone = true;
    put(["so2", "SO2", "sulfur dioxide"], so2, { name: "sulfur dioxide", formula: "SO2", kind: "covalent", geometry: "bent", angle: "about 119°", polar: "polar", resonance: 2 });

    var o3 = emptyMol();
    addAtom(o3, "O", 0, 0, { lone: 1, charge: 1 });
    addAtom(o3, "O", -1.3, 0.55, { lone: 2 });
    addAtom(o3, "O", 1.3, 0.55, { lone: 3, charge: -1 });
    addBond(o3, 0, 1, 2); addBond(o3, 0, 2, 1);
    o3.keepLone = true;
    put(["o3", "O3", "ozone"], o3, { name: "ozone", formula: "O3", kind: "covalent", geometry: "bent", polar: "polar", resonance: 2 });

    var hcn = emptyMol();
    addAtom(hcn, "H", -1.7, 0);
    addAtom(hcn, "C", -0.45, 0, { lone: 0 });
    addAtom(hcn, "N", 0.9, 0, { lone: 1 });
    addBond(hcn, 0, 1, 1); addBond(hcn, 1, 2, 3);
    hcn.keepLone = true;
    put(["hcn", "HCN", "hydrogen cyanide"], hcn, { name: "hydrogen cyanide", formula: "HCN", kind: "covalent", geometry: "linear", angle: "180°", polar: "polar" });

    var ccl4 = layoutOneCenter("C", ["Cl", "Cl", "Cl", "Cl"]);
    ccl4.atoms.forEach(function (atom, i) { if (i) atom.lone = 3; });
    ccl4.keepLone = true;
    put(["ccl4", "CCl4", "carbon tetrachloride"], ccl4, { name: "carbon tetrachloride", formula: "CCl4", kind: "covalent", geometry: "tetrahedral", angle: "109.5°", polar: "nonpolar" });

    var pcl5 = layoutOneCenter("P", ["Cl", "Cl", "Cl", "Cl", "Cl"]);
    pcl5.atoms.forEach(function (atom, i) { if (i) atom.lone = 3; });
    pcl5.keepLone = true;
    put(["pcl5", "PCl5"], pcl5, { name: "phosphorus pentachloride", formula: "PCl5", kind: "covalent", geometry: "trigonal bipyramidal", note: "Phosphorus has an expanded octet." });

    var pcl3 = emptyMol();
    addAtom(pcl3, "P", 0, 0, { lone: 1 });
    addAtom(pcl3, "Cl", 0, -1.35, { lone: 3 });
    addAtom(pcl3, "Cl", -1.2, 0.7, { lone: 3 });
    addAtom(pcl3, "Cl", 1.2, 0.7, { lone: 3 });
    addBond(pcl3, 0, 1, 1); addBond(pcl3, 0, 2, 1); addBond(pcl3, 0, 3, 1);
    pcl3.keepLone = true;
    put(["pcl3", "PCl3"], pcl3, { name: "phosphorus trichloride", formula: "PCl3", kind: "covalent", geometry: "trigonal pyramidal", polar: "polar" });

    function ionMol(builder, charge) {
      var mol = builder();
      mol.brackets = true;
      mol.charge = charge;
      mol.keepLone = true;
      return mol;
    }

    var oh = emptyMol();
    addAtom(oh, "O", -0.55, 0, { lone: 3, charge: -1 });
    addAtom(oh, "H", 0.75, 0);
    addBond(oh, 0, 1, 1);
    oh.keepLone = true; oh.brackets = true; oh.charge = -1;
    put(["oh-", "OH-", "hydroxide", "oh"], oh, { name: "hydroxide", formula: "OH-", kind: "ion", polar: "polar" });

    var cn = diatomic("C", "N", 3, 1, 1, -1, 0);
    cn.brackets = true; cn.charge = -1;
    put(["cn-", "CN-", "cyanide"], cn, { name: "cyanide", formula: "CN-", kind: "ion" });

    var nh4 = layoutOneCenter("N", ["H", "H", "H", "H"]);
    nh4.atoms[0].charge = 1;
    nh4.keepLone = true; nh4.brackets = true; nh4.charge = 1;
    put(["nh4+", "NH4+", "ammonium", "nh4"], nh4, { name: "ammonium", formula: "NH4+", kind: "ion", geometry: "tetrahedral", angle: "109.5°" });

    var no3 = emptyMol();
    addAtom(no3, "N", 0, 0, { lone: 0, charge: 1 });
    addAtom(no3, "O", 0, -1.35, { lone: 2 });
    addAtom(no3, "O", 1.2, 0.7, { lone: 3, charge: -1 });
    addAtom(no3, "O", -1.2, 0.7, { lone: 3, charge: -1 });
    addBond(no3, 0, 1, 2); addBond(no3, 0, 2, 1); addBond(no3, 0, 3, 1);
    no3.keepLone = true; no3.brackets = true; no3.charge = -1;
    put(["no3-", "NO3-", "nitrate", "no3"], no3, { name: "nitrate", formula: "NO3-", kind: "ion", geometry: "trigonal planar", angle: "120°", resonance: 3 });

    var no2 = emptyMol();
    addAtom(no2, "N", 0, 0, { lone: 1 });
    addAtom(no2, "O", -1.25, 0.55, { lone: 2 });
    addAtom(no2, "O", 1.25, 0.55, { lone: 3, charge: -1 });
    addBond(no2, 0, 1, 2); addBond(no2, 0, 2, 1);
    no2.keepLone = true; no2.brackets = true; no2.charge = -1;
    put(["no2-", "NO2-", "nitrite"], no2, { name: "nitrite", formula: "NO2-", kind: "ion", geometry: "bent", resonance: 2 });

    var so4 = emptyMol();
    addAtom(so4, "S", 0, 0, { lone: 0 });
    addAtom(so4, "O", 0, -1.4, { lone: 2 });
    addAtom(so4, "O", 0, 1.4, { lone: 2 });
    addAtom(so4, "O", -1.4, 0, { lone: 3, charge: -1 });
    addAtom(so4, "O", 1.4, 0, { lone: 3, charge: -1 });
    addBond(so4, 0, 1, 2); addBond(so4, 0, 2, 2); addBond(so4, 0, 3, 1); addBond(so4, 0, 4, 1);
    so4.keepLone = true; so4.brackets = true; so4.charge = -2;
    put(["so4-2", "so42-", "SO4^2-", "SO4 2-", "SO42-", "sulfate", "so4"], so4, { name: "sulfate", formula: "SO4^2-", kind: "ion", geometry: "tetrahedral", angle: "109.5°", resonance: 6 });

    var so3 = emptyMol();
    addAtom(so3, "S", 0, 0, { lone: 0, charge: 1 });
    addAtom(so3, "O", 0, -1.35, { lone: 2 });
    addAtom(so3, "O", 1.2, 0.7, { lone: 3, charge: -1 });
    addAtom(so3, "O", -1.2, 0.7, { lone: 3, charge: -1 });
    addBond(so3, 0, 1, 2); addBond(so3, 0, 2, 1); addBond(so3, 0, 3, 1);
    so3.keepLone = true; so3.brackets = true; so3.charge = -2;
    put(["so3-2", "SO3^2-", "sulfite", "so3 2-"], so3, { name: "sulfite", formula: "SO3^2-", kind: "ion", geometry: "trigonal pyramidal", resonance: 3 });

    var so3m = emptyMol();
    addAtom(so3m, "S", 0, 0, { lone: 0 });
    addAtom(so3m, "O", 0, -1.35, { lone: 2 });
    addAtom(so3m, "O", 1.2, 0.7, { lone: 2 });
    addAtom(so3m, "O", -1.2, 0.7, { lone: 2 });
    addBond(so3m, 0, 1, 2); addBond(so3m, 0, 2, 2); addBond(so3m, 0, 3, 2);
    so3m.keepLone = true;
    put(["so3", "SO3", "sulfur trioxide"], so3m, { name: "sulfur trioxide", formula: "SO3", kind: "covalent", geometry: "trigonal planar", angle: "120°", polar: "nonpolar", resonance: 3 });

    var co3 = emptyMol();
    addAtom(co3, "C", 0, 0, { lone: 0 });
    addAtom(co3, "O", 0, -1.35, { lone: 2 });
    addAtom(co3, "O", 1.2, 0.7, { lone: 3, charge: -1 });
    addAtom(co3, "O", -1.2, 0.7, { lone: 3, charge: -1 });
    addBond(co3, 0, 1, 2); addBond(co3, 0, 2, 1); addBond(co3, 0, 3, 1);
    co3.keepLone = true; co3.brackets = true; co3.charge = -2;
    put(["co3-2", "CO3^2-", "carbonate", "co3"], co3, { name: "carbonate", formula: "CO3^2-", kind: "ion", geometry: "trigonal planar", angle: "120°", resonance: 3 });

    var po4 = emptyMol();
    addAtom(po4, "P", 0, 0, { lone: 0, charge: 1 });
    addAtom(po4, "O", 0, -1.4, { lone: 2 });
    addAtom(po4, "O", 1.4, 0, { lone: 3, charge: -1 });
    addAtom(po4, "O", 0, 1.4, { lone: 3, charge: -1 });
    addAtom(po4, "O", -1.4, 0, { lone: 3, charge: -1 });
    addBond(po4, 0, 1, 2); addBond(po4, 0, 2, 1); addBond(po4, 0, 3, 1); addBond(po4, 0, 4, 1);
    po4.keepLone = true; po4.brackets = true; po4.charge = -3;
    put(["po4-3", "PO4^3-", "phosphate", "po4"], po4, { name: "phosphate", formula: "PO4^3-", kind: "ion", geometry: "tetrahedral", resonance: 4 });

    var hno3 = emptyMol();
    addAtom(hno3, "N", 0, 0, { lone: 0, charge: 1 });
    addAtom(hno3, "O", 0, -1.35, { lone: 2 });
    addAtom(hno3, "O", 1.25, 0.65, { lone: 3, charge: -1 });
    addAtom(hno3, "O", -1.25, 0.65, { lone: 2 });
    addAtom(hno3, "H", -2.3, 0.65);
    addBond(hno3, 0, 1, 2); addBond(hno3, 0, 2, 1); addBond(hno3, 0, 3, 1); addBond(hno3, 3, 4, 1);
    hno3.keepLone = true;
    put(["hno3", "HNO3", "nitric acid"], hno3, { name: "nitric acid", formula: "HNO3", kind: "covalent", geometry: "trigonal planar around nitrogen", polar: "polar", resonance: 2 });

    var acetic = emptyMol();
    addAtom(acetic, "C", -0.7, 0);
    addAtom(acetic, "C", 0.7, 0);
    addAtom(acetic, "O", 1.7, -0.9, { lone: 2 });
    addAtom(acetic, "O", 1.7, 0.9, { lone: 2 });
    addAtom(acetic, "H", 2.7, 0.9);
    addAtom(acetic, "H", -1.5, -0.9);
    addAtom(acetic, "H", -1.5, 0.9);
    addAtom(acetic, "H", -0.7, 1.2);
    addBond(acetic, 0, 1, 1); addBond(acetic, 1, 2, 2); addBond(acetic, 1, 3, 1); addBond(acetic, 3, 4, 1);
    addBond(acetic, 0, 5, 1); addBond(acetic, 0, 6, 1); addBond(acetic, 0, 7, 1);
    acetic.keepLone = true;
    acetic.atoms[0].lone = 0; acetic.atoms[1].lone = 0;
    put(["ch3cooh", "CH3COOH", "acetic acid", "ethanoic acid", "vinegar", "hc2h3o2"], acetic, { name: "acetic acid", formula: "CH3COOH", kind: "covalent", polar: "polar" });

    var ethanol = emptyMol();
    addAtom(ethanol, "C", -0.7, 0);
    addAtom(ethanol, "C", 0.7, 0);
    addAtom(ethanol, "O", 1.8, 0.7, { lone: 2 });
    addAtom(ethanol, "H", 2.8, 0.7);
    addAtom(ethanol, "H", -1.5, -0.9);
    addAtom(ethanol, "H", -1.5, 0.9);
    addAtom(ethanol, "H", -0.7, 1.2);
    addAtom(ethanol, "H", 0.7, -1.2);
    addAtom(ethanol, "H", 0.7, 1.2);
    addBond(ethanol, 0, 1, 1); addBond(ethanol, 1, 2, 1); addBond(ethanol, 2, 3, 1);
    addBond(ethanol, 0, 4, 1); addBond(ethanol, 0, 5, 1); addBond(ethanol, 0, 6, 1);
    addBond(ethanol, 1, 7, 1); addBond(ethanol, 1, 8, 1);
    ethanol.keepLone = true;
    put(["c2h5oh", "C2H5OH", "ethanol", "ethyl alcohol"], ethanol, { name: "ethanol", formula: "C2H5OH", kind: "covalent", polar: "polar" });

    var methanol = emptyMol();
    addAtom(methanol, "C", 0, 0);
    addAtom(methanol, "O", 1.3, 0, { lone: 2 });
    addAtom(methanol, "H", 2.3, 0);
    addAtom(methanol, "H", -0.7, -1.1);
    addAtom(methanol, "H", -0.7, 1.1);
    addAtom(methanol, "H", 0, -1.25);
    addBond(methanol, 0, 1, 1); addBond(methanol, 1, 2, 1);
    addBond(methanol, 0, 3, 1); addBond(methanol, 0, 4, 1); addBond(methanol, 0, 5, 1);
    methanol.keepLone = true;
    put(["ch3oh", "CH3OH", "methanol"], methanol, { name: "methanol", formula: "CH3OH", kind: "covalent", polar: "polar" });

    var ethene = emptyMol();
    addAtom(ethene, "C", -0.7, 0);
    addAtom(ethene, "C", 0.7, 0);
    addAtom(ethene, "H", -1.5, -0.9);
    addAtom(ethene, "H", -1.5, 0.9);
    addAtom(ethene, "H", 1.5, -0.9);
    addAtom(ethene, "H", 1.5, 0.9);
    addBond(ethene, 0, 1, 2);
    addBond(ethene, 0, 2, 1); addBond(ethene, 0, 3, 1); addBond(ethene, 1, 4, 1); addBond(ethene, 1, 5, 1);
    ethene.keepLone = true;
    put(["c2h4", "C2H4", "ethene", "ethylene"], ethene, { name: "ethene", formula: "C2H4", kind: "covalent", geometry: "trigonal planar around each carbon", polar: "nonpolar" });

    var ethyne = emptyMol();
    addAtom(ethyne, "H", -2.1, 0);
    addAtom(ethyne, "C", -0.75, 0);
    addAtom(ethyne, "C", 0.75, 0);
    addAtom(ethyne, "H", 2.1, 0);
    addBond(ethyne, 0, 1, 1); addBond(ethyne, 1, 2, 3); addBond(ethyne, 2, 3, 1);
    ethyne.keepLone = true;
    put(["c2h2", "C2H2", "ethyne", "acetylene"], ethyne, { name: "ethyne", formula: "C2H2", kind: "covalent", geometry: "linear", angle: "180°", polar: "nonpolar" });

    var benzene = emptyMol();
    var bang = [];
    var bi;
    for (bi = 0; bi < 6; bi++) {
      var ang = -Math.PI / 2 + bi * Math.PI / 3;
      bang.push(ang);
      addAtom(benzene, "C", Math.cos(ang) * 1.2, Math.sin(ang) * 1.2);
    }
    for (bi = 0; bi < 6; bi++) addBond(benzene, bi, (bi + 1) % 6, bi % 2 === 0 ? 2 : 1);
    for (bi = 0; bi < 6; bi++) {
      addAtom(benzene, "H", Math.cos(bang[bi]) * 2.15, Math.sin(bang[bi]) * 2.15);
      addBond(benzene, bi, 6 + bi, 1);
    }
    benzene.keepLone = true;
    put(["c6h6", "C6H6", "benzene"], benzene, { name: "benzene", formula: "C6H6", kind: "covalent", geometry: "planar ring", polar: "nonpolar", resonance: 2 });

    var h2s = cloneMol(water);
    h2s.atoms[0].el = "S";
    put(["h2s", "H2S", "hydrogen sulfide"], h2s, { name: "hydrogen sulfide", formula: "H2S", kind: "covalent", geometry: "bent", polar: "polar" });

    var h2o2 = emptyMol();
    addAtom(h2o2, "O", -0.7, 0, { lone: 2 });
    addAtom(h2o2, "O", 0.7, 0, { lone: 2 });
    addAtom(h2o2, "H", -1.6, -0.8);
    addAtom(h2o2, "H", 1.6, 0.8);
    addBond(h2o2, 0, 1, 1); addBond(h2o2, 0, 2, 1); addBond(h2o2, 1, 3, 1);
    h2o2.keepLone = true;
    put(["h2o2", "H2O2", "hydrogen peroxide"], h2o2, { name: "hydrogen peroxide", formula: "H2O2", kind: "covalent", polar: "polar" });

    return lib;
  }

  var LIBRARY = builtIn();

  var ION_BY_NAME = {
    ammonium: "NH4+", hydronium: "H3O+", hydroxide: "OH-", cyanide: "CN-",
    nitrate: "NO3-", nitrite: "NO2-", sulfate: "SO4^2-", sulph: "SO4^2-",
    sulfite: "SO3^2-", carbonate: "CO3^2-", phosphate: "PO4^3-",
    "hydrogen carbonate": "HCO3-", bicarbonate: "HCO3-", acetate: "C2H3O2-",
    permanganate: "MnO4-", chromate: "CrO4^2-", peroxide: "O2^2-"
  };

  var POLY_ANIONS = [
    { symbol: "C2H3O2", charge: -1, name: "acetate" },
    { symbol: "H2PO4", charge: -1, name: "dihydrogen phosphate" },
    { symbol: "HCO3", charge: -1, name: "hydrogen carbonate" },
    { symbol: "HSO4", charge: -1, name: "hydrogen sulfate" },
    { symbol: "HSO3", charge: -1, name: "hydrogen sulfite" },
    { symbol: "HPO4", charge: -2, name: "hydrogen phosphate" },
    { symbol: "Cr2O7", charge: -2, name: "dichromate" },
    { symbol: "MnO4", charge: -1, name: "permanganate" },
    { symbol: "ClO4", charge: -1, name: "perchlorate" },
    { symbol: "ClO3", charge: -1, name: "chlorate" },
    { symbol: "ClO2", charge: -1, name: "chlorite" },
    { symbol: "ClO", charge: -1, name: "hypochlorite" },
    { symbol: "NO3", charge: -1, name: "nitrate" },
    { symbol: "NO2", charge: -1, name: "nitrite" },
    { symbol: "SO4", charge: -2, name: "sulfate" },
    { symbol: "SO3", charge: -2, name: "sulfite" },
    { symbol: "CO3", charge: -2, name: "carbonate" },
    { symbol: "PO4", charge: -3, name: "phosphate" },
    { symbol: "CrO4", charge: -2, name: "chromate" },
    { symbol: "C2O4", charge: -2, name: "oxalate" },
    { symbol: "SCN", charge: -1, name: "thiocyanate" },
    { symbol: "OH", charge: -1, name: "hydroxide" },
    { symbol: "CN", charge: -1, name: "cyanide" },
    { symbol: "NH4", charge: 1, name: "ammonium" }
  ];

  var MONO_ANION_CHARGE = { F: -1, Cl: -1, Br: -1, I: -1, O: -2, S: -2, N: -3, P: -3, H: -1, Se: -2 };

  function libKey(s) {
    return soften(s).replace(/\s+/g, "").replace(/\^/g, "").replace(/\[|\]/g, "");
  }

  function findLibrary(query) {
    var raw = String(query || "");
    var keys = [raw, soften(raw), libKey(raw), fromUnicode(raw).replace(/\s+/g, "")];
    var charged = parseChargeToken(raw);
    if (charged.charge) {
      keys.push(charged.body + (charged.charge > 0 ? "+" : "-") + (Math.abs(charged.charge) === 1 ? "" : String(Math.abs(charged.charge))));
      keys.push(libKey(charged.body) + (charged.charge < 0 ? "-" : "+") + (Math.abs(charged.charge) === 1 ? "" : String(Math.abs(charged.charge))));
      keys.push(charged.body);
    }
    for (var i = 0; i < keys.length; i++) {
      var k = keys[i];
      if (LIBRARY[k]) return LIBRARY[k];
      var lower = String(k).toLowerCase();
      if (LIBRARY[lower]) return LIBRARY[lower];
    }
    return null;
  }

  function elementFromQuery(raw) {
    var soft = soften(raw).replace(/[^a-z]/g, "");
    var compact = fromUnicode(raw).replace(/\s+/g, "");
    if (BY_LOWER[compact.toLowerCase()] && compact.length <= 2 && !/\d/.test(compact)) {
      return ELEMENTS[BY_LOWER[compact.toLowerCase()]];
    }
    if (ELEMENT_BY_NAME[soft]) return ELEMENT_BY_NAME[soft];
    if (soft.length >= 4) {
      var best = null;
      Object.keys(ELEMENT_BY_NAME).forEach(function (name) {
        var dist = damerau(soft, name);
        if (dist && dist <= maxDist(soft.length) && dist / Math.max(soft.length, name.length) <= 0.34) {
          if (!best || dist < best.dist) best = { rec: ELEMENT_BY_NAME[name], dist: dist, name: name };
        }
      });
      if (best) return best.rec;
    }
    return null;
  }

  function monatomicIon(raw) {
    var parsed = parseChargeToken(raw);
    if (!parsed.charge) return null;
    var body = parsed.body;
    var rec = ELEMENTS[body] || (BY_LOWER[body.toLowerCase()] ? ELEMENTS[BY_LOWER[body.toLowerCase()]] : null);
    if (!rec) return null;
    return { element: rec, charge: parsed.charge };
  }

  function ionFromQuery(raw) {
    var soft = soften(raw);
    if (ION_BY_NAME[soft]) return ION_BY_NAME[soft];
    var parsed = parseChargeToken(raw);
    if (parsed.charge) {
      var body = parsed.body.replace(/[^A-Za-z0-9()]/g, "");
      var hit = findLibrary(body + (parsed.charge > 0 ? "+" : "-") + (Math.abs(parsed.charge) > 1 ? Math.abs(parsed.charge) : ""));
      if (hit) return hit;
      var counts = parseFormula(body);
      if (counts) return { counts: counts, charge: parsed.charge, formula: body, name: body };
    }
    return null;
  }

  function looksIonicFormula(formula) {
    var s = fromUnicode(formula).replace(/\s+/g, "");
    if (/^NH4/.test(s) || /^\(NH4\)/.test(s)) return true;
    var two = s.slice(0, 2);
    if (ELEMENTS[two] && METAL[two]) return true;
    if (ELEMENTS[s.charAt(0)] && METAL[s.charAt(0)]) return true;
    return false;
  }

  function parseIonic(formula) {
    var s = fromUnicode(formula).replace(/\s+/g, "").replace(/[·•].*$/, "");
    var cat = null;
    var catCount = 1;
    var rest = s;
    if (/^\(NH4\)/.test(s)) {
      cat = { symbol: "NH4", name: "ammonium", charge: 1, poly: true };
      rest = s.slice(5);
      var m = rest.match(/^(\d+)/);
      if (m) { catCount = parseInt(m[1], 10); rest = rest.slice(m[1].length); }
    } else if (/^NH4/.test(s)) {
      cat = { symbol: "NH4", name: "ammonium", charge: 1, poly: true };
      rest = s.slice(3);
    } else {
      var two = s.slice(0, 2);
      var sym = ELEMENTS[two] && METAL[two] ? two : (ELEMENTS[s.charAt(0)] && METAL[s.charAt(0)] ? s.charAt(0) : null);
      if (!sym) return null;
      rest = s.slice(sym.length);
      var cm = rest.match(/^(\d+)/);
      if (cm && rest.charAt(cm[1].length) !== "(" && !/^[A-Z]/.test(rest.charAt(0))) {
        catCount = parseInt(cm[1], 10);
        rest = rest.slice(cm[1].length);
      } else if (cm && /^[A-Z(]/.test(rest.slice(cm[1].length))) {
        catCount = parseInt(cm[1], 10);
        rest = rest.slice(cm[1].length);
      }
      cat = { symbol: sym, name: ELEMENTS[sym].name, charge: 0, poly: false };
    }
    if (!rest) return null;
    var anCount = 1;
    var anSym = rest;
    var wrapped = rest.match(/^\((.+)\)(\d+)?$/);
    if (wrapped) {
      anSym = wrapped[1];
      anCount = wrapped[2] ? parseInt(wrapped[2], 10) : 1;
    } else {
      var poly = POLY_ANIONS.filter(function (ion) { return ion.charge < 0; }).sort(function (a, b) { return b.symbol.length - a.symbol.length; });
      var found = null;
      poly.forEach(function (ion) {
        if (found) return;
        if (rest === ion.symbol) found = { ion: ion, count: 1 };
        var mm = rest.match(new RegExp("^" + ion.symbol + "(\\d+)$"));
        if (mm) found = { ion: ion, count: parseInt(mm[1], 10) };
      });
      if (found) {
        anSym = found.ion.symbol;
        anCount = found.count;
        var anCharge = found.ion.charge;
        if (!cat.charge) cat.charge = Math.abs(anCharge) * anCount / catCount;
        return { cation: cat, anion: { symbol: anSym, name: found.ion.name, charge: anCharge, poly: true }, catCount: catCount, anCount: anCount };
      }
      var counts = parseFormula(rest);
      if (!counts) return null;
      var keys = Object.keys(counts);
      if (keys.length === 1 && MONO_ANION_CHARGE[keys[0]]) {
        anSym = keys[0];
        anCount = counts[keys[0]];
        var ch = MONO_ANION_CHARGE[keys[0]];
        if (!cat.charge) cat.charge = Math.abs(ch) * anCount / catCount;
        return { cation: cat, anion: { symbol: anSym, name: anSym, charge: ch, poly: false }, catCount: catCount, anCount: anCount };
      }
      return null;
    }
    var polyHit = POLY_ANIONS.filter(function (ion) { return ion.symbol === anSym; })[0];
    if (!polyHit) return null;
    if (!cat.charge) cat.charge = Math.abs(polyHit.charge) * anCount / catCount;
    return { cation: cat, anion: { symbol: anSym, name: polyHit.name, charge: polyHit.charge, poly: true }, catCount: catCount, anCount: anCount };
  }

  function anionDots(sym, charge) {
    var v = valenceOf(sym) + Math.abs(charge);
    return Math.round(v / 2);
  }

  function structureForIonSymbol(symbol, charge) {
    var hit = findLibrary(symbol + (charge > 0 ? "+" : "-") + (Math.abs(charge) > 1 ? String(Math.abs(charge)) : ""));
    if (!hit) hit = findLibrary(symbol);
    if (hit && hit.mol) {
      var mol = cloneMol(hit.mol);
      mol.brackets = true;
      mol.charge = charge;
      return mol;
    }
    var counts = parseFormula(symbol);
    if (!counts) return null;
    var gen = generateFromCounts(counts, charge);
    if (!gen) return null;
    gen.brackets = true;
    gen.charge = charge;
    return gen;
  }

  function vseprFor(mol) {
    if (!mol || !mol.atoms.length) return {};
    var best = 0;
    mol.atoms.forEach(function (atom, i) {
      if (neighbors(mol, i).length > neighbors(mol, best).length) best = i;
    });
    var groups = neighbors(mol, best).length + (mol.atoms[best].lone || 0);
    var bonds = neighbors(mol, best).length;
    var lone = mol.atoms[best].lone || 0;
    var geometry = "";
    var angle = "";
    if (groups === 2) { geometry = "linear"; angle = "180°"; }
    else if (groups === 3) {
      geometry = lone ? "bent" : "trigonal planar";
      angle = lone ? "about 120°" : "120°";
    } else if (groups === 4) {
      geometry = lone === 0 ? "tetrahedral" : lone === 1 ? "trigonal pyramidal" : "bent";
      angle = lone === 0 ? "109.5°" : lone === 1 ? "about 107°" : "about 104.5°";
    } else if (groups === 5) { geometry = "trigonal bipyramidal"; angle = "90° and 120°"; }
    else if (groups === 6) { geometry = "octahedral"; angle = "90°"; }
    return { geometry: geometry, angle: angle, central: mol.atoms[best].el, groups: groups, bonds: bonds };
  }

  function countPairs(mol) {
    var bonding = 0;
    var lone = 0;
    mol.bonds.forEach(function (bond) { bonding += bond.order; });
    mol.atoms.forEach(function (atom) { lone += atom.lone || 0; });
    return { bonding: bonding, lone: lone };
  }

  function formulaFromMol(mol) {
    var counts = {};
    mol.atoms.forEach(function (atom) { counts[atom.el] = (counts[atom.el] || 0) + 1; });
    var order = ["C", "H"];
    var keys = Object.keys(counts).sort(function (a, b) {
      var ia = order.indexOf(a); var ib = order.indexOf(b);
      if (ia !== -1 || ib !== -1) return (ia === -1 ? 99 : ia) - (ib === -1 ? 99 : ib);
      return a.localeCompare(b);
    });
    return keys.map(function (el) { return el + (counts[el] > 1 ? counts[el] : ""); }).join("");
  }

  function buildSteps(info) {
    var steps = [];
    if (info.kind === "element") {
      steps.push(cap(info.name) + " has " + info.valence + " valence electron" + (info.valence === 1 ? "" : "s") + ".");
      steps.push("Place one electron on each side of the symbol before pairing any side.");
      steps.push("The finished electron-dot symbol shows those " + info.valence + " valence electrons.");
      return steps;
    }
    if (info.kind === "ionic") {
      steps.push("This compound is ionic, so the Lewis diagram shows transferred electrons, not shared bonds.");
      steps.push("The cation is drawn in brackets with its positive charge and no leftover valence dots.");
      steps.push("The anion is drawn in brackets with a full valence shell and its negative charge.");
      return steps;
    }
    steps.push("Count the valence electrons: " + info.valenceElectrons + ".");
    steps.push("Draw the skeleton and connect the atoms with bonds.");
    steps.push("Place leftover electrons as lone pairs, then add multiple bonds if an atom still needs an octet.");
    if (info.resonance > 1) steps.push("This species has " + info.resonance + " resonance forms. The drawing shows one of them.");
    if (info.charge) steps.push("Put the finished ion in brackets and write the overall charge outside.");
    return steps;
  }

  function elementResult(rec, correction) {
    return {
      status: "found",
      source: "builtin",
      kind: "element",
      correction: correction || null,
      main: {
        name: rec.name,
        formula: rec.symbol,
        type: "element",
        z: rec.z,
        group: rec.group,
        period: rec.period,
        valence: rec.valence,
        note: cap(rec.name) + " is element " + rec.z + ". The Lewis symbol shows its " + rec.valence + " valence electron" + (rec.valence === 1 ? "" : "s") + "."
      }
    };
  }

  function packStructure(opts) {
    var mol = opts.mol;
    if (mol && !mol.keepLone) recomputeLoneAndCharge(mol);
    if (mol) {
      mol.atoms.forEach(function (atom, i) {
        if (atom.charge == null) atom.charge = valenceOf(atom.el) - (atom.lone || 0) * 2 - bondOrderSum(mol, i);
      });
      placeLonePairs(mol);
    }
    var pairs = mol ? countPairs(mol) : { bonding: 0, lone: 0 };
    if (!mol && opts.ionic && opts.ionic.pieces) {
      opts.ionic.pieces.forEach(function (piece) {
        if (piece.mol) {
          placeLonePairs(piece.mol);
          var part = countPairs(piece.mol);
          pairs.bonding += part.bonding;
          pairs.lone += part.lone;
        } else if (piece.anion) {
          pairs.lone += piece.lone || 0;
        }
      });
    }
    var shape = mol && opts.kind !== "ionic" ? vseprFor(mol) : {};
    var counts = mol ? parseFormula(formulaFromMol(mol).replace(/[+-].*$/, "")) : null;
    var valenceElectrons = opts.valenceElectrons;
    if (valenceElectrons == null && counts) valenceElectrons = valenceSum(counts, opts.charge || 0);
    var main = {
      name: opts.name,
      formula: opts.formula,
      type: opts.kind,
      note: opts.note || "",
      mol: mol,
      ionic: opts.ionic || null,
      geometry: opts.geometry || shape.geometry || "",
      angle: opts.angle || shape.angle || "",
      polar: opts.polar || "",
      resonance: opts.resonance || 1,
      valenceElectrons: valenceElectrons,
      bondingPairs: pairs.bonding,
      lonePairs: pairs.lone,
      charge: opts.charge || 0,
      steps: []
    };
    main.steps = buildSteps({
      kind: opts.kind,
      name: opts.name,
      valence: opts.valence,
      valenceElectrons: valenceElectrons,
      resonance: main.resonance,
      charge: main.charge
    });
    return {
      status: "found",
      source: opts.source || "builtin",
      kind: opts.kind,
      correction: opts.correction || null,
      main: main
    };
  }

  function ionicResult(parsed, name, formula, correction, source) {
    var pieces = [];
    var i;
    for (i = 0; i < parsed.catCount; i++) {
      if (parsed.cation.poly) {
        pieces.push({ mol: structureForIonSymbol(parsed.cation.symbol, parsed.cation.charge), charge: parsed.cation.charge, label: parsed.cation.symbol });
      } else {
        pieces.push({ cation: parsed.cation.symbol, charge: parsed.cation.charge });
      }
    }
    for (i = 0; i < parsed.anCount; i++) {
      if (parsed.anion.poly) {
        pieces.push({ mol: structureForIonSymbol(parsed.anion.symbol, parsed.anion.charge), charge: parsed.anion.charge, label: parsed.anion.symbol });
      } else {
        pieces.push({ anion: parsed.anion.symbol, charge: parsed.anion.charge, lone: anionDots(parsed.anion.symbol, parsed.anion.charge) });
      }
    }
    return packStructure({
      name: name || (parsed.cation.name + " " + parsed.anion.name),
      formula: formula,
      kind: "ionic",
      ionic: { parsed: parsed, pieces: pieces },
      correction: correction,
      source: source || "builtin",
      note: "Ionic compounds are drawn as separate ions in brackets, with the charges written outside."
    });
  }

  function fromLibraryHit(hit, correction, source) {
    var meta = hit.meta || {};
    var mol = cloneMol(hit.mol);
    return packStructure({
      name: meta.name,
      formula: meta.formula,
      kind: meta.kind || "covalent",
      mol: mol,
      geometry: meta.geometry,
      angle: meta.angle,
      polar: meta.polar,
      resonance: meta.resonance || 1,
      note: meta.note || "",
      charge: mol.charge || 0,
      correction: correction,
      source: source || "builtin"
    });
  }

  function lookupOffline(raw) {
    var text = String(raw == null ? "" : raw);
    if (!text.trim()) return { status: "empty" };

    var ionGuess = ionFromQuery(text);
    if (ionGuess && ionGuess.mol) {
      var ionCorr = null;
      if (ionGuess.meta && soften(text) !== ionGuess.meta.name && libKey(text) !== libKey(ionGuess.meta.formula) && libKey(text) !== libKey(ionGuess.meta.name)) {
        ionCorr = ionGuess.meta.name;
      }
      return fromLibraryHit(ionGuess, ionCorr);
    }
    if (ionGuess && ionGuess.counts) {
      var genIon = generateFromCounts(ionGuess.counts, ionGuess.charge);
      if (genIon) {
        genIon.brackets = true;
        genIon.charge = ionGuess.charge;
        return packStructure({
          name: ionGuess.name,
          formula: ionGuess.formula + chargeText(ionGuess.charge),
          kind: "ion",
          mol: genIon,
          charge: ionGuess.charge
        });
      }
    }
    if (typeof ionGuess === "string") {
      var libIon = findLibrary(ionGuess);
      if (libIon) return fromLibraryHit(libIon, soften(text) !== libIon.meta.name ? libIon.meta.name : null);
    }

    var mono = monatomicIon(text);
    if (mono) {
      var molIon = emptyMol();
      var lone = mono.charge < 0 ? anionDots(mono.element.symbol, mono.charge) : 0;
      addAtom(molIon, mono.element.symbol, 0, 0, { lone: lone, charge: mono.charge });
      molIon.keepLone = true;
      molIon.brackets = true;
      molIon.charge = mono.charge;
      return packStructure({
        name: mono.element.name + " ion",
        formula: mono.element.symbol + chargeText(mono.charge),
        kind: "ion",
        mol: molIon,
        charge: mono.charge,
        note: mono.charge > 0
          ? "A metal cation is drawn with no valence dots, because those electrons were lost."
          : "A monatomic anion is drawn with a full octet of dots."
      });
    }

    var el = elementFromQuery(text);
    var compact = fromUnicode(text).replace(/\s+/g, "");
    var isBareElement = el && (!/\d/.test(compact) || compact.toLowerCase() === el.symbol.toLowerCase()) && !parseChargeToken(text).charge;
    if (isBareElement && compact.length <= 20) {
      var corr = null;
      if (soften(text) !== el.name && compact.toLowerCase() !== el.symbol.toLowerCase()) corr = el.name;
      return elementResult(el, corr);
    }

    var lib = findLibrary(text);
    if (lib) {
      var correction = null;
      if (lib.meta && soften(text) !== lib.meta.name && libKey(text) !== libKey(lib.meta.formula)) correction = lib.meta.name;
      return fromLibraryHit(lib, correction);
    }

    var lookup = rootLookup();
    if (lookup) {
      var found = lookup.lookupOffline(text);
      if (found && found.status === "ambiguous") return found;
      if (found && found.status === "found" && found.main) {
        return fromCompound(found, text);
      }
      if (found && found.status === "notfound" && found.skipRemote && !found.remote) {
        /* Compound lookup treats bare elements as misses. Lewis lookup already handled those. */
      }
    }

    var charged = parseChargeToken(text);
    var formulaBody = charged.body.replace(/[^A-Za-z0-9()]/g, "");
    if (looksIonicFormula(formulaBody) && !charged.charge) {
      var ionic = parseIonic(formulaBody);
      if (ionic) return ionicResult(ionic, null, formulaBody, formulaBody !== fromUnicode(text).replace(/\s+/g, "") ? formulaBody : null, "rules");
    }
    var counts = parseFormula(formulaBody);
    if (counts && countsTotal(counts) > 1 && countsTotal(counts) <= 20) {
      var gen = generateFromCounts(counts, charged.charge);
      if (gen) {
        if (charged.charge) { gen.brackets = true; gen.charge = charged.charge; }
        return packStructure({
          name: formulaBody,
          formula: formulaBody + (charged.charge ? chargeText(charged.charge) : ""),
          kind: charged.charge ? "ion" : "covalent",
          mol: gen,
          charge: charged.charge,
          source: "rules"
        });
      }
    }

    var remote = remotePlan(text);
    return {
      status: "notfound",
      message: "Not found. Check the spelling and try again.",
      remote: remote
    };
  }

  function rootLookup() {
    if (typeof CompoundLookup !== "undefined") return CompoundLookup;
    if (typeof globalThis !== "undefined" && globalThis.CompoundLookup) return globalThis.CompoundLookup;
    return null;
  }

  function fromCompound(found, raw) {
    var formula = found.main.formula || "";
    var name = found.main.name || formula;
    var correction = found.correction || null;
    var lib = findLibrary(formula) || findLibrary(name);
    if (lib) return fromLibraryHit(lib, correction, found.source);
    if (found.main.type === "ionic" || looksIonicFormula(formula)) {
      var ionic = parseIonic(formula.replace(/[·•].*$/, ""));
      if (ionic) return ionicResult(ionic, name, formula, correction, found.source || "classroom");
    }
    var counts = parseFormula(formula.replace(/[·•].*$/, ""));
    if (counts && countsTotal(counts) <= 16 && found.main.type !== "organic") {
      var gen = generateFromCounts(counts, 0);
      if (gen) {
        return packStructure({
          name: name,
          formula: formula,
          kind: "covalent",
          mol: gen,
          correction: correction,
          source: found.source || "rules",
          note: found.main.note || ""
        });
      }
    }
    return {
      status: "needRemote",
      query: name || raw,
      name: name,
      formula: formula,
      correction: correction,
      note: found.main.note || ""
    };
  }

  function remotePlan(raw) {
    var lookup = rootLookup();
    if (lookup && lookup.lookupOffline) {
      var offline = lookup.lookupOffline(raw);
      if (offline && offline.remote) return offline.remote;
    }
    var soft = soften(raw);
    var cleaned = fromUnicode(raw).replace(/\s+/g, "");
    if (/\d/.test(cleaned) && /[A-Za-z]/.test(cleaned)) return { mode: "formula", query: cleaned };
    if (/[aeiou]/.test(soft) && soft.replace(/[^a-z]/g, "").length >= 4) return { mode: "name", query: soft };
    return { mode: "name", query: soft };
  }

  function fetchWithTimeout(url, ms) {
    var controller = typeof AbortController !== "undefined" ? new AbortController() : null;
    var timer = setTimeout(function () { if (controller) controller.abort(); }, ms);
    return fetch(url, controller ? { signal: controller.signal } : {}).then(function (res) {
      clearTimeout(timer);
      return res;
    }, function (err) {
      clearTimeout(timer);
      throw err;
    });
  }

  function molFromPubchem(record) {
    var atoms = record.atoms;
    var bonds = record.bonds || { aid1: [], aid2: [], order: [] };
    var coords = record.coords && record.coords[0];
    if (!atoms || !coords) return null;
    var idToIndex = {};
    var mol = emptyMol();
    var charges = {};
    (atoms.charge || []).forEach(function (row) { charges[row.aid] = row.value; });
    var xs = coords.conformers[0].x;
    var ys = coords.conformers[0].y;
    var i;
    for (i = 0; i < atoms.aid.length; i++) {
      var aid = atoms.aid[i];
      var el = Z_TO_SYMBOL[atoms.element[i]] || "X";
      idToIndex[aid] = mol.atoms.length;
      addAtom(mol, el, xs[i], -ys[i], { charge: charges[aid] || 0 });
      mol.atoms[mol.atoms.length - 1].z = 0;
    }
    for (i = 0; i < (bonds.aid1 || []).length; i++) {
      addBond(mol, idToIndex[bonds.aid1[i]], idToIndex[bonds.aid2[i]], bonds.order[i] || 1);
    }
    mol.atoms.forEach(function (atom, idx) {
      var v = valenceOf(atom.el);
      var b = bondOrderSum(mol, idx);
      var nonbonding = v - (atom.charge || 0) - b;
      atom.lone = Math.max(0, Math.round(nonbonding / 2));
    });
    mol.keepLone = true;
    mol.pubchem = true;
    placeLonePairs(mol);
    return mol;
  }

  function searchPubChem(raw, plan) {
    plan = plan || remotePlan(raw) || { mode: "name", query: soften(raw) };
    var query = plan.query || soften(raw);
    var cidUrl = plan.mode === "formula"
      ? "https://pubchem.ncbi.nlm.nih.gov/rest/pug/compound/fastformula/" + encodeURIComponent(query) + "/cids/JSON?MaxRecords=1"
      : "https://pubchem.ncbi.nlm.nih.gov/rest/pug/compound/name/" + encodeURIComponent(query) + "/cids/JSON";
    return fetchWithTimeout(cidUrl, 8000).then(function (res) {
      if (!res.ok) return { status: "notfound", message: "Not found. Check the spelling and try again." };
      return res.json().then(function (data) {
        var cid = data && data.IdentifierList && (data.IdentifierList.CID || data.IdentifierList.CIDs) && (data.IdentifierList.CID || data.IdentifierList.CIDs)[0];
        if (!cid) return { status: "notfound", message: "Not found. Check the spelling and try again." };
        var recUrl = "https://pubchem.ncbi.nlm.nih.gov/rest/pug/compound/cid/" + cid + "/record/JSON?record_type=2d";
        var rec3Url = "https://pubchem.ncbi.nlm.nih.gov/rest/pug/compound/cid/" + cid + "/record/JSON?record_type=3d";
        var propUrl = "https://pubchem.ncbi.nlm.nih.gov/rest/pug/compound/cid/" + cid + "/property/Title,IUPACName,MolecularFormula/JSON";
        return Promise.all([
          fetchWithTimeout(recUrl, 8000).then(function (r) { return r.ok ? r.json() : null; }),
          fetchWithTimeout(propUrl, 8000).then(function (r) { return r.ok ? r.json() : null; }),
          fetchWithTimeout(rec3Url, 8000).then(function (r) { return r.ok ? r.json() : null; }).catch(function () { return null; })
        ]).then(function (pair) {
          var record = pair[0] && pair[0].PC_Compounds && pair[0].PC_Compounds[0];
          var props = pair[1] && pair[1].PropertyTable && pair[1].PropertyTable.Properties && pair[1].PropertyTable.Properties[0];
          var record3 = pair[2] && pair[2].PC_Compounds && pair[2].PC_Compounds[0];
          if (!record) return { status: "notfound", message: "PubChem found a name, but the 2D structure could not be read." };
          var mol = molFromPubchem(record);
          if (!mol) return { status: "notfound", message: "PubChem found a name, but the 2D structure could not be read." };
          var name = (props && props.Title) || query;
          var formula = (props && props.MolecularFormula) || formulaFromMol(mol);
          var packed = packStructure({
            name: name,
            formula: formula,
            kind: "covalent",
            mol: mol,
            source: "pubchem",
            note: "This structure came from PubChem, a free chemistry database. Lone pairs were calculated from valence electrons, bonds, and formal charge.",
            correction: String(raw).trim() !== name ? name : null
          });
          packed.main.pubchem = true;
          var model3d = record3 ? molFromPubchem3d(record3) : null;
          if (model3d) {
            packed.main.model3d = model3d;
            packed.main.model3dNote = "3D coordinates came from PubChem.";
          } else {
            packed.main.model3d = modelFromCoords(mol, "pubchem2d");
            packed.main.model3dNote = "PubChem had no 3D conformer, so this model uses the flat 2D coordinates and can still be rotated.";
          }
          return packed;
        });
      });
    }).catch(function () {
      return {
        status: "notfound",
        offline: true,
        message: "Not found. Check the spelling and try again. The PubChem backup could not be reached, so only the classroom list was searched."
      };
    });
  }

  function svgEl(name, attrs) {
    var node = document.createElementNS("http://www.w3.org/2000/svg", name);
    Object.keys(attrs || {}).forEach(function (key) { node.setAttribute(key, attrs[key]); });
    return node;
  }

  function drawMol(svg, mol, ox, oy, scale, opts) {
    opts = opts || {};
    var showLone = opts.lone !== false;
    var showCharge = opts.charge !== false;
    var showCH = opts.explicitH !== false;
    var hideCarbonH = mol.pubchem && !showCH;
    var skip = {};
    if (hideCarbonH) {
      mol.atoms.forEach(function (atom, i) {
        if (atom.el !== "H") return;
        var nbs = neighbors(mol, i);
        if (nbs.length === 1 && mol.atoms[nbs[0].j].el === "C") skip[i] = true;
      });
    }
    mol.bonds.forEach(function (bond) {
      if (skip[bond.a] || skip[bond.b]) return;
      var a = mol.atoms[bond.a];
      var b = mol.atoms[bond.b];
      var x1 = ox + a.x * scale;
      var y1 = oy + a.y * scale;
      var x2 = ox + b.x * scale;
      var y2 = oy + b.y * scale;
      var dx = x2 - x1;
      var dy = y2 - y1;
      var len = Math.sqrt(dx * dx + dy * dy) || 1;
      var ux = dx / len;
      var uy = dy / len;
      var padA = (mol.pubchem && a.el === "C" && !showCH) ? 0 : 16;
      var padB = (mol.pubchem && b.el === "C" && !showCH) ? 0 : 16;
      x1 += ux * padA; y1 += uy * padA;
      x2 -= ux * padB; y2 -= uy * padB;
      var px = -uy;
      var py = ux;
      var offsets = bond.order === 1 ? [0] : bond.order === 2 ? [-3.2, 3.2] : [-5, 0, 5];
      offsets.forEach(function (off) {
        svg.appendChild(svgEl("line", {
          x1: x1 + px * off, y1: y1 + py * off, x2: x2 + px * off, y2: y2 + py * off,
          stroke: "#9ad4ff", "stroke-width": 2.8, "stroke-linecap": "round"
        }));
      });
    });
    mol.atoms.forEach(function (atom, i) {
      if (skip[i]) return;
      var x = ox + atom.x * scale;
      var y = oy + atom.y * scale;
      var label = atom.el;
      if (!(mol.pubchem && atom.el === "C" && !showCH)) {
        var text = svgEl("text", {
          x: x, y: y + 6, "text-anchor": "middle",
          fill: "#f4f7fb", "font-family": "Nunito, sans-serif", "font-size": 22, "font-weight": 800
        });
        text.textContent = label;
        svg.appendChild(text);
      }
      if (showLone && atom.lone) {
        var loneR = mol.pubchem ? 18 : 27;
        (atom.loneDirs || []).forEach(function (ang) {
          var cx = x + Math.cos(ang) * loneR;
          var cy = y + Math.sin(ang) * loneR;
          var px = -Math.sin(ang);
          var py = Math.cos(ang);
          svg.appendChild(svgEl("circle", { cx: cx + px * 3.4, cy: cy + py * 3.4, r: 2.6, fill: "#7dd3fc" }));
          svg.appendChild(svgEl("circle", { cx: cx - px * 3.4, cy: cy - py * 3.4, r: 2.6, fill: "#7dd3fc" }));
        });
      }
      if (showCharge && atom.charge) {
        var mark = atom.charge > 0 ? (atom.charge === 1 ? "+" : atom.charge + "+") : (atom.charge === -1 ? "−" : Math.abs(atom.charge) + "−");
        var cang = atom.chargeDir == null ? -Math.PI / 4 : atom.chargeDir;
        var chargeR = mol.pubchem ? 30 : 40;
        var ch = svgEl("text", {
          x: x + Math.cos(cang) * chargeR, y: y + Math.sin(cang) * chargeR + 4,
          "text-anchor": "middle", fill: "#b45309", "font-family": "Nunito, sans-serif", "font-size": 14, "font-weight": 800
        });
        ch.textContent = mark;
        svg.appendChild(ch);
      }
    });
  }

  function molBounds(mol, scale, opts) {
    var minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
    mol.atoms.forEach(function (atom) {
      minX = Math.min(minX, atom.x * scale - 52);
      maxX = Math.max(maxX, atom.x * scale + 52);
      minY = Math.min(minY, atom.y * scale - 52);
      maxY = Math.max(maxY, atom.y * scale + 52);
    });
    if (mol.brackets) {
      minX -= 18; maxX += 28; minY -= 10; maxY += 10;
    }
    return { minX: minX, minY: minY, maxX: maxX, maxY: maxY, w: maxX - minX, h: maxY - minY };
  }

  function drawBrackets(svg, x1, y1, x2, y2, charge) {
    var h = y2 - y1;
    svg.appendChild(svgEl("path", {
      d: "M" + (x1 + 10) + " " + y1 + " H" + x1 + " V" + y2 + " H" + (x1 + 10),
      fill: "none", stroke: "#f4f7fb", "stroke-width": 2.4
    }));
    svg.appendChild(svgEl("path", {
      d: "M" + (x2 - 10) + " " + y1 + " H" + x2 + " V" + y2 + " H" + (x2 - 10),
      fill: "none", stroke: "#f4f7fb", "stroke-width": 2.4
    }));
    if (charge) {
      var t = svgEl("text", {
        x: x2 + 6, y: y1 + 8, fill: "#f4f7fb", "font-family": "Nunito, sans-serif", "font-size": 16, "font-weight": 800
      });
      t.textContent = chargeText(charge);
      svg.appendChild(t);
    }
  }

  function renderElementSvg(rec) {
    var svg = svgEl("svg", { viewBox: "0 0 280 220", role: "img", "aria-label": "Lewis electron-dot symbol for " + rec.name });
    var cx = 140, cy = 110;
    var text = svgEl("text", {
      x: cx, y: cy + 10, "text-anchor": "middle", fill: "#f4f7fb",
      "font-family": "Nunito, sans-serif", "font-size": 42, "font-weight": 800
    });
    text.textContent = rec.symbol;
    svg.appendChild(text);
    var sides = [
      { x: 0, y: -1 }, { x: 1, y: 0 }, { x: 0, y: 1 }, { x: -1, y: 0 }
    ];
    var remaining = rec.valence;
    var placed = [0, 0, 0, 0];
    var s;
    for (s = 0; s < 4 && remaining; s++) { placed[s] = 1; remaining--; }
    for (s = 0; s < 4 && remaining; s++) { placed[s] = 2; remaining--; }
    var extraSide = 0;
    while (remaining > 0) {
      placed[extraSide % 4] += 1;
      extraSide++;
      remaining--;
    }
    placed.forEach(function (count, i) {
      if (!count) return;
      var dir = sides[i];
      var bx = cx + dir.x * 48;
      var by = cy + dir.y * 48;
      var px = -dir.y;
      var py = dir.x;
      if (count === 1) {
        svg.appendChild(svgEl("circle", { cx: bx, cy: by, r: 4.2, fill: "#7dd3fc" }));
      } else {
        var n;
        for (n = 0; n < count; n++) {
          var off = (n - (count - 1) / 2) * 10;
          svg.appendChild(svgEl("circle", { cx: bx + px * off, cy: by + py * off, r: 4.2, fill: "#7dd3fc" }));
        }
      }
    });
    return svg;
  }

  function renderMolSvg(mol, opts) {
    opts = opts || {};
    var scale = mol.pubchem ? 42 : 70;
    var b = molBounds(mol, scale, opts);
    var pad = 28;
    var width = Math.max(260, b.w + pad * 2);
    var height = Math.max(180, b.h + pad * 2);
    var svg = svgEl("svg", {
      viewBox: "0 0 " + width + " " + height,
      role: "img",
      "aria-label": "Lewis structure"
    });
    var ox = pad - b.minX;
    var oy = pad - b.minY;
    drawMol(svg, mol, ox, oy, scale, opts);
    if (mol.brackets) drawBrackets(svg, pad - 8, pad - 8, width - pad + 8, height - pad + 8, mol.charge);
    return svg;
  }

  function drawIonicPiece(svg, piece, x, y, w, h, opts) {
    if (piece.mol) {
      var b = molBounds(piece.mol, 58);
      drawMol(svg, piece.mol, x + w / 2 - (b.minX + b.maxX) / 2, y + h / 2 - (b.minY + b.maxY) / 2, 58, opts);
      drawBrackets(svg, x, y + 16, x + w, y + h - 16, piece.charge);
    } else if (piece.cation) {
      var t = svgEl("text", {
        x: x + w / 2, y: y + h / 2 + 8, "text-anchor": "middle", fill: "#f4f7fb",
        "font-family": "Nunito, sans-serif", "font-size": 28, "font-weight": 800
      });
      t.textContent = piece.cation;
      svg.appendChild(t);
      drawBrackets(svg, x, y + 22, x + w, y + h - 22, piece.charge);
    } else if (piece.anion) {
      var t2 = svgEl("text", {
        x: x + w / 2, y: y + h / 2 + 8, "text-anchor": "middle", fill: "#f4f7fb",
        "font-family": "Nunito, sans-serif", "font-size": 28, "font-weight": 800
      });
      t2.textContent = piece.anion;
      svg.appendChild(t2);
      if (opts.lone !== false) {
        var cx = x + w / 2, cy = y + h / 2;
        var spots = [[0, -32], [32, 0], [0, 32], [-32, 0]];
        var pairs = piece.lone || 4;
        spots.forEach(function (sp, si) {
          if (si >= pairs) return;
          svg.appendChild(svgEl("circle", { cx: cx + sp[0] - 3, cy: cy + sp[1], r: 2.6, fill: "#7dd3fc" }));
          svg.appendChild(svgEl("circle", { cx: cx + sp[0] + 3, cy: cy + sp[1], r: 2.6, fill: "#7dd3fc" }));
        });
      }
      drawBrackets(svg, x, y + 22, x + w, y + h - 22, piece.charge);
    }
  }

  function renderIonicSvg(ionic, opts) {
    var pieces = ionic.pieces || [];
    var widths = [];
    var heights = [];
    pieces.forEach(function (piece) {
      if (piece.mol) {
        var b = molBounds(piece.mol, 58);
        widths.push(Math.max(140, b.w + 56));
        heights.push(Math.max(180, b.h + 56));
      } else {
        widths.push(120);
        heights.push(150);
      }
    });
    var stacked = typeof window !== "undefined" && window.matchMedia && window.matchMedia("(max-width: 700px)").matches;
    var svg;
    if (stacked) {
      var width = 40;
      widths.forEach(function (w) { width = Math.max(width, w + 40); });
      var height = 16;
      heights.forEach(function (h) { height += h + 12; });
      svg = svgEl("svg", { viewBox: "0 0 " + width + " " + height, role: "img", "aria-label": "Ionic Lewis diagram" });
      var y = 12;
      pieces.forEach(function (piece, i) {
        var w = widths[i];
        drawIonicPiece(svg, piece, (width - w) / 2, y, w, heights[i], opts);
        y += heights[i] + 12;
      });
      return svg;
    }
    var total = 30;
    widths.forEach(function (w) { total += w + 16; });
    var rowH = 220;
    heights.forEach(function (h) { rowH = Math.max(rowH, h); });
    svg = svgEl("svg", { viewBox: "0 0 " + Math.max(320, total) + " " + rowH, role: "img", "aria-label": "Ionic Lewis diagram" });
    var x = 20;
    pieces.forEach(function (piece, i) {
      drawIonicPiece(svg, piece, x, 0, widths[i], rowH, opts);
      x += widths[i] + 16;
    });
    return svg;
  }

  function renderSvg(result, opts) {
    if (!result || result.status !== "found") return null;
    if (result.kind === "element") return renderElementSvg(ELEMENTS[result.main.formula]);
    if (result.kind === "ionic") return renderIonicSvg(result.main.ionic, opts);
    return renderMolSvg(result.main.mol, opts);
  }

  function sourceLabel(source) {
    if (source === "pubchem") return "from PubChem";
    if (source === "rules") return "built from Lewis rules";
    if (source === "classroom" || source === "list") return "from the classroom list";
    return "from the built-in list";
  }

  function typeLabel(kind) {
    if (kind === "element") return "Element";
    if (kind === "ionic") return "Ionic compound";
    if (kind === "ion") return "Polyatomic ion";
    if (kind === "covalent") return "Covalent molecule";
    return "";
  }

  function appendFormula(node, formula) {
    var text = String(formula || "");
    var i = 0;
    while (i < text.length) {
      var ch = text.charAt(i);
      if ((ch === "^" || ch === "+" || ch === "-" || ch === "−") && i > 0) {
        var rest = text.slice(i).replace("^", "");
        var sup = document.createElement("sup");
        sup.textContent = rest.replace("-", "−");
        node.appendChild(sup);
        break;
      }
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
  }


  var CPK = {
    H: "#f3f4f6", C: "#3f3f46", N: "#3050f8", O: "#e11d2e", S: "#e6c200", P: "#f97316",
    F: "#4ade80", Cl: "#22c55e", Br: "#9f1239", I: "#7e22ce",
    B: "#f0a3a3", Si: "#c2a36b", Se: "#c2410c", He: "#d1d5db", Ne: "#cbd5e1", Ar: "#cbd5e1"
  };
  var METAL_COLOR = {
    Li: "#c4b5fd", Na: "#b7c0c9", K: "#c4b5fd", Rb: "#b7c0c9", Cs: "#94a3b8",
    Be: "#8aa0a8", Mg: "#7f9aa3", Ca: "#6f8f99", Sr: "#6f8f99", Ba: "#5f7f8a",
    Fe: "#5f8f8a", Cu: "#b87333", Zn: "#9aa7b2", Ag: "#c0c7ce", Au: "#d4b45a", Al: "#a8b4be"
  };

  function atomColor(el) {
    if (CPK[el]) return CPK[el];
    if (METAL_COLOR[el]) return METAL_COLOR[el];
    if (METAL[el]) return "#94a3b8";
    return "#94a3b8";
  }

  function atomRadius(el) {
    if (el === "H") return 0.28;
    if (el === "C") return 0.42;
    if (el === "N" || el === "O") return 0.40;
    if (el === "F") return 0.38;
    if (el === "S" || el === "P" || el === "Cl") return 0.48;
    if (el === "Br" || el === "I") return 0.52;
    if (METAL[el]) return 0.50;
    return 0.44;
  }

  function hexToRgb(hex) {
    var h = String(hex || "#888888").replace("#", "");
    return {
      r: parseInt(h.slice(0, 2), 16),
      g: parseInt(h.slice(2, 4), 16),
      b: parseInt(h.slice(4, 6), 16)
    };
  }

  function shade(hex, amount) {
    var c = hexToRgb(hex);
    function ch(v) { return Math.max(0, Math.min(255, Math.round(v + amount))); }
    return "rgb(" + ch(c.r) + "," + ch(c.g) + "," + ch(c.b) + ")";
  }

  function labelInk(hex) {
    var c = hexToRgb(hex);
    var y = (c.r * 299 + c.g * 587 + c.b * 114) / 1000;
    return y > 160 ? "#142033" : "#ffffff";
  }

  function v3(x, y, z) { return { x: x, y: y, z: z }; }
  function vadd(a, b) { return v3(a.x + b.x, a.y + b.y, a.z + b.z); }
  function vsub(a, b) { return v3(a.x - b.x, a.y - b.y, a.z - b.z); }
  function vscale(a, s) { return v3(a.x * s, a.y * s, a.z * s); }
  function vdot(a, b) { return a.x * b.x + a.y * b.y + a.z * b.z; }
  function vcross(a, b) {
    return v3(a.y * b.z - a.z * b.y, a.z * b.x - a.x * b.z, a.x * b.y - a.y * b.x);
  }
  function vlen(a) { return Math.sqrt(vdot(a, a)) || 1e-8; }
  function vnorm(a) { var L = vlen(a); return v3(a.x / L, a.y / L, a.z / L); }

  function bondLength3(a, b, order) {
    if (a === "H" || b === "H") return 1.02;
    if (order >= 3) return 1.20;
    if (order === 2) return 1.28;
    return 1.46;
  }

  function idealDirs(steric) {
    var i, out = [];
    if (steric <= 1) return [v3(1, 0, 0)];
    if (steric === 2) return [v3(1, 0, 0), v3(-1, 0, 0)];
    if (steric === 3) {
      for (i = 0; i < 3; i++) {
        var a = -Math.PI / 2 + i * 2 * Math.PI / 3;
        out.push(v3(Math.cos(a), Math.sin(a), 0));
      }
      return out;
    }
    if (steric === 4) {
      var t = 1 / Math.sqrt(3);
      return [v3(t, t, t), v3(t, -t, -t), v3(-t, t, -t), v3(-t, -t, t)];
    }
    if (steric === 5) {
      out = [v3(0, 0, 1), v3(0, 0, -1)];
      for (i = 0; i < 3; i++) {
        var e = i * 2 * Math.PI / 3;
        out.push(v3(Math.cos(e), Math.sin(e), 0));
      }
      return out;
    }
    return [v3(1, 0, 0), v3(-1, 0, 0), v3(0, 1, 0), v3(0, -1, 0), v3(0, 0, 1), v3(0, 0, -1)];
  }

  function rotateOnto(from, to) {
    var f = vnorm(from);
    var t = vnorm(to);
    var axis = vcross(f, t);
    var c = vdot(f, t);
    var s = vlen(axis);
    if (s < 1e-6) {
      if (c > 0) return function (p) { return p; };
      var helper = Math.abs(f.x) < 0.9 ? v3(1, 0, 0) : v3(0, 1, 0);
      axis = vnorm(vcross(f, helper));
      return function (p) {
        return vsub(vscale(axis, 2 * vdot(axis, p)), p);
      };
    }
    axis = vnorm(axis);
    return function (p) {
      var term1 = vscale(p, c);
      var term2 = vscale(vcross(axis, p), s);
      var term3 = vscale(axis, vdot(axis, p) * (1 - c));
      return vadd(vadd(term1, term2), term3);
    };
  }

  function twistAround(axis, angle) {
    var u = vnorm(axis);
    var c = Math.cos(angle);
    var s = Math.sin(angle);
    return function (p) {
      var term1 = vscale(p, c);
      var term2 = vscale(vcross(u, p), s);
      var term3 = vscale(u, vdot(u, p) * (1 - c));
      return vadd(vadd(term1, term2), term3);
    };
  }

  function cloneModel(model) {
    return {
      atoms: (model.atoms || []).map(function (a) {
        return {
          el: a.el, x: a.x, y: a.y, z: a.z, charge: a.charge || 0,
          r: a.r || atomRadius(a.el), ionLabel: !!a.ionLabel
        };
      }),
      bonds: (model.bonds || []).map(function (b) { return { a: b.a, b: b.b, order: b.order || 1 }; }),
      links: (model.links || []).map(function (b) { return { a: b.a, b: b.b }; }),
      electrons: (model.electrons || []).map(function (e) { return { x: e.x, y: e.y, z: e.z }; }),
      lattice: model.lattice || "",
      charges: (model.charges || []).map(function (c) { return { x: c.x, y: c.y, z: c.z, text: c.text }; }),
      source: model.source || "vsepr",
      note: model.note || ""
    };
  }

  function centerModel(model) {
    if (!model.atoms.length) return model;
    var cx = 0, cy = 0, cz = 0;
    model.atoms.forEach(function (a) { cx += a.x; cy += a.y; cz += a.z; });
    cx /= model.atoms.length; cy /= model.atoms.length; cz /= model.atoms.length;
    function shift(p) { p.x -= cx; p.y -= cy; p.z -= cz; }
    model.atoms.forEach(shift);
    (model.electrons || []).forEach(shift);
    (model.charges || []).forEach(shift);
    return model;
  }

  function modelFromCoords(mol, source) {
    var model = { atoms: [], bonds: [], electrons: [], charges: [], source: source || "coords", note: "" };
    mol.atoms.forEach(function (atom) {
      model.atoms.push({
        el: atom.el,
        x: atom.x,
        y: atom.y,
        z: atom.z || 0,
        charge: atom.charge || 0,
        r: atomRadius(atom.el)
      });
    });
    mol.bonds.forEach(function (bond) {
      model.bonds.push({ a: bond.a, b: bond.b, order: bond.order || 1 });
    });
    if (mol.brackets && mol.charge) {
      var maxX = -Infinity;
      model.atoms.forEach(function (a) { if (a.x > maxX) maxX = a.x; });
      model.charges.push({ x: maxX + 0.85, y: 0.75, z: 0.2, text: chargeMark(mol.charge) });
    }
    return centerModel(model);
  }

  function relaxBonds(mol, pos, placed) {
    var iter, i;
    for (iter = 0; iter < 70; iter++) {
      mol.bonds.forEach(function (bond) {
        if (!placed[bond.a] || !placed[bond.b]) return;
        var a = pos[bond.a];
        var b = pos[bond.b];
        var d = vsub(b, a);
        var L = vlen(d);
        var target = bondLength3(mol.atoms[bond.a].el, mol.atoms[bond.b].el, bond.order);
        var diff = (L - target) / L * 0.45;
        var move = vscale(d, diff);
        pos[bond.a] = vadd(a, move);
        pos[bond.b] = vsub(b, move);
      });
    }
  }

  function setPairAngle(pos, c, i, j, degrees) {
    var center = pos[c];
    var va = vsub(pos[i], center);
    var vb = vsub(pos[j], center);
    var la = vlen(va);
    var lb = vlen(vb);
    var axis = vcross(va, vb);
    if (vlen(axis) < 1e-5) axis = v3(0, 0, 1);
    var current = Math.acos(Math.max(-1, Math.min(1, vdot(vnorm(va), vnorm(vb)))));
    var target = degrees * Math.PI / 180;
    var rot = twistAround(axis, -(target - current) / 2);
    var rot2 = twistAround(axis, (target - current) / 2);
    pos[i] = vadd(center, vscale(vnorm(rot(va)), la));
    pos[j] = vadd(center, vscale(vnorm(rot2(vb)), lb));
  }

  function applyClassroomAngles(mol, pos) {
    mol.atoms.forEach(function (atom, i) {
      var nbs = neighbors(mol, i);
      var lone = atom.lone || 0;
      if (nbs.length === 2 && lone === 2) {
        setPairAngle(pos, i, nbs[0].j, nbs[1].j, atom.el === "S" ? 92 : 104.5);
      } else if (nbs.length === 3 && lone === 1) {
        var pass;
        for (pass = 0; pass < 4; pass++) {
          setPairAngle(pos, i, nbs[0].j, nbs[1].j, 107);
          setPairAngle(pos, i, nbs[1].j, nbs[2].j, 107);
          setPairAngle(pos, i, nbs[2].j, nbs[0].j, 107);
        }
      }
    });
  }

  function buildMol3D(mol) {
    if (!mol || !mol.atoms.length) return { atoms: [], bonds: [], electrons: [], charges: [], source: "vsepr" };
    if (mol.pubchem && mol.atoms.some(function (atom) { return atom.z; })) {
      return modelFromCoords(mol, mol.coordSource || "pubchem3d");
    }
    var n = mol.atoms.length;
    var pos = new Array(n);
    var placed = new Array(n);
    var i;
    for (i = 0; i < n; i++) placed[i] = false;

    var root = 0;
    mol.atoms.forEach(function (atom, idx) {
      var score = neighbors(mol, idx).length * 10 + (atom.el === "H" ? 0 : 3);
      var best = neighbors(mol, root).length * 10 + (mol.atoms[root].el === "H" ? 0 : 3);
      if (score > best) root = idx;
    });
    pos[root] = v3(0, 0, 0);
    placed[root] = true;
    var queue = [root];

    function placeAround(atomIndex) {
      var nbs = neighbors(mol, atomIndex);
      var known = [];
      var unknown = [];
      nbs.forEach(function (nb) {
        if (placed[nb.j]) known.push(nb);
        else unknown.push(nb);
      });
      if (!unknown.length) return;
      var steric = Math.max(nbs.length + (mol.atoms[atomIndex].lone || 0), nbs.length, 1);
      if (steric > 6) steric = 6;
      var slots = idealDirs(steric).map(function (d) { return v3(d.x, d.y, d.z); });
      var used = [];
      if (known.length) {
        var toKnown = vnorm(vsub(pos[known[0].j], pos[atomIndex]));
        var align = rotateOnto(slots[0], toKnown);
        slots = slots.map(align);
        if (known.length === 1 && steric >= 3) {
          var spin = twistAround(toKnown, (atomIndex % 5) * 0.7 + 0.35);
          slots = slots.map(spin);
        }
        known.forEach(function (nb) {
          var dir = vnorm(vsub(pos[nb.j], pos[atomIndex]));
          var best = -1;
          var bestDot = -2;
          slots.forEach(function (slot, si) {
            if (used[si]) return;
            var d = vdot(slot, dir);
            if (d > bestDot) { bestDot = d; best = si; }
          });
          if (best >= 0) used[best] = true;
        });
      }
      unknown.forEach(function (nb, ui) {
        var slotIndex = -1;
        var s;
        for (s = 0; s < slots.length; s++) {
          if (!used[s]) { slotIndex = s; break; }
        }
        if (slotIndex < 0) slotIndex = ui % slots.length;
        used[slotIndex] = true;
        var dir = slots[slotIndex] || v3(1, 0, 0);
        var len = bondLength3(mol.atoms[atomIndex].el, mol.atoms[nb.j].el, nb.order);
        pos[nb.j] = vadd(pos[atomIndex], vscale(vnorm(dir), len));
        placed[nb.j] = true;
        queue.push(nb.j);
      });
    }

    while (queue.length) placeAround(queue.shift());
    for (i = 0; i < n; i++) {
      if (!placed[i]) {
        pos[i] = v3(i * 1.6, 2.2, 0);
        placed[i] = true;
        queue.push(i);
        while (queue.length) placeAround(queue.shift());
      }
    }
    relaxBonds(mol, pos, placed);
    var maxSteric = 0;
    mol.atoms.forEach(function (atom, idx) {
      maxSteric = Math.max(maxSteric, neighbors(mol, idx).length + (atom.lone || 0));
    });
    if (maxSteric <= 3) {
      for (i = 0; i < n; i++) pos[i].z = 0;
      relaxBonds(mol, pos, placed);
      for (i = 0; i < n; i++) pos[i].z = 0;
    }
    applyClassroomAngles(mol, pos);
    mol.atoms.forEach(function (atom, idx) {
      var nbs = neighbors(mol, idx);
      if (nbs.length !== 1) return;
      var host = nbs[0].j;
      var d = vsub(pos[idx], pos[host]);
      var L = vlen(d);
      var target = bondLength3(atom.el, mol.atoms[host].el, nbs[0].order);
      pos[idx] = vadd(pos[host], vscale(d, target / L));
    });

    var model = { atoms: [], bonds: [], electrons: [], charges: [], source: "vsepr", note: "" };
    mol.atoms.forEach(function (atom, idx) {
      model.atoms.push({
        el: atom.el, x: pos[idx].x, y: pos[idx].y, z: pos[idx].z,
        charge: atom.charge || 0, r: atomRadius(atom.el)
      });
    });
    mol.bonds.forEach(function (bond) {
      model.bonds.push({ a: bond.a, b: bond.b, order: bond.order || 1 });
    });
    if (mol.brackets && mol.charge) {
      var maxX = -Infinity, maxY = -Infinity;
      model.atoms.forEach(function (a) {
        if (a.x > maxX) maxX = a.x;
        if (a.y > maxY) maxY = a.y;
      });
      model.charges.push({ x: maxX + 0.7, y: maxY + 0.45, z: 0.25, text: chargeMark(mol.charge) });
    }
    return centerModel(model);
  }

  function elementElectrons(valence) {
    var sites = idealDirs(valence <= 2 ? 2 : valence <= 4 ? 4 : valence <= 6 ? 6 : 8);
    if (valence === 1) sites = [v3(0, 1, 0)];
    var electrons = [];
    var i;
    if (valence <= 4) {
      for (i = 0; i < valence; i++) {
        var d = vnorm(sites[i % sites.length]);
        electrons.push(vscale(d, 1.15));
      }
    } else {
      var pairs = Math.floor(valence / 2);
      var single = valence % 2;
      for (i = 0; i < pairs; i++) {
        var dir = vnorm(sites[i % sites.length]);
        var side = vnorm(vcross(dir, Math.abs(dir.y) < 0.9 ? v3(0, 1, 0) : v3(1, 0, 0)));
        electrons.push(vadd(vscale(dir, 1.15), vscale(side, 0.12)));
        electrons.push(vadd(vscale(dir, 1.15), vscale(side, -0.12)));
      }
      if (single) electrons.push(vscale(vnorm(sites[pairs % sites.length]), 1.15));
    }
    return electrons;
  }

  function buildElement3D(rec) {
    var model = {
      atoms: [{ el: rec.symbol, x: 0, y: 0, z: 0, charge: 0, r: 0.72 }],
      bonds: [],
      electrons: elementElectrons(rec.valence),
      charges: [],
      source: "element",
      note: "Valence electrons are shown around the atom so you can spin the model and count them."
    };
    return model;
  }

  function shiftModel(model, dx, dy, dz) {
    function move(p) { p.x += dx; p.y += dy; p.z += dz; }
    model.atoms.forEach(move);
    (model.electrons || []).forEach(move);
    (model.charges || []).forEach(move);
    return model;
  }

  function appendModel(dest, src) {
    var base = dest.atoms.length;
    src.atoms.forEach(function (a) { dest.atoms.push(a); });
    src.bonds.forEach(function (b) { dest.bonds.push({ a: b.a + base, b: b.b + base, order: b.order }); });
    (src.links || []).forEach(function (b) { dest.links.push({ a: b.a + base, b: b.b + base }); });
    (src.electrons || []).forEach(function (e) { dest.electrons.push(e); });
    (src.charges || []).forEach(function (c) { dest.charges.push(c); });
  }

  var ION_DISPLAY_R = {
    Li: 0.24, Na: 0.28, K: 0.36, Rb: 0.40, Cs: 0.44,
    Be: 0.20, Mg: 0.24, Ca: 0.30, Sr: 0.34, Ba: 0.38,
    Al: 0.24, Fe: 0.26, Cu: 0.26, Zn: 0.26, Ag: 0.32,
    F: 0.38, Cl: 0.44, Br: 0.48, I: 0.54,
    O: 0.40, S: 0.46, N: 0.40, H: 0.34
  };

  function ionDisplayRadius(sym) {
    return ION_DISPLAY_R[sym] || Math.max(0.32, atomRadius(sym));
  }

  function monoIonModel(symbol, charge) {
    return {
      atoms: [{
        el: symbol, x: 0, y: 0, z: 0, charge: charge,
        r: Math.max(0.46, ionDisplayRadius(symbol) + 0.14), ionLabel: true
      }],
      bonds: [],
      links: [],
      electrons: [],
      charges: [],
      source: "ionic",
      note: ""
    };
  }

  function addLatticeIon(model, el, x, y, z, charge) {
    model.atoms.push({
      el: el, x: x, y: y, z: z, charge: charge,
      r: ionDisplayRadius(el), ionLabel: true
    });
    return model.atoms.length - 1;
  }

  function connectNearestOpposite(model) {
    var i, j;
    model.links = [];
    for (i = 0; i < model.atoms.length; i++) {
      for (j = i + 1; j < model.atoms.length; j++) {
        var a = model.atoms[i];
        var b = model.atoms[j];
        if ((a.charge > 0) === (b.charge > 0)) continue;
        var dx = a.x - b.x, dy = a.y - b.y, dz = a.z - b.z;
        var dist = Math.sqrt(dx * dx + dy * dy + dz * dz);
        var limit = a.r + b.r + 0.72;
        if (dist <= limit) model.links.push({ a: i, b: j });
      }
    }
  }

  function rockSaltModel(cation, anion, catCharge, anCharge) {
    var model = {
      atoms: [], bonds: [], links: [], electrons: [], charges: [], source: "ionic",
      lattice: "rocksalt",
      note: "A small piece of the ionic crystal. Dashed lines mark attractions between neighboring opposite ions, not covalent bonds."
    };
    var step = ionDisplayRadius(cation) + ionDisplayRadius(anion) + 0.46;
    var i, j, k;
    for (i = 0; i < 2; i++) {
      for (j = 0; j < 2; j++) {
        for (k = 0; k < 2; k++) {
          var cationSite = (i + j + k) % 2 === 0;
          addLatticeIon(
            model,
            cationSite ? cation : anion,
            (i - 0.5) * step, (j - 0.5) * step, (k - 0.5) * step,
            cationSite ? catCharge : anCharge
          );
        }
      }
    }
    connectNearestOpposite(model);
    return centerModel(model);
  }

  function compactUnevenSalt(cation, anion, catCharge, anCharge, cationCount, anionCount) {
    var model = {
      atoms: [], bonds: [], links: [], electrons: [], charges: [], source: "ionic",
      lattice: "uneven",
      note: "A small piece of the ionic crystal. Dashed lines mark attractions between neighboring opposite ions, not covalent bonds."
    };
    var nn = ionDisplayRadius(cation) + ionDisplayRadius(anion) + 0.34;
    var moreAnions = anionCount > cationCount;
    var pairEl = moreAnions ? cation : anion;
    var pairCharge = moreAnions ? catCharge : anCharge;
    var ringEl = moreAnions ? anion : cation;
    var ringCharge = moreAnions ? anCharge : catCharge;
    addLatticeIon(model, pairEl, 0, nn * 0.48, 0, pairCharge);
    addLatticeIon(model, pairEl, 0, -nn * 0.48, 0, pairCharge);
    addLatticeIon(model, ringEl, nn * 0.64, 0, nn * 0.64, ringCharge);
    addLatticeIon(model, ringEl, nn * 0.64, 0, -nn * 0.64, ringCharge);
    addLatticeIon(model, ringEl, -nn * 0.64, 0, nn * 0.64, ringCharge);
    addLatticeIon(model, ringEl, -nn * 0.64, 0, -nn * 0.64, ringCharge);
    connectNearestOpposite(model);
    return centerModel(model);
  }

  function buildIonic3D(ionic) {
    var parsed = ionic && ionic.parsed;
    var pieces = (ionic && ionic.pieces) || [];
    if (parsed && !parsed.cation.poly && !parsed.anion.poly) {
      if (parsed.catCount === parsed.anCount) {
        return rockSaltModel(parsed.cation.symbol, parsed.anion.symbol, parsed.cation.charge, parsed.anion.charge);
      }
      return compactUnevenSalt(
        parsed.cation.symbol, parsed.anion.symbol,
        parsed.cation.charge, parsed.anion.charge,
        parsed.catCount, parsed.anCount
      );
    }
    var model = {
      atoms: [], bonds: [], links: [], electrons: [], charges: [], source: "ionic",
      note: "Ions are shown as separate pieces. The dotted line marks the attraction between opposite ions."
    };
    var x = 0;
    var anchors = [];
    pieces.forEach(function (piece, idx) {
      var part;
      if (piece.mol) {
        part = buildMol3D(piece.mol);
        part.charges = [];
        if (piece.charge) {
          var maxX = -Infinity, minY = Infinity, maxY = -Infinity;
          part.atoms.forEach(function (a) {
            if (a.x > maxX) maxX = a.x;
            if (a.y < minY) minY = a.y;
            if (a.y > maxY) maxY = a.y;
          });
          part.charges = [{
            x: maxX + 0.50,
            y: (minY + maxY) / 2 + 0.58,
            z: 0.22,
            text: chargeText(piece.charge)
          }];
        }
      } else if (piece.cation) part = monoIonModel(piece.cation, piece.charge);
      else part = monoIonModel(piece.anion, piece.charge);
      var minX = Infinity, maxXb = -Infinity;
      part.atoms.forEach(function (a) {
        minX = Math.min(minX, a.x - a.r);
        maxXb = Math.max(maxXb, a.x + a.r);
      });
      if (!isFinite(minX)) { minX = -0.5; maxXb = 0.5; }
      var width = maxXb - minX;
      shiftModel(part, x - minX, 0, 0);
      var base = model.atoms.length;
      appendModel(model, part);
      var anchor = base;
      var best = -Infinity;
      part.atoms.forEach(function (a, ai) {
        if (a.x > best) { best = a.x; anchor = base + ai; }
      });
      anchors.push({ index: anchor, charge: piece.charge || (piece.mol && piece.mol.charge) || 0, poly: !!piece.mol });
      x += width + 0.88;
    });
    var p, q;
    for (p = 0; p < anchors.length; p++) {
      for (q = p + 1; q < anchors.length; q++) {
        if (!anchors[p].charge || !anchors[q].charge) continue;
        if ((anchors[p].charge > 0) === (anchors[q].charge > 0)) continue;
        if (!anchors[p].poly && !anchors[q].poly) continue;
        model.links.push({ a: anchors[p].index, b: anchors[q].index });
      }
    }
    return centerModel(model);
  }

  function buildResult3D(result) {
    if (!result || result.status !== "found") return null;
    if (result.kind === "element") return buildElement3D(ELEMENTS[result.main.formula]);
    if (result.kind === "ionic") return buildIonic3D(result.main.ionic);
    if (result.main.model3d) return cloneModel(result.main.model3d);
    if (result.main.mol) return buildMol3D(result.main.mol);
    return null;
  }

  function molFromPubchem3d(record) {
    var atoms = record.atoms;
    var bonds = record.bonds || { aid1: [], aid2: [], order: [] };
    var coords = record.coords && record.coords[0];
    if (!atoms || !coords || !coords.conformers || !coords.conformers[0]) return null;
    var conf = coords.conformers[0];
    if (!conf.z || !conf.z.length) return null;
    var mol = emptyMol();
    var idToIndex = {};
    var charges = {};
    (atoms.charge || []).forEach(function (row) { charges[row.aid] = row.value; });
    var i;
    for (i = 0; i < atoms.aid.length; i++) {
      idToIndex[atoms.aid[i]] = mol.atoms.length;
      addAtom(mol, Z_TO_SYMBOL[atoms.element[i]] || "X", conf.x[i], conf.y[i], { charge: charges[atoms.aid[i]] || 0 });
      mol.atoms[mol.atoms.length - 1].z = conf.z[i];
    }
    for (i = 0; i < (bonds.aid1 || []).length; i++) {
      addBond(mol, idToIndex[bonds.aid1[i]], idToIndex[bonds.aid2[i]], bonds.order[i] || 1);
    }
    mol.pubchem = true;
    mol.coordSource = "pubchem3d";
    return modelFromCoords(mol, "pubchem3d");
  }

  function createViewer3D(canvas, model, options) {
    options = options || {};
    var state = {
      yaw: 0.7,
      pitch: 0.42,
      zoom: 1,
      auto: !!options.auto,
      labels: options.labels !== false,
      dragging: false
    };

    function scoreView(yaw, pitch) {
      var cy = Math.cos(yaw), sy = Math.sin(yaw);
      var cp = Math.cos(pitch), sp = Math.sin(pitch);
      var pts = model.atoms.map(function (atom) {
        var x1 = atom.x * cy + atom.z * sy;
        var z1 = -atom.x * sy + atom.z * cy;
        var y2 = atom.y * cp - z1 * sp;
        return { x: x1, y: y2, r: atom.r };
      });
      var score = 0;
      var i, j;
      for (i = 0; i < pts.length; i++) {
        for (j = i + 1; j < pts.length; j++) {
          var dx = pts[i].x - pts[j].x;
          var dy = pts[i].y - pts[j].y;
          var dist = Math.sqrt(dx * dx + dy * dy);
          var need = (pts[i].r + pts[j].r) * 0.92;
          score += dist;
          if (dist < need) score -= (need - dist) * 8;
        }
      }
      return score;
    }

    (function pickView() {
      var best = { yaw: state.yaw, pitch: state.pitch, score: -Infinity };
      var yi, pi;
      for (yi = 0; yi < 12; yi++) {
        for (pi = 0; pi < 7; pi++) {
          var yaw = yi * Math.PI / 6;
          var pitch = -0.9 + pi * 0.3;
          var score = scoreView(yaw, pitch);
          if (score > best.score) best = { yaw: yaw, pitch: pitch, score: score };
        }
      }
      state.yaw = best.yaw;
      state.pitch = best.pitch;
      if (model.lattice === "rocksalt") {
        var bestLattice = { yaw: 0.35, pitch: 0.50, score: -Infinity };
        var ly, lp, ai, aj;
        for (ly = 0; ly < 36; ly++) {
          for (lp = 0; lp < 17; lp++) {
            var lyaw = ly * Math.PI / 18;
            var lpitch = -0.64 + lp * 0.08;
            var lcy = Math.cos(lyaw), lsy = Math.sin(lyaw);
            var lcp = Math.cos(lpitch), lsp = Math.sin(lpitch);
            var lpts = model.atoms.map(function (atom) {
              var x1 = atom.x * lcy + atom.z * lsy;
              var z1 = -atom.x * lsy + atom.z * lcy;
              return {
                x: x1,
                y: atom.y * lcp - z1 * lsp,
                z: atom.y * lsp + z1 * lcp,
                r: atom.r
              };
            });
            var minCenter = Infinity, clearance = Infinity, minGap = Infinity;
            for (ai = 0; ai < lpts.length; ai++) {
              for (aj = 0; aj < lpts.length; aj++) {
                if (ai === aj) continue;
                var ldx = lpts[ai].x - lpts[aj].x;
                var ldy = lpts[ai].y - lpts[aj].y;
                var ldist = Math.sqrt(ldx * ldx + ldy * ldy);
                if (aj > ai && ldist < minCenter) minCenter = ldist;
                if (lpts[aj].z < lpts[ai].z - 0.01) {
                  clearance = Math.min(clearance, ldist - lpts[aj].r);
                }
                if (aj > ai) {
                  var edge = Math.sqrt(
                    Math.pow(model.atoms[ai].x - model.atoms[aj].x, 2) +
                    Math.pow(model.atoms[ai].y - model.atoms[aj].y, 2) +
                    Math.pow(model.atoms[ai].z - model.atoms[aj].z, 2)
                  );
                  if (edge < (lpts[ai].r + lpts[aj].r + 0.58)) {
                    minGap = Math.min(minGap, ldist - lpts[ai].r - lpts[aj].r);
                  }
                }
              }
            }
            var lscore = clearance * 30 + Math.min(minGap, 0.16) * 12 + minCenter * 2 - Math.abs(Math.abs(lpitch) - 0.48) * 1.5;
            if (lscore > bestLattice.score) bestLattice = { yaw: lyaw, pitch: lpitch, score: lscore };
          }
        }
        state.yaw = bestLattice.yaw;
        state.pitch = bestLattice.pitch;
      }
      state.homeYaw = state.yaw;
      state.homePitch = state.pitch;
    })();
    var raf = 0;
    var alive = true;
    var pointers = {};
    var lastPinch = 0;
    var lockedScroll = null;

    function resize() {
      var rect = canvas.getBoundingClientRect();
      var dpr = Math.min(window.devicePixelRatio || 1, 2);
      var w = Math.max(280, Math.round(rect.width));
      var h = Math.max(260, Math.round(rect.height));
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      var ctx = canvas.getContext("2d");
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      return { ctx: ctx, w: w, h: h };
    }

    function project(p, view) {
      var cy = Math.cos(state.yaw), sy = Math.sin(state.yaw);
      var x1 = p.x * cy + p.z * sy;
      var z1 = -p.x * sy + p.z * cy;
      var cp = Math.cos(state.pitch), sp = Math.sin(state.pitch);
      var y2 = p.y * cp - z1 * sp;
      var z2 = p.y * sp + z1 * cp;
      var persp = 7.5 / (7.5 + z2);
      return {
        x: view.w / 2 + x1 * view.scale * persp,
        y: view.h / 2 - y2 * view.scale * persp,
        z: z2,
        s: persp
      };
    }

    function drawSphere(ctx, x, y, r, color) {
      var g = ctx.createRadialGradient(x - r * 0.35, y - r * 0.38, r * 0.12, x, y, r);
      g.addColorStop(0, "#ffffff");
      g.addColorStop(0.18, shade(color, 40));
      g.addColorStop(0.62, color);
      g.addColorStop(1, shade(color, -55));
      ctx.save();
      ctx.shadowColor = color;
      ctx.shadowBlur = 14;
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fillStyle = g;
      ctx.fill();
      ctx.restore();
      ctx.beginPath();
      ctx.arc(x - r * 0.28, y - r * 0.32, Math.max(1.4, r * 0.16), 0, Math.PI * 2);
      ctx.fillStyle = "rgba(255,255,255,0.72)";
      ctx.fill();
    }

    function drawTube(ctx, a, b, radius, color) {
      var dx = b.x - a.x;
      var dy = b.y - a.y;
      var len = Math.sqrt(dx * dx + dy * dy) || 1;
      var px = -dy / len * radius;
      var py = dx / len * radius;
      ctx.beginPath();
      ctx.moveTo(a.x + px, a.y + py);
      ctx.lineTo(b.x + px, b.y + py);
      ctx.arc(b.x, b.y, radius, Math.atan2(py, px), Math.atan2(-py, -px));
      ctx.lineTo(a.x - px, a.y - py);
      ctx.arc(a.x, a.y, radius, Math.atan2(-py, -px), Math.atan2(py, px));
      ctx.closePath();
      var grad = ctx.createLinearGradient(a.x + px, a.y + py, a.x - px, a.y - py);
      grad.addColorStop(0, shade(color, 50));
      grad.addColorStop(0.45, color);
      grad.addColorStop(1, shade(color, -45));
      ctx.fillStyle = grad;
      ctx.fill();
    }

    function draw() {
      if (!alive) return;
      var view = resize();
      var ctx = view.ctx;
      ctx.clearRect(0, 0, view.w, view.h);
      var stage = ctx.createRadialGradient(view.w * 0.5, view.h * 0.35, 12, view.w * 0.5, view.h * 0.5, Math.max(view.w, view.h) * 0.75);
      stage.addColorStop(0, "#16345c");
      stage.addColorStop(0.52, "#0b1730");
      stage.addColorStop(1, "#05070c");
      ctx.fillStyle = stage;
      ctx.fillRect(0, 0, view.w, view.h);

      var span = 1.6;
      model.atoms.forEach(function (a) {
        span = Math.max(span, Math.abs(a.x) + a.r, Math.abs(a.y) + a.r, Math.abs(a.z) + a.r);
      });
      (model.electrons || []).forEach(function (e) {
        span = Math.max(span, Math.abs(e.x) + 0.2, Math.abs(e.y) + 0.2, Math.abs(e.z) + 0.2);
      });
      model.charges.forEach(function (ch) {
        span = Math.max(span, Math.abs(ch.x) + 0.4, Math.abs(ch.y) + 0.4, Math.abs(ch.z) + 0.4);
      });
      view.scale = Math.min(view.w, view.h) * 0.40 / span * state.zoom;

      var projected = model.atoms.map(function (atom) {
        var p = project(atom, view);
        p.r = Math.max(5, atom.r * view.scale * p.s);
        p.atom = atom;
        return p;
      });

      var items = [];
      model.bonds.forEach(function (bond) {
        var a = projected[bond.a];
        var b = projected[bond.b];
        if (!a || !b) return;
        items.push({ kind: "bond", z: (a.z + b.z) / 2, bond: bond, a: a, b: b });
      });
      projected.forEach(function (p, idx) {
        items.push({ kind: "atom", z: p.z, p: p, idx: idx });
      });
      (model.electrons || []).forEach(function (e) {
        var p = project(e, view);
        items.push({ kind: "electron", z: p.z, p: p });
      });
      (model.links || []).forEach(function (link) {
        var a = projected[link.a];
        var b = projected[link.b];
        if (!a || !b) return;
        items.push({ kind: "link", z: (a.z + b.z) / 2, a: a, b: b, ia: link.a, ib: link.b });
      });
      items.sort(function (a, b) { return b.z - a.z; });

      function trimToSpheres(atomA, atomB, projA, projB) {
        var dx = atomB.x - atomA.x;
        var dy = atomB.y - atomA.y;
        var dz = atomB.z - atomA.z;
        var len = Math.sqrt(dx * dx + dy * dy + dz * dz) || 1;
        var start = atomA.r / len;
        var end = 1 - atomB.r / len;
        if (end <= start + 0.03) {
          start = 0.46;
          end = 0.54;
        }
        var p1 = project({ x: atomA.x + dx * start, y: atomA.y + dy * start, z: atomA.z + dz * start }, view);
        var p2 = project({ x: atomA.x + dx * end, y: atomA.y + dy * end, z: atomA.z + dz * end }, view);
        return { a: p1, b: p2, pa: projA, pb: projB };
      }

      function drawAtomLabel(p) {
        if (!state.labels) return;
        var atom = p.atom;
        var ink = labelInk(atomColor(atom.el));
        var size = Math.max(atom.ionLabel ? 13 : 11, Math.round(p.r * (atom.ionLabel ? 0.84 : 0.95)));
        ctx.font = "800 " + size + "px Nunito, sans-serif";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.lineWidth = 3;
        ctx.strokeStyle = atomColor(atom.el);
        ctx.fillStyle = ink;
        if (atom.ionLabel && atom.charge) {
          var mark = chargeText(atom.charge);
          var markSize = Math.max(12, Math.round(size * 0.74));
          ctx.strokeText(atom.el, p.x - size * 0.22, p.y + 1);
          ctx.fillText(atom.el, p.x - size * 0.22, p.y + 1);
          ctx.font = "800 " + markSize + "px Nunito, sans-serif";
          ctx.textAlign = "left";
          ctx.lineWidth = 3.5;
          ctx.strokeText(mark, p.x + size * 0.16, p.y - size * 0.38);
          ctx.fillText(mark, p.x + size * 0.16, p.y - size * 0.38);
        } else {
          ctx.strokeText(atom.el, p.x, p.y + 0.5);
          ctx.fillText(atom.el, p.x, p.y + 0.5);
        }
      }

      items.forEach(function (item) {
        if (item.kind === "bond") {
          var trimmed = trimToSpheres(model.atoms[item.bond.a], model.atoms[item.bond.b], item.a, item.b);
          var order = item.bond.order || 1;
          var dx = trimmed.b.x - trimmed.a.x;
          var dy = trimmed.b.y - trimmed.a.y;
          var len = Math.sqrt(dx * dx + dy * dy) || 1;
          var px = -dy / len;
          var py = dx / len;
          var radius = Math.max(2.2, 0.09 * view.scale * ((item.a.s + item.b.s) / 2));
          var offsets = order === 1 ? [0] : order === 2 ? [-radius * 2.3, radius * 2.3] : [-radius * 3.1, 0, radius * 3.1];
          offsets.forEach(function (off) {
            drawTube(ctx,
              { x: trimmed.a.x + px * off, y: trimmed.a.y + py * off },
              { x: trimmed.b.x + px * off, y: trimmed.b.y + py * off },
              order === 1 ? radius : radius * 0.62,
              "#6b7280");
          });
        } else if (item.kind === "link") {
          var linkTrim = trimToSpheres(model.atoms[item.ia], model.atoms[item.ib], item.a, item.b);
          ctx.save();
          ctx.setLineDash([5, 4]);
          ctx.strokeStyle = "#64748b";
          ctx.lineWidth = 1.55;
          ctx.beginPath();
          ctx.moveTo(linkTrim.a.x, linkTrim.a.y);
          ctx.lineTo(linkTrim.b.x, linkTrim.b.y);
          ctx.stroke();
          ctx.restore();
        } else if (item.kind === "atom") {
          drawSphere(ctx, item.p.x, item.p.y, item.p.r, atomColor(item.p.atom.el));
          drawAtomLabel(item.p);
        } else if (item.kind === "electron") {
          drawSphere(ctx, item.p.x, item.p.y, Math.max(3.2, 0.11 * view.scale * item.p.s), "#2563eb");
        }
      });

      (model.charges || []).forEach(function (ch) {
        var p = project(ch, view);
        ctx.font = "800 28px Nunito, sans-serif";
        ctx.textAlign = "left";
        ctx.textBaseline = "middle";
        ctx.lineWidth = 5;
        ctx.strokeStyle = "rgba(255,255,255,0.95)";
        ctx.strokeText(ch.text, p.x, p.y);
        ctx.fillStyle = "#9a3412";
        ctx.fillText(ch.text, p.x, p.y);
      });
    }

    function tick() {
      if (!alive) return;
      if (state.auto && !state.dragging) state.yaw += 0.01;
      draw();
      raf = requestAnimationFrame(tick);
    }

    function pointerList() {
      return Object.keys(pointers).map(function (k) { return pointers[k]; });
    }

    function onPointerDown(event) {
      canvas.setPointerCapture(event.pointerId);
      pointers[event.pointerId] = { x: event.clientX, y: event.clientY };
      state.dragging = true;
      lockedScroll = window.scrollY;
      event.preventDefault();
    }

    function onPointerMove(event) {
      if (!pointers[event.pointerId]) return;
      var prev = pointers[event.pointerId];
      var pts = pointerList();
      if (pts.length >= 2) {
        pointers[event.pointerId] = { x: event.clientX, y: event.clientY };
        var now = pointerList();
        var dx = now[0].x - now[1].x;
        var dy = now[0].y - now[1].y;
        var dist = Math.sqrt(dx * dx + dy * dy);
        if (lastPinch) {
          state.zoom = Math.max(0.45, Math.min(2.8, state.zoom * (dist / lastPinch)));
        }
        lastPinch = dist;
      } else {
        state.yaw += (event.clientX - prev.x) * 0.01;
        state.pitch += (event.clientY - prev.y) * 0.01;
        state.pitch = Math.max(-1.4, Math.min(1.4, state.pitch));
        pointers[event.pointerId] = { x: event.clientX, y: event.clientY };
      }
      if (lockedScroll != null && window.scrollY !== lockedScroll) window.scrollTo(0, lockedScroll);
      event.preventDefault();
    }

    function onPointerUp(event) {
      delete pointers[event.pointerId];
      if (!pointerList().length) {
        state.dragging = false;
        lastPinch = 0;
        var keep = lockedScroll;
        lockedScroll = null;
        if (keep != null) {
          window.scrollTo(0, keep);
          requestAnimationFrame(function () { window.scrollTo(0, keep); });
        }
      }
    }

    function onWheel(event) {
      event.preventDefault();
      state.zoom = Math.max(0.45, Math.min(2.8, state.zoom * (event.deltaY > 0 ? 0.92 : 1.08)));
    }

    function blockScroll(event) { event.preventDefault(); }
    canvas.addEventListener("pointerdown", onPointerDown);
    canvas.addEventListener("pointermove", onPointerMove);
    canvas.addEventListener("pointerup", onPointerUp);
    canvas.addEventListener("pointercancel", onPointerUp);
    canvas.addEventListener("wheel", onWheel, { passive: false });
    canvas.addEventListener("touchstart", blockScroll, { passive: false });
    canvas.addEventListener("touchmove", blockScroll, { passive: false });
    window.addEventListener("resize", draw);

    tick();

    return {
      zoomBy: function (factor) {
        state.zoom = Math.max(0.45, Math.min(2.8, state.zoom * factor));
      },
      reset: function () {
        state.yaw = state.homeYaw;
        state.pitch = state.homePitch;
        state.zoom = 1;
      },
      setAuto: function (on) { state.auto = !!on; },
      setLabels: function (on) { state.labels = !!on; },
      getState: function () { return { yaw: state.yaw, pitch: state.pitch, zoom: state.zoom }; },
      stop: function () {
        alive = false;
        if (raf) cancelAnimationFrame(raf);
        canvas.removeEventListener("pointerdown", onPointerDown);
        canvas.removeEventListener("pointermove", onPointerMove);
        canvas.removeEventListener("pointerup", onPointerUp);
        canvas.removeEventListener("pointercancel", onPointerUp);
        canvas.removeEventListener("wheel", onWheel);
        canvas.removeEventListener("touchstart", blockScroll);
        canvas.removeEventListener("touchmove", blockScroll);
        window.removeEventListener("resize", draw);
      }
    };
  }


  function mount() {
    var form = document.getElementById("lewis-form");
    var input = document.getElementById("lewis-query");
    var box = document.getElementById("lewis-results");
    if (!form || !input || !box) return;
    var token = 0;
    var lastResult = null;
    var opts = { lone: true, charge: true, explicitH: false };
    var viewMode = "2d";
    var view3d = { auto: false, labels: true };
    var viewer = null;

    function stopViewer() {
      if (viewer) {
        viewer.stop();
        viewer = null;
      }
    }

    function showMessage(text, kind) {
      stopViewer();
      box.textContent = "";
      var p = document.createElement("p");
      p.id = "lookup-message";
      p.className = "lookup-message" + (kind ? " is-" + kind : "");
      p.textContent = text;
      box.appendChild(p);
    }

    function addFact(grid, label, value) {
      if (!value && value !== 0) return;
      var wrap = document.createElement("div");
      wrap.className = "fact";
      var dt = document.createElement("dt");
      dt.textContent = label;
      var dd = document.createElement("dd");
      dd.textContent = String(value);
      wrap.appendChild(dt);
      wrap.appendChild(dd);
      grid.appendChild(wrap);
    }

    function render(result) {
      stopViewer();
      lastResult = result;
      box.textContent = "";
      if (!result || result.status === "empty") {
        showMessage("Type a name, symbol, or formula, then press Look up.");
        return;
      }
      if (result.status === "ambiguous") {
        var ask = document.createElement("p");
        ask.className = "lookup-message";
        ask.textContent = result.message || "Not sure which one you mean. Check the spelling, or pick a close match.";
        box.appendChild(ask);
        var heading = document.createElement("h2");
        heading.className = "did-you-mean";
        heading.textContent = "Did you mean";
        box.appendChild(heading);
        var row = document.createElement("div");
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
        strong.textContent = result.correction;
        line.appendChild(strong);
        box.appendChild(line);
      }
      var card = document.createElement("article");
      card.className = "lookup-card";
      var kicker = document.createElement("p");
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
      var type = typeLabel(result.kind);
      if (type) {
        var typeNode = document.createElement("p");
        typeNode.className = "result-type";
        typeNode.textContent = type;
        card.appendChild(typeNode);
      }
      var switcher = document.createElement("div");
      switcher.className = "view-switch";
      switcher.setAttribute("role", "group");
      switcher.setAttribute("aria-label", "Structure view");
      function addModeButton(mode, label) {
        var button = document.createElement("button");
        button.type = "button";
        button.textContent = label;
        button.setAttribute("aria-pressed", viewMode === mode ? "true" : "false");
        button.addEventListener("click", function () {
          if (viewMode === mode) return;
          viewMode = mode;
          render(lastResult);
        });
        switcher.appendChild(button);
      }
      addModeButton("2d", "2D Lewis");
      addModeButton("3d", "3D Model");
      card.appendChild(switcher);

      if (viewMode === "2d" && result.kind !== "element") {
        var toggles = document.createElement("div");
        toggles.className = "toggle-row";
        function addToggle(key, label, checked) {
          var lab = document.createElement("label");
          var cb = document.createElement("input");
          cb.type = "checkbox";
          cb.checked = checked;
          cb.addEventListener("change", function () {
            opts[key] = cb.checked;
            render(lastResult);
          });
          lab.appendChild(cb);
          lab.appendChild(document.createTextNode(label));
          toggles.appendChild(lab);
        }
        addToggle("lone", "Show lone pairs", opts.lone);
        addToggle("charge", "Show formal charges", opts.charge);
        if (result.main.pubchem) addToggle("explicitH", "Show hydrogens on carbon", opts.explicitH);
        card.appendChild(toggles);
      }

      if (viewMode === "3d") {
        var model = buildResult3D(result);
        var modelStage = document.createElement("div");
        modelStage.className = "model-stage";
        modelStage.id = "lewis-stage";
        var canvas = document.createElement("canvas");
        canvas.id = "lewis-3d";
        canvas.setAttribute("role", "img");
        canvas.setAttribute("aria-label", "Rotatable 3D model of " + (result.main.name || result.main.formula));
        canvas.tabIndex = 0;
        modelStage.appendChild(canvas);
        var hint = document.createElement("p");
        hint.className = "model-hint";
        hint.textContent = "Drag to rotate · Scroll or pinch to zoom";
        modelStage.appendChild(hint);
        card.appendChild(modelStage);

        var tools = document.createElement("div");
        tools.className = "model-tools";
        function addTool(label, onClick) {
          var button = document.createElement("button");
          button.type = "button";
          button.textContent = label;
          button.addEventListener("click", onClick);
          tools.appendChild(button);
          return button;
        }
        card.appendChild(tools);
        if (model) {
          addTool("+", function () { if (viewer) viewer.zoomBy(1.15); }).setAttribute("aria-label", "Zoom in");
          addTool("−", function () { if (viewer) viewer.zoomBy(1 / 1.15); }).setAttribute("aria-label", "Zoom out");
          addTool("Reset view", function () { if (viewer) viewer.reset(); });
          var autoLab = document.createElement("label");
          var autoCb = document.createElement("input");
          autoCb.type = "checkbox";
          autoCb.checked = view3d.auto;
          autoCb.addEventListener("change", function () {
            view3d.auto = autoCb.checked;
            if (viewer) viewer.setAuto(view3d.auto);
          });
          autoLab.appendChild(autoCb);
          autoLab.appendChild(document.createTextNode("Auto-rotate"));
          tools.appendChild(autoLab);
          var labelLab = document.createElement("label");
          var labelCb = document.createElement("input");
          labelCb.type = "checkbox";
          labelCb.checked = view3d.labels;
          labelCb.addEventListener("change", function () {
            view3d.labels = labelCb.checked;
            if (viewer) viewer.setLabels(view3d.labels);
          });
          labelLab.appendChild(labelCb);
          labelLab.appendChild(document.createTextNode("Show atom labels"));
          tools.appendChild(labelLab);
        }
        if (result.main.model3dNote || (model && model.note)) {
          var modelNote = document.createElement("p");
          modelNote.className = "result-note";
          modelNote.textContent = result.main.model3dNote || model.note;
          card.appendChild(modelNote);
        }
      } else {
        var stage = document.createElement("div");
        stage.className = "lewis-stage";
        stage.id = "lewis-stage";
        var svg = renderSvg(result, opts);
        if (svg) stage.appendChild(svg);
        card.appendChild(stage);
      }
      var grid = document.createElement("div");
      grid.className = "fact-grid";
      if (result.kind === "element") {
        addFact(grid, "Atomic number", result.main.z);
        addFact(grid, "Group", result.main.group || "f-block");
        addFact(grid, "Valence electrons", result.main.valence);
      } else {
        addFact(grid, "Valence electrons", result.main.valenceElectrons);
        if (result.kind !== "ionic") addFact(grid, "Bonding pairs", result.main.bondingPairs);
        addFact(grid, "Lone pairs", result.main.lonePairs);
        if (!result.main.pubchem && result.main.mol && result.main.mol.atoms.length >= 3) {
          addFact(grid, "Geometry", result.main.geometry);
          addFact(grid, "Bond angle", result.main.angle);
        }
        addFact(grid, "Polarity", result.main.polar);
        if (result.main.resonance > 1) addFact(grid, "Resonance forms", result.main.resonance);
      }
      card.appendChild(grid);
      if (result.main.note) {
        var note = document.createElement("p");
        note.className = "result-note";
        note.textContent = result.main.note;
        card.appendChild(note);
      }
      if (result.main.resonance > 1) {
        var aside = document.createElement("p");
        aside.className = "result-aside";
        aside.textContent = "This species has " + result.main.resonance + " resonance forms. The drawing shows one common form. The real bonds are an average of those forms.";
        card.appendChild(aside);
      }
      if (result.main.steps && result.main.steps.length) {
        var steps = document.createElement("div");
        steps.className = "build-steps";
        var h = document.createElement("h3");
        h.textContent = "How it's built";
        steps.appendChild(h);
        var ol = document.createElement("ol");
        result.main.steps.forEach(function (step) {
          var li = document.createElement("li");
          li.textContent = step;
          ol.appendChild(li);
        });
        steps.appendChild(ol);
        card.appendChild(steps);
      }
      box.appendChild(card);
      if (viewMode === "3d") {
        var liveCanvas = document.getElementById("lewis-3d");
        var liveModel = buildResult3D(result);
        if (liveCanvas && liveModel) viewer = createViewer3D(liveCanvas, liveModel, view3d);
      }
    }

    function run(query) {
      var current = ++token;
      var offline = lookupOffline(query);
      if (offline.status === "needRemote") {
        showMessage("Checking PubChem…");
        searchPubChem(offline.query || query, { mode: "name", query: offline.query || query }).then(function (remote) {
          if (current !== token) return;
          if (remote.status === "found" && offline.correction) remote.correction = offline.correction;
          render(remote);
        });
        return;
      }
      if (offline.status !== "notfound" || !offline.remote) {
        render(offline);
        return;
      }
      showMessage("Checking PubChem…");
      searchPubChem(query, offline.remote).then(function (remote) {
        if (current !== token) return;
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
    renderSvg: renderSvg,
    buildResult3D: buildResult3D,
    mount: mount,
    parseFormula: parseFormula,
    ELEMENTS: ELEMENTS
  };
});
