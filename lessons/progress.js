// Saves the result of a finished lesson in Firestore: users/<uid>/progress/<level>-<section>-<n>
import { auth, db } from "../auth/firebase.js";
import { onAuthStateChanged } from "https://www.gstatic.com/firebasejs/11.10.0/firebase-auth.js";
import { doc, getDoc, setDoc, serverTimestamp } from "https://www.gstatic.com/firebasejs/11.10.0/firebase-firestore.js";

const M = window.LESSON.meta;
const lessonId = M.level + "-" + M.section + "-" + M.n;

const TXT = {
  en: { saved: "Progress saved to your account.", login: "Log in to save your progress.", loginLink: "Log in",
        error: "Could not save your progress (check your connection or the Firestore rules)." },
  ar: { saved: "تم حفظ تقدمك في حسابك.", login: "سجّل الدخول لحفظ تقدمك.", loginLink: "تسجيل الدخول",
        error: "تعذّر حفظ تقدمك (تحقق من الاتصال أو من قواعد Firestore)." }
};

const ready = new Promise(resolve => onAuthStateChanged(auth, resolve));   // resolves with the user, or null
let lastKey = null;

function paint() {
  const box = document.getElementById("saveStatus");
  if (!box || !lastKey) return;
  const t = TXT[document.documentElement.lang === "ar" ? "ar" : "en"];
  box.className = "fb " + (lastKey === "saved" ? "ok" : lastKey === "error" ? "bad" : "");
  box.textContent = t[lastKey];
  if (lastKey === "login") {
    const a = document.createElement("a");
    a.href = "../auth/login.html";
    a.textContent = " " + t.loginLink;
    box.appendChild(a);
  }
}

// called by the lesson scripts once every exercise has been answered
window.reportScore = async function (points, total) {
  const user = await ready;
  if (!user) { lastKey = "login"; paint(); return; }
  try {
    const ref = doc(db, "users", user.uid, "progress", lessonId);
    const old = await getDoc(ref);
    const before = old.exists() ? old.data() : null;
    await setDoc(ref, {
      lessonId, level: M.level, section: M.section, n: M.n,
      lastScore: points, total,
      bestScore: Math.max(points, before ? before.bestScore || 0 : 0),
      completedAt: before && before.completedAt ? before.completedAt : serverTimestamp(),
      updatedAt: serverTimestamp()
    });
    lastKey = "saved";
  } catch (e) {
    console.error("Progress not saved:", e);
    lastKey = "error";
  }
  paint();
};

const previous = window.onLang;                       // keep the message in the right language
window.onLang = lang => { if (previous) previous(lang); paint(); };
