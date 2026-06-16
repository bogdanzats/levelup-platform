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

Admins get a separate panel where they can manage users and create or edit exercises through a UI — no need to touch JSON manually.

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
