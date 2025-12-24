// src/express.d.ts
import { Request } from 'express';

declare global {
  namespace Express {
    interface Request {
      user?: any; // You can be more specific, e.g. `user?: { email: string; sub: string; group: string; }`
    }
  }
}
