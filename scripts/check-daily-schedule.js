#!/usr/bin/env node
/* Check daily-challenge spacing for two 365-day windows.
   Same topic must be at least 7 days apart.
   Same subject must be at least 21 days apart.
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
    if (ch.trivia.subject && !list.includes(ch.trivia.subject)) list.push(ch.trivia.subject);
    return list;
  }
  if (ch.format === "molecule") {
    const list = (ch.molecule.subjects || []).slice();
    const id = ch.molecule.subject || ch.molecule.id;
    if (id && !list.includes(id)) list.push(id);
    return list;
  }
  return [];
}

function rowsBetween(sandbox, start, end) {
  const rows = [];
  const d = new Date(start);
  while (d <= end) {
    const info = sandbox.__dateInfo(new Date(d.getFullYear(), d.getMonth(), d.getDate()));
    rows.push({
      key: info.key,
      idx: info.dayIndex,
      ch: sandbox.__challengeFor(info),
      pinned: !!sandbox.DAILY_CHALLENGE_DATA.pinned[info.mmdd]
    });
    d.setDate(d.getDate() + 1);
  }
  return rows;
}

function check(rows, label) {
  const problems = [];
  for (let i = 0; i < rows.length; i++) {
    for (let j = i + 1; j < rows.length; j++) {
      const gap = rows[j].idx - rows[i].idx;
      if (gap >= 21) break;
      const a = rows[i];
      const b = rows[j];
      if (a.ch.format === "wordle" || b.ch.format === "wordle") continue;
      const bothPinned = a.pinned && b.pinned;
      const topicA = itemTopic(a.ch);
      const topicB = itemTopic(b.ch);
      if (topicA && topicA === topicB && gap < 7) {
        problems.push({
          bothPinned,
          text: "topic " + topicA + " " + a.key + " " + b.key + " gap " + gap
        });
      }
      if (gap < 21) {
        const sb = itemSubjects(b.ch);
        for (const subject of itemSubjects(a.ch)) {
          if (sb.includes(subject)) {
            problems.push({
              bothPinned,
              text: "subject " + subject + " " + a.key + " " + b.key + " gap " + gap
            });
          }
        }
      }
    }
  }
  const movable = problems.filter((p) => !p.bothPinned);
  const pinnedOnly = problems.filter((p) => p.bothPinned);
  console.log(label + ": " + rows.length + " days, movable violations " + movable.length + ", pinned-pinned kept " + pinnedOnly.length);
  movable.forEach((p) => console.log("  FAIL " + p.text));
  pinnedOnly.forEach((p) => console.log("  PINNED " + p.text));
  return movable.length === 0;
}

const sandbox = loadScheduler();
const windows = [
  ["2027-01-01..2027-12-31", new Date(2027, 0, 1), new Date(2027, 11, 31)],
  ["2026-12-31..2027-12-30", new Date(2026, 11, 31), new Date(2027, 11, 30)]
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
