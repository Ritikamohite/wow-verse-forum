Seeding Firestore and deploying rules

1) Set up credentials for seeding (service account):
   - In GCP, create a service account key and download the JSON file.
   - Set the environment variable:
     - macOS / Linux: export GOOGLE_APPLICATION_CREDENTIALS="/path/to/serviceAccount.json"
     - Windows (Powershell): $env:GOOGLE_APPLICATION_CREDENTIALS = "C:\path\to\serviceAccount.json"

2) Install dependencies and run the seed script:
   - npm install firebase-admin
   - node scripts/seed-firestore.js

3) Deploy Firestore rules and hosting so changes are live:
   - firebase deploy --only firestore:rules,hosting

Notes:
- The seed script will add sample posts to the `posts` collection.
- Rules added in `firestore.rules` require authenticated users to create posts/comments and validate fields.
- If you want me to run the deploy step for you, tell me and I will execute `firebase deploy --only firestore:rules,hosting` and report the results (I can also seed after deploy).