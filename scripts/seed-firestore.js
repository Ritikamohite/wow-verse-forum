#!/usr/bin/env node
/**
 * Seed Firestore with sample posts.
 *
 * Usage:
 * 1. Create a GCP service account key and download the JSON file.
 * 2. Set the environment variable:
 *      export GOOGLE_APPLICATION_CREDENTIALS="/path/to/serviceAccount.json"
 *    (Windows PowerShell: $env:GOOGLE_APPLICATION_CREDENTIALS = "C:\path\to\serviceAccount.json")
 * 3. Install dependency: npm install firebase-admin
 * 4. Run: node scripts/seed-firestore.js
 */

const admin = require('firebase-admin');

if (!process.env.GOOGLE_APPLICATION_CREDENTIALS) {
  console.warn('\nWarning: GOOGLE_APPLICATION_CREDENTIALS not set. If this script fails, set that env var to your service account JSON.\n');
}

admin.initializeApp();

const db = admin.firestore();
const FieldValue = admin.firestore.FieldValue;

const posts = [
  {
    game: 'valorant',
    title: 'Best crosshair settings',
    content: 'Share your favorite crosshair settings and why they work for you. Screenshots and config welcome!',
    author: 'Seed User',
    uid: 'seed-user-1',
    tags: ['settings','tips'],
    likes: [],
    commentsCount: 0,
    createdAt: FieldValue.serverTimestamp()
  },
  {
    game: 'bgmi',
    title: 'Top drop locations (solo/duo)',
    content: 'Discuss the best drop locations for loot and rotation in solo/duo games.',
    author: 'Seed User',
    uid: 'seed-user-2',
    tags: ['strategy'],
    likes: [],
    commentsCount: 0,
    createdAt: FieldValue.serverTimestamp()
  },
  {
    game: 'cs2',
    title: 'Beginner weapon guide',
    content: 'A quick guide to get started with the most common weapons and economy tips.',
    author: 'Seed User',
    uid: 'seed-user-3',
    tags: ['guide'],
    likes: [],
    commentsCount: 0,
    createdAt: FieldValue.serverTimestamp()
  }
];

(async () => {
  try {
    console.log('Seeding posts...');
    for (const p of posts) {
      const ref = await db.collection('posts').add(p);
      console.log('Created post', ref.id);
    }
    console.log('Done seeding posts.');
    process.exit(0);
  } catch (err) {
    console.error('Error seeding:', err);
    process.exit(1);
  }
})();