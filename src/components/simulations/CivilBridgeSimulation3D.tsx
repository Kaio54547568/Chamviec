import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import {
  AlertTriangle,
  CheckCircle2,
  Construction,
  Layers,
  Play,
  Sparkles,
  Truck,
} from 'lucide-react';
import { beveledBox } from './labGeometry';
import { createLabStudio } from './labStudio';
import { LabWorkspaceLayout } from './LabWorkspaceLayout';
import type { LabCameraPreset, LabLegendItem, LabMetricPill, LabStepItem } from './LabWorkspaceLayout';
import { useLanguage } from '../../i18n/LanguageContext';

export interface CivilBridgeCompletionPayload {
  labId: string;
  completedAt: string;
  summary: string;
  reflection?: string;
  metrics?: Record<string, string | number | boolean>;
}

export interface CivilBridgeSimulation3DProps {
  onClose: () => void;
  onComplete?: (payload?: CivilBridgeCompletionPayload) => void;
}

type BridgeSystemId = 'simple_beam' | 'warren_truss' | 'pratt_pier';
type SteelGradeId = 's235' | 's355' | 's460';
type CameraPresetId = 'overview' | 'midspan' | 'truss_side';

interface BridgeSystemSpec {
  id: BridgeSystemId;
  labelVi: string;
  labelEn: string;
  descVi: string;
  descEn: string;
  baseCostB: number; // simulated billion VND
  momentCapacity: number;
  stiffness: number;
  hasCenterPier: boolean;
}

interface SteelGradeSpec {
  id: SteelGradeId;
  labelVi: string;
  labelEn: string;
  noteVi: string;
  noteEn: string;
  yieldFactor: number;
  stiffnessFactor: number;
  costMultiplier: number;
}

const BRIDGE_SYSTEMS: BridgeSystemSpec[] = [
  {
    id: 'simple_beam',
    labelVi: 'Dầm đơn (Hiện trạng)',
    labelEn: 'Simple Beam (Baseline)',
    descVi: 'Chỉ có dầm chữ I, thiếu thanh giàn chéo',
    descEn: 'Flat I-beam girders only, no truss diagonals',
    baseCostB: 4.8,
    momentCapacity: 0.87,
    stiffness: 0.56,
    hasCenterPier: false,
  },
  {
    id: 'warren_truss',
    labelVi: 'Giàn thép Warren',
    labelEn: 'Warren Steel Truss',
    descVi: 'Hệ thanh chéo tam giác phân tán lực hiệu quả',
    descEn: 'Triangulated diagonal web distributing load evenly',
    baseCostB: 7.4,
    momentCapacity: 1.56,
    stiffness: 1.18,
    hasCenterPier: false,
  },
  {
    id: 'pratt_pier',
    labelVi: 'Giàn Pratt + Trụ giữa',
    labelEn: 'Pratt Truss + Center Pier',
    descVi: 'Thanh đứng & chéo kết hợp trụ bê tông giữa sông',
    descEn: 'Verticals + diagonals plus mid-river concrete pier',
    baseCostB: 9.6,
    momentCapacity: 2.46,
    stiffness: 2.12,
    hasCenterPier: true,
  },
];

const STEEL_GRADES: SteelGradeSpec[] = [
  {
    id: 's235',
    labelVi: 'Thép S235',
    labelEn: 'S235 Steel',
    noteVi: 'Phổ thông · Chi phí thấp',
    noteEn: 'Standard · Economical',
    yieldFactor: 0.78,
    stiffnessFactor: 0.85,
    costMultiplier: 1.0,
  },
  {
    id: 's355',
    labelVi: 'Thép S355',
    labelEn: 'S355 Steel',
    noteVi: 'Kết cấu cầu · Cân bằng',
    noteEn: 'Bridge grade · Balanced',
    yieldFactor: 1.18,
    stiffnessFactor: 1.15,
    costMultiplier: 1.18,
  },
  {
    id: 's460',
    labelVi: 'Thép S460',
    labelEn: 'S460 Steel',
    noteVi: 'Cường độ cao · Giá cao',
    noteEn: 'High strength · Premium',
    yieldFactor: 1.45,
    stiffnessFactor: 1.32,
    costMultiplier: 1.46,
  },
];

const BUDGET_LIMIT_B = 10.5;
const TARGET_SAFETY_FACTOR = 1.5;
const MAX_DEFLECTION_MM = 25;
const TRUCK_LOAD_TONS = 30;
const SPAN_HALF = 5.6; // Bridge clear span: x in [-5.6, +5.6] -> L = 11.2
const N_BAYS = 8;
const TRUSS_HEIGHT = 1.62;
const DECK_HALF_W = 1.32;

const COLOR_REST = new THREE.Color(0x5299c7);
const COLOR_SAFE = new THREE.Color(0x38bdf8);
const COLOR_MID = new THREE.Color(0x2dd4bf);
const COLOR_WARN = new THREE.Color(0xf59e0b);
const COLOR_DANGER = new THREE.Color(0xef4444);
const UP_AXIS = new THREE.Vector3(0, 1, 0);

/** Compute normalized bridge deflection profile (0..1) at world x given truck position truckX. */
function computeNormalizedDeflection(x: number, truckX: number, hasCenterPier: boolean): number {
  if (Math.abs(x) >= SPAN_HALF) return 0;
  const uX = (x + SPAN_HALF) / (SPAN_HALF * 2);
  const uT = (truckX + SPAN_HALF) / (SPAN_HALF * 2);
  if (uT <= 0 || uT >= 1) return 0;

  if (!hasCenterPier) {
    const loadInfluence = Math.sin(Math.PI * uT);
    const spanCurve = Math.sin(Math.PI * uX);
    // Slightly accentuate local dip right under the truck wheels
    const localPeak = Math.exp(-Math.pow((uX - uT) / 0.28, 2));
    return loadInfluence * (0.72 * spanCurve + 0.28 * spanCurve * localPeak);
  }

  // Two continuous half-spans pinned at x = 0 (u = 0.5)
  const truckInLeft = uT < 0.5;
  const xInLeft = uX < 0.5;
  const subT = truckInLeft ? uT * 2 : (uT - 0.5) * 2;
  const subX = xInLeft ? uX * 2 : (uX - 0.5) * 2;
  const loadInfluence = Math.sin(Math.PI * subT);
  if (truckInLeft === xInLeft) {
    return loadInfluence * Math.sin(Math.PI * subX);
  }
  return 0;
}

/** Map utilization ratio (stress / yield) to crisp saturated stress colors (#38bdf8 -> #f59e0b -> #ef4444). */
function stressToColor(util: number, target: THREE.Color): THREE.Color {
  if (util <= 0.2) {
    return target.copy(COLOR_REST).lerp(COLOR_SAFE, util / 0.2);
  }
  if (util < 0.56) {
    return target.copy(COLOR_SAFE);
  }
  if (util < 0.72) {
    return target.copy(COLOR_SAFE).lerp(COLOR_MID, (util - 0.56) / 0.16);
  }
  if (util < 0.92) {
    return target.copy(COLOR_WARN);
  }
  return target.copy(COLOR_WARN).lerp(COLOR_DANGER, Math.min(1, (util - 0.92) / 0.16));
}

function orientMemberBetween(
  mesh: THREE.Mesh,
  a: THREE.Vector3,
  b: THREE.Vector3,
  dirBuf: THREE.Vector3,
  midBuf: THREE.Vector3,
) {
  midBuf.addVectors(a, b).multiplyScalar(0.5);
  dirBuf.subVectors(b, a);
  const len = dirBuf.length();
  mesh.position.copy(midBuf);
  if (len > 0.0001) {
    dirBuf.divideScalar(len);
    mesh.quaternion.setFromUnitVectors(UP_AXIS, dirBuf);
    mesh.scale.set(1, len, 1);
  }
}

export const CivilBridgeSimulation3D: React.FC<CivilBridgeSimulation3DProps> = ({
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

  // Guided 4-step workflow
  const [activeStep, setActiveStep] = useState<number>(0);
  const [baselineTested, setBaselineTested] = useState<boolean>(false);
  const [redesignTested, setRedesignTested] = useState<boolean>(false);

  // Structural selections (initial faulty baseline!)
  const [bridgeSystem, setBridgeSystem] = useState<BridgeSystemId>('simple_beam');
  const [steelGrade, setSteelGrade] = useState<SteelGradeId>('s235');
  const [activeCamera, setActiveCamera] = useState<CameraPresetId>('overview');

  // Truck load-test animation state (0 = left approach, 50 = mid-span, 100 = right approach)
  const [truckProgress, setTruckProgress] = useState<number>(8);
  const [truckRunning, setTruckRunning] = useState<boolean>(false);
  const [lastTestPeakDefl, setLastTestPeakDefl] = useState<number | null>(null);
  const [testVerdict, setTestVerdict] = useState<'idle' | 'overload' | 'marginal' | 'pass'>('idle');

  // Completion & reflection
  const [completed3D, setCompleted3D] = useState<boolean>(false);
  const [reflectionText, setReflectionText] = useState<string>('');
  const [reflectionSaved, setReflectionSaved] = useState<boolean>(false);

  // Derived structural metrics (educational simplified beam/truss model)
  const engineering = useMemo(() => {
    const sys = BRIDGE_SYSTEMS.find((s) => s.id === bridgeSystem) || BRIDGE_SYSTEMS[0];
    const steel = STEEL_GRADES.find((g) => g.id === steelGrade) || STEEL_GRADES[0];

    const costB = Number((sys.baseCostB * steel.costMultiplier).toFixed(1));
    const budgetOk = costB <= BUDGET_LIMIT_B;

    const safetyFactor = Number((sys.momentCapacity * steel.yieldFactor).toFixed(2));
    const peakDeflectionMm = Math.round(23 / (sys.stiffness * steel.stiffnessFactor));

    // Truck world X from progress 0..100 -> [-8.4, +8.4]
    const truckX = -8.4 + (truckProgress / 100) * 16.8;
    const onBridge = Math.abs(truckX) < SPAN_HALF;
    const liveNormFactor = onBridge
      ? sys.hasCenterPier
        ? Math.abs(Math.sin(2 * Math.PI * ((truckX + SPAN_HALF) / (SPAN_HALF * 2))))
        : Math.sin(Math.PI * ((truckX + SPAN_HALF) / (SPAN_HALF * 2)))
      : 0;
    const liveDeflectionMm = Math.round(peakDeflectionMm * liveNormFactor);

    const sfOk = safetyFactor >= TARGET_SAFETY_FACTOR;
    const deflOk = peakDeflectionMm <= MAX_DEFLECTION_MM;
    const isOverload = safetyFactor < 1.0 || peakDeflectionMm > 32;
    const designPasses = sfOk && deflOk && budgetOk;
    const isBaseline = bridgeSystem === 'simple_beam' && steelGrade === 's235';

    return {
      sys,
      steel,
      costB,
      budgetOk,
      safetyFactor,
      peakDeflectionMm,
      liveDeflectionMm,
      truckX,
      onBridge,
      sfOk,
      deflOk,
      isOverload,
      designPasses,
      isBaseline,
    };
  }, [bridgeSystem, steelGrade, truckProgress]);

  // Live snapshot ref for Three.js loop
  const liveRef = useRef({
    bridgeSystem,
    steelGrade,
    truckX: engineering.truckX,
    safetyFactor: engineering.safetyFactor,
    peakDeflectionMm: engineering.peakDeflectionMm,
    hasCenterPier: engineering.sys.hasCenterPier,
    truckRunning,
  });
  liveRef.current = {
    bridgeSystem,
    steelGrade,
    truckX: engineering.truckX,
    safetyFactor: engineering.safetyFactor,
    peakDeflectionMm: engineering.peakDeflectionMm,
    hasCenterPier: engineering.sys.hasCenterPier,
    truckRunning,
  };

  // Orbit camera state refs
  const targetOrbitRef = useRef({ theta: 0.36, phi: 1.18, radius: 15.8, lookX: 0, lookY: 0.55, lookZ: 0 });
  const currentOrbitRef = useRef({ theta: 0.36, phi: 1.18, radius: 15.8, lookX: 0, lookY: 0.55, lookZ: 0 });
  const draggingRef = useRef(false);
  const prevPointerRef = useRef({ x: 0, y: 0 });
  const pinchDistRef = useRef<number | null>(null);

  const selectCameraPreset = useCallback((presetId: string) => {
    const id = presetId as CameraPresetId;
    setActiveCamera(id);
    if (id === 'overview') {
      targetOrbitRef.current = { theta: 0.36, phi: 1.18, radius: 15.8, lookX: 0, lookY: 0.55, lookZ: 0 };
    } else if (id === 'midspan') {
      targetOrbitRef.current = { theta: 0.14, phi: 1.32, radius: 9.2, lookX: 0, lookY: 0.65, lookZ: 0 };
    } else {
      targetOrbitRef.current = { theta: 0.0, phi: 1.44, radius: 14.4, lookX: 0, lookY: 0.7, lookZ: 0 };
    }
  }, []);

  // Animate 30T test truck crossing bridge (~3.6s)
  useEffect(() => {
    if (!truckRunning) return;
    const startTime = performance.now();
    const durationMs = 3600;
    let frameId = 0;

    const tick = () => {
      const elapsed = performance.now() - startTime;
      const pct = Math.min(100, (elapsed / durationMs) * 100);
      setTruckProgress(pct);
      if (pct < 100) {
        frameId = requestAnimationFrame(tick);
      } else {
        setTruckRunning(false);
        setLastTestPeakDefl(engineering.peakDeflectionMm);
        if (engineering.isBaseline) {
          setBaselineTested(true);
        } else {
          setRedesignTested(true);
        }
        if (engineering.designPasses) {
          setTestVerdict('pass');
        } else if (engineering.isOverload) {
          setTestVerdict('overload');
        } else {
          setTestVerdict('marginal');
        }
      }
    };
    frameId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frameId);
  }, [truckRunning, engineering.peakDeflectionMm, engineering.isBaseline, engineering.designPasses, engineering.isOverload]);

  // Reset verdict when design changes
  useEffect(() => {
    if (!truckRunning) {
      setTestVerdict('idle');
      setLastTestPeakDefl(null);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [bridgeSystem, steelGrade]);

  // =========================================================================
  // THREE.JS BRIDGE & CANYON SCENE
  // =========================================================================
  useEffect(() => {
    const container = mountRef.current;
    if (!container || webglError) return;

    const width = container.clientWidth || 840;
    const height = container.clientHeight || 520;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(42, width / height, 0.1, 160);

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

    // Outdoor daylight lights
    const ambientLight = new THREE.AmbientLight(0xeef6ff, 0.35);
    scene.add(ambientLight);

    const sunLight = new THREE.DirectionalLight(0xfff5e0, 2.4);
    sunLight.position.set(11, 16, 10);
    sunLight.castShadow = true;
    scene.add(sunLight);

    const root = new THREE.Group();
    scene.add(root);

    // Shared terrain, concrete, road & truck materials
    const grassMat = new THREE.MeshStandardMaterial({ color: 0x5c7f4d, roughness: 0.92, metalness: 0.02 });
    const rockMat = new THREE.MeshStandardMaterial({ color: 0x6b675f, roughness: 0.94, metalness: 0.04 });
    const darkRockMat = new THREE.MeshStandardMaterial({ color: 0x4f4e4b, roughness: 0.95, metalness: 0.05 });
    const riverMat = new THREE.MeshPhysicalMaterial({
      color: 0x1d6c8c,
      roughness: 0.18,
      metalness: 0.15,
      transmission: 0.12,
      clearcoat: 0.7,
    });
    const concreteMat = new THREE.MeshStandardMaterial({ color: 0x9aa4ae, roughness: 0.85, metalness: 0.06 });
    const asphaltMat = new THREE.MeshStandardMaterial({ color: 0x2c333c, roughness: 0.88, metalness: 0.05 });
    const stripeMat = new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.65 });
    const whiteMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.65 });
    const truckCabMat = new THREE.MeshStandardMaterial({ color: 0xea580c, roughness: 0.35, metalness: 0.35 });
    const truckGlassMat = new THREE.MeshStandardMaterial({ color: 0x1e3a5f, roughness: 0.12, metalness: 0.7 });
    const tireMat = new THREE.MeshStandardMaterial({ color: 0x181c22, roughness: 0.9 });
    const ballastMat = new THREE.MeshStandardMaterial({ color: 0x475569, roughness: 0.4, metalness: 0.75 });
    const beaconMat = new THREE.MeshStandardMaterial({
      color: 0xfbbf24,
      emissive: 0xf59e0b,
      emissiveIntensity: 0.8,
      roughness: 0.2,
    });

    // 1. VALLEY, RIVER CANYON & APPROACH EMBANKMENTS
    const riverBed = new THREE.Mesh(new THREE.BoxGeometry(16, 0.4, 28), darkRockMat);
    riverBed.position.set(0, -3.55, 0);
    riverBed.receiveShadow = true;
    root.add(riverBed);

    const riverSurface = new THREE.Mesh(new THREE.PlaneGeometry(14.5, 28, 12, 12), riverMat);
    riverSurface.rotation.x = -Math.PI / 2;
    riverSurface.position.set(0, -2.55, 0);
    riverSurface.receiveShadow = true;
    root.add(riverSurface);

    // Subtle organic river ripples
    const rippleMeshes: THREE.Mesh[] = [];
    const rippleMat = new THREE.MeshBasicMaterial({ color: 0xbae6fd, transparent: true, opacity: 0.32 });
    const rippleOffsets = [-2.4, -1.3, 0.2, 1.6, 2.5, -1.9, 0.9, -0.5];
    for (let i = 0; i < 8; i++) {
      const rMesh = new THREE.Mesh(new THREE.PlaneGeometry(0.14 + (i % 3) * 0.06, 1.3 + (i % 2) * 0.5), rippleMat);
      rMesh.rotation.x = -Math.PI / 2;
      rMesh.position.set(rippleOffsets[i], -2.53, -8 + (i * 2.5) % 16);
      root.add(rMesh);
      rippleMeshes.push(rMesh);
    }

    // Left and Right terraced canyon banks + approach roads + concrete abutments
    for (const side of [-1, 1]) {
      // Upper grassy plateau
      const plateau = new THREE.Mesh(beveledBox(11.0, 3.6, 22), grassMat);
      plateau.position.set(side * 11.4, -1.85, 0);
      plateau.receiveShadow = true;
      root.add(plateau);

      // Sloped canyon cliff strata tucked seamlessly beneath grassy bank
      const cliff = new THREE.Mesh(beveledBox(3.4, 3.1, 21), rockMat);
      cliff.position.set(side * 6.45, -2.58, 0);
      cliff.rotation.z = side * 0.46;
      cliff.receiveShadow = true;
      root.add(cliff);

      // Approach asphalt road
      const approachRoad = new THREE.Mesh(beveledBox(7.2, 0.14, 2.7), asphaltMat);
      approachRoad.position.set(side * 9.3, 0.01, 0);
      approachRoad.receiveShadow = true;
      root.add(approachRoad);

      // Yellow dashed road stripes on approach
      for (let s = 0; s < 3; s++) {
        const dash = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.02, 0.08), stripeMat);
        dash.position.set(side * (6.8 + s * 1.7), 0.09, 0);
        root.add(dash);
      }

      // Reinforced concrete bridge abutment
      const abutment = new THREE.Mesh(beveledBox(1.35, 3.65, 3.35), concreteMat);
      abutment.position.set(side * (SPAN_HALF + 0.45), -1.78, 0);
      abutment.castShadow = true;
      abutment.receiveShadow = true;
      root.add(abutment);

      // Wing walls
      for (const wz of [-1.72, 1.72]) {
        const wing = new THREE.Mesh(beveledBox(1.8, 1.2, 0.24), concreteMat);
        wing.position.set(side * (SPAN_HALF + 0.95), -0.52, wz);
        wing.castShadow = true;
        root.add(wing);
      }

      // Riverbank boulders
      const boulder = new THREE.Mesh(new THREE.DodecahedronGeometry(0.65, 0), darkRockMat);
      boulder.position.set(side * 4.5, -2.4, side * 3.8);
      boulder.scale.set(1.2, 0.7, 1.0);
      root.add(boulder);
    }

    // Center River Concrete Pier (visible only when `pratt_pier` is selected!)
    const centerPierGroup = new THREE.Group();
    root.add(centerPierGroup);
    const pierFoot = new THREE.Mesh(beveledBox(1.3, 0.55, 3.4), darkRockMat);
    pierFoot.position.set(0, -3.15, 0);
    centerPierGroup.add(pierFoot);
    for (const pz of [-0.95, 0.95]) {
      const col = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.38, 2.75, 16), concreteMat);
      col.position.set(0, -1.6, pz);
      col.castShadow = true;
      col.receiveShadow = true;
      centerPierGroup.add(col);
    }
    const pierCap = new THREE.Mesh(beveledBox(0.95, 0.34, 3.1), concreteMat);
    pierCap.position.set(0, -0.24, 0);
    pierCap.castShadow = true;
    centerPierGroup.add(pierCap);

    // 2. ARTICULATED BRIDGE DECK + DYNAMIC STRESS-COLORED STEEL MEMBERS
    const deckBays: THREE.Mesh[] = [];
    const bayLen = (SPAN_HALF * 2) / N_BAYS;
    for (let i = 0; i < N_BAYS; i++) {
      const bay = new THREE.Mesh(beveledBox(bayLen + 0.04, 0.14, 2.52), asphaltMat);
      bay.position.set(-SPAN_HALF + (i + 0.5) * bayLen, 0.01, 0);
      bay.castShadow = true;
      bay.receiveShadow = true;
      const stripe = new THREE.Mesh(new THREE.BoxGeometry(0.75, 0.015, 0.08), stripeMat);
      stripe.position.set(0, 0.075, 0);
      bay.add(stripe);
      root.add(bay);
      deckBays.push(bay);
    }

    // Structural member descriptors so we update geometry transform & stress color live!
    interface TrussMemberRecord {
      mesh: THREE.Mesh;
      mat: THREE.MeshStandardMaterial;
      kind: 'bottom_chord' | 'top_chord' | 'warren_diag' | 'pratt_diag' | 'pratt_vert' | 'overhead_brace';
      side: -1 | 1 | 0;
      i1: number; // bay node index 0..N_BAYS
      y1Top: boolean;
      i2: number;
      y2Top: boolean;
      midNormX: number; // world X midpoint for stress profile
    }

    const memberGeo = new THREE.BoxGeometry(0.14, 1, 0.14);
    const beamGeo = new THREE.BoxGeometry(0.18, 1, 0.24);
    const members: TrussMemberRecord[] = [];

    const addMember = (
      kind: TrussMemberRecord['kind'],
      side: -1 | 1 | 0,
      i1: number,
      y1Top: boolean,
      i2: number,
      y2Top: boolean,
    ) => {
      const mat = new THREE.MeshStandardMaterial({
        color: COLOR_REST.clone(),
        emissive: 0x000000,
        emissiveIntensity: 0.0,
        roughness: 0.34,
        metalness: 0.72,
      });
      const geo = kind === 'bottom_chord' ? beamGeo : memberGeo;
      const mesh = new THREE.Mesh(geo, mat);
      mesh.castShadow = true;
      mesh.receiveShadow = true;
      root.add(mesh);

      const x1 = -SPAN_HALF + i1 * bayLen;
      const x2 = -SPAN_HALF + i2 * bayLen;
      members.push({ mesh, mat, kind, side, i1, y1Top, i2, y2Top, midNormX: (x1 + x2) * 0.5 });
    };

    for (const side of [-1, 1] as const) {
      // Bottom chords / main side I-beams (always visible across all 3 systems)
      for (let i = 0; i < N_BAYS; i++) {
        addMember('bottom_chord', side, i, false, i + 1, false);
      }
      // Top chords (visible in Warren & Pratt trusses: bays 1..N_BAYS-1)
      for (let i = 1; i < N_BAYS - 1; i++) {
        addMember('top_chord', side, i, true, i + 1, true);
      }
      // Warren alternating diagonals (/\ /\ /\ /\)
      for (let i = 0; i < N_BAYS; i++) {
        if (i % 2 === 0) {
          addMember('warren_diag', side, i, false, i + 1, true);
        } else {
          addMember('warren_diag', side, i, true, i + 1, false);
        }
      }
      // Pratt end-posts + verticals + tension diagonals sloping toward mid-span
      addMember('pratt_diag', side, 0, false, 1, true);
      addMember('pratt_diag', side, N_BAYS - 1, true, N_BAYS, false);
      for (let i = 1; i < N_BAYS; i++) {
        addMember('pratt_vert', side, i, false, i, true);
      }
      for (let i = 1; i < N_BAYS - 1; i++) {
        if (i < N_BAYS / 2) {
          addMember('pratt_diag', side, i, true, i + 1, false);
        } else {
          addMember('pratt_diag', side, i, false, i + 1, true);
        }
      }
    }

    // Overhead lateral sway cross-bracing connecting left & right top chords
    for (let i = 1; i < N_BAYS; i++) {
      addMember('overhead_brace', 0, i, true, i, true);
    }

    // 3. ANIMATED 30-TON TEST TRUCK
    const truckGroup = new THREE.Group();
    root.add(truckGroup);

    // Chassis flatbed
    const chassis = new THREE.Mesh(beveledBox(2.5, 0.18, 1.02), ballastMat);
    chassis.position.set(0, 0.36, 0);
    chassis.castShadow = true;
    truckGroup.add(chassis);

    // Front cab (facing +X)
    const cab = new THREE.Mesh(beveledBox(0.76, 0.72, 0.98), truckCabMat);
    cab.position.set(0.92, 0.78, 0);
    cab.castShadow = true;
    truckGroup.add(cab);

    const windshield = new THREE.Mesh(beveledBox(0.12, 0.34, 0.82), truckGlassMat);
    windshield.position.set(1.27, 0.88, 0);
    truckGroup.add(windshield);

    // Warning roof beacon
    const beacon = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.09, 0.14, 12), beaconMat);
    beacon.position.set(0.92, 1.2, 0);
    truckGroup.add(beacon);

    // Headlights
    for (const hz of [-0.32, 0.32]) {
      const hl = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.1, 0.14), whiteMat);
      hl.position.set(1.31, 0.56, hz);
      truckGroup.add(hl);
    }

    // 30-ton calibration ballast blocks strapped on flatbed
    for (let b = 0; b < 3; b++) {
      const block = new THREE.Mesh(beveledBox(0.42, 0.44, 0.84), ballastMat);
      block.position.set(-0.92 + b * 0.5, 0.66, 0);
      block.castShadow = true;
      truckGroup.add(block);
      const band = new THREE.Mesh(new THREE.BoxGeometry(0.44, 0.06, 0.86), stripeMat);
      band.position.set(-0.92 + b * 0.5, 0.66, 0);
      truckGroup.add(band);
    }

    // 3 axles × 2 wheels
    const truckWheels: THREE.Mesh[] = [];
    for (const wx of [-0.95, -0.35, 0.92]) {
      for (const wz of [-0.52, 0.52]) {
        const wheel = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, 0.16, 16), tireMat);
        wheel.rotation.x = Math.PI / 2;
        wheel.position.set(wx, 0.24, wz);
        wheel.castShadow = true;
        truckGroup.add(wheel);
        truckWheels.push(wheel);
      }
    }

    // Shared CHẠM studio environment (outdoors daylight sky + Bloom/GTAO + ResizeObserver + Dispose)
    const studio = createLabStudio(scene, renderer, camera, container, 'architecture');

    // Hide unrelated architecture plinth/trees so our river canyon fills the horizon cleanly
    const studioEnv = scene.getObjectByName('studio-environment');
    if (studioEnv) studioEnv.visible = false;

    // Pointer & touch orbit controls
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
      targetOrbitRef.current.radius = Math.max(6.8, Math.min(24, targetOrbitRef.current.radius + e.deltaY * 0.01));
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
        targetOrbitRef.current.radius = Math.max(6.8, Math.min(24, targetOrbitRef.current.radius + delta * 0.03));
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
    const p1 = new THREE.Vector3();
    const p2 = new THREE.Vector3();
    const dirBuf = new THREE.Vector3();
    const midBuf = new THREE.Vector3();
    const colorBuf = new THREE.Color();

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

      // Animate river ripples drifting downstream
      rippleMeshes.forEach((r, idx) => {
        r.position.z = ((elapsed * (0.9 + (idx % 3) * 0.25) + idx * 2.3) % 18) - 9;
      });

      // Toggle center pier for Pratt + Pier system
      centerPierGroup.visible = live.hasCenterPier;

      // Visual sag amplitude (scaled cleanly so 48mm overload is dramatically visible!)
      const maxVisSag = (live.peakDeflectionMm / 48) * 0.56;
      const nodeDefl = (idx: number) => {
        const x = -SPAN_HALF + idx * bayLen;
        return -computeNormalizedDeflection(x, live.truckX, live.hasCenterPier) * maxVisSag;
      };

      // Update articulated bridge deck bays along live deflection curve
      for (let i = 0; i < N_BAYS; i++) {
        const dL = nodeDefl(i);
        const dR = nodeDefl(i + 1);
        const bay = deckBays[i];
        bay.position.y = 0.01 + (dL + dR) * 0.5;
        bay.rotation.z = Math.atan2(dR - dL, bayLen);
      }

      // Update structural member visibility, connected endpoints & live stress color map
      const truckOnBridge = Math.abs(live.truckX) < SPAN_HALF;
      const peakUtil = 1 / Math.max(0.35, live.safetyFactor); // e.g., SF=0.68 -> util=1.47 (crimson!); SF=1.84 -> util=0.54 (cyan!)

      members.forEach((m) => {
        let visible = false;
        if (m.kind === 'bottom_chord') visible = true;
        else if (m.kind === 'top_chord' || m.kind === 'overhead_brace') visible = live.bridgeSystem !== 'simple_beam';
        else if (m.kind === 'warren_diag') visible = live.bridgeSystem === 'warren_truss';
        else if (m.kind === 'pratt_diag' || m.kind === 'pratt_vert') visible = live.bridgeSystem === 'pratt_pier';

        m.mesh.visible = visible;
        if (!visible) return;

        if (m.kind === 'overhead_brace') {
          const x = -SPAN_HALF + m.i1 * bayLen;
          const y = TRUSS_HEIGHT + nodeDefl(m.i1);
          p1.set(x, y, -DECK_HALF_W);
          p2.set(x, y, DECK_HALF_W);
        } else {
          const x1 = -SPAN_HALF + m.i1 * bayLen;
          const x2 = -SPAN_HALF + m.i2 * bayLen;
          const y1 = (m.y1Top ? TRUSS_HEIGHT : 0.0) + nodeDefl(m.i1);
          const y2 = (m.y2Top ? TRUSS_HEIGHT : 0.0) + nodeDefl(m.i2);
          p1.set(x1, y1, m.side * DECK_HALF_W);
          p2.set(x2, y2, m.side * DECK_HALF_W);
        }
        orientMemberBetween(m.mesh, p1, p2, dirBuf, midBuf);

        // Local stress utilization influenced by truck proximity + global bending shape
        const deadLoadUtil = 0.14;
        let liveLocalUtil = 0;
        if (truckOnBridge) {
          const proximity = Math.exp(-Math.pow((m.midNormX - live.truckX) / 2.7, 2));
          const spanMoment = computeNormalizedDeflection(m.midNormX, live.truckX, live.hasCenterPier);
          const memberRoleFactor =
            m.kind === 'overhead_brace' ? 0.42 : m.kind === 'bottom_chord' ? 1.05 : m.kind === 'top_chord' ? 0.96 : 0.88;
          liveLocalUtil = peakUtil * memberRoleFactor * Math.max(spanMoment, proximity * 0.82);
        }
        const util = deadLoadUtil + liveLocalUtil;

        stressToColor(util, colorBuf);
        m.mat.color.copy(colorBuf);
        if (util >= 0.92) {
          m.mat.emissive.setHex(0xdc2626);
          m.mat.emissiveIntensity = 0.42 + Math.sin(elapsed * 9) * 0.2;
        } else if (util >= 0.65) {
          m.mat.emissive.setHex(0xd97706);
          m.mat.emissiveIntensity = 0.18;
        } else {
          m.mat.emissive.setHex(0x0284c7);
          m.mat.emissiveIntensity = truckOnBridge ? 0.1 : 0.03;
        }
      });

      // Position & pitch animated 30T test truck along live road / bridge deflection curve
      const tx = live.truckX;
      const yCenter = -computeNormalizedDeflection(tx, tx, live.hasCenterPier) * maxVisSag;
      const yFront = -computeNormalizedDeflection(tx + 0.9, tx, live.hasCenterPier) * maxVisSag;
      const yRear = -computeNormalizedDeflection(tx - 0.9, tx, live.hasCenterPier) * maxVisSag;
      truckGroup.position.set(tx, 0.08 + yCenter, 0);
      truckGroup.rotation.z = Math.atan2(yFront - yRear, 1.8);

      // Spin truck wheels & pulse roof warning beacon while testing
      if (live.truckRunning) {
        truckWheels.forEach((w) => {
          w.rotation.y -= 0.18;
        });
      }
      beaconMat.emissiveIntensity = live.truckRunning ? 1.2 + Math.sin(elapsed * 14) * 0.9 : 0.45;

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
      memberGeo.dispose();
      beamGeo.dispose();
      studio.dispose();
      renderer.dispose();
    };
  }, [webglError, sceneKey]);

  const handleRunTruckTest = () => {
    if (truckRunning) return;
    setTestVerdict('idle');
    setTruckProgress(0);
    setTruckRunning(true);
  };

  const handleReset = useCallback(() => {
    setBridgeSystem('simple_beam');
    setSteelGrade('s235');
    setActiveStep(0);
    setBaselineTested(false);
    setRedesignTested(false);
    setTruckRunning(false);
    setTruckProgress(8);
    setLastTestPeakDefl(null);
    setTestVerdict('idle');
    setCompleted3D(false);
    setReflectionSaved(false);
    selectCameraPreset('overview');
  }, [selectCameraPreset]);

  const handleCompleteSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (webglError || contextLost || !engineering.designPasses || !redesignTested) return;
    setCompleted3D(true);
    if (reflectionText.trim()) setReflectionSaved(true);
    onComplete?.({
      labId: 'civil_bridge',
      completedAt: new Date().toISOString(),
      summary: vi
        ? `Hoàn thành thiết kế cầu ${engineering.sys.labelVi} (${engineering.steel.labelVi}): hệ số an toàn ${engineering.safetyFactor}×, võng đỉnh ${engineering.peakDeflectionMm} mm, chi phí giả lập ${engineering.costB} tỷ.`
        : `Completed ${engineering.sys.labelEn} (${engineering.steel.labelEn}) bridge design: SF ${engineering.safetyFactor}×, peak deflection ${engineering.peakDeflectionMm} mm, simulated cost ${engineering.costB}B VND.`,
      reflection: reflectionText.trim() || undefined,
      metrics: {
        bridgeSystem,
        steelGrade,
        safetyFactor: engineering.safetyFactor,
        peakDeflectionMm: engineering.peakDeflectionMm,
        costBillionVnd: engineering.costB,
      },
    });
  };

  const steps: LabStepItem[] = [
    {
      id: 'baseline',
      shortLabel: vi ? 'Thử tải cầu hiện trạng 30T' : 'Test baseline 30T bridge',
      done: baselineTested,
    },
    {
      id: 'redesign',
      shortLabel: vi ? 'Chọn hệ giàn & cấp thép' : 'Choose truss & steel grade',
      done: !engineering.isBaseline,
    },
    {
      id: 'retest',
      shortLabel: vi ? 'Chạy lại xe tải & đo võng' : 'Re-run truck & inspect stress',
      done: redesignTested && engineering.designPasses,
    },
    {
      id: 'verify',
      shortLabel: vi ? 'Xác nhận an toàn & Phản tư' : 'Verify safety & Reflect',
      done: completed3D && !webglError && !contextLost,
    },
  ];

  // Strictly max 3 clean KPI pills
  const displayedDeflMm = truckRunning || engineering.onBridge
    ? engineering.liveDeflectionMm
    : lastTestPeakDefl ?? engineering.peakDeflectionMm;

  const metrics: LabMetricPill[] = [
    {
      label: vi ? 'An toàn SF' : 'Safety SF',
      value: `${engineering.safetyFactor.toFixed(2)}×`,
      tone: engineering.sfOk ? 'ok' : engineering.safetyFactor < 1.0 ? 'danger' : 'warn',
    },
    {
      label: vi ? 'Độ võng' : 'Deflection',
      value: `${displayedDeflMm} mm`,
      tone: displayedDeflMm <= MAX_DEFLECTION_MM ? 'ok' : displayedDeflMm > 32 ? 'danger' : 'warn',
    },
    {
      label: vi ? 'Ngân sách' : 'Budget',
      value: `${engineering.costB}/${BUDGET_LIMIT_B} ${vi ? 'tỷ' : 'B'}`,
      tone: engineering.budgetOk ? 'ok' : 'danger',
    },
  ];

  const cameraPresets: LabCameraPreset[] = [
    { id: 'overview', label: vi ? 'Toàn cảnh' : 'Overview' },
    { id: 'midspan', label: vi ? 'Nhịp giữa' : 'Mid-Span' },
    { id: 'truss_side', label: vi ? 'Mặt cắt giàn' : 'Side View' },
  ];

  const legend: LabLegendItem[] = [
    { color: '#38bdf8', label: vi ? 'An toàn' : 'Safe' },
    { color: '#f59e0b', label: vi ? 'Tải cao' : 'High stress' },
    { color: '#ef4444', label: vi ? 'Quá tải' : 'Overload' },
  ];

  // Active step content (ONLY 1 step shown at a time!)
  const renderStepContent = () => {
    if (activeStep === 0) {
      return (
        <div className="space-y-3.5">
          <p className="text-sm text-slate-200 leading-relaxed">
            {vi
              ? `Cho xe tải kiểm định (${TRUCK_LOAD_TONS} tấn giả lập) chạy qua cầu dầm đơn hiện trạng để phát hiện vị trí quá tải và độ võng.`
              : `Drive the simulated ${TRUCK_LOAD_TONS}-ton test truck across the existing simple-beam bridge to reveal mid-span overload and sag.`}
          </p>

          <button
            type="button"
            onClick={handleRunTruckTest}
            disabled={truckRunning}
            className="w-full min-h-[44px] px-4 py-2.5 rounded-full bg-[#0f766e] hover:bg-[#14897f] disabled:opacity-60 text-white text-sm font-semibold inline-flex items-center justify-center gap-2"
          >
            <Truck size={17} />
            {truckRunning
              ? vi
                ? `Xe tải đang qua cầu (${Math.round(truckProgress)}%)...`
                : `Test truck crossing (${Math.round(truckProgress)}%)...`
              : vi
                ? 'Chạy xe tải kiểm định 30 tấn'
                : 'Run 30-Ton Test Truck'}
          </button>

          {baselineTested ? (
            <div className="rounded-xl bg-rose-950/40 border border-rose-400/35 p-3 text-xs text-rose-200 space-y-1.5">
              <div className="font-semibold flex items-center gap-1.5 text-rose-300">
                <AlertTriangle size={15} />
                {vi ? 'Phát hiện sự cố quá tải nhịp giữa!' : 'Mid-span overload detected!'}
              </div>
              <p className="leading-relaxed">
                {vi
                  ? `Cầu dầm đơn thiếu thanh giàn chéo nên nhịp giữa báo đỏ: SF chỉ ${engineering.safetyFactor}× (< 1.50×) và võng ${engineering.peakDeflectionMm} mm (> 25 mm). Sang Bước 2 để nâng cấp kết cấu!`
                  : `Without diagonal truss bracing, mid-span turns red: SF is ${engineering.safetyFactor}× (< 1.50×) and deflection reaches ${engineering.peakDeflectionMm} mm (> 25 mm). Proceed to Step 2 to redesign!`}
              </p>
            </div>
          ) : (
            <div className="rounded-xl bg-[#161f29] border border-white/10 p-3 text-xs text-slate-300 leading-relaxed">
              {vi
                ? 'Quan sát màu thép trên nhịp giữa khi xe tải lăn qua: xanh là an toàn, vàng là tải cao, đỏ là quá tải.'
                : 'Watch steel color along mid-span as the truck crosses: cyan = safe, amber = high load, red = overload.'}
            </div>
          )}
        </div>
      );
    }

    if (activeStep === 1) {
      return (
        <div className="space-y-4">
          <p className="text-sm text-slate-200 leading-relaxed">
            {vi
              ? `Chọn hệ giàn chịu lực và cấp thép để đạt SF ≥ ${TARGET_SAFETY_FACTOR}×, võng ≤ ${MAX_DEFLECTION_MM} mm trong ngân sách ≤ ${BUDGET_LIMIT_B} tỷ.`
              : `Select a truss geometry and steel grade achieving SF ≥ ${TARGET_SAFETY_FACTOR}× and deflection ≤ ${MAX_DEFLECTION_MM} mm within ${BUDGET_LIMIT_B}B budget.`}
          </p>

          {/* Truss system options */}
          <div className="space-y-1.5">
            <div className="text-xs font-semibold text-slate-200 flex items-center gap-1.5">
              <Layers size={14} className="text-amber-300" />
              {vi ? '1. Hệ giàn chịu lực' : '1. Structural System'}
            </div>
            {BRIDGE_SYSTEMS.map((sys) => {
              const selected = bridgeSystem === sys.id;
              return (
                <button
                  key={sys.id}
                  type="button"
                  aria-pressed={selected}
                  onClick={() => setBridgeSystem(sys.id)}
                  className={`w-full min-h-[48px] px-3.5 py-2 rounded-xl border text-left transition ${
                    selected
                      ? 'bg-[#0f766e]/25 border-teal-400/70 text-white'
                      : 'bg-[#161f29] border-white/10 text-slate-300 hover:bg-[#2a3746]'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 text-xs font-semibold">
                    <span>{vi ? sys.labelVi : sys.labelEn}</span>
                    <span className="font-mono text-amber-300">
                      {sys.baseCostB} {vi ? 'tỷ' : 'B'}
                    </span>
                  </div>
                  <div className="text-[11px] text-slate-400 mt-0.5">{vi ? sys.descVi : sys.descEn}</div>
                </button>
              );
            })}
          </div>

          {/* Steel grade pills */}
          <div className="space-y-1.5">
            <div className="text-xs font-semibold text-slate-200">
              {vi ? '2. Cấp thép kết cấu' : '2. Structural Steel Grade'}
            </div>
            <div className="grid grid-cols-3 gap-1.5">
              {STEEL_GRADES.map((g) => {
                const selected = steelGrade === g.id;
                return (
                  <button
                    key={g.id}
                    type="button"
                    aria-pressed={selected}
                    onClick={() => setSteelGrade(g.id)}
                    className={`min-h-[52px] p-2 rounded-xl border text-center transition ${
                      selected
                        ? 'bg-[#0f766e] border-transparent text-white'
                        : 'bg-[#161f29] border-white/10 text-slate-300 hover:bg-[#2a3746]'
                    }`}
                  >
                    <div className="text-xs font-bold">{vi ? g.labelVi : g.labelEn}</div>
                    <div className="text-[10px] opacity-80">×{g.costMultiplier.toFixed(2)}</div>
                  </button>
                );
              })}
            </div>
          </div>

          <div
            className={`rounded-xl p-3 text-xs border leading-relaxed ${
              engineering.designPasses
                ? 'bg-emerald-950/40 border-emerald-400/30 text-emerald-200'
                : !engineering.budgetOk
                  ? 'bg-rose-950/35 border-rose-400/30 text-rose-200'
                  : 'bg-[#161f29] border-white/10 text-slate-300'
            }`}
          >
            {engineering.designPasses
              ? vi
                ? `Cấu hình dự kiến đạt chuẩn (SF ${engineering.safetyFactor}×, võng ~${engineering.peakDeflectionMm} mm, ${engineering.costB} tỷ). Chuyển Bước 3 để chạy xe thử tải!`
                : `Configuration projects safe pass (SF ${engineering.safetyFactor}×, ~${engineering.peakDeflectionMm} mm, ${engineering.costB}B). Move to Step 3 to run load test!`
              : !engineering.budgetOk
                ? vi
                  ? `Chi phí ${engineering.costB} tỷ vượt ngân sách ${BUDGET_LIMIT_B} tỷ — hãy hạ cấp thép hoặc chọn hệ giàn gọn hơn.`
                  : `Cost ${engineering.costB}B exceeds ${BUDGET_LIMIT_B}B budget — pick a lighter steel grade or truss option.`
                : vi
                  ? `Hiện SF = ${engineering.safetyFactor}× và võng ~${engineering.peakDeflectionMm} mm — cần tăng độ cứng hệ giàn hoặc cấp thép.`
                  : `Current SF = ${engineering.safetyFactor}× and ~${engineering.peakDeflectionMm} mm sag — upgrade truss geometry or steel grade.`}
          </div>
        </div>
      );
    }

    if (activeStep === 2) {
      return (
        <div className="space-y-3.5">
          <p className="text-sm text-slate-200 leading-relaxed">
            {vi
              ? 'Chạy lại xe tải 30 tấn qua phương án mới và kéo thanh vị trí để soi bản đồ ứng suất tại nhịp giữa.'
              : 'Re-run the 30-ton truck across your new design or scrub its position to inspect mid-span stress colors.'}
          </p>

          <button
            type="button"
            onClick={handleRunTruckTest}
            disabled={truckRunning}
            className="w-full min-h-[44px] px-4 py-2.5 rounded-full bg-[#0f766e] hover:bg-[#14897f] disabled:opacity-60 text-white text-sm font-semibold inline-flex items-center justify-center gap-2"
          >
            <Play size={16} />
            {truckRunning
              ? vi
                ? `Đang chạy thử tải (${Math.round(truckProgress)}%)...`
                : `Running load test (${Math.round(truckProgress)}%)...`
              : vi
                ? 'Chạy lại xe tải thử tải'
                : 'Re-run Load Test'}
          </button>

          {/* Scrub truck position to inspect mid-span deflection live */}
          <div className="space-y-1">
            <div className="flex items-center justify-between text-xs text-slate-300">
              <label htmlFor="cb-truck-pos" className="font-semibold">
                {vi ? 'Vị trí xe tải trên nhịp' : 'Truck Position on Span'}
              </label>
              <span className="font-mono text-amber-300 font-semibold">{Math.round(truckProgress)}%</span>
            </div>
            <input
              id="cb-truck-pos"
              type="range"
              min={0}
              max={100}
              step={1}
              value={Math.round(truckProgress)}
              onChange={(e) => {
                setTruckRunning(false);
                setTruckProgress(Number(e.target.value));
              }}
              className="w-full cursor-pointer"
            />
          </div>

          {testVerdict !== 'idle' && (
            <div
              className={`rounded-xl p-3 text-xs leading-relaxed border space-y-2 ${
                testVerdict === 'pass'
                  ? 'bg-emerald-950/40 border-emerald-400/35 text-emerald-200'
                  : 'bg-amber-950/35 border-amber-400/35 text-amber-200'
              }`}
            >
              <div className="flex items-start gap-2">
                {testVerdict === 'pass' ? (
                  <CheckCircle2 size={16} className="shrink-0 mt-0.5 text-emerald-300" />
                ) : (
                  <AlertTriangle size={16} className="shrink-0 mt-0.5 text-amber-300" />
                )}
                <span>
                  {testVerdict === 'pass'
                    ? vi
                      ? `Đạt chuẩn an toàn! Toàn bộ thanh giàn ở vùng xanh (SF ${engineering.safetyFactor}×, võng đỉnh ${engineering.peakDeflectionMm} mm, ngân sách ${engineering.costB} tỷ).`
                      : `Load test passed! Truss members stayed in the safe cyan zone (SF ${engineering.safetyFactor}×, ${engineering.peakDeflectionMm} mm sag, ${engineering.costB}B cost).`
                    : !engineering.budgetOk
                      ? vi
                        ? `Cầu đủ bền nhưng vượt ngân sách (${engineering.costB} > ${BUDGET_LIMIT_B} tỷ). Quay lại Bước 2 để tối ưu chi phí!`
                        : `Bridge is safe structurally but exceeds budget (${engineering.costB}B > ${BUDGET_LIMIT_B}B). Return to Step 2 to optimize!`
                      : vi
                        ? `Cầu vẫn chưa đạt mục tiêu xanh (SF ${engineering.safetyFactor}×, võng ${engineering.peakDeflectionMm} mm). Quay lại Bước 2 để tăng cường kết cấu!`
                        : `Still below green safety target (SF ${engineering.safetyFactor}×, ${engineering.peakDeflectionMm} mm sag). Return to Step 2 to reinforce!`}
                </span>
              </div>
              {testVerdict !== 'pass' && (
                <button
                  type="button"
                  onClick={() => setActiveStep(1)}
                  className="min-h-[34px] px-3 rounded-full bg-[#202b38] hover:bg-[#2a3746] text-xs font-semibold text-white border border-white/10"
                >
                  {vi ? 'Điều chỉnh kết cấu (Bước 2)' : 'Adjust Design (Step 2)'}
                </button>
              )}
            </div>
          )}
        </div>
      );
    }

    // Step 4: Verify & Reflection
    const canVerify = engineering.designPasses && redesignTested;
    return (
      <div className="space-y-3.5">
        <div className="rounded-xl bg-[#161f29] border border-white/10 p-3 space-y-1.5 text-xs">
          <div className="font-semibold text-slate-100">
            {vi ? 'Tổng kết phương án cầu thép' : 'Bridge Design Summary'}
          </div>
          <div className="flex justify-between text-slate-300">
            <span>{vi ? 'Hệ kết cấu:' : 'System:'}</span>
            <strong className="text-white">{vi ? engineering.sys.labelVi : engineering.sys.labelEn}</strong>
          </div>
          <div className="flex justify-between text-slate-300">
            <span>{vi ? 'Cấp thép:' : 'Steel grade:'}</span>
            <strong className="text-white">{vi ? engineering.steel.labelVi : engineering.steel.labelEn}</strong>
          </div>
          <div className="flex justify-between text-slate-300">
            <span>{vi ? 'An toàn / Võng / Chi phí:' : 'SF / Sag / Cost:'}</span>
            <strong className={engineering.designPasses ? 'text-emerald-300 font-mono' : 'text-amber-300 font-mono'}>
              {engineering.safetyFactor}× · {engineering.peakDeflectionMm}mm · {engineering.costB}
              {vi ? 'tỷ' : 'B'}
            </strong>
          </div>
        </div>

        {!canVerify ? (
          <div className="rounded-xl bg-amber-950/35 border border-amber-400/30 p-3 text-xs text-amber-200 space-y-2">
            <p className="leading-relaxed">
              {vi
                ? 'Hãy chọn phương án đạt vùng xanh (SF ≥ 1.50×, võng ≤ 25 mm, ngân sách ≤ 10.5 tỷ) và chạy lại xe tải kiểm định ở Bước 3 trước khi nghiệm thu.'
                : 'Select a green-zone design (SF ≥ 1.50×, sag ≤ 25 mm, budget ≤ 10.5B) and run the Step 3 load test before verifying.'}
            </p>
            <button
              type="button"
              onClick={() => setActiveStep(engineering.designPasses ? 2 : 1)}
              className="min-h-[36px] px-3.5 rounded-full bg-[#202b38] hover:bg-[#2a3746] text-xs font-semibold text-white border border-white/10"
            >
              {engineering.designPasses
                ? vi
                  ? 'Tới Bước 3 chạy thử tải'
                  : 'Go to Step 3 load test'
                : vi
                  ? 'Tới Bước 2 chọn kết cấu'
                  : 'Go to Step 2 redesign'}
            </button>
          </div>
        ) : (
          <form onSubmit={handleCompleteSubmit} className="space-y-2.5">
            <label htmlFor="cb-reflection" className="text-xs font-semibold text-teal-300 flex items-center gap-1.5">
              <Sparkles size={14} />
              {vi ? 'Phản tư nghề kỹ sư xây dựng (tùy chọn)' : 'Civil Engineering Reflection (optional)'}
            </label>
            <textarea
              id="cb-reflection"
              rows={2}
              value={reflectionText}
              onChange={(e) => setReflectionText(e.target.value)}
              placeholder={
                vi
                  ? 'Em rút ra điều gì khi cân đối giữa hình học hệ giàn, độ bền vật liệu và ngân sách công trình?'
                  : 'What surprised you about balancing truss geometry, material strength, and project cost?'
              }
              className="w-full rounded-xl bg-[#121820] border border-white/10 p-2.5 text-xs text-white placeholder:text-slate-500"
            />
            {(webglError || contextLost) && (
              <p className="text-[11px] text-amber-300">
                {contextLost && !webglError
                  ? vi
                    ? 'Khung 3D đang gián đoạn — vui lòng tải lại khung 3D trước khi nghiệm thu hoàn thành.'
                    : '3D WebGL context was lost — please restore the 3D view before verifying completion.'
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
                  ? 'Đã nghiệm thu & lưu hồ sơ ✓'
                  : 'Verified & Saved ✓'
                : vi
                  ? 'Nghiệm thu kết cấu & Hoàn thành'
                  : 'Verify Bridge & Complete'}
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

  // Collapsible details inside right rail (closed by default)
  const extraDetails = (
    <div className="space-y-2 text-xs text-slate-300">
      <div>
        <strong className="text-slate-100">{vi ? 'Tiêu chuẩn nghiệm thu giả lập:' : 'Simulated Acceptance Criteria:'}</strong>{' '}
        {vi
          ? `Hệ số an toàn SF ≥ ${TARGET_SAFETY_FACTOR}× · Độ võng nhịp giữa ≤ ${MAX_DEFLECTION_MM} mm · Ngân sách ≤ ${BUDGET_LIMIT_B} tỷ VNĐ.`
          : `Safety Factor ≥ ${TARGET_SAFETY_FACTOR}× · Mid-span deflection ≤ ${MAX_DEFLECTION_MM} mm · Budget ≤ ${BUDGET_LIMIT_B}B VND.`}
      </div>
      <div>
        <strong className="text-slate-100">{vi ? 'Gợi ý tối ưu:' : 'Optimization Hints:'}</strong>{' '}
        {vi
          ? 'Thử Giàn Warren + Thép S355 (8.7 tỷ) hoặc Giàn Pratt có trụ giữa + Thép S235 (9.6 tỷ) — cả hai đều đạt vùng xanh!'
          : 'Try Warren Truss + S355 Steel (8.7B) or Pratt Truss with Center Pier + S235 Steel (9.6B) — both pass safely within budget!'}
      </div>
    </div>
  );

  // Non-WebGL accessible fallback (never marks 3D completed!)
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
            ? 'Thiết bị không hỗ trợ hiển thị WebGL 3D. Bạn vẫn có thể chọn hệ giàn (Dầm đơn / Warren / Pratt + trụ giữa), cấp thép (S235 / S355 / S460) và xem kết quả tính toán an toàn – độ võng – ngân sách ở bảng bên phải.'
            : 'WebGL 3D is unavailable on this device. You can still compare bridge truss configurations, steel grades, safety factor, deflection, and budget in the right panel.'}
        </p>
      </div>
      <div className="grid grid-cols-3 gap-3 text-center">
        <div className="rounded-xl bg-[#19222c] border border-white/10 p-3">
          <div className="text-[11px] text-slate-400">{vi ? 'An toàn SF' : 'Safety SF'}</div>
          <div className="text-base font-bold text-white font-mono">{engineering.safetyFactor}×</div>
        </div>
        <div className="rounded-xl bg-[#19222c] border border-white/10 p-3">
          <div className="text-[11px] text-slate-400">{vi ? 'Võng đỉnh' : 'Peak Sag'}</div>
          <div className="text-base font-bold text-white font-mono">{engineering.peakDeflectionMm} mm</div>
        </div>
        <div className="rounded-xl bg-[#19222c] border border-white/10 p-3">
          <div className="text-[11px] text-slate-400">{vi ? 'Chi phí' : 'Cost'}</div>
          <div className="text-base font-bold text-white font-mono">{engineering.costB}</div>
        </div>
      </div>
    </div>
  );

  return (
    <LabWorkspaceLayout
      title={vi ? 'Kỹ thuật Xây dựng & Kết cấu Cầu 3D' : 'Civil Engineering & Bridge Truss 3D'}
      subtitle={
        vi
          ? 'Thử tải xe 30 tấn giả lập, đọc bản đồ ứng suất – độ võng và tối ưu hệ giàn thép theo tiêu chí an toàn & ngân sách.'
          : 'Run a simulated 30-ton truck load test, read live stress & deflection maps, and optimize steel bridge trusses.'
      }
      accentColor="#fbbf24"
      icon={<Construction size={20} />}
      steps={steps}
      activeStepIndex={activeStep}
      onSelectStep={setActiveStep}
      metrics={metrics}
      cameraPresets={cameraPresets}
      activeCamera={activeCamera}
      onSelectCamera={selectCameraPreset}
      legend={legend}
      assumptions={
        vi
          ? 'Mô hình cơ học kết cấu giáo dục đơn giản hóa (xe tải kiểm định 30 tấn giả lập, độ võng mm tương đối và ngân sách so sánh) giúp học sinh trực quan hóa vai trò của thanh giàn chéo và cấp thép.'
          : 'Simplified educational structural mechanics model (simulated 30-ton test truck, relative deflection in mm, and illustrative budget) showing how truss geometry and steel grade carry load.'
      }
      safetyNote={
        vi
          ? 'CHỈ PHỤC VỤ GIÁO DỤC HƯỚNG NGHIỆP — KHÔNG phải phần mềm tính toán kết cấu (FEA/SAP2000) và tuyệt đối không dùng để thiết kế hay thẩm định cầu, công trình xây dựng ngoài thực tế.'
          : 'EDUCATIONAL CAREER EXPLORATION ONLY — NOT real structural engineering calculation software (FEA) and must never be used for actual bridge or civil design.'
      }
      extraDetails={extraDetails}
      extraDetailsLabel={vi ? 'Tiêu chuẩn & Gợi ý tối ưu' : 'Criteria & Hints'}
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

export default CivilBridgeSimulation3D;
