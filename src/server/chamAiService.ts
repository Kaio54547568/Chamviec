/**
 * Public server service façade for CHẠM AI.
 *
 * All streaming (`streamChamAiChat`), non-streaming (`processChamAiChat`), and
 * `PhuongAssistantModal` (`persona: 'co_phuong'`) requests flow through the
 * single shared pipeline in `src/server/chamAiPipeline.ts` so intent,
 * history normalization, retrieval, persona, trust-boundary safety, and
 * fallback rules never diverge.
 */

export {
  CATALOG_META_TIMEOUT_MS,
  CATALOG_REFRESH_TTL_MS,
  CHAM_AI_PRESETS,
  HISTORY_MAX_CHARS,
  HISTORY_MAX_MESSAGES,
  MESSAGE_MAX_CHARS,
  OVERALL_FAILOVER_BUDGET_MS,
  PER_MODEL_TIMEOUT_MS,
  buildDynamicGroundingContext,
  buildGroundedFallbackReply,
  buildThinkingConfigForModel,
  classifyChatIntent,
  detectPromptInjection,
  ensureServerGroundingData,
  extractStudentScore,
  formatModelDiagnostic,
  formatThptScoreGapHint,
  getActiveChamAiProvider,
  getChamAiModelChain,
  getGeminiApiKey,
  getGeminiClient,
  getLabCatalogSummaries,
  isThinkingConfigArgumentError,
  normalizeChatHistory,
  prepareChatTurn,
  processChamAiChat,
  resetCatalogRefreshStateForTest,
  retrieveGrounding,
  setChamAiProviderForTest,
  streamChamAiChat,
} from './chamAiPipeline.ts';

export type {
  ChamAiChatMessage,
  ChamAiModelProvider,
  ChamAiProviderRequest,
  ChamAiResponseResult,
  IntentClassification,
  LabGroundSummary,
  NormalizedHistoryResult,
  PreparedChatTurn,
  ProcessChamAiParams,
  RetrievedGrounding,
  StreamChamAiOptions,
} from './chamAiPipeline.ts';

export type {
  ChamAiIntent,
  ChamAiLanguage,
  ChamAiPersona,
  ChamAiPreset,
  PresetDeliveryMode,
  PresetSuggestedAction,
} from './chamAiPresets.ts';

import {
  buildGroundedFallbackReply,
  prepareChatTurn,
  type ProcessChamAiParams,
} from './chamAiPipeline.ts';

/**
 * Backward-compatible grounded curated response helper powered by the shared pipeline.
 * Never returns hardcoded cutoffs, tuition, salaries, or rigid 4-section essays.
 */
export async function searchCuratedDatabase(
  query: string,
  profile?: Record<string, any>,
  options?: Pick<ProcessChamAiParams, 'language' | 'persona' | 'chatHistory' | 'currentContext'>,
): Promise<string> {
  const turn = await prepareChatTurn({
    message: query,
    profile,
    language: options?.language,
    persona: options?.persona,
    chatHistory: options?.chatHistory,
    currentContext: options?.currentContext,
  });

  if (!turn.valid) {
    return turn.validationError?.errorMessage || '';
  }

  return buildGroundedFallbackReply(turn);
}
