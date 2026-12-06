import { useEffect, useState, useRef } from 'react';
import { Aperture, CircleHelp, MousePointer2, RotateCcw, X } from 'lucide-react';
import { useLanguage } from '../../i18n/LanguageContext';
import type { LabQuality } from './labStudio';
import './labs.css';

export function LabToolbar({ name, onClose, compact, infoNote, onReset }: {
  name: string; onClose?: () => void; compact?: boolean; infoNote?: string; onReset?: () => void;
}) {
  const { language } = useLanguage();
  const vi = language === 'vi';
  const toolbarRef = useRef<HTMLDivElement>(null);
  const closeRef = useRef(onClose); closeRef.current = onClose;
  const [infoOpen, setInfoOpen] = useState(false);
  const infoOpenRef = useRef(false); infoOpenRef.current = infoOpen;
  const [quality, setQuality] = useState<LabQuality>(() => {
    try { return (localStorage.getItem('cham_lab_quality') as LabQuality) || 'balanced'; } catch { return 'balanced'; }
  });
  useEffect(() => {
    const old = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const previous = document.activeElement as HTMLElement | null;
    const dialog = toolbarRef.current?.closest('[role=dialog]') as HTMLElement | null;
    if (dialog && !dialog.hasAttribute('tabindex')) dialog.setAttribute('tabindex', '-1');
    const focusables = () => dialog ? [...dialog.querySelectorAll<HTMLElement>('button:not(:disabled),select:not(:disabled),input:not(:disabled),textarea:not(:disabled),[href]')].filter(node => node.getClientRects().length > 0) : [];
    dialog?.focus({ preventScroll: true });
    const escape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        event.stopImmediatePropagation();
        if (infoOpenRef.current) setInfoOpen(false); else closeRef.current?.();
      }
      if (event.key === 'Tab') {
        const items = focusables(), first = items[0], last = items[items.length - 1];
        if (!items.length) return;
        if (event.shiftKey && (document.activeElement === first || document.activeElement === dialog)) { event.preventDefault(); last?.focus(); }
        else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first?.focus(); }
      }
    };
    const back = (event: Event) => {
      if (!closeRef.current) return;
      event.preventDefault(); event.stopImmediatePropagation();
      if (infoOpenRef.current) setInfoOpen(false); else closeRef.current();
    };
    window.addEventListener('keydown', escape, { capture: true });
    window.addEventListener('chamviec:back', back, { capture: true });
    return () => {
      document.body.style.overflow = old;
      window.removeEventListener('keydown', escape, { capture: true });
      window.removeEventListener('chamviec:back', back, { capture: true });
      previous?.focus();
    };
  }, []);
  const infoLabel = vi ? 'Giả định & An toàn' : 'Assumptions & Safety';
  return <div ref={toolbarRef} className="lab-toolbar">
    <span className="lab-toolbar-name">
      <span className="lab-live-dot" />
      {!compact && <><strong>CHẠM STUDIO</strong><span className="lab-toolbar-divider" /></>}
      <span className="lab-toolbar-title-text">{name}</span>
    </span>
    {!compact && <span className="lab-navigation-hint"><MousePointer2 size={13} />{vi ? 'Kéo để xoay · Cuộn để thu phóng' : 'Drag to orbit · Scroll to zoom'}</span>}
    <span className="lab-toolbar-actions">
      {infoNote && <span className="lab-info-toggle">
        <button type="button" className="lab-toolbar-btn" aria-expanded={infoOpen} aria-label={infoLabel} title={infoLabel} onClick={() => setInfoOpen(v => !v)}><CircleHelp size={18} /></button>
        {infoOpen && <div className="lab-info-pop lab-toolbar-popover" role="note">{infoNote}</div>}
      </span>}
      <label className="lab-quality"><Aperture size={14} /><span className="sr-only">{vi ? 'Chất lượng hình ảnh' : 'Visual quality'}</span>
        <select value={quality} onChange={event => {
          const value = event.target.value as LabQuality; setQuality(value);
          try { localStorage.setItem('cham_lab_quality', value); } catch { /* ignore */ }
          window.dispatchEvent(new CustomEvent('cham-lab-quality', { detail: value }));
        }}>
          <option value="balanced">{vi ? 'Cân bằng' : 'Balanced'}</option>
          <option value="cinematic">{vi ? 'Điện ảnh' : 'Cinematic'}</option>
          <option value="battery">{vi ? 'Tiết kiệm pin' : 'Battery saver'}</option>
        </select>
      </label>
      {onReset && <button type="button" className="lab-toolbar-btn" onClick={onReset} aria-label={vi ? 'Đặt lại' : 'Reset'} title={vi ? 'Đặt lại' : 'Reset'}><RotateCcw size={17} /></button>}
      {onClose && <button type="button" className="lab-toolbar-btn" onClick={onClose} aria-label={vi ? 'Đóng' : 'Close'} title={vi ? 'Đóng' : 'Close'}><X size={19} /></button>}
    </span>
  </div>;
}
