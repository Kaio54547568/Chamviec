import React, { useEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import {
  Atom,
  CheckCircle2,
  Cpu,
  Eye,
  HelpCircle,
  Play,
  RotateCcw,
  ShieldCheck,
  Snowflake,
  Sparkles,
  Waves,
  X,
  Zap,
} from 'lucide-react';
import { beveledBox } from './labGeometry';
import { createLabStudio, createGlowSpriteTexture } from './labStudio';
import { LabToolbar } from './LabToolbar';
import { useLanguage } from '../../i18n/LanguageContext';

interface QuantumSimulation3DProps {
  onClose: () => void;
  onComplete?: () => void;
}

type Complex = [number, number]; // [re, im]
type TwoQubitState = [Complex, Complex, Complex, Complex]; // |00>, |01>, |10>, |11>
type GateName = 'H' | 'X' | 'Y' | 'Z' | 'T' | 'CNOT';
type CameraPreset = 'lab' | 'cryostat' | 'bloch';

const INV_SQRT2 = 1 / Math.SQRT2;
const INITIAL_STATE: TwoQubitState = [
  [1, 0],
  [0, 0],
  [0, 0],
  [0, 0],
];

function cAdd(a: Complex, b: Complex): Complex {
  return [a[0] + b[0], a[1] + b[1]];
}
function cMul(a: Complex, b: Complex): Complex {
  return [a[0] * b[0] - a[1] * b[1], a[0] * b[1] + a[1] * b[0]];
}
function cConj(a: Complex): Complex {
  return [a[0], -a[1]];
}
function cAbs2(a: Complex): number {
  return a[0] * a[0] + a[1] * a[1];
}

function applyQuantumGate(state: TwoQubitState, gate: GateName): TwoQubitState {
  const [c00, c01, c10, c11] = state;
  if (gate === 'H') {
    const s: Complex = [INV_SQRT2, 0];
    const ms: Complex = [-INV_SQRT2, 0];
    return [
      cAdd(cMul(s, c00), cMul(s, c10)),
      cAdd(cMul(s, c01), cMul(s, c11)),
      cAdd(cMul(s, c00), cMul(ms, c10)),
      cAdd(cMul(s, c01), cMul(ms, c11)),
    ];
  }
  if (gate === 'X') {
    return [c10, c11, c00, c01];
  }
  if (gate === 'Y') {
    return [
      cMul([0, -1], c10),
      cMul([0, -1], c11),
      cMul([0, 1], c00),
      cMul([0, 1], c01),
    ];
  }
  if (gate === 'Z') {
    return [c00, c01, [-c10[0], -c10[1]], [-c11[0], -c11[1]]];
  }
  if (gate === 'T') {
    const phase: Complex = [INV_SQRT2, INV_SQRT2];
    return [c00, c01, cMul(phase, c10), cMul(phase, c11)];
  }
  // CNOT with Q0 control, Q1 target: swaps |10> and |11>
  return [c00, c01, c11, c10];
}

function computeBlochAndEntanglement(state: TwoQubitState) {
  const [c00, c01, c10, c11] = state;
  // Reduced density matrix of Q0: rho00, rho11, rho01
  const rho00 = cAbs2(c00) + cAbs2(c01);
  const rho11 = cAbs2(c10) + cAbs2(c11);
  const rho01 = cAdd(cMul(c00, cConj(c10)), cMul(c01, cConj(c11)));

  const rx = 2 * rho01[0];
  const ry = -2 * rho01[1];
  const rz = rho00 - rho11;

  // Concurrence C = 2 |c00*c11 - c01*c10|
  const det = cAdd(cMul(c00, c11), [-cMul(c01, c10)[0], -cMul(c01, c10)[1]]);
  const concurrence = Math.min(1, 2 * Math.sqrt(cAbs2(det)));

  const probs = [cAbs2(c00), cAbs2(c01), cAbs2(c10), cAbs2(c11)];
  return { rx, ry, rz, concurrence, probs };
}

export const QuantumSimulation3D: React.FC<QuantumSimulation3DProps> = ({ onClose, onComplete }) => {
  const { language } = useLanguage();
  const vi = language === 'vi';
  const mountRef = useRef<HTMLDivElement>(null);
  const [webglError, setWebglError] = useState(false);

  // Quantum lab state
  const [tempMk, setTempMk] = useState<number>(120); // Start warm (120 mK) so student cools down to ~15 mK
  const [qState, setQState] = useState<TwoQubitState>(INITIAL_STATE);
  const [circuitHistory, setCircuitHistory] = useState<GateName[]>([]);
  const [cameraPreset, setCameraPreset] = useState<CameraPreset>('lab');
  const [measurementCounts, setMeasurementCounts] = useState<number[] | null>(null);
  const [statusMessage, setStatusMessage] = useState<string>('');
  const [reflectionAnswer, setReflectionAnswer] = useState<string>('');
  const [reflectionSaved, setReflectionSaved] = useState<boolean>(false);

  // Physics telemetry derived from state & cryogenic temperature
  const metrics = useMemo(() => {
    const { rx, ry, rz, concurrence, probs } = computeBlochAndEntanglement(qState);
    const optimalTemp = tempMk <= 22;
    // Coherence T2 drops exponentially as temperature rises above 15 mK
    const t2Us = Math.max(8, Math.round(240 * Math.exp(-(tempMk - 15) / 68)));
    const fidelity = Math.max(61.5, Math.min(99.85, Number((99.85 - Math.max(0, tempMk - 15) * 0.145).toFixed(2))));
    const noiseRate = Math.max(0.002, Math.min(0.45, (tempMk - 15) / 480));
    const noisyProbs = probs.map((p) => p * (1 - noiseRate) + 0.25 * noiseRate);
    return { rx, ry, rz, concurrence, probs, noisyProbs, optimalTemp, t2Us, fidelity, noiseRate };
  }, [qState, tempMk]);

  const isEntangled = metrics.concurrence > 0.7;
  const missionStep1Done = metrics.optimalTemp;
  const missionStep2Done = isEntangled;
  const missionStep3Done = measurementCounts !== null && missionStep1Done && missionStep2Done;

  // Live refs for Three.js loop
  const liveRef = useRef({
    rx: 0,
    ry: 0,
    rz: 1,
    concurrence: 0,
    tempMk: 120,
    pulseFlash: 0,
    measureWave: 0,
  });
  liveRef.current.rx = metrics.rx;
  liveRef.current.ry = metrics.ry;
  liveRef.current.rz = metrics.rz;
  liveRef.current.concurrence = metrics.concurrence;
  liveRef.current.tempMk = tempMk;

  // Camera orbit refs
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);
  const targetOrbitRef = useRef({ theta: 0.34, phi: 1.24, radius: 11.4, lookX: 0.25, lookY: 0.35 });
  const currentOrbitRef = useRef({ theta: 0.34, phi: 1.24, radius: 11.4, lookX: 0.25, lookY: 0.35 });
  const isDraggingRef = useRef(false);
  const prevMouseRef = useRef({ x: 0, y: 0 });

  const applyCameraPreset = (preset: CameraPreset) => {
    setCameraPreset(preset);
    if (preset === 'lab') {
      targetOrbitRef.current = { theta: 0.34, phi: 1.24, radius: 11.4, lookX: 0.25, lookY: 0.35 };
    } else if (preset === 'cryostat') {
      targetOrbitRef.current = { theta: 0.55, phi: 1.32, radius: 7.4, lookX: -1.9, lookY: 0.25 };
    } else {
      targetOrbitRef.current = { theta: -0.25, phi: 1.28, radius: 6.6, lookX: 2.35, lookY: 0.25 };
    }
  };

  useEffect(() => {
    if (!mountRef.current) return;
    const container = mountRef.current;
    const width = container.clientWidth || 840;
    const height = container.clientHeight || 520;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(42, width / height, 0.1, 100);
    cameraRef.current = camera;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
      renderer.setSize(width, height);
      renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
      renderer.shadowMap.enabled = true;
      renderer.shadowMap.type = THREE.PCFSoftShadowMap;
      container.appendChild(renderer.domElement);
    } catch (err) {
      console.warn('Quantum 3D WebGL init failed:', err);
      setWebglError(true);
      return;
    }

    // Core lights (enhanced by createLabStudio)
    const ambient = new THREE.AmbientLight(0xdbeafe, 0.45);
    scene.add(ambient);

    const keyLight = new THREE.DirectionalLight(0xfff5e4, 2.2);
    keyLight.position.set(7, 12, 8);
    keyLight.castShadow = true;
    scene.add(keyLight);

    const cryoPointLight = new THREE.PointLight(0x22d3ee, 2.4, 12);
    cryoPointLight.position.set(-1.9, -1.2, 0.8);
    scene.add(cryoPointLight);

    const blochPointLight = new THREE.PointLight(0x818cf8, 2.2, 12);
    blochPointLight.position.set(2.35, 0.5, 1.2);
    scene.add(blochPointLight);

    // =========================================================================
    // 1. GOLDEN CHANDELIER DILUTION REFRIGERATOR (Left Hero: x = -1.9)
    // =========================================================================
    const cryoGroup = new THREE.Group();
    cryoGroup.position.set(-1.9, 0.2, 0);
    scene.add(cryoGroup);

    const goldMat = new THREE.MeshStandardMaterial({
      color: 0xf0be59,
      metalness: 0.94,
      roughness: 0.2,
    });
    const copperMat = new THREE.MeshStandardMaterial({
      color: 0xc87a4b,
      metalness: 0.9,
      roughness: 0.26,
    });
    const steelMat = new THREE.MeshStandardMaterial({
      color: 0xb6c4d1,
      metalness: 0.92,
      roughness: 0.22,
    });
    const darkMetalMat = new THREE.MeshStandardMaterial({
      color: 0x1a2235,
      metalness: 0.72,
      roughness: 0.35,
    });

    // 5 Thermal Isolation Plates (300K, 50K, 4K, 800mK Still, 15mK Mixing Chamber)
    const plateSpecs = [
      { y: 2.65, r: 1.48, h: 0.14 }, // 300K Top Flange
      { y: 1.75, r: 1.32, h: 0.11 }, // 50K Stage
      { y: 0.85, r: 1.18, h: 0.11 }, // 4K Stage
      { y: -0.05, r: 1.04, h: 0.1 }, // 800 mK Still
      { y: -0.92, r: 0.9, h: 0.1 },  // 15 mK Mixing Chamber
    ];
    plateSpecs.forEach((p, idx) => {
      const plate = new THREE.Mesh(new THREE.CylinderGeometry(p.r, p.r, p.h, 48), idx === 0 ? steelMat : goldMat);
      plate.position.y = p.y;
      plate.castShadow = true;
      plate.receiveShadow = true;
      cryoGroup.add(plate);

      // Precision chamfer ring along flange edge
      const rim = new THREE.Mesh(new THREE.TorusGeometry(p.r, 0.022, 10, 48), idx === 0 ? goldMat : copperMat);
      rim.rotation.x = Math.PI / 2;
      rim.position.y = p.y + p.h * 0.45;
      cryoGroup.add(rim);
    });

    // Vertical structural suspension rods
    for (let i = 0; i < 6; i++) {
      const a = (i * Math.PI) / 3;
      const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.032, 3.65, 10), steelMat);
      rod.position.set(Math.cos(a) * 0.76, 0.85, Math.sin(a) * 0.76);
      cryoGroup.add(rod);
    }

    // Center vacuum core column + attenuator canisters
    const centerCore = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.15, 3.5, 20), copperMat);
    centerCore.position.y = 0.85;
    cryoGroup.add(centerCore);

    // 10 Semi-rigid copper RF microwave coaxial lines descending to QPU
    const coaxCurves: THREE.CatmullRomCurve3[] = [];
    for (let i = 0; i < 10; i++) {
      const a = (i * Math.PI * 2) / 10;
      const pts = [
        new THREE.Vector3(Math.cos(a) * 1.15, 2.6, Math.sin(a) * 1.15),
        new THREE.Vector3(Math.cos(a + 0.18) * 1.05, 1.75, Math.sin(a + 0.18) * 1.05),
        new THREE.Vector3(Math.cos(a + 0.32) * 0.92, 0.85, Math.sin(a + 0.32) * 0.92),
        new THREE.Vector3(Math.cos(a + 0.44) * 0.76, -0.05, Math.sin(a + 0.44) * 0.76),
        new THREE.Vector3(Math.cos(a + 0.55) * 0.56, -0.92, Math.sin(a + 0.55) * 0.56),
        new THREE.Vector3(Math.cos(a + 0.6) * 0.32, -1.48, Math.sin(a + 0.6) * 0.32),
      ];
      const curve = new THREE.CatmullRomCurve3(pts);
      coaxCurves.push(curve);
      const cable = new THREE.Mesh(new THREE.TubeGeometry(curve, 36, 0.016, 6, false), copperMat);
      cryoGroup.add(cable);

      // Gold RF attenuator barrel at 4K stage
      const att = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.036, 0.18, 10), goldMat);
      att.position.set(Math.cos(a + 0.32) * 0.92, 0.45, Math.sin(a + 0.32) * 0.92);
      cryoGroup.add(att);
    }

    // Microwave RF Pulse Photons cascading down coaxial cables
    const rfPulseMat = new THREE.MeshStandardMaterial({
      color: 0x38bdf8,
      emissive: 0x22d3ee,
      emissiveIntensity: 3.5,
      roughness: 0.1,
    });
    const rfPulses = coaxCurves.map((_, idx) => {
      const m = new THREE.Mesh(new THREE.SphereGeometry(0.045, 10, 10), rfPulseMat);
      cryoGroup.add(m);
      return { mesh: m, curveIdx: idx, offset: idx / coaxCurves.length };
    });

    // Bottom QPU Superconducting Chip Carrier (15 mK Stage: y = -1.55)
    const qpuHousing = new THREE.Mesh(new THREE.CylinderGeometry(0.56, 0.5, 0.24, 32), goldMat);
    qpuHousing.position.y = -1.45;
    cryoGroup.add(qpuHousing);

    const qpuChipSubstrate = new THREE.Mesh(beveledBox(0.72, 0.09, 0.72), darkMetalMat);
    qpuChipSubstrate.position.y = -1.62;
    cryoGroup.add(qpuChipSubstrate);

    // 3x3 Superconducting Transmon Qubit Grid glowing underneath QPU
    const qubitNodes: THREE.Mesh[] = [];
    for (let gx = -1; gx <= 1; gx++) {
      for (let gz = -1; gz <= 1; gz++) {
        const qMat = new THREE.MeshStandardMaterial({
          color: 0x67e8f9,
          emissive: (gx + gz) % 2 === 0 ? 0x22d3ee : 0xa855f7,
          emissiveIntensity: 2.4,
          roughness: 0.15,
        });
        const node = new THREE.Mesh(beveledBox(0.14, 0.05, 0.14), qMat);
        node.position.set(gx * 0.21, -1.68, gz * 0.21);
        cryoGroup.add(node);
        qubitNodes.push(node);
      }
    }

    // Translucent Cryogenic Shielding Glass Cylinder + Cold Mist Halo
    const shieldGlass = new THREE.Mesh(
      new THREE.CylinderGeometry(1.56, 1.56, 4.65, 48, 1, true),
      new THREE.MeshPhysicalMaterial({
        color: 0xbae6fd,
        roughness: 0.08,
        metalness: 0.05,
        transmission: 0.45,
        transparent: true,
        opacity: 0.11,
        side: THREE.DoubleSide,
        depthWrite: false,
      })
    );
    shieldGlass.position.y = 0.35;
    cryoGroup.add(shieldGlass);

    const cryoHaloTex = createGlowSpriteTexture('#38bdf8');
    const cryoMistSprite = new THREE.Sprite(
      new THREE.SpriteMaterial({
        map: cryoHaloTex,
        color: 0x67e8f9,
        transparent: true,
        opacity: 0.22,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      })
    );
    cryoMistSprite.position.set(0, -1.55, 0);
    cryoMistSprite.scale.set(2.8, 2.8, 1);
    cryoGroup.add(cryoMistSprite);

    // =========================================================================
    // 2. INTERACTIVE HOLOGRAPHIC BLOCH SPHERE & ENTANGLEMENT STAGE (Right: x = 2.35)
    // =========================================================================
    const blochStage = new THREE.Group();
    blochStage.position.set(2.35, 0.25, 0);
    scene.add(blochStage);

    // Holographic projector pedestal
    const projBase = new THREE.Mesh(new THREE.CylinderGeometry(1.45, 1.7, 0.28, 36), darkMetalMat);
    projBase.position.y = -2.35;
    blochStage.add(projBase);
    const projRing = new THREE.Mesh(
      new THREE.TorusGeometry(1.38, 0.032, 10, 48),
      new THREE.MeshStandardMaterial({ color: 0x818cf8, emissive: 0x818cf8, emissiveIntensity: 2.2 })
    );
    projRing.rotation.x = Math.PI / 2;
    projRing.position.y = -2.19;
    blochStage.add(projRing);

    const blochRadius = 1.55;
    // Translucent Holographic Glass Sphere
    const sphereMesh = new THREE.Mesh(
      new THREE.SphereGeometry(blochRadius, 48, 36),
      new THREE.MeshPhysicalMaterial({
        color: 0x312e81,
        emissive: 0x1e1b4b,
        emissiveIntensity: 0.35,
        roughness: 0.08,
        metalness: 0.1,
        transmission: 0.35,
        transparent: true,
        opacity: 0.2,
        depthWrite: false,
      })
    );
    blochStage.add(sphereMesh);

    // Equator + 2 Meridian Wire Rings
    const ringGlowMat = new THREE.MeshStandardMaterial({
      color: 0x818cf8,
      emissive: 0x6366f1,
      emissiveIntensity: 1.4,
      transparent: true,
      opacity: 0.72,
    });
    const eqRing = new THREE.Mesh(new THREE.TorusGeometry(blochRadius, 0.016, 10, 64), ringGlowMat);
    eqRing.rotation.x = Math.PI / 2;
    blochStage.add(eqRing);

    const mer1 = new THREE.Mesh(new THREE.TorusGeometry(blochRadius, 0.011, 8, 64), ringGlowMat);
    blochStage.add(mer1);
    const mer2 = new THREE.Mesh(new THREE.TorusGeometry(blochRadius, 0.011, 8, 64), ringGlowMat);
    mer2.rotation.y = Math.PI / 2;
    blochStage.add(mer2);

    // X, Y, Z Bloch Axes & |0> (North Cyan) / |1> (South Magenta) Pole Beacons
    const axisMat = new THREE.MeshBasicMaterial({ color: 0x94a3b8, transparent: true, opacity: 0.45 });
    const zAxis = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, blochRadius * 2.15, 8), axisMat);
    blochStage.add(zAxis);
    const xAxis = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, blochRadius * 2.15, 8), axisMat);
    xAxis.rotation.z = Math.PI / 2;
    blochStage.add(xAxis);
    const yAxis = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, blochRadius * 2.15, 8), axisMat);
    yAxis.rotation.x = Math.PI / 2;
    blochStage.add(yAxis);

    const makeKetSprite = (text: string, color: string) => {
      const c = document.createElement('canvas');
      c.width = 128; c.height = 64;
      const ctx = c.getContext('2d');
      if (ctx) {
        ctx.fillStyle = 'rgba(7,11,24,0.75)';
        ctx.beginPath();
        ctx.roundRect(12, 8, 104, 48, 14);
        ctx.fill();
        ctx.strokeStyle = color;
        ctx.lineWidth = 3;
        ctx.stroke();
        ctx.fillStyle = color;
        ctx.font = 'bold 28px monospace';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(text, 64, 33);
      }
      const tex = new THREE.CanvasTexture(c);
      tex.colorSpace = THREE.SRGBColorSpace;
      const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true }));
      sp.scale.set(0.85, 0.42, 1);
      return sp;
    };

    const ket0 = makeKetSprite('|0⟩', '#22d3ee');
    ket0.position.set(0, blochRadius + 0.38, 0);
    blochStage.add(ket0);

    const ket1 = makeKetSprite('|1⟩', '#f472b6');
    ket1.position.set(0, -blochRadius - 0.38, 0);
    blochStage.add(ket1);

    const ketPlus = makeKetSprite('|+⟩', '#a5b4fc');
    ketPlus.position.set(blochRadius + 0.45, 0, 0);
    blochStage.add(ketPlus);

    // Pole orbs
    const northPole = new THREE.Mesh(
      new THREE.SphereGeometry(0.09, 16, 16),
      new THREE.MeshStandardMaterial({ color: 0x22d3ee, emissive: 0x22d3ee, emissiveIntensity: 2.5 })
    );
    northPole.position.y = blochRadius;
    blochStage.add(northPole);

    const southPole = new THREE.Mesh(
      new THREE.SphereGeometry(0.09, 16, 16),
      new THREE.MeshStandardMaterial({ color: 0xf472b6, emissive: 0xf472b6, emissiveIntensity: 2.5 })
    );
    southPole.position.y = -blochRadius;
    blochStage.add(southPole);

    // Dynamic State Vector Arrow |ψ>
    const vectorPivot = new THREE.Group();
    blochStage.add(vectorPivot);
    const arrowMat = new THREE.MeshStandardMaterial({
      color: 0xfde047,
      emissive: 0xfacc15,
      emissiveIntensity: 2.8,
      roughness: 0.15,
    });
    const arrowShaft = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.036, blochRadius - 0.18, 14), arrowMat);
    arrowShaft.position.y = (blochRadius - 0.18) / 2;
    vectorPivot.add(arrowShaft);
    const arrowTip = new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.28, 16), arrowMat);
    arrowTip.position.y = blochRadius - 0.12;
    vectorPivot.add(arrowTip);

    const tipGlow = new THREE.Sprite(
      new THREE.SpriteMaterial({
        map: createGlowSpriteTexture('#fde047'),
        color: 0xfef08a,
        transparent: true,
        opacity: 0.78,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      })
    );
    tipGlow.position.y = blochRadius;
    tipGlow.scale.set(0.95, 0.95, 1);
    vectorPivot.add(tipGlow);

    // Expanding Measurement Collapse Ring
    const collapseRingMat = new THREE.MeshBasicMaterial({
      color: 0x22d3ee,
      transparent: true,
      opacity: 0,
      side: THREE.DoubleSide,
      blending: THREE.AdditiveBlending,
    });
    const collapseRing = new THREE.Mesh(new THREE.RingGeometry(0.4, 0.56, 40), collapseRingMat);
    collapseRing.rotation.x = Math.PI / 2;
    blochStage.add(collapseRing);

    // =========================================================================
    // 3. QUANTUM ENTANGLEMENT DOUBLE-HELIX BEAM (Connects Cryostat QPU <-> Bloch Sphere)
    // =========================================================================
    const entangleGroup = new THREE.Group();
    scene.add(entangleGroup);
    const entangleBeads: { mesh: THREE.Mesh; t: number; strand: number }[] = [];
    const entMatA = new THREE.MeshStandardMaterial({ color: 0x22d3ee, emissive: 0x22d3ee, emissiveIntensity: 3.4 });
    const entMatB = new THREE.MeshStandardMaterial({ color: 0xe879f9, emissive: 0xd946ef, emissiveIntensity: 3.4 });
    const entGeo = new THREE.SphereGeometry(0.068, 10, 10);
    for (let i = 0; i < 28; i++) {
      const strand = i % 2;
      const m = new THREE.Mesh(entGeo, strand === 0 ? entMatA : entMatB);
      entangleGroup.add(m);
      entangleBeads.push({ mesh: m, t: i / 28, strand });
    }

    // Orbit Mouse & Touch Controls
    const onMouseDown = (e: MouseEvent) => {
      isDraggingRef.current = true;
      prevMouseRef.current = { x: e.clientX, y: e.clientY };
    };
    const onMouseMove = (e: MouseEvent) => {
      if (!isDraggingRef.current) return;
      const dx = e.clientX - prevMouseRef.current.x;
      const dy = e.clientY - prevMouseRef.current.y;
      targetOrbitRef.current.theta -= dx * 0.008;
      targetOrbitRef.current.phi = Math.max(0.28, Math.min(Math.PI / 2 - 0.06, targetOrbitRef.current.phi - dy * 0.008));
      prevMouseRef.current = { x: e.clientX, y: e.clientY };
    };
    const onMouseUp = () => {
      isDraggingRef.current = false;
    };
    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      targetOrbitRef.current.radius = Math.max(5.2, Math.min(18, targetOrbitRef.current.radius + e.deltaY * 0.012));
    };
    const touchStart = (e: TouchEvent) => {
      const t = e.touches[0];
      if (t) onMouseDown({ clientX: t.clientX, clientY: t.clientY } as MouseEvent);
    };
    const touchMove = (e: TouchEvent) => {
      const t = e.touches[0];
      if (t) onMouseMove({ clientX: t.clientX, clientY: t.clientY } as MouseEvent);
    };

    const dom = renderer.domElement;
    dom.addEventListener('mousedown', onMouseDown);
    window.addEventListener('mousemove', onMouseMove);
    window.addEventListener('mouseup', onMouseUp);
    dom.addEventListener('wheel', onWheel, { passive: false });
    dom.addEventListener('touchstart', touchStart, { passive: true });
    dom.addEventListener('touchmove', touchMove, { passive: true });
    window.addEventListener('touchend', onMouseUp);

    const studio = createLabStudio(scene, renderer, camera, container, 'quantum');

    // Smooth vector interpolation helpers
    const currentVec = new THREE.Vector3(0, 1, 0);
    const upVec = new THREE.Vector3(0, 1, 0);
    const targetQuat = new THREE.Quaternion();
    const startTime = performance.now();
    let animId = 0;

    const animate = () => {
      animId = requestAnimationFrame(animate);
      const t = (performance.now() - startTime) * 0.001;
      const live = liveRef.current;

      // Smooth damped camera orbit
      const cur = currentOrbitRef.current;
      const tgt = targetOrbitRef.current;
      cur.theta += (tgt.theta - cur.theta) * 0.1;
      cur.phi += (tgt.phi - cur.phi) * 0.1;
      cur.radius += (tgt.radius - cur.radius) * 0.1;
      cur.lookX += (tgt.lookX - cur.lookX) * 0.1;
      cur.lookY += (tgt.lookY - cur.lookY) * 0.1;

      camera.position.set(
        cur.lookX + cur.radius * Math.sin(cur.phi) * Math.sin(cur.theta),
        cur.lookY + cur.radius * Math.cos(cur.phi),
        cur.radius * Math.sin(cur.phi) * Math.cos(cur.theta)
      );
      camera.lookAt(cur.lookX, cur.lookY, 0);

      // Smooth Bloch state vector mapping: Bloch (rx, ry, rz) -> Three.js (rx, rz, -ry)
      const jitter = live.tempMk > 22 && !studio.reducedMotion ? ((live.tempMk - 20) / 350) * 0.25 : 0;
      const targetDir = new THREE.Vector3(
        live.rx + Math.sin(t * 17) * jitter,
        live.rz + Math.cos(t * 13) * jitter,
        -live.ry + Math.sin(t * 19) * jitter
      );
      const vecLen = Math.max(0.18, Math.min(1, targetDir.length()));
      if (targetDir.lengthSq() < 0.001) targetDir.set(0, 1, 0);
      else targetDir.normalize();

      currentVec.lerp(targetDir, 0.14).normalize();
      targetQuat.setFromUnitVectors(upVec, currentVec);
      vectorPivot.quaternion.slerp(targetQuat, 0.18);
      vectorPivot.scale.set(1, vecLen, 1);

      // Cryostat subtle rotation & cryogenic glow response
      if (!studio.reducedMotion) {
        cryoGroup.rotation.y = Math.sin(t * 0.22) * 0.18;
        blochStage.position.y = 0.25 + Math.sin(t * 1.1) * 0.06;
      }

      // Microwave RF pulses traveling down coax cables to QPU
      const pulseBoost = 1 + live.pulseFlash * 3.5;
      live.pulseFlash = Math.max(0, live.pulseFlash - 0.03);
      rfPulseMat.emissiveIntensity = 2.0 + live.pulseFlash * 4.5;
      rfPulses.forEach((p) => {
        const u = (t * 0.35 * pulseBoost + p.offset) % 1;
        p.mesh.position.copy(coaxCurves[p.curveIdx].getPointAt(u));
        const sc = 0.75 + live.pulseFlash * 0.7;
        p.mesh.scale.setScalar(sc);
      });

      // QPU qubit resonator glow + thermal color shift (cool cyan at 15mK -> warm orange when overheated)
      const heatRatio = Math.max(0, Math.min(1, (live.tempMk - 15) / 220));
      const cryoColor = new THREE.Color(0x22d3ee).lerp(new THREE.Color(0xf97316), heatRatio);
      cryoPointLight.color.copy(cryoColor);
      cryoPointLight.intensity = 2.6 - heatRatio * 0.8 + live.pulseFlash * 2.0;
      (cryoMistSprite.material as THREE.SpriteMaterial).opacity = (1 - heatRatio) * 0.35 + 0.06;
      (cryoMistSprite.material as THREE.SpriteMaterial).color.copy(cryoColor);

      qubitNodes.forEach((node, idx) => {
        const mat = node.material as THREE.MeshStandardMaterial;
        mat.emissiveIntensity = 1.6 + Math.sin(t * 3.2 + idx * 0.9) * 0.8 + live.pulseFlash * 2.5;
      });

      // Entanglement double-helix bridge between QPU (-1.9, -1.35, 0) and Bloch Sphere (2.35, 0.25, 0)
      const entStrength = live.concurrence;
      entangleGroup.visible = entStrength > 0.05;
      if (entangleGroup.visible) {
        entangleBeads.forEach((b) => {
          const u = (b.t + (studio.reducedMotion ? 0 : t * 0.22)) % 1;
          const x = THREE.MathUtils.lerp(-1.9, 2.35, u);
          const archY = Math.sin(u * Math.PI) * 0.85;
          const yBase = THREE.MathUtils.lerp(-1.25, 0.25, u) + archY;
          const helixAngle = u * Math.PI * 6 + t * 3.5 + b.strand * Math.PI;
          const r = 0.24 * Math.sin(u * Math.PI) * entStrength;
          b.mesh.position.set(x, yBase + Math.cos(helixAngle) * r, Math.sin(helixAngle) * r);
          b.mesh.scale.setScalar(0.5 + entStrength * 0.65);
        });
      }

      // Measurement collapse shockwave
      if (live.measureWave > 0.01) {
        live.measureWave = Math.max(0, live.measureWave - 0.025);
        const expand = 1 + (1 - live.measureWave) * 4.2;
        collapseRing.scale.setScalar(expand);
        collapseRingMat.opacity = live.measureWave * 0.9;
      } else {
        collapseRingMat.opacity = 0;
      }

      studio.render();
    };
    animate();

    return () => {
      cancelAnimationFrame(animId);
      dom.removeEventListener('mousedown', onMouseDown);
      window.removeEventListener('mousemove', onMouseMove);
      window.removeEventListener('mouseup', onMouseUp);
      dom.removeEventListener('wheel', onWheel);
      dom.removeEventListener('touchstart', touchStart);
      dom.removeEventListener('touchmove', touchMove);
      window.removeEventListener('touchend', onMouseUp);
      if (dom.parentNode === container) container.removeChild(dom);
      studio.dispose();
      renderer.dispose();
    };
  }, []);

  const handleApplyGate = (gate: GateName) => {
    setQState((prev) => applyQuantumGate(prev, gate));
    setCircuitHistory((prev) => [...prev.slice(-9), gate]);
    setMeasurementCounts(null);
    liveRef.current.pulseFlash = 1.0;
    const desc: Record<GateName, [string, string]> = {
      H: ['Đã bắn xung cổng Hadamard (H): Qubit 0 vào trạng thái chồng chập đều |+⟩!', 'Applied Hadamard (H) pulse: Qubit 0 enters equal superposition |+⟩!'],
      X: ['Đã bắn xung Pauli-X (NOT lượng tử): Đảo cực |0⟩ ↔ |1⟩ trên cầu Bloch.', 'Applied Pauli-X (Quantum NOT): Flipped |0⟩ ↔ |1⟩ on the Bloch sphere.'],
      Y: ['Đã bắn xung Pauli-Y: Xoay trạng thái 180° quanh trục Y lượng tử.', 'Applied Pauli-Y: Rotated state 180° around the quantum Y-axis.'],
      Z: ['Đã bắn xung Pauli-Z: Đảo pha lượng tử 180° quanh trục Z.', 'Applied Pauli-Z: Flipped relative quantum phase by 180°.'],
      T: ['Đã bắn xung cổng T (π/4): Dịch pha chính xác cho thuật toán lượng tử.', 'Applied T-gate (π/4): Shifted phase for universal quantum circuits.'],
      CNOT: ['Đã kích hoạt cổng liên kết CNOT (Q0 → Q1)! Quan sát dải rối lượng tử 3D.', 'Triggered CNOT (Q0 → Q1)! Watch the 3D entanglement helix bridge.'],
    };
    setStatusMessage(desc[gate][vi ? 0 : 1]);
  };

  const handlePresetBell = () => {
    let st = applyQuantumGate(INITIAL_STATE, 'H');
    st = applyQuantumGate(st, 'CNOT');
    setQState(st);
    setCircuitHistory(['H', 'CNOT']);
    setMeasurementCounts(null);
    liveRef.current.pulseFlash = 1.0;
    setStatusMessage(
      vi
        ? 'Đã tạo cặp rối Bell |Φ+⟩ = (|00⟩ + |11⟩)/√2! Hai qubit nay liên kết lượng tử tức thời.'
        : 'Created Bell State |Φ+⟩ = (|00⟩ + |11⟩)/√2! Both qubits are now maximally entangled.'
    );
  };

  const handleReset = () => {
    setQState(INITIAL_STATE);
    setCircuitHistory([]);
    setMeasurementCounts(null);
    liveRef.current.pulseFlash = 0.6;
    setStatusMessage(vi ? 'Đã đặt lại hệ 2 Qubit về trạng thái cơ bản |00⟩.' : 'Reset 2-Qubit register to ground state |00⟩.');
  };

  const handleMeasure = () => {
    const shots = 1024;
    const counts = [0, 0, 0, 0];
    const [p0, p1, p2] = metrics.noisyProbs;
    for (let i = 0; i < shots; i++) {
      const r = Math.random();
      if (r < p0) counts[0]++;
      else if (r < p0 + p1) counts[1]++;
      else if (r < p0 + p1 + p2) counts[2]++;
      else counts[3]++;
    }
    setMeasurementCounts(counts);
    liveRef.current.measureWave = 1.0;
    liveRef.current.pulseFlash = 0.85;
    if (!metrics.optimalTemp) {
      setStatusMessage(
        vi
          ? `Đã đo 1.024 lần ở ${tempMk} mK — nhưng nhiễu nhiệt còn cao! Hãy hạ nhiệt độ buồng siêu lạnh xuống ≤ 20 mK để đạt độ tin cậy > 99%.`
          : `Measured 1,024 shots at ${tempMk} mK — thermal noise is still high! Cool the dilution chamber to ≤ 20 mK for >99% fidelity.`
      );
    } else if (isEntangled) {
      setStatusMessage(
        vi
          ? 'Xuất sắc! Đo 1.024 lần ở nhiệt độ siêu lạnh cho thấy tương quan rối lượng tử cực nét (~50% |00⟩ & ~50% |11⟩)!'
          : 'Excellent! 1,024-shot measurement at cryogenic temperature confirms crisp Bell-state entanglement (~50% |00⟩ & ~50% |11⟩)!'
      );
    } else {
      setStatusMessage(
        vi
          ? 'Đã hoàn tất đo 1.024 lần (shots). Hãy thử bấm H rồi CNOT để tạo cặp rối lượng tử Bell!'
          : 'Completed 1,024-shot measurement. Try applying H then CNOT to generate a Bell entangled pair!'
      );
    }
  };

  const handleSaveReflection = (e: React.FormEvent) => {
    e.preventDefault();
    setReflectionSaved(true);
    onComplete?.();
  };

  const basisLabels = ['|00⟩', '|01⟩', '|10⟩', '|11⟩'];

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="QUANTUM COMPUTING LAB"
      className="lab-backdrop fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4 overflow-y-auto"
    >
      <div className="lab-session lab-quantum rounded-3xl max-w-6xl w-full flex flex-col overflow-hidden my-auto max-h-[96dvh] text-slate-100">
        <LabToolbar name="QUANTUM COMPUTING STUDIO" onClose={onClose} />

        {/* Header */}
        <div className="flex items-center justify-between px-5 py-3.5 border-b border-indigo-500/20 bg-slate-950/70">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-indigo-500/20 text-cyan-300 flex items-center justify-center border border-indigo-400/40">
              <Atom className="w-5 h-5" />
            </div>
            <div>
              <span className="text-[11px] font-bold text-indigo-300 uppercase tracking-wider">
                {vi ? 'CÔNG NGHỆ LƯỢNG TỬ & ĐIỆN TOÁN TIÊN TIẾN' : 'QUANTUM COMPUTING & CRYOGENICS'}
              </span>
              <h2 className="text-base sm:text-lg font-bold text-white">
                {vi
                  ? 'Phòng Lab Máy tính Lượng tử 15 mK & Cầu Bloch 3D'
                  : '15 mK Superconducting Quantum Computer & 3D Bloch Sphere'}
              </h2>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <div className="hidden md:flex items-center gap-1 bg-slate-900/90 p-1 rounded-xl border border-indigo-500/25 text-[11px]">
              {(
                [
                  ['lab', vi ? 'Toàn cảnh' : 'Full Lab'],
                  ['cryostat', vi ? 'Đèn chùm 15 mK' : '15 mK Cryostat'],
                  ['bloch', vi ? 'Cầu Bloch' : 'Bloch Sphere'],
                ] as const
              ).map(([id, label]) => (
                <button
                  key={id}
                  onClick={() => applyCameraPreset(id)}
                  className={`px-2.5 py-1 rounded-lg font-semibold transition ${
                    cameraPreset === id ? 'bg-indigo-600 text-white' : 'text-slate-300 hover:bg-slate-800'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
            <button
              onClick={onClose}
              className="p-2 rounded-xl bg-slate-800 hover:bg-rose-900/60 text-slate-300 hover:text-white"
              title={vi ? 'Đóng' : 'Close'}
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Main Workspace Grid */}
        <div className="flex-1 grid grid-cols-1 lg:grid-cols-12 min-h-0 overflow-y-auto">
          {/* Left 7 Cols: 3D Viewport */}
          <div className="lg:col-span-7 flex flex-col bg-slate-950 relative border-b lg:border-b-0 lg:border-r border-indigo-500/20">
            <div className="lab-viewport flex-1 min-h-[360px] lg:min-h-[460px] relative" ref={mountRef}>
              {webglError && (
                <p role="alert" className="lab-webgl-error">
                  {vi
                    ? 'Thiết bị không khởi tạo được đồ họa 3D WebGL. Bạn vẫn có thể thử nghiệm mạch cổng lượng tử và bảng đo lường bên phải.'
                    : 'WebGL 3D rendering is unavailable on this device. You can still operate the quantum circuit controls on the right.'}
                </p>
              )}

              {/* Live HUD Telemetry Overlay */}
              <div className="pointer-events-none absolute top-3 left-3 right-3 flex flex-wrap items-start justify-between gap-2 text-[11px]">
                <div className="bg-slate-950/75 backdrop-blur-md border border-cyan-500/30 rounded-xl px-3 py-2 space-y-0.5">
                  <div className="flex items-center gap-1.5 text-cyan-300 font-bold">
                    <Snowflake className="w-3.5 h-3.5" />
                    <span>{tempMk} mK</span>
                    <span className={`px-1.5 py-0.5 rounded text-[10px] ${metrics.optimalTemp ? 'bg-emerald-500/20 text-emerald-300' : 'bg-amber-500/20 text-amber-300'}`}>
                      {metrics.optimalTemp ? (vi ? 'Siêu dẫn ổn định' : 'Cryo Optimal') : (vi ? 'Nhiễu nhiệt cao' : 'Thermal Noise')}
                    </span>
                  </div>
                  <div className="text-slate-300 font-mono text-[10px]">
                    T2: <strong className="text-white">{metrics.t2Us} µs</strong> · Fidelity: <strong className="text-cyan-300">{metrics.fidelity}%</strong>
                  </div>
                </div>

                <div className="bg-slate-950/75 backdrop-blur-md border border-indigo-400/30 rounded-xl px-3 py-2 text-right font-mono text-[10px]">
                  <div className="text-indigo-300 font-bold">
                    {isEntangled ? (vi ? '⚛️ RỐI LƯỢNG TỬ (ENTANGLED)' : '⚛️ MAXIMALLY ENTANGLED') : (vi ? 'CẦU BLOCH Q0' : 'Q0 BLOCH VECTOR')}
                  </div>
                  <div className="text-slate-300">
                    X:{metrics.rx.toFixed(2)} Y:{metrics.ry.toFixed(2)} Z:{metrics.rz.toFixed(2)} · C:{metrics.concurrence.toFixed(2)}
                  </div>
                </div>
              </div>

              {/* Mobile View Preset Pills */}
              <div className="absolute bottom-3 left-3 flex md:hidden items-center gap-1 bg-slate-950/80 p-1 rounded-xl border border-indigo-500/30 text-[10px]">
                {(['lab', 'cryostat', 'bloch'] as const).map((id) => (
                  <button
                    key={id}
                    onClick={() => applyCameraPreset(id)}
                    className={`px-2 py-1 rounded-lg font-semibold ${cameraPreset === id ? 'bg-indigo-600 text-white' : 'text-slate-300'}`}
                  >
                    {id === 'lab' ? (vi ? 'Toàn cảnh' : 'Lab') : id === 'cryostat' ? '15 mK' : 'Bloch'}
                  </button>
                ))}
              </div>
            </div>

            {/* Bottom Mission Progress Bar */}
            <div className="px-4 py-3 bg-slate-950/90 border-t border-indigo-500/20 grid grid-cols-3 gap-2 text-[11px]">
              <div className={`px-2.5 py-1.5 rounded-xl border flex items-center gap-1.5 ${missionStep1Done ? 'bg-emerald-500/15 border-emerald-400/40 text-emerald-300' : 'bg-slate-900 border-slate-700 text-slate-400'}`}>
                <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                <span>{vi ? '1. Hạ nhiệt ≤ 20 mK' : '1. Cool ≤ 20 mK'}</span>
              </div>
              <div className={`px-2.5 py-1.5 rounded-xl border flex items-center gap-1.5 ${missionStep2Done ? 'bg-emerald-500/15 border-emerald-400/40 text-emerald-300' : 'bg-slate-900 border-slate-700 text-slate-400'}`}>
                <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                <span>{vi ? '2. Rối Bell (H + CNOT)' : '2. Bell (H + CNOT)'}</span>
              </div>
              <div className={`px-2.5 py-1.5 rounded-xl border flex items-center gap-1.5 ${missionStep3Done ? 'bg-emerald-500/15 border-emerald-400/40 text-emerald-300' : 'bg-slate-900 border-slate-700 text-slate-400'}`}>
                <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                <span>{vi ? '3. Đo 1.024 shots' : '3. Measure 1024 shots'}</span>
              </div>
            </div>
          </div>

          {/* Right 5 Cols: Interactive Quantum Controls & Readout */}
          <div className="lg:col-span-5 p-4 sm:p-5 space-y-4 overflow-y-auto bg-slate-900/80">
            {/* Step 1: Cryogenic Dilution Refrigerator Control */}
            <div className="p-3.5 rounded-2xl bg-slate-950/80 border border-cyan-500/25 space-y-2.5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-cyan-300 flex items-center gap-1.5">
                  <Snowflake className="w-4 h-4" />
                  {vi ? '1. Buồng siêu lạnh (Mixing Chamber)' : '1. Dilution Refrigerator (Mixing Stage)'}
                </span>
                <span className="font-mono text-xs font-bold text-white">{tempMk} mK</span>
              </div>
              <input
                type="range"
                min={15}
                max={250}
                step={5}
                value={tempMk}
                onChange={(e) => setTempMk(Number(e.target.value))}
                aria-label={vi ? 'Nhiệt độ buồng siêu lạnh (mK)' : 'Cryostat temperature (mK)'}
                className="w-full cursor-pointer"
              />
              <div className="flex items-center justify-between text-[10px] text-slate-400">
                <span>15 mK ({vi ? 'lạnh hơn vũ trụ' : 'colder than deep space'})</span>
                <button
                  onClick={() => setTempMk(15)}
                  className="text-cyan-300 hover:text-cyan-200 underline font-semibold"
                >
                  {vi ? 'Làm lạnh chuẩn 15 mK' : 'Cool to 15 mK'}
                </button>
              </div>
            </div>

            {/* Step 2: Quantum Logic Gates */}
            <div className="p-3.5 rounded-2xl bg-slate-950/80 border border-indigo-400/25 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-indigo-300 flex items-center gap-1.5">
                  <Cpu className="w-4 h-4" />
                  {vi ? '2. Điều khiển cổng lượng tử (Qiskit / Pulse)' : '2. Quantum Logic Gates (RF Pulses)'}
                </span>
                <button
                  onClick={handleReset}
                  className="text-[11px] text-slate-400 hover:text-white flex items-center gap-1"
                >
                  <RotateCcw className="w-3 h-3" /> {vi ? 'Đặt lại |00⟩' : 'Reset |00⟩'}
                </button>
              </div>

              <div className="grid grid-cols-3 gap-2">
                {(
                  [
                    ['H', vi ? 'Hadamard' : 'Superpose', 'bg-cyan-600/25 border-cyan-400/50 text-cyan-200 hover:bg-cyan-600/40'],
                    ['X', 'Pauli-X', 'bg-rose-600/25 border-rose-400/50 text-rose-200 hover:bg-rose-600/40'],
                    ['Y', 'Pauli-Y', 'bg-amber-600/25 border-amber-400/50 text-amber-200 hover:bg-amber-600/40'],
                    ['Z', 'Pauli-Z', 'bg-emerald-600/25 border-emerald-400/50 text-emerald-200 hover:bg-emerald-600/40'],
                    ['T', 'π/4 Phase', 'bg-violet-600/25 border-violet-400/50 text-violet-200 hover:bg-violet-600/40'],
                    ['CNOT', vi ? 'Rối Q0→Q1' : 'Entangle', 'bg-fuchsia-600/30 border-fuchsia-400/60 text-fuchsia-200 hover:bg-fuchsia-600/45'],
                  ] as const
                ).map(([gate, sub, cls]) => (
                  <button
                    key={gate}
                    onClick={() => handleApplyGate(gate)}
                    className={`px-2.5 py-2 rounded-xl border text-center transition ${cls}`}
                  >
                    <div className="text-sm font-black font-mono leading-none">{gate}</div>
                    <div className="text-[10px] opacity-85 mt-1">{sub}</div>
                  </button>
                ))}
              </div>

              <div className="flex items-center gap-2 pt-1">
                <button
                  onClick={handlePresetBell}
                  className="flex-1 px-3 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold flex items-center justify-center gap-1.5"
                >
                  <Waves className="w-3.5 h-3.5" />
                  <span>{vi ? 'Tạo nhanh Rối Bell |Φ+⟩' : 'Preset: Bell State |Φ+⟩'}</span>
                </button>
                <button
                  onClick={handleMeasure}
                  className="flex-1 px-3 py-2 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 text-xs font-black flex items-center justify-center gap-1.5"
                >
                  <Play className="w-3.5 h-3.5 fill-current" />
                  <span>{vi ? 'Đo 1.024 shots' : 'Measure 1024'}</span>
                </button>
              </div>

              {/* Active Circuit Tape */}
              <div className="text-[11px] text-slate-400 flex items-center gap-1.5 flex-wrap pt-1 border-t border-slate-800">
                <span className="font-semibold text-slate-300">{vi ? 'Mạch hiện tại:' : 'Circuit:'}</span>
                <span className="font-mono text-cyan-300">|00⟩</span>
                {circuitHistory.map((g, i) => (
                  <span key={i} className="px-1.5 py-0.5 rounded bg-indigo-500/20 border border-indigo-400/30 text-indigo-200 font-mono text-[10px]">
                    → {g}
                  </span>
                ))}
              </div>
            </div>

            {/* Live Status Feedback */}
            {statusMessage && (
              <div className="p-3 rounded-xl bg-indigo-950/80 border border-indigo-400/30 text-xs text-indigo-100 leading-relaxed flex items-start gap-2">
                <Sparkles className="w-4 h-4 text-cyan-300 shrink-0 mt-0.5" />
                <span>{statusMessage}</span>
              </div>
            )}

            {/* Step 3: Probability / 1024-Shot Measurement Histogram */}
            <div className="p-3.5 rounded-2xl bg-slate-950/80 border border-slate-700/70 space-y-2.5">
              <div className="flex items-center justify-between text-xs">
                <span className="font-bold text-slate-200 flex items-center gap-1.5">
                  <Zap className="w-3.5 h-3.5 text-amber-400" />
                  {measurementCounts
                    ? vi
                      ? 'Kết quả đo thực nghiệm (1.024 shots)'
                      : 'Experimental Measurement (1,024 shots)'
                    : vi
                      ? 'Xác suất lý thuyết có tính nhiễu nhiệt'
                      : 'State Probabilities (with thermal noise)'}
                </span>
                <span className="text-[10px] font-mono text-slate-400">2-Qubit Register</span>
              </div>

              <div className="grid grid-cols-4 gap-2 pt-1">
                {basisLabels.map((lbl, idx) => {
                  const pct = measurementCounts
                    ? Math.round((measurementCounts[idx] / 1024) * 100)
                    : Math.round(metrics.noisyProbs[idx] * 100);
                  return (
                    <div key={lbl} className="bg-slate-900 rounded-xl p-2 border border-slate-800 flex flex-col items-center">
                      <div className="w-full h-16 bg-slate-950 rounded-lg flex items-end overflow-hidden p-1">
                        <div
                          className="w-full rounded-sm bg-gradient-to-t from-indigo-500 to-cyan-400 transition-all duration-300"
                          style={{ height: `${Math.max(4, pct)}%` }}
                        />
                      </div>
                      <span className="font-mono text-xs font-bold text-white mt-1.5">{lbl}</span>
                      <span className="text-[10px] text-cyan-300 font-mono">
                        {measurementCounts ? `${measurementCounts[idx]} (${pct}%)` : `${pct}%`}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Career Insight & Kolb Reflection */}
            <details className="lab-help p-3.5 rounded-2xl bg-slate-950/60 border border-slate-800 text-xs text-slate-300 space-y-2">
              <summary className="font-bold text-indigo-300 cursor-pointer">
                <HelpCircle className="w-3.5 h-3.5" />
                {vi ? 'Phản tư nghề Lượng tử & Lộ trình tại Việt Nam' : 'Quantum Career Reflection & Roadmap'}
              </summary>
              <p className="text-[11px] text-slate-400 leading-relaxed">
                {vi
                  ? 'Tại Việt Nam 2025–2026, công nghệ lượng tử là công nghệ chiến lược quốc gia (ĐHQGHN, ĐH Bách khoa & UIT ĐHQG-HCM, ĐH Quang Trung, VIASM). Bạn không nhất thiết phải có bằng Tiến sĩ — kỹ sư phần mềm Python/Qiskit và chuyên gia Mật mã Hậu lượng tử (NIST PQC) đang cực kỳ khan hiếm!'
                  : 'Quantum computing spans software (Python/Qiskit/Cirq), superconducting & photonic hardware, and Post-Quantum Cryptography (NIST ML-KEM/ML-DSA). Strong linear algebra, physics, and Python open doors globally.'}
              </p>
              <form onSubmit={handleSaveReflection} className="space-y-2 pt-1">
                <textarea
                  rows={2}
                  value={reflectionAnswer}
                  onChange={(e) => setReflectionAnswer(e.target.value)}
                  placeholder={
                    vi
                      ? 'Cảm nhận của em sau khi điều khiển buồng 15 mK và tạo cặp rối lượng tử?'
                      : 'How did you feel operating the 15 mK cryostat and entangling qubits?'
                  }
                  className="w-full rounded-xl bg-slate-900 border border-slate-700 p-2.5 text-xs text-white focus:outline-none focus:border-cyan-400"
                />
                <div className="flex items-center justify-between">
                  {reflectionSaved ? (
                    <span className="text-emerald-400 font-bold flex items-center gap-1 text-[11px]">
                      <ShieldCheck className="w-3.5 h-3.5" /> {vi ? 'Đã lưu ghi chú phản tư!' : 'Reflection saved!'}
                    </span>
                  ) : (
                    <span className="text-[10px] text-slate-500">{vi ? 'Ghi chú học tập cá nhân' : 'Personal reflection'}</span>
                  )}
                  <button
                    type="submit"
                    className="px-3 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold"
                  >
                    {vi ? 'Lưu phản tư' : 'Save Reflection'}
                  </button>
                </div>
              </form>
            </details>
          </div>
        </div>
      </div>
    </div>
  );
};
