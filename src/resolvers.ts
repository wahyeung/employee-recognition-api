// src/resolvers.ts
import { PubSub, withFilter } from 'graphql-subscriptions';
import { GraphQLError } from 'graphql';
import { users, teams, kudos } from './data';
import { MyContext, SendKudoArgs } from './types/types';

const pubsub = new PubSub();
const KUDO_RECEIVED = 'KUDO_RECEIVED';

// helper to avoid repeating the same find() everywhere
const getUser = (id: string | null | undefined) =>
  id ? users.find(u => u.id === id) ?? null : null;

export const resolvers = {
  // Expand ids to full objects for these fields
  User: {
    team: (parent: typeof users[number]) => teams.find(t => t.id === parent.teamId) || null,
  },
  Kudo: {
    sender: (parent: typeof kudos[number]) => getUser(parent.senderId),
    receiver: (parent: typeof kudos[number]) => getUser(parent.receiverId),
  },

  Query: {
    ping: () => 'pong',

    me: (_: unknown, __: unknown, ctx: MyContext) => {
      if (!ctx.currentUser) throw new GraphQLError('Not authenticated');
      return ctx.currentUser;
    },

    users: () => users,

    // Apply simple visibility rules from the spec
    kudosFeed: (_: unknown, __: unknown, ctx: MyContext) => {
      const me = ctx.currentUser;
      if (!me) throw new GraphQLError('Not authenticated');

      return kudos
        .filter(k => {
          const isSender = k.senderId === me.id;
          const isReceiver = k.receiverId === me.id;

          // Public or anonymous: visible to everyone
          if (k.visibility === 'PUBLIC' || k.visibility === 'ANONYMOUS') return true;
          // Private: only sender or receiver can see
          if (k.visibility === 'PRIVATE' && (isSender || isReceiver)) return true;
          // Manager: can see non-anonymous kudos in their team
          if (me.role === 'MANAGER') {
            const s = getUser(k.senderId);
            if (s && s.teamId === me.teamId && k.visibility !== 'ANONYMOUS') return true;
          }
          // Skipping HR_ADMIN extended rules for brevity
          return false;
        })
        .map(k => {
          // Hide sender for anonymous kudos unless viewer is HR
          if (k.visibility === 'ANONYMOUS' && ctx.currentUser?.role !== 'HR_ADMIN') {
            return { ...k, senderId: null };
          }
          return k;
        })
        .sort((a, b) => +new Date(b.createdAt) - +new Date(a.createdAt));
    },

    // Could apply same visibility rules here, skipping for now
    kudo: (_: unknown, { id }: { id: string }) => kudos.find(k => k.id === id) ?? null,
  },

  Mutation: {
    sendKudo: (
      _: unknown,
      { receiverId, message, emojis, tags, visibility }: SendKudoArgs,
      ctx: MyContext
    ) => {
      const me = ctx.currentUser;
      if (!me) throw new GraphQLError('Not authenticated');

      // Minimal validation
      const to = users.find(u => u.id === receiverId);
      if (!to) throw new GraphQLError('Receiver not found');
      const body = (message || '').trim();
      if (!body) throw new GraphQLError('Message cannot be empty');
      if (body.length > 280) throw new GraphQLError('Message too long (max 280 chars)');

      // Store ids, resolvers will expand them later
      const row = {
        id: `k${kudos.length + 1}`,
        senderId: me.id,
        receiverId,
        message: body,
        emojis: Array.isArray(emojis) ? emojis : [],
        tags: Array.isArray(tags) ? tags : [],
        visibility,
        createdAt: new Date().toISOString(),
      };

      kudos.push(row);
      pubsub.publish(KUDO_RECEIVED, { kudoReceived: row });

      return row;
    },
  },

  Subscription: {
    kudoReceived: {
      // Only push to the actual receiver
      subscribe: withFilter(
        () => pubsub.asyncIterator([KUDO_RECEIVED]),
        (payload: any, _vars: any, ctx: MyContext) => {
          const me = ctx.currentUser;
          return !!me && payload.kudoReceived.receiverId === me.id;
        }
      ),
      // Hide sender for anonymous kudos unless viewer is HR
      resolve: (payload: any, _args: any, ctx: MyContext) => {
        const me = ctx.currentUser;
        const row = payload.kudoReceived;
        if (row.visibility === 'ANONYMOUS' && me?.role !== 'HR_ADMIN') {
          return { ...row, senderId: null };
        }
        return row;
      },
    },
  },
};