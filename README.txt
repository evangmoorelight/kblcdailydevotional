KBLC DIRECT DEVOTIONAL PUBLISHING UPDATE

FILES AND DESTINATIONS
1. index.html       -> replace the website's root index.html
2. admin.html       -> replace the website's root admin.html
3. api/admin.js     -> place inside an api folder in the website root

KEEP your existing devotionals.json, service-worker.js, manifest, logo, birthday image, CSS/assets, and other website files.

WHAT THIS UPDATE DOES
- Homepage reads published devotionals from ./devotionals.json.
- Published devotional content is cached for offline reading by the homepage.
- Admin dashboard keeps drafts in this phone/browser's IndexedDB.
- Admin supports secure sign-in and direct publishing through the Vercel API.
- Admin supports selecting a photo from the phone; the API uploads it to the repository under images/devotionals and returns a public image URL.
- Existing site layout features such as birthday countdown, language tools, devotional archive/reading, and offline support are retained in the direct-text homepage version.

IMPORTANT
- Back up the repository before replacing files.
- Do not put GitHub tokens or admin secrets in HTML or public JavaScript.
- Keep the Vercel environment variables already configured: ADMIN_PASSWORD, SESSION_SECRET, GITHUB_TOKEN, GITHUB_OWNER, GITHUB_REPO; set GITHUB_BRANCH to the production branch if it is not main.
- The image upload API defaults to images/devotionals. Optional GITHUB_IMAGE_PATH can override that folder.
- After committing, wait for Vercel to deploy. Then visit /admin.html, sign in, choose a photo, save the devotional, and tap Publish directly to live website.
- Do not delete devotionals.json or existing site assets.
