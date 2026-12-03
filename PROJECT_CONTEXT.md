# RankRise AI — Comprehensive Project Context

> **Generated:** 2026-12-03 | **Root Directory:** `d:\Rank_rise_ai`
> **Analysis Method:** Direct source-code inspection combined with Graphify knowledge-graph analysis (`150` nodes, `156` edges, `40` raw clusters / `15` labeled multi-node communities, `3` hyperedges across `48` detected files and `~31,774` words).

---

## 1. Project Overview and Purpose

**RankRise AI** is a full-stack, AI-powered competitive exam preparation web application built for Indian competitive exam aspirants (JEE Main & Advanced, NEET, UPSC CSE, CAT, GATE, NDA, SSC CGL, CLAT, CUET, RRB/NTPC, IBPS/SBI, CA Foundation).

Its core purpose is to combine generative AI tutoring, automated assessment creation, diagnostic analytics, and Duolingo-inspired gamification into a single study platform:
- **Adaptive AI Practice & Simulation:** Generates subject-specific MCQ tests, notes/PDF-based quizzes, and timed mock exams with configurable marking schemes.
- **Diagnostic Feedback & Rank Projection:** Tracks topic-level accuracy, flags critical weaknesses, generates personalized improvement strategies, and predicts expected exam ranks/cutoffs.
- **Smart Revision & Study Planning:** Produces day-by-day study plans, HTML revision sheets, flashcards, mind-map outlines, and spaced-repetition schedules.
- **24/7 AI Chat & Study Mentor:** Offers both a general conversational AI assistant (`/chat`) and an exam-context-aware floating mentor widget (`AIChat.jsx`).
- **Gamification & Resilient Persistence:** Tracks XP, levels (`floor(xp / 500) + 1`), daily streaks, leagues (`Bronze`, `Silver`, `Gold`, `Platinum`), test history, activity logs, and leaderboards using Supabase PostgreSQL backed by in-memory fallbacks.

---

## 2. Complete Technology Stack

| Layer | Technology | Version / Spec (from `package.json` & code) | Purpose |
|---|---|---|---|
| **Frontend Runtime & Bundler** | React + Vite | `react ^18.2.0`, `vite ^5.2.0` (`@vitejs/plugin-react ^4.2.1`) | SPA rendering, dev server on port `3000`, `/api` proxy to port `5000` |
| **Routing** | React Router DOM | `react-router-dom ^6.22.3` | Declarative client routing and `PrivateRoute` auth/onboarding guards |
| **State Management** | Redux Toolkit + React Redux | `@reduxjs/toolkit ^2.2.3`, `react-redux ^9.1.1` | Global `auth`, `chat`, and `testResults` slices with `localStorage` persistence |
| **Styling & Animations** | Tailwind CSS + Framer Motion | `tailwindcss ^3.4.3`, `postcss ^8.4.38`, `autoprefixer ^10.4.19`, `framer-motion ^12.38.0` | CSS-variable light/dark theming, accent themes, page/card transitions |
| **Data Visualization & Icons** | Recharts + Lucide React | `recharts ^2.12.6`, `lucide-react ^0.372.0` | Score progression area charts, performance UI, vector icons |
| **Client PDF Parsing** | PDF.js (`pdfjs-dist`) | `pdfjs-dist ^5.7.284` | Client-side PDF text extraction in `TestGenerator.jsx` and `SmartRevision.jsx` |
| **HTTP Client** | Axios | `axios ^1.6.8` | API client with Bearer token injection and 401 auto-logout interceptor |
| **3D Graphics (Unused)** | Three.js / React Three Fiber / Drei | `three ^0.184.0`, `@react-three/fiber ^8.16.1`, `@react-three/drei ^9.102.0` | Present in `UniverseBackground.jsx`, currently unmounted in active routes |
| **Backend Runtime & Framework** | Node.js (ESM) + Express | `"type": "module"`, `express ^4.19.2`, `cors ^2.8.5` | REST API server on port `5000` |
| **AI Inference** | Groq SDK | `groq-sdk ^1.1.2` | Chat completions (`openai/gpt-oss-120b` primary, `qwen/qwen3.8-27b` & `openai/gpt-oss-20b` fallbacks; `llama-3.2-11b-vision-preview` for OCR) |
| **Database & Auth Provider** | Supabase | `@supabase/supabase-js ^2.118.0` | PostgreSQL tables/views, RLS policies, Email/Password & Google OAuth |
| **Token Auth** | JSON Web Token (`jsonwebtoken`) | `jsonwebtoken ^9.0.2` | Local JWT signing/verification fallback when Supabase session tokens are unavailable |
| **Email Service** | Nodemailer | `nodemailer ^8.0.7` | SMTP welcome and test-result HTML emails |
| **Tooling & Dev Orchestration** | Concurrently, Nodemon, Dotenv | `concurrently ^8.2.2`, `nodemon ^3.1.0`, `dotenv ^16.4.5` | Concurrent client+server dev startup, hot reload, `.env` loading |

---

## 3. Full Folder and File Structure

> Excludes `node_modules/`, `dist/`, `.git/`, and generated `graphify-out/` artifacts.

```text
d:\Rank_rise_ai\
├── .gitignore                          # Ignores node_modules, .env*, dist, build, logs, graphify-out, .agents, firebase keys
├── .graphifyignore                     # Graphify exclusion patterns (node_modules, dist, build, .git, *.log, .env, etc.)
├── package.json                        # Root scripts: install-all, dev (concurrently), server, client
├── package-lock.json                   # Root lockfile
├── PROJECT_OVERVIEW.md                 # Earlier hackathon documentation (partially outdated vs current code)
├── PROJECT_CONTEXT.md                  # This comprehensive architecture & context document
├── README.md                           # Marketing/setup README
├── SUPABASE_SETUP.sql                  # PostgreSQL schema: tables, views, RLS policies, anon/authenticated grants
│
├── client\
│   ├── .env                            # Active frontend env file (untracked; secret values omitted)
│   ├── .env.example                    # Frontend env template (VITE_API_URL)
│   ├── index.html                      # HTML entry point loading Inter Google Font and /src/main.jsx
│   ├── package.json                    # Frontend manifest and dependencies
│   ├── package-lock.json               # Frontend lockfile
│   ├── postcss.config.js               # Tailwind + Autoprefixer PostCSS plugins
│   ├── tailwind.config.js              # Theme CSS variable mappings, Inter font, animations, shadows
│   ├── vite.config.js                  # Dev server on port 3000; proxies /api -> http://127.0.0.1:5000
│   └── src\
│       ├── main.jsx                    # Mounts React root wrapped in Redux <Provider>
│       ├── App.jsx                     # ThemeProvider, BrowserRouter, PrivateRoute, PageWrapper, AnimatedRoutes
│       ├── index.css                   # Tailwind layers, light/dark + data-theme CSS variables, card/btn/glass-card utilities
│       ├── config\
│       │   └── supabaseClient.js       # Browser Supabase client using VITE_SUPABASE_URL & VITE_SUPABASE_ANON_KEY
│       ├── context\
│       │   └── ThemeContext.jsx        # Manages themeMode ('dark'|'light') and themeColor ('blue'|'red'|'navy'|'emerald'|'purple')
│       ├── redux\
│       │   ├── store.js                # Configures Redux store (auth, chat, testResults) + localStorage hydration/subscription
│       │   ├── authSlice.js            # Auth state: user, token, isAuthenticated, loading, weakTopics
│       │   ├── chatSlice.js            # Multi-conversation chat state persisted to localStorage ('rankrise_chat')
│       │   └── testResultsSlice.js     # Client test results, topicBreakdown aggregation, weakTopics & subjectStats
│       ├── utils\
│       │   └── api.js                  # Axios instance with Bearer token request interceptor & 401 redirect response interceptor
│       ├── components\
│       │   ├── AIChat.jsx              # Floating bottom-right AI Study Mentor popup widget (calls /api/ai/chat)
│       │   ├── BackgroundEffect.jsx    # Unused CSS grid + glow blob overlay component
│       │   ├── ConversationSidebar.jsx # Chat history sidebar for Chat.jsx (new/select/delete conversations)
│       │   ├── CustomCursor.jsx        # Unused Framer Motion custom cursor component
│       │   ├── FuturisticButton.jsx    # Reusable animated Button component (also exported as FuturisticButton)
│       │   ├── Sidebar.jsx             # Fixed left navigation menu (Dashboard, Study Mentor, Analysis, etc.)
│       │   ├── Topbar.jsx              # Fixed top bar with page title, client search, activity notifications, profile & logout
│       │   └── UniverseBackground.jsx  # Unused Three.js / React Three Fiber 3D starfield background
│       └── pages\
│           ├── Home.jsx                # Public marketing landing page
│           ├── Login.jsx               # Email/password login, Google OAuth + fallback modal, quick demo login
│           ├── Register.jsx            # Account registration, Google OAuth + fallback modal
│           ├── AuthCallback.jsx        # Handles Supabase OAuth redirect (PKCE code exchange, session sync, fallback)
│           ├── ExamCatalog.jsx         # Exam onboarding/picker for 12 exams (also used as modal in Settings)
│           ├── Dashboard.jsx           # Main analytics hub: XP bar, stats cards, Recharts score chart, leaderboard, activity, study plan
│           ├── Chat.jsx                # Full-page conversational AI chat (calls /api/chat/message)
│           ├── TestGenerator.jsx       # Syllabus MCQ generator & Notes/PDF/Image-to-Test generator
│           ├── ExamSimulator.jsx       # Timed mock exam simulator with question palette, mark-for-review, marking scheme & AI analysis
│           ├── WeaknessDetection.jsx   # Readiness gauge, subject/topic breakdown, and AI improvement strategy
│           ├── SmartRevision.jsx       # 4 modes: AI Study Plan, Revise from Notes (summary/flashcards/mindmap/quiz), Topic Sheet, Spaced Repetition
│           ├── RankPredictor.jsx       # Exam-specific score input form + AI rank/college/cutoff prediction
│           └── Settings.jsx            # Theme mode, brand accent color, exam preference modal, static subscription card
│
└── server\
    ├── .env                            # Active backend env file (untracked; secret values omitted)
    ├── .env.example                    # Backend env template
    ├── package.json                    # Backend manifest and dependencies
    ├── package-lock.json               # Backend lockfile
    ├── server.js                       # Express app initialization, dotenv loading, CORS/JSON middleware, route mounting, 404 handler
    ├── config\
    │   └── supabase.js                 # Loads server/.env and creates Supabase client (persistSession: false)
    ├── middleware\
    │   └── authMiddleware.js           # protect() middleware validating demo tokens, Supabase JWTs, and local JWTs
    ├── routes\
    │   ├── authRoutes.js               # /api/auth/* routes
    │   ├── aiRoutes.js                 # /api/ai/* routes (all protected)
    │   ├── chatRoutes.js               # /api/chat/* routes (protected)
    │   └── statsRoutes.js              # /api/stats/* routes (all protected)
    ├── controllers\
    │   ├── authController.js           # register, login, googleAuth, updateExamPreference, signAuthToken
    │   ├── aiController.js             # 10 AI & test handlers + createGroqCompletion & parseJsonSafely
    │   ├── chatController.js           # sendMessage + exported createGroqCompletion
    │   └── statsController.js          # getUserStats, updateXP, recordTestResult, getLeaderboard, getTestHistory, getActivityLog, safeDbCall
    └── utils\
        └── emailService.js             # Nodemailer SMTP transporter + sendWelcomeEmail & sendTestResultEmail
```

---

## 4. Frontend Architecture and Components

### Entry & Routing (`main.jsx`, `App.jsx`)
- `main.jsx` renders `<Provider store={store}><App /></Provider>`.
- `App.jsx` wraps the app in `ThemeProvider` and `<BrowserRouter>`, rendering `AnimatedRoutes` inside Framer Motion's `<AnimatePresence mode="wait">`.
- **`PrivateRoute`** (`App.jsx:19-31`): Checks `state.auth.isAuthenticated`. Redirects unauthenticated users to `/login`. If `user?.isNewUser && !user?.selectedExam` and the route is not `/exam-catalog`, redirects to `/exam-catalog`.
- **Routes**:
  - Public: `/` (redirects to `/login`), `/login`, `/register`, `/home`, `/auth/callback`, `*` (redirects to `/login`).
  - Protected: `/exam-catalog`, `/dashboard`, `/weakness`, `/revision`, `/predictor`, `/test-gen`, `/simulator`, `/settings`, `/chat`.

### State Management (`client/src/redux/`)
- **`store.js`**: Combines `auth`, `chat`, and `testResults` reducers. Preloads `chat` (`rankrise_chat`) and `testResults` (`rankrise_test_results`) from `localStorage` and writes both back on every store update via `store.subscribe()`.
- **`authSlice.js`**: Hydrates `user` and `token` directly from `localStorage`. Exposes `loginSuccess`, `logout`, `setSelectedExam` (also sets `isNewUser = false`), and `setWeakTopics`. *(Note: `SmartRevision.jsx` reads `s.auth.weakTopics`, whereas `WeaknessDetection.jsx` reads `s.testResults.weakTopics`.)*
- **`chatSlice.js`**: Manages `conversations` array and `activeConversationId`. Automatically creates a conversation titled from the first user message (truncated to 40 chars) when `addMessage` is dispatched without an active conversation. Shared by both `AIChat.jsx` (`source: 'mentor'`) and `Chat.jsx` (`source: 'chat'`).
- **`testResultsSlice.js`**: Stores `results`, `weakTopics`, and `subjectStats`. `computeWeakTopics` aggregates `topicBreakdown` across all stored tests, classifies severity (`Critical < 40%`, `Moderate < 65%`, `Minor >= 65%`), sorts weakest-first, and tallies per-subject `correct`/`wrong`/`skipped`/`total`.

### Styling & Theme System (`ThemeContext.jsx`, `index.css`, `tailwind.config.js`)
- `ThemeContext` defaults to `themeMode = 'dark'` and `themeColor = 'blue'`, syncing `dark`/`light` classes and `data-theme="<color>"` on `document.documentElement` and persisting to `localStorage`.
- `index.css` defines CSS variables (`--bg-color`, `--surface-color`, `--text-color`, `--border-color`, `--color-primary`, etc.), `[data-theme="..."]` overrides for `blue`, `red`, `navy`, `emerald`, and `purple`, plus utility classes (`.card`, `.btn`, `.glass-card`, `.glass-panel`, `.inner-glow`, `.holographic-hover`, `.bg-dot-pattern`).

### Shared UI Components (`client/src/components/`)
- **`Topbar.jsx`**: Fixed header showing route title, local search filter across 12 predefined navigation/exam shortcuts, notification bell (lazy-fetches `/api/stats/activity` when opened), user profile name, and logout button.
- **`Sidebar.jsx`**: Fixed `w-64` navigation drawer linking `/dashboard`, `/chat`, `/weakness`, `/revision`, `/predictor`, `/test-gen`, `/simulator`, and `/settings`, plus a static "Premium Plan" card (`View Plan` button has no click handler) and `Version 2.4.0` footer.
- **`AIChat.jsx`**: Floating bottom-right widget on `Dashboard.jsx` sending `{ message, history, selectedExam }` to `POST /api/ai/chat`.
- **`ConversationSidebar.jsx`**: Sidebar used on `Chat.jsx` to create, switch, and delete conversations in `state.chat`.
- **`FuturisticButton.jsx`**: Reusable `Button` (also named export `FuturisticButton`) supporting `primary`, `secondary`, `outline`, `ghost` variants and `sm`, `md`, `lg` sizes.
- **Unmounted Components**: `UniverseBackground.jsx`, `BackgroundEffect.jsx`, and `CustomCursor.jsx` exist in `client/src/components/` but are not imported anywhere in `App.jsx` or pages.

---

## 5. Backend Architecture and Modules

Graphify analysis highlights a clean 3-layer Express backend (`routes -> middleware -> controllers -> config/utils`), with `createGroqCompletion()`, `updateXP()`, `safeDbCall()`, `parseJsonSafely()`, and `getOrCreateStats()` serving as the top "God Nodes" (highest connectivity in the graph).

- **`server.js`**: Loads `server/.env` via `dotenv` (resolved from `import.meta.url` `__dirname`), enables `cors()` and `express.json()`, mounts `/api/auth`, `/api/ai`, `/api/chat`, and `/api/stats`, registers a JSON `404` catch-all handler, and listens on `process.env.PORT || 5000`.
- **`config/supabase.js`**: Re-loads `.env`, falls back to a default project URL and `'placeholder-service-key'` if env vars are absent, and exports `supabase = createClient(...)` with `persistSession: false`.
- **`middleware/authMiddleware.js`**: Exports `DEMO_USER` and `protect` middleware used across protected routes.
- **`controllers/authController.js`**: Handles registration, login, exam preference updates, and Google OAuth / fallback sign-in, issuing local 7-day JWTs via `signAuthToken()` when Supabase does not return a session token.
- **`controllers/aiController.js`**: Implements 10 route handlers powered by `createGroqCompletion()` (tries `GROQ_MODEL || 'openai/gpt-oss-120b'`, then `'openai/gpt-oss-120b'`, `'qwen/qwen3.8-27b'`, `'openai/gpt-oss-20b'`) and `parseJsonSafely()`.
- **`controllers/chatController.js`**: Implements `sendMessage()` for `/api/chat/message` using its own `createGroqCompletion()` copy and calls `updateXP(req.user.id, 10, 'chat', ...)`.
- **`controllers/statsController.js`**: Manages gamification stats, XP/level calculation, test recording, leaderboards, and activity logs. Uses an in-memory `Map` (`userStatsStore`) and module-level demo arrays (`demoStats`, `demoLeaderboard`, `demoHistory`, `demoActivities`) wrapped around a `safeDbCall(..., 600)` timeout guard for Supabase queries.
- **`utils/emailService.js`**: Configures a Nodemailer SMTP transporter and provides non-blocking HTML emails (`sendWelcomeEmail`, `sendTestResultEmail`).

---

## 6. All API Endpoints with HTTP Methods

### Auth Routes (`/api/auth` — `server/routes/authRoutes.js`)
| Method | Endpoint | Auth Required | Controller | Request Body | Response |
|---|---|---|---|---|---|
| `POST` | `/api/auth/register` | No | `register` | `{ name, email, password }` | `201` `{ _id, name, email, token, selectedExam, isNewUser }` or `400`/`500` |
| `POST` | `/api/auth/login` | No | `login` | `{ email, password }` | `200` `{ _id, name, email, token, selectedExam, isNewUser }` or `400`/`401`/`500` |
| `POST` | `/api/auth/google` | No | `googleAuth` | `{ idToken?, accessToken?, mockUser? }` | `200` `{ _id, name, email, token, selectedExam, isNewUser }` or `400`/`401`/`500` |
| `PUT` | `/api/auth/exam-preference` | Yes (`protect`) | `updateExamPreference` | `{ selectedExam }` | `200` `{ success: true, selectedExam }` |

### Chat Routes (`/api/chat` — `server/routes/chatRoutes.js`)
| Method | Endpoint | Auth Required | Controller | Request Body | Response |
|---|---|---|---|---|---|
| `POST` | `/api/chat/message` | Yes (`protect`) | `sendMessage` | `{ messages: [{role, content}], conversationId? }` | `200` `{ reply, conversationId, timestamp }` |

### AI Routes (`/api/ai` — `server/routes/aiRoutes.js`, all protected by `protect`)
| Method | Endpoint | Controller | Request Body | Response |
|---|---|---|---|---|
| `POST` | `/api/ai/chat` | `chatWithMentor` | `{ message, history?, selectedExam? }` | `{ reply }` |
| `POST` | `/api/ai/study-plan` | `generateStudyPlan` | `{ hoursPerDay, daysUntilExam, weakTopics, selectedExam }` | Parsed JSON study plan (`+100 XP` via `updateXP`) |
| `POST` | `/api/ai/analyze-exam` | `analyzeExam` | `{ score, total, timeTaken?, selectedExam?, scores? }` | `{ analysisHTML }` |
| `POST` | `/api/ai/generate-test` | `generateTest` | `{ selectedExam?, subject, difficulty?, numQuestions? }` | Parsed JSON `{ title, subject, duration, questions }` |
| `POST` | `/api/ai/generate-mock` | `generateMockExam` | `{ selectedExam?, subject?, numQuestions? }` | Parsed JSON `{ title, subject, duration, markingScheme, questions }` |
| `POST` | `/api/ai/generate-test-from-notes` | `generateTestFromNotes` | `{ notesText?, notesImage?, mimeType?, numQuestions?, difficulty?, questionType?, focusArea?, selectedExam? }` | `{ success: true, test, extractedText }` |
| `POST` | `/api/ai/detect-weakness` | `detectWeakness` | `{ weakTopics, subjectStats, selectedExam, totalTests }` | `{ success: true, analysis }` (HTML string) |
| `POST` | `/api/ai/generate-revision-sheet` | `generateRevisionSheet` | `{ topic, subject, selectedExam }` | `{ sheetHTML }` (`+50 XP` via `updateXP`) |
| `POST` | `/api/ai/revise-from-notes` | `reviseFromNotes` | `{ notesText?, notesImage?, mimeType?, selectedExam? }` | Parsed JSON `{ summaryHTML, flashcards, mindMap, quiz }` (`+75 XP` via `updateXP`) |
| `POST` | `/api/ai/submit-test` | `submitTest` | `{ exam, subject, score, total, timeTaken }` | `{ success: true, xpEarned, result }` |

### Stats Routes (`/api/stats` — `server/routes/statsRoutes.js`, all protected by `protect`)
| Method | Endpoint | Controller | Response |
|---|---|---|---|
| `GET` | `/api/stats/me` | `getUserStats` | User stats object `{ user_id, xp, level, current_streak, best_streak, total_tests, average_score, selected_exam, rank, last_active_date }` |
| `GET` | `/api/stats/leaderboard` | `getLeaderboard` | Array of up to 10 leaderboard entries |
| `GET` | `/api/stats/history` | `getTestHistory` | Array of up to 10 recent test result records |
| `GET` | `/api/stats/activity` | `getActivityLog` | Array of up to 10 recent activity log items |

*(Note: `PROJECT_OVERVIEW.md` mentions `GET /api/health`, which is not implemented in `server/server.js`.)*

---

## 7. Database Schemas, Models and Relationships

Defined in `SUPABASE_SETUP.sql` (PostgreSQL on Supabase). No local ORM or Mongoose models exist.

### Tables
1. **`public.user_stats`**
   - `id` (`UUID` PK, `gen_random_uuid()`)
   - `user_id` (`UUID` `UNIQUE NOT NULL`, FK -> `auth.users(id) ON DELETE CASCADE`)
   - `xp` (`INTEGER DEFAULT 0`), `level` (`INTEGER DEFAULT 1`)
   - `current_streak` (`INTEGER DEFAULT 0`), `best_streak` (`INTEGER DEFAULT 0`)
   - `total_tests` (`INTEGER DEFAULT 0`), `average_score` (`INTEGER DEFAULT 0`)
   - `last_active_date` (`DATE`), `selected_exam` (`TEXT DEFAULT NULL`)
   - `created_at`, `updated_at` (`TIMESTAMPTZ DEFAULT NOW()`)

2. **`public.test_results`**
   - `id` (`UUID` PK)
   - `user_id` (`UUID NOT NULL`, FK -> `auth.users(id) ON DELETE CASCADE`)
   - `exam` (`TEXT NOT NULL`), `subject` (`TEXT NOT NULL`)
   - `score` (`INTEGER NOT NULL`), `total` (`INTEGER NOT NULL`), `accuracy` (`INTEGER NOT NULL`)
   - `time_taken` (`TEXT`), `created_at` (`TIMESTAMPTZ DEFAULT NOW()`)

3. **`public.activity_log`**
   - `id` (`UUID` PK)
   - `user_id` (`UUID NOT NULL`, FK -> `auth.users(id) ON DELETE CASCADE`)
   - `activity_type` (`TEXT NOT NULL`), `description` (`TEXT`), `xp_earned` (`INTEGER DEFAULT 0`)
   - `created_at` (`TIMESTAMPTZ DEFAULT NOW()`)

### SQL Views & Relationships
- **Relationships:** `auth.users (1) ── (1) public.user_stats`, `auth.users (1) ── (N) public.test_results`, and `auth.users (1) ── (N) public.activity_log` via `user_id` cascading on delete.
- **`public.leaderboard`**: Joins `user_stats` with `auth.users` and computes `RANK() OVER (ORDER BY us.xp DESC)`.
- **`public.leaderboard_details`**: Same join plus `us.selected_exam`.
- **Security (RLS):** Row Level Security is enabled on all three tables with `FOR ALL USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id)`. `SELECT` on both leaderboard views is granted to `anon` and `authenticated`.

### In-Memory Fallback Data Layer (`server/controllers/statsController.js`)
Because Supabase operations are wrapped in `safeDbCall(..., 600)`, `statsController.js` maintains an in-memory `userStatsStore` `Map` plus module-level `demoStats`, `demoLeaderboard`, `demoHistory`, and `demoActivities` arrays so read/write endpoints succeed even if the database is unreachable or unconfigured.

---

## 8. Authentication and Authorization Flow

1. **Client Token Attachment & 401 Handling (`client/src/utils/api.js`)**:
   - Reads `store.getState().auth.token` and sets `Authorization: Bearer <token>`.
   - On HTTP `401`, dispatches `auth/logout` and redirects to `/login` (except when already on `/login`, `/register`, or calling `/api/auth/login` or `/api/auth/register`).
2. **Email/Password Register & Login (`authController.js`)**:
   - Attempts `supabase.auth.signUp` (auto-confirming email via `supabase.auth.admin.updateUserById`) or `supabase.auth.signInWithPassword`.
   - Demo credentials (`guest@rankrise.ai`, `demo@rankrise.ai`, `scholar@gmail.com`) immediately return `{ _id: 'demo-user-id', token: 'demo-token', selectedExam: 'jee', isNewUser: false }`.
   - **Important current behavior:** If Supabase throws a network/fetch error (such as when the configured Supabase project domain is unreachable), `register` and `login` catch the exception and fall back to issuing a local signed JWT (`signAuthToken`) for the submitted email/name without validating a password against a database.
3. **Google OAuth (`Login.jsx`, `Register.jsx`, `AuthCallback.jsx`, `authController.js`)**:
   - Calls `supabase.auth.signInWithOAuth({ provider: 'google', options: { redirectTo: origin + '/auth/callback', skipBrowserRedirect: true } })`.
   - If Supabase returns an OAuth URL, redirects the browser; `AuthCallback.jsx` handles `?code=` PKCE exchange or active Supabase session and syncs via `POST /api/auth/google`.
   - If Supabase fails or returns no URL, `Login.jsx` / `Register.jsx` opens an in-app **"Sign in with Google" Account Chooser Modal**, sending `{ mockUser: { name, email, selectedExam: 'jee' } }` to `POST /api/auth/google` (with a client-side `'demo-token-google'` fallback if the API call fails).
4. **Backend Middleware Verification (`server/middleware/authMiddleware.js`)**:
   `protect()` checks the Bearer token in 4 ordered stages:
   1. `token === 'demo-token'` or `token.startsWith('demo-')` -> assigns `DEMO_USER`.
   2. `supabase.auth.getUser(token)` -> assigns Supabase `user`.
   3. `jwt.verify(token, JWT_SECRET)` -> assigns decoded local user.
   4. `jwt.decode(token)` (unverified signature fallback if `decoded.sub || decoded.id` exists) -> assigns decoded payload user.
   Returns `401` only if no token is provided or all 4 stages fail.

---

## 9. Complete Feature Explanations

- **Dashboard (`Dashboard.jsx`)**: Fetches `/api/stats/me`, `/api/stats/leaderboard`, `/api/stats/history`, and `/api/stats/activity` using `Promise.allSettled` with local defaults if any call fails. Displays level badge, streak, league tier (`Bronze` < 1000, `Silver` < 2500, `Gold` < 5000, `Platinum` >= 5000 XP), XP bar (`currentXP % 500`), Recharts `AreaChart` of test accuracies, Top-5 leaderboard, activity feed, cached/AI study plan widget, and embedded `<AIChat />`.
- **Test Generator (`TestGenerator.jsx`)**:
  - *Syllabus Mode*: Picks exam-mapped subject, difficulty (`Easy`, `Medium`, `Hard`, `Mixed`), question count (`10`, `20`, `30`), and optional Practice Mode (auto-advances 800ms after answer) via `POST /api/ai/generate-test`.
  - *Notes Mode*: Accepts `.txt`, `.pdf` (extracted client-side via `pdfjs-dist`), or images (`.png`/`.jpg` base64-encoded for Vision OCR) and calls `POST /api/ai/generate-test-from-notes`.
  - Dispatches `addTestResult` + `computeWeakTopics` to Redux and persists via `POST /api/ai/submit-test`.
- **Exam Simulator (`ExamSimulator.jsx`)**: Exam-specific presets (`totalQ`, `duration`, `+4/-1`, `+3/-1`, `+1/-0.33`, etc.), countdown timer with auto-submit, question status palette (answered, marked for review, unvisited), `POST /api/ai/submit-test` persistence, and on-demand AI rank/score analysis (`POST /api/ai/analyze-exam`).
- **Weakness Detection (`WeaknessDetection.jsx`)**: Hydrates from Redux `testResults` or fetches `/api/stats/history`, renders an SVG readiness gauge, per-subject accuracy bars, topic severity breakdown (`Critical`, `Moderate`, `Minor`), and generates an HTML coaching strategy via `POST /api/ai/detect-weakness`.
- **Smart Revision (`SmartRevision.jsx`)**: 4-tab suite:
  1. *Study Plan*: Generates day-by-day plan (`POST /api/ai/study-plan`).
  2. *Notes Node*: Uploads `.txt`/`.pdf`/image -> `POST /api/ai/revise-from-notes` -> renders summary HTML, interactive flip flashcards, mind map outline, and quiz.
  3. *Topic Core*: Generates HTML revision sheet (`POST /api/ai/generate-revision-sheet`).
  4. *Spaced Sync*: Client-side spaced repetition schedule stored in `localStorage` (`spacedSchedule`).
- **Rank Predictor (`RankPredictor.jsx`)**: Renders exam-specific score inputs (`SCORE_FIELDS`) and submits to `POST /api/ai/analyze-exam`, displaying returned HTML predictions alongside a static sample `rankHistory` chart.
- **AI Chat (`Chat.jsx`) & Study Mentor (`AIChat.jsx`)**: `Chat.jsx` provides a full-page assistant backed by `POST /api/chat/message`, while `AIChat.jsx` provides an exam-aware floating tutor backed by `POST /api/ai/chat`; both store messages in Redux `chatSlice` (`localStorage`).
- **Exam Catalog & Settings (`ExamCatalog.jsx`, `Settings.jsx`)**: 12 exam options persisted via `PUT /api/auth/exam-preference`; light/dark mode and 5 brand accent themes via `ThemeContext`.

---

## 10. How Frontend, Backend and Database Communicate

1. **Client -> Backend**: Axios (`client/src/utils/api.js`) sends requests to `/api/*` (when `VITE_API_URL` is blank, `vite.config.js` proxies `/api` to `http://127.0.0.1:5000`). The request interceptor attaches `Authorization: Bearer <token>` from Redux `state.auth.token`.
2. **Backend -> Auth & DB (`Supabase`)**: Express routes pass through `protect` middleware, then controllers query `supabase` (`@supabase/supabase-js`) using the service/API key from `server/.env`. In `statsController.js`, queries run inside `safeDbCall(..., 600)` so unreachable/slow DB calls fail fast at `600ms` and return in-memory fallback data.
3. **Backend -> Groq AI**: `aiController.js` and `chatController.js` call Groq's chat completions API via `groq-sdk`, passing `selectedExam` context into system prompts and returning either parsed JSON (for tests/plans/revision bundles) or HTML/text (for chat/sheets/analysis).
4. **Client <-> Supabase Direct**: `Login.jsx`, `Register.jsx`, and `AuthCallback.jsx` invoke `supabase.auth.signInWithOAuth` / `exchangeCodeForSession` / `getSession` directly via `client/src/config/supabaseClient.js`, then sync the session token with `POST /api/auth/google`.

---

## 11. Important Functions and Their Responsibilities

- **`createGroqCompletion(params)`** (`server/controllers/aiController.js` & `chatController.js`): Iterates through `PRIMARY_MODEL` (`GROQ_MODEL || 'openai/gpt-oss-120b'`) and `FALLBACK_MODELS` (`'openai/gpt-oss-120b'`, `'qwen/qwen3.8-27b'`, `'openai/gpt-oss-20b'`) until a completion succeeds. *(Graphify top God Node: 10 edges.)*
- **`parseJsonSafely(rawText)`** (`server/controllers/aiController.js`): Strips markdown code fences and extracts the outermost JSON object/array from LLM output before calling `JSON.parse`.
- **`updateXP(userId, xpToAdd, activityType, description)`** (`server/controllers/statsController.js`): Increments in-memory user XP, recalculates level (`Math.floor(xp / 500) + 1`), prepends an entry to `demoActivities`, and asynchronously upserts `user_stats` in Supabase. *(Graphify bridge node connecting AI/chat controllers to stats.)*
- **`safeDbCall(queryPromise, timeoutMs = 600)`** (`server/controllers/statsController.js`): Races any Supabase query against a timeout promise so dead/paused DB endpoints never stall HTTP responses.
- **`getOrCreateStats(userId)`** (`server/controllers/statsController.js`): Lazily initializes and returns per-user stats from the in-memory `userStatsStore` `Map` (or `demoStats` for `demo-user-id`).
- **`recordTestResult(userId, testRecord)`** (`server/controllers/statsController.js`): Updates in-memory `total_tests`, `average_score`, and `demoHistory`, and triggers a non-blocking Supabase `test_results` insert.
- **`protect(req, res, next)`** (`server/middleware/authMiddleware.js`): Multi-tier Bearer token authenticator supporting demo tokens, Supabase Auth verification, signed local JWT verification, and unverified JWT decode fallback.
- **`signAuthToken(user)`** (`server/controllers/authController.js`): Generates 7-day HS256 JWTs signed with `JWT_SECRET`.
- **`extractPdfText(file)` & `toBase64(file)`** (`client/src/pages/TestGenerator.jsx` & `SmartRevision.jsx`): Client-side helpers using `pdfjs-dist` (with unpkg CDN worker) and `FileReader` to prepare uploaded study material for AI APIs.

---

## 12. Third-Party APIs and Integrations

1. **Groq Cloud API (`groq-sdk`)**: Text/JSON/HTML generation (`openai/gpt-oss-120b`, `qwen/qwen3.8-27b`, `openai/gpt-oss-20b`) and Vision OCR (`llama-3.2-11b-vision-preview`) for uploaded note images.
2. **Supabase (Auth & PostgreSQL)**: User signup/login, admin auto-confirmation (`supabase.auth.admin.updateUserById`), Google OAuth, and PostgreSQL storage (`user_stats`, `test_results`, `activity_log`, leaderboard views).
3. **PDF.js CDN Worker (`unpkg.com`)**: `TestGenerator.jsx` and `SmartRevision.jsx` load the PDF worker from `https://unpkg.com/pdfjs-dist@${pdfjsLib.version}/build/pdf.worker.min.mjs`.
4. **Google Fonts**: `client/index.html` loads the `Inter` font stylesheet from `fonts.googleapis.com`.
5. **SMTP Email (`nodemailer`)**: Configured for `smtp.gmail.com` (port `587`) by default to dispatch welcome and test-result emails when `SMTP_USER` and `SMTP_PASS` are configured.

---

## 13. Dependencies and Their Purposes

### Root (`package.json`)
- `concurrently (^8.2.2)` (dev): Runs `npm run server` and `npm run client` together via `npm run dev`.

### Client (`client/package.json`)
- `react (^18.2.0)`, `react-dom (^18.2.0)`: Core UI library and DOM renderer.
- `react-router-dom (^6.22.3)`: Client-side routing.
- `@reduxjs/toolkit (^2.2.3)`, `react-redux (^9.1.1)`: Global state slices and store binding.
- `@supabase/supabase-js (^2.118.0)`: Client-side Supabase Auth / Google OAuth SDK.
- `axios (^1.6.8)`: REST API requests and interceptors.
- `framer-motion (^12.38.0)`: UI animations and route transitions.
- `lucide-react (^0.372.0)`: Icon library.
- `recharts (^2.12.6)`: Dashboard & rank prediction charts.
- `pdfjs-dist (^5.7.284)`: Client-side PDF text extraction.
- `three (^0.184.0)`, `@react-three/fiber (^8.16.1)`, `@react-three/drei (^9.102.0)`: 3D rendering libraries imported only in unused `UniverseBackground.jsx`.
- Dev dependencies: `vite (^5.2.0)`, `@vitejs/plugin-react (^4.2.1)`, `tailwindcss (^3.4.3)`, `postcss (^8.4.38)`, `autoprefixer (^10.4.19)`, `@types/react`, `@types/react-dom`.

### Server (`server/package.json`)
- `express (^4.19.2)`: Web/API framework.
- `cors (^2.8.5)`: CORS middleware.
- `dotenv (^16.4.5)`: Environment variable loader.
- `@supabase/supabase-js (^2.118.0)`: Supabase database and auth client.
- `groq-sdk (^1.1.2)`: Groq LLM & Vision API client.
- `jsonwebtoken (^9.0.2)`: Local JWT signing/verification.
- `nodemailer (^8.0.7)`: SMTP email sender.
- `bcryptjs (^2.4.3)`, `multer (^1.4.5-lts.1)`, `openai (^4.38.3)`: Listed in `server/package.json`, currently **unused** in server source files.
- Dev dependency: `nodemon (^3.1.0)`.

---

## 14. Installation and Execution Instructions

### Prerequisites
- Node.js (with npm)
- A Supabase project initialized with `SUPABASE_SETUP.sql` (for persistent cloud DB & real Google OAuth)
- A Groq API key

### Installation
```bash
# From project root (d:\Rank_rise_ai)
npm run install-all
```

### Configuration
1. Copy `server/.env.example` to `server/.env` and populate the required variables (see Section 15).
2. Copy `client/.env.example` to `client/.env` and configure Supabase client keys if using live Supabase Auth.
3. In the Supabase Dashboard SQL Editor, execute `SUPABASE_SETUP.sql` to create tables, views, and RLS policies.

### Running the Application
```bash
# Start both backend (port 5000) and frontend (port 3000) concurrently from root:
npm run dev

# Or run separately:
npm run server   # cd server && npm run dev (nodemon server.js)
npm run client   # cd client && npm run dev (vite on port 3000)

# Production frontend build:
npm --prefix client run build
```

---

## 15. Environment Variable Names

*(Secret values are intentionally omitted.)*

### Server (`server/.env`)
- `PORT` (defaults to `5000`)
- `JWT_SECRET` (signing secret for local JWT fallback)
- `SUPABASE_URL` (Supabase project URL)
- `SUPABASE_KEY` (Supabase service role or API key)
- `GROQ_API_KEY` (required by all `aiController.js` endpoints; `chatController.js` uses `'gsk_placeholder'` if unset, which fails live API calls)
- `GROQ_MODEL` (optional; overrides default `'openai/gpt-oss-120b'`)
- `SMTP_HOST` (defaults to `smtp.gmail.com`)
- `SMTP_PORT` (defaults to `587`)
- `SMTP_SECURE` (`'true'` or `'false'`)
- `SMTP_USER` (SMTP login username)
- `SMTP_PASS` (SMTP password / app password)
- `CLIENT_URL` (used in email CTA links)

### Client (`client/.env`)
- `VITE_SUPABASE_URL` (Supabase project URL for browser OAuth client)
- `VITE_SUPABASE_ANON_KEY` (Supabase public anon key)
- `VITE_API_URL` (optional backend origin; leave blank to use Vite's `/api` -> `http://127.0.0.1:5000` proxy)

---

## 16. Current Implementation Status

- **Working / Implemented End-to-End (Verified in Code):**
  - Client production build (`vite build`) compiles cleanly, and all server modules load cleanly under Node.js.
  - Full React SPA routing, Redux persistence (`auth`, `chat`, `testResults`), theme switching (`dark`/`light` + 5 accent colors), and Vite `/api` proxying.
  - Express API routes for auth, AI mentor/chat, study plans, test generation (syllabus + PDF/text/image notes), timed mock exams, weakness analysis, smart revision, rank prediction, and stats/leaderboard.
  - Resilient in-memory fallback layer in `statsController.js` allowing the dashboard and gamification loop to operate immediately even when Supabase is unreachable.
- **Unverified Live / Environment-Dependent:**
  - Live Supabase PostgreSQL persistence and real Google OAuth redirects cannot be verified in this environment because the currently configured Supabase hostname (`mulajzkuzundkyqqbisz.supabase.co` in `.env`, as well as `uoacfnlcojjupjczrmab.supabase.co` in `PROJECT_OVERVIEW.md`) does not resolve via DNS (`ENOTFOUND` / inactive project).
  - Live SMTP email delivery (`nodemailer`) is unconfigured (`SMTP_USER`/`SMTP_PASS` are blank in `server/.env`).

---

## 17. Known Limitations and Pending Features

1. **Auth Security Fallbacks (Critical for Production):**
   - `authController.js` falls back to issuing valid local JWTs on Supabase network errors without password verification, and `Login.jsx` / `Register.jsx` include a mock Google email modal that authenticates any entered email via `mockUser`.
   - `authMiddleware.js` stage 4 calls `jwt.decode(token)` (without signature verification) if Supabase and `jwt.verify` both fail, meaning any structurally valid JWT containing `sub` or `id` is accepted.
2. **In-Memory State Volatility & Single-User Demo Leakage:**
   - `statsController.js` appends `updateXP` activities and `recordTestResult` entries to shared module-level `demoActivities` and `demoHistory` arrays, and stores per-user stats in an in-memory `Map` (`userStatsStore`) that resets on server restart whenever Supabase is unavailable.
   - `aiController.js`'s `submitTest` passes `userId` to `recordTestResult`, which skips Supabase writes when `userId === 'demo-user-id'` or silently drops errors after `800ms`.
3. **Disconnected / Out-of-Sync State & UI Stubs:**
   - `SmartRevision.jsx` reads `state.auth.weakTopics` (which is never populated; `setWeakTopics` is never dispatched), while `WeaknessDetection.jsx` and `testResultsSlice.js` maintain `state.testResults.weakTopics`.
   - `RankPredictor.jsx` renders a hardcoded static `rankHistory` array for its chart instead of real user mock history.
   - `Sidebar.jsx` ("View Plan" button), `Topbar.jsx` ("VIEW ALL ACTIVITY" button), `Settings.jsx` (static "Premium Account Active / June 12, 2024 / Manage Subscription" card), and `Home.jsx` ("Pricing", "View Success Stories", footer links) have non-functional placeholder UI elements.
   - `TestGenerator.jsx` (`handleDrop`) passes the raw file to `handleFilePick`, and `WeaknessDetection.jsx` maps `/api/stats/history` records into `testResultsSlice`, which lack `topicBreakdown`/`questions` arrays from the backend schema (`test_results` table has no `questions` or `topic_breakdown` columns), so `computeWeakTopics` yields empty `weakTopics` when hydrated solely from DB history.
4. **Inconsistent AI Vision Model & Duplicate Helpers:**
   - `aiController.js` hardcodes `'llama-3.2-11b-vision-preview'` for image OCR (not verified against the current Groq account's active model list, which returned `openai/gpt-oss-120b`, `qwen/qwen3.8-27b`, `openai/gpt-oss-20b`, etc.).
   - `createGroqCompletion()` is duplicated in both `aiController.js` and `chatController.js`.
   - `server/utils/emailService.js` uses `className` instead of `class` inside raw HTML email strings and CSS typo `border: 1px border #e2e8f0`.
5. **Unused Code & Dependencies:**
   - `server/package.json` includes unused `openai`, `multer`, and `bcryptjs`.
   - `client/src/components/` contains unused `UniverseBackground.jsx` (pulling `three`, `@react-three/fiber`, `@react-three/drei`), `BackgroundEffect.jsx`, and `CustomCursor.jsx`.
6. **Outdated `PROJECT_OVERVIEW.md`:**
   - References old Supabase URL, `llama-3.3-70b-versatile` (which returned 404 `model_not_found` for the configured Groq key), port `5173` instead of `3000`, and `/api/health` (not implemented).
