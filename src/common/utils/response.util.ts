import { randomUUID } from 'crypto';

export function formatResponse<T>(data: T, extraMeta: Record<string, any> = {}) {
  return {
    data,
    meta: {
      requestId: randomUUID(),
      timestamp: new Date().toISOString(),
      ...extraMeta,
    },
  };
}
