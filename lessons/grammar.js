// ---------- Texts of this lesson (English / Arabic) ----------
window.PAGE_TEXT = {
  en: {
    title: "Personal pronouns – DeutschPfad",
    back: "← A1",
    lesson_title: "Personal pronouns",
    kicker: "A1 · Grammar · Lesson 1 of 10",
    h_explain: "Explanation",
    p1: "Personal pronouns replace a noun. Instead of “Anna lives in Berlin” we say “She lives in Berlin”. German has nine of them.",
    p2: "Er, sie and es follow the grammatical gender of the noun, not its meaning: the table (der Tisch) becomes er, the lamp (die Lampe) becomes sie, and the book (das Buch) becomes es.",
    p3: "Use du with friends, family and children. Use Sie, always with a capital letter, to address one or more people politely.",
    p4: "Careful: sie (she), sie (they) and Sie (formal you) look alike. The verb ending and the context tell them apart.",
    h_examples: "Examples",
    th_de: "German", th_mean: "Meaning", th_ex: "Example",
    listen: "Listen",
    h_exercises: "Exercises",
    h_mc: "Choose the correct answer",
    h_ro: "Put the words in order",
    check: "Check", reset: "Reset",
    correct: "Correct!", wrong: "Not quite. Answer: ",
    score: "Score", to_level: "Back to A1", next: "Next lesson"
  },
  ar: {
    title: "الضمائر الشخصية – DeutschPfad",
    back: "→ A1",
    lesson_title: "الضمائر الشخصية",
    kicker: "A1 · القواعد · الدرس 1 من 10",
    h_explain: "الشرح",
    p1: "الضمائر الشخصية تحلّ محل الاسم. بدل أن نقول “Anna تسكن في برلين” نقول “هي تسكن في برلين”. في الألمانية تسعة ضمائر شخصية.",
    p2: "تتبع er وsie وes الجنس النحوي للاسم وليس معناه: الطاولة (der Tisch) يُعوَّض عنها بـ er، والمصباح (die Lampe) بـ sie، والكتاب (das Buch) بـ es.",
    p3: "استعمل du مع الأصدقاء والعائلة والأطفال. واستعمل Sie، بحرف كبير دائمًا، لمخاطبة شخص أو أكثر باحترام.",
    p4: "انتبه: sie (هي) وsie (هم) وSie (المخاطب الرسمي) متشابهة في الشكل. تفرّق بينها نهاية الفعل والسياق.",
    h_examples: "أمثلة",
    th_de: "الألمانية", th_mean: "المعنى", th_ex: "مثال",
    listen: "استمع",
    h_exercises: "التمارين",
    h_mc: "اختر الإجابة الصحيحة",
    h_ro: "رتّب الكلمات",
    check: "تحقق", reset: "إعادة",
    correct: "صحيح!", wrong: "ليس تمامًا. الإجابة: ",
    score: "النتيجة", to_level: "العودة إلى A1", next: "الدرس التالي"
  }
};

applyMeta(window.PAGE_TEXT);

// ---------- Content comes from content/<level>/grammar-NN.json ----------
const ROWS = window.LESSON.examples, MC = window.LESSON.multipleChoice, RO = window.LESSON.reorder;

// ---------- State ----------
const mcState = MC.map(() => null);            // chosen option index, or null
const roState = RO.map(r => ({                 // shuffled bank + picked words
  bank: shuffle(r[0].map((w, i) => i), r[0]),
  pick: [], res: null
}));

function shuffle(idx, words) {
  let a;
  do { a = idx.slice().sort(() => Math.random() - 0.5); }
  while (a.length > 1 && a.every((v, i) => words[v] === words[idx[i]]));
  return a;
}

function speak(text) {
  if (!("speechSynthesis" in window)) return;
  speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(text);
  u.lang = "de-DE";
  u.rate = 0.85;
  const v = speechSynthesis.getVoices().find(v => v.lang.toLowerCase().startsWith("de"));
  if (v) u.voice = v;
  speechSynthesis.speak(u);
}

function el(tag, cls, text) {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  if (text !== undefined) e.textContent = text;
  return e;
}

// ---------- Rendering ----------
let reported = false;

function render() {
  const lang = document.documentElement.lang === "ar" ? "ar" : "en";
  const t = window.PAGE_TEXT[lang], i18 = lang === "ar" ? 2 : 1, qi = lang === "ar" ? 1 : 0;

  // explanation
  const ex = document.getElementById("explain");
  ex.innerHTML = "";
  window.LESSON.explanation.forEach(p => ex.appendChild(el("p", p[2] === "note" ? "note" : "", p[lang === "ar" ? 1 : 0])));

  // examples table
  const rows = document.getElementById("rows");
  rows.innerHTML = "";
  ROWS.forEach(r => {
    const tr = el("tr");
    const de = el("td", "de", r[0]); de.lang = "de"; de.dir = "ltr";
    const mean = el("td", "", r[i18]);
    const ex = el("td", "exs");
    const sentence = el("span", "de", r[3]); sentence.lang = "de"; sentence.dir = "ltr";
    ex.appendChild(sentence);
    if ("speechSynthesis" in window) {
      const b = el("button", "listen", "▶");
      b.type = "button"; b.setAttribute("aria-label", t.listen + ": " + r[3]);
      b.onclick = () => speak(r[3]);
      ex.appendChild(b);
    }
    tr.append(de, mean, ex);
    rows.appendChild(tr);
  });

  // multiple choice
  const mc = document.getElementById("mc");
  mc.innerHTML = "";
  MC.forEach((q, n) => {
    const card = el("div", "qcard");
    card.appendChild(el("p", "q", (n + 1) + ". " + q[0][qi]));
    const opts = el("div", "opts");
    q[1].forEach((o, k) => {
      const b = el("button", "opt", o);
      b.type = "button"; b.lang = "de"; b.dir = "ltr";
      const done = mcState[n] !== null;
      b.disabled = done;
      if (done && k === q[2]) b.classList.add("ok");
      if (done && k === mcState[n] && k !== q[2]) b.classList.add("bad");
      b.onclick = () => { mcState[n] = k; render(); };
      opts.appendChild(b);
    });
    card.appendChild(opts);
    if (mcState[n] !== null) {
      const right = mcState[n] === q[2];
      card.appendChild(el("p", "fb " + (right ? "ok" : "bad"), right ? t.correct : t.wrong + q[1][q[2]]));
    }
    mc.appendChild(card);
  });

  // reordering
  const ro = document.getElementById("ro");
  ro.innerHTML = "";
  RO.forEach((r, n) => {
    const s = roState[n], locked = s.res !== null;
    const card = el("div", "qcard");
    card.appendChild(el("p", "q", (n + 1) + ". " + r[lang === "ar" ? 2 : 1]));
    const ans = el("div", "chips answer"); ans.dir = "ltr";
    s.pick.forEach(wi => {
      const c = el("button", "chip", r[0][wi]); c.type = "button"; c.disabled = locked;
      c.onclick = () => { s.pick.splice(s.pick.indexOf(wi), 1); s.bank.push(wi); render(); };
      ans.appendChild(c);
    });
    const bank = el("div", "chips"); bank.dir = "ltr";
    s.bank.forEach(wi => {
      const c = el("button", "chip", r[0][wi]); c.type = "button"; c.disabled = locked;
      c.onclick = () => { s.bank.splice(s.bank.indexOf(wi), 1); s.pick.push(wi); render(); };
      bank.appendChild(c);
    });
    card.append(ans, bank);
    const bar = el("div", "row");
    const chk = el("button", "btn small", t.check); chk.type = "button";
    chk.disabled = locked || s.bank.length > 0;
    chk.onclick = () => { s.res = s.pick.map(i => r[0][i]).join(" ") === r[0].join(" "); render(); };
    const rst = el("button", "btn small ghost", t.reset); rst.type = "button"; rst.disabled = locked;
    rst.onclick = () => { s.bank = s.bank.concat(s.pick); s.pick = []; render(); };
    bar.append(chk, rst);
    card.appendChild(bar);
    if (locked) card.appendChild(el("p", "fb " + (s.res ? "ok" : "bad"), s.res ? t.correct : t.wrong + r[0].join(" ")));
    ro.appendChild(card);
  });

  // score
  const points = MC.filter((q, n) => mcState[n] === q[2]).length + roState.filter(s => s.res).length;
  document.getElementById("score").textContent = t.score + ": " + points + " / " + (MC.length + RO.length);
  if (mcState.every(v => v !== null) && roState.every(s => s.res !== null) && !reported) { reported = true; if (window.reportScore) window.reportScore(points, MC.length + RO.length); }
}

window.onLang = render;
render();
