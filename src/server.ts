// src/server.ts
import express from 'express';
import cors from 'cors';
import http from 'http';

import { ApolloServer } from '@apollo/server';
import { expressMiddleware } from '@apollo/server/express4';
import { ApolloServerPluginDrainHttpServer } from '@apollo/server/plugin/drainHttpServer';
import { makeExecutableSchema } from '@graphql-tools/schema';

import { WebSocketServer } from 'ws';
import { useServer } from 'graphql-ws/use/ws';

import type { MyContext } from './types/types';
import { users } from './data';
import { typeDefs } from './schema';
import { resolvers } from './resolvers';

async function startServer() {
  const app = express();
  const httpServer = http.createServer(app);

  // Use the same schema for HTTP and WebSocket
  const schema = makeExecutableSchema({ typeDefs, resolvers });

  // WS server for subscriptions
  const wsServer = new WebSocketServer({ server: httpServer, path: '/graphql' });
  const serverCleanup = useServer(
    {
      schema,
      // Super simple WS auth: expect "Bearer user:<id>"
      context: async (ctx: any) => {
        const token =
          (ctx.connectionParams?.Authorization as string | undefined) ??
          (ctx.connectionParams?.authorization as string | undefined);

        let currentUser = null;
        if (token?.startsWith('Bearer ')) {
          const raw = token.slice(7);
          const id = raw.startsWith('user:') ? raw.split(':')[1] : undefined;
          currentUser = users.find(u => u.id === id) ?? null;
        }
        return { currentUser } as MyContext;
      },
    },
    wsServer
  );

  const apolloServer = new ApolloServer({
    schema,
    introspection: true, // keep enabled for testing
    plugins: [
      ApolloServerPluginDrainHttpServer({ httpServer }),
      {
        async serverWillStart() {
          return { async drainServer() { await serverCleanup.dispose(); } };
        },
      },
    ],
  });

  await apolloServer.start();

  // Middlewares: CORS -> JSON parser -> Apollo
  app.use(
    '/graphql',
    cors<cors.CorsRequest>({
      origin: [
        'https://studio.apollographql.com',
        'http://localhost:3000',
      ],
    }),
    express.json({ limit: '1mb' }),
    expressMiddleware(apolloServer, {
      // Basic HTTP auth: "Authorization: Bearer user:<id>"
      context: async ({ req }) => {
        const auth = (req.headers.authorization as string) ?? '';
        let currentUser = null;

        if (auth.startsWith('Bearer ')) {
          const raw = auth.slice(7);
          const id = raw.startsWith('user:') ? raw.split(':')[1] : undefined;
          currentUser = users.find(u => u.id === id) ?? null;
        }
        return { currentUser } as MyContext;
      },
    })
  );

  const PORT = Number(process.env.PORT || 4000);
  httpServer.listen(PORT, () => {
    console.log(`GraphQL ready at http://localhost:${PORT}/graphql`);
    console.log(`Subscriptions at ws://localhost:${PORT}/graphql`);
  });

  // TODO: add proper shutdown hooks if needed
}

startServer().catch((err) => {
  console.error('Server failed to start', err);
  process.exit(1);
});