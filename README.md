# ACNS Live Exam Portal

Proctored online exam portal for ACNS AI Solutions LLP trainees.
Static site (plain HTML/JS, no build step) + Supabase (Auth, Postgres, Storage, Realtime).
Hosted on GitHub Pages.

- `index.html` – login (email + password), routes by role
- `admin.html` – examiner: exam control, question bank, printable question paper, **live monitor** (candidate webcam live + saved snapshots + violation timeline), grading & results
- `exam.html` – candidate: camera check, fullscreen exam, autosave, MCQ + "why this option" justification, written answers, submit
- `supabase/schema.sql` – tables, Row Level Security, storage bucket, realtime
- `supabase/seed.sql` – "Statistics for Data Science — Assessment 1" (30 MCQ + 8 written) with answer keys and rubrics

Results are never shown to the candidate unless the examiner clicks **Save & publish result** AND the exam setting "Candidates can see result" is on.

---

## 1. Supabase setup (10 min, free tier)

1. https://supabase.com → **New project** (name: `acns-exam`, region: Mumbai / Singapore, set a DB password and keep it).
2. Left menu **SQL Editor → New query** → paste the whole of `supabase/schema.sql` → **Run**. (Should say "Success".)
3. New query → paste `supabase/seed.sql` → **Run**. This creates the exam with 38 questions in *draft* status.
4. **Authentication → Users → Add user → Create new user**
   - Admin: `chan.saraswat@gmail.com`, choose a strong password, tick **Auto Confirm User**.
   - Candidate: `somaythakur3@gmail.com`, password = the access code you will give Somay, tick **Auto Confirm User**.
   - (Optional) In **Table Editor → profiles**, set `full_name` for both rows, e.g. "Chandra Shekhar Saraswat", "Somay Gehlot".
   - The admin email is hard-coded in `schema.sql` (function `handle_new_user`). Any other email becomes a candidate automatically. To add another admin: Table Editor → profiles → set `role` = `admin`.
5. **Authentication → Providers → Email**: turn **Confirm email** OFF (so no verification mails are needed). Keep sign-ups off: **Authentication → Settings → "Allow new users to sign up" = OFF** (only users you create can log in).
6. **Project Settings → API**: copy **Project URL** and **anon public** key into `js/config.js`.

## 2. Run locally (Windows, PowerShell)

```powershell
Expand-Archive -Path "$env:USERPROFILE\Downloads\acns-exam.zip" -DestinationPath "C:\Projects" -Force
cd C:\Projects\acns-exam
notepad js\config.js      # paste SUPABASE_URL and SUPABASE_ANON_KEY, save
npx serve . -l 5500       # or: python -m http.server 5500
```
Open http://localhost:5500 — camera works on localhost. Log in as admin and as the candidate in two different browsers (or one normal + one incognito) to test.

## 3. Deploy to GitHub Pages

```powershell
cd C:\Projects\acns-exam
git init
git add .
git commit -m "ACNS exam portal"
git branch -M main
git remote add origin https://github.com/<your-user>/acns-exam.git
git push -u origin main
```
GitHub → repo → **Settings → Pages → Source: Deploy from a branch → main / (root) → Save**.
After ~1 minute the site is live at `https://<your-user>.github.io/acns-exam/`.
(HTTPS is automatic, so the camera and fullscreen work.) Keep the repo **private** if you like — Pages still works on private repos for Pro accounts; otherwise public is fine (the anon key is public by design; RLS protects the data).

**Supabase → Authentication → URL Configuration → Site URL**: set it to your Pages URL.

## 4. Exam day flow

1. Examiner logs in → **Exam Control** → check questions → **Go LIVE**.
2. Send Somay: the link, his email, his password/access code.
3. Candidate logs in → **Enable camera** → **Start exam (fullscreen)**.
4. Examiner → **Live Monitor** → click the candidate: live video (badge shows **LIVE**), snapshot strip every 5 s, violation timeline, answer progress. If the live badge stays on "requesting/retrying" the network is blocking peer-to-peer video — the snapshots still work as the evidence trail.
5. Candidate submits (or examiner **Close exam** → open attempts auto-submit).
6. Examiner → **Grading & Results** → MCQ auto-scored + justifications shown; enter marks for written answers using the rubric; **Save grades**. Use **Export JSON** to download the full attempt for AI-assisted assessment / PDF report generation.
7. Candidate sees nothing unless you press **Save & publish result** with the "Candidates can see result" setting on.

## 5. Update the project later from a new zip

```powershell
Expand-Archive -Path "$env:USERPROFILE\Downloads\acns-exam.zip" -DestinationPath "$env:TEMP\acns-exam-new" -Force
robocopy "$env:TEMP\acns-exam-new\acns-exam" "C:\Projects\acns-exam" /E /XD .git /XF config.js
cd C:\Projects\acns-exam; git add .; git commit -m "update"; git push
```
(`/XF config.js` keeps your Supabase keys; `/XD .git` keeps git history.)

## Notes
- Snapshots are stored privately in the `proctor` bucket; only the admin can read them (signed URLs, 1 h).
- Violations logged: tab switch, window blur, fullscreen exit, copy/cut/paste, right-click, blocked shortcuts (Ctrl+C/V/X/P/S/U), PrintScreen, camera stopped.
- To run a second exam: Table Editor → exams → set `is_current` false on the old one, insert a new exam (or copy `seed.sql` and change the title/questions), then edit it in the Question Bank tab.
