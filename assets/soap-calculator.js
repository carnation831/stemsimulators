/* Soap calculator for the classroom recipe.
   NaOH SAP values are grams of NaOH per gram of oil, from the SoapCalc oil list
   (https://soapcalc.net/oil-list), which publishes each oil as "KOH SAP - NaOH SAP":
     Coconut Oil, fractionated   0.325 - 0.232
     Tallow Beef                 0.200 - 0.143
     Olive Oil                   0.190 - 0.135
     Palm Oil                    0.199 - 0.142
   Weighted at the recipe percents (10 / 55 / 25 / 10) the mix is 0.1498 g NaOH
   per gram of oil. With 5% superfat that is 0.1498 * 0.95 = 0.14231 g NaOH per
   gram of oil, and 5 g of oils need 0.7116 g of NaOH, which rounds to 0.71 g.
   No extra scale factor is applied.

   Densities prefilled in the form (and overridable there):
     30% (w/w) NaOH solution  1.33 g/mL at about 20 C
       (Engineering Toolbox fluid data; Michael Smith Engineers, 18 C)
     Olive oil                0.91 g/mL at 20 C
       (Codex STAN 33 relative density 0.910-0.916; Engineering Toolbox 0.911)
     Palm oil                 0.89 g/mL when melted
       (Codex STAN 210 relative density 0.891-0.899 at 50 C; palm oil is solid
        at room temperature, so a volume is measured warm)
     Fractionated coconut oil 0.93 g/mL
       (liquid at room temperature; prefilled so the page can show milliliters) */
(function () {
  var SAP = {
    coconut: 0.232,
    tallow: 0.143,
    olive: 0.135,
    palm: 0.142
  };

  var OIL_INPUTS = [
    { id: "oil-coconut", sap: SAP.coconut },
    { id: "oil-tallow", sap: SAP.tallow },
    { id: "oil-olive", sap: SAP.olive },
    { id: "oil-palm", sap: SAP.palm }
  ];

  var form = document.getElementById("soap-form");
  if (!form) return;

  var oilTotal = document.getElementById("oil-total");
  var resultsMessage = document.getElementById("results-message");
  var resultsBody = document.getElementById("results-body");
  var resultsLive = document.getElementById("results-live");

  function readNumber(input) {
    if (input.validity && input.validity.badInput) return { state: "bad" };
    var raw = String(input.value).trim();
    if (raw === "") return { state: "empty" };
    var value = Number(raw);
    if (!isFinite(value)) return { state: "bad" };
    return { state: "ok", value: value };
  }

  function setInvalid(input, invalid) {
    input.classList.toggle("is-invalid", invalid);
    if (invalid) input.setAttribute("aria-invalid", "true");
    else input.removeAttribute("aria-invalid");
  }

  function round2(n) {
    return Math.round(n * 100) / 100;
  }

  function formatPlain(n) {
    var text = round2(n).toFixed(2);
    return text.replace(/\.?0+$/, "");
  }

  function formatAmount(n) {
    if (!isFinite(n)) return "\u2014";
    if (n === 0) return "0";
    var digits = Math.abs(n) >= 10 ? 1 : 2;
    var text = n.toFixed(digits);
    if (Number(text) === 0) return n > 0 ? "< 0.01" : "0";
    var parts = text.split(".");
    parts[0] = parts[0].replace(/\B(?=(\d{3})+(?!\d))/g, ",");
    return parts.join(".");
  }

  function setText(id, text) {
    var el = document.getElementById(id);
    if (el) el.textContent = text;
  }

  function showWaiting(text) {
    resultsMessage.hidden = false;
    resultsMessage.textContent = text;
    resultsMessage.classList.remove("is-bad");
    resultsBody.hidden = true;
    resultsLive.textContent = text;
  }

  function showProblem(text) {
    resultsMessage.hidden = false;
    resultsMessage.textContent = text;
    resultsMessage.classList.add("is-bad");
    resultsBody.hidden = true;
    resultsLive.textContent = text;
  }

  function render() {
    var volumeInput = document.getElementById("soap-volume");
    var volume = readNumber(volumeInput);
    var volumeBad = volume.state === "bad" || (volume.state === "ok" && volume.value <= 0) ||
      (volume.state === "ok" && volume.value > 1000000);
    setInvalid(volumeInput, volumeBad);

    var oilProblem = "";
    var oilSum = 0;
    var oilRows = [];
    for (var i = 0; i < OIL_INPUTS.length; i++) {
      var spec = OIL_INPUTS[i];
      var input = document.getElementById(spec.id);
      var read = readNumber(input);
      var bad = read.state !== "ok" || read.value < 0;
      setInvalid(input, bad);
      if (bad && !oilProblem) {
        oilProblem = read.state === "ok"
          ? "Oil percents can't be negative."
          : "Enter a percent for each oil. Use 0 if you want to leave one out.";
      }
      if (!bad) oilSum += read.value;
      oilRows.push({ sap: spec.sap, percent: bad ? NaN : read.value });
    }

    var sumShown = round2(oilSum);
    var oilsReady = !oilProblem && sumShown === 100;
    if (oilProblem) {
      oilTotal.textContent = oilProblem;
      oilTotal.classList.add("is-bad");
      oilTotal.classList.remove("is-ok");
    } else if (oilsReady) {
      oilTotal.textContent = "Total: 100%.";
      oilTotal.classList.add("is-ok");
      oilTotal.classList.remove("is-bad");
    } else {
      oilTotal.textContent = "Total: " + formatPlain(sumShown) + "%. These oils need to add up to 100%.";
      oilTotal.classList.add("is-bad");
      oilTotal.classList.remove("is-ok");
    }

    var fields = [
      { id: "lye-concentration", label: "Lye concentration", min: 0, max: 100, exclusiveMin: true },
      { id: "soap-density", label: "Soap density", min: 0, exclusiveMin: true },
      { id: "fragrance-percent", label: "Fragrance percent", min: 0, max: 100 },
      { id: "superfat", label: "Superfat", min: 0, max: 100 },
      { id: "lye-density", label: "Lye solution density", min: 0, exclusiveMin: true, advanced: true },
      { id: "palm-density", label: "Palm oil density", min: 0, exclusiveMin: true, advanced: true },
      { id: "olive-density", label: "Olive oil density", min: 0, exclusiveMin: true, advanced: true },
      { id: "coconut-density", label: "Coconut oil density", min: 0, exclusiveMin: true, advanced: true }
    ];

    var values = {};
    var fieldProblem = "";
    for (var f = 0; f < fields.length; f++) {
      var field = fields[f];
      var fieldInput = document.getElementById(field.id);
      var fieldRead = readNumber(fieldInput);
      var tooLow = fieldRead.state === "ok" && (field.exclusiveMin ? fieldRead.value <= field.min : fieldRead.value < field.min);
      var tooHigh = fieldRead.state === "ok" && field.max != null && fieldRead.value > field.max;
      var fieldBad = fieldRead.state !== "ok" || tooLow || tooHigh;
      setInvalid(fieldInput, fieldBad);
      if (fieldBad && field.advanced) document.getElementById("advanced").open = true;
      if (fieldBad && !fieldProblem) {
        if (field.advanced) {
          fieldProblem = "Enter a " + field.label.toLowerCase() + " greater than 0. It is under Advanced settings.";
        } else if (field.max != null && field.min === 0 && !field.exclusiveMin) {
          fieldProblem = field.label + " must be from 0 to " + field.max + ".";
        } else if (field.max != null) {
          fieldProblem = field.label + " must be greater than 0 and no more than " + field.max + ".";
        } else {
          fieldProblem = field.label + " must be greater than 0.";
        }
      }
      if (!fieldBad) values[field.id] = fieldRead.value;
    }

    if (volume.state === "empty" && !volumeBad) {
      showWaiting(oilProblem
        ? "Enter a volume in milliliters to see the amounts. The oil percents also need to total 100%."
        : "Enter a volume in milliliters to see the amounts.");
      return;
    }

    if (volumeBad) {
      var volumeText = volume.state === "ok" && volume.value > 1000000
        ? "Enter a volume up to 1,000,000 mL."
        : "Enter a volume greater than 0.";
      showProblem(volumeText);
      return;
    }

    if (oilProblem || !oilsReady) {
      showProblem(oilProblem || ("The oils add up to " + formatPlain(sumShown) + "%, not 100%. Change the percents so the total is 100%."));
      return;
    }

    if (fieldProblem) {
      showProblem(fieldProblem);
      return;
    }

    var soapMass = volume.value * values["soap-density"];
    var naohPerGram = 0;
    for (var r = 0; r < oilRows.length; r++) {
      naohPerGram += (oilRows[r].percent / 100) * oilRows[r].sap;
    }
    naohPerGram *= (1 - values.superfat / 100);

    var concentration = values["lye-concentration"] / 100;
    var fragranceFraction = values["fragrance-percent"] / 100;
    var divisor = 1 + (naohPerGram / concentration) + fragranceFraction;
    var oilMass = soapMass / divisor;
    var naohMass = naohPerGram * oilMass;
    var lyeMass = naohMass / concentration;
    var waterMass = lyeMass - naohMass;
    var fragranceMass = fragranceFraction * oilMass;

    var coconutMass = oilMass * (oilRows[0].percent / 100);
    var tallowMass = oilMass * (oilRows[1].percent / 100);
    var oliveMass = oilMass * (oilRows[2].percent / 100);
    var palmMass = oilMass * (oilRows[3].percent / 100);

    var lyeVolume = lyeMass / values["lye-density"];
    var palmVolume = palmMass / values["palm-density"];
    var oliveVolume = oliveMass / values["olive-density"];
    var coconutVolume = coconutMass / values["coconut-density"];

    setText("out-lye-ml", formatAmount(lyeVolume));
    setText("out-lye-sub", formatAmount(lyeMass) + " g of solution: " + formatAmount(naohMass) + " g sodium hydroxide and " + formatAmount(waterMass) + " g water");
    setText("out-palm-ml", formatAmount(palmVolume));
    setText("out-olive-ml", formatAmount(oliveVolume));
    setText("out-olive-sub", formatAmount(oliveMass) + " g");
    setText("out-coconut-ml", formatAmount(coconutVolume));
    setText("out-coconut-sub", formatPlain(oilRows[0].percent) + "% of the oils");
    setText("out-tallow-g", formatAmount(tallowMass));
    setText("out-tallow-sub", formatPlain(oilRows[1].percent) + "% of the oils");
    setText("out-fragrance", formatAmount(fragranceMass));
    setText("out-fragrance-pct", formatPlain(values["fragrance-percent"]));
    setText("out-batch", formatAmount(oilMass) + " g of oils + " + formatAmount(lyeMass) + " g of lye solution + " + formatAmount(fragranceMass) + " g of fragrance = " + formatAmount(soapMass) + " g of soap.");

    resultsMessage.hidden = true;
    resultsMessage.classList.remove("is-bad");
    resultsBody.hidden = false;
    resultsLive.textContent = "For " + formatAmount(volume.value) + " mL of soap: lye solution " + formatAmount(lyeVolume) + " mL, palm oil " + formatAmount(palmVolume) + " mL, olive oil " + formatAmount(oliveVolume) + " mL, coconut oil " + formatAmount(coconutVolume) + " mL, beef tallow " + formatAmount(tallowMass) + " grams, fragrance " + formatAmount(fragranceMass) + " grams.";
  }

  form.addEventListener("input", render);
  form.addEventListener("submit", function (event) {
    event.preventDefault();
  });
  form.addEventListener("wheel", function (event) {
    var active = document.activeElement;
    if (active && active.type === "number" && form.contains(active)) event.preventDefault();
  }, { passive: false });

  document.getElementById("reset-recipe").addEventListener("click", function () {
    var defaults = form.querySelectorAll("[data-default]");
    for (var i = 0; i < defaults.length; i++) {
      defaults[i].value = defaults[i].getAttribute("data-default");
    }
    render();
    document.getElementById("soap-volume").focus();
  });

  render();
})();
