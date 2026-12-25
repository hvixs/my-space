# Firebase Setup Guide for MY SPACE (Free Spark Plan)

Follow these steps once to enable cross-device sync for `https://hvixs.github.io/my-space/`. **Do NOT enable billing or upgrade to the Blaze plan.**

## 1. Create a Firebase Project (Free Spark Plan)
1. Go to [Firebase Console](https://console.firebase.google.com/).
2. Click **Add project** → name it e.g. `my-space-personal`.
3. You can disable Google Analytics (not needed).
4. Click **Create project**. Confirm the plan badge at the bottom-left says **Spark** ($0/month, no card attached).

## 2. Enable Email/Password Authentication & Disable Public Sign-Up
1. In the left menu: **Build → Authentication → Get started**.
2. Open the **Sign-in method** tab → click **Email/Password** → turn **Enable** ON → **Save**.
3. Open the **Settings** tab → **User actions**:
   - **Uncheck** *"Enable create (sign-up)"* → **Save**.
   - This prevents strangers from creating accounts even if they call the Firebase API directly!
4. Open the **Users** tab → click **Add user**:
   - Enter **your email** and a strong **password**.
   - Copy your **User UID** (optional, for extra rule lock in step 5).

## 3. Add Your GitHub Pages Domain to Authorized Domains
1. Still in **Authentication → Settings → Authorized domains**.
2. Click **Add domain** and add:
   - `hvixs.github.io`
3. Keep `localhost` if you want to test locally.

## 4. Create the Cloud Firestore Database
1. In the left menu: **Build → Firestore Database → Create database**.
2. Choose **Standard edition** and pick a region close to Ukraine (e.g. `eur3 (europe-west)` or `europe-central2 (Warsaw)`).
3. Start in **production mode** (blocks all public access by default).
4. Click **Create**.

## 5. Apply Security Rules (`firestore.rules`)
1. Go to **Firestore Database → Rules**.
2. Replace the default rules with the exact contents of [`firestore.rules`](./firestore.rules) from this repo.
3. *(Optional extra lock)* In `isOwnerAllowed(uid)`, replace the return line with:
   ```
   return isSignedIn() && request.auth.uid == uid && request.auth.uid == 'YOUR_COPIED_UID';
   ```
4. Click **Publish**.

## 6. Register the Web App & Copy Public Config
1. Go to **Project settings** (gear icon) → **General → Your apps** → click the **`</>` (Web)** icon.
2. Give it a nickname like `my-space-web` (do **not** check Firebase Hosting — you already host on GitHub Pages).
3. Copy the `firebaseConfig` values:
   - `apiKey`
   - `authDomain`
   - `projectId`
   - `storageBucket`
   - `messagingSenderId`
   - `appId`
4. Paste them into [`js/firebase-config.js`](./js/firebase-config.js) and push the commit to GitHub.

### Public Config vs. Secrets
- **Safe to include in `js/firebase-config.js`:** `apiKey`, `authDomain`, `projectId`, `storageBucket`, `messagingSenderId`, `appId`. Firebase treats these as public client identifiers — your data is protected by **Authentication + Firestore Security Rules**.
- **NEVER share or commit:** your Google password, Firebase **Admin SDK** JSON key, or any **Service Account** private key.

## 7. Free-Tier Quotas & What Happens If Exceeded
On the **Spark plan** (no credit card required):
- **Stored data:** 1 GiB
- **Reads:** 50,000 / day
- **Writes:** 20,000 / day
- **Deletes:** 20,000 / day
- **Outbound transfer (egress):** 10 GiB / month
- **Reset:** Daily quotas reset around midnight Pacific Time (PT).
- **If exceeded:** Requests are temporarily refused with a clear error message in MY SPACE until the quota resets. You will **never** be charged automatically.
- For a single personal planner, typical daily usage is usually under ~500 reads and ~100 writes (less than 1% of the free quota).
