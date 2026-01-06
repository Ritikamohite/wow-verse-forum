import { db, auth } from "./firebase-config.js";
import {
  collection,
  addDoc,
  query,
  orderBy,
  limit,
  serverTimestamp,
  doc,
  updateDoc,
  deleteDoc,
  arrayUnion,
  arrayRemove,
  getDoc,
  onSnapshot
} from "https://www.gstatic.com/firebasejs/10.7.1/firebase-firestore.js";

/* ---------------- NAVIGATION ---------------- */
window.goForum = (game) => {
  window.location.href = `forum.html?game=${game}`;
};

/* ---------------- CREATE POST ---------------- */
const createBtn = document.getElementById("createPost");

if (createBtn) {
  createBtn.addEventListener("click", async () => {
    const game = document.getElementById("game").value;
    const title = document.getElementById("title").value.trim();
    const content = document.getElementById("content").value.trim();

    if (!title || !content) {
      alert("Please fill all fields");
      return;
    }

    await addDoc(collection(db, "posts"), {
      game,
      title,
      content,
      author: auth.currentUser.displayName,
      uid: auth.currentUser.uid,
      likes: [],
      createdAt: serverTimestamp()
    });

    document.getElementById("title").value = "";
    document.getElementById("content").value = "";
  });
}

/* ---------------- LIVE POSTS FEED ---------------- */
const postsContainer = document.getElementById("dashboardPosts");

function listenToLatestPosts() {
  if (!postsContainer) return;

  const q = query(
    collection(db, "posts"),
    orderBy("createdAt", "desc"),
    limit(6)
  );

  onSnapshot(q, (snapshot) => {
    if (snapshot.empty) {
      postsContainer.innerHTML = "<p>No posts yet.</p>";
      return;
    }

    postsContainer.innerHTML = "";

    snapshot.forEach((docSnap) => {
      const post = docSnap.data();
      const postId = docSnap.id;
      const liked = post.likes?.includes(auth.currentUser.uid);

      postsContainer.innerHTML += `
        <div class="post-card">
          <div class="thumb">${post.game.toUpperCase()}</div>

          <h4>${post.title}</h4>
          <p>${post.content}</p>

          <div class="post-meta">
            By ${post.author}
          </div>

          <div class="post-stats">
            ❤️ ${post.likes?.length || 0}
          </div>

          <div class="post-actions">
            <button onclick="toggleLike('${postId}')">
              ${liked ? "Unlike" : "Like"}
            </button>

            <a href="post.html?id=${postId}">View</a>

            ${
              post.uid === auth.currentUser.uid
                ? `
                  <button onclick="editPost('${postId}', \`${post.title}\`, \`${post.content}\`)">Edit</button>
                  <button onclick="deletePost('${postId}')">Delete</button>
                `
                : ""
            }
          </div>
        </div>
      `;
    });
  });
}

/* ❤️ LIKE / UNLIKE */
window.toggleLike = async (postId) => {
  const ref = doc(db, "posts", postId);
  const snap = await getDoc(ref);
  const post = snap.data();
  const uid = auth.currentUser.uid;

  if (post.likes?.includes(uid)) {
    await updateDoc(ref, { likes: arrayRemove(uid) });
  } else {
    await updateDoc(ref, { likes: arrayUnion(uid) });
  }
};

/* ✏️ EDIT POST */
window.editPost = async (postId, oldTitle, oldContent) => {
  const title = prompt("Edit title", oldTitle);
  const content = prompt("Edit content", oldContent);

  if (!title || !content) return;

  await updateDoc(doc(db, "posts", postId), {
    title,
    content
  });
};

/* 🗑️ DELETE POST */
window.deletePost = async (postId) => {
  if (!confirm("Delete this post?")) return;
  await deleteDoc(doc(db, "posts", postId));
};

/* ---------------- INIT ---------------- */
listenToLatestPosts();
