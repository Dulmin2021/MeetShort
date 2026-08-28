# 🎙️ SinhalaMinutes (සිංහල රැස්වීම් සටහන් සහ සාරාංශකරණය)

**SinhalaMinutes** is a modern SaaS application for recording, transcribing, and summarizing Sinhala-language meetings with automated action item extraction. Architected specifically for deployment on **Vercel**, it uses **Vercel Blob** for direct-to-storage audio uploads, **Vercel Workflows** (durable serverless functions) for long-running transcription and AI summarization, **Neon Serverless Postgres** via Drizzle ORM, and **Auth.js** (NextAuth).

---

## 🌟 Core Features

1. **Authentication**: Email/Password and Google OAuth sign-in powered by Auth.js.
2. **Audio Recording & Direct Upload**:
   - In-browser live recording with real-time waveform visualizer and live timer.
   - 2-hour duration cap with visual warning when approaching the limit.
   - Direct-to-Blob upload via presigned client tokens (`@vercel/blob/client`), bypassing Vercel serverless request body limits.
   - Supports `.mp3`, `.wav`, `.m4a`, `.mp4`, `.webm`.
3. **Durable Processing Pipeline (Vercel Workflows)**:
   - **Step 1:** Confirm audio upload and record metadata.
   - **Step 2:** Transcribe Sinhala speech to Sinhala text with timestamps (`si-LK` Google Speech-to-Text).
   - **Step 3:** Summarize into Key Discussion Points, Decisions Made, Action Items (task + owner + due date), and Open Questions (in Sinhala + optional English toggle).
   - Real-time job status tracking (`Uploading` → `Transcribing` → `Summarizing` → `Ready` / `Failed`).
4. **Meeting Dashboard**:
   - Search across transcripts, summaries, and meeting titles.
   - Tag filtering pills, duration badges, and status indicators.
5. **Meeting Detail & Workspace**:
   - Editable summary blocks and interactive action items with checkable state.
   - Collapsible / side-by-side full transcript synced with timestamps (`[00:01:23]`).
   - Sinhala & English summary view toggle.
6. **Export & Sharing**:
   - Export to formatted **PDF** and Microsoft Word (**DOCX**).
   - Instant Markdown Copy-to-Clipboard.
   - Shareable read-only public link (`/share/[token]`).
7. **Settings & Privacy**:
   - Audio data retention policy (auto-delete recordings after 7, 30, 90 days, or keep indefinitely).
   - Bilingual Sinhala / English UI preference toggle.

---

## 🛠️ Tech Stack

- **Framework**: Next.js 15 (App Router, TypeScript)
- **Styling**: Tailwind CSS + Google Fonts (`Noto Sans Sinhala`, `Hanken Grotesk`, `JetBrains Mono`)
- **Storage**: Vercel Blob (direct presigned client upload)
- **Database**: Neon Serverless Postgres with Drizzle ORM
- **Durable Orchestration**: Vercel Workflows
- **Speech-to-Text**: Google Cloud Speech-to-Text (`si-LK` locale) + pluggable provider interface
- **LLM Summarization**: Google Gemini (`gemini-1.5-flash`) + pluggable provider interface
- **Auth**: Auth.js (NextAuth)

---

## 🚀 Getting Started

### 1. Clone & Install Dependencies

```bash
git clone <repo-url>
cd Rashmi
npm install
```

### 2. Environment Variables

Copy `.env.example` to `.env.local`:

```bash
cp .env.example .env.local
```

Configure your credentials:

```env
# Storage & Database
BLOB_READ_WRITE_TOKEN="vercel_blob_rw_..."
DATABASE_URL="postgres://user:password@ep-sample-123.us-east-2.aws.neon.tech/neondb?sslmode=require"

# Auth
NEXTAUTH_URL="http://localhost:3000"
NEXTAUTH_SECRET="your-super-secret-key-at-least-32-chars"
GOOGLE_CLIENT_ID=""
GOOGLE_CLIENT_SECRET=""

# AI Providers
STT_PROVIDER="google" # or 'mock' for local testing
GOOGLE_SPEECH_API_KEY=""

LLM_PROVIDER="gemini" # or 'mock' for local testing
GEMINI_API_KEY=""
```

### 3. Run Development Server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

---

## 🚢 Deploying to Vercel

1. Push this repository to GitHub / GitLab / Bitbucket.
2. In the Vercel Dashboard, import the project.
3. Add the **Neon Serverless Postgres** and **Vercel Blob** integrations from the Vercel Marketplace (zero manual setup).
4. Set your environment variables in Vercel Project Settings:
   - `NEXTAUTH_SECRET`
   - `GOOGLE_SPEECH_API_KEY`
   - `GEMINI_API_KEY`
5. Click **Deploy**!
