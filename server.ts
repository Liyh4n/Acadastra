import express from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();

// Health check endpoint for Cloud Run and monitoring probes
app.get('/health', (_req, res) => {
  res.status(200).send('OK');
});

const distPath = path.join(__dirname, 'dist');
const indexHtmlPath = path.join(distPath, 'index.html');
const isDev =
  process.env.npm_lifecycle_event === 'dev' ||
  (process.env.NODE_ENV === 'development' && !fs.existsSync(indexHtmlPath));

if (!isDev && fs.existsSync(indexHtmlPath)) {
  app.use(express.static(distPath));
  app.get('*', (_req, res) => {
    res.sendFile(indexHtmlPath);
  });
} else if (isDev) {
  import('vite')
    .then(({ createServer }) => {
      return createServer({
        server: { middlewareMode: true },
        appType: 'spa',
      });
    })
    .then((vite) => {
      app.use(vite.middlewares);
    })
    .catch((err) => {
      console.warn('Vite dev middleware could not be loaded:', err);
      if (fs.existsSync(indexHtmlPath)) {
        app.use(express.static(distPath));
        app.get('*', (_req, res) => res.sendFile(indexHtmlPath));
      }
    });
} else {
  if (fs.existsSync(distPath)) {
    app.use(express.static(distPath));
  }
  app.get('*', (_req, res) => {
    if (fs.existsSync(indexHtmlPath)) {
      res.sendFile(indexHtmlPath);
    } else {
      res.send(
        '<!DOCTYPE html><html><head><title>Acadastra</title></head><body><div id="root">Acadastra is loading...</div></body></html>'
      );
    }
  });
}

const PORT = Number(process.env.PORT) || 3000;

const server = app.listen(PORT, '0.0.0.0', () => {
  console.log(`Acadastra server listening on 0.0.0.0:${PORT}`);
});

server.on('error', (err: Error) => {
  console.error(`Server error on port ${PORT}:`, err);
});

export default app;
