import express from 'express';
import path from 'node:path';
import dotenv from 'dotenv';
import { createApi } from './backend/addim-api';

dotenv.config();

async function startServer() {
  const app = createApi();
  const port = 3000;

  if (process.env.NODE_ENV !== 'production') {
    const { createServer } = await import('vite');
    const vite = await createServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const dist = path.resolve('dist');
    app.use(express.static(dist));
    app.get('*', (_req, res) => res.sendFile(path.join(dist, 'index.html')));
  }
  app.listen(port, '0.0.0.0', () => console.info(`ADDIM listening on port ${port}`));
}

void startServer().catch(() => {
  console.error('ADDIM server startup failed.');
  process.exitCode = 1;
});
