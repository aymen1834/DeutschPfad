// ---------- Texts of this lesson (English / Arabic) ----------
window.PAGE_TEXT = {
  en: {
    title: "Meeting someone for the first time – DeutschPfad",
    back: "← A1",
    lesson_title: "Meeting someone for the first time",
    kicker: "A1 · Conversation · Lesson 1 of 10",
    h_phr: "Key phrases", th_de: "German", th_mean: "Meaning", listen: "Listen",
    h_model: "Model dialogue",
    model_hint: "Listen to the dialogue, then show the text and its translation.",
    play: "▶ Play dialogue", stop: "■ Stop", show: "Show text", hide: "Hide text",
    h_mc: "Choose the reply", h_ro: "Put the words in order",
    check: "Check", reset: "Reset",
    correct: "Correct!", wrong: "Not quite. Answer: ",
    h_say: "Say it",
    say_hint: "Listen, then press the microphone and say the phrase aloud.",
    mic: "🎤 Speak", busy: "Listening…", heard: "I heard: ",
    say_err: "The microphone is not available. Check the browser permission.",
    score: "Score", to_level: "Back to A1", next: "Next lesson"
  },
  ar: {
    title: "لقاء شخص لأول مرة – DeutschPfad",
    back: "→ A1",
    lesson_title: "لقاء شخص لأول مرة",
    kicker: "A1 · المحادثة · الدرس 1 من 10",
    h_phr: "عبارات أساسية", th_de: "الألمانية", th_mean: "المعنى", listen: "استمع",
    h_model: "حوار نموذجي",
    model_hint: "استمع إلى الحوار، ثم أظهر النص وترجمته.",
    play: "▶ شغّل الحوار", stop: "■ إيقاف", show: "إظهار النص", hide: "إخفاء النص",
    h_mc: "اختر الرد المناسب", h_ro: "رتّب الكلمات",
    check: "تحقق", reset: "إعادة",
    correct: "صحيح!", wrong: "ليس تمامًا. الإجابة: ",
    h_say: "انطقها",
    say_hint: "استمع، ثم اضغط على الميكروفون وانطق العبارة بصوت عالٍ.",
    mic: "🎤 تحدّث", busy: "أستمع إليك…", heard: "سمعتُ: ",
    say_err: "الميكروفون غير متاح. تحقق من إذن المتصفح.",
    score: "النتيجة", to_level: "العودة إلى A1", next: "الدرس التالي"
  }
};

applyMeta(window.PAGE_TEXT);

// ---------- Content comes from content/<level>/conversation-NN.json ----------
const PHRASES = window.LESSON.phrases, DIALOGUE = window.LESSON.dialogue, MC = window.LESSON.multipleChoice, RO = window.LESSON.reorder, SAY = window.LESSON.say;

// ---------- State ----------
const mcState = MC.map(() => null);
const roState = RO.map(r => ({ bank: shuffle(r[0]), pick: [], res: null }));
const sayState = SAY.map(() => ({ res: null, heard: "", err: false, busy: false }));
let showText = false, playing = false, playBtn = null;
const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
const hasTTS = "speechSynthesis" in window;

// ---------- Helpers ----------
function T() { return window.PAGE_TEXT[document.documentElement.lang === "ar" ? "ar" : "en"]; }
function el(tag, cls, text) { const e = document.createElement(tag); if (cls) e.className = cls; if (text !== undefined) e.textContent = text; return e; }
function norm(s) { return s.toLowerCase().replace(/[’'`´]/g, "").replace(/[.,!?]/g, "").replace(/\s+/g, " ").trim(); }

function shuffle(words) {          // returns indexes in a different order than the correct one
  const idx = words.map((w, i) => i);
  let a;
  do { a = idx.slice().sort(() => Math.random() - 0.5); } while (a.length > 1 && a.every((v, i) => v === i));
  return a;
}

const MALE_VOICE = /stefan|conrad|markus|yannick|jonas|killian|bernd|michael|thomas|david|hans|male|m\u00e4nnlich/i;
const FEMALE_VOICE = /hedda|katja|anna|amala|vicki|petra|marlene|helena|female|weiblich/i;

// Picks a German voice of the wanted gender when the device has one ("m" or "f").
function pickVoice(gender) {
  const de = speechSynthesis.getVoices().filter(v => v.lang.toLowerCase().startsWith("de"));
  if (!de.length) return null;
  if (gender === "m") return de.find(v => MALE_VOICE.test(v.name)) || de.find(v => !FEMALE_VOICE.test(v.name)) || de[0];
  if (gender === "f") return de.find(v => FEMALE_VOICE.test(v.name)) || de[0];
  return de[0];
}

function speak(text, opt) {
  opt = opt || {};
  if (!hasTTS) { if (opt.onend) opt.onend(); return; }
  const u = new SpeechSynthesisUtterance(text);
  u.lang = "de-DE"; u.rate = opt.rate || 0.85; u.pitch = opt.pitch || 1;
  const v = pickVoice(opt.gender);
  if (v) u.voice = v;
  // no male voice on this device: lower the pitch as much as possible
  if (opt.gender === "m" && !(v && MALE_VOICE.test(v.name))) u.pitch = 0.4;
  if (opt.onend) { u.onend = opt.onend; u.onerror = opt.onend; }
  speechSynthesis.speak(u);
}
function stopAll() { playing = false; if (hasTTS) speechSynthesis.cancel(); }
function setPlay() { if (playBtn) playBtn.textContent = playing ? T().stop : T().play; }

function playDialogue() {
  if (playing) { stopAll(); setPlay(); return; }
  stopAll(); playing = true; setPlay();
  let i = 0;
  (function next() {
    if (!playing || i >= DIALOGUE.length) { playing = false; setPlay(); return; }
    const line = DIALOGUE[i++];
    speak(line[1], { gender: (window.LESSON.voices || {})[line[0]] || "f", onend: next });
  })();
}

function recognise(n) {
  const s = sayState[n];
  stopAll();
  const r = new SR();
  r.lang = "de-DE"; r.interimResults = false; r.maxAlternatives = 3;
  s.busy = true; s.err = false; render();
  r.onresult = e => {
    const alts = Array.from(e.results[0]).map(a => a.transcript);
    s.heard = alts[0];
    s.res = alts.some(a => norm(a) === norm(SAY[n][1]));
  };
  r.onerror = () => { s.err = true; };
  r.onend = () => { s.busy = false; render(); };
  try { r.start(); } catch (e) { s.busy = false; s.err = true; render(); }
}

// ---------- Rendering ----------
let reported = false;

function render() {
  const lang = document.documentElement.lang === "ar" ? "ar" : "en", t = T();
  const mi = lang === "ar" ? 2 : 1, qi = lang === "ar" ? 1 : 0;

  // phrases
  const rows = document.getElementById("rows");
  rows.innerHTML = "";
  PHRASES.forEach(p => {
    const tr = el("tr"), td = el("td", "exs");
    const de = el("span", "de", p[0]); de.lang = "de"; de.dir = "ltr";
    td.appendChild(de);
    if (hasTTS) {
      const b = el("button", "listen", "▶"); b.type = "button";
      b.setAttribute("aria-label", t.listen + ": " + p[0]);
      b.onclick = () => { stopAll(); speak(p[0].replace("…", "")); };
      td.appendChild(b);
    }
    tr.append(td, el("td", "", p[mi]));
    rows.appendChild(tr);
  });

  // dialogue
  const box = document.getElementById("dialogue");
  box.innerHTML = "";
  const bar = el("div", "row");
  playBtn = el("button", "btn small", playing ? t.stop : t.play); playBtn.type = "button";
  playBtn.onclick = playDialogue;
  const tog = el("button", "btn small ghost", showText ? t.hide : t.show); tog.type = "button";
  tog.onclick = () => { showText = !showText; render(); };
  if (hasTTS) bar.appendChild(playBtn);
  bar.appendChild(tog);
  box.appendChild(bar);
  if (showText) {
    const list = el("div", "dlg");
    DIALOGUE.forEach(l => {
      const p = el("p", "line");
      p.appendChild(el("strong", "", l[0] + ": "));
      const de = el("span", "de", l[1]); de.lang = "de"; de.dir = "ltr";
      p.append(de, el("span", "tr", l[lang === "ar" ? 3 : 2]));
      list.appendChild(p);
    });
    box.appendChild(list);
  }

  // choose the reply
  const mc = document.getElementById("mc");
  mc.innerHTML = "";
  MC.forEach((q, n) => {
    const card = el("div", "qcard");
    card.appendChild(el("p", "q", (n + 1) + ". " + q[0][qi]));
    const opts = el("div", "opts");
    q[1].forEach((o, k) => {
      const b = el("button", "opt", o); b.type = "button"; b.lang = "de"; b.dir = "ltr";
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

  // reorder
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
    const row = el("div", "row");
    const chk = el("button", "btn small", t.check); chk.type = "button";
    chk.disabled = locked || s.bank.length > 0;
    chk.onclick = () => { s.res = s.pick.map(i => r[0][i]).join(" ") === r[0].join(" "); render(); };
    const rst = el("button", "btn small ghost", t.reset); rst.type = "button"; rst.disabled = locked;
    rst.onclick = () => { s.bank = s.bank.concat(s.pick); s.pick = []; render(); };
    row.append(chk, rst);
    card.appendChild(row);
    if (locked) card.appendChild(el("p", "fb " + (s.res ? "ok" : "bad"), s.res ? t.correct : t.wrong + r[0].join(" ")));
    ro.appendChild(card);
  });

  // say it (only where the browser supports speech recognition)
  const saysec = document.getElementById("saysec");
  saysec.hidden = !SR;
  const say = document.getElementById("say");
  say.innerHTML = "";
  if (SR) SAY.forEach((p, n) => {
    const s = sayState[n];
    const card = el("div", "qcard");
    const phrase = el("p", "q de", p[0]); phrase.lang = "de"; phrase.dir = "ltr";
    card.appendChild(phrase);
    const row = el("div", "row");
    if (hasTTS) {
      const l = el("button", "btn small ghost", "▶ " + t.listen); l.type = "button";
      l.onclick = () => { stopAll(); speak(p[0]); };
      row.appendChild(l);
    }
    const m = el("button", "btn small", s.busy ? t.busy : t.mic); m.type = "button";
    m.disabled = s.busy || s.res === true;
    m.onclick = () => recognise(n);
    row.appendChild(m);
    card.appendChild(row);
    if (s.err) card.appendChild(el("p", "fb bad", t.say_err));
    else if (s.heard) {
      const f = el("p", "fb " + (s.res ? "ok" : "bad"), (s.res ? t.correct + " " : "") + t.heard + s.heard);
      card.appendChild(f);
    }
    say.appendChild(card);
  });

  // score
  const points = MC.filter((q, n) => mcState[n] === q[2]).length
    + roState.filter(s => s.res).length
    + (SR ? sayState.filter(s => s.res).length : 0);
  const total = MC.length + RO.length + (SR ? SAY.length : 0);
  document.getElementById("score").textContent = t.score + ": " + points + " / " + total;
  if (mcState.every(v => v !== null) && roState.every(s => s.res !== null) && !reported) { reported = true; if (window.reportScore) window.reportScore(points, total); }
}

window.onLang = render;
render();
