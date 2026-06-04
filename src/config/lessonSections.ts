export type SectionConfig = {
  id: string
  category: string
  title: string
  description: string
  details?: string[]
}

export type LessonConfig = {
  slug: string
  label: string
  sections: SectionConfig[]
}

export const lessons: LessonConfig[] = [
  {
    slug: "frontEndLesson",
    label: "Frontend",
    sections: [
      {
        id: "level-1",
        category: "Frontend basics",
        title: "Level 1: Mastering the latest frontend",
        description:
          "Master the modern web stack. You will learn to build high-performance apps using HTML5, TypeScript, and React with Next.js 15.",
        details: [
          "HTML5 structure and semantic markup",
          "TypeScript types, interfaces and strict mode",
          "React components, hooks and state",
          "Next.js 15 page routing and layouts",
          "Tailwind CSS utility-first styling",
          "shadcn/ui components for fast UI",
          "Framer Motion for smooth interactions",
        ],
      },
      { id: "html5", category: "Frontend basics", title: "HTML5 essentials", description: "Learn the building blocks of the web..." },
      { id: "typescript", category: "Frontend basics", title: "TypeScript for frontend", description: "Use TypeScript to catch bugs early, improve editor support, and keep your React code safe." },
      { id: "react", category: "Frameworks", title: "React fundamentals", description: "Build reusable components, manage state, and compose UI with modern React patterns." },
      { id: "nextjs", category: "Frameworks", title: "Next.js 15", description: "Create fast, SEO-friendly apps with server rendering, layouts, and the App Router." },
      { id: "tailwind", category: "Styling", title: "Tailwind CSS", description: "Style your app quickly with utility classes and responsive design." },
      { id: "shadcn", category: "Styling", title: "shadcn/ui", description: "Use pre-built accessible UI components and customize them with Tailwind." },
      { id: "motion", category: "Advanced", title: "Framer Motion", description: "Add motion to your UI with simple animations and interaction feedback." },
    ],
  },
  {
    slug: "backEndLesson",
    label: "Backend",
    sections: [
      {
        id: "level-2-main",
        category: "Backend basics",
        title: "Level 2: Mastering backend & secure logic",
        description: "Build the brain of your application. Master server-side logic with Next.js APIs.",
        details: [
          "RESTful API design with Next.js Route Handlers",
          "Relational databases and PostgreSQL basics",
          "Prisma ORM schemas, migrations, and queries",
          "Authentication with NextAuth.js (Auth.js)",
          "Role-based access control (Admin vs User)",
          "Data validation and type safety with Zod",
          "Secure password hashing and session management",
        ],
      },
      { id: "next-api", category: "API", title: "Next.js Route Handlers", description: "Build robust REST APIs directly inside your Next.js application." },
      { id: "prisma", category: "Database", title: "Prisma ORM", description: "Interact with your database using type-safe queries, intuitive schemas, and automated migrations." },
      { id: "postgres", category: "Database", title: "PostgreSQL", description: "Design relational database tables, understand relationships and foreign keys." },
      { id: "nextauth", category: "Authentication", title: "NextAuth.js", description: "Implement secure login flows using OAuth providers and email/password credentials." },
      { id: "zod", category: "Security", title: "Zod Validation", description: "Validate incoming API data and client-side forms to keep your database clean and secure." },
      { id: "rbac", category: "Security", title: "Role-Based Access", description: "Protect specific routes and actions so only admins can modify sensitive data." },
    ],
  },
  {
    slug: "deploymentLesson",
    label: "Deployment",
    sections: [
      {
        id: "level-3-main",
        category: "Architecture",
        title: "Level 3: Global state & Production deployment",
        description: "Take your app from localhost to the real world.",
        details: [
          "Global state management with Zustand",
          "Server state caching and fetching with React Query",
          "Advanced Next.js rendering (SSR, SSG, ISR)",
          "Vercel deployment and Edge Functions",
          "Continuous Integration & Deployment (CI/CD)",
          "Docker containerization basics",
          "Web Vitals and performance optimization",
        ],
      },
      { id: "zustand", category: "Global State", title: "Zustand", description: "Manage global UI state without the heavy boilerplate of Redux." },
      { id: "react-query", category: "Architecture", title: "React Query", description: "Cache, synchronize, and automatically update your server data effortlessly." },
      { id: "rendering", category: "Architecture", title: "Advanced Rendering", description: "Master Server-Side Rendering and Static Generation to balance performance and dynamic data." },
      { id: "vercel", category: "Deployment", title: "Vercel Deployment", description: "Deploy your Next.js app to the edge with seamless GitHub integration." },
      { id: "cicd", category: "Deployment", title: "CI/CD Pipelines", description: "Automate your testing and deployment process using GitHub Actions." },
      { id: "docker", category: "Deployment", title: "Docker Basics", description: "Containerize your application to ensure it runs the same everywhere." },
    ],
  },
]
