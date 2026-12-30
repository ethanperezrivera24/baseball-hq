# Baseball HQ

A throwing tracker that runs in the browser. There's no server and no account. Everything you log stays on your phone.

## Put it online (one time, on a computer)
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
Upload the new files over the old ones. The logs on the phone aren't touched.

## Files
- `logic.js`: the plan, rest and warning rules
- `app.js`: the screens
- `style.css`: the look. The main color is `--accent` on the first line
- `sw.js`: lets it open with no signal
