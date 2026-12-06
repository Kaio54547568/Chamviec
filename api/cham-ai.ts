import { applyApiCors } from '../src/server/database.ts';
import { processChamAiChat, type ChamAiPersona } from '../src/server/chamAiService.ts';

function resolvePersona(req: any, rawPersona: unknown): ChamAiPersona {
  if (rawPersona === 'co_phuong') return 'co_phuong';
  if (rawPersona === 'cham_ai') return 'cham_ai';
  const url = String(req?.url || '');
  if (url.includes('phuong-chat')) return 'co_phuong';
  return 'cham_ai';
}

// Vercel Serverless Function handler for non-streaming CHẠM AI chat
export default async function handler(req: any, res: any) {
  res.setHeader('Cache-Control', 'no-store');
  if (applyApiCors(req, res)) {
    return;
  }

  if (req.method !== 'POST') {
    return res.status(405).json({
      success: false,
      error: 'METHOD_NOT_ALLOWED',
      errorMessage: 'Chỉ chấp nhận phương thức POST',
      canRetry: false,
    });
  }

  const abortController = new AbortController();
  const handleDisconnect = () => {
    if (!res.writableEnded) {
      abortController.abort();
    }
  };
  res.on?.('close', handleDisconnect);
  req.on?.('aborted', () => abortController.abort());

  try {
    const body = typeof req.body === 'string' ? JSON.parse(req.body) : req.body || {};
    const { message, language, profile, currentContext, chatHistory } = body;
    const persona = resolvePersona(req, body.persona);
    const mode = body.mode === 'curated' ? 'curated' : 'auto';

    const result = await processChamAiChat({
      message,
      language: language === 'en' ? 'en' : 'vi',
      persona,
      mode,
      profile,
      currentContext,
      chatHistory,
      signal: abortController.signal,
    });

    if (abortController.signal.aborted || res.writableEnded) {
      return;
    }

    if (!result.success) {
      let statusCode = 500;
      if (result.error === 'EMPTY_MESSAGE') statusCode = 400;
      else if (result.error === 'MISSING_API_KEY' || result.error === 'AI_OVERLOADED_503') statusCode = 503;
      else if (result.error === 'RATE_LIMIT') statusCode = 429;
      else if (result.error === 'AUTH_ERROR') statusCode = 403;
      else if (result.error === 'TIMEOUT') statusCode = 504;
      else if (result.error === 'ABORTED') statusCode = 499;
      return res.status(statusCode).json(result);
    }

    return res.status(200).json(result);
  } catch (error: any) {
    if (error?.status === 401) {
      return res.status(401).json({ success: false, message: 'Vui lòng đăng nhập.' });
    }
    if (abortController.signal.aborted || res.writableEnded) {
      return;
    }
    console.error('Unhandled serverless error in /api/cham-ai:', error?.message || error);
    return res.status(500).json({
      success: false,
      error: 'SERVER_EXCEPTION',
      errorMessage: 'Đã có sự cố bất ngờ trong quá trình xử lý yêu cầu.',
      canRetry: true,
    });
  } finally {
    res.off?.('close', handleDisconnect);
  }
}
