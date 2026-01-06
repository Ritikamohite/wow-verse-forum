import { auth } from "./firebase-config.js";

document.getElementById("name").innerText =
  auth.currentUser.displayName;
