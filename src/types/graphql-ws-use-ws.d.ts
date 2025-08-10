declare module 'graphql-ws/use/ws' {
    export function useServer(options: any, wsServer: any): { dispose(): Promise<void> };
  }