# MOBC App: setup guide

The Mount Olive Baptist Church app is an installable web app. Members open it from a link or QR code and add it to their home screen.
Setup has four parts. Parts A and B take about 30 minutes each; Part C needs Boniface once.

## What each file does
| File | Purpose | Who edits it |
| --- | --- | --- |
| `index.html` | The app's screens | Tech ministry, rarely |
| `app.js` | Public features: alerts, events, livestream, giving | Tech ministry, rarely |
| `members.js` | Sign-in, check-ins, pathway, financial summary, office tools | Tech ministry, rarely |
| `config.js` | Church details, links, pathway steps, Firebase settings | Tech ministry when details change |
| `firestore.rules` | Who can see and change member data (pasted into Firebase, not uploaded) | Admin only |
| `manifest.json`, `sw.js`, `icons/` | App name, icon and offline support | No one |

Weekly content (alerts, announcements, events, the service guide) is **not** edited here. The office uses the **MOBC App Control Sheet** in Google Drive.

---

## Part A: GitHub (where the app lives)
1. Sign in to github.com with your account. Click your picture (top right) → **Your organizations** → **New organization** → **Free**.
2. Organization name: `mount-olive-baptist-church`. Contact email: the church email. "Belongs to: My personal account" is fine for now; it can be marked as the church's later.
3. In the new organization, click **New repository**. Name: `mobc-app`. Choose **Public**. Click **Create repository**.
4. Click **uploading an existing file**. Drag in every file and the `icons` folder from the unzipped app (leave out `firestore.rules`). Click **Commit changes**.
5. Go to **Settings** → **Pages**. Under "Build and deployment", Source: **Deploy from a branch**, Branch: **main**, folder **/ (root)** → **Save**.
6. After a minute or two the app is live at `https://mount-olive-baptist-church.github.io/mobc-app/`.

**To update the app later:** open the file on GitHub → pencil icon to edit, or **Add file → Upload files** to replace it → **Commit changes**. Every change is saved in **History**, so any earlier version can be restored.

## Part B: Firebase (member sign-in and member data)
Use a Google account the church controls. You can start with yours and add a church account as owner later.
1. Go to console.firebase.google.com → **Create a project** → name it `MOBC App`. Google Analytics: off.
2. **Billing (needed for password-free sign-in emails):** click **Upgrade** → **Blaze** → add a card. Then in the Google Cloud console, **Billing → Budgets & alerts → Create budget**: amount **$1**, alerts at 50%, 90% and 100%, sent to your email. Normal use should cost $0; the alert tells you if anything is ever charged.
3. **Build → Authentication → Get started → Sign-in method → Email/Password**. Turn on **Email link (passwordless sign-in)**. Save.
4. **Authentication → Settings → Authorized domains**: add `mount-olive-baptist-church.github.io` and, later, `app.mountolivebaptist.org`.
5. **Build → Firestore Database → Create database** → location in the United States → **Start in production mode**.
6. Open the **Rules** tab, delete what's there, paste the whole `firestore.rules` file, click **Publish**.
7. **Project settings (gear) → Your apps → Web (`</>`)** → nickname `MOBC App` → Register. Copy `apiKey`, `authDomain`, `projectId` and `appId` into the `firebase` line of `config.js`, then upload `config.js` to GitHub again. (These values are meant to be public; the rules protect the data.)

**Make yourself the first admin:**
1. Open the app → **Me** → sign in with your email → fill in your profile.
2. In Firebase → **Firestore Database → users** → your entry: change `status` to `member` and add a field `role` = `admin` (text).
3. Reopen the app. **Church office tools** now appears on the Me tab.
4. Give office staff `role` = `office` (approve accounts, see check-ins and prayer requests) and the finance lead `role` = `finance` (post monthly summaries). Only an admin can give roles.

**Test the rules before members sign in** (Firestore → Rules → **Rules Playground**):
- A signed-in user reading **another** user's `users` entry → must be **denied**.
- A user with `status: pending` reading `finance` → must be **denied**.
- A user changing **their own** `status` or `role` → must be **denied**.

## Part C: The church's web address (Boniface, once)
1. In GitHub: **Settings → Pages → Custom domain** → `app.mountolivebaptist.org` → Save.
2. Ask Boniface to add one DNS record at IONOS: **CNAME**, host `app`, pointing to `mount-olive-baptist-church.github.io`.
3. When GitHub shows the domain is ready, tick **Enforce HTTPS**. Add `app.mountolivebaptist.org` to Firebase's authorized domains (Part B, step 4).

## Part D: Finish the connections
- **Control Sheet:** share the MOBC App Control Sheet as "Anyone with the link: Viewer" (editing stays limited to the office).
- **Livestream:** add the YouTube Channel ID from Javaz to `youtubeChannelId` in `config.js`.
- **Push alerts (optional):** create a free OneSignal account for the app's web address and add its App ID to `oneSignalAppId`.

## Privacy
- Members see only their own profile and check-ins. There is no member directory.
- The office sees profiles, check-ins and prayer requests. Finance sees only what it posts.
- The financial summary shows church totals only, never individual giving.
- Do not paste member information into AI tools.
