import { createYoga, createSchema } from 'graphql-yoga'
import { prisma } from '@/lib/prisma'

const schema = createSchema({
  typeDefs: /* GraphQL */ `
    type Query {
      platformStats: PlatformStats!
      users: [User!]!
      user(id: String!): User
    }

    type PlatformStats {
      totalUsers: Int!
      totalExercises: Int!
      totalCompletions: Int!
    }
    type User {
      id: String!
      name: String!
      email: String!
    }
  `,
  resolvers: {
    Query: {
      platformStats: async () => {
        const [totalUsers, totalExercises, totalCompletions] = await Promise.all([
          prisma.user.count(),
          prisma.exercise.count(),
          prisma.completedExercise.count(),
        ])
        return { totalUsers, totalExercises, totalCompletions }
      },
      users: async () => prisma.user.findMany({select: { id: true, name: true, email: true }}),
      user: async (_: unknown, { id }: { id: string }) => prisma.user.findUnique({where: { id }, select: { id: true, name: true, email: true}}),
    },
  },
})

const { handleRequest } = createYoga({
  schema,
  graphqlEndpoint: '/api/graphql',
  fetchAPI: { Response },
})

// Thin wrappers so the exports match Next 16's expected route-handler signature.
// Yoga's `handleRequest` takes (request, context); these resolvers don't use the
// context, so an empty object is enough.
export function GET(request: Request) {
  return handleRequest(request, {})
}

export function POST(request: Request) {
  return handleRequest(request, {})
}
