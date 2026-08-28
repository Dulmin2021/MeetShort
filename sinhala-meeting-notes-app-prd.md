# SinhalaMinutes — Product Requirements Document (PRD)
*(Updated for Vercel deployment)*

## 1. Overview
**Product name (working title):** SinhalaMinutes
**Type:** Web application
**Problem statement:** Teams that hold weekly meetings in Sinhala often lose track of the essential decisions and action points discussed, because no one is dedicated to taking notes, and manual note-taking distracts from active participation.
**Solution:** A web app that lets a user record a meeting (or upload an existing recording), automatically transcribes the Sinhala audio to text, and then generates a concise summary of the essential points, decisions, and action items — viewable, editable, and shareable after the meeting.

## 2. Goals & Success Metrics
| Goal | Metric |
|---|---|
| Save users from manual note-taking | % of meetings where summary is used without manual edits |
| Accurate Sinhala transcription | Word Error Rate (WER) benchmark on sample Sinhala audio |
| Fast turnaround | Time from "stop recording" to summary ready (target < 3 min for a 30-min meeting) |
| Retention | Weekly active users returning to review past meeting notes |

## 3. Target Users
- Primary: Sri Lankan professionals/teams whose internal meetings are conducted in Sinhala (the friend's use case — weekly recurring meetings).
- Secondary: Students, community/NGO groups, and freelancers who need Sinhala meeting documentation.

## 4. Core User Flow
1. User logs in and creates/opens a "Meeting" workspace.
2. User starts a live recording (browser mic capture) **or** uploads an existing audio/video file (mp3, wav, m4a, mp4).
3. App transcribes the Sinhala audio to Sinhala text (with timestamps).
4. App runs the transcript through a summarization step to extract:
   - Key discussion points
   - Decisions made
   - Action items (with owner name, if mentioned)
   - Open questions / unresolved topics
5. User views the summary alongside the full transcript, can edit either, and can export (PDF/Word) or share a link.
6. Meeting is saved to a searchable meeting history/dashboard.

## 5. Feature List (MVP)
### 5.1 Authentication
- Email/password and Google sign-in (Auth.js / NextAuth, works natively on Vercel)
- Simple team/workspace concept (optional for MVP — can start single-user)

### 5.2 Recording & Upload
- In-browser audio recording (start/pause/stop, live timer, waveform indicator)
- File upload fallback for pre-recorded meetings
- Support common formats: mp3, wav, m4a, mp4 (audio extracted)
- Max duration cap for MVP (e.g., 2 hours) with clear UI warning
- Audio uploads go **directly from the browser to blob storage** (not through a Vercel function) to avoid Vercel's request body size limits

### 5.3 Transcription (Sinhala)
- Sinhala speech-to-text via an ASR API/model (e.g., Google Cloud Speech-to-Text with Sinhala `si-LK` locale, or a Sinhala-specialized ASR provider — to be evaluated)
- Store transcript with timestamps per segment
- Basic speaker labeling if the ASR provider supports diarization (nice-to-have for MVP, not blocking)
- Runs as a **Vercel Workflow step** (not a single request/response function) so it isn't bound by function timeout limits

### 5.4 Summarization (Essential Points Extraction)
- LLM-based summarization of the Sinhala transcript into:
  - Bullet-point key discussion topics
  - Decisions
  - Action items (task + owner if identifiable + due date if mentioned)
  - Open/unresolved questions
- Output in Sinhala by default, with an option to also generate an English summary
- Editable summary post-generation
- Also runs as a **Vercel Workflow step**, chained after transcription

### 5.5 Meeting Dashboard / History
- List of past meetings (title, date, duration, participants if entered)
- Search across transcripts and summaries
- Tagging/labeling meetings (e.g., "Weekly Sync")

### 5.6 Export & Sharing
- Export summary + transcript as PDF or Word doc
- Shareable read-only link
- Copy-to-clipboard for quick pasting into chat/email

## 6. Non-Functional Requirements
- **Language support:** Primary UI can be English or Sinhala (bilingual toggle is a stretch goal); core value is Sinhala audio → Sinhala text.
- **Privacy:** Meeting audio and transcripts may contain sensitive business info — encrypt at rest, allow deletion of recordings after processing (user-configurable retention).
- **Performance:** Processing pipeline is async via Vercel Workflows; UI polls or subscribes to status so the user isn't blocked — status shown as Uploading → Transcribing → Summarizing → Done.
- **Reliability:** Handle ASR/LLM API failures gracefully with retry (Workflow steps support automatic retries) and clear error messaging.
- **Scalability:** No self-managed queue/worker infrastructure needed — Vercel Workflows and Fluid Compute handle concurrency and long-running steps natively.

## 7. Tech Stack (Vercel-optimized)
- **Frontend + Backend:** Next.js (App Router), deployed on **Vercel**
- **Styling:** Tailwind CSS
- **Audio recording:** Browser MediaRecorder API
- **File storage:** **Vercel Blob** (or S3-compatible storage) for audio files — uploaded directly from the client via signed/presigned URLs, bypassing Vercel function body-size limits
- **Database:** **Neon** (serverless Postgres, first-party Vercel integration) — stores users, meetings, transcripts, summaries
- **Long-running pipeline:** **Vercel Workflows** — orchestrates Upload → Transcribe → Summarize as durable, resumable steps that aren't limited by the standard function timeout (Hobby: 300s / Pro+Fluid Compute: up to 800s per step, and Workflows can span far longer overall)
- **Transcription:** Google Cloud Speech-to-Text (Sinhala `si-LK`) or equivalent Sinhala ASR API, called from within a Workflow step
- **Summarization:** LLM API (e.g., Claude or GPT), called from within a Workflow step
- **Auth:** Auth.js (NextAuth) with Google provider

## 8. Out of Scope (MVP)
- Real-time live transcription during the meeting (MVP does post-meeting processing only)
- Multi-language auto-detection beyond Sinhala
- Video conferencing integration (Zoom/Teams/Meet bot auto-join) — potential v2 feature
- Advanced analytics on meeting trends

## 9. Future Enhancements (v2+)
- Zoom/Google Meet/Teams bot that auto-joins and records
- Real-time live captions in Sinhala during the meeting
- Action item tracking with reminders/integration to task tools (Trello, Asana, Notion)
- Multi-speaker diarization with named participants
- Mobile app companion

## 10. Deployment Notes (Vercel)
- Deploy the Next.js app directly to Vercel (Git-connected, auto-deploys on push).
- Use **Vercel Blob** for audio storage so uploads go straight from the browser to storage — this avoids routing large audio files through a serverless function.
- Use **Vercel Workflows** for the transcribe → summarize pipeline instead of a traditional queue (BullMQ/Celery) or a separate backend server — this keeps the entire app on one platform.
- Use **Neon** (via the Vercel Marketplace integration) for Postgres — connects with zero extra infrastructure to manage.
- Store API keys (Speech-to-Text, LLM) as Vercel Environment Variables.
- If a specific pipeline step (e.g., a very long transcription) risks exceeding even Workflow step limits, that step can be delegated to an external worker later — but for MVP, Workflows should comfortably cover typical 30–90 minute meetings.

---

# Prompt for Google Antigravity (App Build Prompt)

```
Build a web application called "SinhalaMinutes" — a meeting recording, transcription, and summarization tool for Sinhala-language meetings. This app must be architected for deployment on Vercel.

CORE FUNCTIONALITY:
1. Authentication: Email/password + Google sign-in using Auth.js (NextAuth).
2. Recording & Upload: Let users record audio directly in the browser (start/pause/stop with a live timer and waveform indicator) OR upload an existing audio/video file (mp3, wav, m4a, mp4). Cap recordings at 2 hours for now with a clear UI warning as the limit approaches. Uploads must go directly from the browser to Vercel Blob storage using signed/presigned upload URLs — do NOT route the audio file body through a Next.js API route, since Vercel functions have request size limits.
3. Processing pipeline — implement this as a Vercel Workflow (durable function), NOT a single synchronous API route, so it isn't bound by standard serverless function timeouts:
   - Step 1: Confirm audio uploaded to Vercel Blob, record metadata in the database.
   - Step 2: Transcribe the Sinhala audio to Sinhala text with timestamps (integrate with a Sinhala-capable speech-to-text API — use Google Cloud Speech-to-Text with locale si-LK as the default provider, structured so the provider can be swapped later). This should be a distinct Workflow step with retry-on-failure behavior.
   - Step 3: Summarize the Sinhala transcript using an LLM into: Key Discussion Points, Decisions Made, Action Items (task + owner if mentioned + due date if mentioned), and Open Questions — all in Sinhala by default, with an optional toggle to also generate an English version. This should also be a distinct Workflow step with retry-on-failure behavior.
   - Persist workflow/job status (Uploading → Transcribing → Summarizing → Done, or Failed) to the database so the frontend can poll or subscribe for live status updates.
4. Meeting Dashboard: A list/history of past meetings showing title, date, duration, and status. Support search across transcripts and summaries, and simple tagging/labeling of meetings.
5. Meeting Detail View: Show the generated summary (editable) side-by-side or tabbed with the full transcript (also editable), synced with timestamps if possible.
6. Export & Share: Allow exporting the summary + transcript as PDF or Word document, generating a shareable read-only link, and a copy-to-clipboard action.
7. Settings: Let users configure data retention (auto-delete audio after N days), and toggle Sinhala/English UI language if feasible.

TECH STACK (Vercel-optimized — use exactly this):
- Framework: Next.js (App Router), TypeScript, deployed on Vercel.
- Styling: Tailwind CSS, responsive and mobile-friendly.
- File storage: Vercel Blob for all audio files (use presigned client uploads).
- Database: Neon serverless Postgres (via Vercel's Neon integration), accessed with an ORM like Drizzle or Prisma.
- Long-running pipeline: Vercel Workflows — orchestrate the transcribe → summarize pipeline as durable, resumable steps instead of a traditional external queue (do not use BullMQ/Celery/Redis; do not stand up a separate backend server).
- Auth: Auth.js (NextAuth) with Google OAuth provider.
- Environment variables: read Speech-to-Text and LLM API keys from Vercel Environment Variables — build service interfaces for both so the actual providers can be swapped later without refactoring.

UX PRIORITIES:
- The recording screen should be dead simple: one big Record button, clear recording state, and an easy way to stop and immediately see "Processing..." feedback.
- The summary should be the star of the meeting detail page — transcript is secondary/expandable, not the default focus.
- Everything related to Action Items should be visually distinct (e.g., checkboxes, owner avatars/names) since this is the most actionable output for users.
- Design for a Sri Lankan professional audience; support Sinhala Unicode text rendering cleanly throughout (fonts, line height, text direction all need to handle Sinhala script correctly).

Build this as a full working app with a clean, modern, professional UI, ready to deploy to Vercel with minimal configuration. Set up the database schema (Neon/Drizzle or Prisma), the Vercel Blob upload flow, the Vercel Workflow pipeline, and frontend pages for: Login/Signup, Dashboard (meeting list), Record/Upload screen, Processing status screen, Meeting Detail (summary + transcript), and Settings. Include a vercel.json / project configuration suitable for direct Vercel deployment.
```

---

# Prompt for Google Stitch (UI Design Prompt)

```
Design a clean, modern, professional web app UI for "SinhalaMinutes" — a tool that records meetings conducted in Sinhala, transcribes them, and generates essential meeting-point summaries. This is a Next.js app deployed on Vercel, so keep the design componentized and consistent with a modern SaaS dashboard style.

Design the following screens:

1. LOGIN / SIGNUP SCREEN
- Simple centered card with app logo/name "SinhalaMinutes"
- Email/password fields, "Sign in with Google" button, toggle between Login and Sign Up
- Clean, trustworthy, professional feel (this is a business productivity tool)

2. DASHBOARD (Meeting List)
- Top navigation bar with app name, search bar, and a prominent "+ New Meeting" button
- List/grid of past meetings as cards, each showing: meeting title, date, duration, status badge (Processing / Ready), and a short preview of key points
- Empty state illustration for first-time users with no meetings yet
- Sidebar or top filter for tags/labels

3. RECORD / UPLOAD SCREEN
- Large, centered circular Record button as the primary focal point
- Live timer and animated waveform/audio-level indicator while recording
- Secondary option clearly visible: "Or upload a recording" with drag-and-drop file upload area (design this as a direct-to-storage upload with a progress bar, since the file goes straight to blob storage)
- Pause/Stop controls appear once recording starts
- Minimal distractions — this screen should feel calm and focused

4. PROCESSING STATUS SCREEN
- A simple step tracker showing: Uploading → Transcribing → Summarizing → Done
- Each step shows a checkmark when complete, spinner when active (reflecting live workflow status polled from the backend)
- Friendly waiting message and estimated time remaining
- Subtle progress bar

5. MEETING DETAIL SCREEN
- Header with meeting title (editable), date, duration, and export/share buttons
- Primary content area: "Essential Points" summary broken into clearly labeled sections — Key Discussion Points, Decisions Made, Action Items (with checkbox-style list and owner tags), Open Questions
- Secondary/collapsible panel or tab for the Full Transcript, showing Sinhala text with timestamps, scrollable
- Edit icons/buttons on both summary and transcript sections
- Design must correctly render Sinhala Unicode script clearly and legibly (appropriate font, sufficient line-height/spacing)

6. SETTINGS SCREEN
- Simple form-style layout: data retention period selector, UI language toggle (Sinhala/English), account details, sign-out button

DESIGN STYLE:
- Modern, minimal, professional SaaS aesthetic
- Calm color palette (blues/teals or similar) that feels trustworthy for business use
- Clear visual hierarchy, generous whitespace, rounded cards
- Must support and beautifully render Sinhala script text throughout
- Fully responsive for desktop and tablet, with mobile-friendly layout as a secondary consideration
```
