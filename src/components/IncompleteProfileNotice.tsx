import { ClipboardList, ArrowRight } from 'lucide-react';
import { useLanguage } from '../i18n/LanguageContext';

export function IncompleteProfileNotice() {
  const { language } = useLanguage();
  const vi = language === 'vi';
  return (
    <div
      role="status"
      className="cv-tonal-card my-6 flex flex-col gap-4 rounded-[24px] p-5 sm:flex-row sm:items-center sm:p-7"
    >
      <span
        aria-hidden="true"
        className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-(--md-sys-color-primary-container) text-(--md-sys-color-on-primary-container)"
      >
        <ClipboardList className="h-6 w-6" />
      </span>
      <div className="min-w-0 flex-1">
        <h2 className="cv-heading text-xl leading-snug sm:text-2xl">
          {vi ? 'Chưa đủ dữ liệu để đưa ra kết quả' : 'More information is needed'}
        </h2>
        <p className="mt-2 text-sm leading-relaxed font-medium text-(--md-sys-color-on-surface)">
          {vi
            ? 'Hãy hoàn thành 24 câu khảo sát RIASEC để xem gợi ý nghề và báo cáo cá nhân.'
            : 'Complete all 24 RIASEC questions to see your career recommendations and personal report.'}
        </p>
      </div>
      <a
        className="cv-btn cv-btn--filled shrink-0 no-underline"
        href={`?tab=profile&lang=${language}`}
      >
        <span>{vi ? 'Đi đến khảo sát' : 'Go to questionnaire'}</span>
        <ArrowRight className="h-4 w-4" aria-hidden="true" />
      </a>
    </div>
  );
}
