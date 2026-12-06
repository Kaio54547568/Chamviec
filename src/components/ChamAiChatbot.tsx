import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowRight,
  Building2,
  CheckCircle2,
  Compass,
  Eye,
  EyeOff,
  Flag,
  HelpCircle,
  Loader2,
  Maximize2,
  Minimize2,
  RotateCcw,
  Send,
  ShieldCheck,
  Sparkles,
  Trash2,
  X,
} from 'lucide-react';
import { authFetch } from '../utils/authSession';
import { useLanguage } from '../i18n/LanguageContext';
import { CoachProgress, StudentProfile } from '../types';

interface ChamAiChatbotProps {
  isOpen: boolean;
  onClose: () => void;
  onOpen: () => void;
  profile: StudentProfile;
  userId?: string | null;
  onSyncCoachProgress?: (progress: CoachProgress | null) => void;
  onOpenEnterpriseVisits?: () => void;
  currentContext: string;
  initialPrompt?: string | null;
  onClearInitialPrompt?: () => void;
}

interface CareerOption {
  id: string;
  title: string;
  group: string;
  shortDesc: string;
}

interface CoachOptions {
  careers: CareerOption[];
  motives: string[];
  barriers: string[];
  feelings: string[];
}

interface CompareCard {
  careerId: string;
  careerTitle: string;
  taskTitle: string;
  chosenOption: string;
  feedback: string;
  feeling: string;
  completedAt: string;
}

interface ActiveTaskPayload {
  career: { id: string; title: string; group: string };
  taskTitle: string;
  message: string;
  choices: string[];
  feelings: string[];
}

interface VisitPayload {
  career: { id: string; title: string };
  checklist: string[];
  questions: string[];
  canOpenEnterpriseTab: boolean;
}

interface ChatLogEntry {
  id: string;
  sender: 'lumi' | 'user';
  text: string;
  mode?: 'rules' | 'gemini';
  tag?: string;
}

type FlowStage = 'loading' | 'pick_career' | 'intake_ready' | 'task' | 'submitted' | 'compare' | 'visit';
type ReportReasonKey = 'inaccurate' | 'inappropriate' | 'unsafe_for_students' | 'other';

interface AiReportRecord {
  id: string;
  messageId: string;
  reason: ReportReasonKey;
  note?: string;
  messageExcerpt: string;
  reportedAt: string;
}

const AI_REPORTS_STORAGE_KEY = 'cham_viec_ai_reports';
const LUMI_ROLE_DISCLAIMER =
  'Lumi là trợ lý AI hỗ trợ gợi mở và cung cấp thông tin, không thay thế chuyên viên hướng nghiệp và không quyết định thay học sinh.';

function getCoachStorageKey(userId?: string | null): string {
  return `cham_viec_coach_progress_${userId || 'guest'}`;
}

function sanitizeLocalProgress(raw: unknown): CoachProgress {
  const empty: CoachProgress = {
    version: 1,
    updatedAt: new Date().toISOString(),
    intake: null,
    completedCareers: [],
  };
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return empty;
  const obj = raw as Record<string, unknown>;
  const intakeObj =
    obj.intake && typeof obj.intake === 'object' && !Array.isArray(obj.intake)
      ? (obj.intake as Record<string, unknown>)
      : null;

  const intake =
    intakeObj &&
    typeof intakeObj.careerId === 'string' &&
    Number.isInteger(intakeObj.motiveIndex) &&
    Number.isInteger(intakeObj.barrierIndex)
      ? {
          careerId: intakeObj.careerId,
          motiveIndex: intakeObj.motiveIndex as number,
          barrierIndex: intakeObj.barrierIndex as number,
        }
      : null;

  const completedCareers = Array.isArray(obj.completedCareers)
    ? obj.completedCareers
        .filter((item): item is Record<string, unknown> => Boolean(item) && typeof item === 'object')
        .map((item) => ({
          careerId: String(item.careerId || ''),
          careerTitle: String(item.careerTitle || ''),
          taskTitle: String(item.taskTitle || ''),
          choiceIndex: Number(item.choiceIndex ?? 0),
          choiceLabel: String(item.choiceLabel || ''),
          feedback: String(item.feedback || ''),
          fitHint: String(item.fitHint || ''),
          reflectionIndex: Number(item.reflectionIndex ?? 0),
          feeling: String(item.feeling || ''),
          completedAt: String(item.completedAt || new Date().toISOString()),
        }))
        .filter((item) => item.careerId && item.careerTitle)
    : [];

  return {
    version: 1,
    updatedAt: typeof obj.updatedAt === 'string' ? obj.updatedAt : empty.updatedAt,
    intake,
    completedCareers,
  };
}

function buildAnonymousStudentContext(profile: StudentProfile, currentContext: string) {
  const g = String(profile.grade || '').toLowerCase();
  const grade =
    g === '10' || g === 'lop_10'
      ? 'lop_10'
      : g === '11' || g === 'lop_11'
      ? 'lop_11'
      : g === '12' || g === 'lop_12'
      ? 'lop_12'
      : g === 'tu_do' || g === 'da_tot_nghiep'
      ? 'da_tot_nghiep'
      : 'chua_biet';

  const scores = profile.riasecScores || { R: 0, I: 0, A: 0, S: 0, E: 0, C: 0 };
  const riasecLabels: Record<string, string> = {
    R: 'Kỹ thuật',
    I: 'Nghiên cứu',
    A: 'Nghệ thuật',
    S: 'Xã hội',
    E: 'Quản lý',
    C: 'Nghiệp vụ',
  };
  const nonZero = Object.entries(scores)
    .filter(([, val]) => Number(val) > 0)
    .sort((a, b) => Number(b[1]) - Number(a[1]))
    .slice(0, 3);

  const hasRiasec = nonZero.length > 0;
  const riasecSummary = hasRiasec
    ? nonZero.map(([code, val]) => `${code} (${riasecLabels[code] || code}): ${val}`).join(', ')
    : 'Chưa làm bài trắc nghiệm RIASEC';

  const interestedCareers = Array.from(
    new Set([...(profile.savedCareers || []), ...(profile.careersExplored || [])])
  ).slice(0, 5);

  const completedSims =
    (profile.completedTasks?.length || 0) + (profile.coachProgress?.completedCareers?.length || 0);

  return {
    grade,
    hasRiasec,
    riasecSummary,
    interestedCareers,
    completedSimulationsCount: completedSims,
    roadmapSummary: `Đang ở mục ${currentContext || 'home'}; đã thử ${completedSims} hoạt động, lưu ${profile.savedUniversities?.length || 0} trường`,
    englishProgress: 'Đang đồng hành luyện tiếng Anh trên Chạm Việc',
    targetCombinations: (profile.targetCombinations || []).slice(0, 4),
  };
}

export const ChamAiChatbot: React.FC<ChamAiChatbotProps> = ({
  isOpen,
  onClose,
  onOpen,
  profile,
  userId,
  onSyncCoachProgress,
  onOpenEnterpriseVisits,
  currentContext,
  initialPrompt,
  onClearInitialPrompt,
}) => {
  const { t, language } = useLanguage();
  const storageKey = getCoachStorageKey(userId);

  const [isExpanded, setIsExpanded] = useState(false);
  const [useGemini, setUseGemini] = useState(false);
  const [lastMode, setLastMode] = useState<'rules' | 'gemini'>('rules');
  const [fallbackNotice, setFallbackNotice] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const [stage, setStage] = useState<FlowStage>('loading');
  const [options, setOptions] = useState<CoachOptions>({
    careers: [],
    motives: [],
    barriers: [],
    feelings: [],
  });

  const [progress, setProgress] = useState<CoachProgress>(() => {
    try {
      const localRaw = localStorage.getItem(storageKey);
      if (localRaw) return sanitizeLocalProgress(JSON.parse(localRaw));
    } catch {
      // ignore storage errors
    }
    return sanitizeLocalProgress(profile.coachProgress);
  });

  const [selectedCareerId, setSelectedCareerId] = useState<string>('');
  const [motiveIndex, setMotiveIndex] = useState<number>(0);
  const [barrierIndex, setBarrierIndex] = useState<number>(0);
  const [activeTask, setActiveTask] = useState<ActiveTaskPayload | null>(null);
  const [choiceIndex, setChoiceIndex] = useState<number | null>(null);
  const [feelingIndex, setFeelingIndex] = useState<number | null>(null);
  const [suggestedNextCareers, setSuggestedNextCareers] = useState<CareerOption[]>([]);
  const [compareCards, setCompareCards] = useState<CompareCard[]>([]);
  const [visitData, setVisitData] = useState<VisitPayload | null>(null);
  const [suggestedQuestions, setSuggestedQuestions] = useState<string[]>([
    'Khung RIASEC của Holland giúp mình hiểu bản thân như thế nào?',
    'Điểm chuẩn ngành Công nghệ thông tin trường Đại học Công nghệ ĐHQGHN năm 2024?',
    'Giá gói nâng cao và vé trải nghiệm doanh nghiệp bao nhiêu?',
  ]);

  const [messages, setMessages] = useState<ChatLogEntry[]>([]);
  const [questionInput, setQuestionInput] = useState('');
  const [avatarBroken, setAvatarBroken] = useState(false);

  const [reportedMap, setReportedMap] = useState<Record<string, boolean>>({});
  const [hiddenMap, setHiddenMap] = useState<Record<string, boolean>>({});
  const [reportingMsg, setReportingMsg] = useState<ChatLogEntry | null>(null);
  const [reportReason, setReportReason] = useState<ReportReasonKey>('inaccurate');
  const [reportNote, setReportNote] = useState('');
  const [reportBanner, setReportBanner] = useState<string | null>(null);

  const scrollEndRef = useRef<HTMLDivElement>(null);
  const initializedRef = useRef(false);
  const startPromiseRef = useRef<Promise<void> | null>(null);

  const studentContext = useMemo(
    () => buildAnonymousStudentContext(profile, currentContext),
    [profile, currentContext]
  );

  useEffect(() => {
    try {
      const raw = localStorage.getItem(AI_REPORTS_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as AiReportRecord[];
        if (Array.isArray(parsed)) {
          const map: Record<string, boolean> = {};
          parsed.forEach((r) => {
            if (r?.messageId) map[r.messageId] = true;
          });
          setReportedMap(map);
        }
      }
    } catch {
      // ignore
    }
  }, []);

  const persistProgress = useCallback(
    (next: CoachProgress) => {
      const clean = sanitizeLocalProgress(next);
      setProgress(clean);
      try {
        localStorage.setItem(storageKey, JSON.stringify(clean));
      } catch {
        // ignore
      }
      onSyncCoachProgress?.(clean);
      return clean;
    },
    [onSyncCoachProgress, storageKey]
  );

  const appendMessage = useCallback((entry: Omit<ChatLogEntry, 'id'>) => {
    setMessages((prev) => [
      ...prev,
      {
        ...entry,
        id: `${entry.sender}_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
      },
    ]);
  }, []);

  const callCoachApi = useCallback(
    async (payload: Record<string, unknown>) => {
      setIsLoading(true);
      setErrorMsg(null);
      try {
        const res = await authFetch('/api/cham-viec/coach', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            ...payload,
            useGemini,
            progress,
            studentContext,
          }),
        });
        const data = await res.json();
        if (!res.ok || !data?.ok) {
          throw new Error(data?.message || 'Lumi chưa thể kết nối lúc này. Bạn thử lại nhé.');
        }

        const mode: 'rules' | 'gemini' = data.mode === 'gemini' ? 'gemini' : 'rules';
        setLastMode(mode);

        if (useGemini && data.fallbackReason) {
          setFallbackNotice(
            data.fallbackReason === 'MISSING_GEMINI_KEY'
              ? 'Máy chủ chưa gắn khóa Gemini — Lumi đang dùng chế độ Tư vấn theo kịch bản.'
              : 'Gemini đang bận — Lumi tự động dùng Tư vấn theo kịch bản để bạn không bị gián đoạn.'
          );
        } else {
          setFallbackNotice(null);
        }

        if (data.progress) {
          persistProgress(data.progress);
        }
        return data;
      } catch (err) {
        const msg = err instanceof Error ? err.message : 'Có lỗi kết nối với Lumi.';
        setErrorMsg(msg);
        return null;
      } finally {
        setIsLoading(false);
      }
    },
    [persistProgress, progress, studentContext, useGemini]
  );

  const loadStart = useCallback(async () => {
    const data = await callCoachApi({ action: 'start' });
    if (!data) {
      setStage('pick_career');
      return;
    }
    if (data.options) {
      setOptions(data.options);
      if (!selectedCareerId && data.options.careers?.length > 0) {
        setSelectedCareerId(data.options.careers[0].id);
      }
    }
    setMessages([
      {
        id: `lumi_start_${Date.now()}`,
        sender: 'lumi',
        text: data.message,
        mode: data.mode === 'gemini' ? 'gemini' : 'rules',
        tag: data.simulationTag || 'Tình huống mô phỏng',
      },
    ]);
    setStage('pick_career');
  }, [callCoachApi, selectedCareerId]);

  useEffect(() => {
    if (isOpen && !initializedRef.current) {
      initializedRef.current = true;
      startPromiseRef.current = loadStart();
    }
  }, [isOpen, loadStart]);

  useEffect(() => {
    if (isOpen && initialPrompt && initializedRef.current) {
      const q = initialPrompt.trim();
      onClearInitialPrompt?.();
      if (q) {
        void (async () => {
          if (startPromiseRef.current) {
            await startPromiseRef.current;
          }
          appendMessage({ sender: 'user', text: q });
          const data = await callCoachApi({ action: 'ask', question: q.slice(0, 500) });
          if (data) {
            appendMessage({
              sender: 'lumi',
              text: data.message,
              mode: data.mode === 'gemini' ? 'gemini' : 'rules',
            });
            if (Array.isArray(data.suggestedQuestions)) {
              setSuggestedQuestions(data.suggestedQuestions);
            }
          }
        })();
      }
    }
  }, [appendMessage, callCoachApi, initialPrompt, isOpen, onClearInitialPrompt]);

  useEffect(() => {
    if (isOpen) {
      scrollEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [isOpen, messages, stage, isLoading]);

  const handleStartIntake = async () => {
    if (!selectedCareerId) return;
    const careerTitle = options.careers.find((c) => c.id === selectedCareerId)?.title || selectedCareerId;
    appendMessage({
      sender: 'user',
      text: `Mình muốn tìm hiểu nghề "${careerTitle}".`,
    });
    const data = await callCoachApi({
      action: 'intake',
      careerId: selectedCareerId,
      motiveIndex,
      barrierIndex,
    });
    if (!data) return;
    appendMessage({
      sender: 'lumi',
      text: data.message,
      mode: data.mode === 'gemini' ? 'gemini' : 'rules',
      tag: data.simulationTag || 'Tình huống mô phỏng',
    });
    setStage('intake_ready');
  };

  const handleOpenTask = async (targetCareerId?: string) => {
    const cId = targetCareerId || selectedCareerId || options.careers[0]?.id;
    if (!cId) return;
    setSelectedCareerId(cId);
    const data = await callCoachApi({ action: 'task', careerId: cId });
    if (!data) return;
    setActiveTask({
      career: data.career,
      taskTitle: data.taskTitle,
      message: data.message,
      choices: data.choices || [],
      feelings: data.options?.feelings || options.feelings,
    });
    setChoiceIndex(null);
    setFeelingIndex(null);
    setStage('task');
  };

  const handleSubmitTask = async () => {
    if (!activeTask || choiceIndex === null || feelingIndex === null) return;
    appendMessage({
      sender: 'user',
      text: `Trong ${activeTask.career.title}, mình chọn: "${activeTask.choices[choiceIndex]}" (Cảm nhận: ${activeTask.feelings[feelingIndex]}).`,
    });
    const data = await callCoachApi({
      action: 'submit',
      careerId: activeTask.career.id,
      choiceIndex,
      reflectionIndex: feelingIndex,
    });
    if (!data) return;
    appendMessage({
      sender: 'lumi',
      text: data.feedback || data.message,
      mode: data.mode === 'gemini' ? 'gemini' : 'rules',
      tag: data.simulationTag || 'Tình huống mô phỏng',
    });
    setSuggestedNextCareers(data.suggestedNextCareers || []);
    setStage('submitted');
  };

  const handleCompare = async () => {
    appendMessage({ sender: 'user', text: 'So sánh giúp mình các tình huống mình vừa thử.' });
    const data = await callCoachApi({ action: 'compare' });
    if (!data) return;
    setCompareCards(data.cards || []);
    appendMessage({
      sender: 'lumi',
      text: data.advice || data.message,
      mode: data.mode === 'gemini' ? 'gemini' : 'rules',
    });
    setStage('compare');
  };

  const handlePrepareVisit = async (careerId?: string) => {
    const cId = careerId || activeTask?.career.id || selectedCareerId || options.careers[0]?.id;
    const data = await callCoachApi({ action: 'visit', careerId: cId });
    if (!data) return;
    setVisitData({
      career: data.career,
      checklist: data.checklist || [],
      questions: data.questions || [],
      canOpenEnterpriseTab: Boolean(data.canOpenEnterpriseTab),
    });
    appendMessage({
      sender: 'lumi',
      text: data.message,
      mode: data.mode === 'gemini' ? 'gemini' : 'rules',
    });
    setStage('visit');
  };

  const handleAskQuestion = async (rawText?: string) => {
    const q = (rawText ?? questionInput).trim();
    if (!q || isLoading) return;
    if (q.length > 500) {
      setErrorMsg('Câu hỏi tối đa 500 ký tự để đảm bảo phản hồi nhanh gọn nhé.');
      return;
    }
    if (!rawText) setQuestionInput('');
    appendMessage({ sender: 'user', text: q });
    const data = await callCoachApi({ action: 'ask', question: q });
    if (!data) return;
    appendMessage({
      sender: 'lumi',
      text: data.message,
      mode: data.mode === 'gemini' ? 'gemini' : 'rules',
    });
    if (Array.isArray(data.suggestedQuestions)) {
      setSuggestedQuestions(data.suggestedQuestions);
    }
  };

  const handleClearDeviceJournal = () => {
    try {
      localStorage.removeItem(storageKey);
    } catch {
      // ignore
    }
    const clean: CoachProgress = {
      version: 1,
      updatedAt: new Date().toISOString(),
      intake: null,
      completedCareers: [],
    };
    setProgress(clean);
    onSyncCoachProgress?.(null);
    setActiveTask(null);
    setCompareCards([]);
    setVisitData(null);
    setSuggestedNextCareers([]);
    setChoiceIndex(null);
    setFeelingIndex(null);
    initializedRef.current = false;
    void loadStart();
  };

  const handleSubmitReport = (hideMessage: boolean) => {
    if (!reportingMsg) return;
    const rec: AiReportRecord = {
      id: `rep_${Date.now()}`,
      messageId: reportingMsg.id,
      reason: reportReason,
      note: reportNote.trim() || undefined,
      messageExcerpt: reportingMsg.text.slice(0, 200),
      reportedAt: new Date().toISOString(),
    };
    try {
      const existing = JSON.parse(localStorage.getItem(AI_REPORTS_STORAGE_KEY) || '[]');
      const next = Array.isArray(existing) ? [rec, ...existing].slice(0, 50) : [rec];
      localStorage.setItem(AI_REPORTS_STORAGE_KEY, JSON.stringify(next));
    } catch {
      // ignore
    }
    setReportedMap((prev) => ({ ...prev, [reportingMsg.id]: true }));
    if (hideMessage) {
      setHiddenMap((prev) => ({ ...prev, [reportingMsg.id]: true }));
    }
    setReportingMsg(null);
    setReportNote('');
    setReportBanner(t.chatbot.reportSuccessTitle);
    setTimeout(() => setReportBanner(null), 3500);
  };

  if (!isOpen) {
    return (
      <button
        type="button"
        onClick={onOpen}
        aria-label={
          language === 'vi'
            ? 'Mở Đom đóm LUMI — Chuyên gia hướng nghiệp đom đóm'
            : 'Open Firefly LUMI — AI Career Guide'
        }
        className="chat-launcher cv-ai-fab fixed bottom-[calc(84px+env(safe-area-inset-bottom))] right-4 md:bottom-6 md:right-6 z-40"
      >
        <span className="cv-ai-fab__logo">
          {!avatarBroken ? (
            <img
              src="/avatar-lumi.webp"
              alt="Đom đóm LUMI"
              width={40}
              height={40}
              onError={() => setAvatarBroken(true)}
            />
          ) : (
            <Sparkles className="w-5 h-5 text-[#0E3A38]" />
          )}
          <span className="cv-ai-fab__dot" aria-hidden="true" />
        </span>
        <span className="flex flex-col items-start text-left leading-tight">
          <span className="cv-ai-fab__label">
            {language === 'vi' ? 'Đom đóm LUMI' : 'Firefly LUMI'}
          </span>
          <span className="hidden sm:block text-[11px] font-medium text-[#DFF2EC]">
            {language === 'vi' ? 'Hướng nghiệp AI' : 'AI Career Guide'}
          </span>
        </span>
        <Sparkles className="w-4 h-4 text-[#E9B949]" aria-hidden="true" />
      </button>
    );
  }

  const completedCount = progress.completedCareers.length;
  const canCompare = completedCount >= 2;

  return (
    <section
      role="dialog"
      aria-label="LUMI — Chuyên gia hướng nghiệp đom đóm"
      className={`chat-panel fixed z-50 flex flex-col overflow-hidden bg-[#F9FCFB] border border-[#0E3A38]/15 shadow-2xl transition-all duration-200 ${
        isExpanded
          ? 'inset-2 md:inset-6 rounded-2xl'
          : 'inset-x-2 bottom-2 top-12 sm:inset-auto sm:bottom-6 sm:right-6 sm:w-[440px] sm:h-[640px] sm:max-h-[88vh] rounded-2xl'
      }`}
    >
      {/* Header (#0E3A38 deep teal + #E9B949 firefly gold) */}
      <header className="bg-[#0E3A38] text-white px-4 py-3 shrink-0">
        <div className="flex items-start justify-between gap-2">
          <div className="flex items-center gap-3 min-w-0">
            <div className="relative w-11 h-11 rounded-full bg-[#DFF2EC] border-2 border-[#E9B949] shrink-0 overflow-hidden grid place-items-center">
              {!avatarBroken ? (
                <img
                  src="/avatar-lumi.webp"
                  alt="LUMI — Chuyên gia hướng nghiệp đom đóm"
                  className="w-full h-full object-cover"
                  onError={() => setAvatarBroken(true)}
                />
              ) : (
                <Sparkles className="w-5 h-5 text-[#0E3A38]" />
              )}
              <span
                className="absolute bottom-0 right-0 w-3 h-3 rounded-full bg-[#37D67A] border-2 border-[#0E3A38]"
                aria-hidden="true"
              />
            </div>
            <div className="min-w-0">
              <h2 className="text-sm font-bold text-[#FFF8E6] truncate">
                LUMI — Chuyên gia hướng nghiệp đom đóm
              </h2>
              <p className="text-[11px] text-[#DFF2EC] truncate">
                {language === 'vi'
                  ? `Đom đóm thắp sáng đường đi • Đã thử ${completedCount} tình huống`
                  : `Firefly guidance • ${completedCount} simulations completed`}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1 shrink-0">
            <button
              type="button"
              onClick={() => setIsExpanded((v) => !v)}
              aria-label={isExpanded ? 'Thu gọn' : 'Mở rộng'}
              className="w-9 h-9 rounded-lg flex items-center justify-center text-[#DFF2EC] hover:bg-white/10"
            >
              {isExpanded ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label={t.common.close}
              className="w-9 h-9 rounded-lg flex items-center justify-center text-[#DFF2EC] hover:bg-white/10"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Mode toggle (default OFF) & clear device journal */}
        <div className="mt-2.5 pt-2 border-t border-white/15 flex flex-wrap items-center justify-between gap-2 text-[11px]">
          <div className="flex items-center gap-2">
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-white/10 text-[#E9B949] font-semibold">
              <Sparkles className="w-3 h-3" />
              {lastMode === 'gemini' ? 'Tư vấn bởi Gemini' : 'Tư vấn theo kịch bản'}
            </span>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              role="switch"
              aria-checked={useGemini}
              onClick={() => setUseGemini((v) => !v)}
              className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full border text-[11px] font-medium transition ${
                useGemini
                  ? 'bg-[#E9B949] text-[#102A29] border-[#E9B949]'
                  : 'bg-white/10 text-white border-white/25 hover:bg-white/15'
              }`}
            >
              <span
                className={`w-2 h-2 rounded-full ${useGemini ? 'bg-[#0E3A38]' : 'bg-[#DFF2EC]/60'}`}
              />
              <span>Dùng Gemini để tư vấn</span>
            </button>

            <button
              type="button"
              onClick={handleClearDeviceJournal}
              title="Xóa nhật ký trên thiết bị này"
              className="inline-flex items-center gap-1 px-2 py-1 rounded-md bg-white/10 hover:bg-white/20 text-[#DFF2EC] font-medium"
            >
              <Trash2 className="w-3 h-3" />
              <span>Xóa nhật ký trên thiết bị này</span>
            </button>
          </div>
        </div>
      </header>

      {/* Role & Safety Disclaimer Banner */}
      <div className="bg-[#FFF8E6] border-b border-[#E9B949]/40 px-3.5 py-2 flex items-start gap-2 text-[11px] text-[#102A29] leading-snug shrink-0">
        <ShieldCheck className="w-4 h-4 text-[#0E3A38] shrink-0 mt-0.5" />
        <p>{LUMI_ROLE_DISCLAIMER}</p>
      </div>

      {fallbackNotice && (
        <div className="bg-[#DFF2EC] border-b border-[#0E3A38]/15 px-3.5 py-1.5 text-[11px] text-[#0E3A38] shrink-0">
          {fallbackNotice}
        </div>
      )}

      {reportBanner && (
        <div className="bg-emerald-50 border-b border-emerald-200 px-3.5 py-1.5 text-[11px] text-emerald-900 font-medium shrink-0">
          {reportBanner}
        </div>
      )}

      {/* Main Scroll Area */}
      <div className="flex-1 overflow-y-auto px-3.5 py-3 space-y-3 bg-[#F9FCFB]">
        {/* Message Feed (strictly plain text) */}
        {messages.map((msg) => {
          const isHidden = hiddenMap[msg.id];
          const isReported = reportedMap[msg.id];
          return (
            <div
              key={msg.id}
              className={`flex ${msg.sender === 'user' ? 'justify-end' : 'justify-start'}`}
            >
              <div
                className={`max-w-[92%] rounded-2xl px-3.5 py-2.5 text-[13px] leading-relaxed ${
                  msg.sender === 'user'
                    ? 'bg-[#0E3A38] text-white rounded-br-sm'
                    : 'bg-white border border-[#0E3A38]/15 text-[#102A29] rounded-bl-sm shadow-xs'
                }`}
              >
                {msg.sender === 'lumi' && (
                  <div className="flex items-center justify-between gap-2 mb-1">
                    <span className="inline-flex items-center gap-1 text-[11px] font-bold text-[#0E3A38]">
                      <Sparkles className="w-3 h-3 text-[#E9B949]" />
                      Đom đóm LUMI
                      {msg.tag ? ` • ${msg.tag}` : ''}
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        setReportingMsg(msg);
                        setReportReason('inaccurate');
                      }}
                      className="inline-flex items-center gap-1 text-[11px] text-[#0E3A38]/70 hover:text-[#0E3A38]"
                    >
                      <Flag className="w-3 h-3" />
                      <span>{isReported ? t.chatbot.reportedBadge : t.chatbot.reportBtn}</span>
                    </button>
                  </div>
                )}

                {isHidden ? (
                  <div className="flex items-center justify-between gap-2 text-xs italic text-slate-600">
                    <span>{t.chatbot.reportHiddenNotice}</span>
                    <button
                      type="button"
                      onClick={() => setHiddenMap((prev) => ({ ...prev, [msg.id]: false }))}
                      className="inline-flex items-center gap-1 font-semibold text-[#0E3A38] underline"
                    >
                      <Eye className="w-3 h-3" />
                      {t.chatbot.reportShowAgain}
                    </button>
                  </div>
                ) : (
                  <div className="whitespace-pre-wrap break-words">{msg.text}</div>
                )}
              </div>
            </div>
          );
        })}

        {/* Guided Interactive Coach Card Stage */}
        {stage === 'loading' && (
          <div className="rounded-2xl border border-[#0E3A38]/15 bg-white p-4 flex items-center gap-2 text-xs text-[#0E3A38]">
            <Loader2 className="w-4 h-4 animate-spin" />
            <span>Đom đóm LUMI đang chuẩn bị hành trình cho bạn...</span>
          </div>
        )}

        {stage === 'pick_career' && options.careers.length > 0 && (
          <div className="rounded-2xl border border-[#0E3A38]/15 bg-white p-3.5 space-y-3 shadow-xs">
            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#0E3A38]">
                <Compass className="w-4 h-4 text-[#E9B949]" />
                Bước 1–2: Chọn nghề để thử tình huống
              </span>
              <span className="px-2 py-0.5 rounded-full bg-[#DFF2EC] text-[#0E3A38] text-[11px] font-semibold">
                Tình huống mô phỏng
              </span>
            </div>

            <div className="space-y-2">
              {options.careers.map((career) => {
                const isSelected = selectedCareerId === career.id;
                const isDone = progress.completedCareers.some((c) => c.careerId === career.id);
                return (
                  <button
                    key={career.id}
                    type="button"
                    onClick={() => setSelectedCareerId(career.id)}
                    className={`w-full text-left p-3 rounded-xl border transition flex items-start justify-between gap-2 ${
                      isSelected
                        ? 'bg-[#DFF2EC] border-[#0E3A38] text-[#102A29]'
                        : 'bg-[#F9FCFB] border-[#0E3A38]/15 text-[#102A29] hover:border-[#0E3A38]/40'
                    }`}
                  >
                    <div className="min-w-0">
                      <div className="text-xs font-bold flex items-center gap-1.5">
                        <span>{career.title}</span>
                        {isDone && <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />}
                      </div>
                      <p className="text-[11px] text-[#102A29]/80 mt-0.5">{career.shortDesc}</p>
                    </div>
                  </button>
                );
              })}
            </div>

            <div className="space-y-2 pt-1">
              <label className="block text-[11px] font-semibold text-[#0E3A38]">
                1. Điều khiến bạn muốn thử nghề này?
                <select
                  value={motiveIndex}
                  onChange={(e) => setMotiveIndex(Number(e.target.value))}
                  className="mt-1 w-full rounded-xl border border-[#0E3A38]/20 bg-white px-2.5 py-2 text-xs text-[#102A29]"
                >
                  {options.motives.map((m, idx) => (
                    <option key={idx} value={idx}>
                      {m}
                    </option>
                  ))}
                </select>
              </label>

              <label className="block text-[11px] font-semibold text-[#0E3A38]">
                2. Điều bạn còn băn khoăn nhất?
                <select
                  value={barrierIndex}
                  onChange={(e) => setBarrierIndex(Number(e.target.value))}
                  className="mt-1 w-full rounded-xl border border-[#0E3A38]/20 bg-white px-2.5 py-2 text-xs text-[#102A29]"
                >
                  {options.barriers.map((b, idx) => (
                    <option key={idx} value={idx}>
                      {b}
                    </option>
                  ))}
                </select>
              </label>
            </div>

            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                disabled={isLoading || !selectedCareerId}
                onClick={handleStartIntake}
                className="flex-1 min-h-[44px] inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl bg-[#0E3A38] text-white text-xs font-bold hover:bg-[#0E3A38]/90 disabled:opacity-50"
              >
                <span>Bắt đầu cùng Lumi</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
              {canCompare && (
                <button
                  type="button"
                  disabled={isLoading}
                  onClick={handleCompare}
                  className="min-h-[44px] inline-flex items-center justify-center px-3 py-2 rounded-xl bg-[#FFF8E6] border border-[#E9B949] text-[#102A29] text-xs font-bold"
                >
                  So sánh {completedCount} nghề đã thử
                </button>
              )}
            </div>
          </div>
        )}

        {stage === 'intake_ready' && (
          <div className="rounded-2xl border border-[#E9B949]/60 bg-[#FFF8E6] p-3.5 flex flex-col gap-2.5">
            <div className="text-xs font-bold text-[#0E3A38]">
              Bước 3: Sẵn sàng bước vào Tình huống mô phỏng
            </div>
            <button
              type="button"
              disabled={isLoading}
              onClick={() => handleOpenTask()}
              className="w-full min-h-[44px] inline-flex items-center justify-center gap-2 rounded-xl bg-[#0E3A38] text-white text-xs font-bold hover:bg-[#0E3A38]/90 disabled:opacity-50"
            >
              <Sparkles className="w-4 h-4 text-[#E9B949]" />
              <span>Thử một tình huống</span>
            </button>
          </div>
        )}

        {stage === 'task' && activeTask && (
          <div className="rounded-2xl border border-[#0E3A38]/20 bg-white p-3.5 space-y-3 shadow-xs">
            <div className="flex items-center justify-between gap-2">
              <span className="px-2.5 py-0.5 rounded-full bg-[#DFF2EC] text-[#0E3A38] text-[11px] font-bold">
                Tình huống mô phỏng
              </span>
              <span className="text-[11px] font-semibold text-[#0E3A38]/75">
                {activeTask.career.title}
              </span>
            </div>

            <h3 className="text-xs font-bold text-[#0E3A38]">{activeTask.taskTitle}</h3>
            <p className="text-xs leading-relaxed text-[#102A29] bg-[#F9FCFB] p-3 rounded-xl border border-[#0E3A38]/10">
              {activeTask.message}
            </p>

            <div className="space-y-2">
              <div className="text-[11px] font-bold text-[#0E3A38]">
                Chọn cách xử lý tự nhiên nhất của bạn:
              </div>
              {activeTask.choices.map((label, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => setChoiceIndex(idx)}
                  className={`w-full text-left p-3 rounded-xl border text-xs leading-snug transition ${
                    choiceIndex === idx
                      ? 'bg-[#DFF2EC] border-[#0E3A38] text-[#102A29] font-semibold'
                      : 'bg-white border-[#0E3A38]/15 text-[#102A29] hover:border-[#0E3A38]/40'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>

            {choiceIndex !== null && (
              <div className="space-y-2 pt-1">
                <div className="text-[11px] font-bold text-[#0E3A38]">
                  Cảm nhận nhanh của bạn với nhịp độ xử lý này:
                </div>
                {activeTask.feelings.map((feeling, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => setFeelingIndex(idx)}
                    className={`w-full text-left px-3 py-2.5 rounded-xl border text-xs transition ${
                      feelingIndex === idx
                        ? 'bg-[#FFF8E6] border-[#E9B949] text-[#102A29] font-semibold'
                        : 'bg-[#F9FCFB] border-[#0E3A38]/15 text-[#102A29]'
                    }`}
                  >
                    {feeling}
                  </button>
                ))}
              </div>
            )}

            <button
              type="button"
              disabled={isLoading || choiceIndex === null || feelingIndex === null}
              onClick={handleSubmitTask}
              className="w-full min-h-[44px] inline-flex items-center justify-center gap-1.5 rounded-xl bg-[#0E3A38] text-white text-xs font-bold disabled:opacity-45"
            >
              <span>Gửi lựa chọn cho Lumi</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        )}

        {stage === 'submitted' && (
          <div className="rounded-2xl border border-[#0E3A38]/15 bg-white p-3.5 space-y-2.5">
            <div className="text-xs font-bold text-[#0E3A38]">
              Bước tiếp theo trên hành trình Chạm Việc
            </div>

            {canCompare && (
              <button
                type="button"
                disabled={isLoading}
                onClick={handleCompare}
                className="w-full min-h-[44px] inline-flex items-center justify-center gap-2 rounded-xl bg-[#E9B949] text-[#102A29] text-xs font-bold"
              >
                <Sparkles className="w-4 h-4" />
                <span>So sánh hai trải nghiệm ({completedCount} nghề)</span>
              </button>
            )}

            {suggestedNextCareers.slice(0, 2).map((c) => (
              <button
                key={c.id}
                type="button"
                disabled={isLoading}
                onClick={() => {
                  setSelectedCareerId(c.id);
                  setStage('pick_career');
                }}
                className="w-full text-left p-2.5 rounded-xl border border-[#0E3A38]/20 bg-[#DFF2EC]/50 hover:bg-[#DFF2EC] text-xs text-[#0E3A38] font-semibold flex items-center justify-between gap-2"
              >
                <span>Thử thêm nghề: {c.title}</span>
                <ArrowRight className="w-3.5 h-3.5 shrink-0" />
              </button>
            ))}

            <button
              type="button"
              disabled={isLoading}
              onClick={() => handlePrepareVisit()}
              className="w-full min-h-[44px] inline-flex items-center justify-center gap-1.5 rounded-xl border border-[#0E3A38]/25 bg-white text-[#0E3A38] text-xs font-bold"
            >
              <Building2 className="w-4 h-4" />
              <span>Chuẩn bị câu hỏi gặp doanh nghiệp (Bước 4)</span>
            </button>
          </div>
        )}

        {stage === 'compare' && compareCards.length > 0 && (
          <div className="space-y-2.5">
            {compareCards.map((card) => (
              <div
                key={card.careerId}
                className="rounded-2xl border border-[#0E3A38]/20 bg-white p-3 space-y-1 text-xs"
              >
                <div className="font-bold text-[#0E3A38]">{card.careerTitle}</div>
                <div className="text-[11px] text-[#102A29]/80">Đã chọn: {card.chosenOption}</div>
                <div className="text-[11px] font-semibold text-[#0E3A38] bg-[#FFF8E6] px-2.5 py-1 rounded-lg">
                  Cảm nhận: {card.feeling}
                </div>
              </div>
            ))}
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => handlePrepareVisit()}
                className="flex-1 min-h-[44px] inline-flex items-center justify-center gap-1.5 rounded-xl bg-[#0E3A38] text-white text-xs font-bold px-3"
              >
                <Building2 className="w-4 h-4" />
                <span>Chuẩn bị gặp doanh nghiệp</span>
              </button>
              <button
                type="button"
                onClick={() => setStage('pick_career')}
                className="min-h-[44px] inline-flex items-center justify-center gap-1 rounded-xl border border-[#0E3A38]/25 bg-white text-[#0E3A38] text-xs font-bold px-3"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Thử thêm nghề</span>
              </button>
            </div>
          </div>
        )}

        {stage === 'visit' && visitData && (
          <div className="rounded-2xl border border-[#0E3A38]/20 bg-white p-3.5 space-y-3 text-xs">
            <div className="font-bold text-[#0E3A38] flex items-center gap-1.5">
              <Building2 className="w-4 h-4 text-[#E9B949]" />
              <span>Checklist quan sát tại doanh nghiệp — {visitData.career.title}</span>
            </div>
            <ul className="list-disc pl-4 space-y-1 text-[11px] text-[#102A29]">
              {visitData.checklist.map((item, idx) => (
                <li key={idx}>{item}</li>
              ))}
            </ul>
            <div className="font-bold text-[#0E3A38] pt-1">Câu hỏi gợi ý mang theo:</div>
            <ul className="list-disc pl-4 space-y-1 text-[11px] text-[#102A29]">
              {visitData.questions.map((q, idx) => (
                <li key={idx}>{q}</li>
              ))}
            </ul>
            <div className="flex flex-wrap gap-2 pt-1">
              {onOpenEnterpriseVisits && (
                <button
                  type="button"
                  onClick={onOpenEnterpriseVisits}
                  className="flex-1 min-h-[44px] inline-flex items-center justify-center gap-1.5 rounded-xl bg-[#0E3A38] text-white text-xs font-bold px-3"
                >
                  <span>Mở mục Trải nghiệm doanh nghiệp</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              )}
              <button
                type="button"
                onClick={() => setStage('pick_career')}
                className="min-h-[44px] inline-flex items-center justify-center gap-1 rounded-xl border border-[#0E3A38]/25 bg-white text-[#0E3A38] text-xs font-bold px-3"
              >
                <span>Quay lại chọn nghề</span>
              </button>
            </div>
          </div>
        )}

        {errorMsg && (
          <div
            role="alert"
            className="rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-xs text-rose-800"
          >
            {errorMsg}
          </div>
        )}

        <div ref={scrollEndRef} />
      </div>

      {/* Footer: Suggested Chips + Free Question Bar */}
      <footer className="border-t border-[#0E3A38]/15 bg-white px-3.5 py-2.5 space-y-2 shrink-0">
        {stage !== 'pick_career' && (
          <div className="flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              onClick={() => setStage('pick_career')}
              className="text-[11px] font-semibold px-2.5 py-1 rounded-full bg-[#DFF2EC] text-[#0E3A38] hover:bg-[#DFF2EC]/80"
            >
              Chọn nghề thử
            </button>
            {canCompare && (
              <button
                type="button"
                onClick={handleCompare}
                className="text-[11px] font-semibold px-2.5 py-1 rounded-full bg-[#FFF8E6] border border-[#E9B949]/60 text-[#102A29]"
              >
                So sánh trải nghiệm
              </button>
            )}
          </div>
        )}

        {suggestedQuestions.length > 0 && (
          <div className="flex flex-wrap gap-1.5">
            {suggestedQuestions.slice(0, 2).map((q, idx) => (
              <button
                key={idx}
                type="button"
                disabled={isLoading}
                onClick={() => handleAskQuestion(q)}
                className="text-left text-[11px] px-2.5 py-1 rounded-lg bg-[#F9FCFB] border border-[#0E3A38]/15 text-[#0E3A38] hover:bg-[#DFF2EC]/50 line-clamp-1"
              >
                <HelpCircle className="w-3 h-3 inline mr-1 text-[#E9B949]" />
                {q}
              </button>
            ))}
          </div>
        )}

        <form
          onSubmit={(e) => {
            e.preventDefault();
            void handleAskQuestion();
          }}
          className="flex items-center gap-2"
        >
          <input
            type="text"
            value={questionInput}
            onChange={(e) => setQuestionInput(e.target.value)}
            maxLength={500}
            placeholder={
              language === 'vi'
                ? 'Hỏi Lumi về ngành nghề, RIASEC, điểm chuẩn...'
                : 'Ask Lumi about careers, RIASEC, cutoffs...'
            }
            className="flex-1 min-w-0 min-h-[44px] rounded-xl border border-[#0E3A38]/20 bg-[#F9FCFB] px-3 text-xs text-[#102A29] focus:outline-none focus:border-[#0E3A38]"
          />
          <button
            type="submit"
            disabled={isLoading || !questionInput.trim()}
            aria-label={t.chatbot.send}
            className="min-w-[44px] min-h-[44px] rounded-xl bg-[#0E3A38] text-white flex items-center justify-center disabled:opacity-45"
          >
            {isLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
          </button>
        </form>
      </footer>

      {/* Report Modal */}
      {reportingMsg && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={t.chatbot.reportModalTitle}
          className="fixed inset-0 z-[60] bg-black/50 flex items-center justify-center p-4"
        >
          <div className="bg-white rounded-2xl max-w-md w-full p-5 space-y-3 shadow-xl border border-[#0E3A38]/15">
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-sm font-bold text-[#0E3A38]">{t.chatbot.reportModalTitle}</h3>
              <button
                type="button"
                onClick={() => setReportingMsg(null)}
                className="w-8 h-8 rounded-lg flex items-center justify-center text-slate-500 hover:bg-slate-100"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <p className="text-xs text-slate-600">{t.chatbot.reportModalSubtitle}</p>
            <div className="space-y-1.5">
              {(
                [
                  ['inaccurate', t.chatbot.reportReasonInaccurate],
                  ['inappropriate', t.chatbot.reportReasonInappropriate],
                  ['unsafe_for_students', t.chatbot.reportReasonUnsafe],
                  ['other', t.chatbot.reportReasonOther],
                ] as [ReportReasonKey, string][]
              ).map(([key, label]) => (
                <label
                  key={key}
                  className="flex items-center gap-2 p-2 rounded-xl border border-slate-200 text-xs cursor-pointer"
                >
                  <input
                    type="radio"
                    name="lumi-report-reason"
                    checked={reportReason === key}
                    onChange={() => setReportReason(key)}
                  />
                  <span>{label}</span>
                </label>
              ))}
            </div>
            <textarea
              rows={2}
              value={reportNote}
              onChange={(e) => setReportNote(e.target.value)}
              placeholder={t.chatbot.reportNotePlaceholder}
              className="w-full rounded-xl border border-slate-200 p-2.5 text-xs"
            />
            <div className="flex flex-wrap gap-2 justify-end pt-1">
              <button
                type="button"
                onClick={() => handleSubmitReport(false)}
                className="px-3 py-2 rounded-xl border border-[#0E3A38]/25 text-xs font-semibold text-[#0E3A38]"
              >
                {t.chatbot.reportSubmit}
              </button>
              <button
                type="button"
                onClick={() => handleSubmitReport(true)}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-[#0E3A38] text-white text-xs font-semibold"
              >
                <EyeOff className="w-3.5 h-3.5" />
                <span>{t.chatbot.reportHideMessage}</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
};
