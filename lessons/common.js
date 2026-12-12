// Shared by every lesson page: fills the lesson-specific texts (title, kicker, back links)
// from window.LESSON.meta, which build.js writes into each page.
function applyMeta(PT) {
  const M = window.LESSON.meta, LV = M.level.toUpperCase();
  const SEC = { grammar: ["Grammar", "القواعد"], listening: ["Listening", "الاستماع"], conversation: ["Conversation", "المحادثة"] }[M.section];
  PT.en = PT.en || {}; PT.ar = PT.ar || {};
  PT.en.title = M.titleEn + " – DeutschPfad";  PT.ar.title = M.titleAr + " – DeutschPfad";
  PT.en.lesson_title = M.titleEn;              PT.ar.lesson_title = M.titleAr;
  PT.en.kicker = LV + " · " + SEC[0] + " · Lesson " + M.n + " of " + M.total;
  PT.ar.kicker = LV + " · " + SEC[1] + " · الدرس " + M.n + " من " + M.total;
  PT.en.back = "← " + LV;                      PT.ar.back = "→ " + LV;
  PT.en.to_level = "Back to " + LV;            PT.ar.to_level = "العودة إلى " + LV;
}
