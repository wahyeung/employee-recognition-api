// src/data.ts
// Just using in-memory arrays for this OA demo instead of a real DB.

export const teams = [
  { id: '1', name: 'Engineering' },
  { id: '2', name: 'Product' },
];

export const users = [
  { id: '101', name: 'Alice',   email: 'alice@example.com',   teamId: '1', role: 'MANAGER'  },
  { id: '102', name: 'Bob',     email: 'bob@example.com',     teamId: '1', role: 'EMPLOYEE' },
  { id: '103', name: 'Charlie', email: 'charlie@example.com', teamId: '1', role: 'EMPLOYEE' },
  { id: '201', name: 'Diana',   email: 'diana@example.com',   teamId: '2', role: 'HR_ADMIN' },
];

// createdAt is just set when the server starts — good enough for a demo
export let kudos = [
  {
    id: 'k1',
    senderId: '102',    // Bob
    receiverId: '101',  // Alice
    message: 'Thanks for the great mentorship on the new feature!',
    emojis: ['🙏', '🚀'],
    tags: ['mentorship', 'leadership'],
    visibility: 'PUBLIC',
    createdAt: new Date().toISOString(),
  },
  {
    id: 'k2',
    senderId: '101',    // Alice
    receiverId: '201',  // Diana
    message: 'Private HR matter.',
    emojis: ['confidential'],
    tags: [],
    visibility: 'PRIVATE',
    createdAt: new Date().toISOString(),
  },
  {
    id: 'k3',
    senderId: '103',    // Charlie
    receiverId: '102',  // Bob
    message: 'This is anonymous feedback on project delivery.',
    emojis: ['🤫'],
    tags: ['feedback'],
    visibility: 'ANONYMOUS',
    createdAt: new Date().toISOString(),
  },
];