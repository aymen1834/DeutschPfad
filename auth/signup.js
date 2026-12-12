import { auth, db, googleProvider } from "./firebase.js";

import {
  createUserWithEmailAndPassword,
  updateProfile,
  signInWithPopup
} from "https://www.gstatic.com/firebasejs/11.10.0/firebase-auth.js";

import {
  doc,
  getDoc,
  setDoc,
  serverTimestamp
} from "https://www.gstatic.com/firebasejs/11.10.0/firebase-firestore.js";


const translations = {
  en: {
    pageTitle: "Create Your Account",
    pageDescription: "Join DeutschPfad and start learning German.",
    nameLabel: "Full Name",
    emailLabel: "Email",
    passwordLabel: "Password",
    confirmPasswordLabel: "Confirm Password",
    signupBtn: "Create Account",
    googleBtn: "Sign Up with Google",
    orText: "OR",
    haveAccount: "Already have an account?",
    loginLink: "Sign In",
    homeLink: "Back to Home",
    switchLang: "العربية",
    passwordMismatch: "Passwords do not match.",
    weakPassword: "Password must contain at least 8 characters.",
    success: "Account created successfully! Redirecting...",
    emailInUse: "This email is already registered.",
    invalidEmail: "Please enter a valid email address.",
    networkError: "Network error. Check your internet connection.",
    generalError: "Something went wrong. Please try again."
  },

  ar: {
    pageTitle: "أنشئ حسابك",
    pageDescription: "انضم إلى DeutschPfad وابدأ تعلم الألمانية.",
    nameLabel: "الاسم الكامل",
    emailLabel: "البريد الإلكتروني",
    passwordLabel: "كلمة المرور",
    confirmPasswordLabel: "تأكيد كلمة المرور",
    signupBtn: "إنشاء حساب",
    googleBtn: "إنشاء حساب باستخدام Google",
    orText: "أو",
    haveAccount: "لديك حساب بالفعل؟",
    loginLink: "تسجيل الدخول",
    homeLink: "العودة إلى الصفحة الرئيسية",
    switchLang: "English",
    passwordMismatch: "كلمتا المرور غير متطابقتين.",
    weakPassword: "يجب أن تتكون كلمة المرور من 8 أحرف على الأقل.",
    success: "تم إنشاء الحساب بنجاح! جارٍ التحويل...",
    emailInUse: "هذا البريد الإلكتروني مسجل بالفعل.",
    invalidEmail: "يرجى إدخال بريد إلكتروني صحيح.",
    networkError: "حدث خطأ في الاتصال. تحقق من الإنترنت.",
    generalError: "حدث خطأ. يرجى المحاولة مرة أخرى."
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


const form = document.getElementById("signupForm");
const message = document.getElementById("message");
const signupBtn = document.getElementById("signupBtn");
const googleBtn = document.getElementById("googleBtn");


async function saveUserProfile(user, name) {
  const ref = doc(db, "users", user.uid);
  if ((await getDoc(ref)).exists()) return;   // keep level and createdAt of an existing account
  await setDoc(ref, {
    uid: user.uid,
    name: name,
    email: user.email,
    level: "A1",
    createdAt: serverTimestamp()
  });
}


form.addEventListener("submit", async (event) => {
  event.preventDefault();

  const name = document.getElementById("name").value.trim();
  const email = document.getElementById("email").value.trim();
  const password = document.getElementById("password").value;
  const confirmPassword = document.getElementById("confirmPassword").value;

  const t = translations[currentLang];

  message.textContent = "";

  if (password !== confirmPassword) {
    message.textContent = t.passwordMismatch;
    return;
  }

  if (password.length < 8) {
    message.textContent = t.weakPassword;
    return;
  }

  signupBtn.disabled = true;
  googleBtn.disabled = true;

  try {
    const result = await createUserWithEmailAndPassword(
      auth,
      email,
      password
    );

    await updateProfile(result.user, {
      displayName: name
    });

    await saveUserProfile(result.user, name);

    message.textContent = t.success;

    setTimeout(() => {
      window.location.href = "../dashboard/index.html";
    }, 1000);

  } catch (error) {
    console.error("Signup error:", error);

    const errorMessages = {
      "auth/email-already-in-use": t.emailInUse,
      "auth/invalid-email": t.invalidEmail,
      "auth/weak-password": t.weakPassword,
      "auth/network-request-failed": t.networkError
    };

    message.textContent =
      errorMessages[error.code] || t.generalError;

    signupBtn.disabled = false;
    googleBtn.disabled = false;
  }
});


googleBtn.addEventListener("click", async () => {
  const t = translations[currentLang];

  message.textContent = "";
  signupBtn.disabled = true;
  googleBtn.disabled = true;

  try {
    const result = await signInWithPopup(auth, googleProvider);

    const name = result.user.displayName || "Student";

    await saveUserProfile(result.user, name);

    message.textContent = t.success;

    setTimeout(() => {
      window.location.href = "../dashboard/index.html";
    }, 1000);

  } catch (error) {
    console.error("Google signup error:", error);

    message.textContent =
      error.code === "auth/network-request-failed"
        ? t.networkError
        : t.generalError;

    signupBtn.disabled = false;
    googleBtn.disabled = false;
  }
});