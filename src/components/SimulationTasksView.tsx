import React, { Component, Suspense, useCallback, useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  Award,
  CheckCircle2,
  Filter,
  Info,
  MessageSquare,
  PlayCircle,
  RotateCcw,
  Search,
  ShieldAlert,
  Sparkles,
  X,
} from 'lucide-react';
import { LabGallery } from './simulations/LabGallery';
import {
  canOpenLab,
  getAvailableLabs,
  getLabById,
} from '../data/labRegistry';
import { EXTENDED_LAB_METADATA } from '../data/extendedLabs';
import {
  getLabLoader,
  LAB_WRAPPER_CONFIG,
} from './simulations/labLoaders';
import type {
  CareerTask,
  LabCompletionRecord,
  LabId,
  LabMetadata,
  ReflectionRecord,
  RoleplayAttemptRecord,
  StudentProfile,
} from '../types';
import { SIMULATION_TASKS } from '../data/tasks';
import { CAREERS_DATA } from '../data/careers';
import { CAREER_TAXONOMY_GROUPS, normalizeCareerGroup } from '../data/careerTaxonomy';
import { useCatalogVersion } from '../utils/catalog';
import { removeVietnameseTones } from '../utils/vietnameseSearch';
import { saveStudentProfile } from '../utils/storage';
import { useLanguage } from '../i18n/LanguageContext';
import { localizeTask } from '../utils/i18nData';

export interface SimulationTasksViewProps {
  selectedTaskId: string | null;
  setSelectedTaskId: (id: string | null) => void;
  selectedLabId?: LabId | null;
  setSelectedLabId?: (id: LabId | null) => void;
  profile: StudentProfile;
  setProfile: React.Dispatch<React.SetStateAction<StudentProfile>>;
}

const TEXTAREA_CLASS =
  'w-full min-h-[96px] p-3 rounded-2xl border border-[var(--md-sys-color-outline)] bg-[var(--md-sys-color-surface-container-lowest)] text-base text-[var(--md-sys-color-on-surface)] placeholder:text-[var(--md-sys-color-on-surface-variant)]';

const SELF_FALLBACK_LABS = new Set<LabId>([
  'industrial_electrical',
  'hvac_thermal',
  'solar_energy',
  'ev_battery_charging',
  ...EXTENDED_LAB_METADATA.map((lab) => lab.labId),
]);

function detectWebGLAvailability(): boolean {
  if (typeof document === 'undefined') return true;
  try {
    const canvas = document.createElement('canvas');
    const gl =
      canvas.getContext('webgl2') ||
      canvas.getContext('webgl') ||
      canvas.getContext('experimental-webgl');
    if (!gl) return false;
    const ext = (gl as WebGLRenderingContext).getExtension?.('WEBGL_lose_context');
    ext?.loseContext();
    return true;
  } catch {
    return false;
  }
}

interface LabErrorBoundaryProps {
  lab: LabMetadata;
  vi: boolean;
  onClose: () => void;
  children: React.ReactNode;
}

interface LabErrorBoundaryState {
  hasError: boolean;
}

class LabErrorBoundary extends Component<LabErrorBoundaryProps, LabErrorBoundaryState> {
  state: LabErrorBoundaryState = { hasError: false };

  static getDerivedStateFromError(): LabErrorBoundaryState {
    return { hasError: true };
  }

  componentDidUpdate(prevProps: LabErrorBoundaryProps) {
    if (prevProps.lab.labId !== this.props.lab.labId && this.state.hasError) {
      this.setState({ hasError: false });
    }
  }

  render() {
    if (this.state.hasError) {
      return (
        <AccessibleLabFallbackModal
          lab={this.props.lab}
          vi={this.props.vi}
          onClose={this.props.onClose}
        />
      );
    }
    return this.props.children;
  }
}

function AccessibleLabFallbackModal({
  lab,
  vi,
  onClose,
}: {
  lab: LabMetadata;
  vi: boolean;
  onClose: () => void;
}) {
  const title = vi ? lab.title : lab.titleEn;
  const subtitle = vi ? lab.subtitle : lab.subtitleEn;
  const safety = vi ? lab.safetyNote : lab.safetyNoteEn || lab.safetyNote;
  const assumptions = vi ? lab.assumptionsNote : lab.assumptionsNoteEn || lab.assumptionsNote;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={title}
      className="lab-backdrop fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 overflow-y-auto"
    >
      <div className="lab-session rounded-3xl max-w-2xl w-full p-5 sm:p-7 space-y-4 text-slate-100">
        <div className="flex items-start justify-between gap-3">
          <div className="space-y-1">
            <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-amber-300">
              <AlertTriangle className="w-3.5 h-3.5" aria-hidden="true" />
              {vi
                ? 'Chế độ thay thế không dùng WebGL 3D'
                : 'Non-3D Accessible Workflow Fallback'}
            </span>
            <h2 className="text-xl font-bold text-white">{title}</h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={vi ? 'Đóng' : 'Close'}
            className="p-2 rounded-xl bg-slate-800 hover:bg-rose-900/60 text-slate-200"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <p className="text-sm text-slate-200 leading-relaxed">{subtitle}</p>

        <div className="p-3.5 rounded-2xl bg-amber-950/55 border border-amber-400/35 text-xs text-amber-100 space-y-1">
          <div className="font-bold flex items-center gap-1.5 text-amber-200">
            <ShieldAlert className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>{vi ? 'Lưu ý an toàn & Phạm vi mô phỏng' : 'Safety & Simulation Scope'}</span>
          </div>
          <p className="leading-relaxed">{safety}</p>
        </div>

        <div className="p-3.5 rounded-2xl bg-slate-900/80 border border-slate-700 text-xs text-slate-300 space-y-1">
          <div className="font-bold flex items-center gap-1.5 text-cyan-300">
            <Info className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>{vi ? 'Giả định kỹ thuật giáo dục' : 'Educational Model Assumptions'}</span>
          </div>
          <p className="leading-relaxed">{assumptions}</p>
        </div>

        <div className="p-3.5 rounded-2xl bg-slate-950/80 border border-slate-800 text-xs text-slate-300">
          {vi
            ? 'Lưu ý: Thiết bị hiện không khởi tạo được đồ họa WebGL 3D nên hệ thống không đánh dấu hoàn thành trải nghiệm 3D cho phòng này. Bạn có thể chuyển sang tab Tình huống thực tế (2D) hoặc thử mở lại trên trình duyệt hỗ trợ WebGL.'
            : 'Note: Because WebGL 3D rendering is unavailable on this device, 3D completion is not marked for this studio. You may explore the 2D Scenario Roleplays tab or reopen on a WebGL-capable browser.'}
        </div>

        <div className="flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2.5 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 text-sm font-bold"
          >
            {vi ? 'Quay lại thư viện phòng 3D' : 'Back to 3D Studio Gallery'}
          </button>
        </div>
      </div>
    </div>
  );
}

export const SimulationTasksView: React.FC<SimulationTasksViewProps> = ({
  selectedTaskId,
  setSelectedTaskId,
  selectedLabId = null,
  setSelectedLabId,
  profile,
  setProfile,
}) => {
  const { t, language } = useLanguage();
  const vi = language === 'vi';
  const catalogVersion = useCatalogVersion();
  const availableLabs = useMemo(() => getAvailableLabs(), [catalogVersion]);
  const localizedTasks = useMemo(
    () => SIMULATION_TASKS.map((task) => localizeTask(task, language)),
    [language, catalogVersion],
  );
  const currentTask = localizedTasks.find((task) => task.id === selectedTaskId) || null;

  const [taskSearch, setTaskSearch] = useState('');
  const [selectedTaskGroup, setSelectedTaskGroup] = useState<string>('all');
  const [taskStatusFilter, setTaskStatusFilter] = useState<'all' | 'todo' | 'done'>('all');
  const [visibleTaskCount, setVisibleTaskCount] = useState(18);

  const careerGroupById = useMemo(() => {
    const map = new Map<string, string>();
    for (const c of CAREERS_DATA) {
      const gid = normalizeCareerGroup(c.group);
      if (gid) map.set(c.id, gid);
    }
    return map;
  }, [catalogVersion]);

  const legacyGroupMap: Record<string, string> = {
    'marketing-specialist': 'kinh-doanh-tai-chinh',
    'software-engineer': 'cong-nghe-ai',
    'ui-ux-designer': 'thiet-ke-nghe-thuat',
    'doctor-resident': 'y-khoa-cham-soc-suc-khoe',
    'financial-analyst': 'kinh-doanh-tai-chinh',
    'multimedia-creator': 'truyen-thong-nghe-thuat',
    'chemical-engineer': 'cong-nghiep-che-tao',
    'mechanical-engineer': 'co-khi-tu-dong-hoa',
    'civil-engineer': 'xay-dung-kien-truc',
    'energy-engineer': 'nang-luong-moi-truong',
    'quantum-researcher': 'cong-nghe-ai',
  };

  const getTaskGroupId = useCallback(
    (task: CareerTask): string => {
      return (
        careerGroupById.get(task.careerId) ||
        normalizeCareerGroup(legacyGroupMap[task.careerId]) ||
        'all'
      );
    },
    [careerGroupById],
  );

  const availableTaskGroups = useMemo(() => {
    const counts = new Map<string, number>();
    for (const task of localizedTasks) {
      const gid = getTaskGroupId(task);
      if (gid !== 'all') {
        counts.set(gid, (counts.get(gid) || 0) + 1);
      }
    }
    return CAREER_TAXONOMY_GROUPS.filter((g) => (counts.get(g.id) || 0) > 0).map((g) => ({
      id: g.id,
      label: vi ? g.shortLabelVi : g.shortLabelEn,
      count: counts.get(g.id) || 0,
    }));
  }, [localizedTasks, getTaskGroupId, vi]);

  const filteredTasks = useMemo(() => {
    const q = removeVietnameseTones(taskSearch.trim().toLowerCase());
    return localizedTasks.filter((task) => {
      const isDone = profile.completedTasks.includes(task.id);
      if (taskStatusFilter === 'done' && !isDone) return false;
      if (taskStatusFilter === 'todo' && isDone) return false;
      if (selectedTaskGroup !== 'all' && getTaskGroupId(task) !== selectedTaskGroup) {
        return false;
      }
      if (!q) return true;
      const haystack = removeVietnameseTones(
        `${task.title} ${task.careerTitle} ${task.scenario}`.toLowerCase(),
      );
      return haystack.includes(q);
    });
  }, [
    localizedTasks,
    profile.completedTasks,
    taskStatusFilter,
    selectedTaskGroup,
    taskSearch,
    getTaskGroupId,
  ]);

  useEffect(() => {
    setVisibleTaskCount(18);
  }, [taskSearch, selectedTaskGroup, taskStatusFilter, catalogVersion]);

  const displayedTasks = useMemo(
    () => filteredTasks.slice(0, visibleTaskCount),
    [filteredTasks, visibleTaskCount],
  );
  const completedTasksCount = useMemo(
    () =>
      localizedTasks.filter((task) => profile.completedTasks.includes(task.id)).length,
    [localizedTasks, profile.completedTasks],
  );

  const [webglAvailable] = useState<boolean>(() => detectWebGLAvailability());

  // Active 3D lab ID driven purely by `labRegistry.ts`
  const [activeLabId, setActiveLabId] = useState<LabId | null>(() =>
    selectedLabId && canOpenLab(selectedLabId) ? selectedLabId : null,
  );
  const [activeTab, setActiveTab] = useState<'3D' | '2D'>(() =>
    selectedLabId && canOpenLab(selectedLabId)
      ? '3D'
      : selectedTaskId
        ? '2D'
        : '3D',
  );

  // Sync direct 3D lab selection (from Career Cards or CHẠM AI) without falling back to 2D
  useEffect(() => {
    if (selectedLabId && canOpenLab(selectedLabId)) {
      setActiveTab('3D');
      setActiveLabId(selectedLabId);
      if (selectedTaskId) {
        setSelectedTaskId(null);
      }
    }
  }, [selectedLabId, selectedTaskId, setSelectedTaskId]);

  // Only switch to 2D when a 2D task is explicitly requested and no 3D lab is requested
  useEffect(() => {
    if (selectedTaskId && !selectedLabId) {
      setActiveTab('2D');
    }
  }, [selectedTaskId, selectedLabId]);

  const handleOpenLab = useCallback(
    (labId: LabId) => {
      if (!canOpenLab(labId)) return;
      setActiveTab('3D');
      setActiveLabId(labId);
      setSelectedLabId?.(labId);
      if (selectedTaskId) setSelectedTaskId(null);
    },
    [selectedTaskId, setSelectedLabId, setSelectedTaskId],
  );

  const handleCloseLab = useCallback(() => {
    setActiveLabId(null);
    setSelectedLabId?.(null);
  }, [setSelectedLabId]);

  // Android Capacitor hardware back button closes open 3D studio modal before navigating tabs
  useEffect(() => {
    if (!activeLabId) return;
    const onBack = (event: Event) => {
      // Let an open lab info/assumptions popover close first before dismissing the entire lab
      if (document.querySelector('.lab-ws-popover, .lab-info-pop, .lab-toolbar-popover')) {
        return;
      }
      event.preventDefault();
      event.stopImmediatePropagation();
      handleCloseLab();
    };
    window.addEventListener('chamviec:back', onBack, { capture: true });
    return () => window.removeEventListener('chamviec:back', onBack, { capture: true });
  }, [activeLabId, handleCloseLab]);

  // Persist 3D lab completion & reflection cleanly into StudentProfile WITHOUT mutating RIASEC scores
  const handleLabComplete = useCallback(
    (labId: LabId, payload?: LabCompletionRecord) => {
      // Never mark 3D completion when WebGL is unavailable
      if (!webglAvailable) return;
      const labMeta = getLabById(labId);
      const completedAt = payload?.completedAt || new Date().toISOString();
      const summary =
        payload?.summary?.trim() ||
        (vi
          ? `Đã hoàn thành trải nghiệm phòng thực hành 3D: ${labMeta?.title || labId}.`
          : `Completed 3D interactive studio: ${labMeta?.titleEn || labId}.`);
      const reflectionNote = payload?.reflection?.trim();

      const nextRecord: LabCompletionRecord = {
        labId,
        completedAt,
        summary,
        reflection: reflectionNote || undefined,
        metrics: payload?.metrics,
        careerId: payload?.careerId || labMeta?.careerIds[0],
        mode: '3d',
      };

      setProfile((prev) => {
        const existingCompletions = prev.labCompletions || [];
        const updatedCompletions = [
          nextRecord,
          ...existingCompletions.filter((item) => item.labId !== labId),
        ];

        let updatedReflections = prev.reflections;
        if (reflectionNote) {
          const newReflection: ReflectionRecord = {
            id: `ref_lab_${labId}_${Date.now()}`,
            taskId: `lab:${labId}`,
            date: completedAt.slice(0, 10),
            title: vi
              ? `Phản tư phòng 3D: ${labMeta?.title || labId}`
              : `3D Studio Reflection: ${labMeta?.titleEn || labId}`,
            keyInsights: reflectionNote,
            readinessForChallenges: summary,
            differencesNoticed: '',
            nextMicroAction: vi
              ? 'Tiếp tục đối chiếu với ngành đào tạo và câu chuyện nghề liên quan.'
              : 'Compare this hands-on experience with linked majors and workplace stories.',
          };
          updatedReflections = [newReflection, ...prev.reflections];
        }

        // Preserve riasecScores untouched!
        const updatedProfile: StudentProfile = {
          ...prev,
          labCompletions: updatedCompletions,
          reflections: updatedReflections,
        };
        saveStudentProfile(updatedProfile);
        return updatedProfile;
      });
    },
    [setProfile, vi, webglAvailable],
  );

  const completedLabIds = useMemo(
    () => (profile.labCompletions || []).map((rec) => String(rec.labId)),
    [profile.labCompletions],
  );

  // 2D Task active states
  const [currentStageIdx, setCurrentStageIdx] = useState(0);
  const [stageChoices, setStageChoices] = useState<Record<number, string>>({});
  const [isCompleted, setIsCompleted] = useState(false);
  const [scoreTotal, setScoreTotal] = useState(0);

  // Reflection form inputs (2D task)
  const [reflectionFeelings, setReflectionFeelings] = useState('');
  const [reflectionHardships, setReflectionHardships] = useState('');
  const [reflectionNextStep, setReflectionNextStep] = useState('');
  const [reflectionSaved, setReflectionSaved] = useState(false);

  const startTask = (task: CareerTask) => {
    setSelectedTaskId(task.id);
    setCurrentStageIdx(0);
    setStageChoices({});
    setIsCompleted(false);
    setScoreTotal(0);
    setReflectionFeelings('');
    setReflectionHardships('');
    setReflectionNextStep('');
    setReflectionSaved(false);
  };

  const computeAttemptScores = useCallback(
    (task: CareerTask, choices: Record<number, string>) => {
      let score = 0;
      let maxScore = 0;
      task.stages.forEach((stage, idx) => {
        const stageMax = stage.options.reduce(
          (best, opt) => (opt.scoreDelta > best ? opt.scoreDelta : best),
          0,
        );
        maxScore += stageMax;
        const chosenId = choices[idx];
        const chosen = stage.options.find((opt) => opt.id === chosenId);
        if (chosen) {
          score += chosen.scoreDelta;
        }
      });
      return { score, maxScore };
    },
    [],
  );

  const completeTaskAttempt = useCallback(
    (task: CareerTask, choices: Record<number, string>) => {
      const { score, maxScore } = computeAttemptScores(task, choices);
      setScoreTotal(score);
      setIsCompleted(true);
      const record: RoleplayAttemptRecord = {
        taskId: task.id,
        careerId: task.careerId,
        choices,
        score,
        maxScore,
        completedAt: new Date().toISOString(),
      };
      const existingAttempts = Array.isArray(profile.roleplayAttempts)
        ? profile.roleplayAttempts
        : [];
      const nextAttempts = [
        record,
        ...existingAttempts.filter((item) => item.taskId !== task.id),
      ];
      const nextCompleted = profile.completedTasks.includes(task.id)
        ? profile.completedTasks
        : [...profile.completedTasks, task.id];
      const updated: StudentProfile = {
        ...profile,
        completedTasks: nextCompleted,
        roleplayAttempts: nextAttempts,
      };
      setProfile(updated);
      saveStudentProfile(updated);
    },
    [computeAttemptScores, profile, setProfile],
  );

  const handleSelectOption = (optionId: string, _scoreDelta: number) => {
    const updatedChoices = { ...stageChoices, [currentStageIdx]: optionId };
    setStageChoices(updatedChoices);
    if (currentTask) {
      const { score } = computeAttemptScores(currentTask, updatedChoices);
      setScoreTotal(score);
    }

    if (currentTask && currentStageIdx < currentTask.stages.length - 1) {
      // Advance on user click
    } else if (currentTask) {
      completeTaskAttempt(currentTask, updatedChoices);
    }
  };

  const handleSaveReflection = (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentTask) return;

    const newReflection: ReflectionRecord = {
      id: 'ref_' + Date.now(),
      taskId: currentTask.id,
      date: new Date().toISOString().slice(0, 10),
      title:
        language === 'vi'
          ? `Phản tư: ${currentTask.title}`
          : `Reflection: ${currentTask.title}`,
      keyInsights:
        reflectionFeelings ||
        (language === 'vi'
          ? 'Đã hoàn thành các giai đoạn thử thách mô phỏng.'
          : 'Completed the career simulation stages.'),
      readinessForChallenges:
        reflectionHardships ||
        (language === 'vi'
          ? 'Cần tìm hiểu thêm về áp lực thực tế của nghề này.'
          : 'Need to explore more about the real-world demands of this career.'),
      differencesNoticed: '',
      nextMicroAction:
        reflectionNextStep ||
        (language === 'vi'
          ? 'Thử một nhiệm vụ khác trong tuần tới.'
          : 'Try another career simulation task next week.'),
    };

    const updatedProfile = {
      ...profile,
      reflections: [newReflection, ...profile.reflections],
    };
    setProfile(updatedProfile);
    saveStudentProfile(updatedProfile);
    setReflectionSaved(true);
  };

  const segBtn = (active: boolean) =>
    `flex-1 min-h-[48px] px-3 rounded-full text-[13px] sm:text-sm font-semibold leading-tight transition-colors flex flex-col sm:flex-row items-center justify-center gap-0.5 sm:gap-2 ${
      active
        ? 'bg-[var(--md-sys-color-primary)] text-[var(--md-sys-color-on-primary)]'
        : 'text-[var(--md-sys-color-on-surface)] hover:bg-[var(--md-sys-color-surface-container)]'
    }`;

  // Resolve active 3D studio dynamically via labRegistry + labLoaders
  const activeLabMeta = activeLabId ? getLabById(activeLabId) : undefined;
  const ActiveLabComponent = activeLabId ? getLabLoader(activeLabId) : null;
  const needsBackdropModal = activeLabId
    ? Boolean(LAB_WRAPPER_CONFIG[activeLabId]?.backdropModal)
    : false;
  const useStaticFallbackModal = Boolean(
    activeLabId && !webglAvailable && !SELF_FALLBACK_LABS.has(activeLabId),
  );

  return (
    <div className="space-y-5 sm:space-y-6 pb-16 max-w-full">
      {/* Dynamic 3D Studio Modal (Registry + Lazy Loaders) */}
      {activeLabId && activeLabMeta && (
        useStaticFallbackModal ? (
          <AccessibleLabFallbackModal
            lab={activeLabMeta}
            vi={vi}
            onClose={handleCloseLab}
          />
        ) : ActiveLabComponent ? (
          <LabErrorBoundary lab={activeLabMeta} vi={vi} onClose={handleCloseLab}>
            <Suspense
              fallback={
                <div
                  role="status"
                  className="lab-backdrop fixed inset-0 z-50 flex items-center justify-center p-4"
                >
                  <div className="px-6 py-4 rounded-2xl bg-slate-900 border border-slate-700 text-slate-100 text-sm font-semibold">
                    {vi
                      ? `Đang tải phòng 3D: ${activeLabMeta.title}…`
                      : `Loading 3D studio: ${activeLabMeta.titleEn}…`}
                  </div>
                </div>
              }
            >
              {needsBackdropModal ? (
                <div className="lab-backdrop fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-2 sm:p-4 overflow-y-auto">
                  <ActiveLabComponent
                    onClose={handleCloseLab}
                    onComplete={(payload) => handleLabComplete(activeLabId, payload)}
                  />
                </div>
              ) : (
                <ActiveLabComponent
                  onClose={handleCloseLab}
                  onComplete={(payload) => handleLabComplete(activeLabId, payload)}
                />
              )}
            </Suspense>
          </LabErrorBoundary>
        ) : null
      )}

      {/* Header */}
      <div className="cv-float-card p-4 sm:p-8 space-y-3 sm:space-y-4">
        <div className="space-y-2">
          <span className="cv-eyebrow hidden md:inline-flex">
            <PlayCircle className="w-3.5 h-3.5" aria-hidden="true" />
            <span>{t.simulation.title}</span>
          </span>
          <h1 className="cv-heading text-2xl sm:text-3xl">
            {vi
              ? 'Chạm Thử Nghề: Phòng Thí Nghiệm 3D & Thử Vai Tình Huống'
              : 'Career Lab: 3D Simulations & Scenario Roleplay'}
          </h1>
          <p className="hidden md:block text-sm text-[var(--md-sys-color-on-surface-variant)] max-w-3xl leading-relaxed">
            {t.simulation.subtitle}
          </p>
        </div>

        {/* Segmented switcher with dynamic registry counts */}
        <div
          role="tablist"
          aria-label={vi ? 'Chế độ mô phỏng' : 'Simulation mode'}
          className="flex gap-1 p-1 rounded-full bg-[var(--md-sys-color-surface-container-low)] border border-[var(--md-sys-color-outline-variant)]"
        >
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === '3D'}
            onClick={() => setActiveTab('3D')}
            className={segBtn(activeTab === '3D')}
          >
            <span className="inline-flex items-center gap-1.5">
              <Sparkles className="w-4 h-4" aria-hidden="true" />
              <span>{t.simulation.tab3D}</span>
            </span>
            <span className="text-[11px] font-medium opacity-90">
              {vi
                ? `${availableLabs.length} Phòng thực hành`
                : `${availableLabs.length} Interactive studios`}
            </span>
          </button>

          <button
            type="button"
            role="tab"
            aria-selected={activeTab === '2D'}
            onClick={() => setActiveTab('2D')}
            className={segBtn(activeTab === '2D')}
          >
            <span className="inline-flex items-center gap-1.5">
              <Award className="w-4 h-4" aria-hidden="true" />
              <span>{t.simulation.tab2D}</span>
            </span>
            <span className="text-[11px] font-medium opacity-90">
              {vi
                ? `${localizedTasks.length} Tình huống`
                : `${localizedTasks.length} Scenarios`}
            </span>
          </button>
        </div>
      </div>

      {activeTab === '3D' && (
        <LabGallery
          onOpen={handleOpenLab}
          completedLabIds={completedLabIds}
          webglAvailable={webglAvailable}
        />
      )}

      {/* Main 2D Task List or Active Task Player */}
      {activeTab === '2D' && (
        <>
          {!currentTask ? (
            <div className="space-y-4 sm:space-y-5">
              {/* Roleplay Search, Progress & Group Filters */}
              <div className="cv-surface-card p-4 sm:p-5 space-y-3">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="relative flex-1 min-w-0">
                    <Search
                      className="w-4 h-4 text-[var(--md-sys-color-on-surface-variant)] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                      aria-hidden="true"
                    />
                    <input
                      type="text"
                      value={taskSearch}
                      onChange={(e) => setTaskSearch(e.target.value)}
                      placeholder={
                        vi
                          ? `Tìm trong ${localizedTasks.length} tình huống thử vai (theo nghề, từ khóa)...`
                          : `Search across ${localizedTasks.length} roleplay scenarios...`
                      }
                      className="w-full min-h-[44px] pl-10 pr-9 rounded-full border border-[var(--md-sys-color-outline-variant)] bg-[var(--md-sys-color-surface)] text-sm text-[var(--md-sys-color-on-surface)] focus:outline-none focus:ring-2 focus:ring-[var(--md-sys-color-primary)]"
                    />
                    {taskSearch && (
                      <button
                        type="button"
                        onClick={() => setTaskSearch('')}
                        aria-label={vi ? 'Xóa tìm kiếm' : 'Clear search'}
                        className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 rounded-full hover:bg-[var(--md-sys-color-surface-container)]"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    )}
                  </div>

                  <div className="flex flex-wrap items-center gap-2 shrink-0">
                    <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold bg-[var(--md-sys-color-primary-container)] text-[var(--md-sys-color-on-primary-container)]">
                      <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                      {vi
                        ? `Đã hoàn thành ${completedTasksCount}/${localizedTasks.length} tình huống`
                        : `Completed ${completedTasksCount}/${localizedTasks.length}`}
                    </span>

                    <div
                      role="group"
                      aria-label={vi ? 'Lọc trạng thái' : 'Filter status'}
                      className="inline-flex rounded-full border border-[var(--md-sys-color-outline-variant)] p-0.5 bg-[var(--md-sys-color-surface)]"
                    >
                      {(
                        [
                          { id: 'all', viLabel: 'Tất cả', enLabel: 'All' },
                          { id: 'todo', viLabel: 'Chưa làm', enLabel: 'Todo' },
                          { id: 'done', viLabel: 'Đã làm', enLabel: 'Done' },
                        ] as const
                      ).map((opt) => (
                        <button
                          key={opt.id}
                          type="button"
                          onClick={() => setTaskStatusFilter(opt.id)}
                          className={`px-3 py-1 rounded-full text-xs font-semibold transition-colors ${
                            taskStatusFilter === opt.id
                              ? 'bg-[var(--md-sys-color-primary)] text-[var(--md-sys-color-on-primary)]'
                              : 'text-[var(--md-sys-color-on-surface-variant)] hover:text-[var(--md-sys-color-on-surface)]'
                          }`}
                        >
                          {vi ? opt.viLabel : opt.enLabel}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Career group pills */}
                <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
                  <Filter
                    className="w-4 h-4 text-[var(--md-sys-color-on-surface-variant)] shrink-0 mr-1"
                    aria-hidden="true"
                  />
                  <button
                    type="button"
                    onClick={() => setSelectedTaskGroup('all')}
                    className={`shrink-0 px-3 py-1.5 rounded-full text-xs font-semibold transition-colors ${
                      selectedTaskGroup === 'all'
                        ? 'bg-[var(--md-sys-color-primary)] text-[var(--md-sys-color-on-primary)]'
                        : 'bg-[var(--md-sys-color-surface-container)] text-[var(--md-sys-color-on-surface)] hover:bg-[var(--md-sys-color-surface-container-high)]'
                    }`}
                  >
                    {vi ? `Tất cả (${localizedTasks.length})` : `All (${localizedTasks.length})`}
                  </button>
                  {availableTaskGroups.map((group) => (
                    <button
                      key={group.id}
                      type="button"
                      onClick={() => setSelectedTaskGroup(group.id)}
                      className={`shrink-0 px-3 py-1.5 rounded-full text-xs font-semibold transition-colors ${
                        selectedTaskGroup === group.id
                          ? 'bg-[var(--md-sys-color-primary)] text-[var(--md-sys-color-on-primary)]'
                          : 'bg-[var(--md-sys-color-surface-container)] text-[var(--md-sys-color-on-surface)] hover:bg-[var(--md-sys-color-surface-container-high)]'
                      }`}
                    >
                      {group.label} ({group.count})
                    </button>
                  ))}
                </div>
              </div>

              {filteredTasks.length === 0 ? (
                <div className="cv-surface-card p-8 text-center space-y-3">
                  <p className="text-sm text-[var(--md-sys-color-on-surface-variant)]">
                    {vi
                      ? 'Không tìm thấy tình huống thử vai phù hợp với bộ lọc hiện tại.'
                      : 'No roleplay scenarios match your current filter.'}
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setTaskSearch('');
                      setSelectedTaskGroup('all');
                      setTaskStatusFilter('all');
                    }}
                    className="cv-btn cv-btn--tonal"
                  >
                    {vi ? 'Xóa bộ lọc' : 'Reset filters'}
                  </button>
                </div>
              ) : (
                <>
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5">
                    {displayedTasks.map((task) => {
                      const isDone = profile.completedTasks.includes(task.id);
                      return (
                        <div
                          key={task.id}
                          className="cv-surface-card p-4 sm:p-5 flex flex-col justify-between gap-3 sm:gap-4 min-w-0"
                        >
                          <div className="space-y-3">
                            <div className="flex flex-wrap items-center justify-between gap-2">
                              <span className="cv-eyebrow cv-eyebrow--amber">
                                {task.careerTitle}
                              </span>
                              <span className="text-xs font-medium text-[var(--md-sys-color-on-surface-variant)]">
                                ~{task.durationMinutes} {t.common.minutes}
                              </span>
                            </div>

                            <h3 className="cv-heading text-lg leading-snug">
                              {task.title}
                            </h3>

                            <p className="text-sm text-[var(--md-sys-color-on-surface)] line-clamp-2 md:line-clamp-3 leading-relaxed">
                              {task.scenario}
                            </p>

                            <div className="hidden md:block text-[13px] pt-3 border-t border-[var(--md-sys-color-outline-variant)] space-y-1">
                              <div className="font-semibold text-[var(--md-sys-color-on-surface)]">
                                {vi ? 'Các giai đoạn thử thách:' : 'Challenge Stages:'}
                              </div>
                              {task.instructions.slice(0, 2).map((ins, i) => (
                                <div
                                  key={i}
                                  className="line-clamp-1 text-[var(--md-sys-color-on-surface-variant)]"
                                >
                                  • {ins}
                                </div>
                              ))}
                            </div>
                          </div>

                          <div className="pt-3 border-t border-[var(--md-sys-color-outline-variant)] flex flex-col min-[400px]:flex-row min-[400px]:items-center justify-between gap-3">
                            <span className="text-sm">
                              {isDone ? (
                                <span className="text-[var(--md-sys-color-primary)] font-bold flex items-center gap-1">
                                  <CheckCircle2 className="w-4 h-4" aria-hidden="true" />{' '}
                                  {vi ? 'Đã làm' : 'Completed'}
                                </span>
                              ) : (
                                <span className="text-[var(--md-sys-color-on-surface-variant)]">
                                  {vi ? 'Chưa thử nghiệm' : 'Not Attempted'}
                                </span>
                              )}
                            </span>

                            <button
                              type="button"
                              onClick={() => startTask(task)}
                              className={`cv-btn ${isDone ? 'cv-btn--tonal' : 'cv-btn--filled'}`}
                            >
                              <PlayCircle className="w-4 h-4" aria-hidden="true" />
                              <span>
                                {isDone
                                  ? vi
                                    ? 'Làm lại nhiệm vụ'
                                    : 'Retake Task'
                                  : vi
                                    ? 'Bắt đầu thử vai'
                                    : 'Start Roleplay'}
                              </span>
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  {displayedTasks.length < filteredTasks.length && (
                    <div className="flex flex-col items-center gap-2 pt-2">
                      <p className="text-xs text-[var(--md-sys-color-on-surface-variant)]">
                        {vi
                          ? `Đang hiển thị ${displayedTasks.length}/${filteredTasks.length} tình huống`
                          : `Showing ${displayedTasks.length}/${filteredTasks.length} scenarios`}
                      </p>
                      <button
                        type="button"
                        onClick={() => setVisibleTaskCount((prev) => prev + 18)}
                        className="cv-btn cv-btn--tonal"
                      >
                        {vi
                          ? `Xem thêm (${Math.min(18, filteredTasks.length - displayedTasks.length)} tình huống)`
                          : `Load more (${Math.min(18, filteredTasks.length - displayedTasks.length)})`}
                      </button>
                    </div>
                  )}
                </>
              )}
            </div>
          ) : (
            /* ACTIVE TASK INTERFACE */
            <div className="space-y-4">
              {/* Back button & Task Title Banner */}
              <div className="cv-surface-card p-3 flex flex-wrap items-center justify-between gap-2">
                <button
                  type="button"
                  onClick={() => setSelectedTaskId(null)}
                  className="min-h-[44px] px-3 rounded-full text-sm font-semibold text-[var(--md-sys-color-primary)] inline-flex items-center gap-1.5 hover:bg-[var(--md-sys-color-surface-container)]"
                >
                  <ArrowLeft className="w-4 h-4" aria-hidden="true" />
                  <span>
                    {vi ? 'Trở về danh sách nhiệm vụ' : 'Back to Tasks List'}
                  </span>
                </button>
                <span className="cv-eyebrow cv-eyebrow--amber">
                  {vi ? 'Thử vai:' : 'Roleplay:'} {currentTask.careerTitle}
                </span>
              </div>

              <div className="cv-surface-card overflow-hidden">
                {/* Task Scenario Brief */}
                <div className="bg-[var(--md-sys-color-surface-container-low)] border-b border-[var(--md-sys-color-outline-variant)] p-5 sm:p-8 space-y-3">
                  <div className="flex items-center gap-2 text-[var(--cv-amber)] text-xs font-bold uppercase tracking-wider">
                    <Sparkles className="w-4 h-4" aria-hidden="true" />
                    <span>{vi ? 'Bối cảnh nhiệm vụ thực tế' : 'Mission Context'}</span>
                  </div>
                  <h2 className="cv-heading text-xl sm:text-2xl">{currentTask.title}</h2>
                  <p className="text-sm text-[var(--md-sys-color-on-surface)] leading-relaxed max-w-3xl">
                    {currentTask.scenario}
                  </p>
                </div>

                {/* Progress + Stages Navigator */}
                <div className="px-4 sm:px-8 py-3 border-b border-[var(--md-sys-color-outline-variant)] space-y-2.5">
                  <div className="flex items-center justify-between text-[13px] font-semibold text-[var(--md-sys-color-on-surface)]">
                    <span>
                      {vi ? 'Tiến độ' : 'Progress'}: {Object.keys(stageChoices).length}/
                      {currentTask.stages.length}
                    </span>
                    <span className="text-xs text-[var(--md-sys-color-on-surface-variant)]">
                      {vi ? 'Điểm tình huống:' : 'Scenario score:'} {scoreTotal}
                    </span>
                  </div>
                  <div
                    role="progressbar"
                    aria-valuemin={0}
                    aria-valuemax={currentTask.stages.length}
                    aria-valuenow={Object.keys(stageChoices).length}
                    className="h-2 rounded-full bg-[var(--md-sys-color-surface-container-high)] overflow-hidden"
                  >
                    <div
                      className="h-full rounded-full bg-[var(--md-sys-color-primary)] transition-all duration-300"
                      style={{
                        width: `${(Object.keys(stageChoices).length / currentTask.stages.length) * 100}%`,
                      }}
                    />
                  </div>
                  <div className="cv-chip-scroll">
                    {currentTask.stages.map((stg, i) => {
                      const isCurrent = currentStageIdx === i;
                      const isSelected = stageChoices[i] !== undefined;
                      return (
                        <button
                          type="button"
                          key={stg.stageNumber}
                          onClick={() => setCurrentStageIdx(i)}
                          aria-current={isCurrent ? 'step' : undefined}
                          className={`flex items-center gap-1.5 min-h-[44px] px-4 rounded-full text-sm font-semibold whitespace-nowrap transition-colors ${
                            isCurrent
                              ? 'bg-[var(--md-sys-color-primary)] text-[var(--md-sys-color-on-primary)]'
                              : isSelected
                                ? 'bg-[var(--md-sys-color-primary-container)] text-[var(--md-sys-color-on-primary-container)]'
                                : 'bg-[var(--md-sys-color-surface-container-low)] text-[var(--md-sys-color-on-surface)] border border-[var(--md-sys-color-outline-variant)]'
                          }`}
                        >
                          <span>
                            {vi ? 'Giai đoạn' : 'Stage'} {stg.stageNumber}
                          </span>
                          {isSelected && (
                            <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
                          )}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Stage Content */}
                {!isCompleted ? (
                  <div className="p-4 sm:p-8 space-y-6">
                    {(() => {
                      const stage = currentTask.stages[currentStageIdx];
                      const chosenOptionId = stageChoices[currentStageIdx];
                      const chosenOption = stage.options.find(
                        (o) => o.id === chosenOptionId,
                      );

                      return (
                        <div className="space-y-5">
                          <div className="space-y-2">
                            <span className="text-xs font-bold text-[var(--cv-amber)] uppercase tracking-wider">
                              {vi
                                ? `Bước ${stage.stageNumber} trên ${currentTask.stages.length}`
                                : `Step ${stage.stageNumber} of ${currentTask.stages.length}`}
                            </span>
                            <h3 className="cv-heading text-lg">{stage.title}</h3>
                            <p className="text-sm text-[var(--md-sys-color-on-surface)] whitespace-pre-line leading-relaxed cv-tonal-card p-4">
                              {stage.description}
                            </p>
                          </div>

                          {/* Options */}
                          <div
                            className="space-y-3"
                            role="group"
                            aria-label={vi ? 'Các lựa chọn' : 'Options'}
                          >
                            <div className="text-sm font-bold text-[var(--md-sys-color-on-surface)]">
                              {vi
                                ? 'Em sẽ đưa ra quyết định hoặc lựa chọn nào?'
                                : 'Which decision or course of action would you take?'}
                            </div>
                            {stage.options.map((opt) => {
                              const isPicked = chosenOptionId === opt.id;
                              return (
                                <button
                                  type="button"
                                  key={opt.id}
                                  aria-pressed={isPicked}
                                  onClick={() =>
                                    handleSelectOption(opt.id, opt.scoreDelta)
                                  }
                                  className={`w-full min-h-[52px] text-left p-4 rounded-2xl border-2 transition-colors space-y-1.5 ${
                                    isPicked
                                      ? 'bg-[var(--md-sys-color-primary-container)] border-[var(--md-sys-color-primary)]'
                                      : 'bg-[var(--md-sys-color-surface-container-lowest)] border-[var(--md-sys-color-outline-variant)] hover:bg-[var(--md-sys-color-surface-container-low)]'
                                  }`}
                                >
                                  <div className="flex items-start justify-between gap-3">
                                    <span className="font-bold text-[15px] text-[var(--md-sys-color-on-surface)] leading-snug">
                                      {opt.label}
                                    </span>
                                    {isPicked && (
                                      <span className="text-xs font-bold text-[var(--md-sys-color-primary)] shrink-0 inline-flex items-center gap-1">
                                        <CheckCircle2
                                          className="w-4 h-4"
                                          aria-hidden="true"
                                        />
                                        {vi ? 'Đã chọn' : 'Selected'}
                                      </span>
                                    )}
                                  </div>
                                  <p className="text-[13px] text-[var(--md-sys-color-on-surface-variant)] leading-relaxed">
                                    <strong>
                                      {vi
                                        ? 'Lý giải chuyên môn:'
                                        : 'Professional Reasoning:'}
                                    </strong>{' '}
                                    {opt.reasoning}
                                  </p>
                                </button>
                              );
                            })}
                          </div>

                          {/* Live Feedback */}
                          {chosenOption && (
                            <div
                              role="status"
                              className={`p-4 rounded-2xl text-sm space-y-1 ${
                                chosenOption.feedbackTone === 'positive'
                                  ? 'bg-[var(--md-sys-color-primary-container)] text-[var(--md-sys-color-on-primary-container)]'
                                  : chosenOption.feedbackTone === 'warning'
                                    ? 'bg-[var(--cv-amber-container)] text-[var(--cv-on-amber-container)]'
                                    : 'bg-[var(--md-sys-color-surface-container)] text-[var(--md-sys-color-on-surface)]'
                              }`}
                            >
                              <div className="font-bold flex items-center gap-1.5">
                                {chosenOption.feedbackTone === 'positive' ? (
                                  <CheckCircle2
                                    className="w-4 h-4"
                                    aria-hidden="true"
                                  />
                                ) : (
                                  <AlertTriangle
                                    className="w-4 h-4"
                                    aria-hidden="true"
                                  />
                                )}
                                <span>
                                  {vi
                                    ? 'Kết quả mô phỏng sau lựa chọn của em:'
                                    : 'Simulation Outcome After Your Choice:'}
                                </span>
                              </div>
                              <p className="leading-relaxed pl-6">
                                {chosenOption.outcomeDescription}
                              </p>
                            </div>
                          )}

                          {/* Stage Next Step Navigation */}
                          <div className="flex items-center justify-between gap-2 pt-4 border-t border-[var(--md-sys-color-outline-variant)]">
                            <button
                              type="button"
                              disabled={currentStageIdx === 0}
                              onClick={() => setCurrentStageIdx((p) => p - 1)}
                              className="cv-btn cv-btn--outlined disabled:opacity-40"
                            >
                              {vi ? 'Giai đoạn trước' : 'Previous Stage'}
                            </button>

                            {currentStageIdx < currentTask.stages.length - 1 ? (
                              <button
                                type="button"
                                disabled={!chosenOptionId}
                                onClick={() => setCurrentStageIdx((p) => p + 1)}
                                className="cv-btn cv-btn--filled disabled:opacity-40"
                              >
                                <span>
                                  {vi ? 'Giai đoạn tiếp theo' : 'Next Stage'}
                                </span>
                                <ArrowRight
                                  className="w-4 h-4"
                                  aria-hidden="true"
                                />
                              </button>
                            ) : (
                              <button
                                type="button"
                                disabled={!chosenOptionId}
                                onClick={() => completeTaskAttempt(currentTask, stageChoices)}
                                className="cv-btn cv-btn--filled disabled:opacity-40"
                              >
                                <span>
                                  {vi
                                    ? 'Hoàn thành & phản tư'
                                    : 'Complete & Reflect'}
                                </span>
                                <CheckCircle2
                                  className="w-4 h-4"
                                  aria-hidden="true"
                                />
                              </button>
                            )}
                          </div>
                        </div>
                      );
                    })()}
                  </div>
                ) : (
                  /* COMPLETED & REFLECTION FORM */
                  <div className="p-4 sm:p-8 space-y-6">
                    <div className="cv-tonal-card p-5 space-y-4">
                      <div className="flex items-center gap-2 text-[var(--md-sys-color-primary)] font-bold text-xs uppercase tracking-wider">
                        <Award className="w-4 h-4" aria-hidden="true" />
                        <span>
                          {vi
                            ? 'Đánh giá theo Rubric minh bạch'
                            : 'Transparent Rubric Assessment'}
                        </span>
                      </div>

                      <h3 className="cv-heading text-xl">
                        {vi
                          ? `Em đã hoàn thành thử vai: ${currentTask.title}`
                          : `You completed the roleplay challenge: ${currentTask.title}`}
                      </h3>

                      <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                        {currentTask.rubric.map((rub, i) => (
                          <div
                            key={i}
                            className="cv-surface-card p-3.5 text-sm space-y-1"
                          >
                            <div className="font-bold text-[var(--md-sys-color-primary)]">
                              {rub.criterion}
                            </div>
                            <div className="text-[var(--md-sys-color-on-surface)] leading-normal">
                              {rub.description}
                            </div>
                          </div>
                        ))}
                      </div>

                      <p className="text-[13px] text-[var(--md-sys-color-on-surface-variant)] leading-relaxed">
                        {vi
                          ? '*Nhắc nhở: Không suy ra năng khiếu nghề từ một mini-game. Việc giải quyết chưa tối ưu chỉ là cơ hội để em nhận biết những gì mình cần học thêm, không phản ánh năng lực cố định của em.'
                          : '*Reminder: A simulation exercise does not dictate vocational aptitude. Non-optimal choices simply highlight learning opportunities, not fixed capabilities.'}
                      </p>
                    </div>

                    <form
                      onSubmit={handleSaveReflection}
                      className="cv-surface-card p-4 sm:p-6 space-y-5"
                    >
                      <div className="space-y-1">
                        <h4 className="cv-heading text-base flex items-start gap-2">
                          <MessageSquare
                            className="w-4 h-4 mt-1 text-[var(--md-sys-color-primary)] shrink-0"
                            aria-hidden="true"
                          />
                          <span>
                            {vi
                              ? 'Bước phản tư sau trải nghiệm (Chu trình Kolb)'
                              : 'Post-Experience Reflection (Kolb Cycle)'}
                          </span>
                        </h4>
                        <p className="text-[13px] text-[var(--md-sys-color-on-surface-variant)]">
                          {vi
                            ? 'Ghi lại cảm nhận chân thật giúp em hiểu rõ hơn bản thân sau thử thách này.'
                            : 'Recording honest impressions helps deepen your self-awareness after this challenge.'}
                        </p>
                      </div>

                      <div className="space-y-2">
                        <label
                          htmlFor="refl-feel"
                          className="block text-sm font-bold text-[var(--md-sys-color-on-surface)]"
                        >
                          {vi
                            ? '1. Khi giải quyết tình huống vừa rồi, em cảm thấy hứng thú ở khâu nào nhất? Cảm xúc của em ra sao?'
                            : '1. While tackling this challenge, which phase interested you the most? How did you feel?'}
                        </label>
                        <textarea
                          id="refl-feel"
                          required
                          value={reflectionFeelings}
                          onChange={(e) => setReflectionFeelings(e.target.value)}
                          placeholder={
                            vi
                              ? 'Ví dụ: Em thấy rất hào hứng khi tìm ra nguyên nhân của lỗi/cách giải thích, nhưng hơi bối rối khi gặp tình huống bất ngờ...'
                              : 'E.g., I felt engaged during diagnostic tracing, but slightly uncertain when unexpected hurdles emerged...'
                          }
                          className={TEXTAREA_CLASS}
                        />
                      </div>

                      <div className="space-y-2">
                        <label
                          htmlFor="refl-hard"
                          className="block text-sm font-bold text-[var(--md-sys-color-on-surface)]"
                        >
                          {vi
                            ? '2. Khó khăn nào của nghề này em cảm thấy mình sẵn sàng đối mặt và rèn luyện?'
                            : '2. Which trade-off or difficulty of this profession are you willing to embrace and cultivate?'}
                        </label>
                        <textarea
                          id="refl-hard"
                          required
                          value={reflectionHardships}
                          onChange={(e) => setReflectionHardships(e.target.value)}
                          placeholder={
                            vi
                              ? 'Ví dụ: Em sẵn sàng ngồi suy nghĩ kiên nhẫn để tìm lỗi, nhưng cần rèn luyện thêm kỹ năng giao tiếp với mọi người...'
                              : 'E.g., I am willing to build analytical patience and actively develop interpersonal communication skills...'
                          }
                          className={TEXTAREA_CLASS}
                        />
                      </div>

                      <div className="space-y-2">
                        <label
                          htmlFor="refl-next"
                          className="block text-sm font-bold text-[var(--md-sys-color-on-surface)]"
                        >
                          {vi
                            ? '3. Em có muốn thử tiếp một nhiệm vụ khác hay tìm hiểu sâu hơn về nghề này không? Hành động nhỏ tiếp theo là gì?'
                            : '3. Would you like to explore deeper or try another career task? What is your next micro-action?'}
                        </label>
                        <input
                          id="refl-next"
                          type="text"
                          required
                          value={reflectionNextStep}
                          onChange={(e) => setReflectionNextStep(e.target.value)}
                          placeholder={
                            vi
                              ? 'Ví dụ: Tuần này em sẽ xem video câu chuyện nghề thật và hỏi thêm thầy cô dạy môn Tin/Lý/Văn...'
                              : 'E.g., This week I will watch workplace documentary videos and discuss with teachers...'
                          }
                          className="w-full min-h-[48px] px-4 rounded-2xl border border-[var(--md-sys-color-outline)] bg-[var(--md-sys-color-surface-container-lowest)] text-base text-[var(--md-sys-color-on-surface)] placeholder:text-[var(--md-sys-color-on-surface-variant)]"
                        />
                      </div>

                      <div className="flex flex-col gap-3 pt-2">
                        {reflectionSaved ? (
                          <span
                            role="status"
                            className="text-sm font-bold text-[var(--md-sys-color-primary)] flex items-center gap-1.5"
                          >
                            <CheckCircle2
                              className="w-4 h-4"
                              aria-hidden="true"
                            />
                            {vi
                              ? 'Đã lưu phản tư vào hồ sơ học sinh!'
                              : 'Saved reflection to your student dossier!'}
                          </span>
                        ) : (
                          <span className="text-[13px] text-[var(--md-sys-color-on-surface-variant)]">
                            {vi
                              ? 'Bản phản tư sẽ được đưa vào Báo cáo hướng nghiệp.'
                              : 'Reflections will be integrated into your career dossier.'}
                          </span>
                        )}

                        <div className="flex flex-col-reverse min-[400px]:flex-row items-stretch min-[400px]:items-center gap-2">
                          <button
                            type="button"
                            onClick={() => startTask(currentTask)}
                            className="cv-btn cv-btn--outlined"
                          >
                            <RotateCcw className="w-4 h-4" aria-hidden="true" />
                            <span>
                              {vi ? 'Thử lại từ đầu' : 'Restart Challenge'}
                            </span>
                          </button>
                          <button
                            type="submit"
                            className="cv-btn cv-btn--filled min-[400px]:flex-1"
                          >
                            {vi ? 'Lưu bản phản tư' : 'Save Reflection'}
                          </button>
                        </div>
                      </div>
                    </form>
                  </div>
                )}
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
};
