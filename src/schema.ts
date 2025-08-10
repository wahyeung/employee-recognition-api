// src/schema.ts
import { gql } from 'graphql-tag';

// We use gql tag from apollo-server to parse the schema string
export const typeDefs = gql`
  # ... paste the entire schema from Step 2 here ...
  
  type User {
    id: ID!
    name: String!
    email: String!
    team: Team!
    role: Role!
  }
  
  type Team {
    id: ID!
    name: String!
  }
  
  type Kudo {
    id: ID!
    sender: User
    receiver: User!
    message: String!
    emojis: [String!]!
    tags: [String!]
    visibility: KudoVisibility!
    createdAt: String!
  }

  enum Role {
    EMPLOYEE
    MANAGER
    HR_ADMIN
  }

  enum KudoVisibility {
    PUBLIC
    PRIVATE
    ANONYMOUS
  }

  type Query {
    kudosFeed(limit: Int = 20, offset: Int = 0): [Kudo!]!
    kudo(id: ID!): Kudo
    me: User
    users: [User!]!
    ping: String!
  }

  type Mutation {
    sendKudo(
      receiverId: ID!
      message: String!
      emojis: [String!]!
      tags: [String!]
      visibility: KudoVisibility!
    ): Kudo
  }

  type Subscription {
    kudoReceived: Kudo!
  }
`;