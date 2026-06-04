@AGENTS.md

## Language Rule
All code, comments, console messages, and UI text must be in **English**.

## UI Rule
Every `<button>` element must have `cursor-pointer` in its className. No exceptions.

# LevelUp — Project Architecture

## Stack
- **Next.js 16** (App Router) — note: Prisma 7 + Next 16 have breaking changes vs older versions
- **React 19**, **TypeScript**, **Tailwind CSS v4**
- **Prisma 7** + **PostgreSQL** (Supabase) — config lives in `prisma.config.ts`, NOT in `schema.prisma`
- **Zustand** — client-side user state (`src/store/useUserStore.ts`)
- **jose** — JWT signing for session cookies
- **bcryptjs** — password hashing
- **sonner** — toast notifications (login/register/logout); `<Toaster>` mounted in `src/app/layout.tsx`

## Database Schema (`prisma/schema.prisma`)
```
User              — id, email (unique), name, password (bcrypt hash), level, xp,
                    role (Role enum: USER|ADMIN), isPremium (bool), deactivatedAt (DateTime?)
Activity          — userId, date (Date only), minutes — unique(userId, date)
CompletedExercise — userId, exerciseId (String, no FK) — unique(userId, exerciseId)
Exercise          — id, lessonSlug, sectionId, type (ExerciseType enum), order, task,
                    hintText, xpReward, content (Json), createdAt, updatedAt
ContentBlock      — id, lessonSlug, sectionId, order (Int), title (String?), body (String),
                    createdAt, updatedAt
```

### ExerciseType enum: `BUG_FIX | DRAG_DROP | GAME | PROJECT`

### Exercise content JSON shapes per type:
| Type | content fields |
|---|---|
| `BUG_FIX` | `{ initialCode: string, correctCode: string }` |
| `DRAG_DROP` | `{ template: string, blanks: [{id, answer}], options: string[] }` |
| `GAME` | `{ questions: [{question, code?, options: [A,B,C,D], correct: number}] }` |
| `PROJECT` | free JSON (scaffold only, no student UI yet) |

`exerciseId` in `CompletedExercise` stores the DB Exercise `id` (cuid). Legacy `"ex-1"` entries are kept as-is (no FK constraint).

## Authentication Flow
1. User submits form in `registrationModal.tsx`
2. Calls `registerAction` or `loginAction` from `src/app/actions/auth.ts`
3. `loginAction` checks `deactivatedAt !== null` — returns error if account is deactivated
4. On success, `createSession(userId)` writes an HTTP-only JWT cookie (`session`, 30-day TTL)
5. Every server action that needs the user calls `getSession()` from `src/lib/session.ts`
6. Logout: `logoutAction()` deletes the cookie, `logout()` clears Zustand store

## Admin System
- **Route protection**: `src/middleware.ts` — verifies JWT on `/admin/*` (Edge-compatible, no DB call)
- **Role check**: `src/lib/adminGuard.ts` — `requireAdmin()` checks DB role + deactivatedAt; called at the top of every admin server action AND in `src/app/admin/layout.tsx`
- **Admin routes**: `/admin` → redirects to `/admin/users`; `/admin/users`; `/admin/exercises`; `/admin/exercises/new`; `/admin/exercises/[id]/edit`; `/admin/content-blocks`; `/admin/content-blocks/new`; `/admin/content-blocks/[id]/edit`
- **Admin actions**: `src/app/actions/admin.ts` — user CRUD + exercise CRUD + content block CRUD

### Admin capabilities:
- View all users with XP, level, exercise count, last active
- Delete user (hard delete, cascade)
- Deactivate / reactivate user (`deactivatedAt` field)
- Rename user (inline in table)
- Toggle premium badge (`isPremium` field)
- Add / edit / delete exercises of any type from UI
- Add / edit / delete ContentBlocks (text explanations that interleave with exercises by `order`)

## Premium Badge
- `isPremium: boolean` on User model
- `src/components/PremiumBadge.tsx` — Crown icon (lucide-react)
- Shown in: `src/app/profile/page.tsx` (next to name), admin UserTable
- Zustand store includes `isPremium`; loaded via `getUserAction()`
- Header shows a gold "Premium" button (Crown icon, yellow→orange gradient) **only when `!isPremium`** — currently a stub with no action

## Key Files
| File | Role |
|---|---|
| `src/lib/session.ts` | `createSession` / `getSession` / `deleteSession` — JWT cookie helpers |
| `src/lib/adminGuard.ts` | `requireAdmin()` — checks role=ADMIN and deactivatedAt from DB |
| `src/middleware.ts` | JWT-only guard for `/admin/*` routes (Edge runtime) |
| `src/app/actions/auth.ts` | `registerAction`, `loginAction` (checks deactivation), `logoutAction` |
| `src/app/actions/user.ts` | `getUserAction`, `completeExerciseAction` — read userId from session |
| `src/app/actions/admin.ts` | All admin server actions (user + exercise management) |
| `src/store/useUserStore.ts` | Client state: id, xp, level, name, email, isPremium, completedIds, isLoaded |
| `src/config/lessonSections.ts` | Static section config (no exercises) — shared by lesson pages and admin ExerciseForm |
| `src/components/LessonPageClient.tsx` | Shared client component for all lesson pages (sidebar + content rendering) |
| `src/components/InteractiveCode.tsx` | BUG_FIX exercise renderer |
| `src/components/DragDropExercise.tsx` | DRAG_DROP exercise renderer (HTML5 DnD API) |
| `src/components/GameExercise.tsx` | GAME exercise renderer (multi-choice quiz, per-question feedback, retry/claim flow) |
| `src/components/PremiumBadge.tsx` | Crown icon for premium users |
| `src/components/admin/` | AdminSidebar, UserTable, ExerciseTable, ExerciseForm, DragDropEditor, GameEditor, ContentBlockForm, ContentBlockTable |
| `prisma.config.ts` | DB connection URL for Prisma CLI — uses `DIRECT_URL` for migrations |
| `prisma/seed.ts` | Seeds the initial BUG_FIX exercise into Exercise table (run: `npx tsx prisma/seed.ts`) |

## Lesson / Exercise + ContentBlock System
- Lesson pages are **async Server Components** that fetch **both** `Exercise` and `ContentBlock` from DB in `Promise.all`
- Section metadata (titles, descriptions, categories) is in `src/config/lessonSections.ts` (static)
- Both models use `lessonSlug` + `sectionId` to link to sections; `order` field controls interleaving
- Lesson pages merge exercises and content blocks into a single sorted `blocks: SectionBlock[]` array per section
- `LessonPageClient` receives `SectionWithExercises` (which has `blocks?: SectionBlock[]`, **not** `exercises`)

### SectionBlock type (in `LessonPageClient.tsx`):
```ts
type TextBlock    = { kind: "text";     id; order; title?; body }
type ExerciseBlock = { kind: "exercise"; order } & ExerciseForClient
type SectionBlock  = TextBlock | ExerciseBlock
```
- Render dispatches on `block.kind` first: `"text"` → styled card; `"exercise"` → dispatch on `block.type`
- `completeExerciseAction(exerciseId, reward)` prevents re-completion via unique constraint

### GAME exercise mechanics:
- Content: `{ questions: [{question, code?, options: [A,B,C,D], correct: 0-3}] }`
- Student goes through questions one by one; immediate correct/wrong feedback per question
- Result screen shows score; student can retry free (before claiming) or "Claim XP" (locks permanently)
- XP = `floor(xpReward * correctCount / total)`, −40% if hint was used
- Admin creates/edits via `GameEditor` component (no raw JSON needed)

### order field scope:
`order` is scoped per `lessonSlug + sectionId`. Each section has its own independent numbering starting from 0.

## Env Variables (`.env`)
```
DATABASE_URL   — pooled Supabase URL (used by PrismaClient at runtime via PrismaPg adapter)
DIRECT_URL     — direct Supabase URL (used by prisma.config.ts for migrations)
SESSION_SECRET — secret for JWT signing (set in production, has fallback for dev)
```
`SESSION_SECRET` is not yet in `.env` — add it before deploying to production.

## Prisma Notes (v7 — breaking changes)
- `url`/`directUrl` are **not** in `schema.prisma`. They go in `prisma.config.ts`.
- `datasource db` in schema only has `provider = "postgresql"`.
- For migrations use `DIRECT_URL` (non-pooled). For runtime use pooled `DATABASE_URL` via `PrismaPg` adapter.
- Run migrations: `npx prisma migrate dev --name <name>`
- Seed: `npx tsx prisma/seed.ts` (or configure via `prisma.config.ts` migrations.seed)
- If Supabase project is paused (free tier): unpause at supabase.com dashboard first.

## Header Behaviour
- **About** and **Lessons** nav links are visible **only on `/`** (home page) — hidden on all other routes via `usePathname()`
- **Premium** button (gold gradient, Crown icon) shown on all pages, but **hidden when `isPremium === true`**
- Toast notifications via **sonner**: "Account created!" on register, "Welcome back!" on login, "Logged out successfully" on logout
- Layout: `grid-cols-3` — logo left, "Current lvl" truly centered, nav right

## Global Styles (`src/app/globals.css`)
- `html { font-size: 110% }` — all rem-based Tailwind sizes are scaled up 10% site-wide

## isLoaded Convention
`useUserStore.isLoaded` is `true` only when a real user session exists and user data was loaded from DB. Use it as the "is logged in" check throughout the UI.

## Level & XP Convention
- `level` is **never read from the DB** on the client — it is always derived from `xp`: `Math.floor(xp / 100) + 1`
- This derivation happens inside `setUser` in `useUserStore.ts`, so it is applied automatically on every page load
- `addXp` also recomputes level the same way after each exercise completion
- The `level` column in the DB (`User.level`) is not kept in sync and should not be trusted on the client
- `completedIds` in the store is populated on load via `user.completedExercise.map(e => e.exerciseId)` — all three `setUser` call sites (Header, profile page, registrationModal) must pass this field