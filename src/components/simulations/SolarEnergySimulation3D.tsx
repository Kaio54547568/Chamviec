import React, { useEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import {
  AlertTriangle,
  BatteryCharging,
  CheckCircle2,
  Pause,
  Play,
  ShieldCheck,
  Sun,
  Zap,
} from 'lucide-react';
import { beveledBox } from './labGeometry';
import { createGlowSpriteTexture, createLabStudio } from './labStudio';
import {
  LabWorkspaceLayout,
  type LabCameraPreset,
  type LabLegendItem,
  type LabMetricPill,
  type LabStepItem,
} from './LabWorkspaceLayout';
import { useLanguage } from '../../i18n/LanguageContext';

export interface SolarLabCompletionPayload {
  labId: string;
  completedAt: string;
  summary: string;
  reflection?: string;
  metrics?: Record<string, string | number | boolean>;
}

export interface SolarEnergySimulation3DProps {
  onClose: () => void;
  onComplete?: (payload?: SolarLabCompletionPayload) => void;
}

type ZoneId = 'A' | 'B' | 'C' | 'D' | 'E' | 'F';
type AzimuthId = 'south' | 'southeast' | 'southwest' | 'east' | 'west';
type CameraPreset = 'overview' | 'panels' | 'inverter' | 'sun';

interface RoofZoneSpec {
  id: ZoneId;
  x: number;
  z: number;
  labelVi: string;
  labelEn: string;
  obstacleVi: string;
  obstacleEn: string;
  shadingProfile: 'morning' | 'afternoon' | 'edge' | 'clear';
}

const ROOF_ZONES: RoofZoneSpec[] = [
  {
    id: 'A',
    x: 2.35,
    z: -2.05,
    labelVi: 'Vùng A (Đông-Bắc)',
    labelEn: 'Zone A (North-East)',
    obstacleVi: 'Gần tum thang mái — bị che bóng nặng buổi sáng (06:00–10:30)',
    obstacleEn: 'Next to stairwell bulkhead — heavy morning shading (06:00–10:30)',
    shadingProfile: 'morning',
  },
  {
    id: 'B',
    x: -2.35,
    z: -2.05,
    labelVi: 'Vùng B (Tây-Bắc)',
    labelEn: 'Zone B (North-West)',
    obstacleVi: 'Sát bồn nước inox — bị che bóng cục bộ buổi chiều (13:00–17:30)',
    obstacleEn: 'Next to steel water tank — heavy afternoon shading (13:00–17:30)',
    shadingProfile: 'afternoon',
  },
  {
    id: 'C',
    x: 2.25,
    z: 0.35,
    labelVi: 'Vùng C (Giữa mái Đông)',
    labelEn: 'Zone C (Mid-East)',
    obstacleVi: 'Khoảng mái thoáng nắng cả ngày',
    obstacleEn: 'Clear unshaded rooftop section all day',
    shadingProfile: 'clear',
  },
  {
    id: 'D',
    x: -2.25,
    z: 0.35,
    labelVi: 'Vùng D (Giữa mái Tây)',
    labelEn: 'Zone D (Mid-West)',
    obstacleVi: 'Khoảng mái thoáng nắng cả ngày',
    obstacleEn: 'Clear unshaded rooftop section all day',
    shadingProfile: 'clear',
  },
  {
    id: 'E',
    x: 2.25,
    z: 2.45,
    labelVi: 'Vùng E (Viền Nam-Đông)',
    labelEn: 'Zone E (South-East)',
    obstacleVi: 'Mặt thoáng hướng Nam, nhận bức xạ ổn định',
    obstacleEn: 'Open southern exposure with stable irradiance',
    shadingProfile: 'clear',
  },
  {
    id: 'F',
    x: -2.25,
    z: 2.45,
    labelVi: 'Vùng F (Viền Nam-Tây)',
    labelEn: 'Zone F (South-West)',
    obstacleVi: 'Thoáng nắng chính diện, hơi sát tường lan can thấp đầu giờ sáng',
    obstacleEn: 'Open southern exposure, minimal low parapet edge at early dawn',
    shadingProfile: 'edge',
  },
];

const AZIMUTH_OPTIONS: {
  id: AzimuthId;
  deg: number;
  rotY: number;
  labelVi: string;
  labelEn: string;
  factor: number;
}[] = [
  { id: 'south', deg: 180, rotY: 0, labelVi: 'Nam (180°)', labelEn: 'South (180°)', factor: 1.0 },
  { id: 'southeast', deg: 135, rotY: Math.PI / 4, labelVi: 'Đông Nam (135°)', labelEn: 'South-East (135°)', factor: 0.96 },
  { id: 'southwest', deg: 225, rotY: -Math.PI / 4, labelVi: 'Tây Nam (225°)', labelEn: 'South-West (225°)', factor: 0.96 },
  { id: 'east', deg: 90, rotY: Math.PI / 2, labelVi: 'Đông (90°)', labelEn: 'East (90°)', factor: 0.87 },
  { id: 'west', deg: 270, rotY: -Math.PI / 2, labelVi: 'Tây (270°)', labelEn: 'West (270°)', factor: 0.86 },
];

// Educational model constants (transparently disclosed in UI)
const PANEL_WP = 550; // 550 Wp per monocrystalline panel (0.55 kWp)
const PANEL_FOOTPRINT_M2 = 3.22; // 2.58 m² glass + 1.25× maintenance walkway factor
const MAX_ROOF_AREA_M2 = 64;
const SYSTEM_PR = 0.86; // 14% assumed thermal, wiring, and inverter losses
const PEAK_SUN_HOURS_BASE = 5.2; // kWh/m²/day sunny Vietnam reference day
const COST_PER_KWP_MILLION_VND = 13.5; // Educational illustrative cost
const BESS_CAPACITY_KWH = 10;
const BESS_ROUNDTRIP_EFF = 0.9;
const BESS_COST_MILLION_VND = 55;
const TARGET_DAILY_LOAD_KWH = 26.0;
const TARGET_COVERAGE_PCT = 75;
const MAX_BUDGET_MILLION_VND = 155;

// Hourly building load profile (06:00 - 22:00, sums to 26.0 kWh/day)
const HOURLY_LOAD_KW: Record<number, number> = {
  6: 0.8,
  7: 1.1,
  8: 1.4,
  9: 1.7,
  10: 1.9,
  11: 2.1,
  12: 2.2,
  13: 2.1,
  14: 2.0,
  15: 1.8,
  16: 1.6,
  17: 1.5,
  18: 1.7,
  19: 1.8,
  20: 1.3,
  21: 1.0,
};

function zoneShadingAtHour(profile: RoofZoneSpec['shadingProfile'], hour: number): number {
  if (profile === 'clear') return 0;
  if (profile === 'edge') {
    return hour < 7.5 ? 0.14 : 0;
  }
  if (profile === 'morning') {
    if (hour <= 10.5) {
      const t = Math.max(0, Math.min(1, (10.5 - hour) / 4.5));
      return 0.25 + t * 0.5; // up to 75% shaded in early morning
    }
    return 0.04;
  }
  // afternoon (water tank)
  if (hour >= 12.5) {
    const t = Math.max(0, Math.min(1, (hour - 12.5) / 5.0));
    return 0.22 + t * 0.52; // up to 74% shaded in afternoon
  }
  return 0.03;
}

function tiltEfficiencyFactor(tiltDeg: number): number {
  // Optimal tilt for ~16°–21°N Vietnam is ~15°
  const diff = Math.abs(tiltDeg - 15);
  return Math.max(0.76, 1 - diff * 0.0052 - (diff > 20 ? (diff - 20) * 0.003 : 0));
}

function createSolarCellTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = '#0c1f3d';
  ctx.fillRect(0, 0, 256, 512);

  // 6x12 monocrystalline cell grid
  const cols = 6;
  const rows = 12;
  const cw = 256 / cols;
  const ch = 512 / rows;
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const grad = ctx.createLinearGradient(c * cw, r * ch, (c + 1) * cw, (r + 1) * ch);
      grad.addColorStop(0, '#102b57');
      grad.addColorStop(0.5, '#173b73');
      grad.addColorStop(1, '#0d2347');
      ctx.fillStyle = grad;
      ctx.fillRect(c * cw + 2, r * ch + 2, cw - 4, ch - 4);
    }
  }
  // Silver micro-busbars
  ctx.strokeStyle = 'rgba(203, 213, 225, 0.35)';
  ctx.lineWidth = 1;
  for (let c = 0; c < cols; c++) {
    const bx1 = c * cw + cw * 0.33;
    const bx2 = c * cw + cw * 0.67;
    ctx.beginPath();
    ctx.moveTo(bx1, 0);
    ctx.lineTo(bx1, 512);
    ctx.moveTo(bx2, 0);
    ctx.lineTo(bx2, 512);
    ctx.stroke();
  }
  // Cell gap lines
  ctx.strokeStyle = 'rgba(226, 232, 240, 0.55)';
  ctx.lineWidth = 2;
  for (let c = 1; c < cols; c++) {
    ctx.beginPath();
    ctx.moveTo(c * cw, 0);
    ctx.lineTo(c * cw, 512);
    ctx.stroke();
  }
  for (let r = 1; r < rows; r++) {
    ctx.beginPath();
    ctx.moveTo(0, r * ch);
    ctx.lineTo(256, r * ch);
    ctx.stroke();
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export const SolarEnergySimulation3D: React.FC<SolarEnergySimulation3DProps> = ({
  onClose,
  onComplete,
}) => {
  const { language } = useLanguage();
  const vi = language === 'vi';
  const mountRef = useRef<HTMLDivElement>(null);

  const [webglError, setWebglError] = useState(false);
  const [contextLost, setContextLost] = useState(false);
  const [activeStep, setActiveStep] = useState(0);

  // Initial flawed contractor layout (fault scenario built-in!)
  const [activeZones, setActiveZones] = useState<ZoneId[]>(['A', 'B']);
  const [panelsPerZone, setPanelsPerZone] = useState<number>(4); // 2..4 panels per active zone
  const [tiltDeg, setTiltDeg] = useState<number>(42); // Too steep initially
  const [azimuth, setAzimuth] = useState<AzimuthId>('west'); // Suboptimal orientation initially
  const [bessEnabled, setBessEnabled] = useState<boolean>(false);
  const [timeOfDay, setTimeOfDay] = useState<number>(15.0); // 15:00 afternoon — water tank casts visible shadow on Zone B!
  const [autoPlayDay, setAutoPlayDay] = useState<boolean>(false);
  const [cameraPreset, setCameraPreset] = useState<CameraPreset>('overview');
  const [inspectedItem, setInspectedItem] = useState<string>('zone-B');
  const [statusNote, setStatusNote] = useState<string>('');
  const [hasScrubbedTime, setHasScrubbedTime] = useState<boolean>(false);
  const [accepted3D, setAccepted3D] = useState<boolean>(false);
  const [reflectionText, setReflectionText] = useState<string>('');
  const [reflectionSaved, setReflectionSaved] = useState<boolean>(false);

  // Derived solar engineering telemetry
  const telemetry = useMemo(() => {
    const azSpec = AZIMUTH_OPTIONS.find((a) => a.id === azimuth) || AZIMUTH_OPTIONS[0];
    const totalPanels = activeZones.length * panelsPerZone;
    const capacityKwp = Number(((totalPanels * PANEL_WP) / 1000).toFixed(2));
    const areaUsedM2 = Number((totalPanels * PANEL_FOOTPRINT_M2).toFixed(1));
    const areaExceeded = areaUsedM2 > MAX_ROOF_AREA_M2;

    const tiltFactor = tiltEfficiencyFactor(tiltDeg);
    const orientFactor = azSpec.factor * tiltFactor;

    const selectedSpecs = ROOF_ZONES.filter((z) => activeZones.includes(z.id));
    const hasShadedZone = selectedSpecs.some(
      (z) => z.shadingProfile === 'morning' || z.shadingProfile === 'afternoon'
    );

    // Hourly simulation from 06:00 to 21:00
    const hourly: {
      hour: number;
      pvKw: number;
      loadKw: number;
      shadingLoss: number;
      bessSocKwh: number;
    }[] = [];

    let dailyPvKwh = 0;
    let dailyDirectSelfKwh = 0;
    let dailySurplusKwh = 0;
    let dailyShadingLossWeighted = 0;
    let dailyIdealKwh = 0;
    let bessSoc = bessEnabled ? 1.5 : 0; // small carryover reserve

    for (let h = 6; h <= 21; h++) {
      const loadKw = HOURLY_LOAD_KW[h] ?? 1.0;
      let solarNorm = 0;
      if (h >= 6 && h <= 18) {
        // Bell curve peaking at 12:00 (or shifted slightly for East/West)
        const peakShift = azimuth === 'east' ? -0.9 : azimuth === 'west' ? 0.9 : azimuth === 'southeast' ? -0.4 : azimuth === 'southwest' ? 0.4 : 0;
        const angle = ((h - 6) / 12) * Math.PI;
        const baseCurve = Math.max(0, Math.sin(angle));
        const shiftedCurve = Math.max(0, Math.sin(Math.max(0, Math.min(Math.PI, ((h - 6 - peakShift * 0.45) / 12) * Math.PI))));
        solarNorm = baseCurve * 0.6 + shiftedCurve * 0.4;
      }

      // Average shading across active zones at hour h
      let avgShading = 0;
      if (selectedSpecs.length > 0) {
        avgShading =
          selectedSpecs.reduce((acc, z) => acc + zoneShadingAtHour(z.shadingProfile, h), 0) /
          selectedSpecs.length;
      }

      // Scale so integral over 6..18 equals PEAK_SUN_HOURS_BASE (5.2 h) at optimal orientation
      // Integral of sin curve from 6..18 with 1h steps is ~7.58 -> scale factor 5.2 / 7.58 ≈ 0.686
      const irradianceFactor = solarNorm * (PEAK_SUN_HOURS_BASE / 7.58);
      const idealKw = capacityKwp * irradianceFactor * SYSTEM_PR * orientFactor;
      const pvKw = Math.max(0, idealKw * (1 - avgShading));

      dailyIdealKwh += idealKw;
      dailyPvKwh += pvKw;
      dailyShadingLossWeighted += idealKw * avgShading;

      const directUsed = Math.min(pvKw, loadKw);
      dailyDirectSelfKwh += directUsed;
      const surplus = Math.max(0, pvKw - loadKw);
      const deficit = Math.max(0, loadKw - pvKw);
      dailySurplusKwh += surplus;

      if (bessEnabled) {
        if (surplus > 0) {
          const charge = Math.min(surplus * BESS_ROUNDTRIP_EFF, BESS_CAPACITY_KWH - bessSoc);
          bessSoc += charge;
        } else if (deficit > 0 && bessSoc > 0) {
          const discharge = Math.min(deficit, bessSoc);
          bessSoc -= discharge;
          dailyDirectSelfKwh += discharge;
        }
      }

      hourly.push({
        hour: h,
        pvKw: Number(pvKw.toFixed(2)),
        loadKw,
        shadingLoss: avgShading,
        bessSocKwh: Number(bessSoc.toFixed(2)),
      });
    }

    // Current instantaneous values at `timeOfDay` (continuous 6.0 - 18.0)
    const nowAngle = Math.max(0, Math.min(Math.PI, ((timeOfDay - 6) / 12) * Math.PI));
    const sunElevRad = Math.sin(nowAngle) * (Math.PI * 0.39); // peak ~70 deg
    const nowSolarNorm = Math.sin(nowAngle);
    const nowAvgShading =
      selectedSpecs.length > 0
        ? selectedSpecs.reduce((acc, z) => acc + zoneShadingAtHour(z.shadingProfile, timeOfDay), 0) /
          selectedSpecs.length
        : 0;
    const instantPvKw = Number(
      Math.max(0, capacityKwp * nowSolarNorm * SYSTEM_PR * orientFactor * (1 - nowAvgShading)).toFixed(2)
    );
    const floorH = Math.min(21, Math.max(6, Math.floor(timeOfDay)));
    const instantLoadKw = HOURLY_LOAD_KW[floorH] ?? 1.5;

    const shadingLossPct =
      dailyIdealKwh > 0.01 ? Math.round((dailyShadingLossWeighted / dailyIdealKwh) * 100) : 0;
    const dailyYieldKwh = Number(dailyPvKwh.toFixed(1));
    const loadCoveragePct = Math.min(
      100,
      Math.round((dailyDirectSelfKwh / TARGET_DAILY_LOAD_KWH) * 100)
    );
    const estimatedCostMillion = Number(
      (capacityKwp * COST_PER_KWP_MILLION_VND + (bessEnabled ? BESS_COST_MILLION_VND : 0)).toFixed(1)
    );
    const budgetExceeded = estimatedCostMillion > MAX_BUDGET_MILLION_VND;

    const orientationGood =
      tiltDeg >= 10 &&
      tiltDeg <= 22 &&
      (azimuth === 'south' || azimuth === 'southeast' || azimuth === 'southwest');
    const shadingSolved = activeZones.length > 0 && !hasShadedZone && shadingLossPct < 5;
    const targetYieldMet = dailyYieldKwh >= TARGET_DAILY_LOAD_KWH;
    const targetCoverageMet = loadCoveragePct >= TARGET_COVERAGE_PCT;
    const constraintsMet = !areaExceeded && !budgetExceeded;
    const allTargetsMet =
      shadingSolved && orientationGood && targetYieldMet && targetCoverageMet && constraintsMet;

    return {
      totalPanels,
      capacityKwp,
      areaUsedM2,
      areaExceeded,
      shadingLossPct,
      hasShadedZone,
      dailyYieldKwh,
      loadCoveragePct,
      estimatedCostMillion,
      budgetExceeded,
      instantPvKw,
      instantLoadKw,
      nowAvgShading,
      sunElevRad,
      hourly,
      dailySurplusKwh: Number(dailySurplusKwh.toFixed(1)),
      orientationGood,
      shadingSolved,
      targetYieldMet,
      targetCoverageMet,
      constraintsMet,
      allTargetsMet,
      azSpec,
    };
  }, [activeZones, panelsPerZone, tiltDeg, azimuth, bessEnabled, timeOfDay]);

  // Auto-play time-of-day solar sweep
  useEffect(() => {
    if (!autoPlayDay) return;
    setHasScrubbedTime(true);
    const id = window.setInterval(() => {
      setTimeOfDay((prev) => {
        const next = prev + 0.15;
        return next > 18 ? 6.0 : Number(next.toFixed(2));
      });
    }, 90);
    return () => window.clearInterval(id);
  }, [autoPlayDay]);

  // Live refs for Three.js loop
  const liveRef = useRef({
    activeZones,
    panelsPerZone,
    tiltDeg,
    rotY: 0,
    bessEnabled,
    timeOfDay,
    instantPvKw: 0,
    nowAvgShading: 0,
  });
  liveRef.current = {
    activeZones,
    panelsPerZone,
    tiltDeg,
    rotY: telemetry.azSpec.rotY,
    bessEnabled,
    timeOfDay,
    instantPvKw: telemetry.instantPvKw,
    nowAvgShading: telemetry.nowAvgShading,
  };

  // Orbit camera refs
  const targetOrbitRef = useRef({ theta: 0.62, phi: 1.04, radius: 14.2, lookX: 0, lookY: 1.4, lookZ: 0.2 });
  const currentOrbitRef = useRef({ theta: 0.62, phi: 1.04, radius: 14.2, lookX: 0, lookY: 1.4, lookZ: 0.2 });
  const draggingRef = useRef(false);
  const pointerDownPosRef = useRef({ x: 0, y: 0 });
  const prevPointerRef = useRef({ x: 0, y: 0 });
  const pinchDistRef = useRef<number | null>(null);

  const applyCameraPreset = (preset: CameraPreset) => {
    setCameraPreset(preset);
    if (preset === 'overview') {
      targetOrbitRef.current = { theta: 0.62, phi: 1.04, radius: 14.2, lookX: 0, lookY: 1.4, lookZ: 0.2 };
    } else if (preset === 'panels') {
      targetOrbitRef.current = { theta: 0.12, phi: 0.72, radius: 9.8, lookX: 0, lookY: 2.0, lookZ: 0.6 };
    } else if (preset === 'inverter') {
      targetOrbitRef.current = { theta: -0.58, phi: 1.18, radius: 7.4, lookX: 2.3, lookY: 2.5, lookZ: -2.2 };
    } else {
      targetOrbitRef.current = { theta: 0.95, phi: 1.16, radius: 17.5, lookX: 0, lookY: 3.1, lookZ: 0 };
    }
  };

  // Three.js Scene setup
  useEffect(() => {
    if (!mountRef.current) return;
    const container = mountRef.current;
    const width = container.clientWidth || 840;
    const height = container.clientHeight || 500;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(42, width / height, 0.1, 140);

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
    const handleContextLost = (ev: Event) => {
      ev.preventDefault();
      setContextLost(true);
    };
    const handleContextRestored = () => setContextLost(false);
    dom.addEventListener('webglcontextlost', handleContextLost);
    dom.addEventListener('webglcontextrestored', handleContextRestored);

    // Core lights before createLabStudio
    const ambientLight = new THREE.AmbientLight(0xfff6e8, 0.36);
    scene.add(ambientLight);

    const sunLight = new THREE.DirectionalLight(0xfff5dc, 2.6);
    sunLight.position.set(10, 12, 6);
    sunLight.castShadow = true;
    scene.add(sunLight);

    // =========================================================================
    // 1. ROOFTOP BUILDING & OBSTACLES
    // =========================================================================
    const root = new THREE.Group();
    scene.add(root);

    const concreteMat = new THREE.MeshStandardMaterial({ color: 0x9aa4ad, roughness: 0.88, metalness: 0.05 });
    const wallMat = new THREE.MeshStandardMaterial({ color: 0xe6e1d8, roughness: 0.84, metalness: 0.04 });
    const darkRoofMat = new THREE.MeshStandardMaterial({ color: 0x6c7782, roughness: 0.9, metalness: 0.08 });
    const steelMat = new THREE.MeshStandardMaterial({ color: 0xcbd5e1, roughness: 0.24, metalness: 0.88 });
    const aluMat = new THREE.MeshStandardMaterial({ color: 0x94a3b8, roughness: 0.3, metalness: 0.82 });
    const darkTrimMat = new THREE.MeshStandardMaterial({ color: 0x26323f, roughness: 0.45, metalness: 0.55 });
    const cellTexture = createSolarCellTexture();
    const cellMat = new THREE.MeshStandardMaterial({
      map: cellTexture,
      roughness: 0.16,
      metalness: 0.32,
      emissive: 0x0b2545,
      emissiveIntensity: 0.14,
    });
    const shadedCellMat = new THREE.MeshStandardMaterial({
      map: cellTexture,
      color: 0xfca5a5,
      roughness: 0.25,
      metalness: 0.25,
      emissive: 0xd97706,
      emissiveIntensity: 0.36,
    });

    // Building volume below rooftop (y from 0 to 1.85)
    const buildingBody = new THREE.Mesh(beveledBox(10.2, 1.85, 8.2), wallMat);
    buildingBody.position.set(0, 0.92, 0);
    buildingBody.castShadow = true;
    buildingBody.receiveShadow = true;
    root.add(buildingBody);

    // Subtle building windows on front South facade
    const glassMat = new THREE.MeshStandardMaterial({ color: 0x334e68, roughness: 0.12, metalness: 0.65 });
    for (const wx of [-3.2, -1.1, 1.1, 3.2]) {
      const win = new THREE.Mesh(new THREE.BoxGeometry(1.3, 0.82, 0.08), glassMat);
      win.position.set(wx, 0.95, 4.11);
      root.add(win);
    }

    // Roof waterproofed slab (y = 1.88)
    const roofDeck = new THREE.Mesh(beveledBox(9.8, 0.14, 7.8), darkRoofMat);
    roofDeck.position.set(0, 1.88, 0);
    roofDeck.receiveShadow = true;
    root.add(roofDeck);

    // Parapet walls around rooftop perimeter
    const addParapet = (w: number, h: number, d: number, x: number, z: number) => {
      const m = new THREE.Mesh(beveledBox(w, h, d), concreteMat);
      m.position.set(x, 1.95 + h / 2, z);
      m.castShadow = true;
      m.receiveShadow = true;
      root.add(m);
    };
    addParapet(10.2, 0.62, 0.22, 0, -4.0); // North parapet
    addParapet(10.2, 0.42, 0.22, 0, 4.0); // South low parapet
    addParapet(0.22, 0.72, 8.2, 5.0, 0); // East parapet
    addParapet(0.22, 0.72, 8.2, -5.0, 0); // West parapet

    // Obstacle 1: Stairwell Penthouse / Bulkhead on North-East corner (casts morning shadow on Zone A!)
    const bulkhead = new THREE.Mesh(beveledBox(2.2, 2.25, 2.3), wallMat);
    bulkhead.position.set(3.75, 1.95 + 1.12, -2.75);
    bulkhead.castShadow = true;
    bulkhead.receiveShadow = true;
    bulkhead.userData = { hotspot: 'bulkhead' };
    root.add(bulkhead);
    const bulkheadCap = new THREE.Mesh(beveledBox(2.38, 0.14, 2.48), darkTrimMat);
    bulkheadCap.position.set(3.75, 1.95 + 2.28, -2.75);
    bulkheadCap.castShadow = true;
    root.add(bulkheadCap);

    // Obstacle 2: Elevated Stainless-Steel Water Tank on North-West corner (casts afternoon shadow on Zone B!)
    const tankGroup = new THREE.Group();
    tankGroup.position.set(-3.7, 1.95, -2.65);
    const tankStandLegs: [number, number][] = [
      [-0.65, -0.55],
      [0.65, -0.55],
      [-0.65, 0.55],
      [0.65, 0.55],
    ];
    tankStandLegs.forEach(([lx, lz]) => {
      const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.065, 1.45, 10), aluMat);
      leg.position.set(lx, 0.72, lz);
      leg.castShadow = true;
      tankGroup.add(leg);
    });
    const tankDrum = new THREE.Mesh(new THREE.CylinderGeometry(0.82, 0.82, 1.95, 24), steelMat);
    tankDrum.position.set(0, 2.22, 0);
    tankDrum.castShadow = true;
    tankDrum.receiveShadow = true;
    tankDrum.userData = { hotspot: 'water-tank' };
    tankGroup.add(tankDrum);
    const tankCap = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.82, 0.22, 24), steelMat);
    tankCap.position.set(0, 3.3, 0);
    tankCap.castShadow = true;
    tankGroup.add(tankCap);
    root.add(tankGroup);

    // Compass rose marker painted on south roof edge (N/S/E/W reference)
    const compassBase = new THREE.Mesh(
      new THREE.CylinderGeometry(0.45, 0.45, 0.03, 24),
      new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.7 })
    );
    compassBase.position.set(0, 1.96, 3.45);
    root.add(compassBase);
    const southPointer = new THREE.Mesh(
      new THREE.ConeGeometry(0.14, 0.42, 4),
      new THREE.MeshStandardMaterial({ color: 0xf59e0b, emissive: 0xd97706, emissiveIntensity: 0.55 })
    );
    southPointer.rotation.x = Math.PI / 2;
    southPointer.position.set(0, 1.99, 3.55);
    root.add(southPointer);

    // =========================================================================
    // 2. HYBRID INVERTER + BESS STORAGE CABINET + LOAD METER
    // =========================================================================
    const inverterBox = new THREE.Mesh(
      beveledBox(0.76, 0.96, 0.28),
      new THREE.MeshStandardMaterial({ color: 0xf1f5f9, roughness: 0.34, metalness: 0.25 })
    );
    inverterBox.position.set(2.58, 2.95, -2.65);
    inverterBox.rotation.y = -Math.PI / 2;
    inverterBox.castShadow = true;
    inverterBox.userData = { hotspot: 'inverter' };
    root.add(inverterBox);

    const inverterScreenMat = new THREE.MeshStandardMaterial({
      color: 0x082f49,
      emissive: 0x22d3ee,
      emissiveIntensity: 1.2,
      roughness: 0.2,
    });
    const inverterScreen = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.22, 0.03), inverterScreenMat);
    inverterScreen.position.set(2.43, 3.12, -2.65);
    inverterScreen.rotation.y = -Math.PI / 2;
    inverterScreen.userData = { hotspot: 'inverter' };
    root.add(inverterScreen);

    // BESS Battery Storage Cabinet beside inverter
    const bessGroup = new THREE.Group();
    bessGroup.position.set(2.42, 1.96, -1.65);
    const bessBody = new THREE.Mesh(
      beveledBox(0.46, 1.32, 0.78),
      new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.35, metalness: 0.65 })
    );
    bessBody.position.set(0, 0.66, 0);
    bessBody.castShadow = true;
    bessBody.userData = { hotspot: 'bess' };
    bessGroup.add(bessBody);

    const bessLedMat = new THREE.MeshStandardMaterial({
      color: 0x34d399,
      emissive: 0x10b981,
      emissiveIntensity: 1.8,
      roughness: 0.2,
    });
    for (let b = 0; b < 4; b++) {
      const bar = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.08, 0.42), bessLedMat);
      bar.position.set(-0.23, 0.45 + b * 0.2, 0);
      bar.userData = { hotspot: 'bess' };
      bessGroup.add(bar);
    }
    root.add(bessGroup);

    // Animated DC -> Inverter -> Load energy flow pulses
    const conduitCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0.0, 2.02, 0.4),
      new THREE.Vector3(1.5, 2.02, -0.6),
      new THREE.Vector3(2.35, 2.15, -1.8),
      new THREE.Vector3(2.44, 2.75, -2.65),
    ]);
    const conduitMesh = new THREE.Mesh(
      new THREE.TubeGeometry(conduitCurve, 28, 0.035, 8, false),
      new THREE.MeshStandardMaterial({ color: 0xd97706, roughness: 0.4, metalness: 0.5 })
    );
    root.add(conduitMesh);

    const pulseGeo = new THREE.SphereGeometry(0.075, 10, 10);
    const pulseMat = new THREE.MeshStandardMaterial({
      color: 0xfde047,
      emissive: 0xf59e0b,
      emissiveIntensity: 2.2,
    });
    const flowPulses: THREE.Mesh[] = [];
    for (let i = 0; i < 7; i++) {
      const p = new THREE.Mesh(pulseGeo, pulseMat);
      root.add(p);
      flowPulses.push(p);
    }

    // =========================================================================
    // 3. SIX INTERACTIVE ROOF ZONES WITH TILTABLE PV ARRAYS
    // =========================================================================
    const clickableMeshes: THREE.Object3D[] = [bulkhead, tankDrum, inverterBox, inverterScreen, bessBody];
    const zoneObjects: Record<
      ZoneId,
      {
        padMat: THREE.MeshStandardMaterial;
        rackPivot: THREE.Group;
        panelMeshes: THREE.Mesh[];
        panelGroup: THREE.Group;
      }
    > = {} as never;

    ROOF_ZONES.forEach((zone) => {
      const zoneGroup = new THREE.Group();
      zoneGroup.position.set(zone.x, 1.96, zone.z);
      root.add(zoneGroup);

      const padMat = new THREE.MeshStandardMaterial({
        color: 0x38bdf8,
        emissive: 0x0284c7,
        emissiveIntensity: 0.18,
        transparent: true,
        opacity: 0.28,
        roughness: 0.6,
      });
      const pad = new THREE.Mesh(new THREE.BoxGeometry(3.75, 0.035, 1.78), padMat);
      pad.position.set(0, 0.015, 0);
      pad.receiveShadow = true;
      pad.userData = { hotspot: `zone-${zone.id}`, zoneId: zone.id };
      zoneGroup.add(pad);
      clickableMeshes.push(pad);

      // Azimuth rotatable rack pivot
      const rackPivot = new THREE.Group();
      rackPivot.position.set(0, 0.04, 0);
      zoneGroup.add(rackPivot);

      // Aluminum support rails
      const railFront = new THREE.Mesh(new THREE.BoxGeometry(3.4, 0.05, 0.06), aluMat);
      railFront.position.set(0, 0.18, 0.5);
      rackPivot.add(railFront);
      const railBack = new THREE.Mesh(new THREE.BoxGeometry(3.4, 0.05, 0.06), aluMat);
      railBack.position.set(0, 0.44, -0.5);
      rackPivot.add(railBack);

      // Tiltable panel deck
      const panelGroup = new THREE.Group();
      panelGroup.position.set(0, 0.34, 0);
      rackPivot.add(panelGroup);

      const panelMeshes: THREE.Mesh[] = [];
      for (let idx = 0; idx < 4; idx++) {
        const px = -1.26 + idx * 0.84;
        const frame = new THREE.Mesh(beveledBox(0.78, 0.045, 1.38), aluMat);
        frame.position.set(px, 0, 0);
        frame.castShadow = true;
        frame.receiveShadow = true;
        frame.userData = { hotspot: `zone-${zone.id}`, zoneId: zone.id };

        const glass = new THREE.Mesh(new THREE.BoxGeometry(0.73, 0.016, 1.32), cellMat);
        glass.position.set(0, 0.025, 0);
        glass.castShadow = true;
        glass.receiveShadow = true;
        glass.userData = { hotspot: `zone-${zone.id}`, zoneId: zone.id };
        frame.add(glass);

        panelGroup.add(frame);
        panelMeshes.push(glass);
        clickableMeshes.push(frame, glass);
      }

      zoneObjects[zone.id] = { padMat, rackPivot, panelMeshes, panelGroup };
    });

    // =========================================================================
    // 4. VISIBLE SUN ARC & SOLAR ORB
    // =========================================================================
    const arcPoints: THREE.Vector3[] = [];
    for (let h = 6; h <= 18; h += 0.4) {
      const a = ((h - 6) / 12) * Math.PI;
      arcPoints.push(new THREE.Vector3(Math.cos(a) * 14.5, 2.2 + Math.sin(a) * 10.5, 3.6));
    }
    const sunArcLine = new THREE.Line(
      new THREE.BufferGeometry().setFromPoints(arcPoints),
      new THREE.LineBasicMaterial({ color: 0xfde68a, transparent: true, opacity: 0.45 })
    );
    scene.add(sunArcLine);

    const sunOrbMat = new THREE.MeshBasicMaterial({ color: 0xfff3b0 });
    const sunOrb = new THREE.Mesh(new THREE.SphereGeometry(0.68, 24, 24), sunOrbMat);
    scene.add(sunOrb);

    const sunGlowTex = createGlowSpriteTexture('#fbbf24');
    const sunHalo = new THREE.Sprite(
      new THREE.SpriteMaterial({
        map: sunGlowTex,
        color: 0xfde68a,
        transparent: true,
        opacity: 0.85,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      })
    );
    sunHalo.scale.set(4.2, 4.2, 1);
    sunOrb.add(sunHalo);

    // Initialize shared studio infrastructure (outdoors lighting, bloom/GTAO, ResizeObserver, quality switch, dispose)
    const studio = createLabStudio(scene, renderer, camera, container, 'architecture');

    // Keep clean ground plane from studio-environment, hide unrelated architecture plinth & trees
    const studioEnv = scene.getObjectByName('studio-environment');
    if (studioEnv) {
      studioEnv.children.forEach((child, idx) => {
        if (idx > 0) child.visible = false;
      });
    }

    // Raycaster for direct 3D interaction
    const raycaster = new THREE.Raycaster();
    const pointerNdc = new THREE.Vector2();

    const pick3D = (clientX: number, clientY: number) => {
      const rect = dom.getBoundingClientRect();
      pointerNdc.x = ((clientX - rect.left) / rect.width) * 2 - 1;
      pointerNdc.y = -((clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(pointerNdc, camera);
      const hits = raycaster.intersectObjects(clickableMeshes, false);
      if (hits.length === 0) return;
      const data = hits[0].object.userData;
      if (data?.zoneId) {
        const zid = data.zoneId as ZoneId;
        setInspectedItem(`zone-${zid}`);
        setActiveZones((prev) =>
          prev.includes(zid) ? prev.filter((id) => id !== zid) : [...prev, zid]
        );
      } else if (data?.hotspot) {
        setInspectedItem(String(data.hotspot));
      }
    };

    // Orbit + touch handlers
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
      targetOrbitRef.current.phi = Math.max(0.32, Math.min(1.42, targetOrbitRef.current.phi - dy * 0.007));
    };
    const onPointerUp = (e: PointerEvent) => {
      if (!draggingRef.current) return;
      draggingRef.current = false;
      const dist = Math.hypot(
        e.clientX - pointerDownPosRef.current.x,
        e.clientY - pointerDownPosRef.current.y
      );
      if (dist < 6) pick3D(e.clientX, e.clientY);
    };
    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      targetOrbitRef.current.radius = Math.max(6.2, Math.min(22, targetOrbitRef.current.radius + e.deltaY * 0.01));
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
        targetOrbitRef.current.radius = Math.max(6.2, Math.min(22, targetOrbitRef.current.radius + delta * 0.03));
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
    const animate = () => {
      animId = requestAnimationFrame(animate);
      if (document.hidden) return;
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
        cur.lookZ + cur.radius * Math.sin(cur.phi) * Math.cos(cur.theta)
      );
      camera.lookAt(cur.lookX, cur.lookY, cur.lookZ);

      // Update Sun orb & directional shadow light along 06:00 - 18:00 arc
      const sunAngle = ((live.timeOfDay - 6) / 12) * Math.PI;
      const sx = Math.cos(sunAngle) * 14.5; // East (+X) at 06:00 -> West (-X) at 18:00
      const sy = 2.2 + Math.sin(sunAngle) * 10.5;
      const sz = 3.6; // Southern sun bias (Northern hemisphere)
      sunOrb.position.set(sx, sy, sz);
      sunLight.position.set(sx, Math.max(3.0, sy), sz);
      const sunHeight = Math.sin(sunAngle);
      sunLight.intensity = 1.1 + sunHeight * 1.9;
      sunLight.color.setHSL(0.09 + sunHeight * 0.04, 0.8 - sunHeight * 0.45, 0.72 + sunHeight * 0.22);

      // Update PV zones, tilt, azimuth, active panel count, and real-time shading status
      const tiltRad = (live.tiltDeg * Math.PI) / 180;
      ROOF_ZONES.forEach((zone) => {
        const obj = zoneObjects[zone.id];
        const isActive = live.activeZones.includes(zone.id);
        const shadeNow = zoneShadingAtHour(zone.shadingProfile, live.timeOfDay);
        const isShaded = isActive && (shadeNow > 0.16 || zone.shadingProfile === 'morning' || zone.shadingProfile === 'afternoon');

        obj.rackPivot.visible = isActive;
        obj.rackPivot.rotation.y = live.rotY * 0.35; // visual alignment cue keeping panels within roof zone
        obj.panelGroup.rotation.x = tiltRad;

        obj.panelMeshes.forEach((mesh, idx) => {
          const parentFrame = mesh.parent;
          if (parentFrame) parentFrame.visible = isActive && idx < live.panelsPerZone;
          mesh.material = isShaded ? shadedCellMat : cellMat;
        });

        if (!isActive) {
          obj.padMat.color.setHex(0x64748b);
          obj.padMat.emissive.setHex(0x334155);
          obj.padMat.opacity = 0.2;
        } else if (isShaded) {
          obj.padMat.color.setHex(0xf97316);
          obj.padMat.emissive.setHex(0xdc2626);
          obj.padMat.opacity = 0.45 + Math.sin(elapsed * 5) * 0.12;
        } else {
          obj.padMat.color.setHex(0x10b981);
          obj.padMat.emissive.setHex(0x059669);
          obj.padMat.opacity = 0.36;
        }
      });

      // Toggle BESS cabinet visibility & glow
      bessGroup.visible = live.bessEnabled;
      bessLedMat.emissiveIntensity = live.bessEnabled ? 1.2 + Math.sin(elapsed * 3) * 0.4 : 0.1;

      // Animate DC power flow pulses proportional to instant PV output
      const powerNorm = Math.min(1, live.instantPvKw / 5.5);
      inverterScreenMat.emissiveIntensity = 0.4 + powerNorm * 1.4;
      flowPulses.forEach((pulse, idx) => {
        pulse.visible = live.instantPvKw > 0.15;
        if (pulse.visible) {
          const u = (elapsed * (0.28 + powerNorm * 0.55) + idx / flowPulses.length) % 1;
          pulse.position.copy(conduitCurve.getPointAt(u));
          pulse.scale.setScalar(0.65 + powerNorm * 0.55);
        }
      });

      studio.render();
    };
    animate();

    return () => {
      cancelAnimationFrame(animId);
      dom.removeEventListener('webglcontextlost', handleContextLost);
      dom.removeEventListener('webglcontextrestored', handleContextRestored);
      dom.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
      dom.removeEventListener('wheel', onWheel);
      dom.removeEventListener('touchstart', onTouchStart);
      dom.removeEventListener('touchmove', onTouchMove);
      dom.removeEventListener('touchend', onTouchEnd);
      if (dom.parentNode === container) container.removeChild(dom);
      cellTexture.dispose();
      sunGlowTex.dispose();
      studio.dispose();
      renderer.dispose();
    };
  }, []);

  const toggleZone = (zid: ZoneId) => {
    setInspectedItem(`zone-${zid}`);
    setActiveZones((prev) => {
      const next = prev.includes(zid) ? prev.filter((id) => id !== zid) : [...prev, zid];
      const spec = ROOF_ZONES.find((z) => z.id === zid);
      if (spec) {
        const added = next.includes(zid);
        setStatusNote(
          vi
            ? `${added ? 'Đã lắp' : 'Đã tháo'} cụm pin tại ${spec.labelVi}. ${spec.obstacleVi}.`
            : `${added ? 'Installed' : 'Removed'} PV array in ${spec.labelEn}. ${spec.obstacleEn}.`
        );
      }
      return next;
    });
  };

  const handleReset = () => {
    setActiveStep(0);
    setActiveZones(['A', 'B']);
    setPanelsPerZone(4);
    setTiltDeg(42);
    setAzimuth('west');
    setBessEnabled(false);
    setTimeOfDay(15.0);
    setAutoPlayDay(false);
    setAccepted3D(false);
    setReflectionSaved(false);
    setStatusNote(
      vi
        ? 'Đã đặt lại về phương án khảo sát ban đầu có lỗi che bóng và góc nghiêng chưa tối ưu.'
        : 'Reset to initial flawed rooftop survey layout (shaded zones & steep west tilt).'
    );
    applyCameraPreset('overview');
  };

  const handleConfirmCompletion = () => {
    if (webglError || contextLost || !telemetry.allTargetsMet) return;
    setAccepted3D(true);
    onComplete?.({
      labId: 'solar_energy',
      completedAt: new Date().toISOString(),
      summary: vi
        ? `Thiết kế hệ ${telemetry.capacityKwp} kWp (${telemetry.totalPanels} tấm, ${telemetry.areaUsedM2} m², góc ${tiltDeg}°), sản lượng ${telemetry.dailyYieldKwh} kWh/ngày, đáp ứng ${telemetry.loadCoveragePct}% tải, chi phí giả lập ${telemetry.estimatedCostMillion} triệu VNĐ.`
        : `Designed ${telemetry.capacityKwp} kWp system (${telemetry.totalPanels} panels, ${telemetry.areaUsedM2} m², ${tiltDeg}° tilt), ${telemetry.dailyYieldKwh} kWh/day yield, ${telemetry.loadCoveragePct}% load coverage, simulated cost ${telemetry.estimatedCostMillion}M VND.`,
      reflection: reflectionText.trim() || undefined,
      metrics: {
        capacityKwp: telemetry.capacityKwp,
        dailyYieldKwh: telemetry.dailyYieldKwh,
        loadCoveragePct: telemetry.loadCoveragePct,
        shadingLossPct: telemetry.shadingLossPct,
        areaUsedM2: telemetry.areaUsedM2,
        bessEnabled,
      },
    });
    if (reflectionText.trim()) setReflectionSaved(true);
  };

  const handleSaveReflection = (e: React.FormEvent) => {
    e.preventDefault();
    if (webglError || contextLost || !reflectionText.trim()) return;
    if (telemetry.allTargetsMet) {
      setReflectionSaved(true);
      setAccepted3D(true);
      onComplete?.({
        labId: 'solar_energy',
        completedAt: new Date().toISOString(),
        summary: vi
          ? `Hoàn thành tối ưu hệ Điện mặt trời mái nhà ${telemetry.capacityKwp} kWp (${telemetry.dailyYieldKwh} kWh/ngày, tự cấp ${telemetry.loadCoveragePct}%).`
          : `Completed rooftop PV optimization ${telemetry.capacityKwp} kWp (${telemetry.dailyYieldKwh} kWh/day, ${telemetry.loadCoveragePct}% coverage).`,
        reflection: reflectionText.trim(),
        metrics: {
          capacityKwp: telemetry.capacityKwp,
          dailyYieldKwh: telemetry.dailyYieldKwh,
          loadCoveragePct: telemetry.loadCoveragePct,
        },
      });
    }
  };

  const formatTime = (h: number) => {
    const hrs = Math.floor(h);
    const mins = Math.round((h - hrs) * 60);
    return `${String(hrs).padStart(2, '0')}:${String(mins === 60 ? 0 : mins).padStart(2, '0')}`;
  };

  const inspectedLabel = useMemo(() => {
    if (inspectedItem === 'water-tank') {
      return vi
        ? 'Bồn nước inox (Tây-Bắc): Tạo bóng đổ kéo dài về phía Đông vào buổi chiều, làm tụt mạnh dòng chuỗi pin nếu lắp sát.'
        : 'Stainless Water Tank (NW): Casts afternoon shadow eastward, severely reducing string output if placed nearby.';
    }
    if (inspectedItem === 'bulkhead') {
      return vi
        ? 'Tum thang mái (Đông-Bắc): Chắn nắng buổi sáng (06:00–10:30) lên Vùng A; thích hợp lắp biến tần ở vách có mái che.'
        : 'Stairwell Bulkhead (NE): Shades Zone A in morning hours (06:00–10:30); good sheltered wall for mounting the inverter.';
    }
    if (inspectedItem === 'inverter') {
      return vi
        ? `Biến tần Hybrid (Inverter): Chuyển dòng DC từ dàn pin sang AC 220/380V, điều phối nạp/xả BESS. Công suất phát tức thời: ${telemetry.instantPvKw} kW.`
        : `Hybrid Inverter: Converts PV DC to AC power and manages BESS charge/discharge. Instant output: ${telemetry.instantPvKw} kW.`;
    }
    if (inspectedItem === 'bess') {
      return vi
        ? `Tủ pin lưu trữ BESS (${BESS_CAPACITY_KWH} kWh): Tích trữ phần điện dư buổi trưa để cấp cho phụ tải buổi tối 18:00–21:00.`
        : `BESS Storage Cabinet (${BESS_CAPACITY_KWH} kWh): Stores midday solar surplus to supply evening peak load (18:00–21:00).`;
    }
    const zMatch = inspectedItem.replace('zone-', '') as ZoneId;
    const zSpec = ROOF_ZONES.find((z) => z.id === zMatch);
    if (zSpec) {
      return vi ? `${zSpec.labelVi}: ${zSpec.obstacleVi}` : `${zSpec.labelEn}: ${zSpec.obstacleEn}`;
    }
    return vi ? 'Nhấp vào các vùng mái hoặc thiết bị 3D để khảo sát bóng đổ.' : 'Click roof zones or 3D equipment to inspect shading.';
  }, [inspectedItem, telemetry.instantPvKw, vi]);

  const steps: LabStepItem[] = [
    { id: 'zones', shortLabel: vi ? 'Chọn vùng tránh bóng' : 'Clear Shade Zones', done: telemetry.shadingSolved && !telemetry.areaExceeded },
    { id: 'angle', shortLabel: vi ? 'Góc, Hướng & BESS' : 'Tilt, Azimuth & BESS', done: telemetry.orientationGood && telemetry.targetCoverageMet && !telemetry.budgetExceeded },
    { id: 'sun', shortLabel: vi ? 'Quét nắng & Biểu đồ' : 'Daylight & Load Chart', done: hasScrubbedTime },
    { id: 'verify', shortLabel: vi ? 'Nghiệm thu & Phản tư' : 'Verify & Reflect', done: accepted3D },
  ];

  const metrics: LabMetricPill[] = [
    {
      label: vi ? 'Sản lượng' : 'Yield',
      value: `${telemetry.dailyYieldKwh} kWh`,
      tone: telemetry.targetYieldMet ? 'ok' : telemetry.dailyYieldKwh >= 18 ? 'warn' : 'danger',
    },
    {
      label: vi ? 'Đáp ứng tải' : 'Load Cover',
      value: `${telemetry.loadCoveragePct}%`,
      tone: telemetry.targetCoverageMet ? 'ok' : telemetry.loadCoveragePct >= 55 ? 'warn' : 'danger',
    },
    {
      label: vi ? 'Chi phí' : 'Sim. Cost',
      value: `${telemetry.estimatedCostMillion}tr`,
      tone: telemetry.budgetExceeded ? 'danger' : telemetry.areaExceeded ? 'warn' : 'ok',
    },
  ];

  const cameraPresets: LabCameraPreset[] = [
    { id: 'overview', label: vi ? 'Toàn cảnh' : 'Roof' },
    { id: 'panels', label: vi ? 'Góc pin' : 'Panels' },
    { id: 'inverter', label: 'Inverter & BESS' },
    { id: 'sun', label: vi ? 'Quỹ đạo nắng' : 'Sun Arc' },
  ];

  const legend: LabLegendItem[] = [
    { color: '#10b981', label: vi ? 'Vùng thoáng nắng' : 'Clear zone' },
    { color: '#f97316', label: vi ? 'Vùng bị che bóng' : 'Shaded zone' },
    { color: '#fde047', label: vi ? 'Dòng điện DC' : 'DC flow' },
  ];

  const stepContent = (
    <div className="space-y-3.5 text-sm">
      {activeStep === 0 && (
        <>
          <p className="text-slate-200 leading-relaxed">
            {vi
              ? `Gỡ pin khỏi vùng bị che bóng (A, B) và chọn vùng thoáng nắng (C–F) trên mái ${MAX_ROOF_AREA_M2} m² (bấm trực tiếp trên 3D hoặc bên dưới).`
              : `Remove panels from shaded zones (A, B) and place arrays on clear zones (C–F) within ${MAX_ROOF_AREA_M2} m² (click 3D roof or below).`}
          </p>

          <div className="grid grid-cols-3 gap-1.5">
            {ROOF_ZONES.map((z) => {
              const active = activeZones.includes(z.id);
              const shaded = z.shadingProfile === 'morning' || z.shadingProfile === 'afternoon';
              return (
                <button
                  type="button"
                  key={z.id}
                  aria-pressed={active}
                  onClick={() => toggleZone(z.id)}
                  className={`px-2 py-2 rounded-xl border text-left transition text-xs ${
                    active
                      ? shaded
                        ? 'bg-amber-500/25 border-amber-400 text-amber-100'
                        : 'bg-emerald-500/20 border-emerald-400 text-emerald-100'
                      : 'bg-white/5 border-white/10 text-slate-300 hover:bg-white/10'
                  }`}
                >
                  <div className="font-bold flex items-center justify-between">
                    <span>{vi ? `Vùng ${z.id}` : `Zone ${z.id}`}</span>
                    <span className="text-[10px]">{active ? 'ON' : 'OFF'}</span>
                  </div>
                  <div className="text-[10px] opacity-80 truncate">
                    {z.shadingProfile === 'morning'
                      ? vi ? 'Bóng sáng' : 'AM shade'
                      : z.shadingProfile === 'afternoon'
                        ? vi ? 'Bóng chiều' : 'PM shade'
                        : vi ? 'Thoáng nắng' : 'Clear sun'}
                  </div>
                </button>
              );
            })}
          </div>

          <div className="space-y-1">
            <div className="flex justify-between text-xs">
              <label htmlFor="solar-panels-per-zone" className="text-slate-300">
                {vi ? 'Số tấm / vùng' : 'Panels / zone'} ({telemetry.totalPanels} {vi ? 'tấm' : 'panels'} · {telemetry.areaUsedM2}/{MAX_ROOF_AREA_M2} m²)
              </label>
              <strong className="font-mono text-amber-300">{panelsPerZone}</strong>
            </div>
            <input
              id="solar-panels-per-zone"
              type="range"
              min={2}
              max={4}
              step={1}
              value={panelsPerZone}
              onChange={(e) => setPanelsPerZone(Number(e.target.value))}
              className="w-full cursor-pointer"
            />
          </div>

          {(telemetry.hasShadedZone || telemetry.areaExceeded || activeZones.length === 0) && (
            <div role="status" className="p-2.5 rounded-xl bg-rose-500/15 border border-rose-400/35 text-xs text-rose-100 flex items-start gap-2">
              <AlertTriangle className="w-4 h-4 text-rose-300 shrink-0 mt-0.5" />
              <span>
                {activeZones.length === 0
                  ? vi ? 'Chưa lắp tấm pin nào. Hãy chọn ít nhất 3 vùng thoáng nắng (C–F).' : 'No arrays placed. Pick at least 3 clear zones (C–F).'
                  : telemetry.hasShadedZone
                    ? vi ? `Che bóng gây tổn thất -${telemetry.shadingLossPct}% (Vùng A/B). Hãy gỡ A, B và chuyển sang C, D, E, F.` : `Shading loss -${telemetry.shadingLossPct}% (Zones A/B). Move arrays to clear zones C–F.`
                    : vi ? `Vượt diện tích mái (${telemetry.areaUsedM2} > ${MAX_ROOF_AREA_M2} m²). Giảm số tấm hoặc vùng.` : `Exceeds roof area (${telemetry.areaUsedM2} > ${MAX_ROOF_AREA_M2} m²). Reduce panels or zones.`}
              </span>
            </div>
          )}
        </>
      )}

      {activeStep === 1 && (
        <>
          <p className="text-slate-200 leading-relaxed">
            {vi
              ? `Chỉnh góc nghiêng tối ưu cho Việt Nam (~15°), hướng Nam và bật lưu trữ BESS trong ngân sách ≤ ${MAX_BUDGET_MILLION_VND} triệu.`
              : `Tune tilt angle (~15° for Vietnam), face South, and enable BESS storage within ≤ ${MAX_BUDGET_MILLION_VND}M VND.`}
          </p>

          <div className="space-y-1">
            <div className="flex justify-between text-xs">
              <label htmlFor="solar-tilt" className="text-slate-200 font-semibold">
                {vi ? 'Góc nghiêng khung pin (Tilt)' : 'Panel Tilt Angle'}
              </label>
              <span className={`font-mono font-bold ${tiltDeg >= 10 && tiltDeg <= 22 ? 'text-emerald-300' : 'text-amber-300'}`}>
                {tiltDeg}°
              </span>
            </div>
            <input
              id="solar-tilt"
              type="range"
              min={0}
              max={45}
              step={1}
              value={tiltDeg}
              onChange={(e) => setTiltDeg(Number(e.target.value))}
              className="w-full cursor-pointer"
            />
          </div>

          <div className="grid grid-cols-3 gap-1.5">
            {AZIMUTH_OPTIONS.map((opt) => (
              <button
                type="button"
                key={opt.id}
                onClick={() => setAzimuth(opt.id)}
                className={`px-2 py-1.5 rounded-xl border text-xs font-semibold transition ${
                  azimuth === opt.id
                    ? 'bg-amber-400 border-amber-300 text-slate-950'
                    : 'bg-white/5 border-white/10 text-slate-300 hover:bg-white/10'
                }`}
              >
                {vi ? opt.labelVi.split(' (')[0] : opt.labelEn.split(' (')[0]}
              </button>
            ))}
          </div>

          <div className="flex items-center justify-between gap-2 p-2.5 rounded-xl bg-white/5 border border-white/10">
            <div className="flex items-center gap-2">
              <BatteryCharging className={`w-4 h-4 ${bessEnabled ? 'text-emerald-400' : 'text-slate-400'}`} />
              <div className="text-xs">
                <div className="font-semibold text-white">
                  {vi ? `Pin lưu trữ BESS (${BESS_CAPACITY_KWH} kWh)` : `BESS Battery (${BESS_CAPACITY_KWH} kWh)`}
                </div>
                <div className="text-[11px] text-slate-400">
                  {vi ? `+${BESS_COST_MILLION_VND}tr · Cấp điện buổi tối` : `+${BESS_COST_MILLION_VND}M · Evening backup`}
                </div>
              </div>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={bessEnabled}
              onClick={() => setBessEnabled((v) => !v)}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold ${
                bessEnabled ? 'bg-emerald-400 text-slate-950' : 'bg-slate-800 text-slate-300 border border-white/15'
              }`}
            >
              {bessEnabled ? (vi ? 'Bật' : 'ON') : vi ? 'Tắt' : 'OFF'}
            </button>
          </div>

          {telemetry.budgetExceeded && (
            <div role="status" className="p-2.5 rounded-xl bg-rose-500/15 border border-rose-400/35 text-xs text-rose-100 flex items-start gap-2">
              <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5 text-rose-300" />
              <span>
                {vi
                  ? `Vượt ngân sách (${telemetry.estimatedCostMillion} > ${MAX_BUDGET_MILLION_VND}tr). Hãy quay lại Bước 1 giữ 3 vùng × 4 tấm (6,6 kWp).`
                  : `Over budget (${telemetry.estimatedCostMillion} > ${MAX_BUDGET_MILLION_VND}M). Go back to Step 1 and use 3 zones × 4 panels (6.6 kWp).`}
              </span>
            </div>
          )}
        </>
      )}

      {activeStep === 2 && (
        <>
          <p className="text-slate-200 leading-relaxed">
            {vi
              ? 'Kéo thanh giờ nắng (06:00–18:00) để quan sát bóng đổ chuyển động trên mái 3D và đối chiếu đường phát điện PV với phụ tải.'
              : 'Scrub daylight hours (06:00–18:00) to inspect real-time shadows on the 3D roof and compare PV generation against building load.'}
          </p>

          <div className="space-y-1.5">
            <div className="flex items-center justify-between text-xs">
              <label htmlFor="solar-time" className="text-slate-200 font-semibold">
                {vi ? 'Thời điểm trong ngày:' : 'Time of day:'}{' '}
                <span className="font-mono text-amber-300">{formatTime(timeOfDay)}</span>
              </label>
              <button
                type="button"
                onClick={() => setAutoPlayDay((p) => !p)}
                className="px-2.5 py-1 rounded-lg bg-white/10 hover:bg-white/15 text-amber-300 text-xs font-bold inline-flex items-center gap-1"
              >
                {autoPlayDay ? <Pause className="w-3 h-3" /> : <Play className="w-3 h-3" />}
                {autoPlayDay ? (vi ? 'Dừng' : 'Pause') : vi ? 'Chạy ngày' : 'Play'}
              </button>
            </div>
            <input
              id="solar-time"
              type="range"
              min={6}
              max={18}
              step={0.25}
              value={timeOfDay}
              onChange={(e) => {
                setAutoPlayDay(false);
                setHasScrubbedTime(true);
                setTimeOfDay(Number(e.target.value));
              }}
              className="w-full cursor-pointer"
            />
            <div className="flex justify-between text-[11px] font-mono text-slate-400">
              <span>PV: <strong className="text-amber-300">{telemetry.instantPvKw} kW</strong></span>
              <span>{vi ? 'Tải:' : 'Load:'} <strong className="text-cyan-300">{telemetry.instantLoadKw} kW</strong></span>
              <span>{vi ? 'Che bóng:' : 'Shade:'} <strong className={telemetry.shadingLossPct >= 5 ? 'text-rose-300' : 'text-emerald-300'}>-{telemetry.shadingLossPct}%</strong></span>
            </div>
          </div>

          {/* Compact Hourly PV vs Load Bar Chart */}
          <div className="space-y-1">
            <div className="flex items-center justify-between text-[11px] text-slate-400">
              <span className="flex items-center gap-1">
                <Zap className="w-3 h-3 text-amber-400" />
                {vi ? 'PV (vàng) vs Phụ tải (xanh) 06:00–21:00' : 'PV (amber) vs Load (cyan) 06:00–21:00'}
              </span>
              <span className="font-mono">kW</span>
            </div>
            <div className="grid grid-cols-16 gap-0.5 h-16 items-end bg-slate-900/90 p-1.5 rounded-xl border border-white/10">
              {telemetry.hourly.map((pt) => {
                const maxKw = Math.max(5.5, telemetry.capacityKwp);
                const pvH = Math.min(100, Math.round((pt.pvKw / maxKw) * 100));
                const loadH = Math.min(100, Math.round((pt.loadKw / maxKw) * 100));
                const isCurrent = Math.floor(timeOfDay) === pt.hour;
                return (
                  <div
                    key={pt.hour}
                    title={`${pt.hour}:00 · PV ${pt.pvKw} kW · Load ${pt.loadKw} kW`}
                    className={`h-full flex items-end justify-center gap-[1px] rounded-sm ${isCurrent ? 'bg-white/15' : ''}`}
                  >
                    <div className="w-1.5 bg-amber-400 rounded-t-sm" style={{ height: `${Math.max(3, pvH)}%` }} />
                    <div className="w-1 bg-cyan-400 rounded-t-sm" style={{ height: `${Math.max(5, loadH)}%` }} />
                  </div>
                );
              })}
            </div>
          </div>
        </>
      )}

      {activeStep === 3 && (
        <form onSubmit={handleSaveReflection} className="space-y-3">
          <div className="space-y-1.5 text-xs">
            <div className={`p-2 rounded-lg flex items-center gap-2 ${telemetry.shadingSolved ? 'bg-emerald-500/15 text-emerald-200' : 'bg-white/5 text-slate-400'}`}>
              <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
              <span>{vi ? `Tổn thất che bóng < 5% (hiện tại: ${telemetry.shadingLossPct}%)` : `Shading loss < 5% (now: ${telemetry.shadingLossPct}%)`}</span>
            </div>
            <div className={`p-2 rounded-lg flex items-center gap-2 ${telemetry.orientationGood ? 'bg-emerald-500/15 text-emerald-200' : 'bg-white/5 text-slate-400'}`}>
              <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
              <span>{vi ? `Góc nghiêng 10–22° & hướng Nam (${tiltDeg}°)` : `Tilt 10–22° & South-facing (${tiltDeg}°)`}</span>
            </div>
            <div className={`p-2 rounded-lg flex items-center gap-2 ${telemetry.targetYieldMet && telemetry.targetCoverageMet ? 'bg-emerald-500/15 text-emerald-200' : 'bg-white/5 text-slate-400'}`}>
              <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
              <span>{vi ? `≥ ${TARGET_DAILY_LOAD_KWH} kWh/ngày & ≥ ${TARGET_COVERAGE_PCT}% tải (${telemetry.dailyYieldKwh} kWh · ${telemetry.loadCoveragePct}%)` : `≥ ${TARGET_DAILY_LOAD_KWH} kWh/day & ≥ ${TARGET_COVERAGE_PCT}% load (${telemetry.dailyYieldKwh} kWh · ${telemetry.loadCoveragePct}%)`}</span>
            </div>
            <div className={`p-2 rounded-lg flex items-center gap-2 ${telemetry.constraintsMet ? 'bg-emerald-500/15 text-emerald-200' : 'bg-rose-500/15 text-rose-200'}`}>
              <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
              <span>{vi ? `≤ ${MAX_ROOF_AREA_M2} m² & ≤ ${MAX_BUDGET_MILLION_VND}tr (${telemetry.areaUsedM2} m² · ${telemetry.estimatedCostMillion}tr)` : `≤ ${MAX_ROOF_AREA_M2} m² & ≤ ${MAX_BUDGET_MILLION_VND}M (${telemetry.areaUsedM2} m² · ${telemetry.estimatedCostMillion}M)`}</span>
            </div>
          </div>

          <textarea
            rows={2}
            value={reflectionText}
            onChange={(e) => setReflectionText(e.target.value)}
            placeholder={
              vi
                ? 'Phản tư: Điều gì làm em bất ngờ khi cân đối diện tích mái, bóng đổ, BESS và chi phí?'
                : 'Reflection: What surprised you when balancing roof area, shading, BESS, and cost?'
            }
            className="w-full rounded-xl bg-slate-900/90 border border-white/15 p-2.5 text-xs text-white focus:outline-none focus:border-amber-400"
          />

          <button
            type="button"
            disabled={!telemetry.allTargetsMet || webglError || contextLost}
            onClick={handleConfirmCompletion}
            className="w-full py-2.5 px-4 rounded-xl bg-emerald-400 hover:bg-emerald-300 disabled:bg-slate-800 disabled:text-slate-500 text-slate-950 text-xs font-bold inline-flex items-center justify-center gap-1.5"
          >
            <ShieldCheck className="w-4 h-4" />
            {accepted3D
              ? vi ? 'Đã nghiệm thu & lưu hồ sơ ✓' : 'Verified & Saved ✓'
              : vi ? 'Nghiệm thu đạt mục tiêu' : 'Verify Design & Save'}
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
      <div className="font-bold text-amber-300 flex items-center gap-2 text-sm">
        <AlertTriangle className="w-4 h-4 shrink-0" />
        <span>
          {vi
            ? 'Chế độ thay thế không dùng WebGL 3D (không đánh dấu hoàn thành 3D)'
            : 'Non-3D Accessible Fallback Mode (3D completion not recorded)'}
        </span>
      </div>
      <p className="text-xs text-slate-300 leading-relaxed">
        {vi
          ? 'Thiết bị không hỗ trợ WebGL 3D. Em vẫn có thể thực hành chọn vùng mái (C–F tránh bóng bồn nước & tum thang), chỉnh góc nghiêng/hướng Nam và bật BESS ở bảng bên phải.'
          : 'WebGL 3D is unavailable. You can still select clear rooftop zones C–F, tune tilt/azimuth, and enable BESS on the right panel.'}
      </p>
      <div className="grid grid-cols-3 gap-2 text-xs">
        {ROOF_ZONES.map((z) => {
          const on = activeZones.includes(z.id);
          const shaded = z.shadingProfile === 'morning' || z.shadingProfile === 'afternoon';
          return (
            <button
              type="button"
              key={z.id}
              onClick={() => toggleZone(z.id)}
              className={`p-2 rounded-xl border text-left ${
                on
                  ? shaded
                    ? 'bg-rose-500/20 border-rose-400 text-rose-100'
                    : 'bg-emerald-500/20 border-emerald-400 text-emerald-100'
                  : 'bg-slate-900 border-white/15 text-slate-300'
              }`}
            >
              <div className="font-bold">{vi ? `Vùng ${z.id}` : `Zone ${z.id}`}</div>
              <div className="text-[10px] opacity-85">{shaded ? (vi ? 'Có bóng' : 'Shaded') : vi ? 'Thoáng nắng' : 'Clear'}</div>
            </button>
          );
        })}
      </div>
    </div>
  );

  return (
    <LabWorkspaceLayout
      title={vi ? 'Điện mặt trời Mái nhà & Năng lượng 3D' : 'Rooftop Solar PV & Energy 3D'}
      subtitle={
        vi
          ? `Khảo sát mái khả dụng ${MAX_ROOF_AREA_M2} m², mục tiêu ≥ ${TARGET_DAILY_LOAD_KWH} kWh/ngày, ≥ ${TARGET_COVERAGE_PCT}% phụ tải, ngân sách ≤ ${MAX_BUDGET_MILLION_VND}tr.`
          : `Survey ${MAX_ROOF_AREA_M2} m² rooftop targeting ≥ ${TARGET_DAILY_LOAD_KWH} kWh/day, ≥ ${TARGET_COVERAGE_PCT}% load cover, budget ≤ ${MAX_BUDGET_MILLION_VND}M VND.`
      }
      accentColor="#f59e0b"
      icon={<Sun size={18} />}
      steps={steps}
      activeStepIndex={activeStep}
      onSelectStep={setActiveStep}
      metrics={metrics}
      cameraPresets={cameraPresets}
      activeCamera={cameraPreset}
      onSelectCamera={(id) => applyCameraPreset(id as CameraPreset)}
      legend={legend}
      assumptions={
        vi
          ? 'Mỗi tấm 550 Wp (3,22 m² gồm lối bảo trì), bức xạ đỉnh chuẩn 1.000 W/m² (5,2 giờ nắng chuẩn), tổn thất hệ thống 14% (PR 0,86), đơn giá giả lập 13,5 triệu/kWp + BESS 10 kWh (55 triệu). Không phải báo giá thương mại.'
          : '550 Wp/panel (3.22 m² incl. walkway), 1,000 W/m² STC (5.2 peak sun hours), 14% system loss (PR 0.86), illustrative 13.5M VND/kWp + 10 kWh BESS (55M VND). Not a commercial quote.'
      }
      safetyNote={
        vi
          ? 'Mô hình giáo dục khảo sát bố trí và cân bằng phụ tải — KHÔNG thay thế khảo sát kết cấu mái, tính toán an toàn điện một chiều DC cao áp hay thiết kế thi công thật.'
          : 'Educational rooftop layout model — NOT a substitute for structural surveys, high-voltage DC electrical safety design, or licensed installation.'
      }
      extraDetails={
        <div className="space-y-1.5 text-xs text-slate-300">
          <div><strong className="text-amber-300">{vi ? 'Khảo sát 3D:' : '3D Inspector:'}</strong> {inspectedLabel}</div>
          {statusNote && <div className="text-slate-400">{statusNote}</div>}
          <div className="text-slate-400">
            {vi
              ? 'Gợi ý: Bỏ Vùng A & B, chọn 3 vùng thoáng (C, D, E × 4 tấm = 6,6 kWp), góc ~15° hướng Nam và bật BESS 10 kWh.'
              : 'Tip: Remove Zones A & B, pick 3 clear zones (C, D, E × 4 panels = 6.6 kWp), set ~15° South, and enable 10 kWh BESS.'}
          </div>
        </div>
      }
      extraDetailsLabel={vi ? 'Khảo sát 3D & Gợi ý tối ưu' : '3D Inspector & Optimization Tip'}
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

export default SolarEnergySimulation3D;
