// ---------- Texts (English / Arabic) ----------
window.PAGE_TEXT = {
  en: {
    title: "Placement Test – DeutschPfad",
    h1: "Placement Test",
    lead: "20 questions from A1 to C1. If you are not sure, choose “I don’t know” instead of guessing.",
    start: "Start the test",
    question: "Question", instruction: "Choose the word that completes the sentence.",
    idk: "I don’t know",
    result_title: "Your suggested starting level",
    correct_count: "Correct answers",
    by_level: "Your results by level",
    start_lvl: "Start", retake: "Retake the test",
    d1: "Beginner", d2: "Elementary", d3: "Intermediate", d4: "Upper intermediate", d5: "Advanced"
  },
  ar: {
    title: "اختبار تحديد المستوى – DeutschPfad",
    h1: "اختبار تحديد المستوى",
    lead: "20 سؤالًا من A1 إلى C1. إذا لم تكن متأكدًا فاختر “لا أعرف” بدل التخمين.",
    start: "ابدأ الاختبار",
    question: "السؤال", instruction: "اختر الكلمة التي تكمل الجملة.",
    idk: "لا أعرف",
    result_title: "المستوى المقترح للبدء",
    correct_count: "الإجابات الصحيحة",
    by_level: "نتائجك حسب المستوى",
    start_lvl: "ابدأ المستوى", retake: "أعد الاختبار",
    d1: "مبتدئ", d2: "أساسي", d3: "متوسط", d4: "فوق المتوسط", d5: "متقدم"
  }
};

// ---------- Questions: [sentence, options, index of the correct option] ----------
const LEVELS = ["A1", "A2", "B1", "B2", "C1"];   // 4 questions each, in this order
const QUESTIONS = [
  // A1
  ["Ich ___ Anna.", ["bin", "bist", "ist", "sind"], 0],
  ["Das ist ___ Buch.", ["ein", "eine", "einen", "einem"], 0],
  ["Wie ___ du?", ["heiße", "heißt", "heißen", "heiß"], 1],
  ["Wir ___ aus Algerien.", ["komme", "kommst", "kommt", "kommen"], 3],
  // A2
  ["Gestern ___ ich ins Kino gegangen.", ["habe", "bin", "war", "wurde"], 1],
  ["Ich möchte ___ Kaffee.", ["ein", "eine", "einen", "einem"], 2],
  ["Es regnet, ___ bleibe ich zu Hause.", ["deshalb", "weil", "dass", "ob"], 0],
  ["Kannst du mir bitte ___?", ["helfen", "hilfst", "geholfen", "half"], 0],
  // B1
  ["Ich bleibe zu Hause, ___ ich krank bin.", ["weil", "deshalb", "aber", "sondern"], 0],
  ["Wenn ich mehr Zeit ___, würde ich reisen.", ["habe", "hätte", "hatte", "haben"], 1],
  ["Das ist der Mann, ___ ich gestern getroffen habe.", ["der", "den", "dem", "dessen"], 1],
  ["Er fragt, ___ ich morgen kommen kann.", ["ob", "dass", "wenn", "weil"], 0],
  // B2
  ["Das Projekt ___ letzte Woche von dem Team abgeschlossen.", ["wurde", "wird", "worden", "ist"], 0],
  ["Je mehr man übt, ___ besser wird man.", ["desto", "so", "als", "wie"], 0],
  ["Er tat so, ___ er alles verstehen würde.", ["als ob", "ob als", "wenn dass", "damit"], 0],
  ["Trotz ___ Regens gingen wir spazieren.", ["der", "des", "dem", "den"], 1],
  // C1
  ["Hätte ich das gewusst, ___ ich anders entschieden.", ["hätte", "habe", "würde", "wäre"], 0],
  ["Das Gesetz tritt am 1. Januar in ___.", ["Kraft", "Macht", "Gang", "Wirkung"], 0],
  ["Sie bestand ___, den Vertrag noch einmal zu prüfen.", ["darauf", "daran", "dazu", "davon"], 0],
  ["Der Vorschlag, ___ Umsetzung viel Geld kostet, wurde abgelehnt.", ["dessen", "deren", "dem", "den"], 0]
];
const PASS = 3;                                   // correct answers needed (out of 4) to pass a level

// ---------- State ----------
let stage = "intro", idx = 0;
let answers = [];                                 // chosen option index, or -1 for "I don't know"

function t() { return window.PAGE_TEXT[document.documentElement.lang === "ar" ? "ar" : "en"]; }
function el(tag, cls, text) { const e = document.createElement(tag); if (cls) e.className = cls; if (text !== undefined) e.textContent = text; return e; }

function scoresByLevel() {
  return LEVELS.map((L, k) => {
    let n = 0;
    for (let i = k * 4; i < k * 4 + 4; i++) if (answers[i] === QUESTIONS[i][2]) n++;
    return n;
  });
}

// The suggested level is the first one that was not passed (C1 if all were passed).
function suggested(scores) {
  const k = scores.findIndex(s => s < PASS);
  return k === -1 ? LEVELS.length - 1 : k;
}

// ---------- Rendering ----------
function render() {
  const T = t(), box = document.getElementById("test");
  box.innerHTML = "";
  document.getElementById("bar").style.width = (stage === "result" ? 100 : idx / QUESTIONS.length * 100) + "%";

  if (stage === "intro") {
    const card = el("div", "qcard");
    card.appendChild(el("p", "q", T.lead));
    const b = el("button", "btn small", T.start); b.type = "button";
    b.onclick = () => { stage = "q"; idx = 0; answers = []; render(); };
    card.appendChild(b);
    box.appendChild(card);
    return;
  }

  if (stage === "q") {
    const q = QUESTIONS[idx];
    const card = el("div", "qcard");
    card.appendChild(el("p", "hint", T.question + " " + (idx + 1) + " / " + QUESTIONS.length + " — " + T.instruction));
    const s = el("p", "qbig de", q[0]); s.lang = "de"; s.dir = "ltr";
    card.appendChild(s);
    const opts = el("div", "opts");
    q[1].forEach((o, k) => {
      const b = el("button", "opt", o); b.type = "button"; b.lang = "de"; b.dir = "ltr";
      b.onclick = () => answer(k);
      opts.appendChild(b);
    });
    card.appendChild(opts);
    const idk = el("button", "btn small ghost", T.idk); idk.type = "button";
    idk.style.marginTop = "14px";
    idk.onclick = () => answer(-1);
    card.appendChild(idk);
    box.appendChild(card);
    return;
  }

  // result
  const scores = scoresByLevel(), k = suggested(scores);
  const total = scores.reduce((a, b) => a + b, 0);
  const card = el("div", "qcard");
  card.appendChild(el("p", "hint", T.result_title));
  card.appendChild(el("p", "resultlevel", LEVELS[k] + " · " + T["d" + (k + 1)]));
  card.appendChild(el("p", "", T.correct_count + ": " + total + " / " + QUESTIONS.length));
  box.appendChild(card);

  const br = el("div", "qcard");
  br.appendChild(el("p", "q", T.by_level));
  LEVELS.forEach((L, i) => {
    const row = el("div", "lvrow");
    row.appendChild(el("span", "lvname", L));
    const bar = el("span", "lvbar");
    const fill = el("span", "lvfill"); fill.style.width = scores[i] / 4 * 100 + "%";
    bar.appendChild(fill);
    row.append(bar, el("span", "lvnum", scores[i] + " / 4"));
    br.appendChild(row);
  });
  box.appendChild(br);

  const nav = el("div", "lessonnav");
  const again = el("button", "btn small ghost", T.retake); again.type = "button";
  again.onclick = () => { stage = "intro"; idx = 0; answers = []; render(); };
  const go = el("a", "btn dark", T.start_lvl + " " + LEVELS[k]);
  go.href = "levels/" + LEVELS[k].toLowerCase() + ".html";
  nav.append(again, go);
  box.appendChild(nav);
}

function answer(k) {
  answers[idx] = k;
  if (idx + 1 < QUESTIONS.length) idx++; else stage = "result";
  render();
  window.scrollTo({ top: 0 });
}

window.onLang = render;
render();
