# Web sign-in and onboarding

Configure Supabase and run the Python API using ExamPrepApi/AUTH_SETUP.md. Copy `.env.example` to `.env.local` and set `API_BASE_URL`, `SUPABASE_URL` and `SUPABASE_PUBLISHABLE_KEY`. Keep these values on the Next.js server and use HTTPS in production.

Run `npm ci` and `npm run dev`, then visit `/sign-in`. Request an email code and verify it. Students are directed to onboarding until they save study preferences. The student workspace displays the saved preferences and lets the student edit them. Administrators are directed to `/admin` and must complete TOTP verification. Sign out from the student or admin workspace.

For staging verification, complete sign-in for a student, save onboarding, sign out and back in, and confirm the prior profile loads. Check that a student cannot open the admin workspace, an admin cannot open student onboarding, and that admin access requires TOTP.

## Local development password sign-in

Create a dedicated test student in Supabase Authentication → Users with a confirmed email and a strong password. In the web app's ignored .env.local, set DEV_LOGIN_USERNAME to a local alias and DEV_LOGIN_EMAIL to that test student's email. Restart npm run dev, open /sign-in, and expand Development sign-in. Enter the alias and the test user's Supabase password. Keep passwords out of environment templates and source control.

The development form and its server action are disabled in production. Development sign-in uses the regular Supabase session and FastAPI role and ownership checks.

## Exams and syllabus

Students open /exams to view available exams and their published syllabus, then choose an exam and save their study preferences. Admins with MFA open /admin/exams to create exams, add or remove syllabus topics, save changes as a draft and publish the saved draft.
