import { applyApiCors } from '../src/server/database.ts';
import { streamChamAiChat, type ChamAiPersona } from '../src/server/chamAiService.ts';

function resolvePersona(req: any, rawPersona: unknown): ChamAiPersona {
  if (rawPersona === 'co_phuong') return 'co_phuong';
  if (rawPersona === 'cham_ai') return 'cham_ai';
  const url = String(req?.url || '');
  if (url.includes('phuong-chat')) return 'co_phuong';
  return 'cham_ai';
}

// Vercel Serverless Function handler for UTF-8 SSE streaming
export default async function handler(req: any, res: any) {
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

  let body: any;
  try {
    body = typeof req.body === 'string' ? JSON.parse(req.body) : req.body || {};
  } catch {
    return res.status(400).json({
      success: false,
      error: 'INVALID_JSON',
      errorMessage: 'Nội dung yêu cầu không hợp lệ.',
      canRetry: false,
    });
  }

  const { message, language, profile, currentContext, chatHistory } = body;
  const lang = language === 'en' ? 'en' : 'vi';
  const persona = resolvePersona(req, body.persona);
  const mode = body.mode === 'curated' ? 'curated' : 'auto';

  if (!message || typeof message !== 'string' || !message.trim()) {
    return res.status(400).json({
      success: false,
      error: 'EMPTY_MESSAGE',
      errorMessage: lang === 'en' ? 'Message cannot be empty.' : 'Tin nhắn không được để trống.',
      canRetry: false,
    });
  }

  res.setHeader('Content-Type', 'text/event-stream; charset=utf-8');
  res.setHeader('Cache-Control', 'no-cache, no-transform');
  res.setHeader('Connection', 'keep-alive');
  res.setHeader('X-Accel-Buffering', 'no');
  res.flushHeaders?.();

  const abortController = new AbortController();
  let ended = false;
  let emittedChunk = false;

  const safeWrite = (payload: Record<string, unknown>) => {
    if (ended || abortController.signal.aborted || res.writableEnded) return;
    res.write(`data: ${JSON.stringify(payload)}\n\n`);
  };

  const safeEnd = () => {
    if (ended || res.writableEnded) return;
    ended = true;
    res.end();
  };

  const handleDisconnect = () => {
    if (!ended && !res.writableEnded) {
      abortController.abort();
    }
  };
  res.on?.('close', handleDisconnect);
  req.on?.('aborted', () => abortController.abort());

  try {
    await streamChamAiChat({
      message,
      language: lang,
      persona,
      mode,
      profile,
      currentContext,
      chatHistory,
      signal: abortController.signal,
      onStart: (info) => {
        safeWrite({ type: 'start', ...info });
      },
      onChunk: (chunkText) => {
        emittedChunk = true;
        safeWrite({ type: 'chunk', text: chunkText });
      },
      onError: (errData) => {
        if (!emittedChunk) {
          safeWrite({ type: 'error', ...errData });
        }
        safeEnd();
      },
      onDone: (summary) => {
        safeWrite({ type: 'done', ...summary });
        safeEnd();
      },
    });
  } catch (error: any) {
    if (!abortController.signal.aborted && !ended && !emittedChunk) {
      console.error('Unhandled serverless streaming error:', error?.message || error);
      safeWrite({
        type: 'error',
        error: 'AI_OVERLOADED_503',
        errorMessage:
          lang === 'en'
            ? 'AI is currently busy. Please try again in a few moments.'
            : 'AI đang bận, em vui lòng thử lại sau ít phút.',
        canRetry: true,
      });
    }
  } finally {
    res.off?.('close', handleDisconnect);
    safeEnd();
  }
}
