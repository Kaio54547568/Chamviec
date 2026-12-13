import { useCallback, useEffect, useRef, useState } from 'react';
import type { CSSProperties, ReactNode, RefObject } from 'react';
import { Aperture, Check, ChevronLeft, ChevronRight, CircleHelp, MousePointer2, RotateCcw, X } from 'lucide-react';
import { useLanguage } from '../../i18n/LanguageContext';
import type { LabQuality } from './labStudio';
import './labs.css';

export type LabStepItem = { id: string; shortLabel: string; done?: boolean };
export type LabMetricPill = { label: string; value: string; tone?: 'neutral' | 'ok' | 'warn' | 'danger' };
export type LabCameraPreset = { id: string; label: string };
export type LabLegendItem = { color: string; label: string };

export type LabWorkspaceLayoutProps = {
  title: string;
  subtitle?: string;
  accentColor?: string;
  icon?: ReactNode;
  steps: LabStepItem[];
  activeStepIndex: number;
  onSelectStep: (index: number) => void;
  metrics: LabMetricPill[];
  cameraPresets?: LabCameraPreset[];
  activeCamera?: string;
  onSelectCamera?: (cameraId: string) => void;
  assumptions?: string;
  safetyNote?: string;
  legend?: LabLegendItem[];
  extraDetails?: ReactNode;
  extraDetailsLabel?: string;
  webglFallback?: ReactNode;
  useFallback?: boolean;
  webglLost?: boolean;
  onRecoverWebgl?: () => void;
  onReset?: () => void;
  onClose: () => void;
  viewportRef?: RefObject<HTMLDivElement | null>;
  viewport?: ReactNode;
  viewportOverlay?: ReactNode;
  stepContent: ReactNode;
  footerAction?: ReactNode;
  language?: 'vi' | 'en';
  className?: string;
};

export function LabWorkspaceLayout(props: LabWorkspaceLayoutProps) {
  const {
    title, subtitle, accentColor, icon, steps, activeStepIndex, onSelectStep, metrics,
    cameraPresets, activeCamera, onSelectCamera, assumptions, safetyNote, legend,
    extraDetails, extraDetailsLabel, webglFallback, useFallback, webglLost, onRecoverWebgl,
    onReset, onClose, viewportRef, viewport, viewportOverlay, stepContent, footerAction, className,
  } = props;
  const { language: ctxLanguage } = useLanguage();
  const language = props.language || ctxLanguage;
  const vi = language === 'vi';

  const shellRef = useRef<HTMLDivElement>(null);
  const [infoOpen, setInfoOpen] = useState(false);
  const infoOpenRef = useRef(false); infoOpenRef.current = infoOpen;
  const closeRef = useRef(onClose); closeRef.current = onClose;
  const [quality, setQuality] = useState<LabQuality>(() => {
    try { return (localStorage.getItem('cham_lab_quality') as LabQuality) || 'balanced'; } catch { return 'balanced'; }
  });

  useEffect(() => {
    const oldOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const previous = document.activeElement as HTMLElement | null;
    const shell = shellRef.current;
    const focusables = () => shell
      ? [...shell.querySelectorAll<HTMLElement>('button:not(:disabled),select:not(:disabled),input:not(:disabled),textarea:not(:disabled),summary,[href]')].filter(n => !n.closest('[inert]') && n.getClientRects().length > 0)
      : [];
    // Focus dialog container (not the `?` button) so keyboard users land inside without painting an initial ring on `?`
    shell?.focus({ preventScroll: true });
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        event.stopImmediatePropagation();
        if (infoOpenRef.current) setInfoOpen(false);
        else closeRef.current();
        return;
      }
      if (event.key === 'Tab') {
        const items = focusables(), first = items[0], last = items[items.length - 1];
        if (!items.length) return;
        if (event.shiftKey && (document.activeElement === first || document.activeElement === shell)) { event.preventDefault(); last?.focus(); }
        else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first?.focus(); }
      }
    };
    const onBack = (event: Event) => {
      event.preventDefault();
      event.stopImmediatePropagation();
      if (infoOpenRef.current) setInfoOpen(false);
      else closeRef.current();
    };
    window.addEventListener('keydown', onKey, { capture: true });
    window.addEventListener('chamviec:back', onBack, { capture: true });
    return () => {
      document.body.style.overflow = oldOverflow;
      window.removeEventListener('keydown', onKey, { capture: true });
      window.removeEventListener('chamviec:back', onBack, { capture: true });
      previous?.focus?.();
    };
  }, []);

  const changeQuality = useCallback((value: LabQuality) => {
    setQuality(value);
    try { localStorage.setItem('cham_lab_quality', value); } catch { /* ignore */ }
    window.dispatchEvent(new CustomEvent('cham-lab-quality', { detail: value }));
    window.dispatchEvent(new CustomEvent('cham-cloud-dirty'));
  }, []);

  const total = steps.length;
  const safeIndex = Math.min(Math.max(activeStepIndex, 0), Math.max(total - 1, 0));
  const activeStep = steps[safeIndex];
  const hasInfo = Boolean(subtitle || assumptions || safetyNote);
  const infoLabel = vi ? 'Giả định & An toàn' : 'Assumptions & Safety';
  const recover = () => { if (onRecoverWebgl) onRecoverWebgl(); else window.location.reload(); };
  const showFallback = Boolean(useFallback && webglFallback);
  const railBlocked = Boolean(webglLost || useFallback);

  return <div className="lab-backdrop lab-ws-backdrop fixed inset-0 z-50 flex items-stretch justify-center p-0">
    <div ref={shellRef} tabIndex={-1} role="dialog" aria-modal="true" aria-label={title}
      className={`lab-session lab-ws-shell${className ? ` ${className}` : ''}`}
      style={{ '--lab-accent': accentColor || '#2dd4bf' } as CSSProperties}>
      <header className="lab-ws-topbar">
        <div className="lab-ws-title">
          {icon && <span className="lab-ws-icon" aria-hidden="true">{icon}</span>}
          <h2>{title}</h2>
          {total > 0 && <span className="lab-ws-badge">{vi ? 'Bước' : 'Step'} {safeIndex + 1}/{total}</span>}
        </div>
        <div className="lab-ws-actions">
          {hasInfo && <div className="lab-ws-info">
            <button type="button" className="lab-ws-iconbtn" aria-expanded={infoOpen} aria-haspopup="dialog"
              aria-label={infoLabel} title={infoLabel} onClick={() => setInfoOpen(v => !v)}>
              <CircleHelp size={18} />
            </button>
            {infoOpen && <>
              <div className="lab-ws-popover-scrim" onClick={() => setInfoOpen(false)} aria-hidden="true" />
              <div className="lab-ws-popover" role="dialog" aria-label={infoLabel}>
                <div className="lab-ws-popover-head">
                  <strong>{infoLabel}</strong>
                  <button type="button" className="lab-ws-iconbtn lab-ws-iconbtn--sm" aria-label={vi ? 'Đóng' : 'Close'} onClick={() => setInfoOpen(false)}><X size={16} /></button>
                </div>
                {subtitle && <p>{subtitle}</p>}
                {assumptions && <section><h3>{vi ? 'Giả định' : 'Assumptions'}</h3><p>{assumptions}</p></section>}
                {safetyNote && <section><h3>{vi ? 'An toàn' : 'Safety'}</h3><p>{safetyNote}</p></section>}
                <p className="lab-ws-hint"><MousePointer2 size={14} />{vi ? 'Kéo để xoay · Cuộn để thu phóng' : 'Drag to orbit · Scroll to zoom'}</p>
              </div>
            </>}
          </div>}
          <label className="lab-ws-quality" title={vi ? 'Chất lượng hình ảnh' : 'Visual quality'}>
            <Aperture size={15} aria-hidden="true" />
            <span className="sr-only">{vi ? 'Chất lượng hình ảnh' : 'Visual quality'}</span>
            <select value={quality} onChange={e => changeQuality(e.target.value as LabQuality)}>
              <option value="balanced">{vi ? 'Cân bằng' : 'Balanced'}</option>
              <option value="cinematic">{vi ? 'Điện ảnh' : 'Cinematic'}</option>
              <option value="battery">{vi ? 'Tiết kiệm pin' : 'Battery saver'}</option>
            </select>
          </label>
          {onReset && <button type="button" className="lab-ws-iconbtn" onClick={onReset} aria-label={vi ? 'Đặt lại' : 'Reset'} title={vi ? 'Đặt lại' : 'Reset'}><RotateCcw size={17} /></button>}
          <button type="button" className="lab-ws-iconbtn" onClick={onClose} aria-label={vi ? 'Đóng' : 'Close'} title={vi ? 'Đóng' : 'Close'}><X size={19} /></button>
        </div>
      </header>

      <div className="lab-ws-body">
        <section className="lab-ws-stage" aria-label={vi ? 'Khung nhìn 3D' : '3D viewport'}>
          {showFallback ? <div className="lab-ws-fallback">{webglFallback}</div> : <>
            {(viewportRef || !viewport) && <div ref={viewportRef} className="lab-ws-canvas-host lab-viewport" />}
            {viewport}
            {metrics.length > 0 && <div className="lab-ws-metrics" role="status" aria-live="polite">
              {metrics.slice(0, 3).map(m => <span key={m.label} className={`lab-ws-metric lab-ws-metric--${m.tone || 'neutral'}`}>
                <i aria-hidden="true" /><span className="lab-ws-metric-label">{m.label}</span><b>{m.value}</b>
              </span>)}
            </div>}
            {!!cameraPresets?.length && <div className="lab-ws-cameras" role="group" aria-label={vi ? 'Góc nhìn' : 'Camera'}>
              {cameraPresets.map(c => <button key={c.id} type="button" aria-pressed={activeCamera === c.id}
                className={activeCamera === c.id ? 'is-active' : ''} onClick={() => onSelectCamera?.(c.id)}>{c.label}</button>)}
            </div>}
            {!!legend?.length && <div className="lab-ws-legend" aria-label={vi ? 'Chú giải' : 'Legend'}>
              {legend.map(l => <span key={l.label}><i style={{ background: l.color }} aria-hidden="true" />{l.label}</span>)}
            </div>}
            {viewportOverlay}
            {webglLost && <div className="lab-ws-lost" role="alert">
              <div>
                <strong>{vi ? 'Khung 3D bị gián đoạn' : '3D view was interrupted'}</strong>
                <p>{vi ? 'Trình duyệt đã dừng bộ dựng hình. Tải lại để tiếp tục.' : 'The browser paused the renderer. Reload to continue.'}</p>
                <button type="button" className="lab-ws-btn lab-ws-btn--primary" onClick={recover}>{vi ? 'Tải lại' : 'Reload'}</button>
              </div>
            </div>}
          </>}
        </section>

        <aside className="lab-ws-rail">
          <nav className="lab-ws-stepper" aria-label={vi ? 'Các bước' : 'Steps'}>
            <ol>
              {steps.map((s, i) => <li key={s.id}>
                <button type="button" disabled={railBlocked} className={`lab-ws-step${i === safeIndex ? ' is-active' : ''}${s.done ? ' is-done' : ''}`}
                  aria-current={i === safeIndex ? 'step' : undefined} aria-label={`${vi ? 'Bước' : 'Step'} ${i + 1}: ${s.shortLabel}`}
                  onClick={() => onSelectStep(i)}>
                  {s.done && i !== safeIndex ? <Check size={15} aria-hidden="true" /> : i + 1}
                </button>
              </li>)}
            </ol>
            {activeStep && <p className="lab-ws-step-title">{activeStep.shortLabel}</p>}
          </nav>
          <div className="lab-ws-rail-scroll">
            {railBlocked && (
              <div className="lab-ws-rail-notice" role="status" aria-live="polite">
                {webglLost
                  ? (vi
                    ? 'Khung 3D đang tạm dừng do gián đoạn WebGL. Nhấn "Tải lại" trên khung 3D để tiếp tục thao tác và hoàn thành phòng.'
                    : '3D viewport paused due to WebGL interruption. Click "Reload" on the viewport to resume and complete the studio.')
                  : (vi
                    ? 'Đang ở chế độ thay thế không dùng 3D. Các thao tác hoàn thành phòng 3D được tạm khóa để đảm bảo tính chính xác.'
                    : 'Running in non-3D fallback mode. 3D completion actions are paused so fallback sessions are never recorded as 3D completions.')}
              </div>
            )}
            <fieldset disabled={railBlocked} inert={railBlocked} aria-disabled={railBlocked || undefined} className="lab-ws-rail-fieldset">
              <div className="lab-ws-card">{stepContent}</div>
            </fieldset>
            {extraDetails && <details className="lab-ws-extra">
              <summary>{extraDetailsLabel || (vi ? 'Thông số chi tiết & Gợi ý' : 'Details & Tips')}</summary>
              <div className="lab-ws-extra-body">{extraDetails}</div>
            </details>}
          </div>
          <footer className="lab-ws-footer">
            {footerAction ? (
              <fieldset disabled={railBlocked} inert={railBlocked} aria-disabled={railBlocked || undefined} className="lab-ws-rail-fieldset lab-ws-footer-fieldset">
                {footerAction}
              </fieldset>
            ) : <>
              <button type="button" className="lab-ws-btn" disabled={railBlocked || safeIndex <= 0} onClick={() => onSelectStep(safeIndex - 1)}>
                <ChevronLeft size={18} aria-hidden="true" />{vi ? 'Quay lại' : 'Back'}
              </button>
              <button type="button" className="lab-ws-btn lab-ws-btn--primary" disabled={railBlocked || safeIndex >= total - 1} onClick={() => onSelectStep(safeIndex + 1)}>
                {vi ? 'Tiếp tục' : 'Next'}<ChevronRight size={18} aria-hidden="true" />
              </button>
            </>}
          </footer>
        </aside>
      </div>
    </div>
  </div>;
}

export default LabWorkspaceLayout;
