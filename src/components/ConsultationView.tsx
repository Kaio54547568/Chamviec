import React, { useMemo, useState } from 'react';
import {
  Bot,
  CheckCircle2,
  ClipboardList,
  Compass,
  ShieldCheck,
  UserCheck,
  Users,
} from 'lucide-react';
import type { ConsultationExpert } from '../types/index.ts';
import {
  CONSULTATION_EXPERTS_DATA,
  getPublishedExperts,
} from '../data/consultation.ts';
import { useCatalogVersion } from '../utils/catalog.ts';
import { useLanguage } from '../i18n/LanguageContext.tsx';
import { ExpertCard } from './ExpertCard.tsx';
import { ExpertDetail } from './ExpertDetail.tsx';

export interface ConsultationViewProps {
  /**
   * Optional experts list (for tests or future data adapters).
   * Production defaults to `CONSULTATION_EXPERTS_DATA` (strictly empty `[]`).
   */
  experts?: readonly ConsultationExpert[];
  onExploreCareers: () => void;
  onOpenAssistant: () => void;
}

export const ConsultationView: React.FC<ConsultationViewProps> = ({
  experts,
  onExploreCareers,
  onOpenAssistant,
}) => {
  const { t } = useLanguage();
  const catalogVersion = useCatalogVersion();
  const [selectedExpert, setSelectedExpert] = useState<ConsultationExpert | null>(null);

  const publishedExperts = useMemo(() => {
    const source = experts ?? CONSULTATION_EXPERTS_DATA;
    return getPublishedExperts(source);
  }, [experts, catalogVersion]);

  const activeSelectedExpert = useMemo(() => {
    if (!selectedExpert) return null;
    return publishedExperts.find((item) => item.id === selectedExpert.id) ?? null;
  }, [publishedExperts, selectedExpert]);

  return (
    <div className="space-y-5 sm:space-y-6 pb-16 min-w-0 max-w-full">
      {/* Page Header & Service Intro */}
      <section className="cv-float-card p-4 sm:p-8 space-y-3 sm:space-y-4 min-w-0">
        <div className="flex flex-wrap items-center gap-2">
          <span className="cv-eyebrow">
            <UserCheck className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            <span>{t.consultation.badge}</span>
          </span>
          {publishedExperts.length === 0 && (
            <span className="cv-eyebrow cv-eyebrow--amber">
              <ShieldCheck className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span>{t.consultation.statusPreparing}</span>
            </span>
          )}
        </div>

        <h1 className="cv-heading text-2xl sm:text-3xl break-words">
          {t.consultation.title}
        </h1>

        <p className="text-sm sm:text-[15px] text-[var(--md-sys-color-on-surface-variant)] leading-relaxed max-w-3xl">
          {t.consultation.subtitle}
        </p>
      </section>

      {/* Expert List Region (Empty State in Production Default or Published Cards) */}
      <section aria-labelledby="consultation-experts-heading" className="space-y-4 min-w-0">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2
            id="consultation-experts-heading"
            className="cv-heading text-lg sm:text-xl flex items-center gap-2"
          >
            <Users className="w-5 h-5 text-[var(--md-sys-color-primary)] shrink-0" aria-hidden="true" />
            <span>{t.consultation.expertsHeading}</span>
            {publishedExperts.length > 0 && (
              <span className="text-xs font-mono font-bold px-2.5 py-0.5 rounded-full bg-[var(--md-sys-color-primary-container)] text-[var(--md-sys-color-on-primary-container)]">
                {publishedExperts.length}
              </span>
            )}
          </h2>
        </div>

        {publishedExperts.length === 0 ? (
          <div
            className="cv-surface-card p-5 sm:p-8 space-y-5 min-w-0"
            data-consultation-empty="true"
          >
            <div className="flex flex-col sm:flex-row sm:items-start gap-4">
              <div
                aria-hidden="true"
                className="w-12 h-12 rounded-2xl shrink-0 grid place-items-center bg-[var(--cv-amber-container)] text-[var(--cv-on-amber-container)]"
              >
                <UserCheck className="w-6 h-6" />
              </div>

              <div className="space-y-2 min-w-0 flex-1">
                <h3 className="cv-heading text-lg sm:text-xl leading-snug">
                  {t.consultation.emptyTitle}
                </h3>
                <p className="text-sm text-[var(--md-sys-color-on-surface)] leading-relaxed max-w-2xl">
                  {t.consultation.emptyDescription}
                </p>
              </div>
            </div>

            <div className="cv-tonal-card p-4 space-y-2.5">
              <div className="text-xs font-bold uppercase tracking-wider text-[var(--md-sys-color-ink)]">
                {t.consultation.emptyIncludeTitle}
              </div>
              <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-sm text-[var(--md-sys-color-on-surface)]">
                {t.consultation.emptyIncludeItems.map((item) => (
                  <li key={item} className="flex items-start gap-2">
                    <CheckCircle2
                      className="w-4 h-4 shrink-0 mt-0.5 text-[var(--md-sys-color-primary)]"
                      aria-hidden="true"
                    />
                    <span className="leading-snug">{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            <p className="text-xs sm:text-sm text-[var(--md-sys-color-on-surface-variant)] leading-relaxed">
              {t.consultation.honestyNote}
            </p>

            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 pt-1">
              <button
                type="button"
                onClick={onExploreCareers}
                className="cv-btn cv-btn--filled"
              >
                <Compass className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>{t.consultation.ctaExploreCareers}</span>
              </button>
              <button
                type="button"
                onClick={onOpenAssistant}
                className="cv-btn cv-btn--tonal"
              >
                <Bot className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>{t.consultation.ctaOpenAi}</span>
              </button>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5">
            {publishedExperts.map((expert) => (
              <ExpertCard
                key={expert.id}
                expert={expert}
                onSelect={setSelectedExpert}
              />
            ))}
          </div>
        )}
      </section>

      {/* Expected Consultation Process (4 Steps) */}
      <section
        aria-labelledby="consultation-process-heading"
        className="cv-surface-card p-4 sm:p-6 space-y-4 min-w-0"
      >
        <div className="space-y-1">
          <h2
            id="consultation-process-heading"
            className="cv-heading text-lg sm:text-xl flex items-center gap-2"
          >
            <ClipboardList
              className="w-5 h-5 text-[var(--md-sys-color-primary)] shrink-0"
              aria-hidden="true"
            />
            <span>{t.consultation.processTitle}</span>
          </h2>
          <p className="text-xs sm:text-sm text-[var(--md-sys-color-on-surface-variant)] leading-relaxed">
            {t.consultation.processSubtitle}
          </p>
        </div>

        <ol className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
          {t.consultation.steps.map((step, index) => (
            <li
              key={step.title}
              className="cv-tonal-card p-4 space-y-1.5 min-w-0"
            >
              <div className="flex items-center gap-2">
                <span
                  aria-hidden="true"
                  className="w-7 h-7 rounded-full bg-[var(--md-sys-color-primary-container)] text-[var(--md-sys-color-on-primary-container)] font-bold text-xs inline-flex items-center justify-center shrink-0"
                >
                  {index + 1}
                </span>
                <h3 className="cv-heading text-sm sm:text-[15px] leading-snug break-words">
                  {step.title.replace(/^\d+\.\s*/, '')}
                </h3>
              </div>
              <p className="text-xs sm:text-[13px] text-[var(--md-sys-color-on-surface-variant)] leading-relaxed">
                {step.desc}
              </p>
            </li>
          ))}
        </ol>
      </section>

      <ExpertDetail
        expert={activeSelectedExpert}
        onClose={() => setSelectedExpert(null)}
      />
    </div>
  );
};
