import { authenticatedUser } from './database.ts';
import { handleCoach } from './ChamViecCoach.mjs';

const MAX_BODY_BYTES = 12 * 1024;
const WINDOW_MS = 60_000;
const MAX_REQUESTS_PER_WINDOW = 45;
const MAX_GEMINI_PER_WINDOW = 15;

const requestBuckets = new Map<string, { all: number[]; gemini: number[] }>();

function getClientIp(req: any): string {
  const xff = req.headers?.['x-forwarded-for'];
  if (typeof xff === 'string' && xff.trim()) {
    return xff.split(',')[0].trim();
  }
  return String(req.socket?.remoteAddress || req.ip || 'unknown');
}

function checkRateLimit(key: string, isGemini: boolean): boolean {
  const now = Date.now();
  const entry = requestBuckets.get(key) || { all: [], gemini: [] };
  entry.all = entry.all.filter((ts) => now - ts < WINDOW_MS);
  entry.gemini = entry.gemini.filter((ts) => now - ts < WINDOW_MS);

  if (entry.all.length >= MAX_REQUESTS_PER_WINDOW) {
    requestBuckets.set(key, entry);
    return false;
  }
  if (isGemini && entry.gemini.length >= MAX_GEMINI_PER_WINDOW) {
    requestBuckets.set(key, entry);
    return false;
  }

  entry.all.push(now);
  if (isGemini) entry.gemini.push(now);
  requestBuckets.set(key, entry);
  return true;
}

export async function coachRouteHandler(req: any, res: any) {
  res.setHeader('Cache-Control', 'no-store');
  if (req.method === 'OPTIONS') return res.status(204).end();
  if (req.method !== 'POST') {
    return res.status(405).json({
      ok: false,
      error: 'METHOD_NOT_ALLOWED',
      message: 'Chỉ chấp nhận phương thức POST.',
    });
  }

  const contentLength = Number(req.headers?.['content-length'] || 0);
  if (Number.isFinite(contentLength) && contentLength > MAX_BODY_BYTES) {
    return res.status(413).json({
      ok: false,
      error: 'PAYLOAD_TOO_LARGE',
      message: 'Dữ liệu gửi lên vượt quá giới hạn 12 KB.',
    });
  }

  let body: any = req.body;
  if (typeof body === 'string') {
    if (Buffer.byteLength(body, 'utf8') > MAX_BODY_BYTES) {
      return res.status(413).json({
        ok: false,
        error: 'PAYLOAD_TOO_LARGE',
        message: 'Dữ liệu gửi lên vượt quá giới hạn 12 KB.',
      });
    }
    try {
      body = JSON.parse(body);
    } catch {
      return res.status(400).json({
        ok: false,
        error: 'INVALID_JSON',
        message: 'Định dạng JSON không hợp lệ.',
      });
    }
  } else if (body && typeof body === 'object') {
    if (Buffer.byteLength(JSON.stringify(body), 'utf8') > MAX_BODY_BYTES) {
      return res.status(413).json({
        ok: false,
        error: 'PAYLOAD_TOO_LARGE',
        message: 'Dữ liệu gửi lên vượt quá giới hạn 12 KB.',
      });
    }
  }

  // Respect existing app auth when Bearer token is provided; allow guest access when absent
  let actorKey = `ip:${getClientIp(req)}`;
  const authHeader = String(req.headers?.authorization || '').trim();
  if (authHeader) {
    try {
      const user = await authenticatedUser(req, false);
      actorKey = `user:${user.id}`;
    } catch (authErr: any) {
      return res.status(authErr?.status || 401).json({
        ok: false,
        error: 'UNAUTHORIZED',
        message: authErr?.message || 'Phiên đăng nhập không hợp lệ.',
      });
    }
  }

  const wantsGemini = body?.useGemini === true;
  if (!checkRateLimit(actorKey, wantsGemini)) {
    return res.status(429).json({
      ok: false,
      error: 'RATE_LIMIT_EXCEEDED',
      message: 'Em gửi quá nhiều yêu cầu liên tục. Vui lòng đợi một chút rồi thử lại nhé.',
    });
  }

  try {
    const result = await handleCoach(body);
    return res.status(result.status).json(result.body);
  } catch (err) {
    console.error('[cham-viec/coach] Unhandled error:', err);
    return res.status(500).json({
      ok: false,
      error: 'INTERNAL_ERROR',
      message: 'Hệ thống đang bận, em vui lòng thử lại sau ít phút.',
    });
  }
}
