import React, { useEffect, useRef, useState } from 'react';
import { Award, Building2, Globe2, Info, MessageSquareText, ShieldCheck, X } from 'lucide-react';
import type { ConsultationExpert } from '../types/index.ts';
import { getExpertInitials, isValidAvatarUrl } from '../data/consultation.ts';
import { useLanguage } from '../i18n/LanguageContext.tsx';

export interface ExpertDetailProps {
  expert: ConsultationExpert | null;
  onClose: () => void;
}

export const ExpertDetail: React.FC<ExpertDetailProps> = ({ expert, onClose }) => {
  const { t } = useLanguage();
  const [imageFailed, setImageFailed] = useState(false);
  const closeButtonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    setImageFailed(false);
  }, [expert?.id, expert?.avatarUrl]);

  useEffect(() => {
    if (!expert) return;
    const previouslyFocused = document.activeElement as HTMLElement | null;
    closeButtonRef.current?.focus();

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
      }
    };

    const onHardwareBack = (e: Event) => {
      e.preventDefault();
      e.stopImmediatePropagation();
      onClose();
    };

    document.addEventListener('keydown', onKeyDown);
    window.addEventListener('chamviec:back', onHardwareBack, { capture: true });
    return () => {
      document.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('chamviec:back', onHardwareBack, { capture: true });
      document.body.style.overflow = prevOverflow;
      previouslyFocused?.focus?.();
    };
  }, [expert, onClose]);

  if (!expert) return null;

  const showImage = isValidAvatarUrl(expert.avatarUrl) && !imageFailed;
  const initials = getExpertInitials(expert.name);
  const specialties = (expert.specialties ?? []).filter((item) => Boolean(item && item.trim()));
  const credentials = (expert.verifiedCredentials ?? []).filter((item) => Boolean(item && item.trim()));
  const languages = (expert.languages ?? []).filter((item) => Boolean(item && item.trim()));
  const formats = (expert.formats ?? []).filter((item) => Boolean(item && item.trim()));

  return (
    <div
      className="fixed inset-0 z-50 bg-black/55 flex items-end sm:items-center justify-center sm:p-6"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="expert-detail-title"
        onClick={(e) => e.stopPropagation()}
        className="bg-[var(--md-sys-color-surface)] text-[var(--md-sys-color-on-surface)] rounded-t-[28px] sm:rounded-[28px] w-full max-w-2xl max-h-[90dvh] overflow-y-auto overflow-x-hidden shadow-2xl border border-[var(--md-sys-color-outline-variant)]"
      >
        {/* Sticky header */}
        <div className="sticky top-0 z-10 bg-[var(--md-sys-color-surface)] p-4 sm:p-6 border-b border-[var(--md-sys-color-outline-variant)] flex items-start justify-between gap-3">
          <div className="flex items-start gap-3.5 min-w-0">
            {showImage ? (
              <img
                src={expert.avatarUrl}
                alt={expert.avatarAlt || expert.name}
                onError={() => setImageFailed(true)}
                className="w-16 h-16 rounded-2xl object-cover shrink-0 border border-[var(--md-sys-color-outline-variant)] bg-[var(--md-sys-color-surface-container)]"
              />
            ) : (
              <div
                aria-hidden="true"
                data-avatar-fallback="true"
                className="w-16 h-16 rounded-2xl shrink-0 grid place-items-center bg-[var(--md-sys-color-primary-container)] text-[var(--md-sys-color-on-primary-container)] font-bold text-xl cv-font-display border border-[var(--md-sys-color-outline-variant)]"
              >
                {initials}
              </div>
            )}

            <div className="min-w-0 space-y-1">
              <h2
                id="expert-detail-title"
                className="cv-heading text-lg sm:text-xl leading-snug break-words"
              >
                {expert.name}
              </h2>
              {expert.title?.trim() && (
                <p className="text-sm font-medium text-[var(--md-sys-color-on-surface)] break-words leading-snug">
                  {expert.title.trim()}
                </p>
              )}
              {expert.organization?.trim() && (
                <p className="flex items-start gap-1.5 text-xs text-[var(--md-sys-color-on-surface-variant)] break-words">
                  <Building2 className="w-3.5 h-3.5 shrink-0 mt-0.5" aria-hidden="true" />
                  <span className="min-w-0 break-words">{expert.organization.trim()}</span>
                </p>
              )}
            </div>
          </div>

          <button
            ref={closeButtonRef}
            type="button"
            onClick={onClose}
            aria-label={t.consultation.closeDetail}
            className="w-11 h-11 shrink-0 rounded-full bg-[var(--md-sys-color-surface-container)] text-[var(--md-sys-color-on-surface)] inline-flex items-center justify-center"
          >
            <X className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>

        {/* Body */}
        <div className="p-4 sm:p-6 pb-[calc(20px+env(safe-area-inset-bottom))] space-y-5 text-sm">
          {expert.bio?.trim() && (
            <section className="space-y-1.5">
              <h3 className="text-xs font-bold uppercase tracking-wider text-[var(--md-sys-color-on-surface-variant)]">
                {t.consultation.bioLabel}
              </h3>
              <p className="leading-relaxed text-[var(--md-sys-color-on-surface)] break-words">
                {expert.bio.trim()}
              </p>
            </section>
          )}

          {specialties.length > 0 && (
            <section className="space-y-2">
              <h3 className="text-xs font-bold uppercase tracking-wider text-[var(--md-sys-color-on-surface-variant)]">
                {t.consultation.specialtiesLabel}
              </h3>
              <div className="flex flex-wrap gap-2">
                {specialties.map((spec) => (
                  <span
                    key={spec}
                    className="max-w-full px-3 py-1.5 rounded-full bg-[var(--md-sys-color-primary-container)] text-[var(--md-sys-color-on-primary-container)] text-xs font-semibold break-words"
                  >
                    {spec}
                  </span>
                ))}
              </div>
            </section>
          )}

          {credentials.length > 0 && (
            <section className="cv-tonal-card p-4 space-y-2">
              <h3 className="text-xs font-bold uppercase tracking-wider text-[var(--md-sys-color-ink)] flex items-center gap-1.5">
                <Award className="w-4 h-4 text-[var(--md-sys-color-primary)] shrink-0" aria-hidden="true" />
                <span>{t.consultation.credentialsLabel}</span>
              </h3>
              <ul className="space-y-1.5 text-[var(--md-sys-color-on-surface)]">
                {credentials.map((cred) => (
                  <li key={cred} className="flex items-start gap-2 break-words">
                    <ShieldCheck className="w-4 h-4 shrink-0 mt-0.5 text-[var(--md-sys-color-primary)]" aria-hidden="true" />
                    <span className="min-w-0 break-words">{cred}</span>
                  </li>
                ))}
              </ul>
            </section>
          )}

          {(languages.length > 0 || formats.length > 0) && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {languages.length > 0 && (
                <div className="cv-tonal-card p-4 space-y-1.5">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-[var(--md-sys-color-on-surface-variant)] flex items-center gap-1.5">
                    <Globe2 className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                    <span>{t.consultation.languagesLabel}</span>
                  </h3>
                  <p className="font-medium text-[var(--md-sys-color-on-surface)] break-words">
                    {languages.join(', ')}
                  </p>
                </div>
              )}

              {formats.length > 0 && (
                <div className="cv-tonal-card p-4 space-y-1.5">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-[var(--md-sys-color-on-surface-variant)] flex items-center gap-1.5">
                    <MessageSquareText className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                    <span>{t.consultation.formatsLabel}</span>
                  </h3>
                  <p className="font-medium text-[var(--md-sys-color-on-surface)] break-words">
                    {formats.join(', ')}
                  </p>
                </div>
              )}
            </div>
          )}

          {/* Honest scope notice — never renders a fake booking or payment form */}
          <div className="p-3.5 rounded-2xl bg-[var(--md-sys-color-surface-container-low)] border border-[var(--md-sys-color-outline-variant)] flex items-start gap-2.5 text-xs text-[var(--md-sys-color-on-surface-variant)]">
            <Info className="w-4 h-4 shrink-0 mt-0.5 text-[var(--md-sys-color-primary)]" aria-hidden="true" />
            <p className="leading-relaxed">{t.consultation.noBookingNotice}</p>
          </div>

          <div className="flex justify-end pt-1">
            <button
              type="button"
              onClick={onClose}
              className="cv-btn cv-btn--outlined w-full sm:w-auto !min-h-[44px]"
            >
              {t.common.close}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
