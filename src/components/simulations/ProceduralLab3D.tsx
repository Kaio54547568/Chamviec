import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import {
  AlertTriangle,
  CheckCircle2,
  Cpu,
  Info,
  Play,
  ShieldCheck,
  Sliders,
  Sparkles,
} from 'lucide-react';
import { createLabStudio, type LabKind } from './labStudio';
import { LabWorkspaceLayout } from './LabWorkspaceLayout';
import type {
  LabCameraPreset,
  LabLegendItem,
  LabMetricPill,
  LabStepItem,
} from './LabWorkspaceLayout';
import type {
  SceneBuildResult,
  SceneControlState,
} from './scenes/sceneTypes';
import { getLabBlueprint } from '../../data/extendedLabs';
import { getLabById } from '../../data/labRegistry';
import { useLanguage } from '../../i18n/LanguageContext';
import type {
  LabCompletionRecord,
  LabId,
  ProceduralLabControl,
  ProceduralLabFamily,
} from '../../types';

export interface ProceduralLab3DProps {
  labId: LabId;
  onClose: () => void;
  onComplete?: (payload?: LabCompletionRecord) => void;
}

function isControlInTarget(ctrl: ProceduralLabControl, value: number | string | boolean): boolean {
  if (ctrl.type === 'slider') {
    const n = Number(value);
    return n >= ctrl.targetMin && n <= ctrl.targetMax;
  }
  if (ctrl.type === 'select') {
    return String(value) === ctrl.targetValue;
  }
  return Boolean(value) === ctrl.targetValue;
}

function themeToStudioKind(theme: string): LabKind {
  if (theme === 'daylight') return 'agriculture';
  if (theme === 'warm') return 'circuit';
  if (theme === 'cleanroom') return 'semiconductor';
  return 'quantum';
}

function studioFloorY(kind: LabKind): number {
  if (kind === 'semiconductor') return -0.45;
  if (kind === 'agriculture') return -0.5;
  if (kind === 'circuit') return -0.75;
  return -2.18;
}

async function loadSceneBuilder(family: ProceduralLabFamily) {
  if (family === 'tech') {
    const mod = await import('./scenes/techScienceScenes');
    return mod.buildTechScienceScene;
  }
  if (family === 'medical') {
    const mod = await import('./scenes/medicalBioScenes');
    return mod.buildMedicalBioScene;
  }
  if (family === 'energy_env') {
    const mod = await import('./scenes/energyEnvAgriScenes');
    return mod.buildEnergyEnvAgriScene;
  }
  if (family === 'civil_arch') {
    const mod = await import('./scenes/civilArchUrbanScenes');
    return mod.buildCivilArchUrbanScene;
  }
  const mod = await import('./scenes/creativeBusinessLawScenes');
  return mod.buildCreativeBusinessLawScene;
}

export const ProceduralLab3D: React.FC<ProceduralLab3DProps> = ({
  labId,
  onClose,
  onComplete,
}) => {
  const { language } = useLanguage();
  const vi = language === 'vi';

  const labMeta = useMemo(() => getLabById(labId), [labId]);
  const blueprint = useMemo(() => getLabBlueprint(labId), [labId]);

  const mountRef = useRef<HTMLDivElement>(null);
  const [webglUnavailable, setWebglUnavailable] = useState(false);
  const [contextLost, setContextLost] = useState(false);
  const [sceneEpoch, setSceneEpoch] = useState(0);

  const initialControls = useMemo<SceneControlState>(() => {
    const out: SceneControlState = {};
    for (const c of blueprint?.controls || []) {
      out[c.id] = c.defaultValue;
    }
    return out;
  }, [blueprint]);

  const [controlsState, setControlsState] = useState<SceneControlState>(initialControls);
  const [activeStepIndex, setActiveStepIndex] = useState(0);
  const [inspectedParts, setInspectedParts] = useState<string[]>([]);
  const [selectedPartId, setSelectedPartId] = useState<string | null>(
    blueprint?.parts[0]?.id || null,
  );
  const [cameraPreset, setCameraPreset] = useState<string>(
    blueprint?.cameraPresets[0]?.id || 'overview',
  );
  const [running, setRunning] = useState(false);
  const [testCycles, setTestCycles] = useState(0);
  const [verified, setVerified] = useState(false);
  const [reflection, setReflection] = useState('');
  const [completedDone, setCompletedDone] = useState(false);
  const [statusNotice, setStatusNotice] = useState<{
    tone: 'info' | 'success' | 'warning';
    text: string;
  }>(() => ({
    tone: 'warning',
    text: vi
      ? blueprint?.initialAlertVi || 'Khởi tạo mô hình 3D...'
      : blueprint?.initialAlertEn || 'Initializing 3D studio...',
  }));

  // Orbit refs
  const defaultCam = blueprint?.cameraPresets[0] || {
    id: 'overview',
    theta: 0.45,
    phi: 1.08,
    radius: 9.4,
    lookX: 0,
    lookY: 0.9,
    lookZ: 0,
  };
  const targetOrbitRef = useRef({ ...defaultCam });
  const currentOrbitRef = useRef({ ...defaultCam });

  const liveRef = useRef({
    controlsState,
    selectedPartId,
    running,
  });
  liveRef.current = { controlsState, selectedPartId, running };

  const allControlsOptimal = useMemo(() => {
    if (!blueprint) return false;
    return blueprint.controls.every((c) => isControlInTarget(c, controlsState[c.id]));
  }, [blueprint, controlsState]);

  const step1Done = inspectedParts.length >= 1;
  const step2Done = allControlsOptimal;
  const step3Done = testCycles >= 1 && allControlsOptimal;
  const step4Done = completedDone;

  // Verification progress timer when user starts a live test run
  useEffect(() => {
    if (!running) return;
    const timer = window.setInterval(() => {
      if (document.hidden) return;
      setTestCycles((prev) => {
        const next = prev + 1;
        if (next >= 2 && allControlsOptimal) {
          setVerified(true);
        }
        return next;
      });
    }, 1100);
    return () => window.clearInterval(timer);
  }, [running, allControlsOptimal]);

  const applyCameraPreset = useCallback(
    (presetId: string) => {
      setCameraPreset(presetId);
      const found = blueprint?.cameraPresets.find((p) => p.id === presetId);
      if (found) {
        targetOrbitRef.current = { ...found };
      }
    },
    [blueprint],
  );

  const handleInspectPart = useCallback(
    (partId: string) => {
      setSelectedPartId(partId);
      setInspectedParts((prev) => (prev.includes(partId) ? prev : [...prev, partId]));
      const part = blueprint?.parts.find((p) => p.id === partId);
      if (part) {
        setStatusNotice({
          tone: 'info',
          text: vi ? part.inspectVi : part.inspectEn,
        });
      }
    },
    [blueprint, vi],
  );
  const handleInspectRef = useRef(handleInspectPart);
  handleInspectRef.current = handleInspectPart;

  const handleReset = useCallback(() => {
    setControlsState(initialControls);
    setActiveStepIndex(0);
    setInspectedParts([]);
    setSelectedPartId(blueprint?.parts[0]?.id || null);
    setRunning(false);
    setTestCycles(0);
    setVerified(false);
    setCompletedDone(false);
    setReflection('');
    applyCameraPreset(blueprint?.cameraPresets[0]?.id || 'overview');
    setStatusNotice({
      tone: 'warning',
      text: vi
        ? blueprint?.initialAlertVi || ''
        : blueprint?.initialAlertEn || '',
    });
    setSceneEpoch((e) => e + 1);
  }, [applyCameraPreset, blueprint, initialControls, vi]);

  // Three.js viewport lifecycle
  useEffect(() => {
    if (webglUnavailable || !mountRef.current || !blueprint) return;
    const container = mountRef.current;
    const width = container.clientWidth || 840;
    const height = container.clientHeight || 500;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(42, width / height, 0.1, 100);

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
      renderer.setSize(width, height);
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
      container.appendChild(renderer.domElement);
    } catch {
      setWebglUnavailable(true);
      return;
    }

    const dom = renderer.domElement;
    const onContextLost = (e: Event) => {
      e.preventDefault();
      setContextLost(true);
    };
    const onContextRestored = () => setContextLost(false);
    dom.addEventListener('webglcontextlost', onContextLost, false);
    dom.addEventListener('webglcontextrestored', onContextRestored, false);

    const studioKind = themeToStudioKind(blueprint.sceneTheme);
    const floorY = studioFloorY(studioKind);
    const clickableMeshes: THREE.Mesh[] = [];
    const registerClickable = (obj: THREE.Object3D, partId: string) => {
      if (obj instanceof THREE.Mesh) {
        obj.userData.partId = partId;
        clickableMeshes.push(obj);
      }
    };

    const studio = createLabStudio(scene, renderer, camera, container, studioKind);

    let sceneBuild: SceneBuildResult | null = null;
    let disposed = false;

    void loadSceneBuilder(blueprint.sceneFamily).then((builder) => {
      if (disposed) return;
      sceneBuild = builder(labId, {
        scene,
        registerClickable,
        accentHex: blueprint.accentColor,
        floorY,
      });
    });

    // Pointer orbit & click raycasting
    const raycaster = new THREE.Raycaster();
    const pointer = new THREE.Vector2();
    let dragging = false;
    let movedDist = 0;
    let lastX = 0;
    let lastY = 0;

    const onPointerDown = (e: PointerEvent) => {
      dragging = true;
      movedDist = 0;
      lastX = e.clientX;
      lastY = e.clientY;
    };

    const onPointerMove = (e: PointerEvent) => {
      if (!dragging) return;
      const dx = e.clientX - lastX;
      const dy = e.clientY - lastY;
      movedDist += Math.hypot(dx, dy);
      lastX = e.clientX;
      lastY = e.clientY;
      targetOrbitRef.current.theta -= dx * 0.007;
      targetOrbitRef.current.phi = Math.max(
        0.35,
        Math.min(1.48, targetOrbitRef.current.phi - dy * 0.006),
      );
    };

    const onPointerUp = (e: PointerEvent) => {
      if (!dragging) return;
      dragging = false;
      if (movedDist < 6 && clickableMeshes.length > 0) {
        const rect = dom.getBoundingClientRect();
        pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
        pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
        raycaster.setFromCamera(pointer, camera);
        const hits = raycaster.intersectObjects(clickableMeshes, false);
        const hitPart = hits[0]?.object?.userData?.partId as string | undefined;
        if (hitPart) {
          handleInspectRef.current(hitPart);
        }
      }
    };

    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      targetOrbitRef.current.radius = Math.max(
        4.2,
        Math.min(15.5, targetOrbitRef.current.radius + e.deltaY * 0.006),
      );
    };

    dom.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('pointermove', onPointerMove);
    window.addEventListener('pointerup', onPointerUp);
    dom.addEventListener('wheel', onWheel, { passive: false });

    let animId = 0;
    let lastTime = performance.now();
    const startTime = lastTime;

    const animate = () => {
      animId = requestAnimationFrame(animate);
      const now = performance.now();
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;
      const elapsed = (now - startTime) / 1000;

      const cur = currentOrbitRef.current;
      const tgt = targetOrbitRef.current;
      cur.theta += (tgt.theta - cur.theta) * 0.12;
      cur.phi += (tgt.phi - cur.phi) * 0.12;
      cur.radius += (tgt.radius - cur.radius) * 0.12;
      cur.lookX += (tgt.lookX - cur.lookX) * 0.12;
      cur.lookY += (tgt.lookY - cur.lookY) * 0.12;
      cur.lookZ += (tgt.lookZ - cur.lookZ) * 0.12;

      camera.position.set(
        cur.lookX + cur.radius * Math.sin(cur.phi) * Math.sin(cur.theta),
        cur.lookY + floorY + 1.2 + cur.radius * Math.cos(cur.phi),
        cur.lookZ + cur.radius * Math.sin(cur.phi) * Math.cos(cur.theta),
      );
      camera.lookAt(cur.lookX, cur.lookY + floorY + 0.85, cur.lookZ);

      sceneBuild?.update(
        dt,
        elapsed,
        liveRef.current.controlsState,
        liveRef.current.selectedPartId,
        liveRef.current.running,
      );
      studio.render();
    };
    animate();

    return () => {
      disposed = true;
      cancelAnimationFrame(animId);
      dom.removeEventListener('webglcontextlost', onContextLost);
      dom.removeEventListener('webglcontextrestored', onContextRestored);
      dom.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
      dom.removeEventListener('wheel', onWheel);
      if (dom.parentNode === container) container.removeChild(dom);
      studio.dispose();
      renderer.dispose();
    };
  }, [blueprint, labId, webglUnavailable, sceneEpoch]);

  if (!blueprint || !labMeta) return null;

  const steps: LabStepItem[] = [
    { id: 'inspect', shortLabel: vi ? blueprint.stepCopy[0].shortLabelVi : blueprint.stepCopy[0].shortLabelEn, done: step1Done },
    { id: 'tune', shortLabel: vi ? blueprint.stepCopy[1].shortLabelVi : blueprint.stepCopy[1].shortLabelEn, done: step2Done },
    { id: 'verify', shortLabel: vi ? blueprint.stepCopy[2].shortLabelVi : blueprint.stepCopy[2].shortLabelEn, done: step3Done },
    { id: 'reflect', shortLabel: vi ? blueprint.stepCopy[3].shortLabelVi : blueprint.stepCopy[3].shortLabelEn, done: step4Done },
  ];

  const metrics: LabMetricPill[] = blueprint.metricSpecs.map((spec, idx) => {
    const rawVal = Number(controlsState[spec.controlId] ?? 0);
    const val = rawVal * (spec.scale ?? 1) + (spec.offset ?? 0);
    const formatted = `${val.toFixed(spec.decimals ?? 0)}${spec.unit ? ` ${spec.unit}` : ''}`;
    let tone: LabMetricPill['tone'] = 'neutral';
    if (idx === 2) {
      tone = allControlsOptimal ? 'ok' : 'warn';
    } else {
      const ctrl = blueprint.controls.find((c) => c.id === spec.controlId);
      if (ctrl) {
        tone = isControlInTarget(ctrl, controlsState[ctrl.id]) ? 'ok' : 'warn';
      }
    }
    return {
      label: vi ? spec.labelVi : spec.labelEn,
      value: formatted,
      tone,
    };
  });

  const cameraPresets: LabCameraPreset[] = blueprint.cameraPresets.map((p) => ({
    id: p.id,
    label: vi ? p.labelVi : p.labelEn,
  }));

  const legend: LabLegendItem[] = blueprint.legend.map((l) => ({
    color: l.color,
    label: vi ? l.labelVi : l.labelEn,
  }));

  const handleControlChange = (ctrl: ProceduralLabControl, nextVal: number | string | boolean) => {
    setControlsState((prev) => ({ ...prev, [ctrl.id]: nextVal }));
    setVerified(false);
    const nextState = { ...controlsState, [ctrl.id]: nextVal };
    const nowOptimal = blueprint.controls.every((c) => isControlInTarget(c, nextState[c.id]));
    if (nowOptimal) {
      setStatusNotice({
        tone: 'success',
        text: vi
          ? 'Tuyệt vời! Toàn bộ thông số đã vào vùng chuẩn an toàn — em có thể sang Bước 3 để chạy kiểm chứng 3D.'
          : 'Great! All parameters are in the optimal safety window — proceed to Step 3 to run the 3D test.',
      });
    } else {
      setStatusNotice({
        tone: 'info',
        text: vi
          ? `Đã điều chỉnh "${ctrl.labelVi}". Tiếp tục đưa các thông số còn lại về vùng chuẩn.`
          : `Updated "${ctrl.labelEn}". Bring remaining parameters into their target ranges.`,
      });
    }
  };

  const handleFinishStudio = () => {
    if (webglUnavailable) return;
    setCompletedDone(true);
    onComplete?.({
      labId,
      completedAt: new Date().toISOString(),
      summary: vi
        ? `Hoàn thành phòng 3D "${labMeta.title}" với cấu hình đạt chuẩn an toàn.`
        : `Completed "${labMeta.titleEn}" 3D studio with verified optimal settings.`,
      reflection: reflection.trim() || undefined,
      metrics: Object.fromEntries(
        Object.entries(controlsState).map(([k, v]) => [k, v]),
      ),
      careerId: labMeta.careerIds[0],
      mode: '3d',
    });
    setStatusNotice({
      tone: 'success',
      text: vi
        ? 'Đã lưu kết quả hoàn thành phòng thực hành 3D và đồng bộ lên hồ sơ đám mây!'
        : '3D studio completion saved and synced to your cloud profile!',
    });
  };

  const activeCopy = blueprint.stepCopy[activeStepIndex] || blueprint.stepCopy[0];

  const stepContent = (
    <div className="space-y-4">
      <div className="space-y-1.5">
        <h3 className="text-base font-bold text-white">
          {vi ? activeCopy.headingVi : activeCopy.headingEn}
        </h3>
        <p className="text-xs text-slate-300 leading-relaxed">
          {vi ? activeCopy.guidanceVi : activeCopy.guidanceEn}
        </p>
      </div>

      {/* Live status callout */}
      <div
        role="status"
        className={`p-3 rounded-xl border text-xs leading-relaxed flex items-start gap-2 ${
          statusNotice.tone === 'success'
            ? 'bg-emerald-950/60 border-emerald-500/40 text-emerald-200'
            : statusNotice.tone === 'warning'
              ? 'bg-amber-950/60 border-amber-500/40 text-amber-200'
              : 'bg-sky-950/60 border-sky-500/40 text-sky-200'
        }`}
      >
        {statusNotice.tone === 'success' ? (
          <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
        ) : statusNotice.tone === 'warning' ? (
          <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
        ) : (
          <Info className="w-4 h-4 shrink-0 mt-0.5" />
        )}
        <span>{statusNotice.text}</span>
      </div>

      {/* Step 1: Part inspection buttons */}
      {activeStepIndex === 0 && (
        <div className="space-y-2">
          <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
            {vi ? 'Các cụm thiết bị trong phòng 3D' : 'Inspectable 3D Subsystems'}
          </div>
          <div className="grid grid-cols-1 gap-2">
            {blueprint.parts.map((part) => {
              const active = selectedPartId === part.id;
              const visited = inspectedParts.includes(part.id);
              return (
                <button
                  key={part.id}
                  type="button"
                  onClick={() => handleInspectPart(part.id)}
                  className={`text-left p-3 rounded-xl border transition-colors ${
                    active
                      ? 'bg-slate-800/90 border-cyan-400 text-white'
                      : 'bg-slate-900/70 border-slate-700 text-slate-200 hover:border-slate-500'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 text-xs font-bold">
                    <span className="flex items-center gap-2">
                      <span
                        className="w-2.5 h-2.5 rounded-full shrink-0"
                        style={{ backgroundColor: part.accentColor }}
                      />
                      {vi ? part.labelVi : part.labelEn}
                    </span>
                    {visited && (
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                    )}
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Step 2: Interactive parameter tuning */}
      {activeStepIndex === 1 && (
        <div className="space-y-3.5">
          <div className="flex items-center gap-1.5 text-xs font-bold text-slate-200">
            <Sliders className="w-3.5 h-3.5 text-cyan-400" />
            <span>{vi ? 'Bảng điều khiển thông số' : 'Parameter Controls'}</span>
          </div>
          {blueprint.controls.map((ctrl) => {
            const val = controlsState[ctrl.id];
            const inTarget = isControlInTarget(ctrl, val);

            if (ctrl.type === 'slider') {
              return (
                <div
                  key={ctrl.id}
                  className="p-3 rounded-xl bg-slate-900/80 border border-slate-700/80 space-y-2"
                >
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <span className="font-semibold text-slate-100">
                      {vi ? ctrl.labelVi : ctrl.labelEn}
                    </span>
                    <span
                      className={`font-mono font-bold px-2 py-0.5 rounded-md ${
                        inTarget
                          ? 'bg-emerald-500/20 text-emerald-300'
                          : 'bg-amber-500/20 text-amber-300'
                      }`}
                    >
                      {String(val)} {ctrl.unit || ''}
                    </span>
                  </div>
                  <input
                    type="range"
                    min={ctrl.min}
                    max={ctrl.max}
                    step={ctrl.step}
                    value={Number(val)}
                    onChange={(e) => handleControlChange(ctrl, Number(e.target.value))}
                    className="w-full"
                  />
                  <div className="text-[11px] text-slate-400">
                    {vi ? 'Ngưỡng chuẩn:' : 'Target window:'} {ctrl.targetMin} – {ctrl.targetMax}{' '}
                    {ctrl.unit || ''}
                  </div>
                </div>
              );
            }

            if (ctrl.type === 'select') {
              return (
                <div
                  key={ctrl.id}
                  className="p-3 rounded-xl bg-slate-900/80 border border-slate-700/80 space-y-2"
                >
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold text-slate-100">
                      {vi ? ctrl.labelVi : ctrl.labelEn}
                    </span>
                    <span
                      className={`text-[11px] font-bold ${
                        inTarget ? 'text-emerald-300' : 'text-amber-300'
                      }`}
                    >
                      {inTarget ? (vi ? 'Đạt' : 'OK') : vi ? 'Cần chỉnh' : 'Adjust'}
                    </span>
                  </div>
                  <select
                    value={String(val)}
                    onChange={(e) => handleControlChange(ctrl, e.target.value)}
                    className="w-full rounded-lg bg-slate-950 border border-slate-700 px-2.5 py-2 text-xs text-slate-100"
                  >
                    {ctrl.options.map((opt) => (
                      <option key={opt.value} value={opt.value}>
                        {vi ? opt.labelVi : opt.labelEn}
                      </option>
                    ))}
                  </select>
                </div>
              );
            }

            return (
              <button
                key={ctrl.id}
                type="button"
                aria-pressed={Boolean(val)}
                onClick={() => handleControlChange(ctrl, !Boolean(val))}
                className={`w-full p-3 rounded-xl border text-left text-xs font-semibold flex items-center justify-between gap-2 ${
                  Boolean(val)
                    ? 'bg-emerald-950/60 border-emerald-500/60 text-emerald-200'
                    : 'bg-slate-900/80 border-slate-700 text-slate-200'
                }`}
              >
                <span>{vi ? ctrl.labelVi : ctrl.labelEn}</span>
                <span className="px-2 py-0.5 rounded-md bg-black/30 font-bold">
                  {Boolean(val) ? (vi ? 'BẬT' : 'ON') : vi ? 'TẮT' : 'OFF'}
                </span>
              </button>
            );
          })}
        </div>
      )}

      {/* Step 3: Live 3D Verification Run */}
      {activeStepIndex === 2 && (
        <div className="space-y-3">
          <div className="p-3.5 rounded-xl bg-slate-900/80 border border-slate-700 space-y-2 text-xs">
            <div className="flex items-center justify-between">
              <span className="text-slate-300">
                {vi ? 'Trạng thái thông số:' : 'Parameter readiness:'}
              </span>
              <span
                className={`font-bold ${
                  allControlsOptimal ? 'text-emerald-300' : 'text-amber-300'
                }`}
              >
                {allControlsOptimal
                  ? vi
                    ? 'Sẵn sàng chạy'
                    : 'Ready'
                  : vi
                    ? 'Chưa đạt ở Bước 2'
                    : 'Tune Step 2 first'}
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-slate-300">
                {vi ? 'Chu kỳ kiểm chứng:' : 'Verified cycles:'}
              </span>
              <span className="font-mono font-bold text-white">{testCycles}</span>
            </div>
          </div>

          <button
            type="button"
            onClick={() => {
              setRunning((prev) => !prev);
              if (!allControlsOptimal) {
                setStatusNotice({
                  tone: 'warning',
                  text: vi
                    ? 'Hãy quay lại Bước 2 để đưa toàn bộ thông số về vùng xanh trước khi xác nhận đạt!'
                    : 'Return to Step 2 and tune all parameters into the green window before verifying!',
                });
              } else {
                setStatusNotice({
                  tone: 'success',
                  text: vi
                    ? 'Hệ thống 3D đang vận hành kiểm chứng ổn định! Quan sát chuyển động trong khung nhìn.'
                    : '3D rig running stability test! Observe live motion in the viewport.',
                });
              }
            }}
            className="w-full py-2.5 px-4 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-bold text-xs flex items-center justify-center gap-2"
          >
            <Play className="w-4 h-4" />
            <span>
              {running
                ? vi
                  ? 'Tạm dừng kiểm chứng 3D'
                  : 'Pause 3D Verification'
                : vi
                  ? 'Chạy kiểm chứng 3D'
                  : 'Run 3D Verification'}
            </span>
          </button>

          {verified && allControlsOptimal && (
            <div className="p-3 rounded-xl bg-emerald-950/60 border border-emerald-500/40 text-xs text-emerald-200 flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 shrink-0 text-emerald-400" />
              <span>
                {vi
                  ? 'Kiểm chứng 3D thành công! Em hãy sang Bước 4 để ghi phản tư và lưu kết quả.'
                  : '3D verification passed! Continue to Step 4 to record your reflection.'}
              </span>
            </div>
          )}
        </div>
      )}

      {/* Step 4: Reflection & Complete */}
      {activeStepIndex === 3 && (
        <div className="space-y-3">
          <p className="text-xs text-slate-200 leading-relaxed">
            {vi ? blueprint.reflectionPromptVi : blueprint.reflectionPromptEn}
          </p>
          <textarea
            value={reflection}
            onChange={(e) => setReflection(e.target.value)}
            rows={3}
            placeholder={
              vi
                ? 'Ví dụ: Em thích cảm giác cân chỉnh thông số thực tế nhưng thấy công việc này đòi hỏi rất tỉ mỉ...'
                : 'e.g. I enjoyed tuning live system parameters, though it takes high attention to detail...'
            }
            className="w-full rounded-xl bg-slate-950 border border-slate-700 p-3 text-xs text-slate-100 placeholder:text-slate-500"
          />
          <button
            type="button"
            disabled={!(step1Done && step2Done && step3Done)}
            onClick={handleFinishStudio}
            className="w-full py-2.5 px-4 rounded-xl bg-emerald-500 hover:bg-emerald-400 disabled:opacity-45 text-slate-950 font-bold text-xs flex items-center justify-center gap-2"
          >
            <Sparkles className="w-4 h-4" />
            <span>
              {completedDone
                ? vi
                  ? 'Đã hoàn thành & Lưu Cloud'
                  : 'Completed & Synced to Cloud'
                : vi
                  ? 'Hoàn thành phòng 3D & Lưu hồ sơ'
                  : 'Complete 3D Studio & Save'}
            </span>
          </button>
        </div>
      )}
    </div>
  );

  const webglFallback = (
    <div className="p-6 max-w-xl mx-auto text-slate-100 space-y-4">
      <div className="flex items-center gap-2 text-amber-300 font-bold text-sm">
        <AlertTriangle className="w-4 h-4" />
        <span>
          {vi
            ? 'Trình duyệt chưa hỗ trợ WebGL 3D — Chế độ hướng dẫn văn bản thay thế'
            : 'WebGL 3D Unavailable — Accessible Text Fallback'}
        </span>
      </div>
      <p className="text-xs text-slate-300 leading-relaxed">
        {vi ? labMeta.subtitle : labMeta.subtitleEn}
      </p>
      <div className="space-y-2">
        {blueprint.parts.map((p) => (
          <div key={p.id} className="p-3 rounded-xl bg-slate-900/90 border border-slate-700 text-xs">
            <div className="font-bold text-white">{vi ? p.labelVi : p.labelEn}</div>
            <div className="text-slate-300 mt-1">{vi ? p.inspectVi : p.inspectEn}</div>
          </div>
        ))}
      </div>
    </div>
  );

  return (
    <LabWorkspaceLayout
      title={vi ? labMeta.title : labMeta.titleEn}
      subtitle={vi ? labMeta.subtitle : labMeta.subtitleEn}
      accentColor={blueprint.accentColor}
      icon={<Cpu size={18} />}
      steps={steps}
      activeStepIndex={activeStepIndex}
      onSelectStep={setActiveStepIndex}
      metrics={metrics}
      cameraPresets={cameraPresets}
      activeCamera={cameraPreset}
      onSelectCamera={applyCameraPreset}
      assumptions={vi ? labMeta.assumptionsNote : labMeta.assumptionsNoteEn}
      safetyNote={vi ? labMeta.safetyNote : labMeta.safetyNoteEn}
      legend={legend}
      webglFallback={webglFallback}
      useFallback={webglUnavailable}
      webglLost={contextLost}
      onRecoverWebgl={() => {
        setContextLost(false);
        setSceneEpoch((e) => e + 1);
      }}
      onReset={handleReset}
      onClose={onClose}
      viewportRef={mountRef}
      stepContent={stepContent}
    />
  );
};
