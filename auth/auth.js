import { auth, db, googleProvider } from "./firebase.js";

import {
  signInWithEmailAndPassword,
  signInWithPopup
} from "https://www.gstatic.com/firebasejs/11.10.0/firebase-auth.js";

import {
  doc,
  getDoc,
  setDoc,
  serverTimestamp
} from "https://www.gstatic.com/firebasejs/11.10.0/firebase-firestore.js";


// Creates the student profile the first time someone signs in with Google on this page.
async function ensureProfile(user) {
  const ref = doc(db, "users", user.uid);
  if ((await getDoc(ref)).exists()) return;
  await setDoc(ref, {
    uid: user.uid,
    name: user.displayName || "Student",
    email: user.email,
    level: "A1",
    createdAt: serverTimestamp()
  });
}


const translations = {
  en: {
    pageTitle: "Welcome Back",
    pageDescription: "Sign in to continue your German learning journey.",
    emailLabel: "Email",
    passwordLabel: "Password",
    loginBtn: "Sign In",
    googleBtn: "Continue with Google",
    orText: "OR",
    noAccount: "Don't have an account?",
    signupLink: "Create Account",
    homeLink: "Back to Home",
    switchLang: "العربية",
    required: "Please enter your email and password.",
    success: "Login successful! Redirecting...",
    invalidEmail: "Please enter a valid email address.",
    invalidCredential: "Incorrect email or password.",
    tooManyRequests: "Too many attempts. Please try again later.",
    networkError: "Network error. Check your internet connection.",
    generalError: "Something went wrong. Please try again."
  },

  ar: {
    pageTitle: "مرحبًا بعودتك",
    pageDescription: "سجّل الدخول لمواصلة رحلة تعلم اللغة الألمانية.",
    emailLabel: "البريد الإلكتروني",
    passwordLabel: "كلمة المرور",
    loginBtn: "تسجيل الدخول",
    googleBtn: "المتابعة باستخدام Google",
    orText: "أو",
    noAccount: "ليس لديك حساب؟",
    signupLink: "إنشاء حساب",
    homeLink: "العودة إلى الصفحة الرئيسية",
    switchLang: "English",
    required: "يرجى إدخال البريد الإلكتروني وكلمة المرور.",
    success: "تم تسجيل الدخول بنجاح! جارٍ التحويل...",
    invalidEmail: "يرجى إدخال بريد إلكتروني صحيح.",
    invalidCredential: "البريد الإلكتروني أو كلمة المرور غير صحيحة.",
    tooManyRequests: "محاولات كثيرة. حاول مرة أخرى لاحقًا.",
    networkError: "حدث خطأ في الاتصال. تحقق من الإنترنت.",
    generalError: "حدث خطأ. يرجى المحاولة مرة أخرى."
  }
};


let currentLang = sessionStorage.getItem("lang") || "en";

if (currentLang !== "ar" && currentLang !== "en") {
  currentLang = "en";
}


function setLanguage(lang) {
  currentLang = lang;
  sessionStorage.setItem("lang", lang);

  const t = translations[lang];

  document.documentElement.lang = lang;
  document.documentElement.dir = lang === "ar" ? "rtl" : "ltr";
  document.title = `${t.pageTitle} | DeutschPfad`;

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


// Email and password login
document.getElementById("loginForm").addEventListener("submit", async (event) => {
  event.preventDefault();

  const email = document.getElementById("email").value.trim();
  const password = document.getElementById("password").value;

  const message = document.getElementById("message");
  const loginBtn = document.getElementById("loginBtn");

  message.textContent = "";

  loginBtn.disabled = true;

  try {
    await signInWithEmailAndPassword(auth, email, password);

    message.textContent = translations[currentLang].success;

    setTimeout(() => {
      window.location.href = "../dashboard/index.html";
    }, 1000);

  } catch (error) {
    console.error("Login error:", error);

    const t = translations[currentLang];

    const errorMessages = {
      "auth/invalid-email": t.invalidEmail,
      "auth/invalid-credential": t.invalidCredential,
      "auth/wrong-password": t.invalidCredential,
      "auth/user-not-found": t.invalidCredential,
      "auth/too-many-requests": t.tooManyRequests,
      "auth/network-request-failed": t.networkError
    };

    message.textContent =
      errorMessages[error.code] || t.generalError;

    loginBtn.disabled = false;
  }
});


// Google login
document.getElementById("googleBtn").addEventListener("click", async () => {

  const message = document.getElementById("message");
  const googleBtn = document.getElementById("googleBtn");

  message.textContent = "";
  googleBtn.disabled = true;

  try {
    const result = await signInWithPopup(auth, googleProvider);
    await ensureProfile(result.user);

    message.textContent = translations[currentLang].success;

    setTimeout(() => {
      window.location.href = "../dashboard/index.html";
    }, 1000);

  } catch (error) {
    console.error("Google login error:", error);

    const t = translations[currentLang];

    if (error.code === "auth/popup-closed-by-user") {
      message.textContent = "";
    } else if (error.code === "auth/popup-blocked") {
      message.textContent = t.generalError;
    } else {
      message.textContent = t.generalError;
    }

    googleBtn.disabled = false;
  }
});