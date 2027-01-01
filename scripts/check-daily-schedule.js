#!/usr/bin/env node
/* Check the deterministic daily-challenge plan.
   Windows: 2027-01-01..2027-12-31 and 2027-01-02..2028-01-01.
   No trivia question, Chemdle word, or mystery item may repeat.
   Same topic must be at least 7 days apart.
   Same Chemdle theme must be at least 14 days apart.
   Same subject must be at least 21 days apart.
   An earlier item must not spoil a later answer within 21 days.
   Pinned dates stay on their calendar days. */
const fs = require("fs");
const path = require("path");
const vm = require("vm");

const root = path.join(__dirname, "..");

function el() {
  return { textContent: "", innerHTML: "", hidden: true, value: "", addEventListener() {}, querySelectorAll() { return []; }, setAttribute() {} };
}

function loadScheduler() {
  const sandbox = {
    window: {},
    document: { getElementById: () => el(), addEventListener() {}, querySelectorAll() { return []; } },
    location: { search: "?date=2027-06-01" },
    URLSearchParams,
    Intl,
    console,
    localStorage: { getItem() { return null; }, setItem() {} },
    setInterval() { return 0; }
  };
  sandbox.window = sandbox;
  vm.createContext(sandbox);
  vm.runInContext(fs.readFileSync(path.join(root, "assets/daily-challenge-data.js"), "utf8"), sandbox);
  let js = fs.readFileSync(path.join(root, "assets/daily-challenge.js"), "utf8");
  js = js.replace(
    "var challenge = challengeFor(today);",
    "var challenge = challengeFor(today); window.__challengeFor = challengeFor; window.__dateInfo = dateInfo;"
  );
  vm.runInContext(js, sandbox);
  return sandbox;
}

function itemTopic(ch) {
  if (ch.format === "trivia") return ch.trivia.topic || "";
  if (ch.format === "molecule") return ch.molecule.topic || "";
  return "";
}

function itemSubjects(ch) {
  if (ch.format === "trivia") {
    const list = (ch.trivia.subjects || []).slice();
    return list;
  }
  if (ch.format === "molecule") return [ch.molecule.id];
  return [];
}

function itemKey(ch) {
  if (ch.format === "trivia") return "trivia:" + ch.trivia.q;
  if (ch.format === "wordle") return "word:" + ch.word;
  return "mystery:" + ch.molecule.id;
}

function itemAnswer(ch) {
  if (ch.format === "trivia") return ch.trivia.choices[ch.trivia.answer];
  if (ch.format === "wordle") return ch.word;
  return ch.molecule.name;
}

function itemText(ch) {
  if (ch.format === "trivia") return [ch.trivia.q, ch.trivia.choices.join(" "), ch.trivia.explain].join(" ");
  if (ch.format === "wordle") return ch.word;
  return (ch.molecule.hints || []).join(" ");
}

function rowsBetween(sandbox, start, end) {
  const rows = [];
  const d = new Date(start);
  let seq = 0;
  while (d <= end) {
    const info = sandbox.__dateInfo(new Date(d.getFullYear(), d.getMonth(), d.getDate()));
    rows.push({
      key: info.key,
      idx: seq++,
      ch: sandbox.__challengeFor(info),
      pinned: !!sandbox.DAILY_CHALLENGE_DATA.pinned[info.mmdd]
    });
    d.setDate(d.getDate() + 1);
  }
  return rows;
}

function containsAnswer(text, answer) {
  if (!answer || answer.length < 4) return false;
  const escaped = answer.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  return new RegExp("\\b" + escaped + "\\b", "i").test(text);
}

function check(rows, label) {
  const problems = [];
  const seen = new Map();
  for (const row of rows) {
    const key = itemKey(row.ch);
    if (seen.has(key)) problems.push({ bothPinned: false, text: "repeat " + key + " " + seen.get(key) + " " + row.key });
    else seen.set(key, row.key);
  }
  for (let i = 0; i < rows.length; i++) {
    for (let j = i + 1; j < rows.length; j++) {
      const gap = rows[j].idx - rows[i].idx;
      const a = rows[i];
      const b = rows[j];
      const bothPinned = a.pinned && b.pinned;
      if (a.ch.format === "wordle" && b.ch.format === "wordle") {
        const themes = sandbox.DAILY_CHALLENGE_DATA.wordThemes || {};
        const themeA = themes[a.ch.word];
        const themeB = themes[b.ch.word];
        if (!themeA || !themeB) {
          problems.push({ bothPinned: false, text: "chemdle theme missing " + a.ch.word + " " + b.ch.word });
        } else if (themeA === themeB && gap < 14) {
          problems.push({ bothPinned: false, text: "chemdle theme " + themeA + " " + a.key + " " + b.key + " gap " + gap });
        }
      }
      if (a.ch.format !== "wordle" && b.ch.format !== "wordle") {
        const topicA = itemTopic(a.ch);
        const topicB = itemTopic(b.ch);
        if (topicA && topicA === topicB && gap < 7) {
          problems.push({ bothPinned, text: "topic " + topicA + " " + a.key + " " + b.key + " gap " + gap });
        }
        if (gap < 21) {
          const sb = itemSubjects(b.ch);
          for (const subject of itemSubjects(a.ch)) {
            if (sb.includes(subject)) {
              problems.push({ bothPinned, text: "subject " + subject + " " + a.key + " " + b.key + " gap " + gap });
            }
          }
          const later = itemAnswer(b.ch);
          if (containsAnswer(itemText(a.ch), later)) {
            problems.push({ bothPinned, text: "spoiler " + later + " " + a.key + " -> " + b.key });
          }
        }
      }
    }
  }
  const movable = problems.filter((p) => !p.bothPinned);
  const pinnedOnly = problems.filter((p) => p.bothPinned);
  console.log(label + ": " + rows.length + " days, movable violations " + movable.length + ", pinned-pinned kept " + pinnedOnly.length);
  movable.slice(0, 30).forEach((p) => console.log("  FAIL " + p.text));
  pinnedOnly.forEach((p) => console.log("  PINNED " + p.text));
  return movable.length === 0;
}

const sandbox = loadScheduler();
if (!sandbox.DAILY_CHALLENGE_DATA.yearPlan) {
  console.log("CHECK FAILED missing yearPlan");
  process.exit(1);
}
const bank = sandbox.DAILY_CHALLENGE_DATA;
if (!Array.isArray(bank.words) || bank.words.length < 125) {
  console.log("CHECK FAILED Chemdle word count " + ((bank.words && bank.words.length) || 0));
  process.exit(1);
}
for (const word of bank.words) {
  if (!bank.wordNotes || !bank.wordNotes[word]) {
    console.log("CHECK FAILED missing note " + word);
    process.exit(1);
  }
  if (!bank.wordThemes || !bank.wordThemes[word]) {
    console.log("CHECK FAILED missing theme " + word);
    process.exit(1);
  }
}
const windows = [
  ["2027-01-01..2027-12-31", new Date(2027, 0, 1), new Date(2027, 11, 31)],
  ["2027-01-02..2028-01-01", new Date(2027, 0, 2), new Date(2028, 0, 1)]
];
let ok = true;
for (const [label, start, end] of windows) {
  if (!check(rowsBetween(sandbox, start, end), label)) ok = false;
}
if (!ok) {
  console.log("CHECK FAILED");
  process.exit(1);
}
console.log("CHECK PASSED");
