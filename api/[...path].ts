import type { Request, Response } from 'express';
import { createApp } from '../server.js';

const appPromise = createApp();
// Keep the rejection from crashing the function; each request reports it instead.
appPromise.catch(() => {});

export default async function handler(req: Request, res: Response) {
  let app;
  try {
    app = await appPromise;
  } catch (err: any) {
    // A missing setting (JWT_SECRET, Supabase keys) used to surface as Vercel's plain-text
    // "A server error has occurred", which the app could not read. Say what is wrong instead.
    console.error('[API] Server failed to start:', err?.message || err);
    res.status(503).setHeader('Content-Type', 'application/json');
    res.end(JSON.stringify({
      status: 'error',
      error: `The server is not set up yet: ${err?.message || 'startup failed'}. See docs/DEPLOY.md, step 3.`,
    }));
    return;
  }
  return app(req, res);
}
