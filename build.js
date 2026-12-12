#!/usr/bin/env node
// DeutschPfad lesson generator.
//   node build.js
// Reads content/<level>/<section>-NN.json, checks it, and writes lessons/<level>-<section>-<n>.html.
// Lesson titles come from levels/level.js (one place for both the level pages and the lesson pages).
// A lesson without a content file gets a "coming soon" page, so no link ever leads to a 404.

const fs = require("fs"), path = require("path"), vm = require("vm");
const ROOT = __dirname;
const read = f => fs.readFileSync(path.join(ROOT, f), "utf8");
const LEVELS = ["a1", "a2", "b1", "b2", "c1"];
const SECTIONS = ["grammar", "listening", "conversation"];

// ---------- Titles ----------
const DATA = vm.runInNewContext("(" + read("levels/level.js").match(/const DATA = (\{[\s\S]*?\n\});/)[1] + ")");

// ---------- Checks ----------
const str = x => typeof x === "string" && x.length > 0;
const tuple = n => it => Array.isArray(it) && it.length === n && it.every(str) ? null : "must be " + n + " non-empty texts";
const pair = it => Array.isArray(it) && (it.length === 2 || (it.length === 3 && it[2] === "note")) && str(it[0]) && str(it[1])
  ? null : 'must be [English, Arabic] or [English, Arabic, "note"]';
const mc = it => Array.isArray(it) && it.length === 3 && Array.isArray(it[0]) && it[0].length === 2 && it[0].every(str)
  && Array.isArray(it[1]) && it[1].length >= 2 && it[1].every(str) && Number.isInteger(it[2]) && it[2] >= 0 && it[2] < it[1].length
  ? null : "must be [[question EN, question AR], [options], index of the correct option]";
const reorder = it => Array.isArray(it) && it.length === 3 && Array.isArray(it[0]) && it[0].length >= 2 && it[0].every(str) && str(it[1]) && str(it[2])
  ? null : "must be [[words in the right order], hint EN, hint AR]";

const SCHEMA = {
  grammar:      { explanation: pair, examples: tuple(4), multipleChoice: mc, reorder },
  listening:    { vocab: tuple(3), dialogue: tuple(4), dictation: tuple(2), multipleChoice: mc },
  conversation: { phrases: tuple(3), dialogue: tuple(4), multipleChoice: mc, reorder, say: tuple(2) }
};

function check(section, d, file) {
  const errs = [];
  for (const [key, test] of Object.entries(SCHEMA[section])) {
    const v = d[key];
    if (!Array.isArray(v) || v.length === 0) { errs.push(file + ': "' + key + '" must be a non-empty list'); continue; }
    v.forEach((item, i) => { const e = test(item); if (e) errs.push(file + ": " + key + "[" + i + "] " + e); });
  }
  if (d.voices !== undefined && (typeof d.voices !== "object" || Array.isArray(d.voices) || !Object.values(d.voices).every(v => v === "m" || v === "f")))
    errs.push(file + ': "voices" must look like { "Anna": "f", "Tom": "m" }');
  return errs;
}

// ---------- Page building ----------
const esc = s => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const fill = (tpl, vars) => Object.keys(vars).reduce((s, k) => s.split("{{" + k + "}}").join(vars[k]), tpl);
const layout = read("templates/layout.html");
const mains = Object.fromEntries(SECTIONS.map(s => [s, read("templates/" + s + ".html")]));
const soonMain = read("templates/soon.html");
const SOON_TEXT = { en: { soon: "This lesson is coming soon." }, ar: { soon: "هذا الدرس قادم قريبًا." } };
const SEC_EN = { grammar: "Grammar", listening: "Listening", conversation: "Conversation" };

const contentFile = (lv, sec, n) => "content/" + lv + "/" + sec + "-" + String(n).padStart(2, "0") + ".json";
const exists = f => fs.existsSync(path.join(ROOT, f));

let built = 0, soon = 0; const errors = [];
fs.mkdirSync(path.join(ROOT, "lessons"), { recursive: true });

for (const lv of LEVELS) for (const sec of SECTIONS) {
  const titles = DATA[lv][sec], total = titles.length;
  titles.forEach((tt, i) => {
    const n = i + 1, [titleEn, titleAr] = tt.split("|"), file = contentFile(lv, sec, n);
    const meta = { level: lv, section: sec, n, total, titleEn, titleAr };
    const backHref = "../levels/" + lv + ".html#" + sec;
    const back = '<a href="' + backHref + '" data-i18n="to_level">Back</a>';
    let html;

    if (exists(file)) {
      let d;
      try { d = JSON.parse(read(file)); } catch (e) { errors.push(file + ": invalid JSON (" + e.message + ")"); return; }
      const errs = check(sec, d, file);
      if (errs.length) { errors.push(...errs); return; }
      const next = n < total && exists(contentFile(lv, sec, n + 1))
        ? '\n        <a class="btn dark" href="' + lv + "-" + sec + "-" + (n + 1) + '.html" data-i18n="next">Next lesson</a>' : "";
      html = fill(layout, {
        TITLE: esc(titleEn), LEVEL: lv.toUpperCase(), BACK_HREF: backHref, PROGRESS: Math.round(n / total * 100),
        KICKER: lv.toUpperCase() + " · " + SEC_EN[sec] + " · Lesson " + n + " of " + total,
        LESSON_JSON: JSON.stringify({ meta, ...d }).replace(/</g, "\\u003c"),
        SCRIPTS: '<script src="' + sec + '.js" defer></script>\n  <script type="module" src="progress.js"></script>\n  <script src="../main.js" defer></script>',
        MAIN: fill(mains[sec], { BACK_HREF: backHref, NEXT_LINK: next })
      });
      built++;
    } else {
      html = fill(layout, {
        TITLE: esc(titleEn), LEVEL: lv.toUpperCase(), BACK_HREF: backHref, PROGRESS: Math.round(n / total * 100),
        KICKER: lv.toUpperCase() + " · " + SEC_EN[sec] + " · Lesson " + n + " of " + total,
        LESSON_JSON: JSON.stringify({ meta }),
        SCRIPTS: "<script>window.PAGE_TEXT = " + JSON.stringify(SOON_TEXT) + "; applyMeta(window.PAGE_TEXT);</script>\n  <script src=\"../main.js\" defer></script>",
        MAIN: fill(soonMain, { NAV: '<div class="lessonnav">' + back + "</div>" })
      });
      soon++;
    }
    fs.writeFileSync(path.join(ROOT, "lessons", lv + "-" + sec + "-" + n + ".html"), html);
  });
}

console.log("Built " + built + " lessons and " + soon + " “coming soon” pages.");
if (errors.length) { console.error("\n" + errors.length + " problem(s):\n- " + errors.join("\n- ")); process.exit(1); }
