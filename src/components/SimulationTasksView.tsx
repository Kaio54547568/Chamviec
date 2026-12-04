import { LabGallery } from './simulations/LabGallery';
import React, { useState, useEffect, lazy, Suspense } from 'react';
import {
  PlayCircle,
  CheckCircle2,
  AlertTriangle,
  RotateCcw,
  ArrowRight,
  ArrowLeft,
  MessageSquare,
  Award,
  Sparkles
} from 'lucide-react';
import { CareerTask, StudentProfile, ReflectionRecord } from '../types';
import { SIMULATION_TASKS } from '../data/tasks';
import { saveStudentProfile } from '../utils/storage';

interface SimulationTasksViewProps {
  selectedTaskId: string | null;
  setSelectedTaskId: (id: string | null) => void;
  profile: StudentProfile;
  setProfile: React.Dispatch<React.SetStateAction<StudentProfile>>;
}

const SemiconductorSimulation3D = lazy(() => import('./simulations/SemiconductorSimulation3D').then(m => ({ default: m.SemiconductorSimulation3D })));
const CircuitSimulation3D = lazy(() => import('./simulations/CircuitSimulation3D').then(m => ({ default: m.CircuitSimulation3D })));
const ArchitectureSimulation3D = lazy(() => import('./simulations/ArchitectureSimulation3D').then(m => ({ default: m.ArchitectureSimulation3D })));
const AgricultureSimulation3D = lazy(() => import('./simulations/AgricultureSimulation3D').then(m => ({ default: m.AgricultureSimulation3D })));
const AutomotiveTechnicianSimulation = lazy(() => import('./simulations/AutomotiveTechnicianSimulation').then(m => ({ default: m.AutomotiveTechnicianSimulation })));
const QuantumSimulation3D = lazy(() => import('./simulations/QuantumSimulation3D').then(m => ({ default: m.QuantumSimulation3D })));
import { useLanguage } from '../i18n/LanguageContext';
import { localizeTask } from '../utils/i18nData';

const TEXTAREA_CLASS =
  'w-full min-h-[96px] p-3 rounded-2xl border border-[var(--md-sys-color-outline)] bg-[var(--md-sys-color-surface-container-lowest)] text-base text-[var(--md-sys-color-on-surface)] placeholder:text-[var(--md-sys-color-on-surface-variant)]';

export const SimulationTasksView: React.FC<SimulationTasksViewProps> = ({
  selectedTaskId,
  setSelectedTaskId,
  profile,
  setProfile
}) => {
  const { t, language } = useLanguage();
  const vi = language === 'vi';
  const localizedTasks = React.useMemo(() => SIMULATION_TASKS.map(task => localizeTask(task, language)), [language]);
  const currentTask = localizedTasks.find((task) => task.id === selectedTaskId) || null;

  // Active 3D simulation modal state
  const [active3DModal, setActive3DModal] = useState<'semiconductor' | 'circuit' | 'architecture' | 'agriculture' | 'automotive' | 'quantum' | null>(null);
  const [activeTab, setActiveTab] = useState<'3D' | '2D'>(selectedTaskId ? '2D' : '3D');

  useEffect(()=>{if(selectedTaskId)setActiveTab('2D');},[selectedTaskId]);

  // Task active states
  const [currentStageIdx, setCurrentStageIdx] = useState(0);
  const [stageChoices, setStageChoices] = useState<Record<number, string>>({});
  const [isCompleted, setIsCompleted] = useState(false);
  const [scoreTotal, setScoreTotal] = useState(0);

  // Reflection form inputs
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

  const handleSelectOption = (optionId: string, scoreDelta: number) => {
    const updatedChoices = { ...stageChoices, [currentStageIdx]: optionId };
    setStageChoices(updatedChoices);
    setScoreTotal((prev) => prev + scoreDelta);

    if (currentTask && currentStageIdx < currentTask.stages.length - 1) {
      // Advance to next stage after short pause or user action
    } else {
      setIsCompleted(true);
      // Mark completed in profile
      if (currentTask && !profile.completedTasks.includes(currentTask.id)) {
        const updated = {
          ...profile,
          completedTasks: [...profile.completedTasks, currentTask.id]
        };
        setProfile(updated);
        saveStudentProfile(updated);
      }
    }
  };

  const handleSaveReflection = (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentTask) return;

    const newReflection: ReflectionRecord = {
      id: 'ref_' + Date.now(),
      taskId: currentTask.id,
      date: new Date().toISOString().slice(0, 10),
      title: language === 'vi' ? `Phản tư: ${currentTask.title}` : `Reflection: ${currentTask.title}`,
      keyInsights: reflectionFeelings || (language === 'vi' ? 'Đã hoàn thành các giai đoạn thử thách mô phỏng.' : 'Completed the career simulation stages.'),
      readinessForChallenges: reflectionHardships || (language === 'vi' ? 'Cần tìm hiểu thêm về áp lực thực tế của nghề này.' : 'Need to explore more about the real-world demands of this career.'),
      differencesNoticed: '',
      nextMicroAction: reflectionNextStep || (language === 'vi' ? 'Thử một nhiệm vụ khác trong tuần tới.' : 'Try another career simulation task next week.')
    };

    const updatedProfile = {
      ...profile,
      reflections: [newReflection, ...profile.reflections]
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

  return (
    <Suspense fallback={<p role="status">{language === 'vi' ? 'Đang tải mô phỏng…' : 'Loading simulation…'}</p>}>
    <div className="space-y-5 sm:space-y-6 pb-16 max-w-full">
      {/* 3D Modals */}
      {active3DModal === 'semiconductor' && (
        <SemiconductorSimulation3D onClose={() => setActive3DModal(null)} />
      )}
      {active3DModal === 'circuit' && (
        <CircuitSimulation3D onClose={() => setActive3DModal(null)} />
      )}
      {active3DModal === 'architecture' && (
        <ArchitectureSimulation3D onClose={() => setActive3DModal(null)} />
      )}
      {active3DModal === 'agriculture' && (
        <AgricultureSimulation3D onClose={() => setActive3DModal(null)} />
      )}
      {active3DModal === 'quantum' && (
        <QuantumSimulation3D onClose={() => setActive3DModal(null)} />
      )}
      {active3DModal === 'automotive' && (
        <div className="lab-backdrop fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-2 sm:p-4 overflow-y-auto">
          <AutomotiveTechnicianSimulation onClose={() => setActive3DModal(null)} />
        </div>
      )}

      {/* Header */}
      <div className="cv-float-card p-4 sm:p-8 space-y-3 sm:space-y-4">
        <div className="space-y-2">
          <span className="cv-eyebrow hidden md:inline-flex">
            <PlayCircle className="w-3.5 h-3.5" aria-hidden="true" />
            <span>{t.simulation.title}</span>
          </span>
          <h1 className="cv-heading text-2xl sm:text-3xl">
            {vi ? 'Chạm Thử Nghề: Phòng Thí Nghiệm 3D & Thử Vai Tình Huống' : 'Career Lab: 3D Simulations & Scenario Roleplay'}
          </h1>
          <p className="hidden md:block text-sm text-[var(--md-sys-color-on-surface-variant)] max-w-3xl leading-relaxed">
            {t.simulation.subtitle}
          </p>
        </div>

        {/* Segmented switcher */}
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
            <span className="text-[11px] font-medium opacity-90">{vi ? '6 Phòng thực hành' : '6 Interactive studios'}</span>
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
            <span className="text-[11px] font-medium opacity-90">{vi ? `${localizedTasks.length} Tình huống` : `${localizedTasks.length} Scenarios`}</span>
          </button>
        </div>
      </div>

      {activeTab === '3D' && !currentTask && <LabGallery onOpen={setActive3DModal} />}

      {/* Main Task List or Active Task Player */}
      {activeTab === '2D' && <>
      {!currentTask ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5">
          {localizedTasks.map((task) => {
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
                    <span className="text-xs font-medium text-[var(--md-sys-color-on-surface-variant)]">~{task.durationMinutes} {t.common.minutes}</span>
                  </div>

                  <h3 className="cv-heading text-lg leading-snug">
                    {task.title}
                  </h3>

                  <p className="text-sm text-[var(--md-sys-color-on-surface)] line-clamp-2 md:line-clamp-3 leading-relaxed">
                    {task.scenario}
                  </p>

                  <div className="hidden md:block text-[13px] pt-3 border-t border-[var(--md-sys-color-outline-variant)] space-y-1">
                    <div className="font-semibold text-[var(--md-sys-color-on-surface)]">{vi ? 'Các giai đoạn thử thách:' : 'Challenge Stages:'}</div>
                    {task.instructions.slice(0, 2).map((ins, i) => (
                      <div key={i} className="line-clamp-1 text-[var(--md-sys-color-on-surface-variant)]">• {ins}</div>
                    ))}
                  </div>
                </div>

                <div className="pt-3 border-t border-[var(--md-sys-color-outline-variant)] flex flex-col min-[400px]:flex-row min-[400px]:items-center justify-between gap-3">
                  <span className="text-sm">
                    {isDone ? (
                      <span className="text-[var(--md-sys-color-primary)] font-bold flex items-center gap-1">
                        <CheckCircle2 className="w-4 h-4" aria-hidden="true" /> {vi ? 'Đã làm' : 'Completed'}
                      </span>
                    ) : (
                      <span className="text-[var(--md-sys-color-on-surface-variant)]">{vi ? 'Chưa thử nghiệm' : 'Not Attempted'}</span>
                    )}
                  </span>

                  <button
                    type="button"
                    onClick={() => startTask(task)}
                    className={`cv-btn ${isDone ? 'cv-btn--tonal' : 'cv-btn--filled'}`}
                  >
                    <PlayCircle className="w-4 h-4" aria-hidden="true" />
                    <span>{isDone ? (vi ? 'Làm lại nhiệm vụ' : 'Retake Task') : (vi ? 'Bắt đầu thử vai' : 'Start Roleplay')}</span>
                  </button>
                </div>
              </div>
            );
          })}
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
              <span>{vi ? 'Trở về danh sách nhiệm vụ' : 'Back to Tasks List'}</span>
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
                  {vi ? 'Tiến độ' : 'Progress'}: {Object.keys(stageChoices).length}/{currentTask.stages.length}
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
                  style={{ width: `${(Object.keys(stageChoices).length / currentTask.stages.length) * 100}%` }}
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
                      <span>{vi ? 'Giai đoạn' : 'Stage'} {stg.stageNumber}</span>
                      {isSelected && <CheckCircle2 className="w-4 h-4" aria-hidden="true" />}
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
                  const chosenOption = stage.options.find((o) => o.id === chosenOptionId);

                  return (
                    <div className="space-y-5">
                      <div className="space-y-2">
                        <span className="text-xs font-bold text-[var(--cv-amber)] uppercase tracking-wider">
                          {vi ? `Bước ${stage.stageNumber} trên ${currentTask.stages.length}` : `Step ${stage.stageNumber} of ${currentTask.stages.length}`}
                        </span>
                        <h3 className="cv-heading text-lg">
                          {stage.title}
                        </h3>
                        <p className="text-sm text-[var(--md-sys-color-on-surface)] whitespace-pre-line leading-relaxed cv-tonal-card p-4">
                          {stage.description}
                        </p>
                      </div>

                      {/* Options */}
                      <div className="space-y-3" role="group" aria-label={vi ? 'Các lựa chọn' : 'Options'}>
                        <div className="text-sm font-bold text-[var(--md-sys-color-on-surface)]">
                          {vi ? 'Em sẽ đưa ra quyết định hoặc lựa chọn nào?' : 'Which decision or course of action would you take?'}
                        </div>
                        {stage.options.map((opt) => {
                          const isPicked = chosenOptionId === opt.id;
                          return (
                            <button
                              type="button"
                              key={opt.id}
                              aria-pressed={isPicked}
                              onClick={() => handleSelectOption(opt.id, opt.scoreDelta)}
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
                                    <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
                                    {vi ? 'Đã chọn' : 'Selected'}
                                  </span>
                                )}
                              </div>
                              <p className="text-[13px] text-[var(--md-sys-color-on-surface-variant)] leading-relaxed">
                                <strong>{vi ? 'Lý giải chuyên môn:' : 'Professional Reasoning:'}</strong> {opt.reasoning}
                              </p>
                            </button>
                          );
                        })}
                      </div>

                      {/* Live Feedback for chosen option */}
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
                              <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
                            ) : (
                              <AlertTriangle className="w-4 h-4" aria-hidden="true" />
                            )}
                            <span>{vi ? 'Kết quả mô phỏng sau lựa chọn của em:' : 'Simulation Outcome After Your Choice:'}</span>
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
                            <span>{vi ? 'Giai đoạn tiếp theo' : 'Next Stage'}</span>
                            <ArrowRight className="w-4 h-4" aria-hidden="true" />
                          </button>
                        ) : (
                          <button
                            type="button"
                            disabled={!chosenOptionId}
                            onClick={() => setIsCompleted(true)}
                            className="cv-btn cv-btn--filled disabled:opacity-40"
                          >
                            <span>{vi ? 'Hoàn thành & phản tư' : 'Complete & Reflect'}</span>
                            <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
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
                {/* Result Rubric Card */}
                <div className="cv-tonal-card p-5 space-y-4">
                  <div className="flex items-center gap-2 text-[var(--md-sys-color-primary)] font-bold text-xs uppercase tracking-wider">
                    <Award className="w-4 h-4" aria-hidden="true" />
                    <span>{vi ? 'Đánh giá theo Rubric minh bạch' : 'Transparent Rubric Assessment'}</span>
                  </div>

                  <h3 className="cv-heading text-xl">
                    {vi ? `Em đã hoàn thành thử vai: ${currentTask.title}` : `You completed the roleplay challenge: ${currentTask.title}`}
                  </h3>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                    {currentTask.rubric.map((rub, i) => (
                      <div key={i} className="cv-surface-card p-3.5 text-sm space-y-1">
                        <div className="font-bold text-[var(--md-sys-color-primary)]">{rub.criterion}</div>
                        <div className="text-[var(--md-sys-color-on-surface)] leading-normal">{rub.description}</div>
                      </div>
                    ))}
                  </div>

                  <p className="text-[13px] text-[var(--md-sys-color-on-surface-variant)] leading-relaxed">
                    {vi ? '*Nhắc nhở: Không suy ra năng khiếu nghề từ một mini-game. Việc giải quyết chưa tối ưu chỉ là cơ hội để em nhận biết những gì mình cần học thêm, không phản ánh năng lực cố định của em.' : '*Reminder: A simulation exercise does not dictate vocational aptitude. Non-optimal choices simply highlight learning opportunities, not fixed capabilities.'}
                  </p>
                </div>

                {/* Kolb Reflection Form */}
                <form onSubmit={handleSaveReflection} className="cv-surface-card p-4 sm:p-6 space-y-5">
                  <div className="space-y-1">
                    <h4 className="cv-heading text-base flex items-start gap-2">
                      <MessageSquare className="w-4 h-4 mt-1 text-[var(--md-sys-color-primary)] shrink-0" aria-hidden="true" />
                      <span>{vi ? 'Bước phản tư sau trải nghiệm (Chu trình Kolb)' : 'Post-Experience Reflection (Kolb Cycle)'}</span>
                    </h4>
                    <p className="text-[13px] text-[var(--md-sys-color-on-surface-variant)]">
                      {vi ? 'Ghi lại cảm nhận chân thật giúp em hiểu rõ hơn bản thân sau thử thách này.' : 'Recording honest impressions helps deepen your self-awareness after this challenge.'}
                    </p>
                  </div>

                  <div className="space-y-2">
                    <label htmlFor="refl-feel" className="block text-sm font-bold text-[var(--md-sys-color-on-surface)]">
                      {vi ? '1. Khi giải quyết tình huống vừa rồi, em cảm thấy hứng thú ở khâu nào nhất? Cảm xúc của em ra sao?' : '1. While tackling this challenge, which phase interested you the most? How did you feel?'}
                    </label>
                    <textarea
                      id="refl-feel"
                      required
                      value={reflectionFeelings}
                      onChange={(e) => setReflectionFeelings(e.target.value)}
                      placeholder={vi ? 'Ví dụ: Em thấy rất hào hứng khi tìm ra nguyên nhân của lỗi/cách giải thích, nhưng hơi bối rối khi gặp tình huống bất ngờ...' : 'E.g., I felt engaged during diagnostic tracing, but slightly uncertain when unexpected hurdles emerged...'}
                      className={TEXTAREA_CLASS}
                    />
                  </div>

                  <div className="space-y-2">
                    <label htmlFor="refl-hard" className="block text-sm font-bold text-[var(--md-sys-color-on-surface)]">
                      {vi ? '2. Khó khăn nào của nghề này em cảm thấy mình sẵn sàng đối mặt và rèn luyện?' : '2. Which trade-off or difficulty of this profession are you willing to embrace and cultivate?'}
                    </label>
                    <textarea
                      id="refl-hard"
                      required
                      value={reflectionHardships}
                      onChange={(e) => setReflectionHardships(e.target.value)}
                      placeholder={vi ? 'Ví dụ: Em sẵn sàng ngồi suy nghĩ kiên nhẫn để tìm lỗi, nhưng cần rèn luyện thêm kỹ năng giao tiếp với mọi người...' : 'E.g., I am willing to build analytical patience and actively develop interpersonal communication skills...'}
                      className={TEXTAREA_CLASS}
                    />
                  </div>

                  <div className="space-y-2">
                    <label htmlFor="refl-next" className="block text-sm font-bold text-[var(--md-sys-color-on-surface)]">
                      {vi ? '3. Em có muốn thử tiếp một nhiệm vụ khác hay tìm hiểu sâu hơn về nghề này không? Hành động nhỏ tiếp theo là gì?' : '3. Would you like to explore deeper or try another career task? What is your next micro-action?'}
                    </label>
                    <input
                      id="refl-next"
                      type="text"
                      required
                      value={reflectionNextStep}
                      onChange={(e) => setReflectionNextStep(e.target.value)}
                      placeholder={vi ? 'Ví dụ: Tuần này em sẽ xem video câu chuyện nghề thật và hỏi thêm thầy cô dạy môn Tin/Lý/Văn...' : 'E.g., This week I will watch workplace documentary videos and discuss with teachers...'}
                      className="w-full min-h-[48px] px-4 rounded-2xl border border-[var(--md-sys-color-outline)] bg-[var(--md-sys-color-surface-container-lowest)] text-base text-[var(--md-sys-color-on-surface)] placeholder:text-[var(--md-sys-color-on-surface-variant)]"
                    />
                  </div>

                  <div className="flex flex-col gap-3 pt-2">
                    {reflectionSaved ? (
                      <span role="status" className="text-sm font-bold text-[var(--md-sys-color-primary)] flex items-center gap-1.5">
                        <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
                        {vi ? 'Đã lưu phản tư vào hồ sơ học sinh!' : 'Saved reflection to your student dossier!'}
                      </span>
                    ) : (
                      <span className="text-[13px] text-[var(--md-sys-color-on-surface-variant)]">
                        {vi ? 'Bản phản tư sẽ được đưa vào Báo cáo hướng nghiệp.' : 'Reflections will be integrated into your career dossier.'}
                      </span>
                    )}

                    <div className="flex flex-col-reverse min-[400px]:flex-row items-stretch min-[400px]:items-center gap-2">
                      <button
                        type="button"
                        onClick={() => startTask(currentTask)}
                        className="cv-btn cv-btn--outlined"
                      >
                        <RotateCcw className="w-4 h-4" aria-hidden="true" />
                        <span>{vi ? 'Thử lại từ đầu' : 'Restart Challenge'}</span>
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
      </>}
    </div>
    </Suspense>
  );
};
