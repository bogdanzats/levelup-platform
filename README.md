# LevelUp

> **This is a portfolio/demo project.** The platform UI and all systems are fully functional, but there is no real course content — exercises are added manually through the admin panel and serve only as examples.

An interactive coding learning platform. Students complete exercises, earn XP, and level up as they progress through lessons.

**Live demo:** https://levelup-platform.vercel.app/

![Home page](public/screenshots/home_page.png)
![Login window](public/screenshots/login_modal.png)

---

## What it does

Students go through structured lessons and complete exercises in three formats:

- **Bug Fix** — broken code is shown in a live editor, the student fixes it and submits
- **Drag & Drop** — answer chips are dragged into blanks inside a code snippet
- **Quiz** — multiple choice questions, one at a time, with instant feedback after each answer

Correct answers earn XP. Using a hint reduces the reward. Completing an exercise is recorded permanently — revisiting a lesson shows it as already done.

The header shows the current level, which is calculated from total XP (every 100 XP = 1 level).

Admins get a separate panel where they can manage users (rename, deactivate/reactivate, grant a premium badge, delete) and create or edit exercises — and the text **content blocks** that interleave with them — all through a UI, with no need to touch JSON manually. The exercise editors validate their content before saving, so a malformed exercise (for example a drag-and-drop with no blanks) can't be created.

Each learner has a profile showing their level, total XP, progress to the next level, and a weekly activity view. Premium members get a gold badge across the app.

---

## Design

The whole product shares one deliberate visual language — a playful "Duolingo meets LeetCode" direction: a single warm orange accent over zinc neutrals, monospace eyebrows and tabular figures, and soft tinted shadows and glow dividers instead of hard borders. The landing, lessons, profile, and admin panel all use the same tokens so the app reads as one piece. Animations are built with Framer Motion and respect `prefers-reduced-motion`.

---

## Tech stack

- **Next.js 16** with App Router and Server Actions — no separate API, all data logic lives in server actions
- **React 19** + **TypeScript** + **Tailwind CSS v4**
- **PostgreSQL** hosted on Supabase, accessed through **Prisma 7**
- **Zustand** for client-side user state (XP, level, completed exercise IDs)
- **JWT** via jose for session cookies, **bcryptjs** for password hashing
- **shadcn/ui** for base components, **Framer Motion** for animations
- **sonner** for toast notifications
- **GraphQL** via graphql-yoga — internal API at `/api/graphql` exposing platform stats and user queries; GraphiQL playground available in development

![Admin panel](public/screenshots/admin_panel.png)

---

## Running locally

You'll need a PostgreSQL database — the easiest way is a free Supabase project.

Clone the repo and install dependencies:

```bash
git clone https://github.com/bogdanzats/levelup-platform.git
cd levelup
npm install
```

Create a `.env` file — see `.env.example` for the required variables. You need two URLs from your Supabase project (Settings → Database → Connection string): the pooled URL for runtime and the direct URL for migrations.

Run the database migration and seed:

```bash
npx prisma migrate dev
npx tsx prisma/seed.ts
```

Start the dev server:

```bash
npm run dev
```

The app runs at [http://localhost:3000](http://localhost:3000).

---

## Getting admin access

Register a normal account first, then run this in your Supabase SQL editor:

```sql
UPDATE "User" SET role = 'ADMIN' WHERE email = 'your@email.com';
```

Log out and back in — the Admin Panel link will appear in the profile dropdown.

---

## Project layout

Server actions handle all data mutations and live in `src/app/actions/`. Lesson pages are async server components that fetch exercises and content blocks from the database and pass them down to a shared client component. The three exercise renderers (`InteractiveCode`, `DragDropExercise`, `GameExercise`) are client components that manage their own interaction state and call `completeExerciseAction` on success.

Admin routes are protected at two levels: the middleware checks the JWT on every `/admin/*` request without hitting the database, and each admin server action calls `requireAdmin()` which verifies the role in the database.

---

## Built with AI tooling

This project was developed and refactored with **Claude Code**, Anthropic's agentic CLI. Two extensions shaped the workflow:

- **Ruflo** — multi-agent swarm orchestration over MCP. Larger changes (such as the profile and admin redesign) were planned with a design/UX pass, an implementation pass, and a review pass coordinating together.
- **Taste skills** — a set of design-focused skills (a design audit plus a "redesign existing projects" upgrade) used to define and apply the visual direction above without changing any data or auth logic.

The Ruflo / Taste tooling is local developer scaffolding and is intentionally kept out of version control (see `.gitignore`); only the application code lives in the repo.
