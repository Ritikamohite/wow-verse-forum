import { db, auth } from "./firebase-config.js";
import {
  doc,
  getDoc,
  collection,
  addDoc,
  deleteDoc,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp
} from "https://www.gstatic.com/firebasejs/10.7.1/firebase-firestore.js";

const postId = new URLSearchParams(window.location.search).get("id");
const postContainer = document.getElementById("postContainer");
const commentsContainer = document.getElementById("commentsContainer");
const commentInput = document.getElementById("commentInput");
const addCommentBtn = document.getElementById("addCommentBtn");
const GEMINI_API_KEY = "AIzaSyA8X2npF2-Z7anUZHoX0fweW0S1TTY4a-c";


/* ---------------- LOAD POST ---------------- */
async function loadPost() {
  const ref = doc(db, "posts", postId);
  const snap = await getDoc(ref);
  const post = snap.data();

  postContainer.innerHTML = `
    <h2>${post.title}</h2>
    <p>${post.content}</p>
    <div class="post-meta">By ${post.author}</div>
  `;
}

/* ---------------- ADD COMMENT ---------------- */
addCommentBtn.onclick = async () => {
  const text = commentInput.value.trim();
  if (!text) return;

  await addDoc(collection(db, "posts", postId, "comments"), {
    text,
    author: auth.currentUser.displayName,
    uid: auth.currentUser.uid,
    createdAt: serverTimestamp()
  });

  commentInput.value = "";
};

/* ---------------- REAL-TIME COMMENTS ---------------- */
function listenToComments() {
  const q = query(
    collection(db, "posts", postId, "comments"),
    orderBy("createdAt", "asc")
  );

  onSnapshot(q, (snapshot) => {
    commentsContainer.innerHTML = "";

    snapshot.forEach((docSnap) => {
      const comment = docSnap.data();

      commentsContainer.innerHTML += `
        <div class="comment-card">
        <p>${comment.text}</p>
        <div class="comment-meta">
          <span>By ${comment.author}</span>
        ${
          comment.uid === auth.currentUser.uid
            ? `<button onclick="deleteComment('${docSnap.id}')" class="btn ghost">Delete</button>`
            : ""
        }
        </div>
        </div>
      `;
  

    });
  });
}

/* ---------------- DELETE COMMENT ---------------- */
window.deleteComment = async (commentId) => {
  await deleteDoc(doc(db, "posts", postId, "comments", commentId));
};

const summarizeBtn = document.getElementById("summarizeBtn");
const summaryBox = document.getElementById("summaryBox");
const summaryText = document.getElementById("summaryText");

summarizeBtn.onclick = async () => {
  summaryBox.style.display = "block";
  summaryText.innerText = "Summarizing comments...";

  // Collect all comment text
  const commentsSnap = await getDocs(
    collection(db, "posts", postId, "comments")
  );

  if (commentsSnap.empty) {
    summaryText.innerText = "No comments to summarize.";
    return;
  }

  let combinedText = "";
  commentsSnap.forEach(doc => {
    combinedText += `- ${doc.data().text}\n`;
  });

  // Call Gemini
  const response = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/gemini-pro:generateContent?key=${GEMINI_API_KEY}`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        contents: [
          {
            parts: [
              {
                text: `Summarize the following gaming forum comments in 2-3 lines:\n${combinedText}`
              }
            ]
          }
        ]
      })
    }
  );

  const data = await response.json();
  summaryText.innerText =
    data.candidates?.[0]?.content?.parts?.[0]?.text ||
    "Could not generate summary.";
};

/* ---------------- INIT ---------------- */
loadPost();
listenToComments();
