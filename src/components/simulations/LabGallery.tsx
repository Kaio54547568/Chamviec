import { useMemo, useState, type CSSProperties } from 'react';
import { AlertTriangle, ArrowUpRight, CheckCircle2, Sparkles } from 'lucide-react';
import { useLanguage } from '../../i18n/LanguageContext';
import { getAvailableLabs, LAB_ACCENTS } from '../../data/labRegistry';
import type { LabDifficulty, LabId, LabMetadata } from '../../types';
import './labs.css';

export interface LabGalleryProps {
  onOpen: (labId: LabId) => void;
  completedLabIds?: string[];
  webglAvailable?: boolean;
}

type GalleryFilter = 'all' | 'energy_power' | 'tech_engineering' | 'design_bio';

const ENERGY_POWER_LABS: LabId[] = [
  'industrial_electrical',
  'hvac_thermal',
  'solar_energy',
  'ev_battery_charging',
];
const TECH_ENGINEERING_LABS: LabId[] = ['quantum', 'semiconductor', 'automotive', 'circuit'];
const DESIGN_BIO_LABS: LabId[] = ['architecture', 'agriculture'];

const NEW_LAB_IDS = new Set<LabId>(ENERGY_POWER_LABS);

function difficultyLabel(difficulty: LabDifficulty, vi: boolean): string {
  if (difficulty === 'co_ban') return vi ? 'Cơ bản' : 'Intro';
  if (difficulty === 'nang_cao') return vi ? 'Nâng cao' : 'Advanced';
  return vi ? 'Trung bình' : 'Intermediate';
}

function matchesFilter(lab: LabMetadata, filter: GalleryFilter): boolean {
  if (filter === 'all') return true;
  if (filter === 'energy_power') return ENERGY_POWER_LABS.includes(lab.labId);
  if (filter === 'tech_engineering') return TECH_ENGINEERING_LABS.includes(lab.labId);
  return DESIGN_BIO_LABS.includes(lab.labId);
}

export function LabGallery({
  onOpen,
  completedLabIds = [],
  webglAvailable = true,
}: LabGalleryProps) {
  const { language } = useLanguage();
  const vi = language === 'vi';
  const [filter, setFilter] = useState<GalleryFilter>('all');
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});

  const availableLabs = useMemo(() => getAvailableLabs(), []);
  const filteredLabs = useMemo(
    () => availableLabs.filter((lab) => matchesFilter(lab, filter)),
    [availableLabs, filter],
  );
  const completedSet = useMemo(() => new Set(completedLabIds), [completedLabIds]);

  const totalStr = String(availableLabs.length).padStart(2, '0');

  const filterOptions: { id: GalleryFilter; label: string; count: number }[] = [
    {
      id: 'all',
      label: vi ? 'Tất cả phòng' : 'All studios',
      count: availableLabs.length,
    },
    {
      id: 'energy_power',
      label: vi ? 'Điện, Nhiệt & Năng lượng' : 'Power, HVAC & Energy',
      count: availableLabs.filter((l) => matchesFilter(l, 'energy_power')).length,
    },
    {
      id: 'tech_engineering',
      label: vi ? 'Công nghệ & Kỹ thuật' : 'Tech & Engineering',
      count: availableLabs.filter((l) => matchesFilter(l, 'tech_engineering')).length,
    },
    {
      id: 'design_bio',
      label: vi ? 'Kiến trúc & Sinh thái' : 'Architecture & Bio',
      count: availableLabs.filter((l) => matchesFilter(l, 'design_bio')).length,
    },
  ];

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

      {/* Group Filter Pills */}
      <div
        role="group"
        aria-label={vi ? 'Lọc nhóm phòng thực hành 3D' : 'Filter 3D studio groups'}
        className="flex flex-wrap gap-2 mb-6"
      >
        {filterOptions.map((opt) => {
          const active = filter === opt.id;
          return (
            <button
              type="button"
              key={opt.id}
              aria-pressed={active}
              onClick={() => setFilter(opt.id)}
              className={`min-h-[40px] px-3.5 py-1.5 rounded-full text-xs font-semibold transition border ${
                active
                  ? 'bg-[#84d5ca] text-[#081520] border-[#84d5ca]'
                  : 'bg-[#132330] text-[#c7d6e2] border-[#ffffff1a] hover:border-[#84d5ca]/60'
              }`}
            >
              {opt.label} ({opt.count})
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
