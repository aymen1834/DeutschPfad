import { auth, db } from "../auth/firebase.js";

import {
  onAuthStateChanged,
  signOut
} from "https://www.gstatic.com/firebasejs/11.10.0/firebase-auth.js";

import {
  doc,
  getDoc,
  collection,
  getDocs
} from "https://www.gstatic.com/firebasejs/11.10.0/firebase-firestore.js";


const translations = {
  en: {
    welcomeTitle: "Welcome Back!",
    welcomeDescription: "Continue your German learning journey.",
    profileTitle: "Your Learning Profile",
    emailLabel: "Email:",
    levelLabel: "Current Level:",
    progressTitle: "Your Progress",
    completedLabel: "Completed Lessons",
    learningTitle: "Continue Learning",
    grammarTitle: "Grammar",
    grammarDescription: "Improve your German grammar.",
    listeningTitle: "Listening",
    listeningDescription: "Improve your listening skills.",
    conversationTitle: "Conversation",
    conversationDescription: "Practice speaking German.",
    logoutBtn: "Logout",
    homeLink: "Home",
    switchLang: "العربية",
    loading: "Loading...",
    error: "Could not load your profile.",
    logoutError: "Could not log out. Please try again."
  },

  ar: {
    welcomeTitle: "مرحبًا بعودتك!",
    welcomeDescription: "واصل رحلتك في تعلم اللغة الألمانية.",
    profileTitle: "ملفك التعليمي",
    emailLabel: "البريد الإلكتروني:",
    levelLabel: "مستواك الحالي:",
    progressTitle: "تقدمك التعليمي",
    completedLabel: "الدروس المكتملة",
    learningTitle: "واصل التعلم",
    grammarTitle: "القواعد",
    grammarDescription: "طوّر مهاراتك في قواعد الألمانية.",
    listeningTitle: "الاستماع",
    listeningDescription: "طوّر مهاراتك في فهم المسموع.",
    conversationTitle: "المحادثة",
    conversationDescription: "تدرّب على التحدث بالألمانية.",
    logoutBtn: "تسجيل الخروج",
    homeLink: "الرئيسية",
    switchLang: "English",
    loading: "جارٍ التحميل...",
    error: "تعذر تحميل ملفك الشخصي.",
    logoutError: "تعذر تسجيل الخروج. حاول مرة أخرى."
  }
};


let currentLang = sessionStorage.getItem("lang") || "en";

if (!["ar", "en"].includes(currentLang)) {
  currentLang = "en";
}


function setLanguage(lang) {
  currentLang = lang;
  sessionStorage.setItem("lang", lang);

  const t = translations[lang];

  document.documentElement.lang = lang;
  document.documentElement.dir = lang === "ar" ? "rtl" : "ltr";
  document.title = lang === "ar"
    ? "لوحة الطالب | DeutschPfad"
    : "My Dashboard | DeutschPfad";

  Object.keys(t).forEach(key => {
    const element = document.getElementById(key);

    if (element) {
      element.textContent = t[key];
    }
  });
}


document.getElementById("langBtn").addEventListener("click", () => {
  setLanguage(currentLang === "en" ? "ar" : "en");
});

setLanguage(currentLang);


// Display student information
async function loadStudentData(user) {
  const studentName = document.getElementById("studentName");
  const studentEmail = document.getElementById("studentEmail");
  const studentLevel = document.getElementById("studentLevel");

  studentName.textContent = user.displayName || "Student";
  studentEmail.textContent = user.email || "";
  studentLevel.textContent = "A1";

  try {
    const userRef = doc(db, "users", user.uid);
    const userSnapshot = await getDoc(userRef);

    if (userSnapshot.exists()) {
      const data = userSnapshot.data();

      studentName.textContent =
        data.name || user.displayName || "Student";

      studentEmail.textContent =
        data.email || user.email || "";

      studentLevel.textContent =
        data.level || "A1";
    }

  } catch (error) {
    console.error("Profile loading error:", error);
    document.getElementById("message")?.replaceChildren(
      document.createTextNode(translations[currentLang].error)
    );
  }
}


// Progress: counts the lessons saved by the lesson pages and points each card to the next unfinished lesson
const SECTIONS = ["grammar", "listening", "conversation"];
const TOTAL_LESSONS = 150;

async function loadProgress(user, level) {
  try {
    const snap = await getDocs(collection(db, "users", user.uid, "progress"));
    const done = new Set();
    snap.forEach(d => done.add(d.id));

    const percent = Math.round(done.size / TOTAL_LESSONS * 100);
    document.getElementById("progressFill").style.width = percent + "%";
    document.getElementById("progressText").textContent = done.size + " / " + TOTAL_LESSONS + " (" + percent + "%)";

    const lv = (level || "A1").toLowerCase();
    SECTIONS.forEach(sec => {
      const card = document.getElementById(sec + "Title").closest("a");
      let next = 1;
      while (next <= 10 && done.has(lv + "-" + sec + "-" + next)) next++;
      card.href = next <= 10
        ? "../lessons/" + lv + "-" + sec + "-" + next + ".html"
        : "../levels/" + lv + ".html#" + sec;
    });
  } catch (error) {
    console.error("Progress loading error:", error);
  }
}


// Check authentication status
onAuthStateChanged(auth, async (user) => {

  if (user) {
    await loadStudentData(user);
    await loadProgress(user, document.getElementById("studentLevel").textContent);
  } else {
    window.location.href = "../auth/login.html";
  }

});


// Logout
document.getElementById("logoutBtn").addEventListener("click", async () => {

  const logoutBtn = document.getElementById("logoutBtn");

  logoutBtn.disabled = true;

  try {
    await signOut(auth);
    window.location.href = "../index.html";

  } catch (error) {
    console.error("Logout error:", error);

    alert(translations[currentLang].logoutError);

    logoutBtn.disabled = false;
  }

});