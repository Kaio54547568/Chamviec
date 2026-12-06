import React, { useState, useMemo, useEffect } from 'react';
import { 
  GraduationCap, 
  Search, 
  Filter, 
  ExternalLink, 
  AlertTriangle, 
  ShieldCheck, 
  Bookmark, 
  Layers, 
  X, 
  Check, 
  Sliders,
  Building,
  RotateCcw,
  Sparkles,
  MapPin,
  Calendar,
  DollarSign,
  HelpCircle,
  TrendingUp,
  Tag,
  BarChart3,
  BookOpen,
  Info,
  CheckCircle2,
  ArrowRight,
  ChevronRight,
  ChevronDown
} from 'lucide-react';
import { AdmissionRecord, University, StudentProfile } from '../types';
import { ADMISSION_RECORDS, UNIVERSITIES_DATA } from '../data/admissions';
import { ADMISSION_YEARS, latestAdmissionYear, isThptComparable, admissionCampus, admissionCategory } from '../utils/admissionData';
import { UniversityProgramDirectory, AdmissionsCoverage } from './UniversityProgramDirectory';
import { catalogState, useCatalogVersion } from '../utils/catalog';
import { MAJORS_DATA, MAJOR_CATEGORIES } from '../data/majors';
import { removeVietnameseTones, matchQuery, matchUniversity, matchAdmissionRecord } from '../utils/vietnameseSearch';
import { saveStudentProfile } from '../utils/storage';
import { Admission2026Center } from './Admission2026Center';
import { useLanguage } from '../i18n/LanguageContext';
import {
  localizeUniversity,
  localizeAdmissionRecord,
  localizeMajorName,
  localizeRegion,
  localizeOwnership
} from '../utils/i18nData';

const SELECT_CLASS =
  'w-full min-h-[48px] px-3 rounded-2xl border border-[var(--md-sys-color-outline)] bg-[var(--md-sys-color-surface-container-lowest)] text-sm font-medium text-[var(--md-sys-color-on-surface)]';

interface UniversityAdmissionsViewProps {
  profile: StudentProfile;
  setProfile: React.Dispatch<React.SetStateAction<StudentProfile>>;
  selectedMajorFilter?: string | null;
  onAskAiAboutSchool?: (question: string) => void;
}

export const UniversityAdmissionsView: React.FC<UniversityAdmissionsViewProps> = ({
  profile,
  setProfile,
  selectedMajorFilter = null,
  onAskAiAboutSchool
}) => {
  const { t, language } = useLanguage();
  const catalogVersion = useCatalogVersion();
  // Search & Filters state
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedRegion, setSelectedRegion] = useState<string>('all'); // Toàn quốc, Miền Bắc, Miền Trung, Miền Nam
  const [selectedProvince, setSelectedProvince] = useState<string>('all');
  const [selectedType, setSelectedType] = useState<string>('all'); // Tất cả, Công lập, Tư thục, Quốc tế
  const [selectedMajorCategory, setSelectedMajorCategory] = useState<string>('all');
  const [selectedMajorId, setSelectedMajorId] = useState<string>(selectedMajorFilter || 'all');
  const [selectedCombination, setSelectedCombination] = useState<string>('all'); // A00, D01, etc.
  const [selectedYear, setSelectedYear] = useState<number>(latestAdmissionYear());

  const [viewMode, setViewMode] = useState<'admissions2026' | 'search' | 'programs'>('search');
  const [resultsPage, setResultsPage] = useState(0);
  const [showMobileFilters, setShowMobileFilters] = useState(false);
  // Score Filter (Section 9)
  const [enableScoreFilter, setEnableScoreFilter] = useState<boolean>(false);
  const [estimatedScore, setEstimatedScore] = useState<number>(profile.estimatedScore || 25.0);

  // Comparison & Saved
  const [comparisonList, setComparisonList] = useState<string[]>([]);
  const [showComparisonModal, setShowComparisonModal] = useState<boolean>(false);



  // Dynamic province list based on selectedRegion (Section 5)
  const provinceList = useMemo(() => {
    const locations = ADMISSION_RECORDS.map(record => {
      const uni = UNIVERSITIES_DATA.find(u => u.id === record.universityId);
      return uni ? admissionCampus(record, uni) : {province:null,region:null};
    }).filter(location => selectedRegion === 'all' || location.region === selectedRegion);
    const list = Array.from(new Set(locations.map(location => location.province))).filter((p):p is string => !!p);
    return list.sort((a, b) => a.localeCompare(b, 'vi'));
  }, [selectedRegion, catalogVersion]);

  // Dynamic available majors based on selectedMajorCategory
  const availableMajorsList = useMemo(() => {
    const base = selectedMajorCategory === 'all'
      ? MAJORS_DATA
      : MAJORS_DATA.filter((m) => m.category === selectedMajorCategory);
    const listedNames = new Set(base.map(m => m.name));
    const extra = [...new Map(ADMISSION_RECORDS.filter(r => (selectedYear === 0 || r.year === selectedYear)
      && (selectedMajorCategory === 'all' || admissionCategory(r) === selectedMajorCategory)
      && !listedNames.has(r.majorName)).map(r => [r.majorName, {id:`name:${r.majorName}`,name:r.majorName}])).values()];
    return [...base, ...extra].map((m) => ({
      ...m,
      displayName: localizeMajorName(m.name, language)
    }));
  }, [selectedMajorCategory, language, selectedYear, catalogVersion]);

  const MAJOR_CATEGORY_EN: Record<string, string> = {
    all: 'All Major Categories',
    'cong-nghe': 'Engineering & Information Technology',
    'kinh-te': 'Economics – Business & Management',
    'suc-khoe': 'Medicine – Pharmacy & Health Sciences',
    'su-pham': 'Education & Teacher Training',
    'xa-hoi': 'Social Sciences – Humanities – Law',
    'nghe-thuat': 'Arts – Design – Architecture',
    'nong-nghiep': 'Agriculture – Environment – Biotech'
  };

  // Standard combinations list (including 2025 new combinations)
  const COMBINATIONS_LIST = language === 'vi'
    ? [
        { code: 'all', label: 'Tất cả tổ hợp' },
        { code: 'K01', label: 'K01 (Toán, Vật lý, Tin học - Mới 2025)' },
        { code: 'Toán-Tin-Anh', label: 'Toán, Tin học, Tiếng Anh (Mới 2025)' },
        { code: 'A00', label: 'A00 (Toán, Vật lý, Hóa học)' },
        { code: 'A01', label: 'A01 (Toán, Vật lý, Tiếng Anh)' },
        { code: 'B00', label: 'B00 (Toán, Hóa học, Sinh học)' },
        { code: 'B08', label: 'B08 (Toán, Sinh học, Tiếng Anh)' },
        { code: 'C00', label: 'C00 (Ngữ văn, Lịch sử, Địa lý)' },
        { code: 'D01', label: 'D01 (Toán, Ngữ văn, Tiếng Anh)' },
        { code: 'D07', label: 'D07 (Toán, Hóa học, Tiếng Anh)' },
        { code: 'TSA', label: 'Đánh giá tư duy TSA (Bách khoa)' },
        { code: 'ĐGNL', label: 'Đánh giá năng lực (HSA/ĐHQG)' }
      ]
    : [
        { code: 'all', label: 'All Subject Combinations' },
        { code: 'K01', label: 'K01 (Math, Physics, Informatics - New 2025)' },
        { code: 'Toán-Tin-Anh', label: 'Math, Informatics, English (New 2025)' },
        { code: 'A00', label: 'A00 (Math, Physics, Chemistry)' },
        { code: 'A01', label: 'A01 (Math, Physics, English)' },
        { code: 'B00', label: 'B00 (Math, Chemistry, Biology)' },
        { code: 'B08', label: 'B08 (Math, Biology, English)' },
        { code: 'C00', label: 'C00 (Literature, History, Geography)' },
        { code: 'D01', label: 'D01 (Math, Literature, English)' },
        { code: 'D07', label: 'D07 (Math, Chemistry, English)' },
        { code: 'TSA', label: 'TSA Thinking Skills Assessment (HUST)' },
        { code: 'ĐGNL', label: 'Aptitude Test (HSA / VNU)' }
      ];

  // Toggle Save Admission
  const handleToggleSaveAdmission = (id: string) => {
    const current = [...profile.savedAdmissions];
    const index = current.indexOf(id);
    if (index > -1) {
      current.splice(index, 1);
    } else {
      current.push(id);
    }
    const updated = { ...profile, savedAdmissions: current };
    setProfile(updated);
    saveStudentProfile(updated);
  };

  // Toggle Save University
  const handleToggleSaveUniversity = (uniId: string) => {
    const current = [...(profile.savedUniversities || [])];
    const index = current.indexOf(uniId);
    if (index > -1) {
      current.splice(index, 1);
    } else {
      current.push(uniId);
    }
    const updated = { ...profile, savedUniversities: current };
    setProfile(updated);
    saveStudentProfile(updated);
  };

  // Comparison Handlers
  const handleToggleComparison = (id: string) => {
    if (comparisonList.includes(id)) {
      setComparisonList(comparisonList.filter((item) => item !== id));
    } else {
      if (comparisonList.length >= 3) {
        return;
      }
      setComparisonList([...comparisonList, id]);
    }
  };

  // Reset all filters
  const handleResetFilters = () => {
    setSearchQuery('');
    setSelectedRegion('all');
    setSelectedProvince('all');
    setSelectedType('all');
    setSelectedMajorCategory('all');
    setSelectedMajorId('all');
    setSelectedCombination('all');
    setSelectedYear(latestAdmissionYear());
    setEnableScoreFilter(false);
  };

  // Filter Engine with AND between groups & Accent-Insensitive search
  const filteredRecords = useMemo(() => {
    return ADMISSION_RECORDS.filter((rec) => {
      const uni = UNIVERSITIES_DATA.find((u) => u.id === rec.universityId);
      if (!uni) return false;

      // 1. Search Query: Accent-Insensitive on University name, aliases, code, major name, major code
      if (searchQuery.trim()) {
        const matchesRecord = matchAdmissionRecord(rec, searchQuery, uni);
        if (!matchesRecord) return false;
      }

      if (enableScoreFilter && !isThptComparable(rec)) return false;

      // 2. Year Filter
      if (selectedYear !== 0 && rec.year !== selectedYear) {
        return false;
      }

      // 3. Region Filter
      if (selectedRegion !== 'all') {
        if (admissionCampus(rec, uni).region !== selectedRegion) return false;
      }

      // 4. Province Filter
      if (selectedProvince !== 'all') {
        if (admissionCampus(rec, uni).province !== selectedProvince) return false;
      }

      // 5. Ownership Type
      if (selectedType !== 'all') {
        if (uni.ownershipType !== selectedType) return false;
      }

      // 6. Major Category
      if (selectedMajorCategory !== 'all') {
        if (admissionCategory(rec) !== selectedMajorCategory) {
          return false;
        }
      }

      // 7. Specific Major Filter
      if (selectedMajorId !== 'all') {
        if (selectedMajorId.startsWith('name:') && rec.majorName !== selectedMajorId.slice(5)) return false;
        const targetMajor = MAJORS_DATA.find((m) => m.id === selectedMajorId);
        if (targetMajor) {
          const match =
            rec.majorName.toLowerCase().includes(targetMajor.name.toLowerCase()) ||
            targetMajor.name.toLowerCase().includes(rec.majorName.toLowerCase()) ||
            rec.majorCode === targetMajor.code;
          if (!match) return false;
        }
      }

      // 8. Subject Combination Filter
      if (selectedCombination !== 'all') {
        const hasCombo =
          (rec.subjectCombinations && rec.subjectCombinations.includes(selectedCombination)) ||
          rec.subjectCombination.includes(selectedCombination);
        if (!hasCombo) return false;
      }

      return true;
    });
  }, [
    searchQuery,
    selectedYear,
    selectedRegion,
    selectedProvince,
    selectedType,
    selectedMajorCategory,
    selectedMajorId,
    selectedCombination,
    enableScoreFilter,
    catalogVersion
  ]);

  useEffect(() => setResultsPage(0), [searchQuery, selectedYear, selectedRegion, selectedProvince, selectedType,
    selectedMajorCategory, selectedMajorId, selectedCombination, enableScoreFilter]);
  const PAGE_SIZE = 15;
  const resultPages = Math.max(1, Math.ceil(filteredRecords.length / PAGE_SIZE));
  const resultPage = Math.min(resultsPage, resultPages - 1);
  const visibleRecords = filteredRecords.slice(resultPage * PAGE_SIZE, (resultPage + 1) * PAGE_SIZE);
  const activeFilterCount =
    (selectedRegion !== 'all' ? 1 : 0) +
    (selectedProvince !== 'all' ? 1 : 0) +
    (selectedType !== 'all' ? 1 : 0) +
    (selectedMajorCategory !== 'all' ? 1 : 0) +
    (selectedMajorId !== 'all' ? 1 : 0) +
    (selectedCombination !== 'all' ? 1 : 0) +
    (selectedYear !== latestAdmissionYear() ? 1 : 0) +
    (enableScoreFilter ? 1 : 0);

  // Group by Score Category if enabled (Section 9)
  const categorizedRecords = useMemo(() => {
    if (!enableScoreFilter) {
      return { reachable: filteredRecords, consider: [] as AdmissionRecord[] };
    }

    const reachable: AdmissionRecord[] = [];
    const consider: AdmissionRecord[] = [];

    filteredRecords.forEach((rec) => {
      // For standard 30-point scale:
      if (isThptComparable(rec)) {
        if (rec.cutoffScore <= estimatedScore) {
          reachable.push(rec);
        } else {
          consider.push(rec);
        }
      } else {
        // Other scales (e.g. 1200)
        consider.push(rec);
      }
    });

    return { reachable, consider };
  }, [filteredRecords, enableScoreFilter, estimatedScore]);

  return (
    <div className="space-y-5 sm:space-y-8 pb-16 min-w-0 overflow-x-clip">
      {/* Header & Official Warning Banner */}
      <div className="cv-float-card p-4 sm:p-8 space-y-3 sm:space-y-4 min-w-0">
        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
          <div className="min-w-0">
            <div className="cv-eyebrow mb-2">
              <GraduationCap className="w-3.5 h-3.5 shrink-0" />
              <span>{language === 'vi' ? '23 trường · Dữ liệu 2024–2026' : '23 universities · 2024–2026 data'}</span>
            </div>
            <h1 className="cv-heading text-2xl sm:text-3xl">
              {t.admissions.title}
            </h1>
            <p className="hidden md:block text-sm text-[var(--md-sys-color-on-surface-variant)] max-w-3xl mt-1 leading-relaxed">
              {language === 'vi' ? 'Tra cứu điểm trúng tuyển theo năm, phương thức và thang điểm. Mỗi bản ghi ghi rõ nguồn chính thức hoặc nguồn tham khảo cần đối chiếu.' : 'Browse admission cutoffs by year, method and score scale. Each record identifies official sources or references requiring confirmation.'}
            </p>
          </div>

          <div className="hidden md:flex items-center gap-2 shrink-0">
            <button
              onClick={handleResetFilters}
              className="cv-btn cv-btn--outlined !min-h-[44px] !px-4 !text-[13px]"
              title="Đặt lại các bộ lọc"
            >
              <RotateCcw className="w-4 h-4" />
              <span>{t.admissions.resetFilters}</span>
            </button>
          </div>
        </div>

        {/* VIEW NAVIGATION TABS */}
        <div className="space-y-2 pt-3 border-t border-[var(--md-sys-color-outline-variant)]">
          <div className="cv-chip-scroll cv-chip-scroll--wrap -mx-1 px-1" role="tablist">
            {([
              ['search', <Search key="s" className="w-4 h-4 shrink-0" />, t.admissions.tabSearch],
              ['admissions2026', <Sparkles key="a" className="w-4 h-4 shrink-0" />, t.admissions.tab2026],
              ['programs', <Layers key="p" className="w-4 h-4 shrink-0" />, language === 'vi' ? 'Danh mục ngành của 23 trường' : 'Programs at 23 universities'],
            ] as const).map(([mode, icon, label]) => (
              <button
                key={mode}
                role="tab"
                aria-selected={viewMode === mode}
                onClick={() => setViewMode(mode)}
                className={`inline-flex min-h-[44px] items-center gap-2 whitespace-nowrap rounded-full px-4 text-sm font-semibold transition-colors ${
                  viewMode === mode
                    ? 'bg-[var(--md-sys-color-primary)] text-[var(--md-sys-color-on-primary)]'
                    : 'bg-[var(--md-sys-color-surface-container)] text-[var(--md-sys-color-on-surface)]'
                }`}
              >
                {icon}
                <span>{label}</span>
                {mode === 'admissions2026' && (
                  <span className="rounded-md bg-[var(--cv-amber-container)] px-1.5 py-0.5 text-[11px] font-black text-[var(--cv-on-amber-container)]">
                    {language === 'vi' ? 'MỚI' : 'NEW'}
                  </span>
                )}
              </button>
            ))}
          </div>

          <div className="text-xs text-[var(--md-sys-color-on-surface-variant)] font-medium hidden md:block">
            {viewMode === 'admissions2026'
              ? (language === 'vi'
                  ? 'Quy chế Bộ GD&ĐT 2026, Kho 100 Đề ĐGNL & Quà tặng EIE Education'
                  : 'MOET 2026 Regulations, 100+ Competency Exams & EIE Scholarships')
              : viewMode === 'search' 
              ? (language === 'vi'
                  ? `Hiển thị ${filteredRecords.length} phương án tuyển sinh`
                  : `Showing ${filteredRecords.length} admission records`)
              : ''
            }
          </div>
        </div>

        {/* Mandatory Regulatory Warning (Section 9 & 15) */}
        <details className="md:hidden rounded-2xl bg-[var(--cv-amber-container)] text-[var(--cv-on-amber-container)] text-sm">
          <summary className="flex min-h-[44px] cursor-pointer list-none items-center gap-2 px-4 font-semibold [&::-webkit-details-marker]:hidden">
            <AlertTriangle className="w-4 h-4 text-[var(--cv-amber)] shrink-0" />
            <span className="min-w-0 flex-1">{language === 'vi' ? 'Lưu ý quan trọng về dữ liệu điểm chuẩn' : 'Important notes on cutoff data'}</span>
            <ChevronDown className="w-4 h-4 shrink-0" />
          </summary>
          <div className="space-y-1 px-4 pb-4 leading-relaxed">
            <div className="font-bold">{t.admissions.rulesWarningTitle}</div>
            <p>
              {t.admissions.rulesWarning1} <br />
              {t.admissions.rulesWarning2}
            </p>
          </div>
        </details>
        <div className="hidden md:block p-4 rounded-2xl bg-[var(--cv-amber-container)] text-[var(--cv-on-amber-container)] text-sm space-y-1">
          <div className="flex items-center gap-2 font-bold">
            <AlertTriangle className="w-4 h-4 text-[var(--cv-amber)] shrink-0" />
            <span>{t.admissions.rulesWarningTitle}</span>
          </div>
          <p className="leading-relaxed pl-6">
            {t.admissions.rulesWarning1} <br />
            {t.admissions.rulesWarning2}
          </p>
        </div>
      </div>

      {catalogState.loading && (
        <p className="rounded-2xl bg-[var(--md-sys-color-primary-container)] p-4 text-sm text-[var(--md-sys-color-on-primary-container)] animate-pulse" role="status">
          {language === 'vi'
            ? 'Đang đồng bộ dữ liệu điểm chuẩn và ngành đào tạo mới nhất…'
            : 'Syncing the latest admission cutoffs and university program directory…'}
        </p>
      )}
      {!catalogState.loading && catalogState.source !== 'database' && <p className="rounded-2xl bg-[var(--cv-amber-container)] p-4 text-sm text-[var(--cv-on-amber-container)]" role="status">
        {catalogState.source === 'bundled'
          ? (language === 'vi' ? 'Chưa tải được danh mục mới. Đang xem bản lưu tham khảo ngày 07/11/2026.' : 'The current catalog is unavailable. Showing the reference snapshot dated 7 November 2026.')
          : (language === 'vi' ? 'Chưa tải được dữ liệu tuyển sinh. Vui lòng thử tải lại trang.' : 'Admission data is unavailable. Please reload the page.')}
      </p>}
      <AdmissionsCoverage />
      {/* Admission records, program directory and existing admissions resources */}
      {viewMode === 'admissions2026' ? (
        <Admission2026Center onOpenChamAi={onAskAiAboutSchool} />
      ) : viewMode === 'programs' ? (
        <UniversityProgramDirectory />
      ) : (
        /* ========================================================= */
        /* STANDARD SEARCH & BROWSE ADMISSIONS VIEW                  */
        /* ========================================================= */
        <>
          <div className="hidden md:block cv-tonal-card p-4 text-sm leading-relaxed text-[var(--md-sys-color-on-surface)]">
            {language === 'vi'
              ? 'Tra cứu điểm trúng tuyển 2024–2026. Mỗi bản ghi ghi rõ phương thức, thang điểm và nguồn công bố; dữ liệu còn thiếu không được thay bằng điểm sàn hoặc điểm ước tính.'
              : 'Browse 2024–2026 admission cutoffs with method, score scale and original source. Missing cutoffs are never replaced by application floors or estimates.'}
          </div>

      {/* Comparison Floating Bar */}
      {comparisonList.length > 0 && (
        <div className="fixed inset-x-3 bottom-[calc(84px+env(safe-area-inset-bottom))] md:inset-x-auto md:right-6 md:bottom-6 md:max-w-xl z-30 bg-[var(--md-sys-color-ink)] text-white p-3 sm:p-4 rounded-3xl shadow-xl flex flex-col sm:flex-row sm:items-center justify-between gap-3 animate-in fade-in slide-in-from-bottom-2">
          <div className="flex items-center gap-3 min-w-0">
            <Layers className="w-5 h-5 text-[var(--md-sys-color-primary-container)] shrink-0" />
            <div className="min-w-0">
              <div className="text-sm font-bold">
                {language === 'vi'
                  ? `Đang chọn ${comparisonList.length}/3 phương án để so sánh`
                  : `Selected ${comparisonList.length}/3 admission options to compare`}
              </div>
              <div className="text-xs text-white/70 hidden sm:block">
                {language === 'vi'
                  ? 'Đối chiếu điểm chuẩn, tổ hợp, học phí và điều kiện phụ cạnh nhau.'
                  : 'Compare cutoff scores, subject combinations, tuition, and sub-criteria side by side.'}
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => setComparisonList([])}
              className="min-h-[44px] rounded-full px-4 text-sm font-semibold text-white ring-1 ring-white/40"
            >
              {language === 'vi' ? 'Hủy' : 'Clear'}
            </button>
            <button
              onClick={() => setShowComparisonModal(true)}
              className="min-h-[44px] flex-1 sm:flex-none rounded-full px-5 bg-[var(--md-sys-color-primary-container)] text-[var(--md-sys-color-on-primary-container)] font-bold text-sm"
            >
              {language === 'vi' ? 'Xem bảng so sánh ngay' : 'Open Comparison Table'}
            </button>
          </div>
        </div>
      )}

      {/* ADVANCED MULTI-GROUP FILTER PANEL */}
      <div className="cv-tonal-card p-4 sm:p-6 space-y-5 min-w-0">
        <div className="hidden md:flex flex-wrap items-center justify-between gap-2 border-b border-[var(--md-sys-color-outline-variant)] pb-3">
          <div className="cv-heading flex items-center gap-2 text-sm">
            <Filter className="w-4 h-4 text-[var(--md-sys-color-primary)]" />
            <span>{language === 'vi' ? 'Bộ lọc tuyển sinh đa tiêu chí' : 'Multi-Criteria Admissions Filter'}</span>
          </div>
          <span className="text-xs text-[var(--md-sys-color-on-surface-variant)]">
            {language === 'vi' ? (
              <>Hiển thị <strong>{filteredRecords.length}</strong> kết quả phù hợp</>
            ) : (
              <>Showing <strong>{filteredRecords.length}</strong> matching records</>
            )}
          </span>
        </div>

        {/* Row 1: Search Keyword & Region & Province */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 [&>*]:min-w-0">
          {/* Keyword Search with Accentless & Alias support */}
          <div className="relative sm:col-span-2">
            <Search className="w-4 h-4 text-[var(--md-sys-color-on-surface-variant)] absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={
                language === 'vi'
                  ? 'Tìm theo tên trường, mã trường (BKA, FTU...), tên ngành, tổ hợp...'
                  : 'Search by university name, code (BKA, FTU...), major, combination...'
              }
              className="w-full min-h-[48px] pl-11 pr-4 rounded-2xl border border-[var(--md-sys-color-outline)] bg-[var(--md-sys-color-surface-container-lowest)] text-sm"
            />
          </div>

          {/* Mobile filter toggle + reset */}
          <div className="md:hidden sm:col-span-2 flex items-center gap-2">
            <button
              type="button"
              onClick={() => setShowMobileFilters((v) => !v)}
              aria-expanded={showMobileFilters}
              aria-controls="admissions-filters-panel"
              className="cv-btn cv-btn--tonal !min-h-[44px] flex-1 min-w-0"
            >
              <Filter className="w-4 h-4 shrink-0" />
              <span>{language === 'vi' ? 'Bộ lọc' : 'Filters'}</span>
              {activeFilterCount > 0 && (
                <span className="min-w-[22px] h-[22px] px-1.5 rounded-full bg-[var(--md-sys-color-primary)] text-[var(--md-sys-color-on-primary)] text-xs font-bold inline-flex items-center justify-center">
                  {activeFilterCount}
                </span>
              )}
              <ChevronDown className={`w-4 h-4 shrink-0 transition-transform ${showMobileFilters ? 'rotate-180' : ''}`} />
            </button>
            <button
              type="button"
              onClick={handleResetFilters}
              aria-label={t.admissions.resetFilters}
              title={t.admissions.resetFilters}
              className="shrink-0 w-11 h-11 rounded-full inline-flex items-center justify-center border border-[var(--md-sys-color-outline-variant)] bg-[var(--md-sys-color-surface-container-lowest)]"
            >
              <RotateCcw className="w-4 h-4" />
            </button>
          </div>
          <div className="md:hidden sm:col-span-2 text-xs text-[var(--md-sys-color-on-surface-variant)]">
            {language === 'vi' ? (
              <>Hiển thị <strong>{filteredRecords.length}</strong> kết quả phù hợp</>
            ) : (
              <>Showing <strong>{filteredRecords.length}</strong> matching records</>
            )}
          </div>

          <div id="admissions-filters-panel" className={`${showMobileFilters ? 'contents' : 'hidden'} md:contents`}>
          {/* FILTER 1: Region */}
          <div>
            <select
              value={selectedRegion}
              onChange={(e) => {
                const newRegion = e.target.value;
                setSelectedRegion(newRegion);
                setSelectedProvince('all');
              }}
              className={SELECT_CLASS}
            >
              <option value="all">{language === 'vi' ? 'Khu vực: Toàn quốc' : 'Region: Nationwide'}</option>
              <option value="Miền Bắc">{language === 'vi' ? 'Miền Bắc' : 'Northern Vietnam'}</option>
              <option value="Miền Trung">{language === 'vi' ? 'Miền Trung' : 'Central Vietnam'}</option>
              <option value="Miền Nam">{language === 'vi' ? 'Miền Nam' : 'Southern Vietnam'}</option>
            </select>
          </div>

          {/* FILTER 2: Province (Dynamically cascades based on Region) */}
          <div>
            <select
              value={selectedProvince}
              onChange={(e) => setSelectedProvince(e.target.value)}
              className={SELECT_CLASS}
            >
              <option value="all">
                {language === 'vi'
                  ? `Tỉnh / Thành phố: ${selectedRegion === 'all' ? 'Tất cả' : selectedRegion}`
                  : `Province / City: ${selectedRegion === 'all' ? 'All' : localizeRegion(selectedRegion, 'en')}`}
              </option>
              {provinceList.map((p) => (
                <option key={p} value={p}>
                  {p}
                </option>
              ))}
            </select>
          </div>
          </div>
        </div>

        <div className={`${showMobileFilters ? 'block' : 'hidden'} md:block space-y-5`}>
        {/* Row 2: Ownership Type, Major Category, Specific Major, Combination, Year */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3 [&>*]:min-w-0">
          {/* FILTER 3: Ownership Type */}
          <div>
            <select
              value={selectedType}
              onChange={(e) => setSelectedType(e.target.value)}
              className={SELECT_CLASS}
            >
              <option value="all">{language === 'vi' ? 'Loại trường: Tất cả' : 'Institution Type: All'}</option>
              <option value="Công lập">{language === 'vi' ? 'Trường Công lập' : 'Public University'}</option>
              <option value="Tư thục">{language === 'vi' ? 'Trường Tư thục' : 'Private University'}</option>
              <option value="Quốc tế">{language === 'vi' ? 'Trường Quốc tế' : 'International University'}</option>
            </select>
          </div>

          {/* FILTER 4A: Major Category */}
          <div>
            <select
              value={selectedMajorCategory}
              onChange={(e) => {
                const newCat = e.target.value;
                setSelectedMajorCategory(newCat);
                setSelectedMajorId('all');
              }}
              className={SELECT_CLASS}
            >
              {MAJOR_CATEGORIES.map((c) => (
                <option key={c.id} value={c.id}>
                  {language === 'vi' ? c.name : (MAJOR_CATEGORY_EN[c.id] || c.name)}
                </option>
              ))}
            </select>
          </div>

          {/* FILTER 4B: Specific Major (Filtered by Category) */}
          <div>
            <select
              value={selectedMajorId}
              onChange={(e) => setSelectedMajorId(e.target.value)}
              className={SELECT_CLASS}
            >
              <option value="all">{language === 'vi' ? 'Ngành học: Tất cả ngành' : 'Major: All Majors'}</option>
              {availableMajorsList.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.displayName}
                </option>
              ))}
            </select>
          </div>

          {/* FILTER 5: Combination */}
          <div>
            <select
              value={selectedCombination}
              onChange={(e) => setSelectedCombination(e.target.value)}
              className={SELECT_CLASS}
            >
              {COMBINATIONS_LIST.map((cb) => (
                <option key={cb.code} value={cb.code}>
                  {cb.label}
                </option>
              ))}
            </select>
          </div>

          {/* FILTER 6: Year Selector */}
          <div>
            <select
              value={selectedYear}
              onChange={(e) => setSelectedYear(Number(e.target.value))}
              className={SELECT_CLASS}
            >
              {ADMISSION_YEARS.map(year => <option key={year} value={year}>
                {language === 'vi' ? `Năm dữ liệu: ${year}` : `Data year: ${year}`}
              </option>)}
              <option value={0}>{language === 'vi' ? 'Tất cả các năm (2024–2026)' : 'All years (2024–2026)'}</option>
            </select>
          </div>
        </div>

        {/* Row 3: ESTIMATED SCORE FILTER (Section 9) */}
        <div className="p-4 rounded-2xl bg-[var(--md-sys-color-primary-container)] text-[var(--md-sys-color-on-primary-container)] space-y-3">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <input
                type="checkbox"
                id="enableScore"
                checked={enableScoreFilter}
                onChange={(e) => setEnableScoreFilter(e.target.checked)}
                className="w-5 h-5 shrink-0 rounded accent-[var(--md-sys-color-primary)]"
              />
              <label htmlFor="enableScore" className="text-sm font-bold cursor-pointer min-h-[44px] flex items-center">
                {language === 'vi'
                  ? 'Lọc theo Điểm thi tốt nghiệp THPT dự kiến (Thang 30)'
                  : 'Filter by Estimated High School Graduation Exam Score (30-Point Scale)'}
              </label>
            </div>

            {enableScoreFilter && (
              <div className="flex items-center gap-2">
                <span className="text-xs font-medium">
                  {language === 'vi' ? 'Mức điểm của bạn:' : 'Your estimated score:'}
                </span>
                <input
                  type="number"
                  step="0.1"
                  min="10"
                  max="30"
                  value={estimatedScore}
                  onChange={(e) => setEstimatedScore(parseFloat(e.target.value) || 0)}
                  className="w-20 min-h-[44px] px-2 rounded-xl border border-[var(--md-sys-color-outline)] text-sm font-bold text-center text-[var(--md-sys-color-ink)] bg-white"
                />
                <span className="text-xs font-bold">{language === 'vi' ? 'điểm' : 'pts'}</span>
              </div>
            )}
          </div>

          {enableScoreFilter && (
            <div className="space-y-1.5 pt-1 text-xs">
              <input
                type="range"
                min="15"
                max="30"
                step="0.25"
                value={estimatedScore}
                onChange={(e) => setEstimatedScore(parseFloat(e.target.value))}
                className="w-full h-8 accent-[var(--md-sys-color-primary)] cursor-pointer"
              />
              <div className="flex items-center justify-between text-xs">
                <span>15 {language === 'vi' ? 'điểm' : 'pts'}</span>
                <span className="font-semibold">
                  {language === 'vi' ? `Đang chọn: ${estimatedScore} điểm` : `Selected: ${estimatedScore} pts`}
                </span>
                <span>30 {language === 'vi' ? 'điểm' : 'pts'}</span>
              </div>
            </div>
          )}
        </div>
        </div>
      </div>

      {/* RESULTS LIST: Divided into "Có thể tham khảo" vs "Cần cân nhắc" if score filter is enabled */}
      <div className="space-y-6">
        {enableScoreFilter && (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="p-4 rounded-2xl bg-[var(--md-sys-color-primary-container)] text-[var(--md-sys-color-on-primary-container)]">
              <div className="font-bold text-sm flex items-center gap-1.5">
                <Check className="w-4 h-4" />
                <span>
                  {language === 'vi'
                    ? `Có thể tham khảo (${categorizedRecords.reachable.length})`
                    : `Within Reach / Target (${categorizedRecords.reachable.length})`}
                </span>
              </div>
              <p className="text-xs mt-1 leading-normal">
                {language === 'vi'
                  ? `Điểm chuẩn các năm trước tương đối gần hoặc thấp hơn điểm dự kiến ${estimatedScore} của bạn.`
                  : `Historical cutoffs do not exceed your estimated score (${estimatedScore}).`}
              </p>
            </div>

            <div className="p-4 rounded-2xl bg-[var(--cv-amber-container)] text-[var(--cv-on-amber-container)]">
              <div className="font-bold text-sm flex items-center gap-1.5">
                <AlertTriangle className="w-4 h-4 text-[var(--cv-amber)]" />
                <span>
                  {language === 'vi'
                    ? `Cần cân nhắc & Nỗ lực thêm (${categorizedRecords.consider.length})`
                    : `Reach / Ambitious Options (${categorizedRecords.consider.length})`}
                </span>
              </div>
              <p className="text-xs mt-1 leading-normal">
                {language === 'vi'
                  ? 'Điểm chuẩn lịch sử cao hơn đáng kể; cần xây dựng phương án dự phòng hoặc nỗ lực nâng điểm.'
                  : 'Historical cutoffs are higher than your current estimate; prepare backup options or aim for higher exam scores.'}
              </p>
            </div>
          </div>
        )}

        {/* RESULTS TABLE */}
        <div className="cv-surface-card overflow-hidden">
          {/* Mobile / tablet card list (the table below is md+ only) */}
          <div className="md:hidden p-3 space-y-3">
            {filteredRecords.length === 0 ? (
              <p className="p-6 text-center text-sm text-[var(--md-sys-color-on-surface-variant)]">
                {language === 'vi'
                  ? 'Không tìm thấy dữ liệu nào phù hợp với bộ lọc hiện tại. Hãy bấm "Đặt lại bộ lọc" để tìm kiếm lại.'
                  : 'No admission records match your current filters. Click "Reset Filters" to start over.'}
              </p>
            ) : (
              visibleRecords.map((rawRec) => {
                const rec = localizeAdmissionRecord(rawRec, language);
                const rawUni = UNIVERSITIES_DATA.find((u) => u.id === rawRec.universityId);
                const uni = rawUni ? localizeUniversity(rawUni, language) : undefined;
                const isSaved = profile.savedAdmissions.includes(rec.id);
                const isCompared = comparisonList.includes(rec.id);
                return (
                  <article
                    key={rec.id}
                    className={`cv-surface-card min-w-0 p-4 space-y-3 ${isCompared ? '!bg-[var(--cv-amber-container)]' : ''}`}
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span className="cv-heading text-base break-words">{rec.universityName}</span>
                          {uni?.institutionCode && (
                            <span className="text-xs font-mono font-bold bg-[var(--md-sys-color-surface-container)] px-1.5 py-0.5 rounded">
                              {uni.institutionCode}
                            </span>
                          )}
                        </div>
                        <div className="mt-0.5 flex flex-wrap items-center gap-1 text-xs text-[var(--md-sys-color-on-surface-variant)]">
                          <MapPin className="w-3 h-3 shrink-0" />
                          <span>{rec.campus || uni?.province}</span>
                          <span>•</span>
                          <span className="font-semibold">{uni?.ownershipType}</span>
                        </div>
                      </div>
                      <div className="shrink-0 rounded-2xl bg-[var(--md-sys-color-primary-container)] px-3 py-2 text-center text-[var(--md-sys-color-on-primary-container)]">
                        <div className="cv-font-display text-xl font-bold leading-none">{rec.cutoffScore}</div>
                        <div className="mt-1 text-[11px] font-semibold">
                          {rec.scoreType === 'floor'
                            ? (language === 'vi' ? 'Điểm sàn' : 'Floor')
                            : (language === 'vi' ? 'Điểm chuẩn' : 'Cutoff')}
                        </div>
                      </div>
                    </div>

                    <div>
                      <div className="font-bold text-[var(--md-sys-color-primary)] break-words">{rec.majorName}</div>
                      <div className="text-xs font-mono text-[var(--md-sys-color-on-surface-variant)]">
                        {language === 'vi' ? 'Mã:' : 'Code:'} {rec.admissionCode || rec.majorCode} · {rec.year}
                      </div>
                    </div>

                    <div className="flex flex-wrap gap-1.5 text-xs">
                      <span className="rounded-full bg-[var(--md-sys-color-surface-container)] px-2.5 py-1 font-semibold">{rec.year}</span>
                      <span className="rounded-full bg-[var(--md-sys-color-surface-container)] px-2.5 py-1 font-semibold">{rec.subjectCombination}</span>
                      <span className={`rounded-full px-2.5 py-1 font-semibold ${rec.isVerifiedOfficial ? 'bg-[var(--md-sys-color-primary-container)] text-[var(--md-sys-color-on-primary-container)]' : 'bg-[var(--cv-amber-container)] text-[var(--cv-on-amber-container)]'}`}>
                        {rec.isVerifiedOfficial
                          ? (language === 'vi' ? 'Nguồn của trường' : 'University source')
                          : (language === 'vi' ? 'Nguồn tham khảo' : 'Reference')}
                      </span>
                    </div>

                    <div className="text-xs text-[var(--md-sys-color-on-surface-variant)] line-clamp-2">
                      {rec.scoreType === 'floor' && <strong>{language === 'vi' ? 'Điểm sàn nhận hồ sơ · ' : 'Application floor · '}</strong>}
                      <strong>{rec.scoreScale}</strong> · {rec.method} · {rec.programName || rec.program} · {rec.calculationFormula}
                      {(rec.tuitionInfo || rec.tuition) ? ` · ${rec.tuitionInfo || rec.tuition}` : ''}
                      {rec.subCriteria ? ` · ${language === 'vi' ? 'Phụ:' : 'Sub:'} ${rec.subCriteria}` : ''}
                    </div>

                    <div className="flex flex-wrap items-center gap-2 pt-1">
                      <button
                        onClick={() => handleToggleSaveAdmission(rec.id)}
                        aria-pressed={isSaved}
                        className={`inline-flex min-h-[44px] min-w-[44px] items-center justify-center gap-1.5 rounded-full px-3 text-sm font-semibold ${isSaved ? 'bg-[var(--md-sys-color-primary)] text-white' : 'bg-[var(--md-sys-color-surface-container)] text-[var(--md-sys-color-on-surface)]'}`}
                        title={isSaved ? (language === 'vi' ? 'Đã lưu' : 'Saved') : (language === 'vi' ? 'Lưu lại' : 'Save')}
                      >
                        <Bookmark className="w-4 h-4 fill-current" />
                        <span>{isSaved ? (language === 'vi' ? 'Đã lưu' : 'Saved') : (language === 'vi' ? 'Lưu' : 'Save')}</span>
                      </button>
                      <button
                        onClick={() => handleToggleComparison(rec.id)}
                        aria-pressed={isCompared}
                        className={`inline-flex min-h-[44px] min-w-[44px] items-center justify-center gap-1.5 rounded-full px-3 text-sm font-semibold ${isCompared ? 'bg-[var(--cv-amber)] text-white' : 'bg-[var(--md-sys-color-surface-container)] text-[var(--md-sys-color-on-surface)]'}`}
                        title={language === 'vi' ? 'Thêm vào danh sách so sánh' : 'Add to comparison'}
                      >
                        <Layers className="w-4 h-4" />
                        <span>{language === 'vi' ? 'So sánh' : 'Compare'}</span>
                      </button>
                      <a
                        href={rec.sourceUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex min-h-[44px] items-center gap-1 px-2 text-sm font-semibold text-[var(--md-sys-color-primary)] underline underline-offset-2"
                        title={rec.sourceDocument}
                      >
                        <span>{language === 'vi' ? 'Nguồn' : 'Source'}</span>
                        <ExternalLink className="w-3.5 h-3.5" />
                      </a>
                      {onAskAiAboutSchool && (
                        <button
                          onClick={() =>
                            onAskAiAboutSchool(
                              language === 'vi'
                                ? `Hãy giải thích chi tiết về cơ hội việc làm và chương trình đào tạo ngành ${rec.majorName} tại ${rec.universityName}?`
                                : `Please explain the curriculum and career opportunities for ${rec.majorName} at ${rec.universityName}.`
                            )
                          }
                          className="cv-btn cv-btn--tonal !min-h-[44px] !px-4 !text-[13px]"
                        >
                          <Sparkles className="w-4 h-4" />
                          <span>{language === 'vi' ? 'Hỏi CHẠM AI' : 'Ask CHẠM AI'}</span>
                        </button>
                      )}
                    </div>
                    <div className="text-xs text-[var(--md-sys-color-on-surface-variant)]">
                      {language === 'vi' ? 'Đối chiếu:' : 'Reviewed:'} {rec.verifiedDate}
                      {!rec.isVerifiedOfficial && <span className="ml-2 font-semibold text-[var(--cv-amber)]">{language === 'vi' ? 'Chưa đối chiếu văn bản trường' : 'University verification pending'}</span>}
                    </div>
                  </article>
                );
              })
            )}
          </div>

          <div className="hidden md:block overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="bg-[var(--md-sys-color-surface-container)] text-[var(--md-sys-color-ink)] border-b border-[var(--md-sys-color-outline-variant)] font-bold uppercase tracking-wider text-[11px]">
                  <th className="p-3.5 whitespace-nowrap">{language === 'vi' ? 'Chọn / Lưu' : 'Compare / Save'}</th>
                  <th className="p-3.5 min-w-[210px]">{language === 'vi' ? 'Trường / Địa điểm' : 'University / Location'}</th>
                  <th className="p-3.5 min-w-[190px]">{language === 'vi' ? 'Ngành & Mã xét tuyển' : 'Major & Admission Code'}</th>
                  <th className="p-3.5 whitespace-nowrap">{language === 'vi' ? 'Chương trình' : 'Program'}</th>
                  <th className="p-3.5 whitespace-nowrap">{language === 'vi' ? 'Năm' : 'Year'}</th>
                  <th className="p-3.5 min-w-[150px]">{language === 'vi' ? 'Phương thức' : 'Method'}</th>
                  <th className="p-3.5 min-w-[160px]">{language === 'vi' ? 'Tổ hợp xét tuyển' : 'Combinations'}</th>
                  <th className="p-3.5 whitespace-nowrap text-teal-800 font-extrabold">{language === 'vi' ? 'Điểm chuẩn' : 'Cutoff Score'}</th>
                  <th className="p-3.5 min-w-[140px]">{language === 'vi' ? 'Thang & Cách tính' : 'Scale & Formula'}</th>
                  <th className="p-3.5 min-w-[170px]">{language === 'vi' ? 'Học phí & Tiêu chí phụ' : 'Tuition & Sub-criteria'}</th>
                  <th className="p-3.5 whitespace-nowrap">{language === 'vi' ? 'Nguồn & Trợ lý' : 'Source & AI'}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200/80">
                {filteredRecords.length === 0 ? (
                  <tr>
                    <td colSpan={11} className="p-8 text-center text-slate-400">
                      {language === 'vi'
                        ? 'Không tìm thấy dữ liệu nào phù hợp với bộ lọc hiện tại. Hãy bấm "Đặt lại bộ lọc" để tìm kiếm lại.'
                        : 'No admission records match your current filters. Click "Reset Filters" to start over.'}
                    </td>
                  </tr>
                ) : (
                  visibleRecords.map((rawRec) => {
                    const rec = localizeAdmissionRecord(rawRec, language);
                    const rawUni = UNIVERSITIES_DATA.find((u) => u.id === rawRec.universityId);
                    const uni = rawUni ? localizeUniversity(rawUni, language) : undefined;
                    const isSaved = profile.savedAdmissions.includes(rec.id);
                    const isCompared = comparisonList.includes(rec.id);

                    return (
                      <tr
                        key={rec.id}
                        className={`hover:bg-teal-50/40 transition-colors ${
                          isCompared ? 'bg-amber-50/70' : ''
                        }`}
                      >
                        {/* Comparison & Bookmark */}
                        <td className="p-3.5 min-w-[160px] max-w-[260px] whitespace-normal">
                          <div className="flex items-center gap-1.5">
                            <button
                              onClick={() => handleToggleComparison(rec.id)}
                              className={`p-1.5 rounded-lg text-xs font-semibold border transition-all ${
                                isCompared
                                  ? 'bg-amber-500 text-slate-950 border-amber-600'
                                  : 'bg-white text-slate-600 hover:bg-slate-100 border-slate-200'
                              }`}
                              title={language === 'vi' ? 'Thêm vào danh sách so sánh' : 'Add to comparison'}
                            >
                              <Layers className="w-3.5 h-3.5" />
                            </button>

                            <button
                              onClick={() => handleToggleSaveAdmission(rec.id)}
                              className={`p-1.5 rounded-lg text-xs transition-colors ${
                                isSaved
                                  ? 'text-teal-700 bg-teal-100'
                                  : 'text-slate-400 hover:text-slate-600 bg-slate-50'
                              }`}
                              title={isSaved ? (language === 'vi' ? 'Đã lưu' : 'Saved') : (language === 'vi' ? 'Lưu lại' : 'Save')}
                            >
                              <Bookmark className="w-3.5 h-3.5 fill-current" />
                            </button>
                          </div>
                        </td>

                        {/* University & Location */}
                        <td className="p-3.5">
                          <div className="flex items-center gap-1.5">
                            <span className="font-bold text-slate-900 leading-snug">
                              {rec.universityName}
                            </span>
                            {uni?.institutionCode && (
                              <span className="text-[10px] font-mono font-bold bg-slate-100 text-slate-700 px-1.5 py-0.5 rounded">
                                {uni.institutionCode}
                              </span>
                            )}
                          </div>
                          <div className="text-[11px] text-slate-500 flex items-center gap-1 mt-0.5">
                            <MapPin className="w-3 h-3 text-slate-400" />
                            <span>{rec.campus || uni?.province}</span>
                            <span>•</span>
                            <span className="font-semibold text-slate-600">{uni?.ownershipType}</span>
                          </div>
                        </td>

                        {/* Major */}
                        <td className="p-3.5">
                          <div className="font-bold text-teal-800 leading-snug">
                            {rec.majorName}
                          </div>
                          <div className="text-[11px] text-slate-400 font-mono mt-0.5">
                            {language === 'vi' ? 'Mã:' : 'Code:'} {rec.admissionCode || rec.majorCode}
                          </div>
                        </td>

                        {/* Program */}
                        <td className="p-3.5 whitespace-nowrap">
                          <span className="px-2 py-0.5 rounded-md bg-slate-100 text-slate-700 text-[11px] font-medium border border-slate-200">
                            {rec.programName || rec.program}
                          </span>
                        </td>

                        {/* Year */}
                        <td className="p-3.5 whitespace-nowrap">
                          <span className="font-bold text-slate-900 px-2 py-0.5 rounded-md bg-teal-50 text-teal-900 border border-teal-200 text-xs">{rec.year}</span>
                        </td>

                        {/* Method */}
                        <td className="p-3.5 text-slate-700">
                          {rec.method}
                        </td>

                        {/* Combinations */}
                        <td className="p-3.5 font-medium text-slate-800">
                          {rec.subjectCombination}
                        </td>

                        {/* Cutoff Score */}
                        <td className="p-3.5 whitespace-nowrap">
                          <span className={`font-black text-sm ${rec.scoreType === 'floor' ? 'text-indigo-700' : 'text-teal-700'}`}>
                            {rec.cutoffScore}
                          </span>
                          {rec.scoreType === 'floor' && (
                            <span className="block text-[10px] text-indigo-600 font-medium">
                              {language === 'vi' ? 'Điểm sàn nhận hồ sơ' : 'Application floor'}
                            </span>
                          )}
                        </td>

                        {/* Scale & Formula */}
                        <td className="p-3.5 text-slate-600">
                          <div className="font-semibold text-slate-800">{rec.scoreScale}</div>
                          <div className="text-[11px] text-slate-500 leading-tight mt-0.5">
                            {rec.calculationFormula}
                          </div>
                        </td>

                        {/* Tuition & Subcriteria */}
                        <td className="p-3.5 text-slate-600">
                          <div className="text-[11px] text-slate-700 font-medium">
                            {rec.tuitionInfo || rec.tuition}
                          </div>
                          {rec.subCriteria && (
                            <div className="text-[11px] text-slate-500 mt-1 leading-snug">
                              <strong>{language === 'vi' ? 'Phụ:' : 'Sub:'}</strong> {rec.subCriteria}
                            </div>
                          )}
                        </td>

                        {/* Source URL & Lumi Trigger */}
                        <td className="p-3.5 whitespace-nowrap space-y-1">
                          <div>
                            <a
                              href={rec.sourceUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1 text-[11px] font-semibold text-teal-700 hover:text-teal-900 underline"
                              title={rec.sourceDocument}
                            >
                              <span>{rec.isVerifiedOfficial
                                ? (language === 'vi' ? 'Nguồn của trường ↗' : 'University source ↗')
                                : (language === 'vi' ? 'Nguồn tổng hợp ↗' : 'Reference source ↗')}</span>
                            </a>
                            <div className="text-[10px] text-slate-400">
                              {language === 'vi' ? 'Đối chiếu:' : 'Reviewed:'} {rec.verifiedDate}
                            </div>
                            {!rec.isVerifiedOfficial && <p className="text-[10px] text-amber-700">{language === 'vi' ? 'Chưa đối chiếu văn bản trường' : 'University verification pending'}</p>}
                          </div>

                          {onAskAiAboutSchool && (
                            <button
                              onClick={() =>
                                onAskAiAboutSchool(
                                  language === 'vi'
                                    ? `Hãy giải thích chi tiết về cơ hội việc làm và chương trình đào tạo ngành ${rec.majorName} tại ${rec.universityName}?`
                                    : `Please explain the curriculum and career opportunities for ${rec.majorName} at ${rec.universityName}.`
                                )
                              }
                              className="inline-flex items-center gap-1 text-[10px] font-bold text-[#0E3A38] bg-[#DFF2EC] hover:bg-[#cdeae0] px-2 py-0.5 rounded border border-[#E9B949]"
                            >
                              <Sparkles className="w-2.5 h-2.5 text-[#b8860b]" />
                              <span>{language === 'vi' ? 'Hỏi Lumi' : 'Ask Lumi'}</span>
                            </button>
                          )}
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
          {filteredRecords.length > PAGE_SIZE && <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[var(--md-sys-color-outline-variant)] p-4 text-sm">
            <span>{language === 'vi' ? 'Trang' : 'Page'} {resultPage + 1} / {resultPages} · {filteredRecords.length} {language === 'vi' ? 'kết quả' : 'results'}</span>
            <div className="flex gap-2">
              <button disabled={resultPage === 0} onClick={() => setResultsPage(resultPage - 1)} className="cv-btn cv-btn--outlined !min-h-[44px] !px-5 disabled:opacity-40">{language === 'vi' ? 'Trước' : 'Previous'}</button>
              <button disabled={resultPage + 1 === resultPages} onClick={() => setResultsPage(resultPage + 1)} className="cv-btn cv-btn--tonal !min-h-[44px] !px-5 disabled:opacity-40">{language === 'vi' ? 'Sau' : 'Next'}</button>
            </div>
          </div>}
        </div>
      </div>
      </>
      )}

      {/* COMPARISON MODAL */}
      {showComparisonModal && (
        <div className="fixed inset-0 z-50 bg-[rgb(11_60_93/0.55)] backdrop-blur-xs flex items-end sm:items-center justify-center sm:p-6" onClick={() => setShowComparisonModal(false)}>
          <div onClick={(e) => e.stopPropagation()} className="bg-[var(--md-sys-color-surface)] rounded-t-[28px] sm:rounded-[28px] max-w-5xl w-full max-h-[90dvh] overflow-y-auto overflow-x-hidden p-5 sm:p-8 pb-[calc(16px+env(safe-area-inset-bottom))] space-y-5 shadow-2xl">
            <div className="flex items-start justify-between gap-3 pb-4 border-b border-[var(--md-sys-color-outline-variant)]">
              <div className="min-w-0">
                <h3 className="cv-heading text-lg sm:text-xl flex items-start gap-2">
                  <Layers className="w-5 h-5 shrink-0 mt-0.5 text-[var(--md-sys-color-primary)]" />
                  <span>
                    {language === 'vi'
                      ? 'Bảng so sánh phương án tuyển sinh (Tối đa 3 trường/ngành)'
                      : 'Side-by-Side Admissions Comparison (Up to 3 Majors/Universities)'}
                  </span>
                </h3>
                <p className="text-xs text-[var(--md-sys-color-on-surface-variant)] mt-1">
                  {language === 'vi'
                    ? 'Đối chiếu khách quan từ cơ sở dữ liệu đã xác minh; không tuyên bố trường nào tốt hơn khi không có tiêu chí cụ thể.'
                    : 'Objective comparison from verified institutional data; CHẠM VIỆC never ranks one university above another without specific criteria.'}
                </p>
              </div>
              <button
                onClick={() => setShowComparisonModal(false)}
                className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-[var(--md-sys-color-surface-container)] text-[var(--md-sys-color-on-surface)]"
                aria-label={language === 'vi' ? 'Đóng bảng so sánh' : 'Close Comparison'}
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {comparisonList.map((id) => {
                const rawRec = ADMISSION_RECORDS.find((r) => r.id === id);
                if (!rawRec) return null;
                const rec = localizeAdmissionRecord(rawRec, language);
                const rawUni = UNIVERSITIES_DATA.find((u) => u.id === rawRec.universityId);
                const uni = rawUni ? localizeUniversity(rawUni, language) : undefined;

                return (
                  <div
                    key={rec.id}
                    className="cv-tonal-card min-w-0 p-4 space-y-4 text-sm"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <span className="cv-heading text-base break-words">
                        {rec.majorName}
                      </span>
                      <button
                        onClick={() => handleToggleComparison(rec.id)}
                        className="grid h-11 w-11 shrink-0 place-items-center rounded-full text-[var(--md-sys-color-on-surface-variant)]"
                        title={language === 'vi' ? 'Xóa khỏi so sánh' : 'Remove from comparison'}
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </div>

                    <div className="space-y-1">
                      <div className="font-bold text-[var(--md-sys-color-ink)]">{rec.universityName}</div>
                      <div className="text-[var(--md-sys-color-on-surface-variant)] text-xs">{uni?.province} • {uni?.ownershipType}</div>
                    </div>

                    <div className="p-3 rounded-xl bg-white border border-[var(--md-sys-color-outline-variant)] space-y-2">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-[var(--md-sys-color-on-surface-variant)] font-medium">
                          {language === 'vi' ? `Điểm chuẩn ${rec.year}:` : `${rec.year} Cutoff Score:`}
                        </span>
                        <span className="cv-font-display font-bold text-xl text-[var(--md-sys-color-primary)]">
                          {rec.cutoffScore}
                        </span>
                      </div>
                      <div className="text-xs">
                        <strong>{language === 'vi' ? 'Thang điểm:' : 'Scale:'}</strong> {rec.scoreScale}
                      </div>
                      <div className="text-xs">
                        <strong>{language === 'vi' ? 'Tổ hợp:' : 'Combinations:'}</strong> {rec.subjectCombination}
                      </div>
                    </div>

                    <div className="space-y-1">
                      <div className="font-bold text-[var(--md-sys-color-ink)]">{language === 'vi' ? 'Học phí:' : 'Tuition:'}</div>
                      <p className="leading-normal break-words">{rec.tuitionInfo || rec.tuition}</p>
                    </div>

                    <div className="space-y-1">
                      <div className="font-bold text-[var(--md-sys-color-ink)]">{language === 'vi' ? 'Điều kiện phụ:' : 'Sub-criteria:'}</div>
                      <p className="leading-normal break-words">
                        {rec.subCriteria || (language === 'vi' ? 'Không áp dụng' : 'Not applicable')}
                      </p>
                    </div>

                    <div className="pt-2 border-t border-[var(--md-sys-color-outline-variant)] flex items-center justify-between">
                      <a
                        href={rec.sourceUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex min-h-[44px] items-center gap-1 text-[var(--md-sys-color-primary)] font-semibold underline underline-offset-2"
                      >
                        <span>{language === 'vi' ? 'Nguồn chính thức' : 'Official Source'}</span>
                        <ExternalLink className="w-3 h-3" />
                      </a>
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="flex justify-end pt-4 border-t border-[var(--md-sys-color-outline-variant)]">
              <button
                onClick={() => setShowComparisonModal(false)}
                className="cv-btn cv-btn--filled w-full sm:w-auto"
              >
                {language === 'vi' ? 'Đóng bảng so sánh' : 'Close Comparison'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
