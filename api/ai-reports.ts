import { applyApiCors, authenticatedUser, database } from '../src/server/database.ts';
import type { AiReportReason, AiReportReceipt } from '../src/types/index.ts';

const VALID_REASONS = new Set<AiReportReason>(['inaccurate', 'inappropriate', 'unsafe', 'other']);
const MAX_NOTE_LENGTH = 500;
const MAX_EXCERPT_LENGTH = 600;
const MAX_MESSAGE_ID_LENGTH = 120;
const MAX_CONTEXT_TAB_LENGTH = 64;

const RATE_LIMIT_WINDOW_MS = 10 * 60 * 1000; // 10 minutes
const RATE_LIMIT_MAX_REQUESTS = 10;

const ipSubmissionTimestamps = new Map<string, number[]>();

type DbFactory = () => ReturnType<typeof database>;
type AuthCheck = typeof authenticatedUser;

let testDbFactory: DbFactory | null = null;
let testAuthCheck: AuthCheck | null = null;

export function setAiReportsTestHooks(hooks: {
  dbFactory?: DbFactory | null;
  authCheck?: AuthCheck | null;
}): void {
  if (hooks.dbFactory !== undefined) testDbFactory = hooks.dbFactory;
  if (hooks.authCheck !== undefined) testAuthCheck = hooks.authCheck;
}

export function resetAiReportRateLimitForTest(): void {
  ipSubmissionTimestamps.clear();
}

function getClientKey(req: any): string {
  const forwarded = req?.headers?.['x-forwarded-for'] || req?.headers?.['X-Forwarded-For'];
  const raw = Array.isArray(forwarded) ? forwarded[0] : forwarded;
  if (typeof raw === 'string' && raw.trim()) {
    return raw.split(',')[0].trim();
  }
  const realIp = req?.headers?.['x-real-ip'] || req?.socket?.remoteAddress || req?.ip;
  return typeof realIp === 'string' && realIp.trim() ? realIp.trim() : 'unknown';
}

function checkRateLimit(clientKey: string, now = Date.now()): boolean {
  const windowStart = now - RATE_LIMIT_WINDOW_MS;
  const recent = (ipSubmissionTimestamps.get(clientKey) || []).filter((ts) => ts > windowStart);
  if (recent.length >= RATE_LIMIT_MAX_REQUESTS) {
    ipSubmissionTimestamps.set(clientKey, recent);
    return false;
  }
  recent.push(now);
  ipSubmissionTimestamps.set(clientKey, recent);

  // Opportunistic cleanup to keep memory bounded
  if (ipSubmissionTimestamps.size > 1000) {
    for (const [key, list] of ipSubmissionTimestamps.entries()) {
      const alive = list.filter((ts) => ts > windowStart);
      if (alive.length === 0) ipSubmissionTimestamps.delete(key);
      else ipSubmissionTimestamps.set(key, alive);
    }
  }
  return true;
}

function stripControlChars(str: string): string {
  return str.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '').trim();
}

export function normalizeReportReason(raw: unknown): AiReportReason | null {
  if (typeof raw !== 'string') return null;
  const cleaned = raw.trim().toLowerCase();
  if (cleaned === 'unsafe_for_students') return 'unsafe';
  if (VALID_REASONS.has(cleaned as AiReportReason)) {
    return cleaned as AiReportReason;
  }
  return null;
}

export interface ValidatedAiReportPayload {
  messageId: string;
  reason: AiReportReason;
  note: string | null;
  assistantExcerpt: string;
  language: 'vi' | 'en';
  contextTab: string | null;
}

export function validateAiReportPayload(
  rawBody: any,
): { data?: ValidatedAiReportPayload; error?: string } {
  if (!rawBody || typeof rawBody !== 'object' || Array.isArray(rawBody)) {
    return { error: 'Dữ liệu báo cáo không hợp lệ.' };
  }

  const messageId =
    typeof rawBody.messageId === 'string' ? stripControlChars(rawBody.messageId) : '';
  if (!messageId || messageId.length > MAX_MESSAGE_ID_LENGTH) {
    return { error: 'Thiếu mã tin nhắn hợp lệ để báo cáo.' };
  }

  const reason = normalizeReportReason(rawBody.reason);
  if (!reason) {
    return { error: 'Lý do báo cáo không hợp lệ.' };
  }

  let note: string | null = null;
  if (rawBody.note !== undefined && rawBody.note !== null) {
    if (typeof rawBody.note !== 'string') {
      return { error: 'Ghi chú báo cáo phải là văn bản.' };
    }
    const cleanedNote = stripControlChars(rawBody.note);
    if (cleanedNote.length > MAX_NOTE_LENGTH) {
      return { error: `Ghi chú báo cáo tối đa ${MAX_NOTE_LENGTH} ký tự.` };
    }
    note = cleanedNote || null;
  }

  const rawExcerpt =
    typeof rawBody.assistantExcerpt === 'string'
      ? rawBody.assistantExcerpt
      : typeof rawBody.messageExcerpt === 'string'
        ? rawBody.messageExcerpt
        : '';
  const assistantExcerpt = stripControlChars(rawExcerpt).slice(0, MAX_EXCERPT_LENGTH);

  const language: 'vi' | 'en' = rawBody.language === 'en' ? 'en' : 'vi';

  let contextTab: string | null = null;
  if (typeof rawBody.contextTab === 'string') {
    const cleanedTab = stripControlChars(rawBody.contextTab).slice(0, MAX_CONTEXT_TAB_LENGTH);
    contextTab = cleanedTab || null;
  }

  return {
    data: {
      messageId,
      reason,
      note,
      assistantExcerpt,
      language,
      contextTab,
    },
  };
}

function parseJsonBody(req: any): any {
  if (typeof req.body === 'string') {
    return JSON.parse(req.body);
  }
  return req.body || {};
}

export default async function handler(req: any, res: any) {
  res.setHeader('Cache-Control', 'no-store');
  if (applyApiCors(req, res)) {
    return;
  }

  if (req.method === 'GET') {
    try {
      const authFn = testAuthCheck || authenticatedUser;
      await authFn(req, true);
    } catch (err: any) {
      const status = err?.status || 503;
      return res.status(status).json({
        success: false,
        code: status === 401 ? 'UNAUTHORIZED' : status === 403 ? 'FORBIDDEN' : 'REPORT_STORE_UNAVAILABLE',
        message: err?.message || 'Cần quyền quản trị để xem danh sách báo cáo AI.',
      });
    }

    try {
      const db = (testDbFactory || database)();
      const rawLimit = Number(req.query?.limit ?? 50);
      const limit = Number.isFinite(rawLimit) ? Math.min(Math.max(Math.trunc(rawLimit), 1), 200) : 50;
      const { data, error } = await db
        .from('ai_reports')
        .select('id, message_id, reason, note, assistant_excerpt, language, context_tab, created_at')
        .order('created_at', { ascending: false })
        .limit(limit);

      if (error) {
        console.error('[api/ai-reports] GET query failed:', { code: error.code });
        return res.status(503).json({
          success: false,
          code: 'REPORT_STORE_UNAVAILABLE',
          message: 'Bảng lưu báo cáo AI chưa sẵn sàng trên cơ sở dữ liệu.',
        });
      }

      return res.status(200).json({
        success: true,
        data: data || [],
      });
    } catch (err: any) {
      console.error('[api/ai-reports] GET unavailable:', { code: err?.code });
      return res.status(503).json({
        success: false,
        code: 'REPORT_STORE_UNAVAILABLE',
        message: 'Máy chủ chưa kết nối được kho lưu trữ báo cáo AI.',
      });
    }
  }

  if (req.method !== 'POST') {
    return res.status(405).json({
      success: false,
      delivered: false,
      code: 'METHOD_NOT_ALLOWED',
      message: 'Chỉ hỗ trợ phương thức POST và GET.',
    } satisfies AiReportReceipt);
  }

  let parsedBody: any;
  try {
    parsedBody = parseJsonBody(req);
  } catch {
    return res.status(400).json({
      success: false,
      delivered: false,
      code: 'INVALID_JSON',
      message: 'Nội dung JSON không hợp lệ.',
    } satisfies AiReportReceipt);
  }

  const validation = validateAiReportPayload(parsedBody);
  if (!validation.data) {
    return res.status(400).json({
      success: false,
      delivered: false,
      code: 'VALIDATION_ERROR',
      message: validation.error || 'Dữ liệu báo cáo chưa hợp lệ.',
    } satisfies AiReportReceipt);
  }

  const clientKey = getClientKey(req);
  if (!checkRateLimit(clientKey)) {
    return res.status(429).json({
      success: false,
      delivered: false,
      code: 'RATE_LIMITED',
      message:
        validation.data.language === 'en'
          ? 'Too many reports sent recently. Please wait a few minutes before trying again.'
          : 'Bạn đã gửi nhiều báo cáo trong thời gian ngắn. Vui lòng thử lại sau ít phút.',
    } satisfies AiReportReceipt);
  }

  // Persist strictly minimal non-PII fields; NEVER fake server receipt on failure
  try {
    const db = (testDbFactory || database)();
    const { data, error } = await db
      .from('ai_reports')
      .insert({
        message_id: validation.data.messageId,
        reason: validation.data.reason,
        note: validation.data.note,
        assistant_excerpt: validation.data.assistantExcerpt,
        language: validation.data.language,
        context_tab: validation.data.contextTab,
      })
      .select('id, created_at')
      .single();

    if (error || !data?.id) {
      console.error('[api/ai-reports] POST insert failed:', { code: error?.code });
      return res.status(503).json({
        success: false,
        delivered: false,
        code: 'REPORT_STORE_UNAVAILABLE',
        message:
          validation.data.language === 'en'
            ? 'Report storage is currently unavailable on the server. Your report was kept locally so you can retry later.'
            : 'Chưa gửi được tới máy chủ lưu báo cáo lúc này — báo cáo đã được lưu nháp trên máy để thử gửi lại.',
      } satisfies AiReportReceipt);
    }

    return res.status(201).json({
      success: true,
      delivered: true,
      reportId: String(data.id),
      receivedAt: String(data.created_at || new Date().toISOString()),
      message:
        validation.data.language === 'en'
          ? 'Report sent to the CHẠM VIỆC team — Thank you!'
          : 'Đã gửi báo cáo tới đội ngũ CHẠM VIỆC — Cảm ơn bạn!',
    } satisfies AiReportReceipt);
  } catch (err: any) {
    console.error('[api/ai-reports] Store unavailable:', { code: err?.code });
    return res.status(503).json({
      success: false,
      delivered: false,
      code: 'REPORT_STORE_UNAVAILABLE',
      message:
        validation.data.language === 'en'
          ? 'Report storage is currently unavailable on the server. Your report was kept locally so you can retry later.'
          : 'Chưa gửi được tới máy chủ lưu báo cáo lúc này — báo cáo đã được lưu nháp trên máy để thử gửi lại.',
    } satisfies AiReportReceipt);
  }
}
