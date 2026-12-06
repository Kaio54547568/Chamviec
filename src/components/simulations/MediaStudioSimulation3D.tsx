import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import {
  AlertTriangle,
  Camera,
  CheckCircle2,
  Clapperboard,
  Lightbulb,
  Play,
  Sparkles,
  SunMedium,
  Video,
} from 'lucide-react';
import { beveledBox } from './labGeometry';
import { createGlowSpriteTexture, createLabStudio, studioSurface } from './labStudio';
import { LabWorkspaceLayout } from './LabWorkspaceLayout';
import type { LabCameraPreset, LabMetricPill, LabStepItem } from './LabWorkspaceLayout';
import { useLanguage } from '../../i18n/LanguageContext';

export interface MediaStudioCompletionPayload {
  labId: string;
  completedAt: string;
  summary: string;
  reflection?: string;
  metrics?: Record<string, string | number | boolean>;
}

export interface MediaStudioSimulation3DProps {
  onClose: () => void;
  onComplete?: (payload?: MediaStudioCompletionPayload) => void;
}

type FramingMode = 'wide' | 'medium' | 'closeup';
type CameraViewId = 'overview' | 'camera_pov' | 'lights';

const INITIAL_STATE = {
  keyIntensity: 12, // Almost OFF -> severe underexposure on face
  keyAngle: 68, // Harsh steep side angle
  fillIntensity: 8, // Very dark shadow side
  rimEnabled: true,
  rimIntensity: 95, // Overpowering harsh backlight
  kelvin: 3200, // Overly warm tungsten tint
  framing: 'wide' as FramingMode, // Too wide -> shows stands in frame
};

/**
 * Educational approximation converting correlated color temperature (3200K–6500K) to sRGB hex color.
 */
function kelvinToColor(kelvin: number): THREE.Color {
  const t = Math.max(0, Math.min(1, (kelvin - 3200) / (6500 - 3200)));
  const warm = new THREE.Color(0xffb469); // 3200K tungsten
  const neutral = new THREE.Color(0xfff7ee); // 5400K broadcast daylight
  const cool = new THREE.Color(0xcce6ff); // 6500K cool daylight
  if (t < 0.66) {
    return warm.clone().lerp(neutral, t / 0.66);
  }
  return neutral.clone().lerp(cool, (t - 0.66) / 0.34);
}

function createOnAirTexture(active: boolean): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 96;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = active ? '#450a0a' : '#181e27';
  ctx.fillRect(0, 0, 256, 96);
  ctx.strokeStyle = active ? '#f87171' : '#475569';
  ctx.lineWidth = 6;
  ctx.strokeRect(6, 6, 244, 84);
  ctx.fillStyle = active ? '#fecaca' : '#64748b';
  ctx.font = '700 40px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(active ? 'ON AIR' : 'STANDBY', 128, 50);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createMonitorTexture(active: boolean, balanced: boolean): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 144;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = '#0c121a';
  ctx.fillRect(0, 0, 256, 144);
  // Rule-of-thirds broadcast safe frame guides
  ctx.strokeStyle = balanced ? 'rgba(45, 212, 191, 0.5)' : 'rgba(248, 113, 113, 0.5)';
  ctx.lineWidth = 1.5;
  ctx.strokeRect(18, 14, 220, 116);
  ctx.beginPath();
  ctx.moveTo(91, 14);
  ctx.lineTo(91, 130);
  ctx.moveTo(165, 14);
  ctx.lineTo(165, 130);
  ctx.moveTo(18, 52);
  ctx.lineTo(238, 52);
  ctx.moveTo(18, 92);
  ctx.lineTo(238, 92);
  ctx.stroke();
  // Subject silhouette preview
  ctx.fillStyle = balanced ? '#d9a482' : '#475569';
  ctx.beginPath();
  ctx.arc(128, 56, 18, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = balanced ? '#334155' : '#1e293b';
  ctx.fillRect(96, 78, 64, 42);
  // REC dot & status
  ctx.fillStyle = active ? '#ef4444' : '#94a3b8';
  ctx.beginPath();
  ctx.arc(32, 28, 5, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#e2e8f0';
  ctx.font = '600 13px monospace';
  ctx.fillText(active ? 'REC 24fps' : 'STBY 4K', 44, 32);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export const MediaStudioSimulation3D: React.FC<MediaStudioSimulation3DProps> = ({
  onClose,
  onComplete,
}) => {
  const { language } = useLanguage();
  const vi = language === 'vi';
  const mountRef = useRef<HTMLDivElement | null>(null);

  const [webglError, setWebglError] = useState(false);
  const [contextLost, setContextLost] = useState(false);
  const contextLostRef = useRef(false);
  contextLostRef.current = contextLost;
  const [sceneKey, setSceneKey] = useState(0);

  // Guided 4-step workflow index (0..3)
  const [activeStep, setActiveStep] = useState<number>(0);
  const [inspectedBaseline, setInspectedBaseline] = useState<boolean>(false);

  // Lighting & camera parameters
  const [keyIntensity, setKeyIntensity] = useState<number>(INITIAL_STATE.keyIntensity);
  const [keyAngle, setKeyAngle] = useState<number>(INITIAL_STATE.keyAngle);
  const [fillIntensity, setFillIntensity] = useState<number>(INITIAL_STATE.fillIntensity);
  const [rimEnabled, setRimEnabled] = useState<boolean>(INITIAL_STATE.rimEnabled);
  const [rimIntensity, setRimIntensity] = useState<number>(INITIAL_STATE.rimIntensity);
  const [kelvin, setKelvin] = useState<number>(INITIAL_STATE.kelvin);
  const [framing, setFraming] = useState<FramingMode>(INITIAL_STATE.framing);
  const [activeCamera, setActiveCamera] = useState<CameraViewId>('overview');

  // Test recording state
  const [isRecording, setIsRecording] = useState<boolean>(false);
  const [recordProgress, setRecordProgress] = useState<number>(0);
  const [testResult, setTestResult] = useState<'idle' | 'passed' | 'failed'>('idle');
  const [testFeedback, setTestFeedback] = useState<string>('');

  // Completion & reflection state
  const [completed3D, setCompleted3D] = useState<boolean>(false);
  const [reflectionText, setReflectionText] = useState<string>('');
  const [reflectionSaved, setReflectionSaved] = useState<boolean>(false);

  // Derived optical telemetry (educational broadcast model)
  const telemetry = useMemo(() => {
    const angleRad = ((keyAngle - 38) * Math.PI) / 180;
    const angleEfficiency = Math.max(0.55, Math.cos(angleRad));
    const effectiveFrontLuma = keyIntensity * angleEfficiency * 0.78 + fillIntensity * 0.44;
    const rawEv = Math.log2(Math.max(10, effectiveFrontLuma) / 76);
    const ev = Number(Math.max(-2.5, Math.min(2.2, rawEv)).toFixed(1));

    const backlitFault = keyIntensity < 35 && rimEnabled && rimIntensity > 72;
    const rawRatio = backlitFault
      ? Number((5.8 + (rimIntensity - keyIntensity) * 0.035).toFixed(1))
      : Number(
          Math.max(
            1.1,
            Math.min(9.5, (keyIntensity * angleEfficiency + fillIntensity * 0.45 + 12) / (fillIntensity * 0.85 + 12)),
          ).toFixed(1),
        );

    const evOk = ev >= -0.3 && ev <= 0.5;
    const evOver = ev > 0.5;
    const evUnder = ev < -0.3;
    const ratioOk = !backlitFault && rawRatio >= 1.7 && rawRatio <= 3.3;
    const angleOk = keyAngle >= 28 && keyAngle <= 52;
    const rimOk = rimEnabled && rimIntensity >= 35 && rimIntensity <= 75;
    const lightingReady = evOk && ratioOk && angleOk && rimOk;

    const kelvinOk = kelvin >= 4800 && kelvin <= 5800;
    const framingOk = framing === 'medium' || framing === 'closeup';
    const colorFrameReady = kelvinOk && framingOk;

    const broadcastReady = lightingReady && colorFrameReady;

    let lightingHintVi = 'Ánh sáng 3 điểm đã cân bằng mềm mại và tách nền rõ nét!';
    let lightingHintEn = '3-point lighting is balanced with soft modeling and clean subject separation!';
    if (backlitFault) {
      lightingHintVi = 'Lỗi ngược sáng: Đèn chính (Key) đang quá yếu trong khi đèn tách nền (Rim) quá gắt.';
      lightingHintEn = 'Backlit fault: Key Light is too weak while Rim Light is overpowering from behind.';
    } else if (evUnder) {
      lightingHintVi = 'Mặt chủ thể còn tối — tăng cường độ Key Light (65–85%) và chỉnh góc về 35°–45°.';
      lightingHintEn = 'Subject face is underexposed — raise Key Light (65–85%) and angle to 35°–45°.';
    } else if (evOver) {
      lightingHintVi = 'Cảnh đang bị cháy sáng (EV cao) — giảm nhẹ Key hoặc Fill Light về mức cân bằng.';
      lightingHintEn = 'Shot is overexposed (high EV) — dial down Key or Fill Light into target range.';
    } else if (!angleOk) {
      lightingHintVi = 'Góc Key Light hơi lệch — kéo góc đèn về khoảng 30°–50° để tạo khối khuôn mặt tự nhiên.';
      lightingHintEn = 'Key angle is off-axis — move Key Light to 30°–50° for natural facial modeling.';
    } else if (!ratioOk) {
      lightingHintVi =
        rawRatio > 3.3
          ? 'Bóng đổ một bên còn gắt — tăng Fill Light (35–55%) để làm mềm độ tương phản.'
          : 'Ánh sáng hơi phẳng — giảm nhẹ Fill hoặc tăng Key để tạo tỷ lệ tương phản ~2.0–3.0:1.';
      lightingHintEn =
        rawRatio > 3.3
          ? 'Shadows are too harsh — raise Fill Light (35–55%) to soften contrast ratio.'
          : 'Lighting looks too flat — trim Fill or boost Key toward a ~2.0–3.0:1 contrast ratio.';
    } else if (!rimOk) {
      lightingHintVi = !rimEnabled
        ? 'Hãy bật đèn Rim Light (40–70%) để tách vai chủ thể khỏi phông nền tối.'
        : rimIntensity > 75
          ? 'Rim Light đang quá gắt (>75%) — hạ về 40–70% để viền sáng tự nhiên.'
          : 'Rim Light hơi yếu (<35%) — tăng lên 40–70% để thấy rõ viền tách nền.';
      lightingHintEn = !rimEnabled
        ? 'Enable Rim Light (40–70%) to separate the presenter from the studio backdrop.'
        : rimIntensity > 75
          ? 'Rim Light is too harsh (>75%) — lower to 40–70% for a clean halo.'
          : 'Rim Light is subtle (<35%) — boost to 40–70% for clear backdrop separation.';
    }

    return {
      ev,
      evFormatted: `${ev >= 0 ? '+' : ''}${ev.toFixed(1)} EV`,
      ratio: rawRatio,
      ratioFormatted: `${rawRatio.toFixed(1)}:1`,
      backlitFault,
      evOk,
      evOver,
      evUnder,
      ratioOk,
      angleOk,
      rimOk,
      lightingReady,
      kelvinOk,
      framingOk,
      colorFrameReady,
      broadcastReady,
      lightingHintVi,
      lightingHintEn,
    };
  }, [keyIntensity, keyAngle, fillIntensity, rimEnabled, rimIntensity, kelvin, framing]);

  // Live snapshot ref for Three.js animation loop
  const liveRef = useRef({
    keyIntensity,
    keyAngle,
    fillIntensity,
    rimEnabled,
    rimIntensity,
    kelvin,
    framing,
    isRecording,
    recordProgress,
    broadcastReady: telemetry.broadcastReady,
  });
  liveRef.current = {
    keyIntensity,
    keyAngle,
    fillIntensity,
    rimEnabled,
    rimIntensity,
    kelvin,
    framing,
    isRecording,
    recordProgress,
    broadcastReady: telemetry.broadcastReady,
  };

  // Orbit camera state refs
  const targetOrbitRef = useRef({ theta: 0.42, phi: 1.18, radius: 9.2, lookX: 0, lookY: 1.35, lookZ: -0.2 });
  const currentOrbitRef = useRef({ theta: 0.42, phi: 1.18, radius: 9.2, lookX: 0, lookY: 1.35, lookZ: -0.2 });
  const draggingRef = useRef(false);
  const prevPointerRef = useRef({ x: 0, y: 0 });
  const pinchDistRef = useRef<number | null>(null);

  const selectCameraPreset = useCallback(
    (presetId: string) => {
      const id = presetId as CameraViewId;
      setActiveCamera(id);
      if (id === 'overview') {
        targetOrbitRef.current = { theta: 0.42, phi: 1.18, radius: 9.2, lookX: 0, lookY: 1.35, lookZ: -0.2 };
      } else if (id === 'camera_pov') {
        const radiusByFrame = framing === 'closeup' ? 3.5 : framing === 'medium' ? 4.8 : 6.9;
        targetOrbitRef.current = { theta: 0.0, phi: 1.44, radius: radiusByFrame, lookX: 0, lookY: 1.55, lookZ: -0.7 };
        setInspectedBaseline(true);
      } else {
        targetOrbitRef.current = { theta: -0.68, phi: 0.88, radius: 10.6, lookX: 0, lookY: 1.2, lookZ: -0.3 };
      }
    },
    [framing],
  );

  // Sync camera distance subtly if user is in camera_pov and changes framing
  useEffect(() => {
    if (activeCamera === 'camera_pov') {
      const radiusByFrame = framing === 'closeup' ? 3.5 : framing === 'medium' ? 4.8 : 6.9;
      targetOrbitRef.current = { theta: 0.0, phi: 1.44, radius: radiusByFrame, lookX: 0, lookY: 1.55, lookZ: -0.7 };
    }
  }, [framing, activeCamera]);

  // Run animated test camera roll (~2.2s)
  useEffect(() => {
    if (!isRecording) return;
    const start = performance.now();
    const duration = 2200;
    let frameId = 0;
    const tick = () => {
      const pct = Math.min(100, Math.round(((performance.now() - start) / duration) * 100));
      setRecordProgress(pct);
      if (pct < 100) {
        frameId = requestAnimationFrame(tick);
      } else {
        setIsRecording(false);
        if (telemetry.broadcastReady) {
          setTestResult('passed');
          setTestFeedback(
            vi
              ? 'Đạt chuẩn phát sóng! Ánh sáng 3 điểm mềm mại, nhiệt độ màu trung thực và khung hình cân đối.'
              : 'Broadcast check passed! Clean 3-point exposure, neutral white balance, and balanced framing.',
          );
        } else {
          setTestResult('failed');
          const reasonsVi: string[] = [];
          const reasonsEn: string[] = [];
          if (telemetry.evUnder) {
            reasonsVi.push(`quá tối (${telemetry.evFormatted})`);
            reasonsEn.push(`underexposed (${telemetry.evFormatted})`);
          } else if (telemetry.evOver) {
            reasonsVi.push(`cháy sáng (${telemetry.evFormatted})`);
            reasonsEn.push(`overexposed (${telemetry.evFormatted})`);
          }
          if (!telemetry.ratioOk || !telemetry.angleOk || !telemetry.rimOk) {
            reasonsVi.push('chưa cân đối đèn Key/Fill/Rim');
            reasonsEn.push('unbalanced Key/Fill/Rim lights');
          }
          if (!telemetry.kelvinOk) {
            reasonsVi.push(`lệch nhiệt độ màu (${kelvin}K)`);
            reasonsEn.push(`color cast (${kelvin}K)`);
          }
          if (!telemetry.framingOk) {
            reasonsVi.push('góc máy Toàn cảnh lộ chân đèn');
            reasonsEn.push('Wide framing shows stands in shot');
          }
          setTestFeedback(
            vi
              ? `Cảnh quay chưa đạt chuẩn: ${reasonsVi.join(', ')}. Hãy quay lại bước trước để tinh chỉnh và quay thử lại!`
              : `Test roll needs adjustments: ${reasonsEn.join(', ')}. Refine the previous step and retry!`,
          );
        }
      }
    };
    frameId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frameId);
  }, [isRecording, telemetry, kelvin, vi]);

  // Reset test verdict when user edits parameters
  useEffect(() => {
    if (!isRecording && testResult !== 'idle') {
      setTestResult('idle');
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [keyIntensity, keyAngle, fillIntensity, rimEnabled, rimIntensity, kelvin, framing]);

  // =========================================================================
  // THREE.JS STUDIO SCENE
  // =========================================================================
  useEffect(() => {
    const container = mountRef.current;
    if (!container || webglError) return;

    const width = container.clientWidth || 840;
    const height = container.clientHeight || 520;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(42, width / height, 0.1, 100);

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
      renderer.setSize(width, height);
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
      renderer.shadowMap.enabled = true;
      renderer.shadowMap.type = THREE.PCFSoftShadowMap;
      container.appendChild(renderer.domElement);
    } catch {
      setWebglError(true);
      return;
    }

    const dom = renderer.domElement;
    const onContextLost = (e: Event) => {
      e.preventDefault();
      setContextLost(true);
    };
    const onContextRestored = () => setContextLost(false);
    dom.addEventListener('webglcontextlost', onContextLost);
    dom.addEventListener('webglcontextrestored', onContextRestored);

    // Subtle ambient fill before createLabStudio
    const baseAmbient = new THREE.AmbientLight(0x94a3b8, 0.18);
    scene.add(baseAmbient);

    // Dummy very dim directional so createLabStudio does not inject an overpowering sun
    const stageFillDir = new THREE.DirectionalLight(0xcbd5e1, 0.25);
    stageFillDir.position.set(0, 8, 6);
    stageFillDir.castShadow = false;
    scene.add(stageFillDir);

    const root = new THREE.Group();
    scene.add(root);

    // Shared materials
    const stageFloorMat = studioSurface(0x1b232e, 0.55);
    const cycMat = new THREE.MeshStandardMaterial({ color: 0x263242, roughness: 0.88, metalness: 0.05 });
    const acousticMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.94, metalness: 0.04 });
    const chromeMat = new THREE.MeshStandardMaterial({ color: 0xcbd5e1, roughness: 0.22, metalness: 0.9 });
    const matteBlackMat = new THREE.MeshStandardMaterial({ color: 0x141b24, roughness: 0.55, metalness: 0.35 });
    const walnutMat = new THREE.MeshStandardMaterial({ color: 0x6f4e37, roughness: 0.58, metalness: 0.08 });
    const skinMat = new THREE.MeshStandardMaterial({ color: 0xdca583, roughness: 0.52, metalness: 0.04 });
    const hairMat = new THREE.MeshStandardMaterial({ color: 0x241d1b, roughness: 0.72, metalness: 0.06 });
    const jacketMat = new THREE.MeshStandardMaterial({ color: 0x25384d, roughness: 0.76, metalness: 0.08 });
    const shirtMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.82, metalness: 0.02 });
    const accentTealMat = new THREE.MeshStandardMaterial({
      color: 0x2dd4bf,
      emissive: 0x0f766e,
      emissiveIntensity: 0.6,
      roughness: 0.3,
    });
    const tapeMat = new THREE.MeshStandardMaterial({ color: 0xf59e0b, roughness: 0.7 });

    // 1. SOUNDSTAGE FLOOR & CYCLORAMA BACKDROP
    const floorMesh = new THREE.Mesh(new THREE.PlaneGeometry(24, 22), stageFloorMat);
    floorMesh.rotation.x = -Math.PI / 2;
    floorMesh.position.y = 0;
    floorMesh.receiveShadow = true;
    root.add(floorMesh);

    // Seamless curved studio cyclorama wall behind presenter
    const cycShape = new THREE.Shape();
    cycShape.moveTo(0, 0);
    cycShape.lineTo(0, 4.6);
    cycShape.lineTo(-0.22, 4.6);
    cycShape.lineTo(-0.22, 0.9);
    cycShape.quadraticCurveTo(-0.22, 0, 0.85, 0);
    cycShape.lineTo(2.4, 0);
    cycShape.lineTo(2.4, 0.06);
    cycShape.lineTo(0.85, 0.06);
    cycShape.quadraticCurveTo(0, 0.06, 0, 0.92);
    const cycGeo = new THREE.ExtrudeGeometry(cycShape, { depth: 9.2, bevelEnabled: false, curveSegments: 16 });
    cycGeo.center();
    const cycMesh = new THREE.Mesh(cycGeo, cycMat);
    cycMesh.rotation.y = -Math.PI / 2;
    cycMesh.position.set(0, 2.28, -3.5);
    cycMesh.receiveShadow = true;
    root.add(cycMesh);

    // Side acoustic diffuser panels + subtle LED studio accent strips
    for (const side of [-1, 1]) {
      const panelWall = new THREE.Mesh(beveledBox(0.18, 3.6, 5.2), acousticMat);
      panelWall.position.set(side * 5.2, 1.8, -1.6);
      panelWall.receiveShadow = true;
      root.add(panelWall);

      for (let i = 0; i < 4; i++) {
        const rib = new THREE.Mesh(beveledBox(0.08, 2.4, 0.42), walnutMat);
        rib.position.set(side * 5.06, 1.8, -3.0 + i * 0.95);
        root.add(rib);
      }

      const ledTube = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.032, 2.8, 12), accentTealMat);
      ledTube.position.set(side * 4.25, 1.55, -3.75);
      root.add(ledTube);
    }

    // Overhead studio aluminum truss rig + ON AIR sign
    for (const z of [-2.4, 0.8]) {
      const rail = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 10.6, 12), chromeMat);
      rail.rotation.z = Math.PI / 2;
      rail.position.set(0, 4.45, z);
      root.add(rail);
    }
    for (const x of [-4.6, 4.6]) {
      const cross = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 3.4, 10), chromeMat);
      cross.rotation.x = Math.PI / 2;
      cross.position.set(x, 4.45, -0.8);
      root.add(cross);
    }

    const onAirStandbyTex = createOnAirTexture(false);
    const onAirLiveTex = createOnAirTexture(true);
    const onAirMat = new THREE.MeshStandardMaterial({
      map: onAirStandbyTex,
      emissive: 0xef4444,
      emissiveMap: onAirStandbyTex,
      emissiveIntensity: 0.25,
      roughness: 0.35,
    });
    const onAirSign = new THREE.Mesh(beveledBox(1.45, 0.46, 0.14), matteBlackMat);
    onAirSign.position.set(0, 4.1, -2.42);
    root.add(onAirSign);
    const onAirFace = new THREE.Mesh(new THREE.PlaneGeometry(1.32, 0.36), onAirMat);
    onAirFace.position.set(0, 4.1, -2.34);
    root.add(onAirFace);

    // Stage T-mark tape
    const markA = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.008, 0.06), tapeMat);
    markA.position.set(0, 0.005, 0.25);
    root.add(markA);
    const markB = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.008, 0.35), tapeMat);
    markB.position.set(0, 0.005, 0.4);
    root.add(markB);

    // 2. PRESENTER DESK, MICROPHONE BOOM & SCULPTED SUBJECT BUST
    const stageGroup = new THREE.Group();
    stageGroup.position.set(0, 0, -0.75);
    root.add(stageGroup);

    // Circular studio stage rug
    const rug = new THREE.Mesh(
      new THREE.CylinderGeometry(2.15, 2.2, 0.03, 40),
      new THREE.MeshStandardMaterial({ color: 0x212c3b, roughness: 0.94 }),
    );
    rug.position.y = 0.015;
    rug.receiveShadow = true;
    stageGroup.add(rug);

    // Presenter desk
    const deskTop = new THREE.Mesh(beveledBox(2.35, 0.09, 0.96), walnutMat);
    deskTop.position.set(0, 0.84, 0.32);
    deskTop.castShadow = true;
    deskTop.receiveShadow = true;
    stageGroup.add(deskTop);

    const deskFront = new THREE.Mesh(beveledBox(2.1, 0.78, 0.08), matteBlackMat);
    deskFront.position.set(0, 0.41, 0.72);
    deskFront.castShadow = true;
    deskFront.receiveShadow = true;
    stageGroup.add(deskFront);

    for (const x of [-1.02, 1.02]) {
      const leg = new THREE.Mesh(beveledBox(0.08, 0.8, 0.76), matteBlackMat);
      leg.position.set(x, 0.4, 0.32);
      leg.castShadow = true;
      stageGroup.add(leg);
    }

    // Script tablet & mug on desk
    const tablet = new THREE.Mesh(beveledBox(0.42, 0.025, 0.3), matteBlackMat);
    tablet.position.set(-0.56, 0.91, 0.36);
    tablet.rotation.y = 0.22;
    stageGroup.add(tablet);
    const tabletScreen = new THREE.Mesh(
      new THREE.PlaneGeometry(0.36, 0.24),
      new THREE.MeshStandardMaterial({ color: 0x1e293b, emissive: 0x38bdf8, emissiveIntensity: 0.32 }),
    );
    tabletScreen.rotation.x = -Math.PI / 2;
    tabletScreen.position.set(-0.56, 0.925, 0.36);
    stageGroup.add(tabletScreen);

    const mug = new THREE.Mesh(
      new THREE.CylinderGeometry(0.055, 0.048, 0.12, 16),
      new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.35 }),
    );
    mug.position.set(0.72, 0.94, 0.38);
    mug.castShadow = true;
    stageGroup.add(mug);

    // Broadcast microphone boom arm + condenser mic + pop filter
    const micBase = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.06, 0.08, 12), matteBlackMat);
    micBase.position.set(-0.85, 0.92, 0.1);
    stageGroup.add(micBase);
    const arm1 = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.016, 0.62, 8), matteBlackMat);
    arm1.position.set(-0.62, 1.16, 0.14);
    arm1.rotation.z = -0.68;
    stageGroup.add(arm1);
    const arm2 = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 0.56, 8), matteBlackMat);
    arm2.position.set(-0.26, 1.33, 0.19);
    arm2.rotation.z = -1.32;
    stageGroup.add(arm2);
    const micBody = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.032, 0.18, 16), chromeMat);
    micBody.position.set(0.0, 1.29, 0.22);
    micBody.rotation.z = 0.28;
    micBody.castShadow = true;
    stageGroup.add(micBody);
    const micCap = new THREE.Mesh(new THREE.SphereGeometry(0.042, 16, 12), matteBlackMat);
    micCap.position.set(0.025, 1.37, 0.22);
    stageGroup.add(micCap);

    // Stylized sculpted presenter bust + chair (shows Key/Fill/Rim chiaroscuro vividly!)
    const subjectGroup = new THREE.Group();
    subjectGroup.position.set(0, 0, -0.22);
    stageGroup.add(subjectGroup);

    // Studio chair
    const chairSeat = new THREE.Mesh(beveledBox(0.56, 0.09, 0.54), matteBlackMat);
    chairSeat.position.set(0, 0.52, -0.06);
    subjectGroup.add(chairSeat);
    const chairBack = new THREE.Mesh(beveledBox(0.5, 0.72, 0.09), matteBlackMat);
    chairBack.position.set(0, 0.92, -0.32);
    chairBack.castShadow = true;
    subjectGroup.add(chairBack);
    const chairStem = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.045, 0.48, 12), chromeMat);
    chairStem.position.set(0, 0.25, -0.06);
    subjectGroup.add(chairStem);

    // Torso & shoulders
    const torso = new THREE.Mesh(beveledBox(0.54, 0.62, 0.28), jacketMat);
    torso.position.set(0, 1.0, 0);
    torso.castShadow = true;
    torso.receiveShadow = true;
    subjectGroup.add(torso);

    const collar = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.16, 0.14, 16), shirtMat);
    collar.position.set(0, 1.32, 0.03);
    subjectGroup.add(collar);

    for (const side of [-1, 1]) {
      const shoulder = new THREE.Mesh(new THREE.SphereGeometry(0.135, 16, 14), jacketMat);
      shoulder.position.set(side * 0.28, 1.24, 0);
      shoulder.castShadow = true;
      shoulder.receiveShadow = true;
      subjectGroup.add(shoulder);
    }

    // Neck & sculpted head
    const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.072, 0.085, 0.16, 16), skinMat);
    neck.position.set(0, 1.4, 0.01);
    neck.castShadow = true;
    subjectGroup.add(neck);

    const head = new THREE.Mesh(new THREE.SphereGeometry(0.185, 28, 24), skinMat);
    head.scale.set(0.88, 1.08, 0.96);
    head.position.set(0, 1.63, 0.03);
    head.castShadow = true;
    head.receiveShadow = true;
    subjectGroup.add(head);

    // Sculptural nose bridge so directional Key/Fill shadows visibly wrap across the face
    const nose = new THREE.Mesh(new THREE.ConeGeometry(0.032, 0.085, 10), skinMat);
    nose.rotation.x = Math.PI / 2;
    nose.position.set(0, 1.62, 0.2);
    nose.castShadow = true;
    subjectGroup.add(nose);

    // Hair crown (catches Rim Light brilliantly!)
    const hair = new THREE.Mesh(new THREE.SphereGeometry(0.194, 24, 18, 0, Math.PI * 2, 0, Math.PI * 0.56), hairMat);
    hair.scale.set(0.91, 1.05, 0.99);
    hair.position.set(0, 1.66, 0.01);
    hair.rotation.x = -0.18;
    hair.castShadow = true;
    subjectGroup.add(hair);

    // Stylish studio eyeglasses
    for (const side of [-1, 1]) {
      const rimGlass = new THREE.Mesh(new THREE.TorusGeometry(0.042, 0.007, 8, 20), matteBlackMat);
      rimGlass.position.set(side * 0.06, 1.65, 0.19);
      subjectGroup.add(rimGlass);
    }
    const bridge = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.01, 0.01), matteBlackMat);
    bridge.position.set(0, 1.65, 0.19);
    subjectGroup.add(bridge);

    // Studio headphones resting around neck
    const hpBand = new THREE.Mesh(new THREE.TorusGeometry(0.12, 0.016, 10, 24, Math.PI * 1.25), matteBlackMat);
    hpBand.rotation.x = Math.PI / 2 + 0.25;
    hpBand.rotation.z = -Math.PI * 0.62;
    hpBand.position.set(0, 1.36, 0.02);
    subjectGroup.add(hpBand);

    // Subject world target point for all 3 studio lights
    const subjectTarget = new THREE.Object3D();
    subjectTarget.position.set(0, 1.56, -0.95);
    root.add(subjectTarget);

    // Helper to build a realistic studio light stand + head + volumetric light cone
    const buildStudioLightRig = (
      kind: 'key' | 'fill' | 'rim',
      headSize: [number, number, number],
      coneRadius: number,
      coneLength: number,
    ) => {
      const standGroup = new THREE.Group();
      root.add(standGroup);

      // Tripod base
      for (let i = 0; i < 3; i++) {
        const a = (i * Math.PI * 2) / 3 + 0.4;
        const tripodLeg = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.92, 8), matteBlackMat);
        tripodLeg.position.set(Math.cos(a) * 0.34, 0.24, Math.sin(a) * 0.34);
        tripodLeg.rotation.z = -Math.cos(a) * 0.95;
        tripodLeg.rotation.x = Math.sin(a) * 0.95;
        tripodLeg.castShadow = true;
        standGroup.add(tripodLeg);
      }

      const poleH = kind === 'rim' ? 3.0 : kind === 'key' ? 2.55 : 2.15;
      const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.026, 0.032, poleH, 12), chromeMat);
      pole.position.y = poleH / 2 + 0.18;
      pole.castShadow = true;
      standGroup.add(pole);

      const headPivot = new THREE.Group();
      headPivot.position.set(0, poleH + 0.16, 0);
      standGroup.add(headPivot);

      const housing = new THREE.Mesh(beveledBox(headSize[0], headSize[1], headSize[2]), matteBlackMat);
      housing.castShadow = true;
      headPivot.add(housing);

      const faceMat = new THREE.MeshStandardMaterial({
        color: 0xffffff,
        emissive: 0xfff5e6,
        emissiveIntensity: 1.5,
        roughness: 0.2,
      });
      const diffuser = new THREE.Mesh(new THREE.PlaneGeometry(headSize[0] * 0.88, headSize[1] * 0.88), faceMat);
      diffuser.position.z = headSize[2] / 2 + 0.012;
      headPivot.add(diffuser);

      // Volumetric soft light cone along +Z (facing lookAt target)
      const coneGeo = new THREE.ConeGeometry(coneRadius, coneLength, 24, 1, true);
      coneGeo.translate(0, -coneLength / 2, 0);
      coneGeo.rotateX(-Math.PI / 2);
      const coneMat = new THREE.MeshBasicMaterial({
        color: 0xfff5e6,
        transparent: true,
        opacity: 0.14,
        side: THREE.DoubleSide,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      });
      const cone = new THREE.Mesh(coneGeo, coneMat);
      cone.position.z = headSize[2] / 2;
      headPivot.add(cone);

      const spot = new THREE.SpotLight(0xfff5e6, 0, 18, Math.PI / 4.2, 0.65, 1.35);
      spot.target = subjectTarget;
      spot.castShadow = kind === 'key';
      if (kind === 'key') {
        spot.shadow.mapSize.set(1024, 1024);
        spot.shadow.bias = -0.0005;
        spot.shadow.normalBias = 0.02;
      }
      root.add(spot);

      // Subtle glow halo sprite right on the diffuser face
      const glowTex = createGlowSpriteTexture(kind === 'rim' ? '#e879f9' : '#fef3c7');
      const glowSprite = new THREE.Sprite(
        new THREE.SpriteMaterial({
          map: glowTex,
          color: 0xffffff,
          transparent: true,
          opacity: 0.45,
          blending: THREE.AdditiveBlending,
          depthWrite: false,
        }),
      );
      glowSprite.scale.set(1.2, 1.2, 1);
      glowSprite.position.z = headSize[2] / 2 + 0.08;
      headPivot.add(glowSprite);

      return { standGroup, headPivot, faceMat, coneMat, spot, glowSprite, glowTex };
    };

    const keyRig = buildStudioLightRig('key', [0.88, 0.64, 0.34], 0.85, 2.35);
    const fillRig = buildStudioLightRig('fill', [0.76, 0.48, 0.18], 0.92, 2.25);
    const rimRig = buildStudioLightRig('rim', [0.36, 0.36, 0.42], 0.68, 2.15);

    // Position Fill Light (front-left) and Rim Light (rear-left)
    fillRig.standGroup.position.set(-2.95, 0, 1.75);
    rimRig.standGroup.position.set(-1.65, 0, -2.55);

    // 3. CINEMA CAMERA ON DOLLY TRACK + FRAMING GUIDES
    const trackGroup = new THREE.Group();
    root.add(trackGroup);

    // Twin chrome dolly rails
    for (const rx of [-0.46, 0.46]) {
      const rail = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 4.4, 12), chromeMat);
      rail.rotation.x = Math.PI / 2;
      rail.position.set(rx, 0.05, 2.75);
      trackGroup.add(rail);
    }
    for (let i = 0; i < 9; i++) {
      const sleeper = new THREE.Mesh(new THREE.BoxGeometry(1.12, 0.03, 0.08), matteBlackMat);
      sleeper.position.set(0, 0.015, 0.75 + i * 0.5);
      trackGroup.add(sleeper);
    }

    const dollyGroup = new THREE.Group();
    dollyGroup.position.set(0, 0.08, 3.4);
    root.add(dollyGroup);

    const dollyDeck = new THREE.Mesh(beveledBox(1.06, 0.09, 1.16), matteBlackMat);
    dollyDeck.position.y = 0.09;
    dollyDeck.castShadow = true;
    dollyGroup.add(dollyDeck);

    for (const wx of [-0.46, 0.46]) {
      for (const wz of [-0.42, 0.42]) {
        const wheel = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.05, 14), chromeMat);
        wheel.rotation.z = Math.PI / 2;
        wheel.position.set(wx, 0.04, wz);
        dollyGroup.add(wheel);
      }
    }

    // Pedestal & cinema camera body
    const camPedestal = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.09, 1.24, 14), chromeMat);
    camPedestal.position.y = 0.72;
    camPedestal.castShadow = true;
    dollyGroup.add(camPedestal);

    const camBody = new THREE.Mesh(beveledBox(0.32, 0.28, 0.46), matteBlackMat);
    camBody.position.set(0, 1.44, 0.02);
    camBody.castShadow = true;
    dollyGroup.add(camBody);

    const lensBarrel = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.095, 0.26, 20), chromeMat);
    lensBarrel.rotation.x = Math.PI / 2;
    lensBarrel.position.set(0, 1.44, -0.28);
    dollyGroup.add(lensBarrel);

    const matteBox = new THREE.Mesh(beveledBox(0.26, 0.19, 0.1), matteBlackMat);
    matteBox.position.set(0, 1.44, -0.43);
    dollyGroup.add(matteBox);

    // Camera tally light (blinks bright crimson while recording)
    const tallyMat = new THREE.MeshStandardMaterial({
      color: 0xef4444,
      emissive: 0xef4444,
      emissiveIntensity: 0.3,
      roughness: 0.25,
    });
    const tallyLed = new THREE.Mesh(new THREE.SphereGeometry(0.032, 12, 12), tallyMat);
    tallyLed.position.set(0, 1.62, -0.18);
    dollyGroup.add(tallyLed);

    // Flip-out director monitor on cinema camera
    const monitorStandbyTex = createMonitorTexture(false, false);
    const monitorBalancedTex = createMonitorTexture(false, true);
    const monitorRecTex = createMonitorTexture(true, true);
    const monitorMat = new THREE.MeshStandardMaterial({
      map: monitorStandbyTex,
      emissive: 0xffffff,
      emissiveMap: monitorStandbyTex,
      emissiveIntensity: 0.55,
      roughness: 0.2,
    });
    const monitorFrame = new THREE.Mesh(beveledBox(0.36, 0.22, 0.03), matteBlackMat);
    monitorFrame.position.set(0.28, 1.56, 0.1);
    monitorFrame.rotation.y = -0.35;
    dollyGroup.add(monitorFrame);
    const monitorScreen = new THREE.Mesh(new THREE.PlaneGeometry(0.32, 0.18), monitorMat);
    monitorScreen.position.set(0.28, 1.56, 0.12);
    monitorScreen.rotation.y = -0.35;
    dollyGroup.add(monitorScreen);

    // Subtle laser framing frustum guides extending from cinema lens
    const frustumPts = [
      // 4 pyramid edges from lens (0, 1.44, -0.46) to frame plane at z = -2.2
      new THREE.Vector3(0, 1.44, -0.46), new THREE.Vector3(-0.78, 1.98, -2.1),
      new THREE.Vector3(0, 1.44, -0.46), new THREE.Vector3(0.78, 1.98, -2.1),
      new THREE.Vector3(0, 1.44, -0.46), new THREE.Vector3(-0.78, 0.96, -2.1),
      new THREE.Vector3(0, 1.44, -0.46), new THREE.Vector3(0.78, 0.96, -2.1),
      // Framing rectangle at z = -2.1
      new THREE.Vector3(-0.78, 1.98, -2.1), new THREE.Vector3(0.78, 1.98, -2.1),
      new THREE.Vector3(0.78, 1.98, -2.1), new THREE.Vector3(0.78, 0.96, -2.1),
      new THREE.Vector3(0.78, 0.96, -2.1), new THREE.Vector3(-0.78, 0.96, -2.1),
      new THREE.Vector3(-0.78, 0.96, -2.1), new THREE.Vector3(-0.78, 1.98, -2.1),
    ];
    const frustumGeo = new THREE.BufferGeometry().setFromPoints(frustumPts);
    const frustumMat = new THREE.LineBasicMaterial({ color: 0xe879f9, transparent: true, opacity: 0.35 });
    const frustumLines = new THREE.LineSegments(frustumGeo, frustumMat);
    dollyGroup.add(frustumLines);

    // Initialize shared CHẠM studio pipeline (Bloom/GTAO, ResizeObserver, Quality switch, Dispose)
    const studio = createLabStudio(scene, renderer, camera, container, 'semiconductor');

    // Keep clean studio sky/post-processing, hide unrelated cleanroom bench props & dim default fill lights
    // so our 3 interactive studio lights drive the dramatic lighting look directly!
    const studioEnv = scene.getObjectByName('studio-environment');
    if (studioEnv) studioEnv.visible = false;
    scene.environmentIntensity = 0.24;
    scene.traverse((obj) => {
      if (obj instanceof THREE.HemisphereLight) obj.intensity = 0.24;
      if (obj instanceof THREE.DirectionalLight && obj !== stageFillDir) obj.intensity = 0.14;
      if (obj instanceof THREE.AmbientLight) obj.intensity = 0.14;
    });
    stageFillDir.intensity = 0.18;

    // Pointer / touch orbit controls
    const onPointerDown = (e: PointerEvent) => {
      draggingRef.current = true;
      prevPointerRef.current = { x: e.clientX, y: e.clientY };
    };
    const onPointerMove = (e: PointerEvent) => {
      if (!draggingRef.current) return;
      const dx = e.clientX - prevPointerRef.current.x;
      const dy = e.clientY - prevPointerRef.current.y;
      prevPointerRef.current = { x: e.clientX, y: e.clientY };
      targetOrbitRef.current.theta -= dx * 0.007;
      targetOrbitRef.current.phi = Math.max(0.42, Math.min(1.52, targetOrbitRef.current.phi - dy * 0.006));
    };
    const onPointerUp = () => {
      draggingRef.current = false;
    };
    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      targetOrbitRef.current.radius = Math.max(3.2, Math.min(14.5, targetOrbitRef.current.radius + e.deltaY * 0.008));
    };
    const onTouchStart = (e: TouchEvent) => {
      if (e.touches.length === 2) {
        pinchDistRef.current = Math.hypot(
          e.touches[0].clientX - e.touches[1].clientX,
          e.touches[0].clientY - e.touches[1].clientY,
        );
      }
    };
    const onTouchMove = (e: TouchEvent) => {
      if (e.touches.length === 2 && pinchDistRef.current !== null) {
        const d = Math.hypot(
          e.touches[0].clientX - e.touches[1].clientX,
          e.touches[0].clientY - e.touches[1].clientY,
        );
        const delta = pinchDistRef.current - d;
        pinchDistRef.current = d;
        targetOrbitRef.current.radius = Math.max(3.2, Math.min(14.5, targetOrbitRef.current.radius + delta * 0.025));
      }
    };
    const onTouchEnd = () => {
      pinchDistRef.current = null;
    };

    dom.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('pointermove', onPointerMove);
    window.addEventListener('pointerup', onPointerUp);
    dom.addEventListener('wheel', onWheel, { passive: false });
    dom.addEventListener('touchstart', onTouchStart, { passive: true });
    dom.addEventListener('touchmove', onTouchMove, { passive: true });
    dom.addEventListener('touchend', onTouchEnd);

    let animId = 0;
    const t0 = performance.now();
    const worldHeadPos = new THREE.Vector3();

    const animate = () => {
      animId = requestAnimationFrame(animate);
      if (document.hidden || contextLostRef.current) return;
      const elapsed = (performance.now() - t0) * 0.001;
      const live = liveRef.current;

      // Smooth orbit damping
      const cur = currentOrbitRef.current;
      const tgt = targetOrbitRef.current;
      cur.theta += (tgt.theta - cur.theta) * 0.1;
      cur.phi += (tgt.phi - cur.phi) * 0.1;
      cur.radius += (tgt.radius - cur.radius) * 0.1;
      cur.lookX += (tgt.lookX - cur.lookX) * 0.1;
      cur.lookY += (tgt.lookY - cur.lookY) * 0.1;
      cur.lookZ += (tgt.lookZ - cur.lookZ) * 0.1;

      camera.position.set(
        cur.lookX + cur.radius * Math.sin(cur.phi) * Math.sin(cur.theta),
        cur.lookY + cur.radius * Math.cos(cur.phi),
        cur.lookZ + cur.radius * Math.sin(cur.phi) * Math.cos(cur.theta),
      );
      camera.lookAt(cur.lookX, cur.lookY, cur.lookZ);

      // Kelvin color for Key & Fill
      const kelvinColor = kelvinToColor(live.kelvin);
      const rimColor = kelvinToColor(Math.min(6500, live.kelvin + 500));

      // Orbit Key Light stand cleanly along front-right arc by keyAngle (20°..70°)
      const keyArcRad = (live.keyAngle * Math.PI) / 180;
      const keyDist = 3.55;
      const kx = Math.sin(keyArcRad) * keyDist;
      const kz = -0.95 + Math.cos(keyArcRad) * keyDist;
      keyRig.standGroup.position.x += (kx - keyRig.standGroup.position.x) * 0.14;
      keyRig.standGroup.position.z += (kz - keyRig.standGroup.position.z) * 0.14;

      // Aim all 3 studio light heads and sync Three.js SpotLights + cones
      keyRig.headPivot.lookAt(subjectTarget.position);
      fillRig.headPivot.lookAt(subjectTarget.position);
      rimRig.headPivot.lookAt(subjectTarget.position);

      keyRig.headPivot.getWorldPosition(worldHeadPos);
      keyRig.spot.position.copy(worldHeadPos);
      const keyNorm = live.keyIntensity / 100;
      keyRig.spot.intensity = keyNorm * 26;
      keyRig.spot.color.copy(kelvinColor);
      keyRig.faceMat.emissive.copy(kelvinColor);
      keyRig.faceMat.emissiveIntensity = 0.08 + keyNorm * 1.45;
      keyRig.coneMat.color.copy(kelvinColor);
      keyRig.coneMat.opacity = keyNorm * 0.065;
      keyRig.glowSprite.visible = keyNorm > 0.06;
      keyRig.glowSprite.material.opacity = keyNorm * 0.28;

      fillRig.headPivot.getWorldPosition(worldHeadPos);
      fillRig.spot.position.copy(worldHeadPos);
      const fillNorm = live.fillIntensity / 100;
      fillRig.spot.intensity = fillNorm * 13;
      fillRig.spot.color.copy(kelvinColor);
      fillRig.faceMat.emissive.copy(kelvinColor);
      fillRig.faceMat.emissiveIntensity = 0.06 + fillNorm * 1.15;
      fillRig.coneMat.color.copy(kelvinColor);
      fillRig.coneMat.opacity = fillNorm * 0.05;
      fillRig.glowSprite.visible = fillNorm > 0.06;
      fillRig.glowSprite.material.opacity = fillNorm * 0.22;

      rimRig.headPivot.getWorldPosition(worldHeadPos);
      rimRig.spot.position.copy(worldHeadPos);
      const rimNorm = live.rimEnabled ? live.rimIntensity / 100 : 0;
      rimRig.spot.intensity = rimNorm * 30;
      rimRig.spot.color.copy(rimColor);
      rimRig.faceMat.emissive.copy(rimColor);
      rimRig.faceMat.emissiveIntensity = rimNorm > 0 ? 0.14 + rimNorm * 1.6 : 0.02;
      rimRig.coneMat.color.copy(rimColor);
      rimRig.coneMat.opacity = rimNorm * 0.075;
      rimRig.glowSprite.visible = rimNorm > 0.06;
      rimRig.glowSprite.material.opacity = rimNorm * 0.32;

      // Dolly movement by framing mode + subtle push-in during test roll
      const baseDollyZ = live.framing === 'closeup' ? 1.85 : live.framing === 'medium' ? 2.65 : 3.75;
      const rollPush = live.isRecording ? -(live.recordProgress / 100) * 0.35 : 0;
      dollyGroup.position.z += (baseDollyZ + rollPush - dollyGroup.position.z) * 0.1;

      const frameScale = live.framing === 'closeup' ? 0.68 : live.framing === 'medium' ? 0.88 : 1.18;
      frustumLines.scale.set(frameScale, frameScale, 1);
      frustumMat.color.setHex(live.broadcastReady ? 0x2dd4bf : live.isRecording ? 0xfbbf24 : 0xe879f9);
      frustumMat.opacity = live.isRecording ? 0.58 : 0.34;

      // ON AIR sign & camera tally blink while recording
      const recPulse = live.isRecording ? 0.8 + Math.sin(elapsed * 12) * 0.45 : 0.2;
      tallyMat.emissiveIntensity = live.isRecording ? 1.4 + Math.sin(elapsed * 12) * 0.8 : 0.25;
      onAirMat.map = live.isRecording ? onAirLiveTex : onAirStandbyTex;
      onAirMat.emissiveMap = onAirMat.map;
      onAirMat.emissiveIntensity = recPulse;

      const targetMonTex = live.isRecording
        ? monitorRecTex
        : live.broadcastReady
          ? monitorBalancedTex
          : monitorStandbyTex;
      if (monitorMat.map !== targetMonTex) {
        monitorMat.map = targetMonTex;
        monitorMat.emissiveMap = targetMonTex;
        monitorMat.needsUpdate = true;
      }

      studio.render();
    };
    animate();

    return () => {
      cancelAnimationFrame(animId);
      dom.removeEventListener('webglcontextlost', onContextLost);
      dom.removeEventListener('webglcontextrestored', onContextRestored);
      dom.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
      dom.removeEventListener('wheel', onWheel);
      dom.removeEventListener('touchstart', onTouchStart);
      dom.removeEventListener('touchmove', onTouchMove);
      dom.removeEventListener('touchend', onTouchEnd);
      if (dom.parentNode === container) container.removeChild(dom);
      onAirStandbyTex.dispose();
      onAirLiveTex.dispose();
      monitorStandbyTex.dispose();
      monitorBalancedTex.dispose();
      monitorRecTex.dispose();
      keyRig.glowTex.dispose();
      fillRig.glowTex.dispose();
      rimRig.glowTex.dispose();
      keyRig.glowSprite.material.dispose();
      fillRig.glowSprite.material.dispose();
      rimRig.glowSprite.material.dispose();
      frustumGeo.dispose();
      frustumMat.dispose();
      studio.dispose();
      renderer.dispose();
    };
  }, [webglError, sceneKey]);

  const handleReset = useCallback(() => {
    setKeyIntensity(INITIAL_STATE.keyIntensity);
    setKeyAngle(INITIAL_STATE.keyAngle);
    setFillIntensity(INITIAL_STATE.fillIntensity);
    setRimEnabled(INITIAL_STATE.rimEnabled);
    setRimIntensity(INITIAL_STATE.rimIntensity);
    setKelvin(INITIAL_STATE.kelvin);
    setFraming(INITIAL_STATE.framing);
    setActiveStep(0);
    setInspectedBaseline(false);
    setIsRecording(false);
    setRecordProgress(0);
    setTestResult('idle');
    setTestFeedback('');
    setCompleted3D(false);
    setReflectionSaved(false);
    selectCameraPreset('overview');
  }, [selectCameraPreset]);

  const handleStartTestRoll = () => {
    if (isRecording) return;
    setTestResult('idle');
    setTestFeedback('');
    setRecordProgress(0);
    setIsRecording(true);
    selectCameraPreset('camera_pov');
  };

  const handleCompleteSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (webglError || contextLost || testResult !== 'passed') return;
    setCompleted3D(true);
    if (reflectionText.trim()) setReflectionSaved(true);
    onComplete?.({
      labId: 'media_studio',
      completedAt: new Date().toISOString(),
      summary: vi
        ? `Hoàn thành cân chỉnh ánh sáng 3 điểm studio (${telemetry.evFormatted}, tương phản ${telemetry.ratioFormatted}, ${kelvin}K, khung hình ${framing === 'medium' ? 'Trung cảnh' : 'Cận cảnh'}).`
        : `Completed 3-point studio lighting setup (${telemetry.evFormatted}, ${telemetry.ratioFormatted} contrast, ${kelvin}K, ${framing} framing).`,
      reflection: reflectionText.trim() || undefined,
      metrics: {
        exposureEv: telemetry.ev,
        contrastRatio: telemetry.ratio,
        kelvin,
        framing,
        keyIntensity,
        fillIntensity,
        rimIntensity: rimEnabled ? rimIntensity : 0,
      },
    });
  };

  // Workspace layout config
  const steps: LabStepItem[] = [
    {
      id: 'observe',
      shortLabel: vi ? 'Quan sát cảnh lỗi ngược sáng' : 'Spot the backlit fault',
      done: inspectedBaseline || activeStep > 0 || telemetry.lightingReady,
    },
    {
      id: 'lighting',
      shortLabel: vi ? 'Cân đèn Key, Fill & Rim' : 'Balance Key, Fill & Rim',
      done: telemetry.lightingReady,
    },
    {
      id: 'color_frame',
      shortLabel: vi ? 'Nhiệt độ màu & Góc máy' : 'Color temp & Framing',
      done: telemetry.colorFrameReady,
    },
    {
      id: 'test_roll',
      shortLabel: vi ? 'Chạy máy quay thử & Tổng kết' : 'Test roll & Summary',
      done: (completed3D || testResult === 'passed') && !webglError && !contextLost,
    },
  ];

  // Strictly 3 concise KPI pills at top-left of viewport
  const metrics: LabMetricPill[] = [
    {
      label: vi ? 'Độ sáng' : 'Exposure',
      value: telemetry.evFormatted,
      tone: telemetry.evOk ? 'ok' : telemetry.ev < -1.0 || telemetry.ev > 1.0 ? 'danger' : 'warn',
    },
    {
      label: vi ? 'Tương phản' : 'Contrast',
      value: telemetry.ratioFormatted,
      tone: telemetry.ratioOk && telemetry.rimOk ? 'ok' : telemetry.backlitFault ? 'danger' : 'warn',
    },
    {
      label: vi ? 'Nhiệt màu' : 'Color',
      value: `${kelvin}K`,
      tone: telemetry.kelvinOk ? 'ok' : 'warn',
    },
  ];

  const cameraPresets: LabCameraPreset[] = [
    { id: 'overview', label: vi ? 'Toàn cảnh' : 'Stage' },
    { id: 'camera_pov', label: vi ? 'Góc máy quay' : 'Camera View' },
    { id: 'lights', label: vi ? 'Sơ đồ 3 đèn' : '3-Point Rig' },
  ];

  // Active step panel content (ONLY 1 active step rendered at a time!)
  const renderStepContent = () => {
    if (activeStep === 0) {
      return (
        <div className="space-y-3.5">
          <p className="text-sm text-slate-200 leading-relaxed">
            {vi
              ? 'Cảnh quay hiện đang bị lỗi ngược sáng: đèn Key gần như tắt khiến mặt chủ thể tối, còn đèn Rim phía sau quá gắt.'
              : 'The shot starts with a severe backlit defect: Key Light is nearly off leaving the face dark while Rim Light blasts from behind.'}
          </p>

          <div className="rounded-xl bg-[#161f29] border border-white/10 p-3 space-y-2 text-xs">
            <div className="flex items-center gap-2 font-semibold text-amber-300">
              <AlertTriangle size={15} />
              <span>{vi ? 'Chẩn đoán hiện trạng' : 'Initial Diagnosis'}</span>
            </div>
            <ul className="space-y-1 text-slate-300 list-disc pl-4">
              <li>
                {vi
                  ? `Độ sáng mặt chủ thể: ${telemetry.evFormatted} (mục tiêu -0.3 đến +0.5 EV)`
                  : `Face exposure: ${telemetry.evFormatted} (target -0.3 to +0.5 EV)`}
              </li>
              <li>
                {vi
                  ? `Tỷ lệ tương phản: ${telemetry.ratioFormatted} (mục tiêu mềm 1.8–3.2:1)`
                  : `Contrast ratio: ${telemetry.ratioFormatted} (soft target 1.8–3.2:1)`}
              </li>
            </ul>
          </div>

          <button
            type="button"
            onClick={() => selectCameraPreset(activeCamera === 'camera_pov' ? 'overview' : 'camera_pov')}
            className="w-full min-h-[44px] px-4 py-2 rounded-full bg-[#2a3746] hover:bg-[#334354] border border-white/10 text-sm font-semibold text-white inline-flex items-center justify-center gap-2"
          >
            <Camera size={16} />
            {activeCamera === 'camera_pov'
              ? vi
                ? 'Xem lại toàn cảnh phim trường'
                : 'Return to stage overview'
              : vi
                ? 'Nhìn thử từ ống kính máy quay'
                : 'Preview through camera lens'}
          </button>
        </div>
      );
    }

    if (activeStep === 1) {
      return (
        <div className="space-y-3.5">
          <p className="text-sm text-slate-200 leading-relaxed">
            {vi
              ? 'Tăng Key Light chiếu chính diện lệch góc, thêm Fill Light làm mềm bóng đổ và giữ Rim Light vừa phải để tách nền.'
              : 'Raise Key Light at a flattering angle, soften shadows with Fill Light, and dial Rim Light for clean separation.'}
          </p>

          <div className="space-y-3">
            {/* Key intensity */}
            <div className="space-y-1">
              <div className="flex items-center justify-between text-xs">
                <label htmlFor="ms-key-int" className="font-semibold text-slate-200">
                  {vi ? 'Key Light (Đèn chính)' : 'Key Light Intensity'}
                </label>
                <span className="font-mono text-teal-300 font-semibold">{keyIntensity}%</span>
              </div>
              <input
                id="ms-key-int"
                type="range"
                min={0}
                max={100}
                step={2}
                value={keyIntensity}
                onChange={(e) => setKeyIntensity(Number(e.target.value))}
                className="w-full cursor-pointer"
              />
            </div>

            {/* Key angle */}
            <div className="space-y-1">
              <div className="flex items-center justify-between text-xs">
                <label htmlFor="ms-key-ang" className="font-semibold text-slate-200">
                  {vi ? 'Góc đặt Key Light' : 'Key Light Angle'}
                </label>
                <span className={`font-mono font-semibold ${telemetry.angleOk ? 'text-emerald-300' : 'text-amber-300'}`}>
                  {keyAngle}°
                </span>
              </div>
              <input
                id="ms-key-ang"
                type="range"
                min={20}
                max={70}
                step={2}
                value={keyAngle}
                onChange={(e) => setKeyAngle(Number(e.target.value))}
                className="w-full cursor-pointer"
              />
            </div>

            {/* Fill intensity */}
            <div className="space-y-1">
              <div className="flex items-center justify-between text-xs">
                <label htmlFor="ms-fill-int" className="font-semibold text-slate-200">
                  {vi ? 'Fill Light (Đèn phụ bù bóng)' : 'Fill Light Intensity'}
                </label>
                <span className="font-mono text-teal-300 font-semibold">{fillIntensity}%</span>
              </div>
              <input
                id="ms-fill-int"
                type="range"
                min={0}
                max={100}
                step={2}
                value={fillIntensity}
                onChange={(e) => setFillIntensity(Number(e.target.value))}
                className="w-full cursor-pointer"
              />
            </div>

            {/* Rim light toggle + intensity */}
            <div className="rounded-xl bg-[#161f29] border border-white/10 p-3 space-y-2">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-semibold text-slate-200 flex items-center gap-1.5">
                  <Lightbulb size={14} className="text-fuchsia-300" />
                  {vi ? 'Rim Light (Đèn tách nền)' : 'Rim / Back Light'}
                </span>
                <button
                  type="button"
                  role="switch"
                  aria-checked={rimEnabled}
                  onClick={() => setRimEnabled((v) => !v)}
                  className={`min-h-[34px] px-3 rounded-full text-xs font-semibold ${
                    rimEnabled ? 'bg-[#0f766e] text-white' : 'bg-[#2a3746] text-slate-300'
                  }`}
                >
                  {rimEnabled ? (vi ? 'Đang bật' : 'ON') : vi ? 'Đang tắt' : 'OFF'}
                </button>
              </div>
              {rimEnabled && (
                <div className="space-y-1">
                  <div className="flex items-center justify-between text-xs text-slate-300">
                    <label htmlFor="ms-rim-int">{vi ? 'Cường độ tách nền' : 'Rim intensity'}</label>
                    <span className={`font-mono font-semibold ${telemetry.rimOk ? 'text-emerald-300' : 'text-amber-300'}`}>
                      {rimIntensity}%
                    </span>
                  </div>
                  <input
                    id="ms-rim-int"
                    type="range"
                    min={10}
                    max={100}
                    step={5}
                    value={rimIntensity}
                    onChange={(e) => setRimIntensity(Number(e.target.value))}
                    className="w-full cursor-pointer"
                  />
                </div>
              )}
            </div>
          </div>

          <div
            className={`rounded-xl p-3 text-xs leading-relaxed border ${
              telemetry.lightingReady
                ? 'bg-emerald-950/40 border-emerald-400/30 text-emerald-200'
                : 'bg-[#161f29] border-white/10 text-slate-300'
            }`}
          >
            {vi ? telemetry.lightingHintVi : telemetry.lightingHintEn}
          </div>
        </div>
      );
    }

    if (activeStep === 2) {
      const kelvinPresets = [
        { k: 3200, label: vi ? '3200K Ấm' : '3200K Warm' },
        { k: 5400, label: vi ? '5400K Chuẩn' : '5400K Studio' },
        { k: 6500, label: vi ? '6500K Lạnh' : '6500K Cool' },
      ];
      const framingOptions: { id: FramingMode; labelVi: string; labelEn: string; noteVi: string; noteEn: string }[] = [
        {
          id: 'medium',
          labelVi: 'Trung cảnh',
          labelEn: 'Medium Shot',
          noteVi: 'Chuẩn phỏng vấn & bản tin',
          noteEn: 'Broadcast interview standard',
        },
        {
          id: 'closeup',
          labelVi: 'Cận cảnh',
          labelEn: 'Close-Up',
          noteVi: 'Nhấn mạnh biểu cảm chủ thể',
          noteEn: 'Highlights presenter expression',
        },
        {
          id: 'wide',
          labelVi: 'Toàn cảnh',
          labelEn: 'Wide Shot',
          noteVi: 'Hơi xa — dễ lộ chân đèn',
          noteEn: 'Too wide — shows light stands',
        },
      ];

      return (
        <div className="space-y-4">
          <p className="text-sm text-slate-200 leading-relaxed">
            {vi
              ? 'Cân bằng nhiệt độ màu trắng chuẩn (4800K–5800K) và chọn khung hình phát sóng gọn gàng.'
              : 'Dial neutral broadcast white balance (4800K–5800K) and set camera framing cleanly.'}
          </p>

          {/* Kelvin slider + quick chips */}
          <div className="space-y-2">
            <div className="flex items-center justify-between text-xs">
              <label htmlFor="ms-kelvin" className="font-semibold text-slate-200 flex items-center gap-1.5">
                <SunMedium size={14} className="text-amber-300" />
                {vi ? 'Nhiệt độ màu (Kelvin)' : 'Color Temperature (Kelvin)'}
              </label>
              <span className={`font-mono font-bold ${telemetry.kelvinOk ? 'text-emerald-300' : 'text-amber-300'}`}>
                {kelvin}K
              </span>
            </div>
            <input
              id="ms-kelvin"
              type="range"
              min={3200}
              max={6500}
              step={100}
              value={kelvin}
              onChange={(e) => setKelvin(Number(e.target.value))}
              className="w-full cursor-pointer"
            />
            <div className="grid grid-cols-3 gap-1.5">
              {kelvinPresets.map((p) => (
                <button
                  key={p.k}
                  type="button"
                  onClick={() => setKelvin(p.k)}
                  className={`min-h-[36px] px-2 rounded-full text-xs font-semibold border ${
                    Math.abs(kelvin - p.k) <= 150
                      ? 'bg-[#0f766e] border-transparent text-white'
                      : 'bg-[#161f29] border-white/10 text-slate-300 hover:bg-[#2a3746]'
                  }`}
                >
                  {p.label}
                </button>
              ))}
            </div>
          </div>

          {/* Framing pills */}
          <div className="space-y-2">
            <div className="text-xs font-semibold text-slate-200 flex items-center gap-1.5">
              <Video size={14} className="text-fuchsia-300" />
              {vi ? 'Góc máy trên ray Dolly' : 'Dolly Camera Framing'}
            </div>
            <div className="space-y-1.5">
              {framingOptions.map((opt) => {
                const selected = framing === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    aria-pressed={selected}
                    onClick={() => {
                      setFraming(opt.id);
                      selectCameraPreset('camera_pov');
                    }}
                    className={`w-full min-h-[44px] px-3.5 py-2 rounded-xl border text-left flex items-center justify-between gap-2 ${
                      selected
                        ? 'bg-[#0f766e]/25 border-teal-400/70 text-white'
                        : 'bg-[#161f29] border-white/10 text-slate-300 hover:bg-[#2a3746]'
                    }`}
                  >
                    <span className="text-xs font-semibold">{vi ? opt.labelVi : opt.labelEn}</span>
                    <span className="text-[11px] text-slate-400">{vi ? opt.noteVi : opt.noteEn}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <div
            className={`rounded-xl p-3 text-xs border ${
              telemetry.colorFrameReady
                ? 'bg-emerald-950/40 border-emerald-400/30 text-emerald-200'
                : 'bg-[#161f29] border-white/10 text-slate-300'
            }`}
          >
            {telemetry.colorFrameReady
              ? vi
                ? 'Màu sắc trung thực & bố cục chuẩn — sẵn sàng chạy máy quay thử!'
                : 'Neutral white balance & clean broadcast framing — ready for test roll!'
              : !telemetry.kelvinOk
                ? vi
                  ? 'Chỉnh nhiệt độ màu về vùng trắng chuẩn 4800K–5800K để da mặt tự nhiên.'
                  : 'Adjust Kelvin into 4800K–5800K for natural skin tones.'
                : vi
                  ? 'Chọn Trung cảnh hoặc Cận cảnh để loại chân đèn khỏi khung hình phát sóng.'
                  : 'Choose Medium Shot or Close-Up so light stands stay out of frame.'}
          </div>
        </div>
      );
    }

    // Step 4: Test Recording Roll & Reflection
    return (
      <div className="space-y-3.5">
        <p className="text-sm text-slate-200 leading-relaxed">
          {vi
            ? 'Bấm chạy máy quay thử để kiểm tra cảnh quay trực tiếp từ ống kính chính và hoàn thành phiên thực hành.'
            : 'Run a live test roll from the main cinema camera to verify broadcast readiness and save your reflection.'}
        </p>

        <button
          type="button"
          onClick={handleStartTestRoll}
          disabled={isRecording}
          className="w-full min-h-[44px] px-4 py-2.5 rounded-full bg-[#0f766e] hover:bg-[#14897f] disabled:opacity-60 text-white text-sm font-semibold inline-flex items-center justify-center gap-2"
        >
          <Play size={16} />
          {isRecording
            ? vi
              ? `Đang quay thử... ${recordProgress}%`
              : `Recording test roll... ${recordProgress}%`
            : vi
              ? 'Chạy máy quay thử'
              : 'Run Test Roll'}
        </button>

        {testFeedback && (
          <div
            className={`rounded-xl p-3 text-xs leading-relaxed border space-y-2 ${
              testResult === 'passed'
                ? 'bg-emerald-950/40 border-emerald-400/35 text-emerald-200'
                : 'bg-amber-950/35 border-amber-400/35 text-amber-200'
            }`}
          >
            <div className="flex items-start gap-2">
              {testResult === 'passed' ? (
                <CheckCircle2 size={16} className="shrink-0 mt-0.5 text-emerald-300" />
              ) : (
                <AlertTriangle size={16} className="shrink-0 mt-0.5 text-amber-300" />
              )}
              <span>{testFeedback}</span>
            </div>
            {testResult === 'failed' && (
              <div className="flex flex-wrap gap-2 pt-1">
                {!telemetry.lightingReady && (
                  <button
                    type="button"
                    onClick={() => setActiveStep(1)}
                    className="min-h-[34px] px-3 rounded-full bg-[#202b38] hover:bg-[#2a3746] text-xs font-semibold text-white border border-white/10"
                  >
                    {vi ? 'Sửa đèn (Bước 2)' : 'Fix Lights (Step 2)'}
                  </button>
                )}
                {!telemetry.colorFrameReady && (
                  <button
                    type="button"
                    onClick={() => setActiveStep(2)}
                    className="min-h-[34px] px-3 rounded-full bg-[#202b38] hover:bg-[#2a3746] text-xs font-semibold text-white border border-white/10"
                  >
                    {vi ? 'Sửa màu & góc (Bước 3)' : 'Fix Color/Frame (Step 3)'}
                  </button>
                )}
              </div>
            )}
          </div>
        )}

        {testResult === 'passed' && (
          <form onSubmit={handleCompleteSubmit} className="space-y-2.5 pt-1 border-t border-white/10">
            <label htmlFor="ms-reflection" className="text-xs font-semibold text-teal-300 flex items-center gap-1.5">
              <Sparkles size={14} />
              {vi ? 'Phản tư nghề nghiệp ngắn (tùy chọn)' : 'Short Career Reflection (optional)'}
            </label>
            <textarea
              id="ms-reflection"
              rows={2}
              value={reflectionText}
              onChange={(e) => setReflectionText(e.target.value)}
              placeholder={
                vi
                  ? 'Em cảm thấy thế nào khi tự cân chỉnh ánh sáng 3 điểm và góc máy phim trường?'
                  : 'What stood out to you while balancing 3-point lighting and camera framing?'
              }
              className="w-full rounded-xl bg-[#121820] border border-white/10 p-2.5 text-xs text-white placeholder:text-slate-500"
            />
            {(webglError || contextLost) && (
              <p className="text-[11px] text-amber-300">
                {contextLost && !webglError
                  ? vi
                    ? 'Khung 3D đang gián đoạn — vui lòng tải lại khung 3D trước khi ghi nhận hoàn thành.'
                    : '3D WebGL context was lost — please restore the 3D view before recording completion.'
                  : vi
                    ? 'Chế độ không có WebGL 3D — không ghi nhận hoàn thành phòng 3D.'
                    : 'Non-WebGL mode active — 3D completion is not recorded.'}
              </p>
            )}
            <button
              type="submit"
              disabled={webglError || contextLost}
              className="w-full min-h-[44px] px-4 rounded-full bg-emerald-600 hover:bg-emerald-500 disabled:opacity-40 text-white text-sm font-semibold"
            >
              {completed3D
                ? vi
                  ? 'Đã hoàn thành & lưu hồ sơ ✓'
                  : 'Completed & Saved ✓'
                : vi
                  ? 'Xác nhận hoàn thành phòng 3D'
                  : 'Complete 3D Studio'}
            </button>
            {reflectionSaved && (
              <p className="text-[11px] text-emerald-300">
                {vi ? 'Đã lưu phản tư (tách biệt với điểm RIASEC).' : 'Reflection saved (separate from RIASEC scores).'}
              </p>
            )}
          </form>
        )}
      </div>
    );
  };

  // Collapsible extra details (hidden by default for zero clutter!)
  const extraDetails = (
    <div className="space-y-2 text-xs text-slate-300">
      <div>
        <strong className="text-slate-100">{vi ? 'Mục tiêu phát sóng:' : 'Broadcast Targets:'}</strong>{' '}
        {vi
          ? 'Độ sáng -0.3 đến +0.5 EV · Tương phản 1.8–3.2:1 · Key góc 30°–50° · Rim 35%–75% · Màu 4800K–5800K · Trung/Cận cảnh.'
          : 'Exposure -0.3 to +0.5 EV · Contrast 1.8–3.2:1 · Key 30°–50° · Rim 35%–75% · 4800K–5800K · Medium/Close-Up.'}
      </div>
      <div>
        <strong className="text-slate-100">{vi ? 'Mẹo nhanh:' : 'Quick Tip:'}</strong>{' '}
        {vi
          ? 'Thử Key 80% (40°), Fill 45%, Rim 55%, 5400K và khung Trung cảnh.'
          : 'Try Key 80% (40°), Fill 45%, Rim 55%, 5400K, and Medium Shot.'}
      </div>
    </div>
  );

  // Non-WebGL accessible fallback (never marks 3D completed)
  const webglFallback = (
    <div className="p-6 max-w-xl mx-auto space-y-4">
      <div className="rounded-2xl bg-[#202b38] border border-amber-400/30 p-4 space-y-2">
        <div className="flex items-center gap-2 text-amber-300 font-semibold text-sm">
          <AlertTriangle size={18} />
          <span>
            {vi
              ? 'Chế độ thay thế không dùng WebGL 3D (không đánh dấu hoàn thành 3D)'
              : 'Non-WebGL Accessible Fallback (3D completion not recorded)'}
          </span>
        </div>
        <p className="text-xs text-slate-300 leading-relaxed">
          {vi
            ? 'Trình duyệt không khởi tạo được khung 3D WebGL. Em vẫn có thể thực hành chỉnh đèn Key/Fill/Rim, nhiệt độ màu Kelvin và góc máy ở bảng bên phải để xem sơ đồ thông số phát sóng.'
            : 'WebGL 3D is unavailable on this device. You can still adjust Key/Fill/Rim lights, Kelvin white balance, and framing in the right panel to inspect broadcast telemetry.'}
        </p>
      </div>
      <div className="grid grid-cols-3 gap-3 text-center">
        <div className="rounded-xl bg-[#19222c] border border-white/10 p-3">
          <div className="text-[11px] text-slate-400">Key Light</div>
          <div className="text-base font-bold text-white font-mono">
            {keyIntensity}% · {keyAngle}°
          </div>
        </div>
        <div className="rounded-xl bg-[#19222c] border border-white/10 p-3">
          <div className="text-[11px] text-slate-400">Fill Light</div>
          <div className="text-base font-bold text-white font-mono">{fillIntensity}%</div>
        </div>
        <div className="rounded-xl bg-[#19222c] border border-white/10 p-3">
          <div className="text-[11px] text-slate-400">Rim Light</div>
          <div className="text-base font-bold text-white font-mono">{rimEnabled ? `${rimIntensity}%` : 'OFF'}</div>
        </div>
      </div>
    </div>
  );

  return (
    <LabWorkspaceLayout
      title={vi ? 'Phim trường & Ánh sáng Studio 3D' : 'Film Studio & 3-Point Lighting'}
      subtitle={
        vi
          ? 'Thiết lập ánh sáng 3 điểm (Key, Fill, Rim), cân bằng nhiệt độ màu Kelvin và chọn khung hình máy quay chuẩn phát sóng.'
          : 'Configure 3-point lighting (Key, Fill, Rim), Kelvin white balance, and dolly framing for broadcast-ready shots.'
      }
      accentColor="#e879f9"
      icon={<Clapperboard size={20} />}
      steps={steps}
      activeStepIndex={activeStep}
      onSelectStep={setActiveStep}
      metrics={metrics}
      cameraPresets={cameraPresets}
      activeCamera={activeCamera}
      onSelectCamera={selectCameraPreset}
      assumptions={
        vi
          ? 'Mô hình giáo dục mô phỏng độ sáng EV, tỷ lệ tương phản Key:Fill và nhiệt độ màu 3200K–6500K theo quan hệ định tính trực quan để làm quen bố trí ánh sáng 3 điểm.'
          : 'Educational lighting model approximating Exposure EV, Key:Fill contrast ratio, and 3200K–6500K color temperature for learning 3-point studio setups.'
      }
      safetyNote={
        vi
          ? 'Phim trường thực tế cần tuân thủ an toàn chân đèn (túi cát đối trọng), tản nhiệt đèn công suất cao và đi gọn dây nguồn chống vấp ngã.'
          : 'Real film sets require sandbagged light stands, high-wattage lamp heat precautions, and taped power cables.'
      }
      extraDetails={extraDetails}
      extraDetailsLabel={vi ? 'Mục tiêu chuẩn & Gợi ý' : 'Targets & Tips'}
      webglFallback={webglFallback}
      useFallback={webglError}
      webglLost={contextLost}
      onRecoverWebgl={() => {
        setContextLost(false);
        setSceneKey((k) => k + 1);
      }}
      onReset={handleReset}
      onClose={onClose}
      viewportRef={mountRef}
      stepContent={renderStepContent()}
    />
  );
};

export default MediaStudioSimulation3D;
