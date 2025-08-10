import { users } from '../data';

// Keep it simple. We just need what's used in resolvers/server.

export interface MyContext {
  // In dev we inject currentUser from the Authorization header / WS connection params
  currentUser?: typeof users[0] | null;
}

export type Role = 'EMPLOYEE' | 'MANAGER' | 'HR_ADMIN';

export type KudoVisibility = 'PUBLIC' | 'PRIVATE' | 'ANONYMOUS';

export interface SendKudoArgs {
  receiverId: string;
  message: string;
  emojis: string[];
  tags?: string[];
  visibility: KudoVisibility;
}