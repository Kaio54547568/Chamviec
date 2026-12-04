import React, { useMemo, useState } from 'react';
import { ExternalLink, GraduationCap, Search } from 'lucide-react';
import { ADMISSION_COVERAGE, UNIVERSITY_PROGRAMS, UNIVERSITIES_DATA } from '../data/admissions';
import { useCatalogVersion } from '../utils/catalog';
import { matchQuery } from '../utils/vietnameseSearch';
import { useLanguage } from '../i18n/LanguageContext';

const CONTROL_CLASS =
  'min-h-[48px] w-full rounded-2xl border border-[var(--md-sys-color-outline)] bg-[var(--md-sys-color-surface-container-lowest)] px-4 text-sm text-[var(--md-sys-color-on-surface)]';

const PAGE_SIZE = 12;

export function UniversityProgramDirectory() {
  const { language } = useLanguage();
  const catalogVersion = useCatalogVersion();
  const vi = language === 'vi';
  const [school, setSchool] = useState('all');
  const [query, setQuery] = useState('');
  const [page, setPage] = useState(0);
  const rows = useMemo(() => UNIVERSITY_PROGRAMS.filter(p =>
    (school === 'all' || p.universityId === school) && (!query.trim() ||
      [p.name, p.admissionCode, p.parentName, p.campus, UNIVERSITIES_DATA.find(u => u.id === p.universityId)?.officialName]
        .some(value => matchQuery(value || '', query)))
  ).sort((a, b) => a.universityId.localeCompare(b.universityId) || a.name.localeCompare(b.name, 'vi')), [school, query, catalogVersion]);
  const pages = Math.max(1, Math.ceil(rows.length / PAGE_SIZE));
  const currentPage = Math.min(page, pages - 1);
  return <section className="cv-surface-card p-4 sm:p-6 space-y-4 md:space-y-5 min-w-0">
    <div>
      <h2 className="cv-heading text-lg sm:text-xl flex items-center gap-2"><GraduationCap className="w-5 h-5 shrink-0 text-[var(--md-sys-color-primary)]" />
        {vi ? 'Ngành & chương trình đào tạo' : 'Majors & study programs'}</h2>
      <p className="mt-2 text-sm leading-relaxed text-[var(--md-sys-color-on-surface-variant)] line-clamp-2 md:line-clamp-none">{vi
        ? `${UNIVERSITY_PROGRAMS.length} mục ngành, nhóm ngành, chương trình và chuyên ngành của ${UNIVERSITIES_DATA.length} trường, theo các công bố 2026. Chọn trường để xem danh mục và nguồn của từng mục.`
        : `${UNIVERSITY_PROGRAMS.length} published majors, admission groups, programs and specializations across ${UNIVERSITIES_DATA.length} universities for 2026. Select a university to browse its directory and sources.`}</p>
    </div>
    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
      <select aria-label={vi ? 'Trường trong danh mục ngành' : 'University program directory'} value={school}
        onChange={e => { setSchool(e.target.value); setPage(0); }} className={CONTROL_CLASS}>
        <option value="all">{vi ? 'Tất cả 23 trường' : 'All 23 universities'}</option>
        {UNIVERSITIES_DATA.map(u => <option key={u.id} value={u.id}>{u.officialName}</option>)}
      </select>
      <label className="relative block"><Search aria-hidden="true" className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--md-sys-color-on-surface-variant)]" />
        <input aria-label={vi ? 'Tìm ngành, chương trình' : 'Search study programs'} value={query}
          onChange={e => { setQuery(e.target.value); setPage(0); }} placeholder={vi ? 'Tên ngành, mã xét tuyển, địa điểm…' : 'Program, application code, campus…'}
          className={`${CONTROL_CLASS} pl-10`} />
      </label>
    </div>
    {school === 'rmit-vn' && <p className="rounded-2xl bg-[var(--md-sys-color-primary-container)] p-4 text-sm leading-relaxed text-[var(--md-sys-color-on-primary-container)]">{vi
      ? 'RMIT xét điều kiện học thuật và tiếng Anh của từng chương trình. Không có một mức điểm chuẩn THPT chung để so sánh với các trường khác.'
      : 'RMIT applies program-specific academic and English requirements. A single shared THPT cutoff does not apply.'}</p>}
    <p className="text-xs leading-relaxed text-[var(--md-sys-color-on-surface-variant)]">{rows.length} {vi ? 'mục phù hợp. Danh mục không đồng nghĩa với việc đang còn chỉ tiêu tuyển sinh.' : 'matching entries. A listed program does not imply that places are currently available.'}</p>
    <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
      {rows.slice(currentPage * PAGE_SIZE, (currentPage + 1) * PAGE_SIZE).map(p => <article key={p.id} className="cv-tonal-card min-w-0 p-4">
        <p className="text-xs font-semibold text-[var(--md-sys-color-primary)]">{UNIVERSITIES_DATA.find(u => u.id === p.universityId)?.shortName}</p>
        <h3 className="cv-heading mt-1 text-base break-words line-clamp-2 md:line-clamp-none">{p.name}</h3>
        {p.parentName && <p className="mt-1 text-xs text-[var(--md-sys-color-on-surface-variant)] break-words line-clamp-1 md:line-clamp-none">{p.parentName}</p>}
        <p className="mt-2 text-xs text-[var(--md-sys-color-on-surface-variant)] break-words">{p.admissionCode && <span>{p.admissionCode} · </span>}{p.campus}</p>
        <a href={p.sourceUrl} target="_blank" rel="noopener noreferrer" className="mt-2 inline-flex min-h-[44px] items-center gap-1.5 text-xs font-semibold text-[var(--md-sys-color-primary)] underline underline-offset-2">
          {p.isVerifiedOfficial ? (vi ? 'Nguồn của trường' : 'University source') : (vi ? 'Nguồn tổng hợp · chưa đối chiếu chính thức' : 'Reference · official check pending')}
          <ExternalLink className="h-3.5 w-3.5 shrink-0" />
        </a>
      </article>)}
    </div>
    {!rows.length && <p className="py-8 text-center text-sm text-[var(--md-sys-color-on-surface-variant)]">{vi ? 'Không có mục phù hợp.' : 'No matching programs.'}</p>}
    <div className="flex items-center justify-between gap-3 text-sm">
      <button disabled={currentPage === 0} onClick={() => setPage(currentPage - 1)} className="cv-btn cv-btn--outlined !min-h-[44px] !px-5 disabled:opacity-40">{vi ? 'Trang trước' : 'Previous'}</button>
      <span className="font-semibold text-[var(--md-sys-color-on-surface)]">{currentPage + 1} / {pages}</span>
      <button disabled={currentPage + 1 >= pages} onClick={() => setPage(currentPage + 1)} className="cv-btn cv-btn--tonal !min-h-[44px] !px-5 disabled:opacity-40">{vi ? 'Trang sau' : 'Next'}</button>
    </div>
  </section>;
}

export function AdmissionsCoverage() {
  const { language } = useLanguage();
  useCatalogVersion();
  const vi = language === 'vi';
  if (!ADMISSION_COVERAGE.length) return null;
  return <details className="cv-surface-card min-w-0 p-4 text-sm">
    <summary className="flex min-h-[44px] cursor-pointer items-center font-bold text-[var(--md-sys-color-ink)]">{vi ? 'Phạm vi cập nhật & nguồn dữ liệu' : 'Coverage & data sources'}</summary>
    <p className="mt-3 text-xs leading-relaxed text-[var(--md-sys-color-on-surface-variant)]">{vi
      ? 'Số dưới đây là bản ghi theo năm, phương thức và tổ hợp, không phải số ngành duy nhất. Nguồn tổng hợp được giữ riêng với dữ liệu đã đối chiếu văn bản của trường. Bản ghi chưa rõ thang điểm không được dùng cho bộ lọc điểm THPT dự kiến.'
      : 'Counts represent year/method/combination records, not unique majors. References are distinguished from university-verified records. Records with an unconfirmed scale are excluded from the estimated THPT score filter.'}</p>
    <div className="mt-3 max-w-full overflow-x-auto"><table className="w-full min-w-[420px] text-left text-xs">
      <thead><tr className="border-b border-[var(--md-sys-color-outline-variant)]"><th className="p-2">{vi ? 'Trường' : 'University'}</th>{[2026, 2025, 2024].map(y => <th key={y} className="p-2">{y}</th>)}</tr></thead>
      <tbody>{ADMISSION_COVERAGE.map(c => <tr key={c.id} className="border-b border-[var(--md-sys-color-outline-variant)]">
        <th className="p-2 font-medium">{UNIVERSITIES_DATA.find(u => u.id === c.universityId)?.shortName}</th>
        {[2026, 2025, 2024].map(y => { const entry = c.years.find(e => e.year === y); return <td key={y} className="p-2">
          {entry?.status === 'criteria_based' ? (vi ? 'Điều kiện riêng' : 'Program requirements') : <>
            {entry?.records ?? 0}<span className="block text-[var(--md-sys-color-on-surface-variant)]">{entry?.referenceRecords ? (vi ? `${entry.referenceRecords} từ nguồn tổng hợp` : `${entry.referenceRecords} from references`) : (vi ? 'Nguồn của trường' : 'University source')}</span>
          </>}
        </td>; })}
      </tr>)}</tbody>
    </table></div>
  </details>;
}
