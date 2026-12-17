import 'dotenv/config';
import express from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { handleAgentChat } from './src/server/agentChatHandler';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function startServer() {
  const app = express();
  const port = Number(process.env.PORT) || 3000;

  app.use(express.json({ limit: '100kb' }));

  app.get('/api/health', (_req, res) => {
    res.json({ ok: true });
  });

  app.post('/api/agent-chat', async (req, res) => {
    const result = await handleAgentChat(req.body);
    res.status(result.status).json(result.data);
  });

  const isRunningSourceTs = path.basename(__filename) === 'server.ts';
  const useViteDevMiddleware = isRunningSourceTs && process.env.NODE_ENV !== 'production';

  if (useViteDevMiddleware) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path2SafeResolve(__dirname, 'dist');
    const distIndex = path.join(distDir, 'index.html');
    let pendingBuild: Promise<void> | null = null;

    if (!fs.existsSync(distIndex)) {
      pendingBuild = (async () => {
        const { build } = await import('vite');
        await build();
      })();
    }

    app.use(async (req, res, next) => {
      if (req.path.startsWith('/api/')) {
        next();
        return;
      }
      if (pendingBuild) {
        try {
          await pendingBuild;
        } finally {
          pendingBuild = null;
        }
      }
      next();
    });

    app.use(
      express.static(distDir, {
        etag: true,
        maxAge: '7d',
        setHeaders(res, filePath) {
          if (filePath.includes(`${path.sep}assets${path.sep}`)) {
            res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
          } else if (filePath.endsWith('.html')) {
            res.setHeader('Cache-Control', 'no-cache');
          } else if (/\.(jpg|jpeg|png|webp|svg|ico)$/i.test(filePath)) {
            res.setHeader('Cache-Control', 'public, max-age=2592000, stale-while-revalidate=86400');
          }
        },
      })
    );
    app.get('*', (req, res) => {
      if (req.path.startsWith('/api/')) {
        res.status(404).json({ error: 'API route not found' });
        return;
      }
      if (!fs.existsSync(distIndex)) {
        res.status(503).send('Application build is still preparing. Please refresh in a moment.');
        return;
      }
      res.setHeader('Cache-Control', 'no-cache');
      res.sendFile(distIndex);
    });
  }

  app.listen(port, '0.0.0.0', () => {
    console.log(`Pak Macron server running on http://0.0.0.0:${port}`);
  });
}

function path2SafeResolve(base: string, segment: string): string {
  return path.resolve(base, segment);
}

void startServer();
