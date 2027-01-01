(function () {
  var DATA = window.DAILY_CHALLENGE_DATA;
  if (!DATA) return;

  var STORE_KEY = "stemsim_daily_challenge_v1";
  var EPOCH = Date.UTC(2020, 0, 1);
  var FORMATS = ["trivia", "wordle", "molecule"];
  var FORMAT_LABEL = {
    trivia: "Chemistry Trivia",
    wordle: "Chemdle",
    molecule: "Mystery Molecule",
    element: "Mystery Element"
  };

  var els = {
    dateLabel: document.getElementById("challenge-date"),
    formatLabel: document.getElementById("challenge-format"),
    badge: document.getElementById("on-this-day"),
    eventLine: document.getElementById("on-this-day-event"),
    stage: document.getElementById("challenge-stage"),
    result: document.getElementById("challenge-result"),
    yesterday: document.getElementById("yesterday-answer"),
    streak: document.getElementById("stat-streak"),
    maxStreak: document.getElementById("stat-max"),
    schoolStreak: document.getElementById("stat-school"),
    schoolMax: document.getElementById("stat-school-max"),
    played: document.getElementById("stat-played"),
    won: document.getElementById("stat-won"),
    previewNote: document.getElementById("preview-note")
  };

  var previewMode = false;
  var scheduleMemo = {};
  var today = resolveDate();
  var challenge = challengeFor(today);
  var store = loadStore();
  refreshStreakIfMissed(store, today);
  var dayState = store.days[today.key] || null;

  renderHeader();
  renderStats();
  renderYesterday();
  renderChallenge();

  function resolveDate() {
    var params = new URLSearchParams(location.search);
    var raw = params.get("date");
    var d;
    if (raw && /^\d{4}-\d{2}-\d{2}$/.test(raw)) {
      var parts = raw.split("-").map(Number);
      d = new Date(parts[0], parts[1] - 1, parts[2]);
      if (d.getFullYear() !== parts[0] || d.getMonth() !== parts[1] - 1 || d.getDate() !== parts[2]) {
        d = new Date();
      } else {
        previewMode = true;
        if (els.previewNote) {
          els.previewNote.hidden = false;
          els.previewNote.textContent = "Previewing " + raw + ". This preview does not change your real streaks.";
        }
      }
    } else {
      return easternDateInfo(new Date());
    }
    return dateInfo(d);
  }

  function easternParts(date) {
    var fmt = new Intl.DateTimeFormat("en-US", {
      timeZone: "America/New_York",
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
      hourCycle: "h23"
    });
    var map = {};
    fmt.formatToParts(date).forEach(function (p) { map[p.type] = p.value; });
    return {
      y: Number(map.year),
      m: Number(map.month),
      d: Number(map.day),
      h: Number(map.hour),
      min: Number(map.minute),
      s: Number(map.second)
    };
  }

  function easternDateInfo(date) {
    var p = easternParts(date);
    return dateInfo(new Date(p.y, p.m - 1, p.d));
  }

  function dateInfo(d) {
    var y = d.getFullYear();
    var m = d.getMonth() + 1;
    var day = d.getDate();
    var key = y + "-" + pad(m) + "-" + pad(day);
    var mmdd = pad(m) + "-" + pad(day);
    var utc = Date.UTC(y, m - 1, day);
    var dayIndex = Math.round((utc - EPOCH) / 86400000);
    return { y: y, m: m, d: day, key: key, mmdd: mmdd, dayIndex: dayIndex, date: d };
  }

  function pad(n) { return n < 10 ? "0" + n : String(n); }

  function chemHtml(text) {
    if (window.formatFormula) return formatFormula(text);
    return escapeHtml(text);
  }

  function structureFigure(id, name) {
    if (!id) return "";
    var src = "../assets/molecule-structures/" + id + ".svg";
    return '<figure class="structure-figure"><img src="' + src + '" alt="Structure of ' + escapeHtml(name || id) + '"><figcaption>Structure of ' + escapeHtml(name || id) + "</figcaption></figure>";
  }

  function structureForTrivia(item) {
    var blob = (item.q + " " + item.choices[item.answer] + " " + item.explain).toLowerCase();
    var map = [
      ["caffeine", "caffeine"], ["aspirin", "aspirin"], ["penicillin", "penicillin"],
      ["glucose", "glucose"], ["sucrose", "sucrose"], ["methane", "methane"],
      ["ammonia", "ammonia"], ["benzene", "benzene"], ["ozone", "ozone"],
      ["urea", "urea"], ["ethanol", "ethanol"], ["cisplatin", "cisplatin"],
      ["h2so4", "sulfuric-acid"], ["sulfuric acid", "sulfuric-acid"],
      ["h2o2", "peroxide"], ["hydrogen peroxide", "peroxide"],
      ["co2", "carbon-dioxide"], ["carbon dioxide", "carbon-dioxide"],
      ["nacl", "salt"], ["sodium chloride", "salt"],
      ["h2o", "water"], ["ch4", "methane"], ["nh3", "ammonia"],
      ["c6h12o6", "glucose"], ["c6h6", "benzene"]
    ];
    for (var i = 0; i < map.length; i++) {
      if (blob.indexOf(map[i][0]) !== -1) return structureFigure(map[i][1], map[i][1].replace(/-/g, " "));
    }
    return "";
  }

  function msUntilEasternMidnight(now) {
    var startKey = easternDateInfo(now).key;
    var lo = now.getTime();
    var hi = lo + 36 * 3600000;
    while (hi - lo > 500) {
      var mid = Math.floor((lo + hi) / 2);
      if (easternDateInfo(new Date(mid)).key === startKey) lo = mid;
      else hi = mid;
    }
    return Math.max(0, hi - now.getTime());
  }

  function infoFromIndex(idx) {
    var utc = new Date(EPOCH + idx * 86400000);
    return dateInfo(new Date(utc.getUTCFullYear(), utc.getUTCMonth(), utc.getUTCDate()));
  }

  function topicRecent(last, topic, idx, windowDays) {
    return topic && last[topic] != null && (idx - last[topic]) < windowDays;
  }

  function pinnedMoleculeNearby(id, idx) {
    for (var d = 1; d < 60; d++) {
      var future = DATA.pinned[infoFromIndex(idx + d).mmdd];
      if (future && future.moleculeId === id) return true;
    }
    return false;
  }

  function pinnedTopicSoon(topic, idx) {
    if (!topic) return false;
    for (var d = 1; d < 7; d++) {
      var pin = DATA.pinned[infoFromIndex(idx + d).mmdd];
      if (!pin) continue;
      if (pin.format === "trivia" && pin.trivia && pin.trivia.topic === topic) return true;
      if (pin.moleculeId) {
        var mol = moleculeById(pin.moleculeId);
        if (mol && mol.topic === topic) return true;
      }
    }
    return false;
  }

  function pinnedCategorySoon(category, idx) {
    if (!category) return false;
    for (var d = 1; d < 10; d++) {
      var pin = DATA.pinned[infoFromIndex(idx + d).mmdd];
      if (!pin || !pin.moleculeId) continue;
      var mol = moleculeById(pin.moleculeId);
      if (mol && mol.category === category) return true;
    }
    return false;
  }

  function triviaSubjects(item) {
    var list = [];
    if (item && item.subjects && item.subjects.length) list = item.subjects.slice();
    if (item && item.subject && list.indexOf(item.subject) === -1) list.push(item.subject);
    return list;
  }

  function subjectsRecent(lastSubject, subjects, idx, windowDays) {
    for (var i = 0; i < subjects.length; i++) {
      if (topicRecent(lastSubject, subjects[i], idx, windowDays)) return true;
    }
    return false;
  }

  function pinnedSubjectsSoon(subjects, idx) {
    if (!subjects.length) return false;
    for (var d = 1; d < 21; d++) {
      var pin = DATA.pinned[infoFromIndex(idx + d).mmdd];
      if (!pin) continue;
      if (pin.moleculeId && subjects.indexOf(pin.moleculeId) !== -1) return true;
      if (pin.format === "trivia" && pin.trivia) {
        var pinnedSubjects = triviaSubjects(pin.trivia);
        for (var i = 0; i < pinnedSubjects.length; i++) {
          if (subjects.indexOf(pinnedSubjects[i]) !== -1) return true;
        }
      }
    }
    return false;
  }

  function pickTrivia(idx, lastTopic, lastSubject, cursor) {
    var n = DATA.trivia.length;
    for (var step = 0; step < n; step++) {
      var item = DATA.trivia[(cursor + step) % n];
      var subjects = triviaSubjects(item);
      if (topicRecent(lastTopic, item.topic, idx, 7)) continue;
      if (pinnedTopicSoon(item.topic, idx)) continue;
      if (subjectsRecent(lastSubject, subjects, idx, 21)) continue;
      if (pinnedSubjectsSoon(subjects, idx)) continue;
      return { item: item, cursor: (cursor + step + 1) % n };
    }
    var fallback = DATA.trivia[cursor % n];
    return { item: fallback, cursor: (cursor + 1) % n };
  }

  function pickMolecule(idx, lastMol, lastSubject, lastCategory, lastTopic) {
    var best = null;
    var bestAge = -1;
    for (var i = 0; i < DATA.molecules.length; i++) {
      var mol = DATA.molecules[i];
      var age = lastMol[mol.id] == null ? 9999 : idx - lastMol[mol.id];
      if (age < 60) continue;
      if (topicRecent(lastTopic, mol.topic, idx, 7)) continue;
      if (pinnedTopicSoon(mol.topic, idx)) continue;
      if (topicRecent(lastSubject, mol.subject || mol.id, idx, 21)) continue;
      if (pinnedSubjectsSoon([mol.subject || mol.id], idx)) continue;
      if (topicRecent(lastCategory, mol.category, idx, 10)) continue;
      if (pinnedCategorySoon(mol.category, idx)) continue;
      if (pinnedMoleculeNearby(mol.id, idx)) continue;
      if (age > bestAge) {
        best = mol;
        bestAge = age;
      }
    }
    return best || DATA.molecules[positiveMod(idx, DATA.molecules.length)];
  }

  function buildChallenge(info, lastTopic, lastSubject, lastMol, lastCategory, triviaCursor) {
    var pin = DATA.pinned[info.mmdd];
    if (pin && pin.format === "trivia") {
      return {
        challenge: { format: "trivia", trivia: pin.trivia, pinned: pin, label: FORMAT_LABEL.trivia },
        triviaCursor: triviaCursor
      };
    }
    if (pin && (pin.format === "molecule" || pin.format === "element")) {
      var pinnedMol = moleculeById(pin.moleculeId);
      var kind = pin.format === "element" ? "element" : "molecule";
      return {
        challenge: { format: "molecule", pinned: pin, molecule: pinnedMol, label: FORMAT_LABEL[kind] },
        triviaCursor: triviaCursor
      };
    }
    var format = FORMATS[((info.dayIndex % 3) + 3) % 3];
    if (format === "trivia") {
      var picked = pickTrivia(info.dayIndex, lastTopic, lastSubject, triviaCursor);
      return {
        challenge: { format: "trivia", trivia: picked.item, label: FORMAT_LABEL.trivia },
        triviaCursor: picked.cursor
      };
    }
    if (format === "wordle") {
      var wIndex = positiveMod(info.dayIndex, DATA.words.length);
      return {
        challenge: { format: "wordle", word: DATA.words[wIndex], label: FORMAT_LABEL.wordle },
        triviaCursor: triviaCursor
      };
    }
    var mol = pickMolecule(info.dayIndex, lastMol, lastSubject, lastCategory, lastTopic);
    return {
      challenge: { format: "molecule", molecule: mol, label: FORMAT_LABEL.molecule },
      triviaCursor: triviaCursor
    };
  }

  function challengeFromPlan(info) {
    var slot = DATA.yearPlan && DATA.yearPlan[info.mmdd];
    if (!slot) return null;
    var pin = DATA.pinned[info.mmdd] || null;
    if (slot.format === "trivia") {
      var item = slot.pinned && pin ? pin.trivia : DATA.trivia[slot.index];
      return { format: "trivia", trivia: item, pinned: slot.pinned ? pin : null, label: FORMAT_LABEL.trivia };
    }
    if (slot.format === "wordle") {
      return { format: "wordle", word: slot.word, label: FORMAT_LABEL.wordle };
    }
    var mol = moleculeById(slot.id);
    var kind = slot.format === "element" ? "element" : "molecule";
    return { format: "molecule", molecule: mol, pinned: slot.pinned ? pin : null, label: FORMAT_LABEL[kind] };
  }

  function challengeFor(info) {
    var planned = challengeFromPlan(info);
    if (planned) return planned;
    if (scheduleMemo[info.key]) return scheduleMemo[info.key];
    var lastTopic = {};
    var lastSubject = {};
    var lastMol = {};
    var lastCategory = {};
    var triviaCursor = 0;
    var end = Math.max(info.dayIndex, 0);
    for (var idx = 0; idx <= end; idx++) {
      var day = infoFromIndex(idx);
      var built = buildChallenge(day, lastTopic, lastSubject, lastMol, lastCategory, triviaCursor);
      triviaCursor = built.triviaCursor;
      var ch = built.challenge;
      scheduleMemo[day.key] = ch;
      if (ch.format === "trivia") {
        if (ch.trivia.topic) lastTopic[ch.trivia.topic] = idx;
        triviaSubjects(ch.trivia).forEach(function (subject) { lastSubject[subject] = idx; });
      }
      if (ch.format === "molecule") {
        lastMol[ch.molecule.id] = idx;
        if (ch.molecule.topic) lastTopic[ch.molecule.topic] = idx;
        triviaSubjects(ch.molecule).forEach(function (subject) { lastSubject[subject] = idx; });
        if (ch.molecule.category) lastCategory[ch.molecule.category] = idx;
      }
    }
    scheduleBuiltTo = end;
    return scheduleMemo[info.key];
  }

  function positiveMod(n, m) { return ((n % m) + m) % m; }

  function moleculeById(id) {
    var banks = [DATA.molecules, DATA.elements || []];
    for (var b = 0; b < banks.length; b++) {
      for (var i = 0; i < banks[b].length; i++) {
        if (banks[b][i].id === id) return banks[b][i];
      }
    }
    return DATA.molecules[0];
  }

  function loadStore() {
    try {
      var raw = localStorage.getItem(STORE_KEY);
      if (!raw) return emptyStore();
      var parsed = JSON.parse(raw);
      if (!parsed || typeof parsed !== "object") return emptyStore();
      parsed.days = parsed.days || {};
      parsed.stats = migrateStats(parsed.stats || emptyStore().stats, parsed.days);
      return parsed;
    } catch (e) {
      return emptyStore();
    }
  }

  function emptyStore() {
    return {
      stats: {
        played: 0, won: 0,
        currentStreak: 0, maxStreak: 0, lastPlayed: "", lastWin: "",
        dailyCurrent: 0, dailyBest: 0, lastDailyWin: "",
        schoolCurrent: 0, schoolBest: 0, lastSchoolWin: ""
      },
      days: {}
    };
  }

  function saveStore() {
    try { localStorage.setItem(STORE_KEY, JSON.stringify(store)); } catch (e) {}
  }

  function weekdayOf(key) {
    var p = key.split("-").map(Number);
    return new Date(Date.UTC(p[0], p[1] - 1, p[2])).getUTCDay();
  }

  function isSchoolDay(key) {
    var day = weekdayOf(key);
    return day >= 1 && day <= 5;
  }

  function previousSchoolDay(key) {
    var cursor = shiftKey(key, -1);
    while (!isSchoolDay(cursor)) cursor = shiftKey(cursor, -1);
    return cursor;
  }

  function migrateStats(stats, days) {
    stats = stats || {};
    stats.played = stats.played || 0;
    stats.won = stats.won || 0;
    stats.currentStreak = stats.currentStreak || 0;
    stats.maxStreak = stats.maxStreak || 0;
    stats.lastPlayed = stats.lastPlayed || "";
    stats.lastWin = stats.lastWin || "";
    if (stats.dailyCurrent == null) stats.dailyCurrent = stats.currentStreak;
    if (stats.dailyBest == null) stats.dailyBest = stats.maxStreak;
    if (!stats.lastDailyWin) stats.lastDailyWin = stats.lastWin || "";
    if (stats.schoolCurrent == null || stats.schoolBest == null || stats.lastSchoolWin == null) {
      var rebuilt = rebuildSchoolStreak(days || {});
      if (stats.schoolCurrent == null) stats.schoolCurrent = rebuilt.current;
      if (stats.schoolBest == null) stats.schoolBest = rebuilt.best;
      if (stats.lastSchoolWin == null) stats.lastSchoolWin = rebuilt.last;
    }
    stats.currentStreak = stats.dailyCurrent || 0;
    stats.maxStreak = stats.dailyBest || 0;
    stats.lastWin = stats.lastDailyWin || "";
    return stats;
  }

  function rebuildSchoolStreak(days) {
    var keys = Object.keys(days).filter(function (key) {
      return /^\d{4}-\d{2}-\d{2}$/.test(key) && days[key] && days[key].done && days[key].won && isSchoolDay(key);
    }).sort();
    var current = 0;
    var best = 0;
    var last = "";
    keys.forEach(function (key) {
      if (last && previousSchoolDay(key) === last) current += 1;
      else current = 1;
      if (current > best) best = current;
      last = key;
    });
    return { current: current, best: best, last: last };
  }

  function refreshStreakIfMissed(s, info) {
    if (previewMode) return;
    var changed = false;
    var lastDaily = s.stats.lastDailyWin || s.stats.lastWin;
    if (lastDaily && s.stats.dailyCurrent) {
      var yest = shiftKey(info.key, -1);
      if (lastDaily !== info.key && lastDaily !== yest) {
        s.stats.dailyCurrent = 0;
        s.stats.currentStreak = 0;
        changed = true;
      }
    } else if (s.stats.lastPlayed) {
      var yesterday = shiftKey(info.key, -1);
      if (s.stats.lastPlayed !== info.key && s.stats.lastPlayed !== yesterday && s.stats.currentStreak) {
        s.stats.currentStreak = 0;
        s.stats.dailyCurrent = 0;
        changed = true;
      }
    }
    if (s.stats.lastSchoolWin && s.stats.schoolCurrent) {
      var needed = isSchoolDay(info.key) ? previousSchoolDay(info.key) : previousSchoolDay(info.key);
      if (s.stats.lastSchoolWin !== info.key && s.stats.lastSchoolWin !== needed) {
        s.stats.schoolCurrent = 0;
        changed = true;
      }
    }
    if (changed) saveStore();
  }

  function shiftKey(key, delta) {
    var p = key.split("-").map(Number);
    var d = new Date(p[0], p[1] - 1, p[2] + delta);
    return dateInfo(d).key;
  }

  function renderHeader() {
    var pretty = today.date.toLocaleDateString(undefined, { weekday: "long", year: "numeric", month: "long", day: "numeric" });
    els.dateLabel.textContent = pretty;
    els.formatLabel.textContent = challenge.label;
    if (challenge.pinned) {
      els.badge.hidden = false;
      els.badge.textContent = "On this day in " + challenge.pinned.year;
    } else {
      els.badge.hidden = true;
    }
    syncPinnedEvent();
  }

  function syncPinnedEvent() {
    if (!challenge.pinned || !dayState || !dayState.done) {
      els.eventLine.hidden = true;
      els.eventLine.textContent = "";
      return;
    }
    els.eventLine.hidden = false;
    els.eventLine.textContent = challenge.pinned.event;
  }

  function renderStats() {
    els.streak.textContent = String(store.stats.dailyCurrent || 0);
    els.maxStreak.textContent = String(store.stats.dailyBest || 0);
    if (els.schoolStreak) els.schoolStreak.textContent = String(store.stats.schoolCurrent || 0);
    if (els.schoolMax) els.schoolMax.textContent = String(store.stats.schoolBest || 0);
    els.played.textContent = String(store.stats.played || 0);
    els.won.textContent = String(store.stats.won || 0);
  }

  function renderYesterday() {
    var yKey = shiftKey(today.key, -1);
    var yInfo = dateInfo(new Date(today.y, today.m - 1, today.d - 1));
    var yChallenge = challengeFor(yInfo);
    var answer = answerText(yChallenge);
    var line = "Yesterday (" + yKey + ", " + yChallenge.label + "): " + answer;
    if (window.formatFormula) els.yesterday.innerHTML = formatFormula(line);
    else els.yesterday.textContent = line;
  }

  function answerText(ch) {
    if (ch.format === "trivia") return ch.trivia.choices[ch.trivia.answer];
    if (ch.format === "wordle") return ch.word;
    return ch.molecule.name;
  }

  function renderChallenge() {
    els.result.hidden = true;
    els.result.innerHTML = "";
    if (challenge.format === "trivia") renderTrivia();
    else if (challenge.format === "wordle") renderWordle();
    else renderMolecule();
    if (dayState && dayState.done) showResult(dayState);
  }

  function renderTrivia() {
    var item = challenge.trivia;
    var locked = dayState && dayState.done;
    var html = '<p class="prompt">' + chemHtml(item.q) + "</p><div class=\"choice-grid\" role=\"group\" aria-label=\"Answer choices\">";
    item.choices.forEach(function (choice, i) {
      var cls = "choice-btn";
      if (locked) {
        if (i === item.answer) cls += " is-right";
        else if (dayState.choice === i) cls += " is-wrong";
      }
      html += '<button type="button" class="' + cls + '" data-choice="' + i + '"' + (locked ? " disabled" : "") + ">" + chemHtml(choice) + "</button>";
    });
    html += "</div>";
    if (locked) {
      html += '<p class="explain">' + chemHtml(item.explain) + "</p>";
      html += structureForTrivia(item);
    }
    els.stage.innerHTML = html;
    if (!locked) {
      els.stage.querySelectorAll("[data-choice]").forEach(function (btn) {
        btn.addEventListener("click", function () {
          finishTrivia(Number(btn.getAttribute("data-choice")));
        });
      });
    }
  }

  function finishTrivia(choice) {
    var item = challenge.trivia;
    var won = choice === item.answer;
    dayState = {
      done: true,
      won: won,
      format: "trivia",
      choice: choice
    };
    recordFinish(dayState);
    dayState.share = shareTrivia(won);
    persistOpen();
    renderTrivia();
    showResult(dayState);
  }

  function shareTrivia(won) {
    return "Daily Chemistry Challenge " + today.key + "\nTrivia " + (won ? "✅" : "❌") + "\n" + shareStreakLine();
  }

  function renderWordle() {
    var answer = challenge.word;
    if (!dayState) {
      dayState = { done: false, won: false, format: "wordle", guesses: [], current: "" };
    }
    var guesses = dayState.guesses || [];
    var html = '<p class="prompt">Guess the 5-letter science word. You have 6 tries.</p>';
    html += '<div class="wordle-grid" aria-label="Guess grid">';
    for (var r = 0; r < 6; r++) {
      var guess = guesses[r] || "";
      var marks = guess ? scoreGuess(guess, answer) : [];
      var typing = (!dayState.done && r === guesses.length) ? (dayState.current || "") : "";
      html += '<div class="wordle-row">';
      for (var c = 0; c < 5; c++) {
        var letter = guess ? guess[c] : (typing[c] || "");
        var mark = marks[c] ? " " + marks[c] : "";
        html += '<span class="wordle-cell' + mark + '">' + escapeHtml(letter) + "</span>";
      }
      html += "</div>";
    }
    html += "</div>";
    html += '<p class="wordle-msg" id="wordle-msg" role="status"></p>';
    html += keyboardHtml(guesses, answer, dayState.done);
    if (!dayState.done) {
      html += '<div class="action-row"><button type="button" class="action is-primary" id="wordle-enter">Enter</button><button type="button" class="action" id="wordle-back">Delete</button></div>';
    } else if (!dayState.won) {
      html += '<p class="explain">The word was <strong>' + escapeHtml(answer) + "</strong>.</p>";
    } else {
      html += '<p class="explain">Solved in ' + guesses.length + (guesses.length === 1 ? " try." : " tries.") + "</p>";
    }
    var note = DATA.wordNotes && DATA.wordNotes[answer];
    if (note) html += '<p class="explain">' + chemHtml(note) + "</p>";
    els.stage.innerHTML = html;
    if (!dayState.done) bindWordle();
  }

  function keyboardHtml(guesses, answer, done) {
    var rank = { absent: 1, present: 2, correct: 3 };
    var best = {};
    guesses.forEach(function (g) {
      var marks = scoreGuess(g, answer);
      for (var i = 0; i < 5; i++) {
        var L = g[i];
        if (!best[L] || rank[marks[i]] > rank[best[L]]) best[L] = marks[i];
      }
    });
    var rows = ["QWERTYUIOP", "ASDFGHJKL", "ZXCVBNM"];
    var html = '<div class="kbd" aria-label="On-screen keyboard">';
    rows.forEach(function (row) {
      html += '<div class="kbd-row">';
      row.split("").forEach(function (L) {
        html += '<button type="button" class="kbd-key' + (best[L] ? " " + best[L] : "") + '" data-key="' + L + '"' + (done ? " disabled" : "") + ">" + L + "</button>";
      });
      html += "</div>";
    });
    html += "</div>";
    return html;
  }

  function bindWordle() {
    els.stage.querySelectorAll("[data-key]").forEach(function (btn) {
      btn.addEventListener("click", function () { typeLetter(btn.getAttribute("data-key")); });
    });
    var enter = document.getElementById("wordle-enter");
    var back = document.getElementById("wordle-back");
    if (enter) enter.addEventListener("click", submitGuess);
    if (back) back.addEventListener("click", deleteLetter);
  }

  function typeLetter(L) {
    if (!dayState || dayState.done || challenge.format !== "wordle") return;
    dayState.current = dayState.current || "";
    if (dayState.current.length >= 5) return;
    dayState.current += L;
    persistOpen();
    renderWordle();
  }

  function deleteLetter() {
    if (!dayState || dayState.done) return;
    dayState.current = (dayState.current || "").slice(0, -1);
    persistOpen();
    renderWordle();
  }

  function submitGuess() {
    if (!dayState || dayState.done) return;
    var guess = (dayState.current || "").toUpperCase();
    var msg = document.getElementById("wordle-msg");
    if (!/^[A-Z]{5}$/.test(guess)) {
      if (msg) msg.textContent = "Enter a 5-letter word.";
      return;
    }
    dayState.guesses = dayState.guesses || [];
    dayState.guesses.push(guess);
    dayState.current = "";
    if (guess === challenge.word) {
      dayState.done = true;
      dayState.won = true;
      recordFinish(dayState);
      dayState.share = shareWordle(true);
      persistOpen();
      renderWordle();
      showResult(dayState);
      return;
    }
    if (dayState.guesses.length >= 6) {
      dayState.done = true;
      dayState.won = false;
      recordFinish(dayState);
      dayState.share = shareWordle(false);
      persistOpen();
      renderWordle();
      showResult(dayState);
      return;
    }
    persistOpen();
    renderWordle();
  }

  function scoreGuess(guess, answer) {
    var res = ["absent", "absent", "absent", "absent", "absent"];
    var counts = {};
    for (var i = 0; i < 5; i++) counts[answer[i]] = (counts[answer[i]] || 0) + 1;
    for (i = 0; i < 5; i++) {
      if (guess[i] === answer[i]) {
        res[i] = "correct";
        counts[guess[i]]--;
      }
    }
    for (i = 0; i < 5; i++) {
      if (res[i] === "correct") continue;
      if (counts[guess[i]] > 0) {
        res[i] = "present";
        counts[guess[i]]--;
      }
    }
    return res;
  }

  function shareWordle(won) {
    var lines = ["Daily Chemistry Challenge " + today.key, "Chemdle " + (won ? dayState.guesses.length : "X") + "/6"];
    (dayState.guesses || []).forEach(function (g) {
      lines.push(scoreGuess(g, challenge.word).map(function (m) {
        return m === "correct" ? "🟩" : m === "present" ? "🟨" : "⬛";
      }).join(""));
    });
    lines.push(shareStreakLine());
    return lines.join("\n");
  }

  function renderMolecule() {
    var mol = challenge.molecule;
    if (!dayState) {
      dayState = { done: false, won: false, format: "molecule", hints: 1, guesses: [], wrong: [] };
    }
    var hints = Math.max(1, dayState.hints || 1);
    var noun = (mol.kind === "element" || challenge.label === "Mystery Element") ? "element" : "molecule";
    var html = '<p class="prompt">Name the mystery ' + noun + '. Fewer hints means more stars.</p>';
    html += '<ol class="hint-list">';
    for (var i = 0; i < hints; i++) {
      html += "<li>" + chemHtml(mol.hints[i]) + "</li>";
    }
    html += "</ol>";
    html += '<p class="hint-count">Hints revealed: ' + hints + " of 5</p>";
    if (!dayState.done) {
      if (hints < 5) {
        html += '<button type="button" class="action" id="next-hint">Reveal next hint</button>';
      }
      html += '<form id="mol-form" class="guess-form"><label for="mol-guess">Your guess</label>';
      html += '<input id="mol-guess" name="guess" type="text" autocomplete="off" maxlength="80" placeholder="Type the name">';
      html += '<button type="submit" class="action is-primary">Check guess</button></form>';
      html += '<p class="wordle-msg" id="mol-msg" role="status"></p>';
      if (hints >= 5) {
        html += '<div class="choice-grid" role="group" aria-label="Multiple choice fallback">';
        fallbackChoices(mol).forEach(function (name) {
          html += '<button type="button" class="choice-btn" data-mol="' + escapeHtml(name) + '">' + escapeHtml(name) + "</button>";
        });
        html += "</div>";
      }
    } else {
      html += '<p class="explain"><strong>' + escapeHtml(mol.name) + "</strong>";
      if (mol.formula) html += " · " + chemHtml(mol.formula);
      html += "</p>" + structureFigure(mol.id, mol.name);
      html += "<p class=\"explain\">" + chemHtml(mol.history) + "</p>";
    }
    els.stage.innerHTML = html;
    syncPinnedEvent();
    if (!dayState.done) bindMolecule();
  }

  function fallbackChoices(mol) {
    var bank = (mol.kind === "element" && DATA.elements && DATA.elements.length) ? DATA.elements : DATA.molecules;
    var names = [mol.name];
    var start = positiveMod(today.dayIndex, bank.length);
    for (var i = 0; i < bank.length && names.length < 4; i++) {
      var other = bank[(start + i) % bank.length];
      if (other.id !== mol.id && names.indexOf(other.name) === -1) names.push(other.name);
    }
    return names.sort(function (a, b) {
      return hash(a + today.key) - hash(b + today.key);
    });
  }

  function hash(s) {
    var h = 0;
    for (var i = 0; i < s.length; i++) h = ((h << 5) - h + s.charCodeAt(i)) | 0;
    return h;
  }

  function bindMolecule() {
    var next = document.getElementById("next-hint");
    if (next) next.addEventListener("click", function () {
      dayState.hints = Math.min(5, (dayState.hints || 1) + 1);
      persistOpen();
      renderMolecule();
    });
    var form = document.getElementById("mol-form");
    if (form) form.addEventListener("submit", function (ev) {
      ev.preventDefault();
      var input = document.getElementById("mol-guess");
      checkMolecule(input ? input.value : "", false);
    });
    els.stage.querySelectorAll("[data-mol]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        checkMolecule(btn.getAttribute("data-mol"), true);
      });
    });
  }

  function normalize(s) {
    return String(s || "").toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
  }

  function moleculeMatches(guess, mol) {
    var g = normalize(guess);
    if (!g) return false;
    var aliases = (mol.aliases || []).concat([mol.name]);
    for (var i = 0; i < aliases.length; i++) {
      var a = normalize(aliases[i]);
      if (g === a) return true;
      if (a.length >= 4 && (g.indexOf(a) !== -1 || a.indexOf(g) !== -1 && g.length >= 4)) return true;
    }
    return false;
  }

  function checkMolecule(guess, fromChoice) {
    var mol = challenge.molecule;
    var msg = document.getElementById("mol-msg");
    if (moleculeMatches(guess, mol) || (fromChoice && guess === mol.name)) {
      dayState.done = true;
      dayState.won = true;
      dayState.stars = starCount(dayState.hints || 1, fromChoice);
      recordFinish(dayState);
      dayState.share = shareMolecule(true);
      persistOpen();
      renderMolecule();
      showResult(dayState);
      return;
    }
    dayState.wrong = dayState.wrong || [];
    dayState.wrong.push(guess);
    if ((dayState.hints || 1) >= 5 && (dayState.wrong.length >= 6 || fromChoice)) {
      dayState.done = true;
      dayState.won = false;
      dayState.stars = 0;
      recordFinish(dayState);
      dayState.share = shareMolecule(false);
      persistOpen();
      renderMolecule();
      showResult(dayState);
      return;
    }
    if (msg) msg.textContent = "Not quite. Try again, or reveal another hint.";
    persistOpen();
  }

  function starCount(hints, fromChoice) {
    if (fromChoice) return 1;
    return Math.max(1, 6 - hints);
  }

  function shareMolecule(won) {
    var stars = dayState.stars || 0;
    var grid = "";
    for (var i = 0; i < 5; i++) grid += i < stars ? "★" : "☆";
    return "Daily Chemistry Challenge " + today.key + "\n" + challenge.label + " " + (won ? grid : "☆☆☆☆☆") + "\nHints " + (dayState.hints || 1) + "/5\n" + shareStreakLine();
  }

  function shareStreakLine() {
    return "🔥 Daily " + (store.stats.dailyCurrent || 0) + " · School-day " + (store.stats.schoolCurrent || 0);
  }

  function persistOpen() {
    store.days[today.key] = JSON.parse(JSON.stringify(dayState));
    saveStore();
  }

  function recordFinish(state) {
    var already = store.days[today.key] && store.days[today.key].done;
    store.days[today.key] = state;
    if (!already && !previewMode) {
      store.stats.played = (store.stats.played || 0) + 1;
      if (state.won) {
        store.stats.won = (store.stats.won || 0) + 1;
        var yest = shiftKey(today.key, -1);
        if (store.stats.lastDailyWin === yest) store.stats.dailyCurrent = (store.stats.dailyCurrent || 0) + 1;
        else store.stats.dailyCurrent = 1;
        store.stats.lastDailyWin = today.key;
        if (store.stats.dailyCurrent > (store.stats.dailyBest || 0)) store.stats.dailyBest = store.stats.dailyCurrent;
        if (isSchoolDay(today.key)) {
          if (store.stats.lastSchoolWin === previousSchoolDay(today.key)) store.stats.schoolCurrent = (store.stats.schoolCurrent || 0) + 1;
          else store.stats.schoolCurrent = 1;
          store.stats.lastSchoolWin = today.key;
          if (store.stats.schoolCurrent > (store.stats.schoolBest || 0)) store.stats.schoolBest = store.stats.schoolCurrent;
        }
      } else {
        store.stats.dailyCurrent = 0;
        if (isSchoolDay(today.key)) store.stats.schoolCurrent = 0;
      }
      store.stats.currentStreak = store.stats.dailyCurrent || 0;
      store.stats.maxStreak = store.stats.dailyBest || 0;
      store.stats.lastWin = store.stats.lastDailyWin || "";
      store.stats.lastPlayed = today.key;
    }
    saveStore();
    renderStats();
  }

  function showResult(state) {
    var title = state.won ? "Solved" : "Come back tomorrow";
    var detail = state.won ? "Nice work. Your result is saved on this device." : "The answer is saved in Yesterday’s reveal after midnight.";
    if (state.format === "molecule" && state.won) detail = "You earned " + (state.stars || 1) + " star" + ((state.stars || 1) === 1 ? "" : "s") + ".";
    els.result.hidden = false;
    els.result.innerHTML =
      "<h2>" + title + "</h2>" +
      "<p>" + detail + "</p>" +
      '<pre class="share-text" id="share-text">' + escapeHtml(state.share || "") + "</pre>" +
      '<button type="button" class="action is-primary" id="copy-share">Copy result</button>' +
      '<p class="wordle-msg" id="copy-msg" role="status"></p>';
    var btn = document.getElementById("copy-share");
    if (btn) btn.addEventListener("click", copyShare);
  }

  function copyShare() {
    var text = (dayState && dayState.share) || "";
    var msg = document.getElementById("copy-msg");
    function ok() { if (msg) msg.textContent = "Copied. The share text has no spoilers."; }
    function fail() { if (msg) msg.textContent = "Copy failed. Select the result text and copy it yourself."; }
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(ok, fail);
    } else {
      fail();
    }
  }

  function escapeHtml(s) {
    return String(s).replace(/[&<>"']/g, function (ch) {
      return ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[ch];
    });
  }

  document.addEventListener("keydown", function (ev) {
    if (challenge.format !== "wordle" || !dayState || dayState.done) return;
    if (ev.ctrlKey || ev.metaKey || ev.altKey) return;
    if (ev.key === "Enter") { ev.preventDefault(); submitGuess(); }
    else if (ev.key === "Backspace") { ev.preventDefault(); deleteLetter(); }
    else if (/^[a-zA-Z]$/.test(ev.key)) { ev.preventDefault(); typeLetter(ev.key.toUpperCase()); }
  });
})();
