import "dotenv/config"
import { PrismaClient } from "@prisma/client"
import { PrismaPg } from "@prisma/adapter-pg"

const adapter = new PrismaPg({ connectionString: process.env.DATABASE_URL! })
const prisma = new PrismaClient({ adapter })

async function main() {
  await prisma.exercise.upsert({
    where: { id: "seed-ex-1" },
    update: {},
    create: {
      id: "seed-ex-1",
      lessonSlug: "frontEndLesson",
      sectionId: "html5",
      type: "BUG_FIX",
      order: 0,
      task: "Fix the HTML structure so that 'Hello' is inside the body, and the meta tag is in the correct place.",
      hintText: "Remember the standard HTML structure: <html> -> <head> (for metadata) -> <body> (for visible content).",
      xpReward: 50,
      content: {
        initialCode: `  <html>
    <body>
      <meta charset="UTF-8">
    </body>
    <head>
      <h1>Hello</h1>
    </head>
  </html>`,
        correctCode: `  <html>
    <head>
      <meta charset="UTF-8">
    </head>
    <body>
      <h1>Hello</h1>
    </body>
  </html>`,
      },
    },
  })
  console.log("✅ Seed complete")
}

main()
  .catch((e) => { console.error(e); process.exit(1) })
  .finally(() => prisma.$disconnect())
