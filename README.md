## Overview
This project implements a GraphQL-based Kudos system where employees can send and receive recognition messages.  
It supports role-based access control, real-time updates via subscriptions, and a clear schema for future extensibility.

## How to Run
1. Clone this repository
2. Install dependencies:
   ```bash
   npm install

## Start the server
npm run dev

## Access Graphql Playground
http://localhost:4000/graphql


## Design Decisions

- **Role-based access control (RBAC)**:  
  Implemented visibility rules in the schema to ensure each role (EMPLOYEE, MANAGER, HR_ADMIN) can only see permitted kudos.
  
- **Extensibility**:  
  Added placeholders for future features such as `Reaction` type and manager/team notifications in `kudoReceived` subscription.

- **Real-time updates**:  
  Used GraphQL subscriptions over WebSockets to notify users when they receive a kudo.

- **Schema clarity**:  
  Each type, field, and enum in the schema is documented to make onboarding easier for new developers.

  ## Implemented Features

- GraphQL API with Queries, Mutations, and Subscriptions.
- Role-based permissions for `kudosFeed` and `kudo` queries.
- In-memory data store for users, teams, and kudos (for demo purposes).
- `sendKudo` mutation with support for emojis, tags, and visibility settings.
- Real-time subscription (`kudoReceived`) that notifies the receiver when they get a kudo.
- Basic token-based authentication for both HTTP and WebSocket connections.

## TODO / Future Enhancements

- **Database integration**: Replace in-memory arrays with a persistent DB (e.g., PostgreSQL, MongoDB).
- **Reaction feature**: Allow users to add emoji reactions to existing kudos.
- **Pagination improvements**: Use cursor-based pagination for better scalability.
- **Advanced notifications**: Notify managers when someone in their team receives a kudo.
- **Authentication/Authorization**: Replace basic header token with JWT or OAuth.
- **Unit tests**: Add Jest test suite for queries, mutations, and subscriptions.