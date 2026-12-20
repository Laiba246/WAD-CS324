// Vercel catch-all serverless entry point for every /api/* endpoint.
// Express receives the original request path, so its existing routers work unchanged.
import app from '../server/src/app.js';
export default app;
