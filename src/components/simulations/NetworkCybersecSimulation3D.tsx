import React, { useEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import {
  AlertTriangle,
  CheckCircle2,
  Shield,
  ShieldAlert,
  ShieldCheck,
} from 'lucide-react';
import { beveledBox } from './labGeometry';
import { createLabStudio } from './labStudio';
import {
  LabWorkspaceLayout,
  type LabCameraPreset,
  type LabLegendItem,
  type LabMetricPill,
  type LabStepItem,
} from './LabWorkspaceLayout';
import { useLanguage } from '../../i18n/LanguageContext';

export interface NetworkLabCompletionPayload {
  labId: string;
  completedAt: string;
  summary: string;
  reflection?: string;
  metrics?: Record<string, string | number | boolean>;
}

export interface NetworkCybersecSimulation3DProps {
  onClose: () => void;
  onComplete?: (payload?: NetworkLabCompletionPayload) => void;
}

type RackId = 'rack1' | 'rack2' | 'rack3';
type IsolatedVlan = 'none' | 'vlan10' | 'vlan20' | 'vlan30';
type CameraId = 'overview' | 'racks' | 'firewall' | 'monitor';

interface RackSpec {
  id: RackId;
  vlan: 'vlan10' | 'vlan20' | 'vlan30';
  x: number;
  z: number;
  labelVi: string;
  labelEn: string;
  roleVi: string;
  roleEn: string;
  isAttackSource: boolean;
}

const RACKS: RackSpec[] = [
  {
    id: 'rack1',
    vlan: 'vlan10',
    x: -2.85,
    z: -1.35,
    labelVi: 'Rack 01 · VLAN 10',
    labelEn: 'Rack 01 · VLAN 10',
    roleVi: 'Máy chủ Web & Ứng dụng học sinh (Lưu lượng sạch)',
    roleEn: 'Web & Student App Servers (Clean traffic)',
    isAttackSource: false,
  },
  {
    id: 'rack2',
    vlan: 'vlan20',
    x: 0.0,
    z: -1.7,
    labelVi: 'Rack 02 · VLAN 20',
    labelEn: 'Rack 02 · VLAN 20',
    roleVi: 'Cơ sở dữ liệu nội bộ (Truy vấn ổn định)',
    roleEn: 'Core Internal Database (Steady queries)',
    isAttackSource: false,
  },
  {
    id: 'rack3',
    vlan: 'vlan30',
    x: 2.85,
    z: -1.35,
    labelVi: 'Rack 03 · VLAN 30',
    labelEn: 'Rack 03 · VLAN 30',
    roleVi: 'Mạng Khách & Thiết bị IoT (Phát sinh quét cổng & DDoS!)',
    roleEn: 'Guest & IoT Segment (Origin of port-scan & DDoS flood!)',
    isAttackSource: true,
  },
];

function drawSocMonitorCanvas(
  ctx: CanvasRenderingContext2D,
  latencyMs: number,
  cpuPct: number,
  anomalyRate: number,
  mitigated: boolean,
  outage: boolean
) {
  ctx.fillStyle = '#07111e';
  ctx.fillRect(0, 0, 512, 192);
  ctx.strokeStyle = outage ? '#f59e0b' : mitigated ? '#10b981' : '#ef4444';
  ctx.lineWidth = 4;
  ctx.strokeRect(5, 5, 502, 182);

  ctx.fillStyle = outage ? '#b45309' : mitigated ? '#047857' : '#b91c1c';
  ctx.fillRect(20, 18, 250, 32);
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 16px sans-serif';
  ctx.fillText(
    outage
      ? 'WARNING: CORE VLAN DOWN'
      : mitigated
        ? 'SOC STATUS: PROTECTED'
        : 'SOC ALERT: VLAN 30 FLOOD',
    30,
    40
  );

  ctx.fillStyle = '#cbd5e1';
  ctx.font = 'bold 15px monospace';
  ctx.fillText(`LAT ${latencyMs}ms  CPU ${cpuPct}%  BAD ${anomalyRate}/s`, 20, 74);

  for (let i = 0; i < 24; i++) {
    const spike = !mitigated && i > 13;
    const h = spike
      ? 55 + ((i * 23 + latencyMs) % 45)
      : Math.max(12, Math.round((cpuPct / 100) * 52) + ((i * 11) % 14));
    ctx.fillStyle = spike ? '#ef4444' : mitigated ? '#2dd4bf' : '#38bdf8';
    ctx.fillRect(22 + i * 19, 174 - h, 12, h);
  }
}

export const NetworkCybersecSimulation3D: React.FC<NetworkCybersecSimulation3DProps> = ({
  onClose,
  onComplete,
}) => {
  const { language } = useLanguage();
  const vi = language === 'vi';
  const mountRef = useRef<HTMLDivElement>(null);

  const [webglError, setWebglError] = useState(false);
  const [contextLost, setContextLost] = useState(false);
  const [activeStep, setActiveStep] = useState(0);
  const [cameraPreset, setCameraPreset] = useState<CameraId>('overview');

  // SOC incident state (starts under active DDoS / port-scan burst from Rack 03 VLAN 30)
  const [selectedRack, setSelectedRack] = useState<RackId>('rack1');
  const [tracedSource, setTracedSource] = useState(false);
  const [rateLimitOn, setRateLimitOn] = useState(false);
  const [strictAclOn, setStrictAclOn] = useState(false);
  const [isolatedVlan, setIsolatedVlan] = useState<IsolatedVlan>('none');
  const [completed3D, setCompleted3D] = useState(false);
  const [reflectionText, setReflectionText] = useState('');
  const [reflectionSaved, setReflectionSaved] = useState(false);

  // Derived network telemetry
  const telemetry = useMemo(() => {
    const wrongIsolation = isolatedVlan === 'vlan10' || isolatedVlan === 'vlan20';
    const rightIsolation = isolatedVlan === 'vlan30';

    let anomalyRate = 820;
    if (rateLimitOn) anomalyRate = Math.round(anomalyRate * 0.42);
    if (strictAclOn) anomalyRate = Math.round(anomalyRate * 0.55);
    if (rightIsolation) anomalyRate = 0;

    const latencyMs = rightIsolation
      ? rateLimitOn && strictAclOn
        ? 16
        : 26
      : Math.round(28 + anomalyRate * 0.27);

    const cpuPct = rightIsolation
      ? rateLimitOn
        ? 26
        : 34
      : Math.min(98, Math.round(28 + anomalyRate * 0.082));

    const servicesOnline = !wrongIsolation;
    const threatContained =
      rightIsolation && rateLimitOn && strictAclOn && servicesOnline && latencyMs <= 35 && cpuPct <= 40;

    return {
      anomalyRate,
      latencyMs,
      cpuPct,
      wrongIsolation,
      rightIsolation,
      servicesOnline,
      threatContained,
    };
  }, [isolatedVlan, rateLimitOn, strictAclOn]);

  const liveRef = useRef({
    selectedRack,
    isolatedVlan,
    rateLimitOn,
    strictAclOn,
    latencyMs: 248,
    cpuPct: 94,
    anomalyRate: 820,
    threatContained: false,
    wrongIsolation: false,
  });
  liveRef.current = {
    selectedRack,
    isolatedVlan,
    rateLimitOn,
    strictAclOn,
    latencyMs: telemetry.latencyMs,
    cpuPct: telemetry.cpuPct,
    anomalyRate: telemetry.anomalyRate,
    threatContained: telemetry.threatContained,
    wrongIsolation: telemetry.wrongIsolation,
  };

  // Camera orbit refs (framed cleanly so top of SOC wall monitor is never cropped)
  const targetOrbitRef = useRef({ theta: 0.42, phi: 1.12, radius: 11.4, lookX: 0, lookY: 2.25, lookZ: -0.45 });
  const currentOrbitRef = useRef({ theta: 0.42, phi: 1.12, radius: 11.4, lookX: 0, lookY: 2.25, lookZ: -0.45 });
  const draggingRef = useRef(false);
  const pointerDownPosRef = useRef({ x: 0, y: 0 });
  const prevPointerRef = useRef({ x: 0, y: 0 });
  const pinchDistRef = useRef<number | null>(null);

  const applyCamera = (id: string) => {
    const preset = id as CameraId;
    setCameraPreset(preset);
    if (preset === 'overview') {
      targetOrbitRef.current = { theta: 0.42, phi: 1.12, radius: 11.4, lookX: 0, lookY: 2.25, lookZ: -0.45 };
    } else if (preset === 'racks') {
      targetOrbitRef.current = { theta: -0.25, phi: 1.12, radius: 7.4, lookX: 0.4, lookY: 1.65, lookZ: -1.4 };
    } else if (preset === 'firewall') {
      targetOrbitRef.current = { theta: 0.25, phi: 1.0, radius: 5.8, lookX: 0, lookY: 1.0, lookZ: 1.35 };
    } else {
      targetOrbitRef.current = { theta: 0.0, phi: 1.38, radius: 7.2, lookX: 0, lookY: 3.9, lookZ: -2.0 };
    }
  };

  useEffect(() => {
    if (!mountRef.current) return;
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
      renderer.shadowMap.enabled = true;
      renderer.shadowMap.type = THREE.PCFSoftShadowMap;
      container.appendChild(renderer.domElement);
    } catch {
      setWebglError(true);
      return;
    }

    const dom = renderer.domElement;
    const handleLost = (e: Event) => {
      e.preventDefault();
      setContextLost(true);
    };
    const handleRestored = () => setContextLost(false);
    dom.addEventListener('webglcontextlost', handleLost);
    dom.addEventListener('webglcontextrestored', handleRestored);

    scene.add(new THREE.AmbientLight(0xcbe8ff, 0.34));
    const keyLight = new THREE.DirectionalLight(0xf8fafc, 2.1);
    keyLight.position.set(6, 11, 8);
    keyLight.castShadow = true;
    scene.add(keyLight);

    const alertPointLight = new THREE.PointLight(0xef4444, 2.8, 10);
    alertPointLight.position.set(2.8, 2.3, 0.6);
    scene.add(alertPointLight);

    const root = new THREE.Group();
    scene.add(root);

    const rackMat = new THREE.MeshStandardMaterial({ color: 0x1b2432, roughness: 0.38, metalness: 0.72 });
    const steelMat = new THREE.MeshStandardMaterial({ color: 0x94a3b8, roughness: 0.28, metalness: 0.85 });
    const darkFaceMat = new THREE.MeshStandardMaterial({ color: 0x0d1420, roughness: 0.52, metalness: 0.4 });
    const bladeMat = new THREE.MeshStandardMaterial({ color: 0x283548, roughness: 0.34, metalness: 0.72 });

    // Raised SOC Data Center Floor Tile Grid
    const grid = new THREE.GridHelper(26, 26, 0x22d3ee, 0x1b334a);
    grid.position.y = -0.01;
    root.add(grid);

    // 3 Clickable 42U Server Racks
    const clickableMeshes: THREE.Object3D[] = [];
    const rackRefs: Record<
      RackId,
      { ledMat: THREE.MeshStandardMaterial; ring: THREE.Mesh }
    > = {} as never;

    RACKS.forEach((r) => {
      const g = new THREE.Group();
      g.position.set(r.x, 0, r.z);
      root.add(g);

      const body = new THREE.Mesh(beveledBox(1.45, 3.2, 1.15), rackMat);
      body.position.set(0, 1.6, 0);
      body.castShadow = true;
      body.receiveShadow = true;
      body.userData = { rackId: r.id };
      g.add(body);
      clickableMeshes.push(body);

      const face = new THREE.Mesh(new THREE.BoxGeometry(1.26, 2.9, 0.05), darkFaceMat);
      face.position.set(0, 1.6, 0.57);
      face.userData = { rackId: r.id };
      g.add(face);
      clickableMeshes.push(face);

      const initCol = r.isAttackSource ? 0xef4444 : r.id === 'rack1' ? 0x22d3ee : 0x10b981;
      const ledMat = new THREE.MeshStandardMaterial({
        color: initCol,
        emissive: initCol,
        emissiveIntensity: 2.0,
      });

      for (let u = 0; u < 8; u++) {
        const y = 0.44 + u * 0.33;
        const blade = new THREE.Mesh(new THREE.BoxGeometry(1.16, 0.21, 0.05), bladeMat);
        blade.position.set(0, y, 0.6);
        blade.userData = { rackId: r.id };
        g.add(blade);
        const led = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.05, 0.04), ledMat);
        led.position.set(-0.42, y, 0.63);
        g.add(led);
        const bar = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.03, 0.03), ledMat);
        bar.position.set(0.14, y, 0.63);
        g.add(bar);
      }

      const topStrip = new THREE.Mesh(new THREE.BoxGeometry(1.38, 0.08, 0.12), ledMat);
      topStrip.position.set(0, 3.24, 0.52);
      g.add(topStrip);

      const ring = new THREE.Mesh(
        new THREE.BoxGeometry(1.62, 0.06, 1.32),
        new THREE.MeshBasicMaterial({ color: 0x38bdf8, wireframe: true })
      );
      ring.position.set(0, 0.04, 0);
      ring.visible = r.id === 'rack1';
      g.add(ring);

      rackRefs[r.id] = { ledMat, ring };
    });

    // Center-Front Core Switch + Hardware Firewall Pedestal
    const pedestal = new THREE.Mesh(beveledBox(3.15, 0.85, 1.25), rackMat);
    pedestal.position.set(0, 0.42, 1.45);
    pedestal.castShadow = true;
    pedestal.receiveShadow = true;
    root.add(pedestal);

    const coreSwitch = new THREE.Mesh(beveledBox(1.32, 0.32, 0.9), steelMat);
    coreSwitch.position.set(-0.74, 1.02, 1.45);
    coreSwitch.castShadow = true;
    root.add(coreSwitch);

    const switchLedMat = new THREE.MeshStandardMaterial({
      color: 0xf59e0b,
      emissive: 0xf59e0b,
      emissiveIntensity: 2.2,
    });
    const switchLed = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.06, 0.04), switchLedMat);
    switchLed.position.set(-0.74, 1.05, 1.91);
    root.add(switchLed);

    const firewallUnit = new THREE.Mesh(
      beveledBox(1.32, 0.38, 0.9),
      new THREE.MeshStandardMaterial({ color: 0x0f293a, roughness: 0.26, metalness: 0.78 })
    );
    firewallUnit.position.set(0.75, 1.05, 1.45);
    firewallUnit.castShadow = true;
    root.add(firewallUnit);

    const fwLedMat = new THREE.MeshStandardMaterial({
      color: 0xf97316,
      emissive: 0xf97316,
      emissiveIntensity: 2.2,
    });
    const fwLed = new THREE.Mesh(new THREE.BoxGeometry(1.12, 0.09, 0.05), fwLedMat);
    fwLed.position.set(0.75, 1.12, 1.91);
    root.add(fwLed);

    // Overhead Dynamic Canvas SOC Threat Monitor
    const monCanvas = document.createElement('canvas');
    monCanvas.width = 512;
    monCanvas.height = 192;
    const monCtx = monCanvas.getContext('2d')!;
    drawSocMonitorCanvas(monCtx, 248, 94, 820, false, false);
    const monTex = new THREE.CanvasTexture(monCanvas);
    monTex.colorSpace = THREE.SRGBColorSpace;

    const monFrame = new THREE.Mesh(beveledBox(4.5, 1.72, 0.16), rackMat);
    monFrame.position.set(0, 4.25, -2.05);
    root.add(monFrame);
    const monScreen = new THREE.Mesh(
      new THREE.PlaneGeometry(4.26, 1.48),
      new THREE.MeshBasicMaterial({ map: monTex })
    );
    monScreen.position.set(0, 4.25, -1.96);
    root.add(monScreen);

    // Fiber Conduits & Animated Packet Pulses for each Rack -> Core Switch / Firewall
    const fiberSpecs: {
      rackId: RackId;
      vlan: 'vlan10' | 'vlan20' | 'vlan30';
      curve: THREE.CatmullRomCurve3;
      tubeMat: THREE.MeshStandardMaterial;
      pulseMat: THREE.MeshStandardMaterial;
      pulses: THREE.Mesh[];
    }[] = [];

    const pulseGeo = new THREE.SphereGeometry(0.08, 10, 10);
    const curvePoints: Record<RackId, [number, number, number][]> = {
      rack1: [[-2.85, 2.35, -0.75], [-2.15, 2.85, 0.25], [-0.95, 1.16, 1.35]],
      rack2: [[0.0, 2.35, -1.1], [-0.35, 2.75, 0.2], [-0.55, 1.16, 1.35]],
      rack3: [[2.85, 2.35, -0.75], [2.1, 2.9, 0.25], [0.75, 1.2, 1.35]],
    };

    RACKS.forEach((r) => {
      const col = r.isAttackSource ? 0xef4444 : r.id === 'rack1' ? 0x22d3ee : 0x10b981;
      const curve = new THREE.CatmullRomCurve3(curvePoints[r.id].map(([x, y, z]) => new THREE.Vector3(x, y, z)));
      const tubeMat = new THREE.MeshStandardMaterial({
        color: col,
        emissive: col,
        emissiveIntensity: 0.7,
        transparent: true,
        opacity: 0.65,
      });
      root.add(new THREE.Mesh(new THREE.TubeGeometry(curve, 28, 0.042, 8, false), tubeMat));
      const pulseMat = new THREE.MeshStandardMaterial({
        color: col,
        emissive: col,
        emissiveIntensity: 2.4,
      });
      const count = r.isAttackSource ? 9 : 4;
      const pulses: THREE.Mesh[] = [];
      for (let i = 0; i < count; i++) {
        const pm = new THREE.Mesh(pulseGeo, pulseMat);
        root.add(pm);
        pulses.push(pm);
      }
      fiberSpecs.push({ rackId: r.id, vlan: r.vlan, curve, tubeMat, pulseMat, pulses });
    });

    // Shared studio setup (reuses labStudio.ts, hides semiconductor bench props)
    const studio = createLabStudio(scene, renderer, camera, container, 'semiconductor');
    const studioEnv = scene.getObjectByName('studio-environment');
    if (studioEnv) {
      studioEnv.children.forEach((child, idx) => {
        if (idx === 0) child.position.y = -0.03;
        else child.visible = false;
      });
    }

    // Raycast click to inspect racks directly in 3D
    const raycaster = new THREE.Raycaster();
    const pointerNdc = new THREE.Vector2();
    const pickRack = (cx: number, cy: number) => {
      const rect = dom.getBoundingClientRect();
      pointerNdc.x = ((cx - rect.left) / rect.width) * 2 - 1;
      pointerNdc.y = -((cy - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(pointerNdc, camera);
      const hits = raycaster.intersectObjects(clickableMeshes, false);
      if (!hits.length) return;
      const rid = hits[0].object.userData?.rackId as RackId | undefined;
      if (rid) {
        setSelectedRack(rid);
        if (rid === 'rack3') setTracedSource(true);
      }
    };

    const onPointerDown = (e: PointerEvent) => {
      draggingRef.current = true;
      pointerDownPosRef.current = { x: e.clientX, y: e.clientY };
      prevPointerRef.current = { x: e.clientX, y: e.clientY };
    };
    const onPointerMove = (e: PointerEvent) => {
      if (!draggingRef.current) return;
      const dx = e.clientX - prevPointerRef.current.x;
      const dy = e.clientY - prevPointerRef.current.y;
      prevPointerRef.current = { x: e.clientX, y: e.clientY };
      targetOrbitRef.current.theta -= dx * 0.008;
      targetOrbitRef.current.phi = Math.max(0.35, Math.min(1.42, targetOrbitRef.current.phi - dy * 0.007));
    };
    const onPointerUp = (e: PointerEvent) => {
      if (!draggingRef.current) return;
      draggingRef.current = false;
      if (Math.hypot(e.clientX - pointerDownPosRef.current.x, e.clientY - pointerDownPosRef.current.y) < 6) {
        pickRack(e.clientX, e.clientY);
      }
    };
    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      targetOrbitRef.current.radius = Math.max(5.0, Math.min(15.5, targetOrbitRef.current.radius + e.deltaY * 0.01));
    };
    const onTouchStart = (e: TouchEvent) => {
      if (e.touches.length === 2) {
        pinchDistRef.current = Math.hypot(
          e.touches[0].clientX - e.touches[1].clientX,
          e.touches[0].clientY - e.touches[1].clientY
        );
      }
    };
    const onTouchMove = (e: TouchEvent) => {
      if (e.touches.length === 2 && pinchDistRef.current !== null) {
        const d = Math.hypot(
          e.touches[0].clientX - e.touches[1].clientX,
          e.touches[0].clientY - e.touches[1].clientY
        );
        const delta = pinchDistRef.current - d;
        pinchDistRef.current = d;
        targetOrbitRef.current.radius = Math.max(5.0, Math.min(15.5, targetOrbitRef.current.radius + delta * 0.025));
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
    let lastMonKey = '';
    const t0 = performance.now();
    const animate = () => {
      animId = requestAnimationFrame(animate);
      if (document.hidden) return;
      const elapsed = (performance.now() - t0) * 0.001;
      const live = liveRef.current;

      // Smooth orbit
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
        cur.lookZ + cur.radius * Math.sin(cur.phi) * Math.cos(cur.theta)
      );
      camera.lookAt(cur.lookX, cur.lookY, cur.lookZ);

      // Update monitor canvas only when telemetry changes
      const monKey = `${live.latencyMs}|${live.cpuPct}|${live.anomalyRate}|${live.threatContained}|${live.wrongIsolation}`;
      if (monKey !== lastMonKey) {
        lastMonKey = monKey;
        drawSocMonitorCanvas(monCtx, live.latencyMs, live.cpuPct, live.anomalyRate, live.threatContained, live.wrongIsolation);
        monTex.needsUpdate = true;
      }

      // Update racks & selection ring
      RACKS.forEach((r) => {
        const ref = rackRefs[r.id];
        ref.ring.visible = live.selectedRack === r.id;
        const isIsolated = live.isolatedVlan === r.vlan;
        if (isIsolated) {
          ref.ledMat.color.setHex(0x64748b);
          ref.ledMat.emissive.setHex(0x475569);
          ref.ledMat.emissiveIntensity = 0.35;
        } else if (r.isAttackSource) {
          ref.ledMat.color.setHex(0xef4444);
          ref.ledMat.emissive.setHex(0xef4444);
          ref.ledMat.emissiveIntensity = 1.6 + Math.sin(elapsed * 9) * 0.9;
        } else {
          const baseCol = r.id === 'rack1' ? 0x22d3ee : 0x10b981;
          ref.ledMat.color.setHex(baseCol);
          ref.ledMat.emissive.setHex(baseCol);
          ref.ledMat.emissiveIntensity = 1.5 + Math.sin(elapsed * 3) * 0.3;
        }
      });

      // Switch & Firewall LEDs
      const swColor = live.wrongIsolation ? 0xf59e0b : live.threatContained ? 0x10b981 : 0xef4444;
      switchLedMat.color.setHex(swColor);
      switchLedMat.emissive.setHex(swColor);
      const fwColor = live.threatContained ? 0x2dd4bf : live.rateLimitOn || live.strictAclOn ? 0xf59e0b : 0xef4444;
      fwLedMat.color.setHex(fwColor);
      fwLedMat.emissive.setHex(fwColor);
      alertPointLight.color.setHex(live.threatContained ? 0x14b8a6 : 0xef4444);
      alertPointLight.intensity = live.threatContained ? 1.4 : 2.5 + Math.sin(elapsed * 8) * 0.8;

      // Fiber traffic pulses
      fiberSpecs.forEach((f) => {
        const isolated = live.isolatedVlan === f.vlan;
        const isAttack = f.rackId === 'rack3';
        f.tubeMat.opacity = isolated ? 0.16 : 0.7;
        const speed = isAttack
          ? live.rateLimitOn
            ? 0.42
            : 1.15
          : 0.35;
        f.pulses.forEach((p, idx) => {
          p.visible = !isolated && (!isAttack || live.anomalyRate > 0);
          if (p.visible) {
            const u = (elapsed * speed + idx / f.pulses.length) % 1;
            p.position.copy(f.curve.getPointAt(u));
          }
        });
      });

      studio.render();
    };
    animate();

    return () => {
      cancelAnimationFrame(animId);
      dom.removeEventListener('webglcontextlost', handleLost);
      dom.removeEventListener('webglcontextrestored', handleRestored);
      dom.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
      dom.removeEventListener('wheel', onWheel);
      dom.removeEventListener('touchstart', onTouchStart);
      dom.removeEventListener('touchmove', onTouchMove);
      dom.removeEventListener('touchend', onTouchEnd);
      if (dom.parentNode === container) container.removeChild(dom);
      monTex.dispose();
      studio.dispose();
      renderer.dispose();
    };
  }, []);

  const handleSelectRack = (rid: RackId) => {
    setSelectedRack(rid);
    if (rid === 'rack3') setTracedSource(true);
  };

  const handleReset = () => {
    setActiveStep(0);
    setSelectedRack('rack1');
    setTracedSource(false);
    setRateLimitOn(false);
    setStrictAclOn(false);
    setIsolatedVlan('none');
    setCompleted3D(false);
    setReflectionSaved(false);
    applyCamera('overview');
  };

  const handleFinish = (e?: React.FormEvent) => {
    e?.preventDefault();
    if (webglError || contextLost || !telemetry.threatContained) return;
    setCompleted3D(true);
    if (reflectionText.trim()) setReflectionSaved(true);
    onComplete?.({
      labId: 'network_cybersec',
      completedAt: new Date().toISOString(),
      summary: vi
        ? `Đã truy vết & cách ly sự cố VLAN 30, bật Rate-Limit & ACL: độ trễ giảm xuống ${telemetry.latencyMs} ms, CPU Switch ${telemetry.cpuPct}%, dịch vụ Web/DB ổn định.`
        : `Traced & isolated VLAN 30 anomaly with Rate-Limit & ACL: latency ${telemetry.latencyMs} ms, Switch CPU ${telemetry.cpuPct}%, core Web/DB services online.`,
      reflection: reflectionText.trim() || undefined,
      metrics: {
        latencyMs: telemetry.latencyMs,
        cpuPct: telemetry.cpuPct,
        anomalyRate: telemetry.anomalyRate,
        isolatedVlan,
      },
    });
  };

  const steps: LabStepItem[] = [
    { id: 'observe', shortLabel: vi ? 'Quan sát cảnh báo SOC' : 'Observe SOC Alert', done: activeStep > 0 || tracedSource },
    { id: 'trace', shortLabel: vi ? 'Truy vết VLAN nghi ngờ' : 'Trace Source VLAN', done: tracedSource },
    { id: 'mitigate', shortLabel: vi ? 'Cấu hình tường lửa' : 'Configure Firewall', done: telemetry.threatContained },
    { id: 'verify', shortLabel: vi ? 'Xác nhận & Phản tư' : 'Verify & Reflect', done: completed3D },
  ];

  const metrics: LabMetricPill[] = [
    {
      label: vi ? 'Độ trễ' : 'Latency',
      value: `${telemetry.latencyMs} ms`,
      tone: telemetry.latencyMs <= 35 ? 'ok' : telemetry.latencyMs <= 100 ? 'warn' : 'danger',
    },
    {
      label: 'CPU Switch',
      value: `${telemetry.cpuPct}%`,
      tone: telemetry.cpuPct <= 40 ? 'ok' : telemetry.cpuPct <= 70 ? 'warn' : 'danger',
    },
    {
      label: vi ? 'Gói bất thường' : 'Anomalies',
      value: `${telemetry.anomalyRate}/s`,
      tone: telemetry.anomalyRate === 0 ? 'ok' : telemetry.anomalyRate < 400 ? 'warn' : 'danger',
    },
  ];

  const cameraPresets: LabCameraPreset[] = [
    { id: 'overview', label: vi ? 'Toàn cảnh' : 'Overview' },
    { id: 'racks', label: vi ? 'Tủ Rack' : 'Racks' },
    { id: 'firewall', label: 'Switch & FW' },
    { id: 'monitor', label: vi ? 'Màn hình SOC' : 'SOC Screen' },
  ];

  const legend: LabLegendItem[] = [
    { color: '#22d3ee', label: vi ? 'Lưu lượng sạch' : 'Clean traffic' },
    { color: '#ef4444', label: vi ? 'Luồng tấn công' : 'Anomaly burst' },
    { color: '#2dd4bf', label: vi ? 'Đã bảo vệ' : 'Protected' },
  ];

  const activeRack = RACKS.find((r) => r.id === selectedRack) || RACKS[0];

  const stepContent = (
    <div className="space-y-3.5 text-sm">
      {activeStep === 0 && (
        <>
          <p className="text-slate-200 leading-relaxed">
            {vi
              ? `Trung tâm SOC đang ghi nhận độ trễ mạng ${telemetry.latencyMs} ms và CPU Core Switch ở mức ${telemetry.cpuPct}% (${telemetry.anomalyRate} gói bất thường/s).`
              : `The SOC dashboard currently reports ${telemetry.latencyMs} ms latency and ${telemetry.cpuPct}% Core Switch CPU (${telemetry.anomalyRate} anomalous packets/s).`}
          </p>
          <div className="p-3 rounded-xl bg-rose-500/15 border border-rose-400/35 text-xs text-rose-100 flex items-start gap-2">
            <ShieldAlert className="w-4 h-4 text-rose-300 shrink-0 mt-0.5" />
            <span>
              {vi
                ? 'Hãy quan sát đường cáp quang màu đỏ đang xả luồng gói tin dày đặc vào Core Switch, sau đó chuyển sang Bước 2 để truy vết tủ rack gây lỗi.'
                : 'Observe the crimson fiber stream flooding the Core Switch, then advance to Step 2 to trace which server rack is generating the flood.'}
            </span>
          </div>
        </>
      )}

      {activeStep === 1 && (
        <>
          <p className="text-slate-200 leading-relaxed">
            {vi
              ? 'Chọn từng tủ Rack (trực tiếp trên mô hình 3D hoặc bên dưới) để kiểm tra lưu lượng và tìm đúng VLAN phát sinh quét cổng / DDoS.'
              : 'Inspect each server rack (click directly in 3D or below) to identify which VLAN is emitting the port-scan / DDoS burst.'}
          </p>
          <div className="space-y-2">
            {RACKS.map((r) => {
              const selected = selectedRack === r.id;
              return (
                <button
                  type="button"
                  key={r.id}
                  onClick={() => handleSelectRack(r.id)}
                  className={`w-full p-2.5 rounded-xl border text-left transition text-xs ${
                    selected
                      ? r.isAttackSource
                        ? 'bg-rose-500/20 border-rose-400 text-white'
                        : 'bg-teal-500/15 border-teal-400 text-white'
                      : 'bg-white/5 border-white/10 text-slate-300 hover:bg-white/10'
                  }`}
                >
                  <div className="font-bold flex items-center justify-between">
                    <span>{vi ? r.labelVi : r.labelEn}</span>
                    <span className={r.isAttackSource ? 'text-rose-300 font-mono' : 'text-teal-300 font-mono'}>
                      {r.isAttackSource && isolatedVlan !== 'vlan30' ? '820 req/s ⚠' : '42 req/s'}
                    </span>
                  </div>
                  <div className="text-[11px] text-slate-300 mt-0.5">{vi ? r.roleVi : r.roleEn}</div>
                </button>
              );
            })}
          </div>
          {tracedSource && (
            <div className="p-2.5 rounded-xl bg-emerald-500/15 border border-emerald-400/35 text-xs text-emerald-200 flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              <span>
                {vi
                  ? 'Chính xác! Rack 03 (VLAN 30 — Khách/IoT) là nguồn phát sinh tấn công. Hãy qua Bước 3 để cấu hình tường lửa.'
                  : 'Correct! Rack 03 (VLAN 30 — Guest/IoT) is the anomaly source. Proceed to Step 3 to configure the firewall.'}
              </span>
            </div>
          )}
        </>
      )}

      {activeStep === 2 && (
        <>
          <p className="text-slate-200 leading-relaxed">
            {vi
              ? 'Kích hoạt luật tường lửa phòng thủ và cách ly đúng VLAN 30 mà không làm gián đoạn dịch vụ Web (VLAN 10) hay CSDL (VLAN 20).'
              : 'Activate defensive firewall rules and surgically isolate VLAN 30 without interrupting Web (VLAN 10) or Database (VLAN 20).'}
          </p>

          <div className="space-y-2.5">
            <div className="flex items-center justify-between gap-2 p-2.5 rounded-xl bg-white/5 border border-white/10">
              <div className="text-xs">
                <div className="font-semibold text-white">
                  {vi ? 'Giới hạn tốc độ gói (Rate Limiting)' : 'Traffic Rate Limiting'}
                </div>
                <div className="text-[11px] text-slate-400">
                  {vi ? 'Hãm lưu lượng bất thường tràn vào Switch' : 'Throttles ingress burst hitting Switch'}
                </div>
              </div>
              <button
                type="button"
                role="switch"
                aria-checked={rateLimitOn}
                onClick={() => setRateLimitOn((v) => !v)}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold ${
                  rateLimitOn ? 'bg-teal-400 text-slate-950' : 'bg-slate-800 text-slate-300 border border-white/15'
                }`}
              >
                {rateLimitOn ? (vi ? 'Bật' : 'ON') : vi ? 'Tắt' : 'OFF'}
              </button>
            </div>

            <div className="flex items-center justify-between gap-2 p-2.5 rounded-xl bg-white/5 border border-white/10">
              <div className="text-xs">
                <div className="font-semibold text-white">
                  {vi ? 'Luật lọc quét cổng (Strict ACL)' : 'Port-Scan Filter (Strict ACL)'}
                </div>
                <div className="text-[11px] text-slate-400">
                  {vi ? 'Chặn các gói dò cổng tự động trên Firewall' : 'Drops automated port-scan probes'}
                </div>
              </div>
              <button
                type="button"
                role="switch"
                aria-checked={strictAclOn}
                onClick={() => setStrictAclOn((v) => !v)}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold ${
                  strictAclOn ? 'bg-teal-400 text-slate-950' : 'bg-slate-800 text-slate-300 border border-white/15'
                }`}
              >
                {strictAclOn ? (vi ? 'Bật' : 'ON') : vi ? 'Tắt' : 'OFF'}
              </button>
            </div>

            <div className="space-y-1.5">
              <div className="text-xs font-semibold text-slate-200">
                {vi ? 'Cách ly phân đoạn mạng (VLAN Isolation)' : 'Segment Isolation (VLAN)'}
              </div>
              <div className="grid grid-cols-2 gap-1.5">
                {(
                  [
                    ['none', vi ? 'Không cách ly' : 'None'],
                    ['vlan10', 'VLAN 10 (Web)'],
                    ['vlan20', 'VLAN 20 (DB)'],
                    ['vlan30', 'VLAN 30 (IoT)'],
                  ] as const
                ).map(([val, lbl]) => (
                  <button
                    type="button"
                    key={val}
                    onClick={() => setIsolatedVlan(val)}
                    className={`px-2.5 py-2 rounded-xl border text-xs font-semibold transition ${
                      isolatedVlan === val
                        ? val === 'vlan30'
                          ? 'bg-emerald-500 text-slate-950 border-emerald-400'
                          : val === 'none'
                            ? 'bg-slate-700 text-white border-slate-500'
                            : 'bg-amber-500 text-slate-950 border-amber-400'
                        : 'bg-white/5 text-slate-300 border-white/10 hover:bg-white/10'
                    }`}
                  >
                    {lbl}
                  </button>
                ))}
              </div>
            </div>

            {telemetry.wrongIsolation && (
              <div role="status" className="p-2.5 rounded-xl bg-amber-500/15 border border-amber-400/40 text-xs text-amber-200 flex items-start gap-2">
                <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
                <span>
                  {vi
                    ? 'Cẩn thận! Em đang cách ly nhầm phân đoạn dịch vụ cốt lõi (Web/DB) làm gián đoạn người dùng thật, trong khi nguồn tấn công nằm ở VLAN 30.'
                    : 'Watch out! You isolated a core production service (Web/DB) while the real attack originates from VLAN 30.'}
                </span>
              </div>
            )}
          </div>
        </>
      )}

      {activeStep === 3 && (
        <form onSubmit={handleFinish} className="space-y-3">
          <div className="space-y-1.5 text-xs">
            <div className={`p-2 rounded-lg flex items-center gap-2 ${telemetry.latencyMs <= 35 ? 'bg-emerald-500/15 text-emerald-200' : 'bg-white/5 text-slate-400'}`}>
              <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
              <span>{vi ? `Độ trễ mạng ổn định ≤ 35 ms (hiện tại: ${telemetry.latencyMs} ms)` : `Latency ≤ 35 ms (now: ${telemetry.latencyMs} ms)`}</span>
            </div>
            <div className={`p-2 rounded-lg flex items-center gap-2 ${telemetry.cpuPct <= 40 && telemetry.anomalyRate === 0 ? 'bg-emerald-500/15 text-emerald-200' : 'bg-white/5 text-slate-400'}`}>
              <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
              <span>{vi ? `CPU Switch ≤ 40% & chặn sạch gói xấu (${telemetry.cpuPct}%)` : `Switch CPU ≤ 40% & 0 anomalies (${telemetry.cpuPct}%)`}</span>
            </div>
            <div className={`p-2 rounded-lg flex items-center gap-2 ${telemetry.servicesOnline ? 'bg-emerald-500/15 text-emerald-200' : 'bg-amber-500/15 text-amber-200'}`}>
              <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
              <span>{vi ? 'Dịch vụ Web (VLAN 10) & CSDL (VLAN 20) giữ kết nối' : 'Web (VLAN 10) & DB (VLAN 20) remain online'}</span>
            </div>
          </div>

          <textarea
            rows={3}
            value={reflectionText}
            onChange={(e) => setReflectionText(e.target.value)}
            placeholder={
              vi
                ? 'Phản tư ngắn: Vì sao kỹ sư SOC cần khoanh vùng đúng VLAN thay vì ngắt toàn bộ mạng khi có sự cố?'
                : 'Brief reflection: Why must SOC engineers isolate the exact VLAN rather than shutting down the whole network?'
            }
            className="w-full rounded-xl bg-slate-900/90 border border-white/15 p-2.5 text-xs text-white focus:outline-none focus:border-teal-400"
          />

          <button
            type="submit"
            disabled={!telemetry.threatContained || webglError || contextLost}
            className="w-full py-2.5 px-4 rounded-xl bg-teal-400 hover:bg-teal-300 disabled:bg-slate-800 disabled:text-slate-500 text-slate-950 text-xs font-bold inline-flex items-center justify-center gap-1.5"
          >
            <ShieldCheck className="w-4 h-4" />
            {completed3D
              ? vi ? 'Đã hoàn thành & lưu hồ sơ ✓' : 'Completed & Saved ✓'
              : vi ? 'Hoàn thành & Phản tư' : 'Complete & Reflect'}
          </button>
          {reflectionSaved && (
            <p className="text-[11px] text-emerald-300 text-center">
              {vi ? 'Đã lưu phản tư (tách biệt với điểm RIASEC).' : 'Reflection saved separately from RIASEC scores.'}
            </p>
          )}
        </form>
      )}
    </div>
  );

  const webglFallback = (
    <div role="alert" className="p-5 space-y-3 text-slate-200 max-w-xl mx-auto">
      <div className="flex items-center gap-2 font-bold text-amber-300 text-sm">
        <AlertTriangle className="w-4 h-4 shrink-0" />
        <span>
          {vi
            ? 'Chế độ thay thế không dùng WebGL 3D (không đánh dấu hoàn thành 3D)'
            : 'Non-3D Accessible Fallback Mode (3D completion not recorded)'}
        </span>
      </div>
      <p className="text-xs text-slate-300 leading-relaxed">
        {vi
          ? 'Thiết bị không hỗ trợ WebGL 3D. Em vẫn có thể thực hành truy vết 3 tủ rack VLAN 10/20/30 và bật luật phòng thủ ở bảng bên phải.'
          : 'WebGL 3D is unavailable. You can still inspect VLAN 10/20/30 racks and test firewall rules on the right panel.'}
      </p>
      <div className="grid grid-cols-3 gap-2 text-xs font-mono">
        {RACKS.map((r) => (
          <button
            type="button"
            key={r.id}
            onClick={() => handleSelectRack(r.id)}
            className={`p-2.5 rounded-xl border text-left ${
              r.isAttackSource && isolatedVlan !== 'vlan30'
                ? 'bg-rose-500/20 border-rose-400 text-rose-100'
                : 'bg-slate-900 border-white/15 text-slate-200'
            }`}
          >
            <div className="font-bold">{r.id.toUpperCase()}</div>
            <div className="text-[11px]">{r.vlan.toUpperCase()}</div>
          </button>
        ))}
      </div>
    </div>
  );

  return (
    <LabWorkspaceLayout
      title={vi ? 'An ninh mạng & Vận hành SOC 3D' : 'Network & SOC Operations 3D'}
      subtitle={
        vi
          ? 'Truy vết bất thường lưu lượng trên hệ thống tủ máy chủ 42U, Core Switch và Firewall phòng thủ.'
          : 'Trace anomalous network traffic across 42U server racks, Core Switch, and defensive Firewall.'
      }
      accentColor="#2dd4bf"
      icon={<Shield size={18} />}
      steps={steps}
      activeStepIndex={activeStep}
      onSelectStep={setActiveStep}
      metrics={metrics}
      cameraPresets={cameraPresets}
      activeCamera={cameraPreset}
      onSelectCamera={applyCamera}
      legend={legend}
      assumptions={
        vi
          ? 'Mô hình lưu lượng mạng (ms, %, gói/giây) và cấu trúc 3 phân đoạn VLAN (Web/DB/IoT) được đơn giản hóa nhằm minh họa quy trình ứng cứu sự cố SOC cho học sinh THPT.'
          : 'Network latency (ms), Switch CPU (%), and 3-VLAN topology (Web/DB/IoT) are simplified to illustrate defensive SOC workflows for students.'
      }
      safetyNote={
        vi
          ? 'Mô phỏng kỹ thuật phòng thủ mạng (Defensive Operations) phục vụ hướng nghiệp — KHÔNG hướng dẫn tấn công mạng, khai thác lỗ hổng hay xâm nhập hệ thống thực tế.'
          : 'Defensive network operations education model only — NOT instructions for cyberattacks, exploitation, or unauthorized system access.'
      }
      extraDetails={
        <div className="space-y-1.5 text-xs text-slate-300">
          <div>
            <strong>{vi ? 'Đang chọn:' : 'Selected:'}</strong> {vi ? activeRack.labelVi : activeRack.labelEn}
          </div>
          <p className="text-slate-400">{vi ? activeRack.roleVi : activeRack.roleEn}</p>
        </div>
      }
      extraDetailsLabel={vi ? 'Chi tiết tủ Rack đang chọn' : 'Selected Rack Details'}
      viewportRef={mountRef}
      useFallback={webglError}
      webglFallback={webglFallback}
      webglLost={contextLost}
      onReset={handleReset}
      onClose={onClose}
      stepContent={stepContent}
    />
  );
};

export default NetworkCybersecSimulation3D;
