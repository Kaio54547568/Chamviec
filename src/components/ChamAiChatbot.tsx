import { authFetch } from '../utils/authSession';
import React, { useState, useRef, useEffect } from 'react';
import { 
  Bot, 
  X, 
  Send, 
  Sparkles, 
  ShieldCheck, 
  RotateCcw, 
  Maximize2, 
  Minimize2, 
  RefreshCw, 
  AlertCircle, 
  HelpCircle, 
  Check, 
  ChevronDown,
  Square,
  BookOpen,
  ArrowRight,
  Flag,
  EyeOff,
  Eye,
  Info
} from 'lucide-react';
import { StudentProfile } from '../types';
import { useLanguage } from '../i18n/LanguageContext';

export type ChatStatus = 'idle' | 'sending' | 'streaming' | 'completed' | 'interrupted' | 'error';

const AI_REPORTS_STORAGE_KEY = 'cham_viec_ai_reports';

type ReportReasonKey = 'inaccurate' | 'inappropriate' | 'unsafe_for_students' | 'other';

interface AiReportRecord {
  id: string;
  messageId: string;
  reason: ReportReasonKey;
  note?: string;
  messageExcerpt: string;
  language: 'vi' | 'en';
  reportedAt: string;
}

interface ChamAiChatbotProps {
  isOpen: boolean;
  onClose: () => void;
  onOpen: () => void;
  profile: StudentProfile;
  currentContext: string;
  initialPrompt?: string | null;
  onClearInitialPrompt?: () => void;
}

interface ChatMessage {
  id: string;
  sender: 'ai' | 'user';
  text: string;
  timestamp: string;
  isError?: boolean;
  errorMessage?: string;
  errorDetail?: string;
  failedPrompt?: string;
  canRetry?: boolean;
  isFallback?: boolean;
}

export const ChamAiChatbot: React.FC<ChamAiChatbotProps> = ({
  isOpen,
  onClose,
  onOpen,
  profile,
  currentContext,
  initialPrompt,
  onClearInitialPrompt,
}) => {
  const { t, language } = useLanguage();

  const initialWelcomeText = language === 'vi'
    ? `Xin chào bạn! Mình là **CHẠM AI – Người bạn đồng hành hướng nghiệp** của ứng dụng **CHẠM VIỆC**.

Mình ở đây để lắng nghe, giúp bạn:
- 🧭 Khám phá sở thích, thế mạnh bản thân và phân tích trắc nghiệm RIASEC.
- 💼 Tìm hiểu công việc thực tế, kỹ năng cần thiết và cơ hội phát triển của các ngành nghề.
- 🎓 Tra cứu điểm chuẩn, đề án tuyển sinh và tổ hợp môn có căn cứ chính thức từ các trường đại học (bao gồm cả đề án mới năm 2025).
- 🏔️ Chia sẻ thông tin chính sách ưu tiên, cử tuyển, học bổng và ký túc xá cho học sinh miền núi, vùng xa và đồng bào DTTS.

*Hôm nay bạn đang có băn khoăn hay câu hỏi nào về chọn ngành, chọn nghề cần được hỗ trợ?*`
    : `Hello! I am **CHẠM AI – Your Vocational Guidance Companion** on **CHẠM VIỆC**.

I am here to assist you with:
- 🧭 Exploring personal strengths and interpreting RIASEC interest profiles.
- 💼 Understanding day-in-the-life realities, essential skills, and career development roadmaps.
- 🎓 Accessing officially verified college admissions cutoffs, subject combinations, and 2025 scheme reforms.
- 🏔️ Policies and scholarships supporting students from ethnic minority and remote mountainous regions.

*What questions or concerns regarding careers and college majors can I assist you with today?*`;

  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'welcome_1',
      sender: 'ai',
      text: initialWelcomeText,
      timestamp: language === 'vi' ? 'Vừa xong' : 'Just now',
    },
  ]);

  // Synchronize initial welcome message when user toggles language before starting conversation
  useEffect(() => {
    setMessages((prev) => {
      if (prev.length === 1 && prev[0].id === 'welcome_1') {
        return [
          {
            id: 'welcome_1',
            sender: 'ai',
            text: initialWelcomeText,
            timestamp: language === 'vi' ? 'Vừa xong' : 'Just now',
          },
        ];
      }
      return prev;
    });
  }, [language, initialWelcomeText]);

  const [inputText, setInputText] = useState('');
  const [chatStatus, setChatStatus] = useState<ChatStatus>('idle');
  const [loadingStatus, setLoadingStatus] = useState(language === 'vi' ? 'Đang kết nối...' : 'Connecting...');
  const [isExpanded, setIsExpanded] = useState(false);
  const [showClearConfirm, setShowClearConfirm] = useState(false);
  const [reportingMessage, setReportingMessage] = useState<ChatMessage | null>(null);
  const [reportReason, setReportReason] = useState<ReportReasonKey>('inaccurate');
  const [reportNote, setReportNote] = useState('');
  const [reportSubmittedForId, setReportSubmittedForId] = useState<string | null>(null);
  const [reportedMessageIds, setReportedMessageIds] = useState<string[]>([]);
  const [hiddenMessageIds, setHiddenMessageIds] = useState<string[]>([]);

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const abortControllerRef = useRef<AbortController | null>(null);

  const quickPrompts = language === 'vi' ? [
    {
      label: '⚛️ Nghề công nghệ lượng tử làm gì?',
      text: 'Nghề điện toán lượng tử làm gì? Cần học ngành nào, kỹ năng gì và cơ hội tại Việt Nam ra sao?',
    },
    {
      label: '🌐 Nghề phiên dịch viên làm gì?',
      text: 'Nghề phiên dịch làm gì? Công việc thực tế, kỹ năng cần có và khó khăn của nghề này ra sao?',
    },
    {
      label: '⚡ Thiết kế vi mạch vs Kiểm thử chip',
      text: 'Thiết kế vi mạch khác kiểm thử chip thế nào? Hãy so sánh chi tiết công việc, kỹ năng và trường đào tạo.',
    },
    {
      label: '🏦 Giao dịch viên vs Chuyên viên tín dụng',
      text: 'So sánh giao dịch viên và chuyên viên tín dụng ngân hàng theo tiêu chí: công việc, môi trường, áp lực KPI và nhóm RIASEC.',
    },
    {
      label: '📚 Giỏi Văn và Anh nên chọn nghề gì?',
      text: 'Em thích Văn và Anh nhưng chưa biết chọn nghề gì phù hợp, hãy tư vấn cho em các hướng ngành phát triển triển vọng.',
    },
    {
      label: '🚀 Thống kê tuyển sinh 2025 mới',
      text: 'Hãy thống kê chi tiết các ngành và phương án tuyển sinh năm 2025 theo chương trình GDPT mới trong hệ thống dữ liệu?',
    },
    {
      label: '🎯 Tôi hợp nghề gì theo hồ sơ?',
      text: 'Theo bạn với hồ sơ sở thích, năng lực và kết quả trắc nghiệm của tôi thì tôi phù hợp với nhóm nghề nào nhất? Hãy phân tích theo cấu trúc: Nghề phù hợp, Vì sao phù hợp, Ngành học, Trường tham khảo và Điều cần cân nhắc.',
    },
    {
      label: '🏔️ Học sinh miền núi / DTTS',
      text: 'Em là học sinh miền núi / dân tộc thiểu số, điều kiện kinh tế gia đình còn khó khăn thì có những chính sách hỗ trợ, học bổng và các trường nào phù hợp?',
    },
  ] : [
    {
      label: '💻 Skills for Software Engineer?',
      text: 'What skills are needed for a software engineer? Outline technical foundations, soft skills, and degree programs.',
    },
    {
      label: '🌐 Translation & Interpretation Careers',
      text: 'What does an international conference interpreter do? What skills and trade-offs are involved?',
    },
    {
      label: '⚡ IC Design vs Semiconductor Testing',
      text: 'Compare IC Design and Chip Testing/Packaging in the semiconductor value chain.',
    },
    {
      label: '🎯 Career Recommendations for My Profile',
      text: 'Based on my RIASEC profile and strengths, which career fields suit me best? Outline: Suggested Careers, Why Suitable, Academic Majors, Universities, and Trade-offs.',
    },
    {
      label: '🚀 2025 Admission Reforms Summary',
      text: 'Provide a breakdown of the new 2025 admission schemes and CS K01 combination under the new Vietnamese curriculum.',
    },
  ];

  // Auto scroll to bottom
  const scrollToBottom = (behavior: ScrollBehavior = 'smooth') => {
    messagesEndRef.current?.scrollIntoView({ behavior });
  };

  useEffect(() => {
    if (messages.length > 1 || chatStatus !== 'idle') {
      scrollToBottom();
    }
  }, [messages, chatStatus]);

  // Adjust textarea height dynamically
  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
      const scrollHeight = textareaRef.current.scrollHeight;
      textareaRef.current.style.height = `${Math.min(scrollHeight, 120)}px`;
    }
  }, [inputText]);

  // Handle external trigger with pre-filled question
  useEffect(() => {
    if (initialPrompt && initialPrompt.trim()) {
      handleSendMessage(initialPrompt.trim());
      if (onClearInitialPrompt) onClearInitialPrompt();
    }
  }, [initialPrompt]);

  // Stop Generation handler (AbortController)
  const handleStopGeneration = () => {
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
      abortControllerRef.current = null;
    }
    setChatStatus('interrupted');
  };

  const handleSendMessage = async (textToSend?: string) => {
    const text = (textToSend || inputText).trim();
    if (!text || chatStatus === 'sending' || chatStatus === 'streaming') return;

    // Add user message immediately
    const userMsg: ChatMessage = {
      id: 'usr_' + Date.now(),
      sender: 'user',
      text,
      timestamp: new Date().toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' }),
    };

    setMessages((prev) => [...prev, userMsg]);
    setInputText('');
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
    }

    setChatStatus('sending');
    setLoadingStatus(language === 'vi' ? 'CHẠM AI đang suy nghĩ...' : 'CHẠM AI is thinking...');

    const controller = new AbortController();
    abortControllerRef.current = controller;

    // Prepare assistant message placeholder
    const aiMsgId = 'ai_' + Date.now();
    let accumulatedText = '';

    try {
      // Build top RIASEC summary if completed
      const topRiasecList = Object.entries(profile.riasecScores || {})
        .sort((a, b) => b[1] - a[1])
        .filter(([, val]) => val > 0)
        .slice(0, 3)
        .map(([code, val]) => `Nhóm ${code} (${val} điểm)`);

      // Format recent chat history (exclude errors, max 10 turns)
      const chatHistory = messages
        .filter((m) => !m.isError && m.text.trim())
        .slice(-10)
        .map((m) => ({
          sender: m.sender,
          text: m.text,
        }));

      // Try SSE Streaming endpoint first (/api/cham-ai/stream)
      let streamWorked = false;
      try {
        const streamResponse = await authFetch('/api/cham-ai/stream', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          signal: controller.signal,
          body: JSON.stringify({
            message: text,
            language,
            profile: {
              grade: profile.grade,
              favoriteSubjects: profile.favoriteSubjects,
              academicStrengths: profile.academicStrengths,
              activities: profile.activities,
              topRiasec: topRiasecList,
              riasecScores: profile.riasecScores,
              priorityValues: profile.priorityValues,
              savedCareers: profile.savedCareers,
              savedMajors: profile.savedMajors,
              preferredRegions: profile.preferredRegions,
              preferredProvinces: profile.preferredProvinces,
              budgetRange: profile.budgetRange,
              scholarshipInterest: profile.scholarshipInterest,
              estimatedScore: profile.estimatedScore,
              targetCombinations: profile.targetCombinations,
            },
            currentContext,
            chatHistory,
          }),
        });

        if (streamResponse.ok && streamResponse.body) {
          const reader = streamResponse.body.getReader();
          const decoder = new TextDecoder();
          let buffer = '';
          setChatStatus('streaming');

          // Add blank assistant message placeholder
          setMessages((prev) => [
            ...prev,
            {
              id: aiMsgId,
              sender: 'ai',
              text: '',
              timestamp: new Date().toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' }),
            },
          ]);

          while (true) {
            const { done, value } = await reader.read();
            if (done) break;

            buffer += decoder.decode(value, { stream: true });
            const lines = buffer.split('\n');
            buffer = lines.pop() || '';

            for (const line of lines) {
              const trimmedLine = line.trim();
              if (trimmedLine.startsWith('data: ')) {
                const dataJson = trimmedLine.slice(6).trim();
                if (!dataJson) continue;
                try {
                  const event = JSON.parse(dataJson);
                  if (event.type === 'chunk' && event.text) {
                    accumulatedText += event.text;
                    streamWorked = true;
                    setMessages((prev) =>
                      prev.map((m) => (m.id === aiMsgId ? { ...m, text: accumulatedText } : m))
                    );
                  } else if (event.type === 'error') {
                    throw new Error(event.errorMessage || 'AI đang bận, em vui lòng thử lại sau ít phút.');
                  }
                } catch (e: any) {
                  if (e.message && e.message.includes('AI đang bận')) throw e;
                }
              }
            }
          }

          if (accumulatedText.trim().length > 0) {
            setChatStatus('completed');
            abortControllerRef.current = null;
            return;
          }
        }
      } catch (streamErr: any) {
        if (controller.signal.aborted) {
          setChatStatus('interrupted');
          return;
        }
        console.warn('[CHAM AI] Streaming attempt failed or not supported, falling back to non-streaming:', streamErr);
      }

      // Non-streaming fallback: /api/cham-ai
      if (!streamWorked) {
        const response = await authFetch('/api/cham-ai', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          signal: controller.signal,
          body: JSON.stringify({
            message: text,
            language,
            profile: {
              grade: profile.grade,
              favoriteSubjects: profile.favoriteSubjects,
              academicStrengths: profile.academicStrengths,
              activities: profile.activities,
              topRiasec: topRiasecList,
              riasecScores: profile.riasecScores,
              priorityValues: profile.priorityValues,
              savedCareers: profile.savedCareers,
              savedMajors: profile.savedMajors,
              preferredRegions: profile.preferredRegions,
              preferredProvinces: profile.preferredProvinces,
              budgetRange: profile.budgetRange,
              scholarshipInterest: profile.scholarshipInterest,
              estimatedScore: profile.estimatedScore,
              targetCombinations: profile.targetCombinations,
            },
            currentContext,
            chatHistory,
          }),
        });

        const data = await response.json();

        if (!response.ok || data?.success === false) {
          const studentFriendlyMessage = language === 'vi' 
            ? 'AI đang bận, em vui lòng thử lại sau ít phút.' 
            : 'AI is currently busy. Please try again in a few moments.';
          const errorReply: ChatMessage = {
            id: 'err_' + Date.now(),
            sender: 'ai',
            text: '',
            isError: true,
            errorMessage: studentFriendlyMessage,
            failedPrompt: text,
            canRetry: true,
            timestamp: new Date().toLocaleTimeString(language === 'vi' ? 'vi-VN' : 'en-US', { hour: '2-digit', minute: '2-digit' }),
          };
          setMessages((prev) => prev.filter((m) => m.id !== aiMsgId).concat(errorReply));
          setChatStatus('error');
          return;
        }

        const replyText = data.reply || (language === 'vi' ? 'AI đang bận, em vui lòng thử lại sau ít phút.' : 'AI is currently busy. Please try again in a few moments.');
        const aiReply: ChatMessage = {
          id: 'ai_' + Date.now(),
          sender: 'ai',
          text: replyText,
          timestamp: new Date().toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' }),
        };

        setMessages((prev) => prev.filter((m) => m.id !== aiMsgId).concat(aiReply));
        setChatStatus('completed');
      }
    } catch (err: any) {
      if (controller.signal.aborted) {
        setChatStatus('interrupted');
        return;
      }
      console.error('[CHAM AI Client fetch error]', err);

      const errorReply: ChatMessage = {
        id: 'err_' + Date.now(),
        sender: 'ai',
        text: '',
        isError: true,
        errorMessage: language === 'vi' ? 'AI đang bận, em vui lòng thử lại sau ít phút.' : 'AI is currently busy. Please try again in a few moments.',
        failedPrompt: text,
        canRetry: true,
        timestamp: new Date().toLocaleTimeString(language === 'vi' ? 'vi-VN' : 'en-US', { hour: '2-digit', minute: '2-digit' }),
      };
      setMessages((prev) => prev.filter((m) => m.id !== aiMsgId).concat(errorReply));
      setChatStatus('error');
    } finally {
      abortControllerRef.current = null;
    }
  };

  const handleRetry = (failedPrompt?: string) => {
    if (!failedPrompt) return;
    setMessages((prev) => prev.filter((m) => !(m.isError && m.failedPrompt === failedPrompt)));
    handleSendMessage(failedPrompt);
  };

  const handleEditFailedPrompt = (failedPrompt?: string) => {
    if (!failedPrompt) return;
    setInputText(failedPrompt);
    setMessages((prev) => prev.filter((m) => !(m.isError && m.failedPrompt === failedPrompt)));
    if (textareaRef.current) {
      textareaRef.current.focus();
    }
  };

  const handleClearConversation = () => {
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
    }
    setMessages([
      {
        id: 'welcome_' + Date.now(),
        sender: 'ai',
        text: initialWelcomeText,
        timestamp: language === 'vi' ? 'Vừa xong' : 'Just now',
      },
    ]);
    setShowClearConfirm(false);
    setReportingMessage(null);
    setReportSubmittedForId(null);
    setReportNote('');
    setReportedMessageIds([]);
    setHiddenMessageIds([]);
    setChatStatus('idle');
  };

  const reportReasonOptions: Array<{ key: ReportReasonKey; label: string }> = [
    { key: 'inaccurate', label: t.chatbot.reportReasonInaccurate },
    { key: 'inappropriate', label: t.chatbot.reportReasonInappropriate },
    { key: 'unsafe_for_students', label: t.chatbot.reportReasonUnsafe },
    { key: 'other', label: t.chatbot.reportReasonOther },
  ];

  const handleOpenReport = (msg: ChatMessage) => {
    setReportingMessage(msg);
    setReportReason('inaccurate');
    setReportNote('');
    setReportSubmittedForId(null);
  };

  const handleCloseReport = () => {
    setReportingMessage(null);
    setReportNote('');
    setReportSubmittedForId(null);
  };

  const handleHideMessage = (messageId: string) => {
    setHiddenMessageIds((prev) => (prev.includes(messageId) ? prev : [...prev, messageId]));
  };

  const handleUnhideMessage = (messageId: string) => {
    setHiddenMessageIds((prev) => prev.filter((id) => id !== messageId));
  };

  const handleSubmitReport = (e: React.FormEvent) => {
    e.preventDefault();
    if (!reportingMessage) return;

    const record: AiReportRecord = {
      id: 'rep_' + Date.now(),
      messageId: reportingMessage.id,
      reason: reportReason,
      note: reportNote.trim() || undefined,
      messageExcerpt: reportingMessage.text.slice(0, 240),
      language,
      reportedAt: new Date().toISOString(),
    };

    try {
      const raw = localStorage.getItem(AI_REPORTS_STORAGE_KEY);
      const existing: AiReportRecord[] = raw ? JSON.parse(raw) : [];
      const next = Array.isArray(existing) ? [...existing, record].slice(-100) : [record];
      localStorage.setItem(AI_REPORTS_STORAGE_KEY, JSON.stringify(next));
    } catch (storageErr) {
      console.warn('[CHAM AI] Unable to persist report locally:', storageErr);
    }

    setReportedMessageIds((prev) =>
      prev.includes(reportingMessage.id) ? prev : [...prev, reportingMessage.id]
    );
    setReportSubmittedForId(reportingMessage.id);
  };

  useEffect(() => {
    if (!reportingMessage) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        handleCloseReport();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [reportingMessage]);

  // Keyboard shortcut handler
  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey && !e.nativeEvent.isComposing) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  // Markdown Parser for structured rendering
  const renderFormattedMessage = (content: string, isStreamingThisMessage?: boolean) => {
    if (!content) {
      if (isStreamingThisMessage) {
        return (
          <span className="inline-flex items-center gap-1.5 text-xs text-teal-700 animate-pulse">
            <span className="w-2 h-2 rounded-full bg-teal-500 animate-ping" />
            <span>{language === 'vi' ? 'Đang phản hồi từng chữ...' : 'Streaming response...'}</span>
          </span>
        );
      }
      return null;
    }

    const lines = content.split('\n');
    const elements: React.ReactNode[] = [];
    let tableBuffer: string[] = [];

    const flushTable = () => {
      if (tableBuffer.length === 0) return;
      const rows = tableBuffer
        .filter((l) => !l.includes('---'))
        .map((l) =>
          l
            .split('|')
            .filter((_, idx, arr) => idx > 0 && idx < arr.length - 1)
            .map((c) => c.trim())
        );

      if (rows.length > 0) {
        const headerRow = rows[0];
        const bodyRows = rows.slice(1);

        elements.push(
          <div key={'tbl_' + elements.length} className="overflow-x-auto my-3 rounded-xl border border-teal-200/90 shadow-2xs">
            <table className="w-full text-xs text-left border-collapse">
              <thead>
                <tr className="bg-teal-100/80 text-teal-950 font-bold border-b border-teal-200">
                  {headerRow.map((th, i) => (
                    <th key={i} className="p-2 sm:p-2.5 whitespace-nowrap bg-teal-200/50">
                      {parseInlineStyles(th)}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-teal-100 bg-white">
                {bodyRows.map((row, rIdx) => (
                  <tr key={rIdx} className={rIdx % 2 === 1 ? 'bg-teal-50/40' : 'bg-white'}>
                    {row.map((cell, cIdx) => (
                      <td key={cIdx} className="p-2 sm:p-2.5 text-slate-700 align-top">
                        {parseInlineStyles(cell)}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        );
      }
      tableBuffer = [];
    };

    lines.forEach((line, idx) => {
      const trimmed = line.trim();

      if (trimmed.startsWith('|') && trimmed.endsWith('|')) {
        tableBuffer.push(trimmed);
      } else {
        flushTable();

        // Detect curated database fallback banner
        if (trimmed.includes('[Thông tin từ kho nghề') || trimmed.includes('[Verified CHẠM VIỆC Database')) {
          elements.push(
            <div key={'curated_' + idx} className="my-2 p-2.5 rounded-xl bg-teal-50 border border-teal-300 text-teal-900 text-xs font-bold flex items-center gap-2">
              <BookOpen className="w-4 h-4 text-teal-600 shrink-0" />
              <span>
                {language === 'vi'
                  ? 'Dữ liệu đối chiếu từ Kho Nghề & Điểm Tuyển Sinh CHẠM VIỆC'
                  : 'Verified Data from CHẠM VIỆC Career & Admissions Repository'}
              </span>
            </div>
          );
        } else if (!trimmed) {
          elements.push(<div key={'sp_' + idx} className="h-2" />);
        } else if (trimmed.startsWith('### ')) {
          elements.push(
            <h4 key={'h_' + idx} className="font-bold text-teal-950 text-sm mt-3 mb-1 flex items-center gap-1.5 border-b border-teal-100 pb-1">
              <span className="w-2 h-2 rounded-full bg-teal-600 inline-block"></span>
              {parseInlineStyles(trimmed.slice(4))}
            </h4>
          );
        } else if (trimmed.startsWith('## ')) {
          elements.push(
            <h3 key={'h2_' + idx} className="font-extrabold text-teal-900 text-sm mt-3 mb-1.5">
              {parseInlineStyles(trimmed.slice(3))}
            </h3>
          );
        } else if (trimmed.startsWith('- ') || trimmed.startsWith('* ') || trimmed.startsWith('• ')) {
          const bulletText = trimmed.replace(/^[-*•]\s+/, '');
          elements.push(
            <div key={'li_' + idx} className="flex items-start gap-2 pl-1.5 my-1 text-slate-800">
              <span className="text-teal-600 font-bold text-sm leading-none shrink-0 mt-0.5">•</span>
              <div className="flex-1 leading-relaxed">{parseInlineStyles(bulletText)}</div>
            </div>
          );
        } else if (/^\d+\.\s+/.test(trimmed)) {
          const numMatch = trimmed.match(/^(\d+)\.\s+(.*)$/);
          elements.push(
            <div key={'num_' + idx} className="flex items-start gap-2 pl-1.5 my-1 text-slate-800">
              <span className="font-bold text-teal-700 text-xs shrink-0 mt-0.5">{numMatch ? numMatch[1] + '.' : '•'}</span>
              <div className="flex-1 leading-relaxed">{parseInlineStyles(numMatch ? numMatch[2] : trimmed)}</div>
            </div>
          );
        } else {
          elements.push(
            <p key={'p_' + idx} className="text-slate-800 leading-relaxed my-1">
              {parseInlineStyles(trimmed)}
            </p>
          );
        }
      }
    });

    flushTable();

    return (
      <div className="space-y-0.5">
        {elements}
        {isStreamingThisMessage && (
          <span className="inline-block w-1.5 h-3.5 bg-teal-600 ml-1 animate-pulse align-middle" />
        )}
      </div>
    );
  };

  const parseInlineStyles = (str: string) => {
    const parts = str.split(/(\*\*.*?\*\*|\*.*?\*)/g);
    return parts.map((part, i) => {
      if (part.startsWith('**') && part.endsWith('**')) {
        return (
          <strong key={i} className="font-bold text-slate-950">
            {part.slice(2, -2)}
          </strong>
        );
      }
      if (part.startsWith('*') && part.endsWith('*')) {
        return (
          <em key={i} className="italic text-slate-600">
            {part.slice(1, -1)}
          </em>
        );
      }
      return part;
    });
  };

  const isBusy = chatStatus === 'sending' || chatStatus === 'streaming';

  return (
    <>
      {/* FLOATING TRIGGER BUTTON */}
      {!isOpen && (
        <button
          onClick={onOpen}
          aria-label={language === "vi" ? "Mở CHẠM AI Trợ lý hướng nghiệp" : "Open CHẠM AI Career Assistant"}
          className="chat-launcher cv-ai-fab fixed bottom-[calc(84px+env(safe-area-inset-bottom))] right-4 md:bottom-6 md:right-6 z-40"
        >
          <span className="cv-ai-fab__logo">
            <img src="/logo.png" alt="" width={32} height={32} />
            <span className="cv-ai-fab__dot" aria-hidden="true" />
          </span>
          <span className="cv-ai-fab__label">CHẠM AI</span>
          <Sparkles className="w-4 h-4 text-amber-200" aria-hidden="true" />
        </button>
      )}

      {/* CHAT POPUP / DRAWER */}
      {isOpen && (
        <div className="chat-panel fixed inset-0 sm:inset-auto sm:bottom-4 sm:right-4 z-50 flex flex-col items-end w-full sm:w-auto animate-in fade-in slide-in-from-bottom-4 duration-200">
          <div
            className={`relative bg-(--md-sys-color-surface-container-lowest) sm:rounded-[28px] sm:border sm:border-(--md-sys-color-outline-variant) sm:shadow-(--md-sys-elevation-float) flex flex-col overflow-hidden transition-all duration-300 font-(family-name:--font-body) ${
              isExpanded
                ? 'w-full sm:w-[720px] h-dvh sm:h-[820px] sm:max-h-[95dvh]'
                : 'w-full sm:w-[460px] h-dvh sm:h-[640px] sm:max-h-[90dvh]'
            }`}
          >
            {/* Header */}
            <div className="bg-(--md-sys-color-ink) text-white px-3 pb-3 pt-[calc(12px+env(safe-area-inset-top))] sm:pt-3.5 sm:px-4 flex items-center justify-between gap-2 shrink-0">
              <div className="flex items-center gap-2.5 min-w-0">
                <div className="w-10 h-10 rounded-2xl bg-white p-1 flex items-center justify-center shrink-0">
                  <img src="/logo.png" alt="" aria-hidden="true" className="w-full h-full object-contain" />
                </div>
                <div className="min-w-0">
                  <div className="flex items-center gap-1.5 flex-wrap">
                    <h3 className="cv-font-display font-bold text-base leading-snug text-white">
                      CHẠM AI
                    </h3>
                    <span className="text-[11px] font-semibold bg-(--cv-amber-container) text-(--cv-on-amber-container) px-2 py-0.5 rounded-full leading-snug">
                      {language === "vi" ? "Người bạn đồng hành" : "Career Companion"}
                    </span>
                    {chatStatus === 'streaming' && (
                      <span className="text-[11px] font-medium text-teal-100 bg-white/15 px-2 py-0.5 rounded-full leading-snug">
                        {language === "vi" ? "Đang truyền dữ liệu..." : "Streaming response..."}
                      </span>
                    )}
                  </div>
                  <p className="text-xs leading-snug text-white/80 truncate">
                    {language === "vi" ? "Dữ liệu tuyển sinh chính thức • Hiểu năng lực cá nhân" : "Verified Admissions Data • Self-Insight"}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-0.5 text-white shrink-0">
                {/* Clear chat button */}
                <button
                  onClick={() => setShowClearConfirm(true)}
                  className="w-11 h-11 grid place-items-center rounded-full hover:bg-white/15 active:bg-white/20 transition-colors"
                  title={language === "vi" ? "Xóa cuộc trò chuyện để bắt đầu lại" : "Reset conversation"}
                  aria-label="Xóa cuộc trò chuyện"
                >
                  <RotateCcw className="w-5 h-5" />
                </button>

                {/* Expand / Minimize toggle button */}
                <button
                  onClick={() => setIsExpanded(!isExpanded)}
                  className="w-11 h-11 hidden sm:grid place-items-center rounded-full hover:bg-white/15 active:bg-white/20 transition-colors"
                  title={isExpanded ? (language === "vi" ? "Thu nhỏ" : "Minimize") : (language === "vi" ? "Mở rộng" : "Expand")}
                  aria-label="Thu nhỏ hoặc mở rộng khung chat"
                >
                  {isExpanded ? <Minimize2 className="w-5 h-5" /> : <Maximize2 className="w-5 h-5" />}
                </button>

                {/* Close button */}
                <button
                  onClick={onClose}
                  className="w-11 h-11 grid place-items-center rounded-full hover:bg-white/15 active:bg-white/20 transition-colors"
                  title={language === "vi" ? "Đóng cửa sổ chat" : "Close chat"}
                  aria-label="Đóng cửa sổ chat"
                >
                  <X className="w-6 h-6" />
                </button>
              </div>
            </div>

            {/* Clear conversation confirmation banner */}
            {showClearConfirm && (
              <div className="bg-(--cv-amber-container) border-b border-(--md-sys-color-outline-variant) px-3.5 py-3 text-sm text-(--cv-on-amber-container) flex flex-wrap items-center justify-between gap-2 shrink-0 animate-in fade-in">
                <div className="flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 text-(--cv-amber) shrink-0" />
                  <span>{language === "vi" ? "Xóa toàn bộ tin nhắn trò chuyện hiện tại?" : "Clear all current chat messages?"}</span>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => setShowClearConfirm(false)}
                    className="min-h-11 px-4 rounded-full bg-white text-(--md-sys-color-on-surface) text-xs font-semibold border border-(--md-sys-color-outline-variant) cursor-pointer"
                  >
                    {language === "vi" ? "Hủy" : "Cancel"}
                  </button>
                  <button
                    onClick={handleClearConversation}
                    className="min-h-11 px-4 rounded-full bg-(--md-sys-color-primary) text-white text-xs font-bold cursor-pointer"
                  >
                    {language === "vi" ? "Xác nhận" : "Confirm"}
                  </button>
                </div>
              </div>
            )}

            {/* AI-Generated Content Disclaimer Banner */}
            <div
              role="note"
              className="bg-(--cv-amber-container) px-3.5 py-2 border-b border-(--md-sys-color-outline-variant) text-xs leading-snug text-(--cv-on-amber-container) flex items-start gap-2 shrink-0"
            >
              <Info className="w-4 h-4 text-(--cv-amber) shrink-0 mt-0.5" />
              <span>{t.chatbot.aiDisclaimer}</span>
            </div>

            {/* Chat Messages scroll area */}
            <div className="flex-1 min-h-0 overflow-y-auto overscroll-contain p-3.5 sm:p-4 space-y-3.5 bg-(--md-sys-color-surface-container-low)">
              {messages.map((m, idx) => {
                const isLatestAi = m.sender === 'ai' && idx === messages.length - 1;
                const isCurrentlyStreaming = isLatestAi && chatStatus === 'streaming';
                const isReported = reportedMessageIds.includes(m.id);
                const isHidden = hiddenMessageIds.includes(m.id);
                const canReport =
                  m.sender === 'ai' &&
                  !m.isError &&
                  !isCurrentlyStreaming &&
                  m.text.trim().length > 0;

                return (
                  <div
                    key={m.id}
                    className={`flex flex-col ${
                      m.sender === 'user' ? 'items-end' : 'items-start'
                    }`}
                  >
                    {/* Normal message or hidden placeholder */}
                    {!m.isError && isHidden && (
                      <div className="max-w-[92%] sm:max-w-[85%] rounded-2xl px-3.5 py-2.5 text-xs bg-(--md-sys-color-surface-container) border border-(--md-sys-color-outline-variant) text-(--md-sys-color-on-surface-variant) flex flex-wrap items-center justify-between gap-2.5">
                        <span className="inline-flex items-center gap-1.5">
                          <EyeOff className="w-3.5 h-3.5 shrink-0" />
                          <span>{t.chatbot.reportHiddenNotice}</span>
                        </span>
                        <button
                          type="button"
                          onClick={() => handleUnhideMessage(m.id)}
                          className="min-h-9 text-(--md-sys-color-primary) font-semibold underline inline-flex items-center gap-1 cursor-pointer"
                        >
                          <Eye className="w-3 h-3" />
                          <span>{t.chatbot.reportShowAgain}</span>
                        </button>
                      </div>
                    )}

                    {!m.isError && !isHidden && (
                      <div
                        className={`max-w-[92%] sm:max-w-[85%] rounded-[20px] px-3.5 py-3 text-sm leading-relaxed ${
                          m.sender === 'user'
                            ? 'bg-(--md-sys-color-primary) text-white rounded-br-md font-medium'
                            : 'bg-white text-(--md-sys-color-on-surface) rounded-bl-md border border-(--md-sys-color-outline-variant)'
                        }`}
                      >
                        {m.sender === 'ai'
                          ? renderFormattedMessage(m.text, isCurrentlyStreaming)
                          : m.text}
                      </div>
                    )}

                    {/* Error message bubble */}
                    {m.isError && (
                      <div className="max-w-[92%] sm:max-w-[85%] rounded-[20px] rounded-bl-md p-3.5 sm:p-4 text-xs bg-(--cv-amber-container) border border-(--md-sys-color-outline-variant) text-(--cv-on-amber-container) space-y-3">
                        <div className="flex items-start gap-2.5">
                          <AlertCircle className="w-4 h-4 text-(--cv-amber) shrink-0 mt-0.5" />
                          <div className="space-y-1">
                            <p className="font-bold text-sm leading-snug">
                              {m.errorMessage || (language === 'vi' ? 'AI đang bận, em vui lòng thử lại sau ít phút.' : 'AI is currently busy. Please try again in a few moments.')}
                            </p>
                            {m.failedPrompt && (
                              <div className="text-xs text-(--md-sys-color-on-surface) bg-white/80 p-2 rounded-xl border border-(--md-sys-color-outline-variant) mt-1">
                                <span className="font-semibold block text-xs text-(--md-sys-color-primary)">
                                  {language === 'vi' ? 'Câu hỏi của em được giữ nguyên:' : 'Your question was preserved:'}
                                </span>
                                <span className="italic line-clamp-3 mt-0.5">"{m.failedPrompt}"</span>
                              </div>
                            )}
                          </div>
                        </div>

                        {m.canRetry && m.failedPrompt && (
                          <div className="pt-1 flex flex-wrap items-center gap-2">
                            <button
                              onClick={() => handleRetry(m.failedPrompt)}
                              className="flex items-center gap-1.5 min-h-11 px-4 rounded-full bg-(--md-sys-color-primary) text-white font-bold text-xs active:scale-95 transition-transform cursor-pointer"
                            >
                              <RefreshCw className="w-3.5 h-3.5" />
                              <span>{language === 'vi' ? 'Thử lại ngay' : 'Retry now'}</span>
                            </button>
                            <button
                              onClick={() => handleEditFailedPrompt(m.failedPrompt)}
                              className="flex items-center gap-1.5 min-h-11 px-4 rounded-full bg-white text-(--md-sys-color-on-surface) font-semibold text-xs border border-(--md-sys-color-outline-variant) transition-colors cursor-pointer"
                            >
                              <span>{language === 'vi' ? 'Chỉnh sửa câu hỏi' : 'Edit question'}</span>
                            </button>
                          </div>
                        )}
                      </div>
                    )}

                    <div className="flex flex-wrap items-center gap-1.5 mt-1 text-xs text-(--md-sys-color-on-surface-variant) px-1">
                      <span>{m.timestamp}</span>
                      {canReport && !isHidden && (
                        isReported ? (
                          <>
                            <span className="inline-flex items-center gap-1 text-(--md-sys-color-on-primary-container) bg-(--md-sys-color-primary-container) px-2 py-1 rounded-full font-medium">
                              <Check className="w-3.5 h-3.5" />
                              <span>{t.chatbot.reportedBadge}</span>
                            </span>
                            <button
                              type="button"
                              onClick={() => handleHideMessage(m.id)}
                              className="inline-flex items-center gap-1 min-h-9 text-(--md-sys-color-on-surface-variant) px-2.5 rounded-full hover:bg-(--md-sys-color-surface-container-high) transition-colors cursor-pointer"
                            >
                              <EyeOff className="w-3 h-3" />
                              <span>{t.chatbot.reportHideMessage}</span>
                            </button>
                          </>
                        ) : (
                          <button
                            type="button"
                            onClick={() => handleOpenReport(m)}
                            aria-label={
                              language === 'vi'
                                ? 'Báo cáo phản hồi AI này'
                                : 'Report this AI response'
                            }
                            className="inline-flex items-center gap-1 min-h-9 text-(--md-sys-color-on-surface-variant) px-2.5 rounded-full hover:text-rose-700 hover:bg-rose-50 transition-colors cursor-pointer"
                          >
                            <Flag className="w-3.5 h-3.5" />
                            <span>{t.chatbot.reportBtn}</span>
                          </button>
                        )
                      )}
                    </div>
                  </div>
                );
              })}

              {/* Sending status when no chunk arrived yet */}
              {chatStatus === 'sending' && (
                <div className="flex items-center gap-2.5 px-3.5 py-3 rounded-[20px] bg-white border border-(--md-sys-color-outline-variant) text-xs text-(--md-sys-color-primary) w-fit">
                  <div className="flex gap-1">
                    <span className="w-2 h-2 rounded-full bg-teal-600 animate-bounce"></span>
                    <span className="w-2 h-2 rounded-full bg-teal-500 animate-bounce [animation-delay:0.2s]"></span>
                    <span className="w-2 h-2 rounded-full bg-amber-500 animate-bounce [animation-delay:0.4s]"></span>
                  </div>
                  <span className="font-medium">{loadingStatus}</span>
                </div>
              )}

              {chatStatus === 'interrupted' && (
                <div className="p-3 rounded-2xl bg-(--md-sys-color-surface-container) border border-(--md-sys-color-outline-variant) text-(--md-sys-color-on-surface-variant) text-xs flex items-center justify-between gap-2">
                  <span>{language === "vi" ? "Đã dừng câu trả lời theo yêu cầu của em." : "Generation paused upon request."}</span>
                  <button
                    onClick={() => handleRetry(messages[messages.length - 1]?.text)}
                    className="min-h-11 text-(--md-sys-color-primary) font-bold hover:underline"
                  >
                    {language === "vi" ? "Tiếp tục hỏi →" : "Continue asking →"}
                  </button>
                </div>
              )}

              <div ref={messagesEndRef} />
            </div>

            {/* Quick Prompts Chips */}
            <div className="px-3 py-2 bg-(--md-sys-color-surface-container-low) border-t border-(--md-sys-color-outline-variant) overflow-x-auto scrollbar-none flex items-center gap-2 shrink-0">
              <span className="text-xs text-(--md-sys-color-on-surface-variant) font-semibold shrink-0 hidden sm:inline">{language === "vi" ? "Gợi ý câu hỏi:" : "Suggested Questions:"}</span>
              {quickPrompts.map((btn, idx) => (
                <button
                  key={idx}
                  onClick={() => handleSendMessage(btn.text)}
                  disabled={isBusy}
                  className="min-h-10 px-3.5 rounded-full bg-white border border-(--md-sys-color-outline-variant) text-xs font-medium text-(--md-sys-color-on-surface) whitespace-nowrap transition-colors cursor-pointer disabled:opacity-50 active:bg-(--md-sys-color-primary-container)"
                >
                  {btn.label}
                </button>
              ))}
            </div>

            {/* Input Form with Stop / Send toggle */}
            <div className="px-3 pt-3 pb-[calc(12px+env(safe-area-inset-bottom))] bg-(--md-sys-color-surface-container-lowest) border-t border-(--md-sys-color-outline-variant) shrink-0">
              <div className="flex items-end gap-2">
                <textarea
                  ref={textareaRef}
                  rows={1}
                  value={inputText}
                  onChange={(e) => setInputText(e.target.value)}
                  onKeyDown={handleKeyDown}
                  placeholder={
                    isBusy
                      ? (language === 'vi' ? 'AI đang phản hồi... bấm Dừng để ngừng' : 'AI is replying... tap Stop to pause')
                      : (language === 'vi' ? 'Nhập câu hỏi cho CHẠM AI...' : 'Ask CHẠM AI a question...')
                  }
                  disabled={isBusy}
                  className="flex-1 min-h-12 px-4 py-3 rounded-3xl bg-white border border-(--md-sys-color-outline) text-base sm:text-sm text-(--md-sys-color-on-surface) placeholder:text-(--md-sys-color-on-surface-variant) focus:border-(--md-sys-color-secondary) focus:ring-2 focus:ring-(--md-sys-color-secondary) focus:outline-none resize-none max-h-28 overflow-y-auto leading-relaxed disabled:bg-(--md-sys-color-surface-container)"
                />

                {isBusy ? (
                  <button
                    type="button"
                    onClick={handleStopGeneration}
                    aria-label="Dừng phản hồi"
                    className="px-4 h-12 rounded-full bg-rose-700 hover:bg-rose-800 text-white font-bold text-xs flex items-center gap-1.5 shrink-0 active:scale-95 transition-all cursor-pointer"
                    title="Dừng phản hồi"
                  >
                    <Square className="w-3.5 h-3.5 fill-current" />
                    <span>{language === "vi" ? "Dừng" : "Stop"}</span>
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => handleSendMessage()}
                    disabled={!inputText.trim()}
                    aria-label="Gửi tin nhắn"
                    className="w-12 h-12 rounded-full bg-(--md-sys-color-primary) disabled:opacity-40 text-white flex items-center justify-center shrink-0 transition-colors cursor-pointer active:scale-95"
                  >
                    <Send className="w-5 h-5" />
                  </button>
                )}
              </div>
              <div className="mt-1.5 flex items-center justify-between gap-2 text-xs text-(--md-sys-color-on-surface-variant) px-1">
                <span className="hidden sm:inline">{language === "vi" ? "Shift + Enter để xuống dòng" : "Shift + Enter for new line"}</span>
                <span>{language === "vi" ? "CHẠM AI • Đồng hành hướng nghiệp" : "CHẠM AI • Career Companion"}</span>
              </div>
            </div>

            {/* AI Response Report Overlay */}
            {reportingMessage && (
              <div
                role="dialog"
                aria-modal="true"
                aria-labelledby="cham-ai-report-title"
                onClick={handleCloseReport}
                className="absolute inset-0 z-20 bg-[rgb(31_27_19/0.42)] flex items-end sm:items-center justify-center p-3 sm:p-4 pb-[calc(12px+env(safe-area-inset-bottom))]"
              >
                <div
                  onClick={(e) => e.stopPropagation()}
                  className="bg-(--md-sys-color-surface-container-lowest) rounded-[28px] border border-(--md-sys-color-outline-variant) shadow-(--md-sys-elevation-float) w-full max-w-md max-h-[88%] overflow-y-auto p-4 sm:p-5 space-y-3.5"
                >
                  <div className="flex items-start justify-between gap-2 pb-2.5 border-b border-(--md-sys-color-outline-variant)">
                    <div className="flex items-center gap-2">
                      <div className="w-8 h-8 rounded-xl bg-rose-50 text-rose-700 flex items-center justify-center shrink-0">
                        <Flag className="w-4 h-4" />
                      </div>
                      <h4 id="cham-ai-report-title" className="cv-heading text-base">
                        {t.chatbot.reportModalTitle}
                      </h4>
                    </div>
                    <button
                      type="button"
                      onClick={handleCloseReport}
                      aria-label={t.common.close}
                      className="w-11 h-11 -mr-2 -mt-1.5 grid place-items-center rounded-full text-(--md-sys-color-on-surface-variant) hover:bg-(--md-sys-color-surface-container-high) transition-colors cursor-pointer"
                    >
                      <X className="w-5 h-5" />
                    </button>
                  </div>

                  {reportSubmittedForId === reportingMessage.id ? (
                    <div className="space-y-4 py-2 text-center">
                      <div className="w-11 h-11 rounded-full bg-(--md-sys-color-primary-container) text-(--md-sys-color-on-primary-container) flex items-center justify-center mx-auto">
                        <Check className="w-5 h-5" />
                      </div>
                      <p className="text-sm font-bold text-(--md-sys-color-on-surface) leading-relaxed">
                        {t.chatbot.reportSuccessTitle}
                      </p>
                      <div className="flex flex-wrap items-center justify-center gap-2 pt-1">
                        <button
                          type="button"
                          onClick={() => {
                            handleHideMessage(reportingMessage.id);
                            handleCloseReport();
                          }}
                          className="min-h-11 px-4 rounded-full bg-(--md-sys-color-surface-container-high) text-(--md-sys-color-on-surface) font-semibold text-xs inline-flex items-center gap-1.5 cursor-pointer"
                        >
                          <EyeOff className="w-3.5 h-3.5" />
                          <span>{t.chatbot.reportHideMessage}</span>
                        </button>
                        <button
                          type="button"
                          onClick={handleCloseReport}
                          className="min-h-11 px-5 rounded-full bg-(--md-sys-color-primary) text-white font-bold text-xs cursor-pointer"
                        >
                          {t.common.close}
                        </button>
                      </div>
                    </div>
                  ) : (
                    <form onSubmit={handleSubmitReport} className="space-y-3.5 text-sm">
                      <p className="text-(--md-sys-color-on-surface-variant) leading-relaxed">
                        {t.chatbot.reportModalSubtitle}
                      </p>

                      <div className="space-y-2" role="radiogroup" aria-label={t.chatbot.reportModalTitle}>
                        {reportReasonOptions.map((option) => {
                          const selected = reportReason === option.key;
                          return (
                            <label
                              key={option.key}
                              className={`flex items-center gap-2.5 min-h-12 px-3 rounded-2xl border transition-colors cursor-pointer ${
                                selected
                                  ? 'bg-(--md-sys-color-primary-container) border-(--md-sys-color-primary) text-(--md-sys-color-on-primary-container) font-semibold'
                                  : 'bg-(--md-sys-color-surface-container-low) border-(--md-sys-color-outline-variant) text-(--md-sys-color-on-surface)'
                              }`}
                            >
                              <input
                                type="radio"
                                name="cham_ai_report_reason"
                                value={option.key}
                                checked={selected}
                                onChange={() => setReportReason(option.key)}
                                className="accent-(--md-sys-color-primary) w-5 h-5 shrink-0"
                              />
                              <span>{option.label}</span>
                            </label>
                          );
                        })}
                      </div>

                      <div className="space-y-1">
                        <label
                          htmlFor="cham-ai-report-note"
                          className="block font-semibold text-(--md-sys-color-on-surface)"
                        >
                          {t.chatbot.reportNoteLabel}
                        </label>
                        <textarea
                          id="cham-ai-report-note"
                          rows={2}
                          value={reportNote}
                          onChange={(e) => setReportNote(e.target.value)}
                          placeholder={t.chatbot.reportNotePlaceholder}
                          className="w-full p-3 rounded-2xl border border-(--md-sys-color-outline) text-base sm:text-sm text-(--md-sys-color-on-surface) focus:ring-2 focus:ring-(--md-sys-color-secondary) focus:border-(--md-sys-color-secondary) focus:outline-none resize-none"
                        />
                      </div>

                      <div className="flex items-center justify-end gap-2 pt-1">
                        <button
                          type="button"
                          onClick={handleCloseReport}
                          className="min-h-11 px-4 rounded-full border border-(--md-sys-color-outline) text-(--md-sys-color-on-surface) font-semibold hover:bg-(--md-sys-color-surface-container-low) cursor-pointer"
                        >
                          {t.common.cancel}
                        </button>
                        <button
                          type="submit"
                          className="min-h-11 px-5 rounded-full bg-(--md-sys-color-primary) text-white font-bold cursor-pointer"
                        >
                          {t.chatbot.reportSubmit}
                        </button>
                      </div>
                    </form>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </>
  );
};
