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

export { handleRequest as GET, handleRequest as POST }
