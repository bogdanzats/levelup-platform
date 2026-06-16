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
- **graphql-yoga** — GraphQL API endpoint at `/api/graphql` (see below)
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
- `src/components/PremiumBadge.tsx` — gold-tinted **pill** ("PREMIUM" + Crown, amber→orange gradient). Props: `size` (icon size) and `iconOnly` (renders a bare crown for compact spots)
- Shown in: `src/app/profile/page.tsx` (full pill next to name), admin UserTable (raw `Crown` icon, not this component)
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
| `src/components/LessonPageClient.tsx` | Shared client component for all lesson pages (quest-map sidebar + content stream rendering) |
| `src/components/InteractiveCode.tsx` | BUG_FIX exercise renderer |
| `src/components/DragDropExercise.tsx` | DRAG_DROP exercise renderer (HTML5 DnD API) |
| `src/components/GameExercise.tsx` | GAME exercise renderer (multi-choice quiz, select→confirm→reveal, retry/claim flow) |
| `src/components/RewardEffects.tsx` | Shared lesson-UI primitives: `XpCountUp`, `SparkBurst`, `RewardBanner`, `ErrorBanner`, `useShake`, `ExerciseFrame`, `TaskHeader`, `CompletedCard` (all motion gated on `useReducedMotion`) |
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
- Render dispatches on `block.kind` first: `"text"` → accent-bar note block (left orange glow bar, no card); `"exercise"` → dispatch on `block.type`
- `completeExerciseAction(exerciseId, reward)` prevents re-completion via unique constraint

### GAME exercise mechanics:
- Content: `{ questions: [{question, code?, options: [A,B,C,D], correct: 0-3}] }`
- Two-step per question: click an option (selection highlight only, no judgement) → **Confirm** button reveals correct/wrong + per-question feedback (`revealed` state). Confirm is disabled until an option is picked.
- Result screen shows score; student can retry free (before claiming) or "Claim XP" (locks permanently; fresh claim shows a celebratory `RewardBanner`, revisits show `CompletedCard`)
- XP = `floor(xpReward * correctCount / total)`, −40% if hint was used
- Admin creates/edits via `GameEditor` component (no raw JSON needed)

### BUG_FIX reward (IMPORTANT — changed):
- `InteractiveCode` now **derives reward from `xpReward`** (passed through the `LessonPageClient` dispatch): full `xpReward` on a clean solve, `floor(xpReward*0.6)` (−40%) if a hint was used, `floor(xpReward*0.1)` (min 1) if the solution was revealed.
- Previously hardcoded 50/30/5. The seed sets BUG_FIX `xpReward: 50`, so legacy behaviour is unchanged (50/30/5) — but BUG_FIX rewards are now admin-configurable like the other types.
- `completeExerciseAction(exerciseId, reward)` signature is unchanged; only the `reward` computation changed.

### DRAG_DROP mechanics & validation (IMPORTANT):
- Correctness is by **string value**, not by chip position: `checkAnswer` compares each `slots[blankId]` to that blank's `answer`. The "correct place" for an answer is set per blank in the editor's **"Correct answers per blank"** block (which only appears after "Detect blanks from template"). `options` is just the draggable pool (correct answers + distractors); their order is irrelevant. Implication: answers should be unique strings — duplicate answer values across blanks are indistinguishable.
- **Empty-`every` guard**: `exercise.blanks.every(...)` is vacuously `true` on an empty array, so a template with **no** `{{blank-N}}` placeholders used to auto-complete and award XP. `DragDropExercise.checkAnswer` now requires `exercise.blanks.length > 0`. Keep this guard.
- **Admin-side validation**: `ExerciseForm.validateContent()` blocks saving a malformed exercise and shows the reason. DRAG_DROP must have ≥1 placeholder, all placeholders detected, every blank answered, and every answer present in `options` (so it's draggable). GAME must have ≥1 question with non-empty text and options. `DragDropEditor` also shows an inline amber warning when a template has no / undetected blanks.

### order field scope:
`order` is scoped per `lessonSlug + sectionId`. Each section has its own independent numbering starting from 0.

## Lesson UI Visual Language (redesign)
The lesson experience was redesigned to match the landing page's "Duolingo meets LeetCode" direction. Key conventions when touching `LessonPageClient` or the three renderers:
- **Flat full-bleed page, NOT cards.** The lesson page is an open two-pane layout (quest-map rail + content stream) on the background — no wrapping content card. Blocks are separated by **glow dividers** (`GlowDivider`: a faint orange gradient line + blurred bloom) and accent bars, **never** by gray hairline borders. Only buttons and the dark exercise consoles are rounded.
- **`GlowDivider` is rendered conditionally** — only before a block that actually exists (e.g. `{!!activeSection.blocks?.length && <GlowDivider />}`), so overview sections with no exercises don't show an empty gap between two dividers.
- **Quest-map sidebar**: vertical path with `SectionNode` states (done / current-pulsing / upcoming) + dashed connector + per-section `done/total` + per-category progress bar, all derived from `useUserStore().completedIds`. Whole-level progress shown in the header band.
- **Exercise renderers** are dark `zinc-950` "console" panels (traffic-light chrome) via the shared `ExerciseFrame` — these are intentional focal surfaces, not the "cards" that were removed.
- **Reward moment**: success/claim uses `RewardBanner` (XP `XpCountUp` + `SparkBurst`), wrong answers trigger `useShake`. Reward/error banners use `role=status`/`aria-live`. Confident copy, no exclamation marks.
- **Tokens** (match landing): `zinc-*` grays (not `slate-*`), borders `border-black/10 dark:border-white/10` (never the bare `border` token), single orange accent as `bg-orange-500/10` + `border-orange-500/20` + mono text, `font-mono` eyebrows (`// section`), `tabular-nums` for all numbers, tinted orange shadows, Tailwind v4 gradients use `bg-linear-*` (not `bg-gradient-*`).
- All new motion uses Framer Motion gated on `useReducedMotion()`; every `<button>` keeps `cursor-pointer`.

## Profile Page Visual Language (redesign)
`src/app/profile/page.tsx` was rebuilt to match the landing/lesson language and intentionally **mirrors the HeroHud** (it's the same player data):
- Mono eyebrow (`// profile`), sentence-case heading, squircle avatar with mono initials in an orange tint.
- A player panel on a product surface (`border-black/10 dark:border-white/10`, tinted orange shadow — **not** the bare `border` token, **not** `bg-card border shadow-sm`) with an **XP-to-next-level bar** (`xp % 100`) and a mono `tabular-nums` stat strip (total xp · exercises · next lvl in). Single orange accent (no second yellow/trophy accent).
- Sections separated by a local `GlowDivider`, not hairlines. Weekly activity bars animate via `transform`/`scaleY` gated on `useReducedMotion()`; the data is hardcoded **sample** data (real per-day `Activity` tracking isn't wired) and is labelled as such — don't claim it's live.
- Level is still derived from xp in the store; never read `User.level`.

## Admin UI Visual Language (redesign)
Internal tool — **clarity over flash**, but same tokens as the rest of the product:
- Surfaces use `border-black/10 dark:border-white/10` + soft tinted shadows (never `border-border`/`bg-muted`/`shadow-sm`/`slate-*`); page headers carry a mono eyebrow + `tabular-nums` count.
- **Single accent**: exercise type badges are one neutral chip (no per-type rainbow); user status is a quiet colored dot + label; the only brand color is orange. Semantic action colors (red delete, emerald activate, yellow deactivate) are allowed on icon hovers.
- All numbers `tabular-nums`/`font-mono`; inputs share one focus style (`focus:border-orange-500 focus:ring-2 focus:ring-orange-500/20`); the DragDrop preview is a `zinc-950` console (matches `ExerciseFrame`).
- **Every `<button>` must keep `cursor-pointer`** (hard rule — this was previously violated across admin and is now fixed); interactive elements get hover + `active:scale` feedback. Motion stays subtle (no entrance animations) since it's a tool.

## GraphQL API (`src/app/api/graphql/route.ts`)
- Built with **graphql-yoga**, accessible at `/api/graphql` (GraphiQL playground available in browser)
- Runs `--webpack` dev server (Turbopack disabled — was causing panics)
- Schema queries: `platformStats`, `users`, `user(id: String!)`
- `platformStats` — returns `totalUsers`, `totalExercises`, `totalCompletions` (counts from DB)
- `users` — returns all users `{ id, name, email }`
- `user(id)` — returns single user by cuid

## Home Page Architecture (`src/app/page.tsx`)
- `page.tsx` is an **async Server Component** (no `"use client"`) — "Quest Map" landing: asymmetric hero (left copy + HeroHud), zig-zag level cards on a dashed connector line, About section with a CSS terminal mock
- Each level card's `REWARD: N XP` is **computed from the DB**, not hardcoded: `page.tsx` queries `prisma.exercise` for the three lesson slugs and sums each exercise's `xpReward` per `lessonSlug` (max obtainable = sum of `xpReward`, since BUG_FIX now honors `xpReward` too). Uses `export const revalidate = 3600` (ISR) to avoid Supabase cold-start cost. `LEVELS` entries carry a `slug` field for this lookup.
- page.tsx must NOT render `<main>` (layout.tsx already wraps children in one); anchors `id="first-card"` (level 1 card) and `id="about"` are required by Header scroll buttons
- Landing never uses the bare `border` token (global `--border` is near-black); borders use explicit values like `border-black/10 dark:border-white/10`
- Interactive parts extracted into separate client components:
  - `src/components/StartJourneyButton.tsx` — modal open + scroll logic + useUserStore (orange CTA restyle; logic unchanged)
  - `src/components/HeroHud.tsx` — player HUD card; reads useUserStore (name, email, xp, derived level, completedIds), falls back to demo data when `!isLoaded`. Hover: card shifts left-down while the "+100 XP" chip slides out from behind. On scroll past the hero (IntersectionObserver) it folds and docks as a draggable badge on a ribbon at top-right (`fixed z-5`, under the `z-10` header); full click expands the badge into a compact panel (close: ✕ / Escape / outside click)
  - `src/components/RevealOnScroll.tsx` — generic whileInView reveal wrapper (direction up/left/right, delay-based stagger, `once: true`)
  - `src/components/ScrollToTopButton.tsx` — scroll visibility + ArrowToTop
- `src/components/AnimatedTagline.tsx` was retired and deleted in the redesign (hero tagline replaced by the h1 + HeroHud)
- All Framer Motion components on the landing must respect `prefers-reduced-motion` via `useReducedMotion()`; CSS animations use the `motion-safe:` prefix

## Lesson Pages Caching
- All three lesson pages use `export const revalidate = 3600` (ISR, 1-hour cache)
- Previously used `force-dynamic` (SSR every request) — caused 6-12s load times due to Supabase cold starts

## Admin UserTable — Level Display
- Level shown as `Math.floor(user.xp / 100) + 1` — NOT `user.level` from DB
- DB `level` column is not kept in sync; never trust it on the client

## SEO
- Global metadata in `src/app/layout.tsx`: title template, description, keywords, OpenGraph, Twitter card
- `metadataBase` set to production URL for absolute OG image URLs

## Env Variables (`.env`)
```
DATABASE_URL      — pooled Supabase URL (used by PrismaClient at runtime via PrismaPg adapter)
DIRECT_URL        — direct Supabase URL (used by prisma.config.ts for migrations)
SESSION_SECRET    — secret for JWT signing (required in production)
NEXT_PUBLIC_URL   — full app URL (e.g. https://levelup-platform.vercel.app) — used to fetch internal GraphQL API
```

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
- **Styling (redesign):** no hard `border-b`. The header is translucent + blurred (`bg-background/75 backdrop-blur-xl`); the bottom edge is a faint warm gradient line (`bg-linear-to-r ... via-orange-500/20 ...`), NOT a solid divider — an earlier orange radial bloom under it was removed because it washed out page text. All nav/icon/Premium buttons have smooth hover (`transition-all duration-300 ease-out`, scale/lift + orange tint/glow); do not reintroduce `transition-none` on the About/Lessons buttons.

## Global Styles (`src/app/globals.css`)
- `html { font-size: 110% }` — all rem-based Tailwind sizes are scaled up 10% site-wide (exact-px values like `h-[10px]`/`w-[3px]` are intentional where rem scaling would distort them)
- `@theme inline` maps `--font-sans` → `var(--font-geist-sans)` and `--font-mono` → `var(--font-geist-mono)` (loaded via next/font in layout.tsx). Do NOT revert to the old self-referential `--font-sans: var(--font-sans)` — it silently drops Geist site-wide
- Global `--border` is near-black (non-standard for shadcn light theme) and applied to every element via `* { @apply border-border }` — avoid relying on the bare `border` token for new surfaces

## isLoaded Convention
`useUserStore.isLoaded` is `true` only when a real user session exists and user data was loaded from DB. Use it as the "is logged in" check throughout the UI.

## Level & XP Convention
- `level` is **never read from the DB** on the client — it is always derived from `xp`: `Math.floor(xp / 100) + 1`
- This derivation happens inside `setUser` in `useUserStore.ts`, so it is applied automatically on every page load
- `addXp` also recomputes level the same way after each exercise completion
- The `level` column in the DB (`User.level`) is not kept in sync and should not be trusted on the client
- `completedIds` in the store is populated on load via `user.completedExercise.map(e => e.exerciseId)` — all three `setUser` call sites (Header, profile page, registrationModal) must pass this field