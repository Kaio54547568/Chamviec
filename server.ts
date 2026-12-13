import accountHandler from './api/account.ts';
import aiReportsHandler from './api/ai-reports.ts';
import chamAiHandler from './api/cham-ai.ts';
import chamAiStreamHandler from './api/cham-ai-stream.ts';
import { coachRouteHandler } from './src/server/coachEndpoint.ts';
import { batchesHandler, quotaHandler, attemptsHandler, registerHandler } from './src/server/persistentHandlers.ts';
import { enterpriseAdminHandler, grantCreditHandler, eieHandler } from './src/server/persistentHandlers.ts';
import express from 'express';
import { createServer as createViteServer } from 'vite';
import path from 'path';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

dotenv.config();
dotenv.config({ path: path.resolve(__dirname, '.env') });
dotenv.config({ path: path.resolve(process.cwd(), '.env') });

const app = express();
const PORT = process.env.PORT || 3000;

// CORS configuration (crucial for cross-origin preview, iframes, mobile clients, and Vercel)
app.use((req, res, next) => {
  res.header('Access-Control-Allow-Origin', '*');
  res.header('Access-Control-Allow-Methods', 'GET, POST, OPTIONS, PUT, PATCH, DELETE');
  res.header('Access-Control-Allow-Headers', 'Origin, X-Requested-With, Content-Type, Accept, Authorization, X-Admin-Token, X-Cloud-Workspace-Token');
  if (req.method === 'OPTIONS') {
    return res.sendStatus(204);
  }
  next();
});

// Dedicated 12 KB JSON body limit for Đom đóm LUMI / Trợ lý AI đồng hành thử nghề coach endpoint
app.post(
  '/api/cham-viec/coach',
  express.json({ limit: '12kb' }),
  (err: any, _req: any, res: any, next: any) => {
    if (!err) return next();
    if (err.type === 'entity.too.large' || err.status === 413) {
      return res.status(413).json({
        ok: false,
        error: 'PAYLOAD_TOO_LARGE',
        message: 'Dữ liệu gửi lên vượt quá giới hạn 12 KB.',
      });
    }
    return res.status(400).json({
      ok: false,
      error: 'INVALID_JSON',
      message: 'Dữ liệu JSON không hợp lệ.',
    });
  },
  coachRouteHandler
);

app.use(express.json({ limit: '1mb' }));

// Unified AI assistant endpoints (powered by the single shared pipeline in chamAiPipeline.ts)
app.all('/api/cham-ai/stream', chamAiStreamHandler);
app.all(['/api/cham-ai', '/api/cham-ai/chat'], chamAiHandler);
app.all('/api/phuong-chat', (req, res) => {
  if (req.body && typeof req.body === 'object' && !req.body.persona) {
    req.body.persona = 'co_phuong';
  }
  return chamAiHandler(req, res);
});

// Honest AI report ingestion (POST) & admin retrieval (GET)
app.all('/api/ai-reports', aiReportsHandler);

app.all('/api/account', accountHandler);
app.all('/api/cloud-state', async (req, res, next) => {
  try {
    const mod = await import('./src/server/cloudStateHandler.ts');
    return await mod.default(req as any, res as any);
  } catch (err) {
    next(err);
  }
});
app.get('/api/test-quota', quotaHandler);
app.post('/api/test-attempts', attemptsHandler);
app.post('/api/test-quota/grant-credit', grantCreditHandler);
app.get('/api/enterprise/batches', batchesHandler);
app.post('/api/enterprise/register', registerHandler);
app.get('/api/enterprise/registrations', enterpriseAdminHandler);
app.patch('/api/enterprise/registrations/:code/status', enterpriseAdminHandler);
app.post('/api/eie/register-english-account', eieHandler);
app.get('/api/eie/registrations-count', eieHandler);

async function startServer() {
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    app.use(express.static(path.join(__dirname, 'dist')));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(__dirname, 'dist', 'index.html'));
    });
  }

  const portNumber = Number(PORT) || 3000;
  app.listen(portNumber, '0.0.0.0', () => {
    console.log(`Server running on http://0.0.0.0:${portNumber}`);
  });
}

startServer();
