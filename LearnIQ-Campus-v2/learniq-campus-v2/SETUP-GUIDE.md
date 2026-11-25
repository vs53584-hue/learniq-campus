# LearnIQ Campus – Supabase setup guide (beginner friendly)

Menu names in Supabase change now and then. If a label differs slightly, look for the closest one.

## 0. What you need
- A free account at https://supabase.com
- VS Code with the **Live Server** extension
- The unzipped `learniq-campus-v2` folder (keep the folders `css/`, `js/`, `supabase/` exactly as they are)

## 1. Create the project
1. Supabase dashboard → **New project**.
2. Name: `learniq-campus`. Set a strong **Database password** and save it in a password manager (you will rarely need it).
3. Pick the region closest to your users (for India: Mumbai / `ap-south-1`). Click **Create new project** and wait ~2 minutes.

## 2. Find the two values you must paste
1. Left sidebar → **Project Settings** (gear icon) → **API** (newer dashboards: **API Keys** and **Data API**).
2. Copy **Project URL** → looks like `https://abcdxyz.supabase.co`.
3. Copy the **anon public** key (newer dashboards call it the **publishable** key).
   - Do NOT copy the `service_role` / **secret** key. It bypasses all security. It must never be in this project.

## 3. Paste them into the project (the only code edit)
Open **`js/config.js`** and fill the two lines:
```js
SUPABASE_URL:      "https://abcdxyz.supabase.co",
SUPABASE_ANON_KEY: "eyJhbGciOi...your anon/publishable key...",
```
Keep the quotes and commas. Save the file.
The anon/publishable key is designed to be public; security comes from the Row Level Security rules in the next step.

## 4. Run the database script
1. Sidebar → **SQL Editor** → **New query**.
2. Open `supabase/schema.sql`, copy EVERYTHING, paste it, click **Run**.
3. You should see "Success. No rows returned". If you see an error, read the line number; do not run the script twice on a project where it already succeeded (tables would already exist). To start over: Project Settings → General → pause/delete the project, or drop the tables first.

What this did: created 11 tables, indexes, security functions, triggers, **Row Level Security policies**, **two private storage buckets** (`resources`, `lostfound`) with file-type and size limits, **storage policies**, and sample departments/subjects.

## 5. Check Storage buckets (configured by the script)
1. Sidebar → **Storage**. You should see `resources` and `lostfound`, both marked **Private**.
2. Click a bucket → ⋯ / **Edit bucket**: file size limit is 50 MB (`resources`) and 5 MB (`lostfound`), and only the allowed MIME types are listed.
3. Free plan note: Supabase limits one upload to 50 MB. Compress lecture videos before uploading (HandBrake → MP4, H.264, 720p, ~1–2 Mbps ≈ 8–15 MB per minute). On a paid plan raise the limit in Storage settings and in `CONFIG.FILES` in `js/config.js`.
4. Storage → **Policies** shows the rules for `storage.objects`. Students can only read files whose database row they are allowed to see; only verified staff can upload; files live in a folder named after the uploader.

## 6. Check Row Level Security
Sidebar → **Table Editor**. Each table should show an **RLS enabled** badge. Sidebar → **Authentication → Policies** lists every policy. Nothing to click; just confirm none says "RLS disabled".

## 7. Configure Authentication
1. **Authentication → Providers → Email**: make sure it is enabled.
2. **Confirm email**:
   - For testing: switch it OFF so sign-up logs you in immediately.
   - For real use: leave it ON (students click the link in their email).
3. **Authentication → URL Configuration**
   - **Site URL**: your deployed address (e.g. `https://learniq-campus.netlify.app`). For local testing use `http://127.0.0.1:5500`.
   - **Redirect URLs** → add every address you use, one per line:
     ```
     http://127.0.0.1:5500/index.html
     http://127.0.0.1:5500/
     https://learniq-campus.netlify.app/
     ```
   These are used by confirmation e-mails and "Forgot password" links. A wrong list is the #1 reason reset links fail.
4. Free plan e-mail limit: Supabase's built-in mailer allows only a few e-mails per hour. For a whole university, add a custom SMTP service under **Authentication → SMTP Settings** (Brevo, Resend, Gmail Workspace, etc.).

## 8. Create the first administrator
1. Run the app (step 9), choose **Create account**, register with your own email.
2. SQL Editor → run (replace the email):
   ```sql
   update profiles set role = 'admin'
   where id = (select id from auth.users where email = 'you@university.edu');
   ```
3. Reload the app. You now see **Administration** in the sidebar.
Nobody can become admin from the website; only this SQL (run by you in the dashboard) or an existing admin can do it.

## 9. Run it locally
VS Code → open the folder → right-click `index.html` → **Open with Live Server**. The browser opens at `http://127.0.0.1:5500`.
If you see "One-time setup needed", `js/config.js` is still empty.

## 10. Test every role
**Student**
1. Create account → pick department and semester → you land on the Learn page.
2. Profile → choose subjects you follow → Save.
3. Lost & Found → **Report an item** with a photo → it appears with the photo.
**Teacher**
4. As a second student account: Profile → **Apply as teacher** (staff ID).
5. As admin: Administration → **Approve**. The applicant gets a notification (bell).
6. Teacher reloads → **Upload** appears → upload an MP4 (< 50 MB) and a PDF → open them from the Learn page. The video plays on your site, remembers where you stopped, and the PDF previews inline.
**Administrator**
7. Notice board → publish an official notice. Students see it; students cannot publish.
8. Administration → change a user to **Department admin** and choose their department. They can then approve teachers and post notices only for that department.
**Security checks (should all FAIL)**
9. As a student open `#/upload` → "Only verified teachers can upload".
10. In the browser console a student running `sb.from('profiles').update({role:'admin'})` is rejected by the database ("You cannot change your own role").

## 11. Deploy
- **Netlify**: https://app.netlify.com/drop → drag the whole `learniq-campus-v2` folder. Copy the URL it gives you.
- **GitHub Pages**: upload the folder to a repository → Settings → Pages → Deploy from branch `main` / root.
Then go back to step 7.3 and add the live URL to **Site URL** and **Redirect URLs**.

## 12. Troubleshooting
| Symptom | Fix |
|---|---|
| "Could not reach Supabase" | URL/key wrong in `js/config.js`, or `schema.sql` not run |
| Sign-up works but no profile / blank page | The `on_auth_user_created` trigger is missing → re-run section 4 of the schema |
| Upload fails "mime type not supported" | File extension not in the allowed list (PDF, PPT/X, DOC/X, JPG/PNG/WebP, MP4/WebM) |
| Upload fails "exceeded the maximum allowed size" | Over 50 MB → compress the video |
| Teacher approved but no Upload button | Teacher must reload / sign in again |
| Reset-password link opens a blank screen | Add the exact page URL to Redirect URLs |
| Video does not play | Re-encode as MP4 with H.264 video + AAC audio |

## 13. What is real and what is not
Real: authentication, roles, approvals, database, file storage, signed private links, RLS, notifications, lost-and-found with photos, notices, video playback with resume.
Not included yet (needs more work): assignments & submissions, timed mock tests, events, marketplace, complaints, discussion forum, AI assistant. The AI features must run in a Supabase Edge Function so the AI key never reaches the browser; ask for that as the next step.
