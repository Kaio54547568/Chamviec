import { useMemo, useState, type CSSProperties } from 'react';
import { AlertTriangle, ArrowUpRight, CheckCircle2, Search, Sparkles } from 'lucide-react';
import { useLanguage } from '../../i18n/LanguageContext';
import {
  getAvailableLabs,
  LAB_ACCENTS,
  LAB_GALLERY_GROUPS,
  type LabGalleryGroupId,
} from '../../data/labRegistry';
import { EXTENDED_LAB_METADATA } from '../../data/extendedLabs';
import { useCatalogVersion } from '../../utils/catalog';
import { removeVietnameseTones } from '../../utils/vietnameseSearch';
import type { LabDifficulty, LabId } from '../../types';
import './labs.css';

export interface LabGalleryProps {
  onOpen: (labId: LabId) => void;
  completedLabIds?: string[];
  webglAvailable?: boolean;
}

const NEW_LAB_IDS = new Set<LabId>(
  EXTENDED_LAB_METADATA.map((lab) => lab.labId),
);

function difficultyLabel(difficulty: LabDifficulty, vi: boolean): string {
  if (difficulty === 'co_ban') return vi ? 'Cơ bản' : 'Intro';
  if (difficulty === 'nang_cao') return vi ? 'Nâng cao' : 'Advanced';
  return vi ? 'Trung bình' : 'Intermediate';
}

export function LabGallery({
  onOpen,
  completedLabIds = [],
  webglAvailable = true,
}: LabGalleryProps) {
  const { language } = useLanguage();
  const vi = language === 'vi';
  const catalogVersion = useCatalogVersion();
  const [filter, setFilter] = useState<LabGalleryGroupId>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});

  const availableLabs = useMemo(() => getAvailableLabs(), [catalogVersion]);
  const filteredLabs = useMemo(() => {
    const group = filter === 'all' ? null : LAB_GALLERY_GROUPS.find((g) => g.id === filter);
    const q = removeVietnameseTones(searchQuery.trim());
    return availableLabs.filter((lab) => {
      if (group && !group.labIds.includes(lab.labId)) return false;
      if (!q) return true;
      const haystack = removeVietnameseTones(
        `${lab.title} ${lab.titleEn} ${lab.shortTitle} ${lab.category} ${lab.subtitle} ${lab.subtitleEn}`,
      );
      return haystack.includes(q);
    });
  }, [availableLabs, filter, searchQuery]);
  const completedSet = useMemo(() => new Set(completedLabIds), [completedLabIds]);

  const totalStr = String(availableLabs.length).padStart(2, '0');

  const filterOptions = LAB_GALLERY_GROUPS.map((g) => ({
    id: g.id,
    label: vi ? g.labelVi : g.labelEn,
    count:
      g.id === 'all'
        ? availableLabs.length
        : availableLabs.filter((l) => g.labIds.includes(l.labId)).length,
  }));

  return (
    <section
      className="lab-gallery"
      aria-label={vi ? 'Các phòng thực hành 3D' : '3D interactive workspaces'}
    >
      <div className="lab-gallery-heading">
        <div>
          <div className="lab-gallery-kicker">CHẠM STUDIO / 01—{totalStr}</div>
          <h2>
            {vi ? (
              <>
                Một góc nhìn mới.
                <br />
                Một nghề để thử.
              </>
            ) : (
              <>
                A fresh perspective.
                <br />A career to try.
              </>
            )}
          </h2>
        </div>
        <div className="space-y-2.5 max-w-md">
          <p>
            {vi
              ? `Bước vào ${availableLabs.length} không gian làm việc 3D, chạm vào thiết bị thực tế và khám phá điều khiến em tò mò. Trải nghiệm mô phỏng giúp hiểu nghề rõ hơn và không tự quy đổi thành điểm RIASEC.`
              : `Step into ${availableLabs.length} interactive 3D workspaces, inspect real tools, and explore what sparks your curiosity. Simulations inform career discovery without altering RIASEC scores.`}
          </p>
          {completedSet.size > 0 && (
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/15 border border-emerald-400/35 text-emerald-300 text-xs font-semibold">
              <CheckCircle2 size={14} aria-hidden="true" />
              <span>
                {vi
                  ? `Đã hoàn thành ${completedSet.size}/${availableLabs.length} phòng thực hành 3D`
                  : `Completed ${completedSet.size}/${availableLabs.length} 3D studios`}
              </span>
            </div>
          )}
        </div>
      </div>

      {/* Accessible Non-WebGL Notice */}
      {!webglAvailable && (
        <div
          role="status"
          className="mb-5 p-4 rounded-2xl bg-amber-950/60 border border-amber-400/40 text-amber-100 text-xs sm:text-sm space-y-1.5"
        >
          <div className="font-bold text-amber-200 flex items-center gap-2">
            <AlertTriangle size={16} aria-hidden="true" />
            <span>
              {vi
                ? 'Thiết bị hiện không bật WebGL 3D — Chế độ mô phỏng văn bản thay thế sẵn sàng'
                : '3D WebGL is unavailable on this device — Accessible fallback mode ready'}
            </span>
          </div>
          <p className="text-amber-100/90 leading-relaxed text-xs">
            {vi
              ? 'Bạn vẫn có thể mở từng phòng để xem quy trình nghề nghiệp, giả định kỹ thuật và bảng điều khiển thay thế không dùng 3D. Trải nghiệm ở chế độ thay thế sẽ không đánh dấu hoàn thành phòng 3D.'
              : 'You can still open each studio to inspect the career workflow, engineering assumptions, and interactive non-3D controls. Fallback sessions will not be recorded as completed 3D labs.'}
          </p>
        </div>
      )}

      {/* Search + Group Filter Pills */}
      <div className="mb-4 relative max-w-md">
        <Search
          size={16}
          aria-hidden="true"
          className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none"
        />
        <input
          type="search"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder={vi ? 'Tìm phòng 3D theo ngành, thiết bị, kỹ năng…' : 'Search 3D studios by field, equipment, skill…'}
          aria-label={vi ? 'Tìm phòng thực hành 3D' : 'Search 3D studios'}
          className="w-full min-h-[44px] pl-10 pr-4 rounded-full bg-[#202b38] border border-white/10 text-sm text-slate-100 placeholder:text-slate-400 focus:outline-none focus:border-teal-400"
        />
      </div>

      <div
        role="group"
        aria-label={vi ? 'Lọc nhóm phòng thực hành 3D' : 'Filter 3D studio groups'}
        className="lab-gallery-filters"
      >
        {filterOptions.map((opt) => {
          const active = filter === opt.id;
          return (
            <button
              type="button"
              key={opt.id}
              aria-pressed={active}
              onClick={() => setFilter(opt.id)}
              className={`lab-gallery-chip${active ? ' is-active' : ''}`}
            >
              {opt.label}
              <span className="lab-gallery-chip-count">{opt.count}</span>
            </button>
          );
        })}
      </div>

      <div className="lab-gallery-grid">
        {filteredLabs.map((lab) => {
          const registryIndex = availableLabs.findIndex((item) => item.labId === lab.labId);
          const indexLabel = String(registryIndex + 1).padStart(2, '0');
          const accent = LAB_ACCENTS[lab.labId] || '#7dd8d2';
          const title = vi ? lab.title : lab.titleEn;
          const field = vi ? lab.category : lab.categoryEn || lab.category;
          const description = vi ? lab.subtitle : lab.subtitleEn;
          const isNew = NEW_LAB_IDS.has(lab.labId);
          const isCompleted = completedSet.has(lab.labId);
          const imgFailed = Boolean(failedImages[lab.labId]);

          return (
            <article
              key={lab.labId}
              className="lab-card"
              style={{ '--card-accent': accent } as CSSProperties}
            >
              <div className="lab-card-preview">
                {!imgFailed ? (
                  <img
                    src={lab.thumbnail}
                    alt={lab.thumbnailAlt || title}
                    loading="lazy"
                    onError={() =>
                      setFailedImages((prev) => ({ ...prev, [lab.labId]: true }))
                    }
                  />
                ) : (
                  <div
                    className="w-full h-full flex flex-col items-center justify-center p-4 text-center"
                    style={{
                      background: `radial-gradient(circle at 35% 35%, ${accent}44, #0c1722 78%)`,
                    }}
                  >
                    <Sparkles size={26} style={{ color: accent }} aria-hidden="true" />
                    <span className="mt-2 text-xs font-semibold text-slate-200">{title}</span>
                  </div>
                )}
                <span className="lab-card-index">STUDIO / {indexLabel}</span>
                {isCompleted ? (
                  <span className="absolute top-3.5 right-3.5 inline-flex items-center gap-1 bg-emerald-950/85 border border-emerald-400/50 text-emerald-300 rounded-md px-2 py-1 text-[10px] font-bold">
                    <CheckCircle2 size={12} aria-hidden="true" />
                    {vi ? 'Đã thử' : 'Done'}
                  </span>
                ) : isNew ? (
                  <span className="absolute top-3.5 right-3.5 bg-amber-400/95 text-slate-950 rounded-md px-2 py-0.5 text-[10px] font-black tracking-wide">
                    {vi ? 'MỚI' : 'NEW'}
                  </span>
                ) : null}
              </div>

              <div className="lab-card-body">
                <div className="lab-card-eyebrow">{field}</div>
                <h3>{title}</h3>
                <p>{description}</p>
                <div className="lab-card-bottom">
                  <span>
                    ~{lab.estimatedMinutes} {vi ? 'phút' : 'min'} ·{' '}
                    {difficultyLabel(lab.difficulty, vi)}
                  </span>
                  <button
                    type="button"
                    onClick={() => onOpen(lab.labId)}
                    aria-label={`${vi ? 'Khám phá' : 'Explore'} ${title}`}
                  >
                    {webglAvailable
                      ? vi
                        ? 'Vào phòng'
                        : 'Enter studio'
                      : vi
                        ? 'Mở bản thay thế'
                        : 'Open fallback'}
                    <ArrowUpRight size={16} aria-hidden="true" />
                  </button>
                </div>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}
