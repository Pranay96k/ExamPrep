# Phase 0 web setup

ExamPrep V1 is a responsive Next.js web application for students and administrators backed by Python FastAPI. The current bootstrap includes the status page. Native iOS and Android apps are future work.

1. Start ExamPrepApi on port 8000.
2. With Node.js 24 LTS, copy .env.example to .env.local and run npm ci followed by npm run dev.
3. Open http://localhost:3000/status to verify the API connection.

Run npm run build for the local production build. API_BASE_URL stays on the Next.js server. The status page is public. Student and admin account flows are pending the identity milestone.
