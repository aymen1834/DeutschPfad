// ---------- Texts of this lesson (English / Arabic) ----------
window.PAGE_TEXT = {
  en: {
    title: "Greetings and goodbyes – DeutschPfad",
    back: "← A1",
    lesson_title: "Greetings and goodbyes",
    kicker: "A1 · Listening · Lesson 1 of 10",
    h_vocab: "Vocabulary", th_de: "German", th_mean: "Meaning", listen: "Listen",
    h_listen: "Listen to the dialogue",
    listen_hint: "Listen first without reading. Then show the text to check what you understood.",
    play: "▶ Play dialogue", stop: "■ Stop", show: "Show text", hide: "Hide text",
    h_dict: "Dictation", dict_hint: "Listen and type what you hear.",
    slow: "Slow", placeholder: "Type here", check: "Check",
    h_mc: "Comprehension",
    correct: "Correct!", wrong: "Not quite. Answer: ",
    score: "Score", to_level: "Back to A1", next: "Next lesson"
  },
  ar: {
    title: "التحيات والوداع – DeutschPfad",
    back: "→ A1",
    lesson_title: "التحيات والوداع",
    kicker: "A1 · الاستماع · الدرس 1 من 10",
    h_vocab: "المفردات", th_de: "الألمانية", th_mean: "المعنى", listen: "استمع",
    h_listen: "استمع إلى الحوار",
    listen_hint: "استمع أولًا دون أن تقرأ. ثم أظهر النص لتتحقق مما فهمته.",
    play: "▶ شغّل الحوار", stop: "■ إيقاف", show: "إظهار النص", hide: "إخفاء النص",
    h_dict: "الإملاء", dict_hint: "استمع واكتب ما تسمعه.",
    slow: "بطيء", placeholder: "اكتب هنا", check: "تحقق",
    h_mc: "فهم المسموع",
    correct: "صحيح!", wrong: "ليس تمامًا. الإجابة: ",
    score: "النتيجة", to_level: "العودة إلى A1", next: "الدرس التالي"
  }
};

applyMeta(window.PAGE_TEXT);

// ---------- Content comes from content/<level>/listening-NN.json ----------
const VOCAB = window.LESSON.vocab, DIALOGUE = window.LESSON.dialogue, DICT = window.LESSON.dictation, MC = window.LESSON.multipleChoice;

// ---------- State ----------
const dictState = DICT.map(() => ({ val: "", res: null }));
const mcState = MC.map(() => null);
let showText = false, playing = false, playBtn = null;

// ---------- Helpers ----------
function el(tag, cls, text) {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  if (text !== undefined) e.textContent = text;
  return e;
}

function norm(s) {
  return s.toLowerCase().replace(/[’'`´]/g, "").replace(/[.,!?]/g, "").replace(/\s+/g, " ").trim();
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
  if (!("speechSynthesis" in window)) { if (opt.onend) opt.onend(); return; }
  const u = new SpeechSynthesisUtterance(text);
  u.lang = "de-DE";
  u.rate = opt.rate || 0.85;
  u.pitch = opt.pitch || 1;
  const v = pickVoice(opt.gender);
  if (v) u.voice = v;
  // no male voice on this device: lower the pitch as much as possible
  if (opt.gender === "m" && !(v && MALE_VOICE.test(v.name))) u.pitch = 0.4;
  if (opt.onend) { u.onend = opt.onend; u.onerror = opt.onend; }
  speechSynthesis.speak(u);
}

function stopAll() {
  playing = false;
  if ("speechSynthesis" in window) speechSynthesis.cancel();
}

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

function setPlay() {
  if (playBtn) playBtn.textContent = playing ? t().stop : t().play;
}

function t() { return window.PAGE_TEXT[document.documentElement.lang === "ar" ? "ar" : "en"]; }

// ---------- Rendering ----------
let reported = false;

function render() {
  const lang = document.documentElement.lang === "ar" ? "ar" : "en";
  const T = t(), mi = lang === "ar" ? 2 : 1, hasTTS = "speechSynthesis" in window;

  // vocabulary
  const rows = document.getElementById("rows");
  rows.innerHTML = "";
  VOCAB.forEach(v => {
    const tr = el("tr"), td = el("td", "exs");
    const de = el("span", "de", v[0]); de.lang = "de"; de.dir = "ltr";
    td.appendChild(de);
    if (hasTTS) {
      const b = el("button", "listen", "▶"); b.type = "button";
      b.setAttribute("aria-label", T.listen + ": " + v[0]);
      b.onclick = () => { stopAll(); speak(v[0]); };
      td.appendChild(b);
    }
    tr.append(td, el("td", "", v[mi]));
    rows.appendChild(tr);
  });

  // dialogue
  const box = document.getElementById("dialogue");
  box.innerHTML = "";
  const bar = el("div", "row");
  playBtn = el("button", "btn small", playing ? T.stop : T.play); playBtn.type = "button";
  playBtn.onclick = playDialogue;
  const tog = el("button", "btn small ghost", showText ? T.hide : T.show); tog.type = "button";
  tog.onclick = () => { showText = !showText; render(); };
  bar.append(playBtn, tog);
  box.appendChild(bar);
  if (showText) {
    const list = el("div", "dlg");
    DIALOGUE.forEach(l => {
      const p = el("p", "line");
      p.appendChild(el("strong", "", l[0] + ": "));
      const de = el("span", "de", l[1]); de.lang = "de"; de.dir = "ltr";
      p.appendChild(de);
      p.appendChild(el("span", "tr", l[lang === "ar" ? 3 : 2]));
      list.appendChild(p);
    });
    box.appendChild(list);
  }

  // dictation
  const dict = document.getElementById("dict");
  dict.innerHTML = "";
  DICT.forEach((d, n) => {
    const s = dictState[n], locked = s.res !== null;
    const card = el("div", "qcard");
    const row = el("div", "row");
    const play = el("button", "btn small", "▶ " + T.listen); play.type = "button";
    play.onclick = () => { stopAll(); speak(d[0]); };
    const slow = el("button", "btn small ghost", T.slow); slow.type = "button";
    slow.onclick = () => { stopAll(); speak(d[0], { rate: 0.55 }); };
    if (hasTTS) row.append(play, slow);
    card.appendChild(row);
    const input = el("input", "answerbox");
    input.type = "text"; input.dir = "ltr"; input.lang = "de";
    input.autocomplete = "off"; input.spellcheck = false;
    input.placeholder = T.placeholder; input.value = s.val; input.disabled = locked;
    input.oninput = () => { s.val = input.value; };
    const chk = el("button", "btn small", T.check); chk.type = "button"; chk.disabled = locked;
    chk.onclick = () => { s.res = norm(s.val) === norm(d[1]); render(); };
    const line = el("div", "row"); line.append(input, chk);
    card.appendChild(line);
    if (locked) card.appendChild(el("p", "fb " + (s.res ? "ok" : "bad"), s.res ? T.correct : T.wrong + d[0]));
    dict.appendChild(card);
  });

  // comprehension
  const mc = document.getElementById("mc");
  mc.innerHTML = "";
  MC.forEach((q, n) => {
    const card = el("div", "qcard");
    card.appendChild(el("p", "q", (n + 1) + ". " + q[0][lang === "ar" ? 1 : 0]));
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
      card.appendChild(el("p", "fb " + (right ? "ok" : "bad"), right ? T.correct : T.wrong + q[1][q[2]]));
    }
    mc.appendChild(card);
  });

  // score
  const points = dictState.filter(s => s.res).length + MC.filter((q, n) => mcState[n] === q[2]).length;
  document.getElementById("score").textContent = T.score + ": " + points + " / " + (DICT.length + MC.length);
  if (dictState.every(s => s.res !== null) && mcState.every(v => v !== null) && !reported) { reported = true; if (window.reportScore) window.reportScore(points, DICT.length + MC.length); }
}

window.onLang = render;
render();
