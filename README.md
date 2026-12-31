# Baseball HQ

A throwing and lifting tracker that runs in the browser. There's no server and no account. Everything you log stays on your phone.

The live copy is on Cloudflare, which updates by itself after each push. `wrangler.jsonc` and `.assetsignore` are its settings. The steps below are for GitHub Pages, if you ever want to use that instead.

## Put it on GitHub Pages
1. On GitHub, make a new **public** repository called `baseball-hq`.
2. Click **uploading an existing file**. Drag in everything that's inside this folder, not the folder itself. Commit.
3. Go to **Settings > Pages**. Under Branch, pick **main** and **/ (root)**, then Save.
4. Wait a minute or two and refresh. The app's address shows at the top of that page, like `https://USERNAME.github.io/baseball-hq/`.

## Put it on the iPhone
1. Open that address in Safari.
2. Tap Share, then **Add to Home Screen**.
3. Always open it from the Home Screen icon. Safari keeps its own separate copy of the data, so logs made there won't show up in the app.

## Reminders
A web app like this can't send them. Set repeating ones in the iPhone's Reminders app, such as "Check today's throwing" at 8 AM and "Log throwing" at 8 PM.

## Backups
Settings > Save a backup, then Save to Files. Deleting the icon can delete the data, so save one first. Never upload a backup to this repository, because it's public.

## Updating
Copy the new files over the old ones, commit and push. The logs on the phone aren't touched.

## Files
- `logic.js`: the throwing plan, rest rules, workouts and streak
- `drills.js`: the guided throwing session, every drill and its cues
- `moves.js`: every exercise, its muscles, cues and backups
- `body.js`: the muscle picture. Its shapes are from react-native-body-highlighter (MIT license, included in the file)
- `recruit.js`: recruiting to-dos, emails and the profile PDF
- `recruit-screens.js`: the Recruiting tab. The school list is loaded on the phone from a private file and is never part of this code
- `app.js`: the other screens
- `style.css`: the look. The background and each tab's color are set at the top
- `sw.js`: lets it open with no signal
