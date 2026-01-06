import { initializeApp } from "https://www.gstatic.com/firebasejs/10.7.1/firebase-app.js";
import {
  getAuth,
  GoogleAuthProvider,
  signInWithPopup,
  signOut,
  onAuthStateChanged
} from "https://www.gstatic.com/firebasejs/10.7.1/firebase-auth.js";

const firebaseConfig = {
  apiKey: "AIzaSyCMxhon-foA8eCFnHrgrQkkmY0di5_fVVM",
  authDomain: "wow-verse-forum.firebaseapp.com",
  projectId: "wow-verse-forum"
};

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const provider = new GoogleAuthProvider();

// ---------- LOGIN ----------
const loginBtn = document.getElementById("loginBtn");
if (loginBtn) {
  loginBtn.addEventListener("click", async () => {
    try {
      await signInWithPopup(auth, provider);
      window.location.href = "dashboard.html";
    } catch (err) {
      alert(err.message);
      console.error(err);
    }
  });
}

// ---------- LOGOUT ----------
window.logout = async () => {
  await signOut(auth);
  window.location.href = "index.html";
};

// ---------- PROTECT ROUTES ----------
onAuthStateChanged(auth, (user) => {
  const protectedPages = ["dashboard.html", "forum.html", "post.html", "profile.html"];
  const currentPage = window.location.pathname.split("/").pop();

  if (protectedPages.includes(currentPage) && !user) {
    window.location.href = "index.html";
  }
});
