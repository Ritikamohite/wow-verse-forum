import { db } from "./firebase-config.js";
import {
  collection,
  query,
  where,
  orderBy,
  onSnapshot
} from "https://www.gstatic.com/firebasejs/10.7.1/firebase-firestore.js";

// ---------- STATE ----------
let currentGame =
  new URLSearchParams(window.location.search).get("game") || "valorant";

// ---------- DOM ----------
const forumTitle = document.getElementById("forumTitle");
const postsContainer = document.getElementById("postsContainer");

// ---------- INIT ----------
forumTitle.innerText = currentGame.toUpperCase() + " Forum";
loadPosts();

// ---------- FUNCTIONS ----------

// Load posts from Firestore (real-time)
function loadPosts() {
  postsContainer.innerHTML = "<p>Loading posts...</p>";

  if (window._postsUnsub) window._postsUnsub();

  const q = query(
    collection(db, "posts"),
    where("game", "==", currentGame),
    orderBy("createdAt", "desc")
  );

  window._postsUnsub = onSnapshot(q, snapshot => {
    postsContainer.innerHTML = "";

    if (snapshot.empty) {
      postsContainer.innerHTML = "<p>No posts yet.</p>";
      return;
    }

    snapshot.forEach(doc => {
      const post = doc.data();
      const date = post.createdAt ? new Date(post.createdAt.seconds * 1000).toLocaleDateString() : '';
      const likes = post.likes ? post.likes.length : 0;
      const comments = post.commentsCount || 0;

      postsContainer.innerHTML += `
        <article class="post-card" aria-labelledby="post-${doc.id}">
          <div class="thumb">${post.game ? post.game.toUpperCase() : ''}</div>
          <div>
            <h4 id="post-${doc.id}">${post.title}</h4>
            <p>${post.content || ''}</p>

            <div class="post-tags">
              <div class="tag">${post.game ? post.game.toUpperCase() : 'GENERAL'}</div>
              ${post.tags && post.tags.length ? post.tags.map(t => `<div class="tag">${t}</div>`).join('') : ''}
            </div>

            <div class="post-meta">${post.author || 'Anonymous'} • ${date}</div>

            <div class="post-stats">❤️ ${likes} • 💬 ${comments}</div>

            <div class="post-actions">
              <a href="post.html?id=${doc.id}">View</a>
            </div>
          </div>
        </article>
      `;
    });
  }, err => {
    postsContainer.innerHTML = "<p>Error loading posts.</p>";
    console.error('onSnapshot error', err);
  });
}

// Filter by game
window.filterGame = (game) => {
  currentGame = game;
  forumTitle.innerText = game.toUpperCase() + " Forum";
  loadPosts();
};

// Go back to dashboard to create post
window.goDashboard = () => {
  window.location.href = "dashboard.html";
};
