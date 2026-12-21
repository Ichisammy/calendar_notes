# Calendar Notes

A simple MERN stack app for keeping notes tied to calendar dates. Regular note apps turn into one long list, while full calendar apps feel heavy for quick daily notes. This app lets you pick a date, drop in a note with an emoji and optional bookmark, and see everything either on a calendar or in one plain list.

## Features

- **Login & Signup:** Users have their own accounts and can only see their own notes (`bcryptjs` + JWT).
- **Calendar View:** Monthly grid showing note count, emoji badges, and a star if a day has a bookmarked note. Click any date to add, edit, bookmark, or delete notes.
- **Notes View:** All your notes in one list with the date each one belongs to. Clicking a date jumps back to that day on the calendar.
- **Search & Bookmark Filter:** Find notes by title, content, or date, or view only bookmarked notes.
- **Emoji Support:** Clicking an emoji inserts it straight into the note and sets it as the badge on the calendar.
- **Rate Limiting:** Upstash Redis limits repeated requests on `/api/auth` and `/api/notes` so the API doesn't get spammed.

## Tech Stack

- **Frontend:** React, Vite, plain CSS, native `fetch`
- **Backend:** Node.js, Express, Mongoose, `bcryptjs`, `jsonwebtoken`, `cors`, `nodemon`(dev)
- **Database:** MongoDB Atlas (`notes_db` with `users` and `notes` collections)
- **Rate Limiting:** Upstash Redis (`calendar_notes`)

## Project Structure

```text
backend/src/
  config/       # MongoDB and Upstash Redis setup
  controllers/  # Auth and notes logic
  middleware/   # JWT check, auth unit tests, rate limiter
  models/       # User and Note schemas
  routes/       # /api/auth and /api/notes routes
  server.js     # Express app entry point

frontend/src/
  api/          # fetch helper + token handling
  components/   # AuthForm, CalendarView, NotesView, NoteForm, NoteCard
  utils/        # Local date helpers + unit tests
  App.jsx       # Main state and view switching
```

## Design Choices (Brief)

- **Dates as `YYYY-MM-DD` strings:** Keeps notes on the exact day you picked without timezone shifting (e.g., IST vs UTC).
- **Multiple notes per date:** Lets you add several short notes to the same day instead of cramming everything into one box.
- **Minimal frontend libraries:** Plain CSS and `fetch` keep the code small and easy to read.
- **Fail-open rate limiter:** If Redis is temporarily down or not configured locally, the server logs a warning instead of crashing.
- **Per-user data scoping:** Every note stores its owner's `user` ID, and backend queries always filter by the signed-in user.

## API Overview

- **`/api/auth`** — Handles signup, login, and fetching the current user profile.
- **`/api/notes`** — Protected routes (require a login token) for listing, filtering, creating, editing, bookmarking, and deleting the current user's notes.
- **`/api/health`** — Basic check to confirm the server is running.

## Setup & Run

### 1. Backend
```bash
cd backend
npm install
cp .env.example .env
```
Fill in `PORT`, `MONGODB_URI`, `MONGODB_DB_NAME=notes_db`, `JWT_SECRET`, `CLIENT_URL`, `UPSTASH_REDIS_REST_URL`, and `UPSTASH_REDIS_REST_TOKEN` in `backend/.env`, then run:
```bash
npm run dev
```

### 2. Frontend
In a second terminal:
```bash
cd frontend
npm install
npm run dev
```
Open `http://localhost:5173`.

## Unit Tests

Run all unit tests from the project root (uses Node's built-in test runner):

```bash
node --test frontend/src/utils/dateUtils.test.js backend/src/middleware/auth.test.js
```

- **`dateUtils.test.js` (3 tests):** Checks `YYYY-MM-DD` formatting, calendar month grid padding, and fallback dates for older notes.
- **`auth.test.js` (4 tests):** Checks missing, non-Bearer, invalid, and valid JWT handling in `requireAuth`.

Also verified with `node --check` on backend files and `npm --prefix frontend run build`.

## Known Limitations

- Tokens are stored in `localStorage` instead of `HttpOnly` cookies (kept simple for this project).
- No pagination on the notes list yet.
- Rate limiting is IP-based, so users on a shared network share a limit.
- No password reset or email verification flow.
- Older notes saved before auth was added have no `user` field, so they stay hidden from accounts.

## Screenshots

### Step 1: Sign in or create an account
![Step 1 - Sign in screen](screenshots/Screenshot%202026-12-21%20171156.png)

### Step 2: Pick a date and add a note (with emoji and bookmark)
![Step 2 - Adding a note on a calendar date](screenshots/Screenshot%202026-12-21%20171247.png)

### Step 3: View the saved note, emoji, and bookmark on the Calendar
![Step 3 - Calendar view with saved note](screenshots/Screenshot%202026-12-21%20171301.png)

### Step 4: Browse all notes with their dates in the Notes View
![Step 4 - Notes view with search and bookmark filter](screenshots/Screenshot%202026-12-21%20171308.png)

## AI Development Experience (Code0 / CodeZero)

**How Code0 works:** CodeZero (`frigga.code0`) is a VS Code extension that indexes the repo locally into a graph so you can ask questions about your files and dependencies without uploading source code. Chats run locally through OpenRouter or an existing coding agent CLI.

Here are the 3 tasks where Code0 was used:

1. **Component Understanding**
   - **How it helped:** Used Code0 to trace how `App.jsx`, `CalendarView.jsx`, `NotesView.jsx`, and `NoteForm.jsx` pass note data, selected dates, and edit state around.
   - **What I verified:** Checked each component's props and confirmed clicking a date in `NotesView` switches back to the right month and day in `CalendarView`.
   - **Outcome:** Kept the component flow clear and avoided duplicating state across views.

2. **Debugging**
   - **How it helped:** Used Code0 to spot issues in the backend starter code and UI, including the Upstash `Ratelimit` / `Redis.fromEnv()` bugs, calling `.sort()` on a resolved Mongoose array, and the emoji click only updating the badge instead of appearing in the note text.
   - **What I verified:** Re-ran the server checks, rebuilt the frontend, and clicked emojis in the browser to confirm they insert at the cursor and show on the calendar card.
   - **Outcome:** Fixed all runtime and UI bugs cleanly.

3. **Error Testing**
   - **How it helped:** Used Code0 to review edge cases for invalid note IDs, empty form fields, expired/missing login tokens, and rate-limit (`429`) responses.
   - **What I verified:** Ran `node --test` on `auth.test.js` and `dateUtils.test.js` (7/7 passing) and tested error banners and auth checks locally.
   - **Outcome:** Invalid inputs return clear `400`/`401` errors instead of crashing with `500`.
