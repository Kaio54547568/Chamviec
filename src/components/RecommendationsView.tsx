import { IncompleteProfileNotice } from './IncompleteProfileNotice';
import React, { useState, useMemo } from 'react';
import {
  Sparkles,
  PlayCircle,
  GraduationCap,
  AlertTriangle,
  TrendingUp,
  CheckCircle2,
  Bookmark,
  ArrowRight,
  Info,
  ShieldCheck,
  Search,
  Filter,
  Layers,
  Scale,
  X,
  ChevronRight,
  Compass,
  SlidersHorizontal,
  ChevronDown
} from 'lucide-react';
import { StudentProfile, Career } from '../types';
import { generateRecommendations } from '../utils/recommendation';
import { saveStudentProfile } from '../utils/storage';
import { CAREERS_DATA } from '../data/careers';
import { useCatalogVersion } from '../utils/catalog';
import { useLanguage } from '../i18n/LanguageContext';
import { localizeCareer } from '../utils/i18nData';

interface RecommendationsViewProps {
  profile: StudentProfile;
  setProfile: React.Dispatch<React.SetStateAction<StudentProfile>>;
  onOpenTask: (taskId: string) => void;
  onSelectMajor: (majorId: string) => void;
}

// 20 Standard Groups
const CAREER_GROUPS_LIST = [
  { id: 'ALL', name: 'Tất cả 20 nhóm' },
  { id: 'cong-nghe-thong-tin', name: 'Công nghệ thông tin & Trí tuệ nhân tạo' },
  { id: 'ky-thuat-che-tao', name: 'Kỹ thuật - Chế tạo & Tự động hoá' },
  { id: 'dien-tu-ban-dan', name: 'Điện tử - Viễn thông & Bán dẫn' },
  { id: 'xay-dung-kien-truc', name: 'Xây dựng - Kiến trúc & Đô thị' },
  { id: 'y-khoa-suc-khoe', name: 'Y khoa - Dược học & Khoa học Sức khỏe' },
  { id: 'kinh-te-tai-chinh', name: 'Kinh tế - Tài chính & Ngân hàng' },
  { id: 'kinh-doanh-thuong-mai', name: 'Kinh doanh - Thương mại & Marketing' },
  { id: 'luat-chinh-tri', name: 'Luật học - Quản lý Nhà nước & Chính sách' },
  { id: 'giao-duc-su-pham', name: 'Giáo dục - Sư phạm & Khảo thí' },
  { id: 'khoa-hoc-tu-nhien', name: 'Khoa học Tự nhiên & Đời sống' },
  { id: 'nong-lam-thuy-san', name: 'Nông nghiệp - Lâm nghiệp & Thủy sản' },
  { id: 'khoa-hoc-xa-hoi', name: 'Khoa học Xã hội - Nhân văn & Tâm lý' },
  { id: 'ngon-ngu-quoc-te', name: 'Ngôn ngữ - Văn hoá & Quan hệ Quốc tế' },
  { id: 'truyen-thong-bao-chi', name: 'Truyền thông - Báo chí & Xuất bản' },
  { id: 'nghe-thuat-thiet-ke', name: 'Nghệ thuật - Thiết kế & Sáng tạo Số' },
  { id: 'du-lich-khach-san', name: 'Du lịch - Khách sạn & Ẩm thực' },
  { id: 'logistics-chuoi-cung-ung', name: 'Logistics - Vận tải & Chuỗi Cung ứng' },
  { id: 'nang-luong-moi-truong', name: 'Năng lượng - Môi trường & Biến đổi Khí hậu' },
  { id: 'the-thao-suc-khoe', name: 'Thể dục - Thể thao & Chăm sóc Thể chất' },
  { id: 'an-ninh-cong-nghe', name: 'An ninh mạng & An toàn Thông tin Quốc gia' },
];

function cleanVietnamese(str: string): string {
  if (!str) return '';
  return str
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/đ/g, 'd')
    .replace(/Đ/g, 'd')
    .trim();
}

const FALLBACK_IMG = 'https://images.unsplash.com/photo-1522071820081-009f0129c71c?auto=format&fit=crop&w=800&q=80';

const chipBtn = (active: boolean) =>
  `min-h-[44px] px-4 rounded-full text-sm font-semibold whitespace-nowrap transition-colors inline-flex items-center gap-1.5 ${
    active
      ? 'bg-[var(--md-sys-color-primary)] text-[var(--md-sys-color-on-primary)]'
      : 'bg-[var(--md-sys-color-surface-container-low)] text-[var(--md-sys-color-on-surface)] border border-[var(--md-sys-color-outline-variant)] hover:bg-[var(--md-sys-color-surface-container)]'
  }`;

export const RecommendationsView: React.FC<RecommendationsViewProps> = ({
  profile,
  setProfile,
  onOpenTask,
  onSelectMajor
}) => {
  const [activeTab, setActiveTab] = useState<'recommended' | 'directory'>('recommended');
  const [feedbackState, setFeedbackState] = useState<Record<string, string>>({});

  // Directory state
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedGroup, setSelectedGroup] = useState<string>('ALL');
  const [selectedExpType, setSelectedExpType] = useState<string>('ALL');
  const [visibleCount, setVisibleCount] = useState<number>(10);
  const [showMobileFilters, setShowMobileFilters] = useState(false);
  const [expandedCardIds, setExpandedCardIds] = useState<string[]>([]);
  const [comparisonList, setComparisonList] = useState<Career[]>([]);
  const [isCompareModalOpen, setIsCompareModalOpen] = useState(false);
  const [selectedCareerDetail, setSelectedCareerDetail] = useState<Career | null>(null);

  const { t, language } = useLanguage();
  const vi = language === 'vi';
  const catalogVersion = useCatalogVersion();
  const snapshot = useMemo(
    () => generateRecommendations(profile, language),
    [profile, language, catalogVersion]
  );

  const localizedCareersData = useMemo(() => {
    return CAREERS_DATA.map(c => localizeCareer(c, language));
  }, [language, catalogVersion]);

  const localizedComparisonList = useMemo(() => {
    return comparisonList.map(c => {
      const raw = CAREERS_DATA.find(item => item.id === c.id) || c;
      return localizeCareer(raw, language);
    });
  }, [comparisonList, language]);

  const localizedSelectedCareerDetail = useMemo(() => {
    if (!selectedCareerDetail) return null;
    const raw = CAREERS_DATA.find(item => item.id === selectedCareerDetail.id) || selectedCareerDetail;
    return localizeCareer(raw, language);
  }, [selectedCareerDetail, language]);

  const handleToggleSaveCareer = (careerId: string) => {
    const current = [...(profile.savedCareers || [])];
    const index = current.indexOf(careerId);
    if (index > -1) {
      current.splice(index, 1);
    } else {
      current.push(careerId);
    }
    const updated = { ...profile, savedCareers: current };
    setProfile(updated);
    saveStudentProfile(updated);
  };

  const handleSetFeedback = (careerId: string, feedback: string) => {
    setFeedbackState({ ...feedbackState, [careerId]: feedback });
  };

  const handleToggleCompare = (career: Career) => {
    if (comparisonList.some(c => c.id === career.id)) {
      setComparisonList(comparisonList.filter(c => c.id !== career.id));
    } else {
      if (comparisonList.length >= 3) {
        return; // Max 3
      }
      setComparisonList([...comparisonList, career]);
    }
  };

  // Filter careers in Directory
  const filteredCareers = useMemo(() => {
    let result = localizedCareersData;

    if (selectedGroup !== 'ALL') {
      result = result.filter(c => c.group === selectedGroup);
    }

    if (selectedExpType !== 'ALL') {
      result = result.filter(c => c.experienceType === selectedExpType);
    }

    if (searchQuery.trim()) {
      const q = cleanVietnamese(searchQuery);
      result = result.filter(c => {
        const titleMatch = cleanVietnamese(c.title).includes(q);
        const engMatch = cleanVietnamese(c.englishTitle || '').includes(q);
        const summaryMatch = cleanVietnamese(c.shortSummary).includes(q);
        const tasksMatch = c.typicalTasks?.some(t => cleanVietnamese(t).includes(q));
        const synMatch = c.synonyms?.some(s => cleanVietnamese(s).includes(q));
        const subjectsMatch = c.highSchoolSubjects.some(s => cleanVietnamese(s).includes(q));
        return titleMatch || engMatch || summaryMatch || tasksMatch || synMatch || subjectsMatch;
      });
    }

    return result;
  }, [localizedCareersData, selectedGroup, selectedExpType, searchQuery]);

  const visibleCareers = useMemo(
    () => filteredCareers.slice(0, visibleCount),
    [filteredCareers, visibleCount]
  );

  const segBtn = (active: boolean) =>
    `flex-1 min-h-[48px] px-3 rounded-full text-[13px] sm:text-sm font-semibold leading-tight transition-colors inline-flex items-center justify-center gap-1.5 ${
      active
        ? 'bg-[var(--md-sys-color-primary)] text-[var(--md-sys-color-on-primary)]'
        : 'text-[var(--md-sys-color-on-surface)] hover:bg-[var(--md-sys-color-surface-container)]'
    }`;

  const sheetClass =
    'bg-[var(--md-sys-color-surface)] rounded-t-[28px] sm:rounded-[28px] w-full max-h-[90dvh] overflow-y-auto overflow-x-hidden shadow-2xl border border-[var(--md-sys-color-outline-variant)]';

  return (
    <div className="space-y-5 sm:space-y-6 pb-24 max-w-full">
      {/* View Switcher Top Bar */}
      <div className="cv-float-card p-4 sm:p-8 space-y-3 sm:space-y-4">
        <div className="space-y-2">
          <span className="cv-eyebrow">
            <Compass className="w-3.5 h-3.5" aria-hidden="true" />
            <span>
              {vi
                ? `Kho Dữ Liệu ${CAREERS_DATA.length} Nghề Nghiệp & 20 Nhóm Ngành`
                : `${CAREERS_DATA.length} Careers & 20 Occupational Clusters`}
            </span>
          </span>
          <h1 className="cv-heading text-2xl sm:text-3xl">
            {activeTab === 'recommended'
              ? (vi ? 'Đề Xuất Hướng Nghiệp Theo Hồ Sơ Của Em' : 'Personalized Career Recommendations For You')
              : (vi ? `Khám Phá Toàn Bộ ${CAREERS_DATA.length} Nghề Nghiệp Chuẩn Quốc Gia` : `Explore All ${CAREERS_DATA.length} Standard Verified Careers`)}
          </h1>
        </div>

        {/* Segmented toggle */}
        <div
          role="tablist"
          aria-label={vi ? 'Chế độ xem' : 'View mode'}
          className="flex gap-1 p-1 rounded-full bg-[var(--md-sys-color-surface-container-low)] border border-[var(--md-sys-color-outline-variant)]"
        >
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'recommended'}
            onClick={() => setActiveTab('recommended')}
            className={segBtn(activeTab === 'recommended')}
          >
            <Sparkles className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>{t.careers.recommendedTab} ({snapshot.recommendations.length})</span>
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'directory'}
            onClick={() => setActiveTab('directory')}
            className={segBtn(activeTab === 'directory')}
          >
            <Layers className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>{t.careers.allCareersTab}</span>
          </button>
        </div>

        <p className="hidden md:block text-sm text-[var(--md-sys-color-on-surface-variant)] leading-relaxed max-w-3xl">
          {activeTab === 'recommended'
            ? (vi
                ? 'Các gợi ý này được tổng hợp từ điểm số Holland (RIASEC), môn học yêu thích và hoạt động em đã thử nghiệm. CHẠM VIỆC không gắn nhãn em vào bất kỳ nghề cố định nào; mỗi nghề đều kèm theo lý do, đánh đổi và kỹ năng cần rèn luyện.'
                : 'These recommendations are synthesized from Holland (RIASEC) scores, favorite subjects, and hands-on activities. CHẠM VIỆC never boxes students into a fixed career; each option outlines rationale, trade-offs, and cultivating skills.')
            : (vi
                ? `Hệ thống cơ sở dữ liệu hướng nghiệp toàn diện gồm 200 nghề nghiệp được phân bổ chính xác vào 20 nhóm ngành (10 nghề/nhóm), hỗ trợ tìm kiếm không dấu, so sánh đối đầu 3 nghề và liên kết trực tiếp phòng thí nghiệm 3D.`
                : `Comprehensive career library spanning 200 standard professions mapped precisely to 20 occupational clusters (10 careers per group), with accent-insensitive search, side-by-side comparison, and direct 3D lab links.`)}
        </p>

        {activeTab === 'recommended' && (
          <div className="hidden md:flex items-start gap-2 p-3 rounded-2xl bg-[var(--md-sys-color-surface-container-low)] border border-[var(--md-sys-color-outline-variant)] text-[var(--md-sys-color-on-surface)] text-[13px] leading-relaxed">
            <ShieldCheck className="w-4 h-4 mt-0.5 text-[var(--md-sys-color-primary)] shrink-0" aria-hidden="true" />
            <span>
              {vi ? (
                <>
                  <em>Nguyên tắc minh bạch:</em> Điểm tương thích là chỉ số tham chiếu quy tắc thiết kế (rule-based score), không phải là xác suất trúng tuyển đại học hay tỷ lệ thành công trong tương lai.
                </>
              ) : (
                <>
                  <em>Transparency Principle:</em> The match score is a transparent rule-based reference indicator, not a university admission probability or a guarantee of future career success.
                </>
              )}
            </span>
          </div>
        )}
      </div>

      {/* TAB 1: RECOMMENDED CAREERS */}
      {activeTab === 'recommended' && snapshot.recommendations.length === 0 && <IncompleteProfileNotice />}
      {activeTab === 'recommended' && (
        <div className="space-y-5">
          {snapshot.recommendations.map((rec, index) => {
            const isSaved = profile.savedCareers.includes(rec.career.id);
            const isComparing = comparisonList.some(c => c.id === rec.career.id);
            const feedback = feedbackState[rec.career.id];
            const isExpanded = expandedCardIds.includes(rec.career.id);
            const detailId = `rec-detail-${rec.career.id}`;

            return (
              <article
                key={rec.career.id}
                className="cv-surface-card overflow-hidden min-w-0"
              >
                {/* Card header */}
                <div className="p-4 sm:p-6 flex flex-col sm:flex-row sm:items-start justify-between gap-3 border-b border-[var(--md-sys-color-outline-variant)] bg-[var(--md-sys-color-surface-container-low)]">
                  <div className="flex items-start gap-3 min-w-0">
                    <span className="shrink-0 w-9 h-9 rounded-full bg-[var(--md-sys-color-primary)] text-[var(--md-sys-color-on-primary)] inline-flex items-center justify-center text-sm font-bold">
                      {index + 1}
                    </span>
                    <div className="min-w-0 space-y-1.5">
                      <h2 className="cv-heading text-xl sm:text-2xl leading-snug">
                        {rec.career.title}
                      </h2>
                      {vi && rec.career.englishTitle && (
                        <div className="text-[13px] text-[var(--md-sys-color-on-surface-variant)]">
                          {rec.career.englishTitle}
                        </div>
                      )}
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="text-xs font-semibold text-[var(--md-sys-color-on-surface)]">
                          {rec.career.categoryLabel}
                        </span>
                        {rec.career.riasecCodes.map((code) => (
                          <span key={code} className="px-2.5 min-h-[24px] inline-flex items-center rounded-full bg-[var(--cv-amber-container)] text-[var(--cv-on-amber-container)] text-xs font-bold font-mono">
                            {code}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 self-stretch sm:self-auto justify-between sm:justify-end">
                    <div className="px-4 py-1.5 rounded-2xl bg-[var(--md-sys-color-primary-container)] text-[var(--md-sys-color-on-primary-container)] text-left sm:text-right">
                      <div className="text-xs font-semibold">
                        {vi ? (profile.favoriteSubjects.length ? 'Điểm phù hợp sở thích' : 'Điểm sở thích RIASEC') : (profile.favoriteSubjects.length ? 'Interest fit score' : 'RIASEC interest score')}
                      </div>
                      <div className="text-xl font-black leading-tight">
                        {rec.matchScore} <span className="text-xs font-semibold">/ 100</span>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => handleToggleSaveCareer(rec.career.id)}
                      aria-pressed={isSaved}
                      className={`shrink-0 w-12 h-12 rounded-full inline-flex items-center justify-center transition-colors ${
                        isSaved
                          ? 'bg-[var(--cv-amber-container)] text-[var(--cv-amber)]'
                          : 'bg-[var(--md-sys-color-surface-container-lowest)] text-[var(--md-sys-color-on-surface)] border border-[var(--md-sys-color-outline-variant)]'
                      }`}
                      aria-label={isSaved ? (vi ? 'Đã lưu vào hồ sơ' : 'Saved to profile') : (vi ? 'Lưu nghề này' : 'Save this career')}
                      title={isSaved ? (vi ? 'Đã lưu vào hồ sơ' : 'Saved to profile') : (vi ? 'Lưu nghề này' : 'Save this career')}
                    >
                      <Bookmark className={`w-5 h-5 ${isSaved ? 'fill-current' : ''}`} aria-hidden="true" />
                    </button>
                  </div>
                </div>

                {/* Card Body */}
                <div className="p-4 sm:p-6 space-y-5 text-sm">
                  {/* Photo & Short Summary */}
                  <div className="flex flex-col md:flex-row gap-4 items-stretch">
                    <div className="hidden md:block w-full md:w-64 aspect-[16/9] md:aspect-auto md:min-h-[10rem] rounded-2xl overflow-hidden shrink-0 relative bg-slate-900">
                      <img
                        src={rec.career.imageUrl || FALLBACK_IMG}
                        alt={rec.career.imageAlt || rec.career.title}
                        className="w-full h-full object-cover"
                        loading="lazy"
                        onError={(e) => {
                          (e.target as HTMLImageElement).src = FALLBACK_IMG;
                        }}
                      />
                      <div className="absolute bottom-2 left-2 right-2 text-xs text-white bg-black/60 px-2 py-1 rounded-lg">
                        <span>{vi ? 'Môi trường:' : 'Field:'} {rec.career.categoryLabel}</span>
                      </div>
                    </div>

                    <div className="flex-1 min-w-0 space-y-3">
                      <div className="hidden md:block text-xs font-bold text-[var(--md-sys-color-primary)] uppercase tracking-wider">
                        {vi ? 'Tổng quan nghề nghiệp' : 'Career Overview'}
                      </div>
                      <p className={`text-[var(--md-sys-color-on-surface)] leading-relaxed text-[15px] font-medium ${isExpanded ? '' : 'line-clamp-2'} md:line-clamp-none`}>
                        {rec.career.shortSummary}
                      </p>
                      <p className={`${isExpanded ? '' : 'hidden'} md:block text-[13px] text-[var(--md-sys-color-on-surface-variant)] leading-relaxed`}>
                        <strong className="text-[var(--md-sys-color-on-surface)]">{vi ? 'Môi trường làm việc:' : 'Work Environment:'}</strong> {rec.career.workEnvironment}
                      </p>
                      <p className={`${isExpanded ? '' : 'hidden'} md:block text-[13px] text-[var(--md-sys-color-on-surface-variant)] leading-relaxed`}>
                        <strong className="text-[var(--md-sys-color-on-surface)]">{vi ? 'Công cụ chính:' : 'Primary Tools:'}</strong> {rec.career.toolsUsed.slice(0, 4).join(', ')}
                        {' · '}
                        <strong className="text-[var(--md-sys-color-on-surface)]">{vi ? 'Môn học:' : 'Key Subjects:'}</strong> {rec.career.highSchoolSubjects.join(', ')}
                      </p>
                    </div>
                  </div>

                  {/* Mobile-only toggle for verbose rationale */}
                  <button
                    type="button"
                    onClick={() =>
                      setExpandedCardIds((prev) =>
                        prev.includes(rec.career.id) ? prev.filter((id) => id !== rec.career.id) : [...prev, rec.career.id]
                      )
                    }
                    aria-expanded={isExpanded}
                    aria-controls={detailId}
                    className="md:hidden w-full cv-btn cv-btn--tonal min-h-[44px]"
                  >
                    <span>{isExpanded ? (vi ? 'Thu gọn' : 'Show less') : (vi ? 'Xem lý do & đánh đổi' : 'See rationale & trade-offs')}</span>
                    <ChevronDown className={`w-4 h-4 shrink-0 transition-transform ${isExpanded ? 'rotate-180' : ''}`} aria-hidden="true" />
                  </button>

                  {/* 4 Explanatory Pillars */}
                  <div id={detailId} className={`${isExpanded ? 'grid' : 'hidden'} md:grid grid-cols-1 md:grid-cols-2 gap-3`}>
                    <div className="p-4 rounded-2xl bg-[var(--md-sys-color-primary-container)] text-[var(--md-sys-color-on-primary-container)] space-y-2">
                      <div className="flex items-start gap-2 font-bold text-xs uppercase tracking-wider">
                        <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
                        <span>{vi ? '1. Lý do phù hợp theo sở thích & bằng chứng' : '1. Rationale Based on Interests & Evidence'}</span>
                      </div>
                      <p className="leading-relaxed font-medium">
                        {rec.hollandFitReason}
                      </p>
                      <ul className="list-disc list-inside space-y-1 pl-1">
                        {rec.evidenceFromProfile.map((evi, i) => (
                          <li key={i}>{evi}</li>
                        ))}
                      </ul>
                    </div>

                    {/* Trade-offs callout */}
                    <div className="p-4 rounded-2xl bg-[var(--cv-amber-container)] text-[var(--cv-on-amber-container)] space-y-2">
                      <div className="flex items-start gap-2 font-bold text-xs uppercase tracking-wider">
                        <AlertTriangle className="w-4 h-4 shrink-0" aria-hidden="true" />
                        <span>{vi ? '2. Khó khăn & Những đánh đổi thực tế' : '2. Real Difficulties & Workplace Trade-offs'}</span>
                      </div>
                      <ul className="list-disc list-inside space-y-1 pl-1 leading-relaxed">
                        {rec.valuesTradeoffs.map((td, i) => (
                          <li key={i}>{td}</li>
                        ))}
                      </ul>
                    </div>

                    <div className="cv-tonal-card p-4 space-y-2">
                      <div className="flex items-start gap-2 text-[var(--md-sys-color-on-surface)] font-bold text-xs uppercase tracking-wider">
                        <TrendingUp className="w-4 h-4 shrink-0 text-[var(--md-sys-color-primary)]" aria-hidden="true" />
                        <span>{vi ? '3. Kỹ năng cần phát triển thêm' : '3. Skills to Cultivate & Practice'}</span>
                      </div>
                      <ul className="list-disc list-inside space-y-1 pl-1 text-[var(--md-sys-color-on-surface)]">
                        {rec.skillsToCultivate.map((sk, i) => (
                          <li key={i}>{sk}</li>
                        ))}
                      </ul>
                    </div>

                    <div className="cv-tonal-card p-4 space-y-2">
                      <div className="flex items-start gap-2 text-[var(--md-sys-color-on-surface)] font-bold text-xs uppercase tracking-wider">
                        <Info className="w-4 h-4 shrink-0 text-[var(--md-sys-color-on-surface-variant)]" aria-hidden="true" />
                        <span>{vi ? '4. Những dữ liệu hồ sơ còn thiếu để kết luận' : '4. Missing Profile Data Needed for Full Conclusion'}</span>
                      </div>
                      {rec.missingInformation.length > 0 ? (
                        <ul className="list-disc list-inside space-y-1 pl-1 text-[var(--md-sys-color-on-surface)]">
                          {rec.missingInformation.map((mis, i) => (
                            <li key={i}>{mis}</li>
                          ))}
                        </ul>
                      ) : (
                        <p className="text-[var(--md-sys-color-on-surface)]">{vi ? 'Hồ sơ đã ghi nhận khá đầy đủ thông tin trải nghiệm cơ bản.' : 'Profile has captured sufficient foundational experiential data.'}</p>
                      )}
                    </div>
                  </div>

                  {/* Linked majors */}
                  <div className={`${isExpanded ? '' : 'hidden'} md:block space-y-2`}>
                    <div className="text-xs font-bold text-[var(--md-sys-color-on-surface)] uppercase tracking-wider flex items-center gap-1.5">
                      <GraduationCap className="w-4 h-4 text-[var(--md-sys-color-primary)]" aria-hidden="true" />
                      <span>{vi ? 'Xem ngành học liên quan:' : 'Directly Linked University Majors:'}</span>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {rec.linkedMajors.map((m) => (
                        <button
                          type="button"
                          key={m.id}
                          onClick={() => onSelectMajor(m.id)}
                          className="min-h-[44px] px-4 rounded-full bg-[var(--md-sys-color-surface-container-low)] hover:bg-[var(--md-sys-color-surface-container)] border border-[var(--md-sys-color-outline-variant)] text-[var(--md-sys-color-on-surface)] text-sm font-semibold transition-colors inline-flex items-center gap-1.5 text-left"
                        >
                          <span>{m.name} ({m.code})</span>
                          <ArrowRight className="w-3.5 h-3.5 shrink-0 text-[var(--md-sys-color-on-surface-variant)]" aria-hidden="true" />
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Actions & Student Feedback */}
                  <div className="pt-4 border-t border-[var(--md-sys-color-outline-variant)] space-y-4">
                    <div className="flex flex-col min-[480px]:flex-row gap-2">
                      <button
                        type="button"
                        onClick={() => onOpenTask(rec.suggestedTask.id)}
                        className="cv-btn cv-btn--filled min-[480px]:flex-1 min-w-0"
                      >
                        <PlayCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
                        <span className="text-left">{vi ? `Thử nghề: ${rec.suggestedTask.title}` : `Try it: ${rec.suggestedTask.title}`}</span>
                      </button>
                      <div className="flex gap-2">
                        <button
                          type="button"
                          onClick={() => handleToggleCompare(rec.career)}
                          aria-pressed={isComparing}
                          className={`cv-btn flex-1 ${isComparing ? 'cv-btn--filled' : 'cv-btn--tonal'}`}
                        >
                          <Scale className="w-4 h-4" aria-hidden="true" />
                          <span>{isComparing ? t.careers.comparedBtn : t.careers.compareBtn}</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => handleToggleSaveCareer(rec.career.id)}
                          aria-pressed={isSaved}
                          className="cv-btn cv-btn--outlined flex-1"
                        >
                          <Bookmark className={`w-4 h-4 ${isSaved ? 'fill-current' : ''}`} aria-hidden="true" />
                          <span>{isSaved ? (vi ? 'Đã lưu' : 'Saved') : (vi ? 'Lưu' : 'Save')}</span>
                        </button>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-[13px] text-[var(--md-sys-color-on-surface-variant)]">{vi ? 'Gợi ý này có khớp với em?' : 'Does this match your intuition?'}</span>
                      {feedback ? (
                        <span className="text-sm font-semibold text-[var(--md-sys-color-on-primary-container)] bg-[var(--md-sys-color-primary-container)] px-3 min-h-[32px] inline-flex items-center rounded-full">
                          ✓ {feedback}
                        </span>
                      ) : (
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => handleSetFeedback(rec.career.id, vi ? 'Rất hợp cảm nhận' : 'Strong Match')}
                            className="min-h-[44px] px-4 rounded-full bg-[var(--md-sys-color-surface-container-low)] border border-[var(--md-sys-color-outline-variant)] text-[var(--md-sys-color-on-surface)] text-sm font-semibold"
                          >
                            {vi ? 'Rất hợp' : 'Strong Match'}
                          </button>
                          <button
                            type="button"
                            onClick={() => handleSetFeedback(rec.career.id, vi ? 'Chưa thấy thuyết phục' : 'Not Convinced')}
                            className="min-h-[44px] px-4 rounded-full bg-[var(--md-sys-color-surface-container-low)] border border-[var(--md-sys-color-outline-variant)] text-[var(--md-sys-color-on-surface)] text-sm font-semibold"
                          >
                            {vi ? 'Chưa hợp' : 'Not Convinced'}
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* TAB 2: COMPLETE CAREER DIRECTORY (200 CAREERS) */}
      {activeTab === 'directory' && (
        <div className="space-y-5">
          {/* Controls: Search & Filters */}
          <div className="cv-surface-card p-4 sm:p-6 space-y-4">
            {/* Search input with unaccented support */}
            <div className="relative">
              <Search className="w-5 h-5 text-[var(--md-sys-color-on-surface-variant)] absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none" aria-hidden="true" />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  setVisibleCount(10);
                }}
                aria-label={t.careers.searchPlaceholder}
                placeholder={t.careers.searchPlaceholder}
                className="w-full min-h-[48px] pl-12 pr-12 rounded-full border border-[var(--md-sys-color-outline)] bg-[var(--md-sys-color-surface-container-lowest)] text-base text-[var(--md-sys-color-on-surface)] placeholder:text-[var(--md-sys-color-on-surface-variant)]"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => {
                    setSearchQuery('');
                    setVisibleCount(10);
                  }}
                  aria-label={t.common.reset}
                  className="absolute right-1 top-1/2 -translate-y-1/2 w-11 h-11 rounded-full inline-flex items-center justify-center text-[var(--md-sys-color-on-surface-variant)] hover:bg-[var(--md-sys-color-surface-container)]"
                >
                  <X className="w-4 h-4" aria-hidden="true" />
                </button>
              )}
            </div>

            {/* Mobile filter toggle */}
            <button
              type="button"
              onClick={() => setShowMobileFilters((v) => !v)}
              aria-expanded={showMobileFilters}
              aria-controls="career-filters-panel"
              className="md:hidden cv-btn cv-btn--tonal min-h-[44px] w-full"
            >
              <SlidersHorizontal className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>{vi ? 'Bộ lọc' : 'Filters'}</span>
              {(selectedGroup !== 'ALL' ? 1 : 0) + (selectedExpType !== 'ALL' ? 1 : 0) > 0 && (
                <span className="min-w-[22px] h-[22px] px-1.5 rounded-full bg-[var(--md-sys-color-primary)] text-[var(--md-sys-color-on-primary)] text-xs font-bold inline-flex items-center justify-center">
                  {(selectedGroup !== 'ALL' ? 1 : 0) + (selectedExpType !== 'ALL' ? 1 : 0)}
                </span>
              )}
              <ChevronDown className={`w-4 h-4 shrink-0 transition-transform ${showMobileFilters ? 'rotate-180' : ''}`} aria-hidden="true" />
            </button>

            <div id="career-filters-panel" className={`${showMobileFilters ? 'block' : 'hidden'} md:block space-y-4`}>
            {/* Experience Type Filter */}
            <div className="cv-chip-scroll cv-chip-scroll--wrap" role="group" aria-label={vi ? 'Loại trải nghiệm' : 'Experience type'}>
              {[
                { id: 'ALL', label: `${t.careers.expAll} (${CAREERS_DATA.length})` },
                { id: '3D_INTERACTIVE', label: `${t.careers.exp3D} (4)` },
                { id: 'SCENARIO_SIMULATION', label: `${t.careers.expScenario} (6)` },
                { id: 'CAREER_PROFILE', label: t.careers.expProfile },
              ].map((exp) => (
                <button
                  type="button"
                  key={exp.id}
                  aria-pressed={selectedExpType === exp.id}
                  onClick={() => {
                    setSelectedExpType(exp.id);
                    setVisibleCount(10);
                  }}
                  className={chipBtn(selectedExpType === exp.id)}
                >
                  {exp.label}
                </button>
              ))}
            </div>

            {/* 20 Navigation Groups */}
            <div className="space-y-2 pt-3 border-t border-[var(--md-sys-color-outline-variant)]">
              <div className="text-xs font-bold text-[var(--md-sys-color-on-surface)] uppercase tracking-wider flex items-center gap-1.5">
                <Filter className="w-3.5 h-3.5 text-[var(--md-sys-color-primary)]" aria-hidden="true" />
                <span>{t.careers.filterLabel}</span>
              </div>

              <div className="cv-chip-scroll cv-chip-scroll--wrap md:max-h-48 md:overflow-y-auto pb-1" role="group" aria-label={t.careers.filterLabel}>
                {CAREER_GROUPS_LIST.map((grp) => {
                  const count = grp.id === 'ALL'
                    ? CAREERS_DATA.length
                    : CAREERS_DATA.filter(c => c.group === grp.id).length;

                  return (
                    <button
                      type="button"
                      key={grp.id}
                      aria-pressed={selectedGroup === grp.id}
                      onClick={() => {
                        setSelectedGroup(grp.id);
                        setVisibleCount(10);
                      }}
                      className={chipBtn(selectedGroup === grp.id)}
                    >
                      <span>{grp.id === 'ALL' ? t.careers.allGroups : (t.groups[grp.id as keyof typeof t.groups] || grp.name)}</span>
                      <span className={`text-xs px-1.5 rounded-full font-mono ${
                        selectedGroup === grp.id ? 'bg-white/25' : 'bg-[var(--md-sys-color-surface-container)]'
                      }`}>
                        {count}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
            </div>

            {/* Status bar */}
            <div className="flex flex-wrap items-center justify-between gap-2 text-[13px] text-[var(--md-sys-color-on-surface-variant)]">
              <span>
                {t.careers.displaying} <strong>{visibleCareers.length}</strong> / <strong>{filteredCareers.length}</strong> {t.careers.careersCount}
              </span>
              {comparisonList.length > 0 && (
                <span className="text-[var(--md-sys-color-primary)] font-bold">
                  {vi ? `Đã chọn ${comparisonList.length}/3 nghề để so sánh` : `Selected ${comparisonList.length}/3 careers to compare`}
                </span>
              )}
            </div>
          </div>

          {/* Careers Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5">
            {visibleCareers.map((career) => {
              const isComparing = comparisonList.some(c => c.id === career.id);
              const isSaved = (profile.savedCareers || []).includes(career.id);

              return (
                <div
                  key={career.id}
                  className={`cv-surface-card overflow-hidden flex flex-col justify-between min-w-0 ${
                    isComparing ? 'border-[var(--md-sys-color-primary)] ring-2 ring-[var(--md-sys-color-primary)]' : ''
                  }`}
                >
                  <div>
                    {/* Image Header */}
                    <div className="relative aspect-[16/10] overflow-hidden bg-slate-900">
                      <img
                        src={career.imageUrl}
                        alt={career.imageAlt || career.title}
                        className="w-full h-full object-cover"
                        loading="lazy"
                        onError={(e) => {
                          (e.target as HTMLImageElement).src = FALLBACK_IMG;
                        }}
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-transparent to-transparent pointer-events-none" />

                      {/* Experience Type Tag */}
                      <div className="absolute top-3 left-3 max-w-[60%]">
                        {career.experienceType === '3D_INTERACTIVE' ? (
                          <span className="px-2.5 min-h-[26px] rounded-full bg-[var(--md-sys-color-primary)] text-white text-xs font-bold inline-flex items-center gap-1">
                            <Sparkles className="w-3 h-3" aria-hidden="true" />
                            <span>{t.careers.exp3D}</span>
                          </span>
                        ) : career.experienceType === 'SCENARIO_SIMULATION' ? (
                          <span className="px-2.5 min-h-[26px] rounded-full bg-[var(--cv-amber-container)] text-[var(--cv-on-amber-container)] text-xs font-bold inline-flex items-center gap-1">
                            <PlayCircle className="w-3 h-3" aria-hidden="true" />
                            <span>{t.careers.expScenario}</span>
                          </span>
                        ) : (
                          <span className="px-2.5 min-h-[26px] rounded-full bg-black/60 text-white text-xs font-semibold inline-flex items-center truncate">
                            {career.categoryLabel}
                          </span>
                        )}
                      </div>

                      {/* RIASEC Code */}
                      <div className="absolute top-3 right-3">
                        <span className="px-2.5 min-h-[26px] inline-flex items-center rounded-full bg-[var(--cv-amber-container)] text-[var(--cv-on-amber-container)] text-xs font-black font-mono">
                          {career.riasecCodes.join('')}
                        </span>
                      </div>

                      <div className="absolute bottom-2.5 left-3 right-3 text-white">
                        <div className="text-xs text-white/85 truncate">
                          {language === 'en' ? career.categoryLabel : career.englishTitle}
                        </div>
                        <h3 className="font-bold text-base text-white truncate" style={{ fontFamily: 'var(--font-display)' }}>
                          {career.title}
                        </h3>
                      </div>
                    </div>

                    {/* Content details */}
                    <div className="p-4 space-y-3">
                      <p className="text-sm text-[var(--md-sys-color-on-surface)] line-clamp-2 leading-relaxed">
                        {career.shortSummary}
                      </p>

                      <div className="hidden md:block text-[13px] text-[var(--md-sys-color-on-surface-variant)] space-y-1 pt-2 border-t border-[var(--md-sys-color-outline-variant)]">
                        <div className="line-clamp-1">
                          <strong className="text-[var(--md-sys-color-on-surface)]">{vi ? 'Môn THPT:' : 'Subjects:'}</strong> {career.highSchoolSubjects.join(', ')}
                        </div>
                        <div className="line-clamp-1">
                          <strong className="text-[var(--md-sys-color-on-surface)]">{vi ? 'Công cụ:' : 'Tools:'}</strong> {career.toolsUsed.slice(0, 3).join(', ')}
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Actions Bar */}
                  <div className="p-4 pt-0 flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => handleToggleCompare(career)}
                      aria-pressed={isComparing}
                      className={`cv-btn min-h-[44px] flex-1 min-w-0 px-3 ${isComparing ? 'cv-btn--filled' : 'cv-btn--tonal'}`}
                    >
                      <Scale className="w-4 h-4 shrink-0" aria-hidden="true" />
                      <span className="truncate">{isComparing ? t.careers.comparedBtn : t.careers.compareBtn}</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => setSelectedCareerDetail(career)}
                      className="cv-btn cv-btn--outlined min-h-[44px] flex-1 min-w-0 px-3"
                    >
                      <span className="truncate">{t.careers.detailsBtn}</span>
                      <ChevronRight className="w-4 h-4 shrink-0" aria-hidden="true" />
                    </button>

                    <button
                      type="button"
                      onClick={() => handleToggleSaveCareer(career.id)}
                      aria-pressed={isSaved}
                      aria-label={isSaved ? (vi ? 'Đã lưu' : 'Saved') : (vi ? 'Lưu nghề này' : 'Save career')}
                      className={`shrink-0 w-11 h-11 rounded-full inline-flex items-center justify-center transition-colors ${
                        isSaved
                          ? 'bg-[var(--cv-amber-container)] text-[var(--cv-amber)]'
                          : 'bg-[var(--md-sys-color-surface-container-low)] text-[var(--md-sys-color-on-surface)] border border-[var(--md-sys-color-outline-variant)]'
                      }`}
                    >
                      <Bookmark className={`w-4 h-4 ${isSaved ? 'fill-current' : ''}`} aria-hidden="true" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Load More Controls */}
          {visibleCount < filteredCareers.length && (
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-center gap-3 pt-2">
              <button
                type="button"
                onClick={() => setVisibleCount((prev) => prev + 10)}
                className="cv-btn cv-btn--filled"
              >
                <span>
                  {vi
                    ? `Xem thêm nghề (${filteredCareers.length - visibleCount} nghề còn lại)`
                    : `Load More Careers (${filteredCareers.length - visibleCount} remaining)`}
                </span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={() => setVisibleCount(filteredCareers.length)}
                className="cv-btn cv-btn--tonal"
              >
                {vi
                  ? `Hiển thị tất cả ${filteredCareers.length} nghề`
                  : `Show all ${filteredCareers.length} careers`}
              </button>
            </div>
          )}
        </div>
      )}

      {/* FLOATING COMPARISON TRAY (sits above mobile bottom nav) */}
      {comparisonList.length > 0 && (
        <div className="fixed left-3 right-3 md:left-auto md:right-24 md:max-w-xl bottom-[calc(84px+env(safe-area-inset-bottom))] md:bottom-6 z-40 bg-[var(--md-sys-color-surface-container-lowest)] text-[var(--md-sys-color-on-surface)] px-4 py-3 rounded-[20px] shadow-xl border border-[var(--md-sys-color-outline-variant)] flex flex-col min-[480px]:flex-row min-[480px]:items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <Scale className="w-5 h-5 text-[var(--md-sys-color-primary)] shrink-0" aria-hidden="true" />
            <div className="min-w-0">
              <div className="text-sm font-bold">
                {t.careers.selectedForCompare} {comparisonList.length}/3 {t.careers.toCompare}
              </div>
              <div className="text-xs text-[var(--md-sys-color-on-surface-variant)] truncate">
                {localizedComparisonList.map(c => c.title).join(' • ')}
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2 justify-end">
            <button
              type="button"
              onClick={() => setComparisonList([])}
              className="min-h-[44px] px-3 rounded-full text-sm font-semibold text-[var(--md-sys-color-on-surface-variant)] hover:bg-[var(--md-sys-color-surface-container)]"
            >
              {t.careers.clearCompare}
            </button>
            <button
              type="button"
              onClick={() => setIsCompareModalOpen(true)}
              className="cv-btn cv-btn--filled min-h-[44px] px-4"
            >
              <span>{t.careers.viewCompareTable}</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>
        </div>
      )}

      {/* 3-CAREER COMPARISON MODAL */}
      {isCompareModalOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/60 flex items-end sm:items-center justify-center sm:p-6"
          onClick={() => setIsCompareModalOpen(false)}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-label={t.careers.compareModalTitle}
            onClick={(e) => e.stopPropagation()}
            className={`${sheetClass} max-w-5xl`}
          >
            {/* Header */}
            <div className="sticky top-0 bg-[var(--md-sys-color-surface)] p-4 sm:p-5 flex items-center justify-between gap-3 border-b border-[var(--md-sys-color-outline-variant)] z-10">
              <div className="flex items-center gap-2.5 min-w-0">
                <Scale className="w-5 h-5 text-[var(--md-sys-color-primary)] shrink-0" aria-hidden="true" />
                <h3 className="cv-heading text-lg">
                  {t.careers.compareModalTitle} ({localizedComparisonList.length})
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setIsCompareModalOpen(false)}
                aria-label={t.common.close}
                className="w-12 h-12 shrink-0 rounded-full bg-[var(--md-sys-color-surface-container)] text-[var(--md-sys-color-on-surface)] inline-flex items-center justify-center"
              >
                <X className="w-5 h-5" aria-hidden="true" />
              </button>
            </div>

            {/* Table Comparison Grid */}
            <div className="p-3 sm:p-6 pb-[calc(16px+env(safe-area-inset-bottom))]">
              <div className="overflow-x-auto rounded-2xl border border-[var(--md-sys-color-outline-variant)]">
                <table className="w-full min-w-[640px] text-sm text-left border-collapse">
                  <thead>
                    <tr className="border-b border-[var(--md-sys-color-outline-variant)]">
                      <th className="p-3 w-36 font-bold text-xs text-[var(--md-sys-color-on-surface-variant)] uppercase tracking-wider bg-[var(--md-sys-color-surface-container-low)]">
                        {t.careers.criteriaTitle}
                      </th>
                      {localizedComparisonList.map((c) => (
                        <th key={c.id} className="p-3 align-top text-[var(--md-sys-color-ink)]">
                          <div className="text-[var(--md-sys-color-primary)] text-xs font-semibold">{c.categoryLabel}</div>
                          <div className="font-extrabold">{c.title}</div>
                          {vi && c.englishTitle && (
                            <div className="text-xs text-[var(--md-sys-color-on-surface-variant)] font-normal">{c.englishTitle}</div>
                          )}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[var(--md-sys-color-outline-variant)]">
                    <tr>
                      <td className="p-3 font-bold bg-[var(--md-sys-color-surface-container-low)]">{t.careers.riasecCode}</td>
                      {localizedComparisonList.map(c => (
                        <td key={c.id} className="p-3">
                          <span className="px-2.5 py-0.5 rounded-full font-bold font-mono bg-[var(--cv-amber-container)] text-[var(--cv-on-amber-container)]">
                            {c.riasecCodes.join(' - ')}
                          </span>
                        </td>
                      ))}
                    </tr>
                    <tr>
                      <td className="p-3 font-bold bg-[var(--md-sys-color-surface-container-low)]">{t.careers.jobSummary}</td>
                      {localizedComparisonList.map(c => (
                        <td key={c.id} className="p-3 leading-relaxed">
                          {c.shortSummary}
                        </td>
                      ))}
                    </tr>
                    <tr>
                      <td className="p-3 font-bold bg-[var(--md-sys-color-surface-container-low)]">{t.careers.typicalTasks}</td>
                      {localizedComparisonList.map(c => (
                        <td key={c.id} className="p-3">
                          <ul className="list-disc list-inside space-y-1">
                            {c.typicalTasks.slice(0, 3).map((task, idx) => (
                              <li key={idx}>{task}</li>
                            ))}
                          </ul>
                        </td>
                      ))}
                    </tr>
                    <tr>
                      <td className="p-3 font-bold bg-[var(--md-sys-color-surface-container-low)]">{t.careers.deliverables}</td>
                      {localizedComparisonList.map(c => (
                        <td key={c.id} className="p-3">
                          {c.deliverables?.slice(0, 3).join(', ') || (vi ? 'Báo cáo, hồ sơ kỹ thuật' : 'Technical reports & documentation')}
                        </td>
                      ))}
                    </tr>
                    <tr>
                      <td className="p-3 font-bold bg-[var(--md-sys-color-surface-container-low)]">{t.careers.toolsSoftware}</td>
                      {localizedComparisonList.map(c => (
                        <td key={c.id} className="p-3">
                          {c.toolsUsed.slice(0, 4).join(', ')}
                        </td>
                      ))}
                    </tr>
                    <tr>
                      <td className="p-3 font-bold bg-[var(--md-sys-color-surface-container-low)]">{t.careers.difficultiesTradeoffs}</td>
                      {localizedComparisonList.map(c => (
                        <td key={c.id} className="p-3 bg-[var(--cv-amber-container)] text-[var(--cv-on-amber-container)] leading-relaxed">
                          {c.difficultiesAndTradeoffs[0]}
                        </td>
                      ))}
                    </tr>
                    <tr>
                      <td className="p-3 font-bold bg-[var(--md-sys-color-surface-container-low)]">{t.careers.highSchoolSubjects}</td>
                      {localizedComparisonList.map(c => (
                        <td key={c.id} className="p-3 text-[var(--md-sys-color-primary)] font-semibold">
                          {c.highSchoolSubjects.join(', ')}
                        </td>
                      ))}
                    </tr>
                    <tr>
                      <td className="p-3 font-bold bg-[var(--md-sys-color-surface-container-low)]">{t.careers.entryPathway}</td>
                      {localizedComparisonList.map(c => (
                        <td key={c.id} className="p-3">
                          {c.entryPathway}
                        </td>
                      ))}
                    </tr>
                    <tr>
                      <td className="p-3 font-bold bg-[var(--md-sys-color-surface-container-low)]">{t.careers.handsOnTrial}</td>
                      {localizedComparisonList.map(c => (
                        <td key={c.id} className="p-3">
                          {c.simulationTaskId ? (
                            <button
                              type="button"
                              onClick={() => {
                                setIsCompareModalOpen(false);
                                onOpenTask(c.simulationTaskId!);
                              }}
                              className="cv-btn cv-btn--tonal min-h-[44px] px-4"
                            >
                              <PlayCircle className="w-4 h-4" aria-hidden="true" />
                              <span>{t.careers.startTrial}</span>
                            </button>
                          ) : (
                            <span className="text-[var(--md-sys-color-on-surface-variant)]">{t.careers.viewCareerProfile}</span>
                          )}
                        </td>
                      ))}
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* SINGLE CAREER DETAIL MODAL */}
      {localizedSelectedCareerDetail && (
        <div
          className="fixed inset-0 z-50 bg-black/60 flex items-end sm:items-center justify-center sm:p-6"
          onClick={() => setSelectedCareerDetail(null)}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-label={localizedSelectedCareerDetail.title}
            onClick={(e) => e.stopPropagation()}
            className={`${sheetClass} max-w-3xl`}
          >
            {/* Header with photo */}
            <div className="relative aspect-[16/9] sm:aspect-[21/9] bg-slate-900 overflow-hidden">
              <img
                src={localizedSelectedCareerDetail.imageUrl}
                alt={localizedSelectedCareerDetail.imageAlt || localizedSelectedCareerDetail.title}
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/40 to-transparent" />
              <button
                type="button"
                onClick={() => setSelectedCareerDetail(null)}
                aria-label={t.common.close}
                className="absolute top-3 right-3 w-12 h-12 rounded-full bg-black/55 hover:bg-black/75 text-white inline-flex items-center justify-center"
              >
                <X className="w-5 h-5" aria-hidden="true" />
              </button>
              <div className="absolute bottom-4 left-5 right-5 text-white space-y-1">
                <span className="px-2.5 min-h-[24px] inline-flex items-center rounded-full bg-[var(--md-sys-color-primary-container)] text-[var(--md-sys-color-on-primary-container)] text-xs font-bold">
                  {localizedSelectedCareerDetail.categoryLabel}
                </span>
                <h2 className="text-2xl font-extrabold leading-tight" style={{ fontFamily: 'var(--font-display)' }}>{localizedSelectedCareerDetail.title}</h2>
                {vi && localizedSelectedCareerDetail.englishTitle && (
                  <p className="text-xs text-white/85">{localizedSelectedCareerDetail.englishTitle}</p>
                )}
              </div>
            </div>

            <div className="p-4 sm:p-6 pb-[calc(16px+env(safe-area-inset-bottom))] space-y-5 text-sm">
              <div className="space-y-1">
                <h4 className="font-bold text-[var(--md-sys-color-ink)] uppercase tracking-wider text-xs">{t.careers.jobDescription}</h4>
                <p className="text-[var(--md-sys-color-on-surface)] leading-relaxed font-medium text-[15px]">{localizedSelectedCareerDetail.shortSummary}</p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="cv-tonal-card p-4 space-y-2">
                  <h4 className="font-bold text-[var(--md-sys-color-ink)]">{t.careers.dailyTasks}</h4>
                  <ul className="list-disc list-inside space-y-1 pl-1 text-[var(--md-sys-color-on-surface)]">
                    {localizedSelectedCareerDetail.typicalTasks.map((task, idx) => (
                      <li key={idx}>{task}</li>
                    ))}
                  </ul>
                </div>

                <div className="p-4 rounded-2xl bg-[var(--cv-amber-container)] text-[var(--cv-on-amber-container)] space-y-2">
                  <h4 className="font-bold">{t.careers.difficultiesTradeoffs}:</h4>
                  <ul className="list-disc list-inside space-y-1 pl-1">
                    {localizedSelectedCareerDetail.difficultiesAndTradeoffs.map((d, idx) => (
                      <li key={idx}>{d}</li>
                    ))}
                  </ul>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="p-3 rounded-2xl bg-[var(--md-sys-color-surface-container)]">
                  <div className="font-bold text-[var(--md-sys-color-on-surface-variant)] uppercase text-xs">{t.careers.highSchoolSubjects}:</div>
                  <div className="font-semibold text-[var(--md-sys-color-on-surface)] mt-1">{localizedSelectedCareerDetail.highSchoolSubjects.join(', ')}</div>
                </div>
                <div className="p-3 rounded-2xl bg-[var(--md-sys-color-surface-container)]">
                  <div className="font-bold text-[var(--md-sys-color-on-surface-variant)] uppercase text-xs">{t.careers.toolsSoftware}:</div>
                  <div className="font-semibold text-[var(--md-sys-color-on-surface)] mt-1">{localizedSelectedCareerDetail.toolsUsed.join(', ')}</div>
                </div>
                <div className="p-3 rounded-2xl bg-[var(--md-sys-color-surface-container)]">
                  <div className="font-bold text-[var(--md-sys-color-on-surface-variant)] uppercase text-xs">{t.careers.hollandCode}</div>
                  <div className="font-bold text-[var(--cv-amber)] mt-1">{localizedSelectedCareerDetail.riasecCodes.join(' - ')}</div>
                </div>
              </div>

              <div className="p-4 rounded-2xl bg-[var(--md-sys-color-primary-container)] text-[var(--md-sys-color-on-primary-container)] space-y-1">
                <h4 className="font-bold">{t.careers.trainingPathway}</h4>
                <p>{localizedSelectedCareerDetail.entryPathway}</p>
              </div>

              <div className="pt-1 flex flex-col-reverse min-[480px]:flex-row min-[480px]:items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => {
                    handleToggleCompare(localizedSelectedCareerDetail);
                    setSelectedCareerDetail(null);
                  }}
                  className="cv-btn cv-btn--tonal"
                >
                  <Scale className="w-4 h-4" aria-hidden="true" />
                  <span>{t.careers.addToCompare}</span>
                </button>
                {localizedSelectedCareerDetail.simulationTaskId && (
                  <button
                    type="button"
                    onClick={() => {
                      const taskId = localizedSelectedCareerDetail.simulationTaskId!;
                      setSelectedCareerDetail(null);
                      onOpenTask(taskId);
                    }}
                    className="cv-btn cv-btn--filled"
                  >
                    <PlayCircle className="w-4 h-4" aria-hidden="true" />
                    <span>{t.careers.tryThisCareer}</span>
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
