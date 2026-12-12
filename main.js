// All page texts, in English and Arabic. Keys match data-i18n attributes in index.html.
const TEXT = {
  en: {
    title: "DeutschPfad – Learn German from A1 to C1",
    nav_home: "Home", nav_levels: "Levels", nav_test: "Placement Test", nav_about: "About",
    hero_title: "Every Great Journey Starts with a Path",
    hero_text: "Build your German from beginner to advanced.",
    hero_btn: "Begin Your Journey",
    levels_title: "Choose your level",
    a1_desc: "Beginner", a2_desc: "Elementary", b1_desc: "Intermediate",
    b2_desc: "Upper intermediate", c1_desc: "Advanced",
    lessons: "30 lessons", start: "Start",
    test_title: "Not sure where to begin?",
    test_text: "Take a short placement test and we will point you to the right level.",
    test_btn: "Take the placement test",
    about_title: "About DeutschPfad",
    about_1: "DeutschPfad teaches German from zero to advanced, one level at a time, from A1 to C1.",
    about_2: "Choose a level, then work through three sections: grammar, listening and conversation, with vocabulary built into the lessons. Interactive exercises check your progress as you go.",
    about_3: "150 lessons across five levels.",
    foot: "Learn German step by step.",
    switchTo: "العربية"
  },
  ar: {
    title: "DeutschPfad – تعلّم الألمانية من A1 إلى C1",
    nav_home: "الرئيسية", nav_levels: "المستويات", nav_test: "اختبار تحديد المستوى", nav_about: "عن الموقع",
    hero_title: "كل رحلة عظيمة تبدأ بمسار",
    hero_text: "ابنِ لغتك الألمانية من مستوى المبتدئ حتى المتقدم.",
    hero_btn: "ابدأ رحلتك",
    levels_title: "اختر مستواك",
    a1_desc: "مبتدئ", a2_desc: "أساسي", b1_desc: "متوسط",
    b2_desc: "فوق المتوسط", c1_desc: "متقدم",
    lessons: "30 درسًا", start: "ابدأ",
    test_title: "لست متأكدًا من أين تبدأ؟",
    test_text: "أجرِ اختبارًا قصيرًا لتحديد المستوى، وسنوجّهك إلى المستوى المناسب لك.",
    test_btn: "ابدأ اختبار تحديد المستوى",
    about_title: "عن DeutschPfad",
    about_1: "يعلّم DeutschPfad اللغة الألمانية من الصفر حتى المستوى المتقدم، مستوى بعد مستوى، من A1 إلى C1.",
    about_2: "اختر مستوى، ثم تقدّم عبر ثلاثة أقسام: القواعد والاستماع والمحادثة، مع مفردات مدمجة في الدروس. وتقيس التمارين التفاعلية تقدّمك أثناء التعلم.",
    about_3: "150 درسًا في خمسة مستويات.",
    foot: "تعلّم الألمانية خطوة بخطوة.",
    switchTo: "English"
  }
};

function setLang(lang) {
  const t = Object.assign({}, TEXT[lang], (window.PAGE_TEXT || {})[lang]);
  document.documentElement.lang = lang;
  document.documentElement.dir = lang === "ar" ? "rtl" : "ltr";
  document.title = t.title;
  document.querySelectorAll("[data-i18n]").forEach(el => {
    if (t[el.dataset.i18n] !== undefined) el.textContent = t[el.dataset.i18n];
  });
  const btn = document.getElementById("langBtn");
  btn.textContent = t.switchTo;
  btn.lang = lang === "ar" ? "en" : "ar";
  try { sessionStorage.setItem("lang", lang); } catch (e) {}
  if (window.onLang) window.onLang(lang);
}

document.addEventListener("DOMContentLoaded", () => {
  let lang = "en";
  try { lang = sessionStorage.getItem("lang") || "en"; } catch (e) {}
  if (lang !== "en") setLang(lang);
  document.getElementById("langBtn").addEventListener("click", () => {
    setLang(document.documentElement.lang === "ar" ? "en" : "ar");
  });
});