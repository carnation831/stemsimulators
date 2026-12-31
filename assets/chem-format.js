/* Shared chemistry text formatting.
   formatFormula(text) returns HTML with <sub>/<sup>.
   formatFormulaUnicode(text) returns plain text with Unicode scripts.
   Display only: inputs and answer matching stay unchanged. */
(function (global) {
  var ELEMENTS = {
    H:1, He:1, Li:1, Be:1, B:1, C:1, N:1, O:1, F:1, Ne:1, Na:1, Mg:1, Al:1, Si:1, P:1, S:1, Cl:1, Ar:1,
    K:1, Ca:1, Sc:1, Ti:1, V:1, Cr:1, Mn:1, Fe:1, Co:1, Ni:1, Cu:1, Zn:1, Ga:1, Ge:1, As:1, Se:1, Br:1, Kr:1,
    Rb:1, Sr:1, Y:1, Zr:1, Nb:1, Mo:1, Tc:1, Ru:1, Rh:1, Pd:1, Ag:1, Cd:1, In:1, Sn:1, Sb:1, Te:1, I:1, Xe:1,
    Cs:1, Ba:1, La:1, Ce:1, Pr:1, Nd:1, Pm:1, Sm:1, Eu:1, Gd:1, Tb:1, Dy:1, Ho:1, Er:1, Tm:1, Yb:1, Lu:1,
    Hf:1, Ta:1, W:1, Re:1, Os:1, Ir:1, Pt:1, Au:1, Hg:1, Tl:1, Pb:1, Bi:1, Po:1, At:1, Rn:1,
    Fr:1, Ra:1, Ac:1, Th:1, Pa:1, U:1, Np:1, Pu:1, Am:1, Cm:1, Bk:1, Cf:1, Es:1, Fm:1, Md:1, No:1, Lr:1
  };
  var SUB = { "0":"₀","1":"₁","2":"₂","3":"₃","4":"₄","5":"₅","6":"₆","7":"₇","8":"₈","9":"₉","+":"₊","-":"₋","−":"₋" };
  var SUP = { "0":"⁰","1":"¹","2":"²","3":"³","4":"⁴","5":"⁵","6":"⁶","7":"⁷","8":"⁸","9":"⁹","+":"⁺","-":"⁻","−":"⁻" };

  function escapeHtml(s) {
    return String(s).replace(/[&<>"']/g, function (ch) {
      return ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[ch];
    });
  }

  function mapChars(s, table) {
    return String(s).replace(/./g, function (ch) { return table[ch] || ch; });
  }

  function readElement(s, i) {
    var two = s.slice(i, i + 2);
    if (ELEMENTS[two]) return two;
    var one = s.charAt(i);
    if (ELEMENTS[one]) return one;
    return "";
  }

  function parseFormula(s, i) {
    var start = i;
    var parts = [];
    var sawElement = false;
    while (i < s.length) {
      var ch = s.charAt(i);
      if (ch === "(" || ch === "[") {
        var close = ch === "(" ? ")" : "]";
        var inner = parseFormula(s, i + 1);
        if (!inner || s.charAt(inner.end) !== close) break;
        i = inner.end + 1;
        var count = "";
        while (i < s.length && /\d/.test(s.charAt(i))) count += s.charAt(i++);
        parts.push({ type: "group", open: ch, close: close, inner: inner.parts, count: count });
        sawElement = true;
        continue;
      }
      if (ch === ")" || ch === "]") break;
      var el = readElement(s, i);
      if (!el) break;
      i += el.length;
      var n = "";
      while (i < s.length && /\d/.test(s.charAt(i))) n += s.charAt(i++);
      parts.push({ type: "el", el: el, count: n });
      sawElement = true;
    }
    if (!sawElement) return null;
    return { parts: parts, end: i, start: start };
  }

  function renderParts(parts, mode) {
    var out = "";
    parts.forEach(function (p) {
      if (p.type === "el") {
        out += mode === "html" ? escapeHtml(p.el) : p.el;
        if (p.count) out += mode === "html" ? "<sub>" + p.count + "</sub>" : mapChars(p.count, SUB);
      } else {
        out += p.open + renderParts(p.inner, mode) + p.close;
        if (p.count) out += mode === "html" ? "<sub>" + p.count + "</sub>" : mapChars(p.count, SUB);
      }
    });
    return out;
  }

  function readCharge(s, i) {
    // Attached charge: Ca2+, Na+, OH-, SO42-.
    // Spaced charge only when a magnitude is present: "SO4 2-".
    // A spaced plus in an equation, "H2 + O2", is not a charge.
    var attached = s.slice(i).match(/^(\d*)([+\-−])(?![A-Za-z0-9])/);
    if (attached) {
      var sign = attached[2] === "-" ? "−" : attached[2];
      return { raw: attached[0], digits: attached[1], sign: sign, end: i + attached[0].length, spaced: false };
    }
    var spaced = s.slice(i).match(/^ (\d+)([+\-−])(?![A-Za-z0-9])/);
    if (!spaced) return null;
    return { raw: spaced[0], digits: spaced[1], sign: spaced[2] === "-" ? "−" : spaced[2], end: i + spaced[0].length, spaced: true };
  }

  function splitCompactCharge(token, parsed) {
    var last = parsed.parts[parsed.parts.length - 1];
    if (!last || last.type !== "el" || !last.count) return;
    var sign = token.charAt(parsed.end);
    if (sign !== "+" && sign !== "-" && sign !== "−") return;
    if (parsed.parts.length === 1) return; // Ca2+ handled after the charge is read.
    if (sign === "+" ) return; // NH4+ : digits stay a subscript.
    if (last.count.length >= 2) {
      parsed.end -= 1;
      last.count = last.count.slice(0, -1);
    }
  }

  function formatCharge(charge, mode) {
    var body = (charge.digits || "") + charge.sign;
    var lead = charge.raw.charAt(0) === " " ? " " : "";
    if (mode === "html") return lead + "<sup>" + escapeHtml(body) + "</sup>";
    return lead + mapChars(body, SUP);
  }

  function formatToken(token, mode) {
    var sci = token.match(/^10\^(-?\d+)$/);
    if (sci) {
      var exp = sci[1].replace("-", "−");
      if (mode === "html") return "10<sup>" + exp + "</sup>";
      return "10" + mapChars(exp, SUP);
    }
    // Electron configuration piece: 1s2, 2p6, 3d10
    var orb = token.match(/^([1-7][spdf])(\d{1,2})$/);
    if (orb) {
      if (mode === "html") return orb[1] + "<sup>" + orb[2] + "</sup>";
      return orb[1] + mapChars(orb[2], SUP);
    }
    // Unit exponents: cm3, m2, dm3
    var unit = token.match(/^(cm|mm|dm|m)([23])$/);
    if (unit) {
      if (mode === "html") return unit[1] + "<sup>" + unit[2] + "</sup>";
      return unit[1] + mapChars(unit[2], SUP);
    }
    // Isotope: 14C, 235U. Two or three leading digits plus one element.
    var iso = token.match(/^(\d{2,3})([A-Z][a-z]?)$/);
    if (iso && ELEMENTS[iso[2]]) {
      if (mode === "html") return "<sup>" + iso[1] + "</sup>" + iso[2];
      return mapChars(iso[1], SUP) + iso[2];
    }

    var i = 0;
    var coeff = "";
    // Stoichiometric coefficient stays full size: 2H2O, 12CO2. Not a subscript.
    var coeffMatch = token.match(/^(\d+)(?=[A-Z(\[])/);
    if (coeffMatch) {
      // A lone isotope was handled above. Coefficient only when a formula follows.
      coeff = coeffMatch[1];
      i = coeff.length;
    }
    var parsed = parseFormula(token, i);
    if (!parsed || parsed.end === i) return null;
    splitCompactCharge(token, parsed);
    var charge = readCharge(token, parsed.end);
    // Ca2+ and Fe3+: a trailing count immediately before a charge is the charge, not a subscript.
    // Ca2+, Fe3+, O2-: one element plus a trailing charge. NH4+ keeps the 4 as a subscript.
    if (charge && !charge.spaced && charge.digits === "" && parsed.parts.length === 1) {
      var last = parsed.parts[0];
      if (last.type === "el" && last.count) {
        charge.digits = last.count;
        last.count = "";
      }
    }
    var state = "";
    var after = charge ? charge.end : parsed.end;
    var stateMatch = token.slice(after).match(/^\((aq|s|l|g)\)$/);
    if (stateMatch) state = stateMatch[0];
    var end = after + state.length;
    if (end !== token.length) return null;
    // Reject tokens that are ordinary words: a single capital letter with no count or charge is fine (H, O),
    // but require either a digit, a charge, a second element, or a known one-letter formula context.
    var body = token.slice(coeff.length, charge ? token.length - charge.raw.length : token.length);
    var rendered = (mode === "html" ? escapeHtml(coeff) : coeff) + renderParts(parsed.parts, mode);
    if (charge) rendered += formatCharge(charge, mode);
    if (state) rendered += state;
    // If nothing changed, still return rendered so H2O becomes formatted; caller compares.
    if (rendered === (mode === "html" ? escapeHtml(token) : token) && !/\d|[+\-−]/.test(token)) {
      // Plain element symbols stay as they are.
      return mode === "html" ? escapeHtml(token) : token;
    }
    return rendered;
  }

  function formatText(text, mode) {
    var s = String(text == null ? "" : text);
    var re = /10\^-?\d+|(?:\d+)?(?:[A-Z][a-z]?\d*|\([A-Za-z0-9]+\)\d*|\[[A-Za-z0-9]+\]\d*)+(?:\s\d+[+\-−]|\d*[+\-−])?(?:\((?:aq|s|l|g)\))?|[1-7][spdf]\d{1,2}|\b(?:cm|mm|dm|m)[23]\b|\b\d{2,3}[A-Z][a-z]?\b/g;
    var out = "";
    var last = 0;
    var m;
    while ((m = re.exec(s))) {
      var token = m[0];
      var formatted = formatToken(token, mode);
      out += mode === "html" ? escapeHtml(s.slice(last, m.index)) : s.slice(last, m.index);
      if (formatted == null) out += mode === "html" ? escapeHtml(token) : token;
      else out += formatted;
      last = m.index + token.length;
    }
    out += mode === "html" ? escapeHtml(s.slice(last)) : s.slice(last);
    return out;
  }

  function formatFormula(text) { return formatText(text, "html"); }
  function formatFormulaUnicode(text) { return formatText(text, "unicode"); }

  var SKIP = { SCRIPT:1, STYLE:1, TEXTAREA:1, INPUT:1, NOSCRIPT:1, CODE:1, PRE:1, SUB:1, SUP:1 };

  function shouldSkip(node) {
    var el = node.nodeType === 1 ? node : node.parentElement;
    while (el) {
      if (SKIP[el.tagName]) return true;
      if (el.getAttribute && el.getAttribute("data-chem-skip") != null) return true;
      el = el.parentElement;
    }
    return false;
  }

  function formatTextNode(node) {
    if (!node || node.nodeType !== 3 || shouldSkip(node)) return;
    var raw = node.nodeValue;
    if (!raw || !/[A-Z0-9]/.test(raw)) return;
    var parent = node.parentElement;
    if (!parent) return;
    if (parent.tagName === "OPTION" || parent.tagName === "TITLE") {
      var uni = formatFormulaUnicode(raw);
      if (uni !== raw) node.nodeValue = uni;
      return;
    }
    var html = formatFormula(raw);
    if (html === escapeHtml(raw)) return;
    var span = document.createElement("span");
    span.className = "chem-fmt";
    span.innerHTML = html;
    parent.replaceChild(span, node);
  }

  function formatTree(root) {
    if (!root) return;
    if (root.nodeType === 3) { formatTextNode(root); return; }
    var walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, null);
    var nodes = [];
    while (walker.nextNode()) nodes.push(walker.currentNode);
    nodes.forEach(formatTextNode);
  }

  function formatDocument() {
    if (!document.body || document.body.getAttribute("data-chem-skip") != null) return;
    if (document.title) document.title = formatFormulaUnicode(document.title);
    formatTree(document.body);
  }

  var scheduled = false;
  function schedule() {
    if (scheduled) return;
    scheduled = true;
    setTimeout(function () {
      scheduled = false;
      formatDocument();
    }, 0);
  }

  function startObserver() {
    if (!document.body || typeof MutationObserver === "undefined") return;
    var obs = new MutationObserver(function (records) {
      for (var i = 0; i < records.length; i++) {
        var rec = records[i];
        if (rec.target && rec.target.closest && rec.target.closest(".chem-fmt")) continue;
        schedule();
        break;
      }
    });
    obs.observe(document.body, { childList: true, subtree: true, characterData: true });
  }

  global.formatFormula = formatFormula;
  global.formatFormulaUnicode = formatFormulaUnicode;
  global.formatChemTree = formatTree;

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", function () {
      formatDocument();
      startObserver();
    });
  } else {
    formatDocument();
    startObserver();
  }
})(window);
