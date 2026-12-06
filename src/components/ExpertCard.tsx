import React, { useEffect, useState } from 'react';
import { Award, Building2, ChevronRight, Globe2, MessageSquareText } from 'lucide-react';
import type { ConsultationExpert } from '../types/index.ts';
import { getExpertInitials, isValidAvatarUrl } from '../data/consultation.ts';
import { useLanguage } from '../i18n/LanguageContext.tsx';

export interface ExpertCardProps {
  expert: ConsultationExpert;
  onSelect?: (expert: ConsultationExpert) => void;
}

export const ExpertCard: React.FC<ExpertCardProps> = ({ expert, onSelect }) => {
  const { t, language } = useLanguage();
  const vi = language === 'vi';
  const [imageFailed, setImageFailed] = useState(false);

  useEffect(() => {
    setImageFailed(false);
  }, [expert.avatarUrl]);

  const showImage = isValidAvatarUrl(expert.avatarUrl) && !imageFailed;
  const initials = getExpertInitials(expert.name);
  const specialties = (expert.specialties ?? []).filter((item) => Boolean(item && item.trim()));
  const credentials = (expert.verifiedCredentials ?? []).filter((item) => Boolean(item && item.trim()));
  const languages = (expert.languages ?? []).filter((item) => Boolean(item && item.trim()));
  const formats = (expert.formats ?? []).filter((item) => Boolean(item && item.trim()));

  return (
    <article
      className="cv-surface-card p-4 sm:p-5 flex flex-col justify-between gap-4 min-w-0 overflow-hidden"
      data-expert-id={expert.id}
    >
      <div className="space-y-3.5 min-w-0">
        {/* Header: Avatar / Monogram + Name + Optional Title/Org */}
        <div className="flex items-start gap-3.5 min-w-0">
          {showImage ? (
            <img
              src={expert.avatarUrl}
              alt={expert.avatarAlt || expert.name}
              loading="lazy"
              onError={() => setImageFailed(true)}
              className="w-14 h-14 rounded-2xl object-cover shrink-0 border border-[var(--md-sys-color-outline-variant)] bg-[var(--md-sys-color-surface-container)]"
            />
          ) : (
            <div
              aria-hidden="true"
              data-avatar-fallback="true"
              className="w-14 h-14 rounded-2xl shrink-0 grid place-items-center bg-[var(--md-sys-color-primary-container)] text-[var(--md-sys-color-on-primary-container)] font-bold text-lg cv-font-display border border-[var(--md-sys-color-outline-variant)]"
            >
              {initials}
            </div>
          )}

          <div className="min-w-0 flex-1 space-y-1">
            <h3 className="cv-heading text-base sm:text-lg leading-snug break-words line-clamp-2">
              {expert.name}
            </h3>
            {expert.title?.trim() && (
              <p className="text-xs sm:text-[13px] font-medium text-[var(--md-sys-color-on-surface)] break-words line-clamp-2 leading-snug">
                {expert.title.trim()}
              </p>
            )}
            {expert.organization?.trim() && (
              <p className="flex items-start gap-1.5 text-xs text-[var(--md-sys-color-on-surface-variant)] break-words leading-snug">
                <Building2 className="w-3.5 h-3.5 shrink-0 mt-0.5" aria-hidden="true" />
                <span className="min-w-0 break-words line-clamp-2">{expert.organization.trim()}</span>
              </p>
            )}
          </div>
        </div>

        {/* Optional Bio */}
        {expert.bio?.trim() && (
          <p className="text-sm text-[var(--md-sys-color-on-surface)] leading-relaxed break-words line-clamp-3">
            {expert.bio.trim()}
          </p>
        )}

        {/* Optional Specialties */}
        {specialties.length > 0 && (
          <div className="flex flex-wrap gap-1.5" aria-label={t.consultation.specialtiesLabel}>
            {specialties.slice(0, 3).map((spec) => (
              <span
                key={spec}
                className="max-w-full px-2.5 py-1 rounded-full bg-[var(--md-sys-color-surface-container)] text-[var(--md-sys-color-on-surface)] text-xs font-medium break-words leading-snug"
              >
                {spec}
              </span>
            ))}
            {specialties.length > 3 && (
              <span className="px-2.5 py-1 rounded-full bg-[var(--md-sys-color-surface-container-low)] border border-[var(--md-sys-color-outline-variant)] text-[var(--md-sys-color-on-surface-variant)] text-xs font-semibold">
                +{specialties.length - 3}
              </span>
            )}
          </div>
        )}

        {/* Optional Verified Metadata — omitted cleanly when absent, never shown as 0 */}
        {(credentials.length > 0 || languages.length > 0 || formats.length > 0) && (
          <div className="pt-2.5 border-t border-[var(--md-sys-color-outline-variant)] space-y-1.5 text-xs text-[var(--md-sys-color-on-surface-variant)]">
            {credentials.length > 0 && (
              <div className="flex items-start gap-1.5 min-w-0">
                <Award className="w-3.5 h-3.5 shrink-0 mt-0.5 text-[var(--md-sys-color-primary)]" aria-hidden="true" />
                <span className="min-w-0 break-words line-clamp-2 text-[var(--md-sys-color-on-surface)] font-medium">
                  {credentials[0]}
                  {credentials.length > 1
                    ? vi
                      ? ` (+${credentials.length - 1} chứng nhận khác)`
                      : ` (+${credentials.length - 1} more)`
                    : ''}
                </span>
              </div>
            )}

            {languages.length > 0 && (
              <div className="flex items-start gap-1.5 min-w-0">
                <Globe2 className="w-3.5 h-3.5 shrink-0 mt-0.5" aria-hidden="true" />
                <span className="min-w-0 break-words">{languages.join(' · ')}</span>
              </div>
            )}

            {formats.length > 0 && (
              <div className="flex items-start gap-1.5 min-w-0">
                <MessageSquareText className="w-3.5 h-3.5 shrink-0 mt-0.5" aria-hidden="true" />
                <span className="min-w-0 break-words">{formats.join(' · ')}</span>
              </div>
            )}
          </div>
        )}
      </div>

      {onSelect && (
        <div className="pt-1">
          <button
            type="button"
            onClick={() => onSelect(expert)}
            className="cv-btn cv-btn--tonal w-full !min-h-[44px]"
          >
            <span>{t.consultation.viewProfile}</span>
            <ChevronRight className="w-4 h-4 shrink-0" aria-hidden="true" />
          </button>
        </div>
      )}
    </article>
  );
};
