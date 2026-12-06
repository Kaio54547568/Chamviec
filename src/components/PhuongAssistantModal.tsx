import { authFetch } from '../utils/authSession';
import React, { useState, useRef, useEffect } from 'react';
import { X, Send, Bot, ShieldCheck, ArrowRight, Compass, Box } from 'lucide-react';
import type { LabId, StudentProfile } from '../types';
import { useLanguage } from '../i18n/LanguageContext';
import type { ChatSuggestedAction } from './ChamAiChatbot';

interface PhuongAssistantModalProps {
  isOpen: boolean;
  onClose: () => void;
  profile: StudentProfile;
  currentTab: string;
  onNavigateTab?: (tab: string) => void;
  onOpenLab?: (labId: LabId) => void;
}

interface ChatMessage {
  id: string;
  sender: 'phuong' | 'student';
  text: string;
  timestamp: string;
  isWelcome?: boolean;
  isOfflineNote?: boolean;
  suggestedAction?: ChatSuggestedAction;
}

export const PhuongAssistantModal: React.FC<PhuongAssistantModalProps> = ({
  isOpen,
  onClose,
  profile,
  currentTab,
  onNavigateTab,
  onOpenLab,
}) => {
  const { language } = useLanguage();

  const initialWelcome =
    language === 'vi'
      ? 'Chào em! Cô Phượng (trợ lý ảo AI của CHẠM VIỆC) rất vui được đồng hành cùng em. Em chưa cần biết ngay mình sẽ làm nghề gì đâu — hôm nay em đang băn khoăn điều gì nhất?'
      : 'Hello! Ms. Phuong (CHẠM VIỆC AI Mentor) is happy to support you. You do not need to know your exact career right away—what is on your mind today?';

  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'm1',
      sender: 'phuong',
      text: initialWelcome,
      timestamp: language === 'vi' ? 'Vừa xong' : 'Just now',
      isWelcome: true,
    },
  ]);

  useEffect(() => {
    setMessages((prev) => {
      if (prev.length === 1 && prev[0].isWelcome) {
        return [
          {
            ...prev[0],
            text: initialWelcome,
            timestamp: language === 'vi' ? 'Vừa xong' : 'Just now',
          },
        ];
      }
      return prev;
    });
  }, [language, initialWelcome]);

  const [inputText, setInputText] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const abortControllerRef = useRef<AbortController | null>(null);

  const quickPrompts =
    language === 'vi'
      ? [
          'Cô Phượng ơi, em phân vân giữa ngành Công nghệ thông tin và Sư phạm?',
          'Nếu học lực của em ở mức trung bình thì nên chọn hướng đi nào?',
          'Em thích điện nhưng sợ học nặng Toán thì bắt đầu từ đâu?',
          'Cô gợi ý giúp em một phòng mô phỏng 3D phù hợp nhé!',
        ]
      : [
          'Ms. Phuong, how do I compare Information Technology and Education?',
          'What practical paths suit a student with average academic grades?',
          'I like electrical systems but worry about heavy math—where should I start?',
          'Can you suggest a 3D lab that matches my curiosity?',
        ];

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isLoading]);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  useEffect(() => {
    return () => {
      abortControllerRef.current?.abort();
    };
  }, []);

  if (!isOpen) return null;

  const handleSuggestedAction = (action: ChatSuggestedAction) => {
    if (action.type === 'lab') {
      if (onOpenLab) onOpenLab(action.target as LabId);
      else if (onNavigateTab) onNavigateTab('tasks');
      onClose();
      return;
    }
    if (action.type === 'tab' && onNavigateTab) {
      onNavigateTab(action.target);
      onClose();
    }
  };

  const handleSendMessage = async (textToSend?: string) => {
    const text = (textToSend ?? inputText).trim();
    if (!text || isLoading) return;

    // Build full normalized chatHistory for the shared CHẠM AI pipeline (excluding initial welcome)
    const chatHistory = messages
      .filter((m) => !m.isWelcome && m.text.trim())
      .slice(-8)
      .map((m) => ({
        sender: m.sender === 'student' ? ('user' as const) : ('ai' as const),
        text: m.text,
      }));

    const studentMsg: ChatMessage = {
      id: 'msg_' + Date.now(),
      sender: 'student',
      text,
      timestamp: language === 'vi' ? 'Vừa xong' : 'Just now',
    };

    setMessages((prev) => [...prev, studentMsg]);
    setInputText('');
    setIsLoading(true);

    const controller = new AbortController();
    abortControllerRef.current = controller;

    const completedCount = profile.riasecAnswerCount;
    const hasCompletedSurvey = completedCount === undefined || completedCount >= 24;
    const topRiasec = hasCompletedSurvey
      ? Object.entries(profile.riasecScores || {})
          .filter(([, val]) => val > 0)
          .sort((a, b) => b[1] - a[1])
          .slice(0, 3)
          .map(([code, val]) => `Nhóm ${code} (${val} điểm)`)
      : [];

    try {
      // Route through the SAME shared CHẠM AI pipeline with explicit `persona: 'co_phuong'`, `language`, and full `chatHistory`
      const response = await authFetch('/api/cham-ai', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        signal: controller.signal,
        body: JSON.stringify({
          message: text,
          language,
          persona: 'co_phuong',
          profile: {
            grade: profile.grade,
            favoriteSubjects: profile.favoriteSubjects,
            academicStrengths: profile.academicStrengths,
            riasecAnswerCount: profile.riasecAnswerCount,
            topRiasec,
            riasecScores: hasCompletedSurvey ? profile.riasecScores : undefined,
            priorityValues: profile.priorityValues,
            preferredRegions: profile.preferredRegions,
            preferredProvinces: profile.preferredProvinces,
            budgetRange: profile.budgetRange,
            scholarshipInterest: profile.scholarshipInterest,
            estimatedScore: profile.estimatedScore,
            targetCombinations: profile.targetCombinations,
          },
          currentContext: currentTab,
          chatHistory,
        }),
      });

      const data = await response.json();
      const phuongReply: ChatMessage = {
        id: 'msg_phuong_' + Date.now(),
        sender: 'phuong',
        text:
          data?.reply ||
          data?.errorMessage ||
          (language === 'vi'
            ? 'Trợ lý AI đang tạm bận, em vui lòng thử gửi lại sau ít phút nhé.'
            : 'The AI mentor is briefly busy—please try sending your question again in a moment.'),
        timestamp: language === 'vi' ? 'Vừa xong' : 'Just now',
        isOfflineNote: Boolean(data?.isOfflineMode),
        suggestedAction: data?.suggestedAction,
      };
      setMessages((prev) => [...prev, phuongReply]);
    } catch (err: any) {
      if (controller.signal.aborted) return;
      const fallbackReply: ChatMessage = {
        id: 'msg_fallback_' + Date.now(),
        sender: 'phuong',
        text:
          language === 'vi'
            ? 'Hiện tại kết nối mạng tới máy chủ AI đang gián đoạn. Hồ sơ cá nhân lưu trên thiết bị và các nội dung đóng gói (khám phá nghề, khảo sát RIASEC, phòng thử nghề) vẫn dùng được cục bộ, còn đồng bộ đám mây và phản hồi AI trực tuyến sẽ cần kết nối mạng trở lại.'
            : 'The connection to the AI server is currently interrupted. Your locally saved profile and bundled exploration modules remain usable on-device, while cloud account sync and live AI replies require an internet connection.',
        timestamp: language === 'vi' ? 'Vừa xong' : 'Just now',
        isOfflineNote: true,
      };
      setMessages((prev) => [...prev, fallbackReply]);
    } finally {
      if (abortControllerRef.current === controller) {
        abortControllerRef.current = null;
      }
      setIsLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4">
      <div className="bg-white rounded-3xl max-w-xl w-full h-[85vh] max-h-[680px] flex flex-col shadow-2xl border border-slate-200 overflow-hidden animate-in fade-in zoom-in-95 duration-200">
        {/* Assistant Header */}
        <div className="bg-gradient-to-r from-teal-800 to-emerald-900 text-white p-4 sm:p-5 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-amber-400 text-slate-950 flex items-center justify-center font-bold text-lg shadow-xs">
              <Bot className="w-6 h-6 text-slate-950" />
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <h3 className="font-extrabold text-base tracking-tight text-white">
                  {language === 'vi' ? 'Cô Phượng đồng hành' : 'Ms. Phuong Career Mentor'}
                </h3>
                <span className="text-[10px] font-bold bg-amber-400 text-slate-950 px-2 py-0.5 rounded-full uppercase tracking-wider">
                  {language === 'vi' ? 'Trợ lý ảo AI' : 'AI Mentor'}
                </span>
              </div>
              <p className="text-[11px] text-teal-200">
                {language === 'vi'
                  ? 'Chung lõi hội thoại CHẠM AI • Lắng nghe & gợi ý trải nghiệm'
                  : 'Powered by CHẠM AI core • Reflective & experiential guidance'}
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            aria-label={language === 'vi' ? 'Đóng cửa sổ' : 'Close dialog'}
            className="p-2 rounded-xl text-white/80 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* AI Transparency Notice Banner */}
        <div className="bg-amber-50 px-4 py-2 border-b border-amber-200 flex items-center gap-2 text-[11px] text-amber-900 shrink-0">
          <ShieldCheck className="w-3.5 h-3.5 text-amber-700 shrink-0" />
          <span>
            {language === 'vi'
              ? 'Cô Phượng là trợ lý ảo AI hỗ trợ gợi ý hướng nghiệp tham khảo. Hãy luôn đối chiếu thông báo tuyển sinh chính thức từ website các trường.'
              : 'Ms. Phuong is an AI mentor for career guidance reference. Always verify official admissions notices directly on university websites.'}
          </span>
        </div>

        {/* Messages Container */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-5 space-y-4">
          {messages.map((m) => (
            <div
              key={m.id}
              className={`flex flex-col ${
                m.sender === 'student' ? 'items-end' : 'items-start'
              }`}
            >
              <div
                className={`max-w-[85%] rounded-2xl p-3.5 text-xs sm:text-sm leading-relaxed whitespace-pre-line shadow-xs ${
                  m.sender === 'student'
                    ? 'bg-teal-600 text-white rounded-br-xs font-medium'
                    : 'bg-slate-100 text-slate-800 rounded-bl-xs border border-slate-200/80'
                }`}
              >
                {m.text}
                {m.sender === 'phuong' && m.suggestedAction && (onNavigateTab || onOpenLab) && (
                  <div className="mt-2.5 pt-2 border-t border-slate-200/80">
                    <button
                      type="button"
                      onClick={() => handleSuggestedAction(m.suggestedAction!)}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-teal-700 text-white text-xs font-semibold hover:bg-teal-800 transition-colors cursor-pointer"
                    >
                      {m.suggestedAction.type === 'lab' ? (
                        <Box className="w-3.5 h-3.5" />
                      ) : (
                        <Compass className="w-3.5 h-3.5" />
                      )}
                      <span>{m.suggestedAction.label}</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                )}
              </div>
              {m.isOfflineNote && (
                <span className="text-[10px] text-amber-700 font-medium mt-1">
                  {language === 'vi'
                    ? '(Chế độ dữ liệu tham khảo cục bộ)'
                    : '(Local reference data mode)'}
                </span>
              )}
            </div>
          ))}

          {isLoading && (
            <div className="flex items-center gap-2 text-xs text-slate-400 font-medium">
              <span className="w-2 h-2 rounded-full bg-teal-500 animate-ping" />
              <span>
                {language === 'vi'
                  ? 'Cô Phượng đang suy nghĩ để trả lời em...'
                  : 'Ms. Phuong is thinking...'}
              </span>
            </div>
          )}

          <div ref={messagesEndRef} />
        </div>

        {/* Quick Prompts Chips */}
        <div className="px-4 py-2 border-t border-slate-100 bg-slate-50 flex items-center gap-2 overflow-x-auto scrollbar-none shrink-0">
          {quickPrompts.map((prompt, i) => (
            <button
              key={i}
              onClick={() => handleSendMessage(prompt)}
              disabled={isLoading}
              className="text-[11px] font-medium text-slate-700 bg-white hover:bg-teal-50 hover:text-teal-900 px-3 py-1.5 rounded-full border border-slate-200 whitespace-nowrap transition-colors cursor-pointer disabled:opacity-50"
            >
              {prompt}
            </button>
          ))}
        </div>

        {/* Input Bar */}
        <div className="p-3 sm:p-4 bg-white border-t border-slate-200 shrink-0">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleSendMessage();
            }}
            className="flex items-center gap-2"
          >
            <input
              type="text"
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              placeholder={
                language === 'vi'
                  ? 'Chia sẻ băn khoăn của em với Cô Phượng...'
                  : 'Share your thoughts or questions with Ms. Phuong...'
              }
              className="flex-1 px-4 py-2.5 rounded-2xl border border-slate-300 text-xs sm:text-sm focus:ring-2 focus:ring-teal-500 focus:outline-none"
            />
            <button
              type="submit"
              disabled={!inputText.trim() || isLoading}
              aria-label={language === 'vi' ? 'Gửi tin nhắn' : 'Send message'}
              className="w-10 h-10 rounded-2xl bg-teal-600 hover:bg-teal-700 disabled:opacity-40 text-white flex items-center justify-center shrink-0 shadow-xs transition-colors cursor-pointer"
            >
              <Send className="w-4 h-4" />
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};
