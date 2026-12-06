import React, { useEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import {
  AlertTriangle,
  BatteryCharging,
  CheckCircle2,
  Cpu,
  Droplets,
  Eye,
  Flame,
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

export interface EvLabCompletionPayload {
  labId: string;
  completedAt: string;
  summary: string;
  reflection?: string;
  metrics?: Record<string, string | number | boolean>;
}

export interface EvBatteryChargingSimulation3DProps {
  onClose: () => void;
  onComplete?: (payload?: EvLabCompletionPayload) => void;
}

type ChargeMode = 'off' | 'ac_11' | 'dc_50' | 'dc_150';
type CameraPreset = 'pack' | 'bms' | 'cooling' | 'charger';

interface CellModuleState {
  id: string;
  label: string;
  voltageV: number; // nominal 3.80V per representative cell group
  tempC: number;
  baseOffsetMv: number;
}

const INITIAL_MODULES: CellModuleState[] = [
  { id: 'M1', label: 'Module M1', voltageV: 3.81, tempC: 41.2, baseOffsetMv: 0 },
  { id: 'M2', label: 'Module M2', voltageV: 3.82, tempC: 43.0, baseOffsetMv: 10 },
  { id: 'M3', label: 'Module M3', voltageV: 3.81, tempC: 44.5, baseOffsetMv: 0 },
  { id: 'M4', label: 'Module M4', voltageV: 3.96, tempC: 51.8, baseOffsetMv: 150 }, // Primary fault hotspot + imbalance!
  { id: 'M5', label: 'Module M5', voltageV: 3.89, tempC: 48.9, baseOffsetMv: 80 }, // Secondary thermal neighbor
  { id: 'M6', label: 'Module M6', voltageV: 3.82, tempC: 42.4, baseOffsetMv: 10 },
];

const CHARGE_MODES: {
  id: ChargeMode;
  kw: number;
  labelVi: string;
  labelEn: string;
  heatRate: number; // degC/sec before cooling (simplified educational thermal model)
  socRate: number; // % SoC per tick (accelerated educational time)
}[] = [
  { id: 'off', kw: 0, labelVi: 'Ngắt sạc (0 kW)', labelEn: 'Standby (0 kW)', heatRate: 0, socRate: 0 },
  { id: 'ac_11', kw: 11, labelVi: 'AC Tiêu chuẩn (11 kW)', labelEn: 'Standard AC (11 kW)', heatRate: 0.22, socRate: 0.32 },
  { id: 'dc_50', kw: 50, labelVi: 'DC An toàn (50 kW)', labelEn: 'Balanced DC (50 kW)', heatRate: 0.72, socRate: 0.85 },
  { id: 'dc_150', kw: 150, labelVi: 'DC Nhanh quá tải (150 kW)', labelEn: 'High-Stress DC (150 kW)', heatRate: 2.35, socRate: 1.45 },
];

const SAFE_MAX_TEMP_C = 38.0;
const DERATE_TEMP_C = 47.0;
const TRIP_TEMP_C = 55.0;
const SAFE_DELTA_MV = 25;
const TARGET_SOC_PCT = 68;
const AMBIENT_TEMP_C = 25.0;

function thermalColorHex(tempC: number, isImbalanced: boolean): number {
  if (tempC >= TRIP_TEMP_C) return 0xef4444;
  if (tempC >= 46) return 0xf97316;
  if (tempC >= 39 || isImbalanced) return 0xf59e0b;
  return 0x10b981;
}

export const EvBatteryChargingSimulation3D: React.FC<EvBatteryChargingSimulation3DProps> = ({
  onClose,
  onComplete,
}) => {
  const { language } = useLanguage();
  const vi = language === 'vi';
  const mountRef = useRef<HTMLDivElement>(null);

  const [webglError, setWebglError] = useState(false);
  const [contextLost, setContextLost] = useState(false);
  const [activeStep, setActiveStep] = useState(0);

  // EV Battery + BMS + Cooling + Charger State (starts with real fault scenario!)
  const [modules, setModules] = useState<CellModuleState[]>(INITIAL_MODULES);
  const [socPct, setSocPct] = useState<number>(58.0);
  const [chargeMode, setChargeMode] = useState<ChargeMode>('dc_150');
  const [bmsBalancing, setBmsBalancing] = useState<boolean>(false);
  const [pumpFlowPct, setPumpFlowPct] = useState<number>(30); // Low cooling flow initially
  const [bmsTripped, setBmsTripped] = useState<boolean>(false);
  const [tripReason, setTripReason] = useState<string>('');
  const [cutawayOpen, setCutawayOpen] = useState<boolean>(true);
  const [selectedModuleId, setSelectedModuleId] = useState<string>('M1');
  const [inspectedFaultModule, setInspectedFaultModule] = useState<boolean>(false);
  const [cameraPreset, setCameraPreset] = useState<CameraPreset>('pack');
  const [statusLog, setStatusLog] = useState<string>('');
  const [verified3D, setVerified3D] = useState<boolean>(false);
  const [reflectionText, setReflectionText] = useState<string>('');
  const [reflectionSaved, setReflectionSaved] = useState<boolean>(false);

  // Derived pack-level telemetry
  const packMetrics = useMemo(() => {
    const temps = modules.map((m) => m.tempC);
    const volts = modules.map((m) => m.voltageV);
    const maxTempC = Math.max(...temps);
    const avgTempC = temps.reduce((a, b) => a + b, 0) / temps.length;
    const minV = Math.min(...volts);
    const maxV = Math.max(...volts);
    const deltaMv = Math.round((maxV - minV) * 1000);
    // Representative 400V-class pack voltage (105S simplified scaling from avg cell voltage)
    const packVoltageV = Number(((volts.reduce((a, b) => a + b, 0) / volts.length) * 105).toFixed(1));

    const modeSpec = CHARGE_MODES.find((m) => m.id === chargeMode) || CHARGE_MODES[0];
    let derateFactor = 1.0;
    if (bmsTripped || socPct >= 99.5) {
      derateFactor = 0;
    } else if (maxTempC >= DERATE_TEMP_C) {
      derateFactor = Math.max(0.25, 1 - ((maxTempC - DERATE_TEMP_C) / (TRIP_TEMP_C - DERATE_TEMP_C)) * 0.75);
    } else if (deltaMv > 90 && chargeMode === 'dc_150') {
      derateFactor = 0.65;
    }

    const activePowerKw = Number((modeSpec.kw * derateFactor).toFixed(1));
    const isDerating = !bmsTripped && chargeMode !== 'off' && derateFactor < 0.98;
    const coolantOutletC = Number((AMBIENT_TEMP_C + (avgTempC - AMBIENT_TEMP_C) * (0.48 - pumpFlowPct * 0.0022)).toFixed(1));

    const tempSafe = maxTempC <= SAFE_MAX_TEMP_C;
    const balanceSafe = deltaMv <= SAFE_DELTA_MV;
    const chargingSafe = !bmsTripped && (chargeMode === 'ac_11' || chargeMode === 'dc_50') && socPct >= TARGET_SOC_PCT;
    const allSafeAndVerified = inspectedFaultModule && tempSafe && balanceSafe && chargingSafe;

    return {
      maxTempC: Number(maxTempC.toFixed(1)),
      avgTempC: Number(avgTempC.toFixed(1)),
      minV: Number(minV.toFixed(3)),
      maxV: Number(maxV.toFixed(3)),
      deltaMv,
      packVoltageV,
      activePowerKw,
      isDerating,
      coolantOutletC,
      tempSafe,
      balanceSafe,
      chargingSafe,
      allSafeAndVerified,
      modeSpec,
    };
  }, [modules, chargeMode, bmsTripped, socPct, pumpFlowPct, inspectedFaultModule]);

  // Real-time educational thermal / voltage / SoC simulation loop (4 Hz)
  useEffect(() => {
    const id = window.setInterval(() => {
      if (document.hidden) return;
      const modeSpec = CHARGE_MODES.find((m) => m.id === chargeMode) || CHARGE_MODES[0];

      setModules((prev) => {
        const minV = Math.min(...prev.map((m) => m.voltageV));
        const maxT = Math.max(...prev.map((m) => m.tempC));

        // Trigger BMS protection trip if temperature breaches 55 °C
        if (!bmsTripped && maxT >= TRIP_TEMP_C) {
          setBmsTripped(true);
          setTripReason(
            vi
              ? `BMS NGẮT BẢO VỆ QUÁ NHIỆT (${maxT.toFixed(1)} °C ≥ ${TRIP_TEMP_C} °C)! Dòng sạc DC cao khi bơm làm mát yếu & cell lệch áp gây nóng cục bộ tại Module M4. Hãy hạ chế độ sạc xuống DC 50 kW / AC 11 kW, tăng bơm làm mát ≥ 75%, bật cân bằng BMS rồi nhấn "Khôi phục BMS".`
              : `BMS THERMAL PROTECTION TRIP (${maxT.toFixed(1)} °C ≥ ${TRIP_TEMP_C} °C)! High DC charge power with weak cooling & imbalanced cells overheated Module M4. Lower charging power, raise coolant pump ≥ 75%, enable BMS balancing, then reset BMS.`
          );
        }

        const effectiveHeat = bmsTripped ? 0 : modeSpec.heatRate;
        const coolingCapacity = 0.25 + (pumpFlowPct / 100) * 1.65;

        return prev.map((mod, idx) => {
          // Hotspot modules M4 (idx 3) and M5 (idx 4) have higher internal resistance penalty while imbalanced
          const vDiff = Math.max(0, mod.voltageV - minV);
          const resistanceFactor = idx === 3 ? 1.48 : idx === 4 ? 1.24 : 0.92;
          const imbalanceHeat = vDiff * 3.8 * (effectiveHeat > 0 ? 1 : 0.15);

          // Temperature update toward equilibrium
          const heatGain = (effectiveHeat * resistanceFactor + imbalanceHeat) * 0.25;
          const coolLoss =
            Math.max(0, mod.tempC - AMBIENT_TEMP_C) * (0.045 * coolingCapacity) * 0.25 +
            (pumpFlowPct >= 70 && effectiveHeat <= 0.8 ? 0.32 : 0);
          const nextTemp = Math.max(AMBIENT_TEMP_C + 1, Math.min(62, mod.tempC + heatGain - coolLoss));

          // Voltage balancing & charging drift
          let nextV = mod.voltageV;
          if (!bmsTripped && modeSpec.kw > 0 && socPct < 99.5) {
            nextV += modeSpec.socRate * 0.0016;
            // High-stress DC 150 kW slightly worsens imbalance when BMS balancing is OFF
            if (chargeMode === 'dc_150' && !bmsBalancing && idx === 3) {
              nextV += 0.0025;
            }
          }
          if (bmsBalancing) {
            // Bleed higher cells smoothly toward minV
            const diff = nextV - minV;
            if (diff > 0.006) {
              nextV -= Math.min(diff * 0.22, 0.014);
            }
          }
          nextV = Math.max(3.45, Math.min(4.18, nextV));

          return {
            ...mod,
            tempC: Number(nextTemp.toFixed(2)),
            voltageV: Number(nextV.toFixed(4)),
          };
        });
      });

      if (!bmsTripped && modeSpec.socRate > 0) {
        setSocPct((prev) => Math.min(100, Number((prev + modeSpec.socRate * 0.35).toFixed(1))));
      }
    }, 250);

    return () => window.clearInterval(id);
  }, [chargeMode, bmsBalancing, pumpFlowPct, bmsTripped, socPct, vi]);

  // Live ref for Three.js animation loop
  const liveRef = useRef({
    modules,
    chargeMode,
    bmsBalancing,
    pumpFlowPct,
    bmsTripped,
    cutawayOpen,
    selectedModuleId,
    activePowerKw: 0,
    maxTempC: 51.8,
  });
  liveRef.current = {
    modules,
    chargeMode,
    bmsBalancing,
    pumpFlowPct,
    bmsTripped,
    cutawayOpen,
    selectedModuleId,
    activePowerKw: packMetrics.activePowerKw,
    maxTempC: packMetrics.maxTempC,
  };

  // Orbit camera refs
  const targetOrbitRef = useRef({ theta: 0.56, phi: 1.02, radius: 11.8, lookX: 0.3, lookY: 0.5, lookZ: 0 });
  const currentOrbitRef = useRef({ theta: 0.56, phi: 1.02, radius: 11.8, lookX: 0.3, lookY: 0.5, lookZ: 0 });
  const draggingRef = useRef(false);
  const pointerDownPosRef = useRef({ x: 0, y: 0 });
  const prevPointerRef = useRef({ x: 0, y: 0 });
  const pinchDistRef = useRef<number | null>(null);

  const applyCameraPreset = (preset: CameraPreset) => {
    setCameraPreset(preset);
    if (preset === 'pack') {
      targetOrbitRef.current = { theta: 0.56, phi: 1.02, radius: 11.8, lookX: 0.3, lookY: 0.5, lookZ: 0 };
    } else if (preset === 'bms') {
      targetOrbitRef.current = { theta: 0.08, phi: 0.88, radius: 6.8, lookX: -0.4, lookY: 0.45, lookZ: 1.5 };
    } else if (preset === 'cooling') {
      targetOrbitRef.current = { theta: -0.92, phi: 1.06, radius: 7.4, lookX: -2.4, lookY: 0.4, lookZ: -0.3 };
    } else {
      targetOrbitRef.current = { theta: 1.08, phi: 1.15, radius: 8.6, lookX: 3.1, lookY: 1.1, lookZ: 0 };
    }
  };

  // Three.js Scene setup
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
    const handleContextLost = (ev: Event) => {
      ev.preventDefault();
      setContextLost(true);
    };
    const handleContextRestored = () => setContextLost(false);
    dom.addEventListener('webglcontextlost', handleContextLost);
    dom.addEventListener('webglcontextrestored', handleContextRestored);

    // Core lights before createLabStudio
    scene.add(new THREE.AmbientLight(0xdbeafe, 0.35));
    const keyLight = new THREE.DirectionalLight(0xf8fafc, 2.2);
    keyLight.position.set(6, 11, 7);
    keyLight.castShadow = true;
    scene.add(keyLight);

    const statusPointLight = new THREE.PointLight(0xf97316, 2.2, 10);
    statusPointLight.position.set(0, 2.1, 0);
    scene.add(statusPointLight);

    const root = new THREE.Group();
    scene.add(root);

    // Materials
    const chassisMat = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.34, metalness: 0.78 });
    const aluMat = new THREE.MeshStandardMaterial({ color: 0x94a3b8, roughness: 0.25, metalness: 0.88 });
    const hvOrangeMat = new THREE.MeshStandardMaterial({ color: 0xf97316, roughness: 0.38, metalness: 0.25 });
    const copperMat = new THREE.MeshStandardMaterial({ color: 0xd97745, roughness: 0.26, metalness: 0.9 });
    const pcbMat = new THREE.MeshStandardMaterial({ color: 0x065f46, roughness: 0.42, metalness: 0.32 });
    const darkPlasticMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.55, metalness: 0.2 });

    // =========================================================================
    // 1. INSULATED HV BATTERY TEST PLATFORM & SAFETY STRIPES
    // =========================================================================
    const skid = new THREE.Mesh(beveledBox(5.6, 0.24, 4.2), darkPlasticMat);
    skid.position.set(-0.3, -0.58, 0);
    skid.receiveShadow = true;
    root.add(skid);

    // =========================================================================
    // 2. CUTAWAY EV LITHIUM-ION BATTERY PACK (400V CLASS)
    // =========================================================================
    const packGroup = new THREE.Group();
    packGroup.position.set(-0.3, -0.22, 0);
    root.add(packGroup);

    // Lower armor tray
    const tray = new THREE.Mesh(beveledBox(4.8, 0.24, 3.4), chassisMat);
    tray.position.set(0, 0, 0);
    tray.castShadow = true;
    tray.receiveShadow = true;
    packGroup.add(tray);

    // Perimeter crash frame walls (low cutaway height so modules are clearly visible)
    const wallNorth = new THREE.Mesh(beveledBox(4.8, 0.55, 0.16), chassisMat);
    wallNorth.position.set(0, 0.38, -1.62);
    packGroup.add(wallNorth);
    const wallSouth = new THREE.Mesh(beveledBox(4.8, 0.32, 0.16), chassisMat);
    wallSouth.position.set(0, 0.26, 1.62);
    packGroup.add(wallSouth);
    const wallLeft = new THREE.Mesh(beveledBox(0.16, 0.55, 3.4), chassisMat);
    wallLeft.position.set(-2.32, 0.38, 0);
    packGroup.add(wallLeft);
    const wallRight = new THREE.Mesh(beveledBox(0.16, 0.55, 3.4), chassisMat);
    wallRight.position.set(2.32, 0.38, 0);
    packGroup.add(wallRight);

    // Liquid Cold Plate (Serpentine Aluminum Plate at bottom of pack)
    const coldPlateMat = new THREE.MeshStandardMaterial({
      color: 0x0ea5e9,
      emissive: 0x0284c7,
      emissiveIntensity: 0.45,
      roughness: 0.28,
      metalness: 0.72,
    });
    const coldPlate = new THREE.Mesh(new THREE.BoxGeometry(4.35, 0.08, 2.95), coldPlateMat);
    coldPlate.position.set(0, 0.16, 0);
    packGroup.add(coldPlate);

    // 6 Clickable Prismatic Cell Modules (2 rows x 3 columns)
    const clickableMeshes: THREE.Object3D[] = [];
    const moduleMeshes: {
      id: string;
      bodyMat: THREE.MeshStandardMaterial;
      glowMat: THREE.MeshStandardMaterial;
      group: THREE.Group;
      selectionRing: THREE.Mesh;
    }[] = [];

    const moduleCoords: [number, number][] = [
      [-1.35, -0.78], // M1
      [0.0, -0.78],   // M2
      [1.35, -0.78],  // M3
      [-1.35, 0.56],  // M4 (Fault hotspot!)
      [0.0, 0.56],    // M5
      [1.35, 0.56],   // M6
    ];

    INITIAL_MODULES.forEach((mod, idx) => {
      const [mx, mz] = moduleCoords[idx];
      const mg = new THREE.Group();
      mg.position.set(mx, 0.22, mz);
      packGroup.add(mg);

      const bodyMat = new THREE.MeshStandardMaterial({
        color: 0x1e293b,
        emissive: 0x10b981,
        emissiveIntensity: 0.35,
        roughness: 0.32,
        metalness: 0.65,
      });
      const glowMat = new THREE.MeshStandardMaterial({
        color: 0x34d399,
        emissive: 0x10b981,
        emissiveIntensity: 1.5,
        roughness: 0.2,
      });

      // Prismatic module casing
      const housing = new THREE.Mesh(beveledBox(1.16, 0.62, 1.05), bodyMat);
      housing.position.set(0, 0.31, 0);
      housing.castShadow = true;
      housing.receiveShadow = true;
      housing.userData = { moduleId: mod.id };
      mg.add(housing);
      clickableMeshes.push(housing);

      // 5 visible prismatic cell top ridges + copper busbars
      for (let c = 0; c < 5; c++) {
        const cx = -0.42 + c * 0.21;
        const cellTop = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.05, 0.88), aluMat);
        cellTop.position.set(cx, 0.64, 0);
        cellTop.userData = { moduleId: mod.id };
        mg.add(cellTop);
        clickableMeshes.push(cellTop);

        const terminal = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.04, 0.14), copperMat);
        terminal.position.set(cx, 0.68, c % 2 === 0 ? -0.32 : 0.32);
        mg.add(terminal);
      }

      // Live thermal/voltage status LED bar across top of module
      const ledBar = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.045, 0.1), glowMat);
      ledBar.position.set(0, 0.67, 0);
      ledBar.userData = { moduleId: mod.id };
      mg.add(ledBar);

      // Selection highlight frame
      const selRing = new THREE.Mesh(
        new THREE.BoxGeometry(1.24, 0.04, 1.13),
        new THREE.MeshBasicMaterial({ color: 0x38bdf8, wireframe: true })
      );
      selRing.position.set(0, 0.68, 0);
      selRing.visible = idx === 0;
      mg.add(selRing);

      moduleMeshes.push({ id: mod.id, bodyMat, glowMat, group: mg, selectionRing: selRing });
    });

    // High-voltage orange inter-module busbars
    for (const bx of [-0.68, 0.68]) {
      const busbar = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.06, 0.22), hvOrangeMat);
      busbar.position.set(bx, 0.86, -0.78);
      packGroup.add(busbar);
      const busbar2 = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.06, 0.22), hvOrangeMat);
      busbar2.position.set(bx, 0.86, 0.56);
      packGroup.add(busbar2);
    }

    // Translucent Protective Cutaway Lid (slides/fades when cutaway toggled)
    const lidMat = new THREE.MeshPhysicalMaterial({
      color: 0x94a3b8,
      roughness: 0.18,
      metalness: 0.1,
      transparent: true,
      opacity: 0.22,
      depthWrite: false,
    });
    const packLid = new THREE.Mesh(beveledBox(4.78, 0.08, 3.38), lidMat);
    packLid.position.set(0, 1.15, 0);
    packGroup.add(packLid);

    // =========================================================================
    // 3. BMS (BATTERY MANAGEMENT SYSTEM) CONTROL BOARD (Front of pack)
    // =========================================================================
    const bmsGroup = new THREE.Group();
    bmsGroup.position.set(-0.3, 0.25, 1.48);
    root.add(bmsGroup);

    const bmsBoard = new THREE.Mesh(beveledBox(2.2, 0.42, 0.34), pcbMat);
    bmsBoard.castShadow = true;
    bmsGroup.add(bmsBoard);

    const bmsMcu = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.22, 0.06), darkPlasticMat);
    bmsMcu.position.set(0, 0.04, 0.18);
    bmsGroup.add(bmsMcu);

    // HV Contactor Relay Blocks
    for (const cx of [-0.75, 0.75]) {
      const relay = new THREE.Mesh(beveledBox(0.32, 0.26, 0.2), hvOrangeMat);
      relay.position.set(cx, 0.04, 0.16);
      bmsGroup.add(relay);
    }

    // 6 BMS Balancing Channel LEDs
    const bmsLeds: THREE.MeshStandardMaterial[] = [];
    for (let i = 0; i < 6; i++) {
      const ledMat = new THREE.MeshStandardMaterial({
        color: 0x22d3ee,
        emissive: 0x06b6d4,
        emissiveIntensity: 0.4,
      });
      const led = new THREE.Mesh(new THREE.SphereGeometry(0.036, 10, 10), ledMat);
      led.position.set(-0.45 + i * 0.18, -0.1, 0.19);
      bmsGroup.add(led);
      bmsLeds.push(ledMat);
    }

    // =========================================================================
    // 4. LIQUID COOLING PUMP, RADIATOR & ANIMATED COOLANT LOOP (Left Side)
    // =========================================================================
    const coolingGroup = new THREE.Group();
    coolingGroup.position.set(-3.45, -0.45, -0.2);
    root.add(coolingGroup);

    const radiatorBody = new THREE.Mesh(beveledBox(0.55, 1.55, 1.85), chassisMat);
    radiatorBody.position.set(0, 0.85, 0);
    radiatorBody.castShadow = true;
    coolingGroup.add(radiatorBody);

    // Spinning radiator fan assembly
    const fanPivot = new THREE.Group();
    fanPivot.position.set(-0.3, 0.85, 0);
    coolingGroup.add(fanPivot);
    const fanHub = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 0.1, 16), aluMat);
    fanHub.rotation.z = Math.PI / 2;
    fanPivot.add(fanHub);
    for (let b = 0; b < 6; b++) {
      const blade = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.56, 0.14), darkPlasticMat);
      blade.rotation.x = (b * Math.PI) / 3;
      blade.position.y = Math.cos((b * Math.PI) / 3) * 0.34;
      blade.position.z = Math.sin((b * Math.PI) / 3) * 0.34;
      fanPivot.add(blade);
    }

    // Coolant Pump Cylinder
    const pumpBody = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, 0.55, 20), aluMat);
    pumpBody.rotation.z = Math.PI / 2;
    pumpBody.position.set(0.32, 0.28, 0.72);
    coolingGroup.add(pumpBody);

    // Closed coolant pipe curve from radiator -> pump -> pack cold plate -> return
    const coolantCurve = new THREE.CatmullRomCurve3(
      [
        new THREE.Vector3(-3.15, -0.16, 0.52),
        new THREE.Vector3(-2.4, -0.05, 0.65),
        new THREE.Vector3(-0.3, -0.04, 0.8),
        new THREE.Vector3(1.5, -0.04, 0.2),
        new THREE.Vector3(1.5, -0.04, -0.7),
        new THREE.Vector3(-0.8, -0.04, -0.85),
        new THREE.Vector3(-2.6, 0.35, -0.75),
        new THREE.Vector3(-3.2, 0.75, -0.65),
      ],
      true
    );
    const coolantTubeMat = new THREE.MeshPhysicalMaterial({
      color: 0x38bdf8,
      transparent: true,
      opacity: 0.34,
      roughness: 0.15,
    });
    const coolantTube = new THREE.Mesh(new THREE.TubeGeometry(coolantCurve, 48, 0.06, 10, true), coolantTubeMat);
    root.add(coolantTube);

    const coolantParticles: { mesh: THREE.Mesh; mat: THREE.MeshStandardMaterial; offset: number }[] = [];
    const particleGeo = new THREE.SphereGeometry(0.055, 10, 10);
    for (let i = 0; i < 16; i++) {
      const pMat = new THREE.MeshStandardMaterial({
        color: 0x22d3ee,
        emissive: 0x06b6d4,
        emissiveIntensity: 1.8,
      });
      const pm = new THREE.Mesh(particleGeo, pMat);
      root.add(pm);
      coolantParticles.push({ mesh: pm, mat: pMat, offset: i / 16 });
    }

    // =========================================================================
    // 5. EXTERNAL EV DC/AC CHARGING PEDESTAL & CCS2 CABLE (Right Side)
    // =========================================================================
    const chargerGroup = new THREE.Group();
    chargerGroup.position.set(3.65, -0.68, 0);
    root.add(chargerGroup);

    const chargerPillar = new THREE.Mesh(
      beveledBox(1.05, 3.1, 0.76),
      new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.32, metalness: 0.35 })
    );
    chargerPillar.position.set(0, 1.55, 0);
    chargerPillar.castShadow = true;
    chargerPillar.receiveShadow = true;
    chargerGroup.add(chargerPillar);

    const chargerAccentSide = new THREE.Mesh(beveledBox(0.12, 2.85, 0.78), darkPlasticMat);
    chargerAccentSide.position.set(-0.5, 1.52, 0);
    chargerGroup.add(chargerAccentSide);

    const chargerScreenMat = new THREE.MeshStandardMaterial({
      color: 0x082f49,
      emissive: 0x38bdf8,
      emissiveIntensity: 1.1,
      roughness: 0.2,
    });
    const chargerScreen = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.56, 0.04), chargerScreenMat);
    chargerScreen.position.set(0, 2.15, 0.39);
    chargerGroup.add(chargerScreen);

    const chargerLedMat = new THREE.MeshStandardMaterial({
      color: 0x22d3ee,
      emissive: 0x06b6d4,
      emissiveIntensity: 2.0,
    });
    const chargerLedBar = new THREE.Mesh(new THREE.BoxGeometry(0.86, 0.1, 0.8), chargerLedMat);
    chargerLedBar.position.set(0, 2.98, 0);
    chargerGroup.add(chargerLedBar);

    // Curved CCS2 Charging Cable from charger to pack HV inlet
    const chargeCableCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(3.15, 1.15, 0.15),
      new THREE.Vector3(2.85, 0.12, 0.35),
      new THREE.Vector3(2.35, 0.15, 0.35),
      new THREE.Vector3(2.02, 0.28, 0.22),
    ]);
    const cableMesh = new THREE.Mesh(
      new THREE.TubeGeometry(chargeCableCurve, 28, 0.065, 10, false),
      darkPlasticMat
    );
    cableMesh.castShadow = true;
    root.add(cableMesh);

    // CCS2 Orange Connector Plug at Battery Pack HV Inlet
    const ccsPlug = new THREE.Mesh(beveledBox(0.26, 0.24, 0.26), hvOrangeMat);
    ccsPlug.position.set(2.05, 0.28, 0.22);
    root.add(ccsPlug);

    // Animated charge energy pulses traveling down cable
    const chargePulseMat = new THREE.MeshStandardMaterial({
      color: 0x67e8f9,
      emissive: 0x22d3ee,
      emissiveIntensity: 2.4,
    });
    const chargePulses: THREE.Mesh[] = [];
    for (let i = 0; i < 6; i++) {
      const cp = new THREE.Mesh(new THREE.SphereGeometry(0.082, 10, 10), chargePulseMat);
      root.add(cp);
      chargePulses.push(cp);
    }

    // Initialize shared studio infrastructure (dark high-tech studio, bloom, ResizeObserver, quality switch, dispose)
    const studio = createLabStudio(scene, renderer, camera, container, 'semiconductor');

    // Keep clean studio floor, hide semiconductor workbench & oscilloscope props so EV bay looks purpose-built
    const studioEnv = scene.getObjectByName('studio-environment');
    if (studioEnv) {
      studioEnv.children.forEach((child, idx) => {
        if (idx > 0) child.visible = false;
      });
    }

    // Raycaster for clicking any of the 6 battery modules
    const raycaster = new THREE.Raycaster();
    const pointerNdc = new THREE.Vector2();

    const pickModule = (clientX: number, clientY: number) => {
      const rect = dom.getBoundingClientRect();
      pointerNdc.x = ((clientX - rect.left) / rect.width) * 2 - 1;
      pointerNdc.y = -((clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(pointerNdc, camera);
      const hits = raycaster.intersectObjects(clickableMeshes, false);
      if (hits.length === 0) return;
      const mid = hits[0].object.userData?.moduleId as string | undefined;
      if (mid) {
        setSelectedModuleId(mid);
        if (mid === 'M4') setInspectedFaultModule(true);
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
      targetOrbitRef.current.phi = Math.max(0.28, Math.min(1.42, targetOrbitRef.current.phi - dy * 0.007));
    };
    const onPointerUp = (e: PointerEvent) => {
      if (!draggingRef.current) return;
      draggingRef.current = false;
      const dist = Math.hypot(
        e.clientX - pointerDownPosRef.current.x,
        e.clientY - pointerDownPosRef.current.y
      );
      if (dist < 6) pickModule(e.clientX, e.clientY);
    };
    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      targetOrbitRef.current.radius = Math.max(5.5, Math.min(18, targetOrbitRef.current.radius + e.deltaY * 0.01));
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
        targetOrbitRef.current.radius = Math.max(5.5, Math.min(18, targetOrbitRef.current.radius + delta * 0.025));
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

      // Update Cutaway lid lift
      const targetLidY = live.cutawayOpen ? 2.15 : 1.02;
      packLid.position.y += (targetLidY - packLid.position.y) * 0.12;
      lidMat.opacity = live.cutawayOpen ? 0.12 : 0.42;

      // Update each battery module thermal/voltage glow
      const minV = Math.min(...live.modules.map((m) => m.voltageV));
      live.modules.forEach((mod, idx) => {
        const meshObj = moduleMeshes[idx];
        const isImbalanced = (mod.voltageV - minV) * 1000 > SAFE_DELTA_MV;
        const hex = thermalColorHex(mod.tempC, isImbalanced);
        meshObj.glowMat.color.setHex(hex);
        meshObj.glowMat.emissive.setHex(hex);
        meshObj.bodyMat.emissive.setHex(hex);
        const pulse = mod.tempC >= 46 || live.bmsTripped ? 0.65 + Math.sin(elapsed * 7 + idx) * 0.35 : 0.25;
        meshObj.bodyMat.emissiveIntensity = pulse;
        meshObj.glowMat.emissiveIntensity = mod.tempC >= 46 ? 1.8 + Math.sin(elapsed * 8) * 0.7 : 1.3;
        meshObj.selectionRing.visible = live.selectedModuleId === mod.id;
      });

      // BMS LED strip animation
      bmsLeds.forEach((ledMat, idx) => {
        if (live.bmsTripped) {
          ledMat.color.setHex(0xef4444);
          ledMat.emissive.setHex(0xef4444);
          ledMat.emissiveIntensity = Math.sin(elapsed * 10) > 0 ? 2.4 : 0.2;
        } else if (live.bmsBalancing) {
          ledMat.color.setHex(0x22d3ee);
          ledMat.emissive.setHex(0x06b6d4);
          ledMat.emissiveIntensity = 1.2 + Math.sin(elapsed * 6 + idx * 0.8) * 0.9;
        } else {
          ledMat.color.setHex(0x64748b);
          ledMat.emissive.setHex(0x475569);
          ledMat.emissiveIntensity = 0.25;
        }
      });

      // Status point light color reflects pack health
      if (live.bmsTripped || live.maxTempC >= 48) {
        statusPointLight.color.setHex(0xef4444);
      } else if (live.maxTempC > SAFE_MAX_TEMP_C) {
        statusPointLight.color.setHex(0xf59e0b);
      } else {
        statusPointLight.color.setHex(0x10b981);
      }

      // Liquid cooling fan speed & animated coolant particles
      const flowSpeed = 0.14 + (live.pumpFlowPct / 100) * 0.75;
      fanPivot.rotation.x += flowSpeed * 0.28;
      const heatRatio = Math.max(0, Math.min(1, (live.maxTempC - 28) / 26));
      coolantParticles.forEach((p) => {
        const u = (elapsed * flowSpeed + p.offset) % 1;
        p.mesh.position.copy(coolantCurve.getPointAt(u));
        // Coolant heats up through cold plate (u between 0.25 and 0.75), cools at radiator
        const localWarmth = u > 0.3 && u < 0.8 ? heatRatio : heatRatio * 0.25;
        p.mat.color.setHSL(0.53 - localWarmth * 0.45, 0.9, 0.56);
        p.mat.emissive.setHSL(0.53 - localWarmth * 0.45, 0.95, 0.45);
      });

      // Charger pedestal status LED & CCS2 power pulses
      const chargerColor = live.bmsTripped
        ? 0xef4444
        : live.chargeMode === 'dc_150'
          ? 0xf97316
          : live.chargeMode === 'dc_50'
            ? 0x10b981
            : live.chargeMode === 'ac_11'
              ? 0x38bdf8
              : 0x64748b;
      chargerLedMat.color.setHex(chargerColor);
      chargerLedMat.emissive.setHex(chargerColor);
      chargerScreenMat.emissive.setHex(chargerColor);
      chargePulseMat.color.setHex(chargerColor);
      chargePulseMat.emissive.setHex(chargerColor);

      const powerNorm = Math.min(1, live.activePowerKw / 120);
      chargePulses.forEach((cp, idx) => {
        cp.visible = live.activePowerKw > 0.5 && !live.bmsTripped;
        if (cp.visible) {
          const u = (elapsed * (0.35 + powerNorm * 0.95) + idx / chargePulses.length) % 1;
          cp.position.copy(chargeCableCurve.getPointAt(u));
          cp.scale.setScalar(0.75 + powerNorm * 0.55);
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
      studio.dispose();
      renderer.dispose();
    };
  }, []);

  const handleSelectModule = (id: string) => {
    setSelectedModuleId(id);
    if (id === 'M4') {
      setInspectedFaultModule(true);
      setStatusLog(
        vi
          ? 'Đã phát hiện lỗi tại Module M4: quá nhiệt cục bộ & lệch điện áp cao hơn các module còn lại!'
          : 'Diagnosed fault at Module M4: localized thermal hotspot and high cell voltage imbalance!'
      );
    }
  };

  const handleResetBmsTrip = () => {
    if (packMetrics.maxTempC >= TRIP_TEMP_C - 2) {
      setStatusLog(
        vi
          ? 'Nhiệt độ pack vẫn quá cao! Hãy tăng bơm làm mát chất lỏng để hạ nhiệt dưới 53 °C trước khi khôi phục BMS.'
          : 'Pack temperature is still too high! Increase coolant pump flow to cool below 53 °C before resetting BMS.'
      );
      return;
    }
    setBmsTripped(false);
    setTripReason('');
    setStatusLog(
      vi
        ? 'Đã khôi phục rơ-le bảo vệ BMS. Tiếp tục giám sát nhiệt độ (°C) và cân bằng cell (mV).'
        : 'BMS contactor protection reset. Continue monitoring pack temperature (°C) and cell balance (mV).'
    );
  };

  const handleResetScenario = () => {
    setActiveStep(0);
    setModules(INITIAL_MODULES);
    setSocPct(58.0);
    setChargeMode('dc_150');
    setBmsBalancing(false);
    setPumpFlowPct(30);
    setBmsTripped(false);
    setTripReason('');
    setSelectedModuleId('M1');
    setInspectedFaultModule(false);
    setVerified3D(false);
    setReflectionSaved(false);
    setStatusLog(
      vi
        ? 'Đã đặt lại tình huống cảnh báo trạm sạc nhanh DC (Module M4 lệch áp +150 mV, bơm làm mát yếu 30%).'
        : 'Reset to initial EV fast-charging alert (Module M4 +150 mV imbalance, coolant pump at 30%).'
    );
    applyCameraPreset('pack');
  };

  const handleConfirmComplete = () => {
    if (webglError || contextLost || !packMetrics.allSafeAndVerified) return;
    setVerified3D(true);
    onComplete?.({
      labId: 'ev_battery_charging',
      completedAt: new Date().toISOString(),
      summary: vi
        ? `Đã xử lý quá nhiệt & lệch áp pin EV: đưa nhiệt độ cực đại về ${packMetrics.maxTempC}°C, chênh lệch cell ${packMetrics.deltaMv} mV, sạc an toàn đạt SoC ${socPct}%.`
        : `Resolved EV battery overheating & imbalance: peak temp ${packMetrics.maxTempC}°C, cell delta ${packMetrics.deltaMv} mV, safe charging to ${socPct}% SoC.`,
      reflection: reflectionText.trim() || undefined,
      metrics: {
        maxTempC: packMetrics.maxTempC,
        deltaMv: packMetrics.deltaMv,
        socPct,
        chargeMode,
        pumpFlowPct,
        bmsBalancing,
      },
    });
    if (reflectionText.trim()) setReflectionSaved(true);
  };

  const handleSaveReflection = (e: React.FormEvent) => {
    e.preventDefault();
    if (webglError || contextLost || !reflectionText.trim()) return;
    if (packMetrics.allSafeAndVerified) {
      setReflectionSaved(true);
      setVerified3D(true);
      onComplete?.({
        labId: 'ev_battery_charging',
        completedAt: new Date().toISOString(),
        summary: vi
          ? `Hoàn thành chẩn đoán & ổn định hệ pin EV (${packMetrics.maxTempC}°C, ΔV ${packMetrics.deltaMv} mV, SoC ${socPct}%).`
          : `Completed EV battery diagnostics & stabilization (${packMetrics.maxTempC}°C, ΔV ${packMetrics.deltaMv} mV, SoC ${socPct}%).`,
        reflection: reflectionText.trim(),
        metrics: { maxTempC: packMetrics.maxTempC, deltaMv: packMetrics.deltaMv, socPct },
      });
    }
  };

  const selectedModule = modules.find((m) => m.id === selectedModuleId) || modules[0];

  const steps: LabStepItem[] = [
    { id: 'inspect', shortLabel: vi ? 'Kiểm tra 6 module cell' : 'Inspect 6 Modules', done: inspectedFaultModule },
    { id: 'charge', shortLabel: vi ? 'Chế độ sạc an toàn' : 'Safe Charge Mode', done: !bmsTripped && (chargeMode === 'ac_11' || chargeMode === 'dc_50') },
    { id: 'thermal', shortLabel: vi ? 'BMS & Làm mát lỏng' : 'BMS & Cooling', done: packMetrics.balanceSafe && packMetrics.tempSafe },
    { id: 'verify', shortLabel: vi ? 'Xác nhận & Phản tư' : 'Verify & Reflect', done: verified3D },
  ];

  const metrics: LabMetricPill[] = [
    {
      label: vi ? 'Nhiệt độ max' : 'Max Temp',
      value: `${packMetrics.maxTempC}°C`,
      tone: packMetrics.tempSafe ? 'ok' : packMetrics.maxTempC >= 46 ? 'danger' : 'warn',
    },
    {
      label: 'ΔV Cell',
      value: `${packMetrics.deltaMv} mV`,
      tone: packMetrics.balanceSafe ? 'ok' : packMetrics.deltaMv > 80 ? 'danger' : 'warn',
    },
    {
      label: bmsTripped ? 'BMS' : `SoC ${socPct.toFixed(0)}%`,
      value: bmsTripped ? 'TRIP' : `${packMetrics.activePowerKw} kW`,
      tone: bmsTripped ? 'danger' : packMetrics.isDerating ? 'warn' : 'ok',
    },
  ];

  const cameraPresets: LabCameraPreset[] = [
    { id: 'pack', label: 'Pack' },
    { id: 'bms', label: 'BMS' },
    { id: 'cooling', label: vi ? 'Làm mát' : 'Cooling' },
    { id: 'charger', label: vi ? 'Trụ sạc' : 'Charger' },
  ];

  const legend: LabLegendItem[] = [
    { color: '#10b981', label: vi ? 'Cell an toàn' : 'Safe cell' },
    { color: '#f59e0b', label: vi ? 'Lệch áp / Ấm' : 'Warm / Imbalanced' },
    { color: '#ef4444', label: vi ? 'Quá nhiệt' : 'Hotspot' },
  ];

  const tripBanner = bmsTripped ? (
    <div role="status" className="p-2.5 rounded-xl bg-rose-500/20 border border-rose-400/50 text-xs text-rose-100 space-y-2">
      <div className="flex items-center justify-between gap-2 font-bold">
        <span className="flex items-center gap-1.5 text-rose-200">
          <Flame className="w-4 h-4 shrink-0 text-rose-400" />
          {vi ? 'BMS đã ngắt bảo vệ quá nhiệt!' : 'BMS Thermal Trip Triggered!'}
        </span>
        <button
          type="button"
          onClick={handleResetBmsTrip}
          className="px-2.5 py-1 rounded-lg bg-rose-500 hover:bg-rose-400 text-white text-[11px] font-bold shrink-0"
        >
          {vi ? 'Khôi phục BMS' : 'Reset BMS'}
        </button>
      </div>
      <p className="text-[11px] leading-relaxed">{tripReason}</p>
    </div>
  ) : null;

  const stepContent = (
    <div className="space-y-3.5 text-sm">
      {tripBanner}

      {activeStep === 0 && (
        <>
          <p className="text-slate-200 leading-relaxed">
            {vi
              ? 'Trạm sạc nhanh DC 150 kW đang cảnh báo nóng cục bộ và lệch áp. Bấm vào các module (trên 3D hoặc bên dưới) để tìm module lỗi.'
              : 'The 150 kW DC charger raised a hotspot & imbalance alert. Inspect the 6 modules (in 3D or below) to diagnose the faulty module.'}
          </p>

          <div className="grid grid-cols-3 gap-1.5 font-mono text-xs">
            {modules.map((m) => {
              const selected = selectedModuleId === m.id;
              const hot = m.tempC >= 46;
              const warm = m.tempC > SAFE_MAX_TEMP_C;
              return (
                <button
                  type="button"
                  key={m.id}
                  onClick={() => handleSelectModule(m.id)}
                  className={`p-2 rounded-xl border text-left transition ${
                    selected
                      ? 'ring-2 ring-cyan-400 bg-slate-800 border-cyan-400 text-white'
                      : hot
                        ? 'bg-rose-500/20 border-rose-400/50 text-rose-100'
                        : warm
                          ? 'bg-amber-500/15 border-amber-400/40 text-amber-100'
                          : 'bg-emerald-500/15 border-emerald-400/35 text-emerald-100'
                  }`}
                >
                  <div className="flex items-center justify-between font-bold">
                    <span>{m.id}</span>
                    <span className="text-[10px]">{m.tempC.toFixed(1)}°C</span>
                  </div>
                  <div className="text-[10px] opacity-90">{m.voltageV.toFixed(2)} V</div>
                </button>
              );
            })}
          </div>

          {inspectedFaultModule && (
            <div className="p-2.5 rounded-xl bg-emerald-500/15 border border-emerald-400/35 text-xs text-emerald-200 flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              <span>
                {vi
                  ? 'Đã xác định lỗi tại Module M4 (nhiệt cao & lệch điện áp +150 mV). Sang Bước 2 để hạ chế độ sạc.'
                  : 'Fault confirmed at Module M4 (hotspot & +150 mV imbalance). Proceed to Step 2 to lower charge power.'}
              </span>
            </div>
          )}
        </>
      )}

      {activeStep === 1 && (
        <>
          <p className="text-slate-200 leading-relaxed">
            {vi
              ? 'Giảm dòng sạc từ DC 150 kW xuống mức an toàn (DC 50 kW hoặc AC 11 kW) để cắt nguồn sinh nhiệt I²R trước khi nhiệt chạm ngưỡng ngắt 55 °C.'
              : 'Lower charging rate from overloaded 150 kW DC to Balanced DC (50 kW) or AC (11 kW) to curb I²R heating below the 55 °C trip threshold.'}
          </p>

          <div className="grid grid-cols-2 gap-2">
            {CHARGE_MODES.map((mode) => {
              const active = chargeMode === mode.id;
              const highRisk = mode.id === 'dc_150';
              return (
                <button
                  type="button"
                  key={mode.id}
                  onClick={() => {
                    setChargeMode(mode.id);
                    setStatusLog(
                      vi ? `Đã chuyển trạm sạc sang ${mode.labelVi}.` : `Switched charger mode to ${mode.labelEn}.`
                    );
                  }}
                  className={`px-2.5 py-2.5 rounded-xl border text-left text-xs font-semibold transition ${
                    active
                      ? highRisk
                        ? 'bg-rose-500/30 border-rose-400 text-white'
                        : 'bg-cyan-400 border-cyan-300 text-slate-950'
                      : 'bg-white/5 border-white/10 text-slate-300 hover:bg-white/10'
                  }`}
                >
                  {vi ? mode.labelVi : mode.labelEn}
                </button>
              );
            })}
          </div>

          {chargeMode === 'dc_150' && !bmsTripped && (
            <div role="status" className="p-2.5 rounded-xl bg-amber-500/15 border border-amber-400/40 text-xs text-amber-200 flex items-start gap-2">
              <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>
                {vi
                  ? 'DC 150 kW đang làm nhiệt Module M4 tăng nhanh về ngưỡng ngắt BMS (55 °C). Hãy chuyển sang DC 50 kW hoặc AC 11 kW!'
                  : '150 kW DC is rapidly heating Module M4 toward the 55 °C BMS trip! Switch to DC 50 kW or AC 11 kW.'}
              </span>
            </div>
          )}
        </>
      )}

      {activeStep === 2 && (
        <>
          <p className="text-slate-200 leading-relaxed">
            {vi
              ? 'Bật cân bằng cell BMS để đưa ΔV ≤ 25 mV và tăng lưu lượng bơm làm mát chất lỏng ≥ 80% để kéo nhiệt độ pack về ≤ 38 °C.'
              : 'Enable active BMS cell balancing (ΔV ≤ 25 mV) and raise liquid coolant pump flow ≥ 80% to cool pack temperature ≤ 38 °C.'}
          </p>

          <div className="flex items-center justify-between gap-2 p-2.5 rounded-xl bg-white/5 border border-white/10">
            <div className="flex items-center gap-2">
              <Cpu className={`w-4 h-4 ${bmsBalancing ? 'text-cyan-300' : 'text-slate-400'}`} />
              <div className="text-xs">
                <div className="font-semibold text-white">
                  {vi ? 'Cân bằng cell (BMS Balancing)' : 'BMS Cell Balancing'}
                </div>
                <div className="text-[11px] text-slate-400">
                  {vi ? `Chênh lệch hiện tại: ${packMetrics.deltaMv} mV` : `Current delta: ${packMetrics.deltaMv} mV`}
                </div>
              </div>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={bmsBalancing}
              onClick={() => setBmsBalancing((v) => !v)}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold ${
                bmsBalancing ? 'bg-cyan-400 text-slate-950' : 'bg-slate-800 text-slate-300 border border-white/15'
              }`}
            >
              {bmsBalancing ? (vi ? 'Bật' : 'ON') : vi ? 'Tắt' : 'OFF'}
            </button>
          </div>

          <div className="space-y-1">
            <div className="flex justify-between text-xs">
              <label htmlFor="ev-coolant-pump" className="text-slate-200 font-semibold flex items-center gap-1.5">
                <Droplets className="w-3.5 h-3.5 text-cyan-300" />
                {vi ? 'Bơm làm mát chất lỏng' : 'Liquid Cooling Pump'}
              </label>
              <span className={`font-mono font-bold ${pumpFlowPct >= 75 ? 'text-emerald-300' : 'text-amber-300'}`}>
                {pumpFlowPct}%
              </span>
            </div>
            <input
              id="ev-coolant-pump"
              type="range"
              min={20}
              max={100}
              step={5}
              value={pumpFlowPct}
              onChange={(e) => setPumpFlowPct(Number(e.target.value))}
              className="w-full cursor-pointer"
            />
          </div>

          <div className="space-y-1">
            <div className="flex justify-between text-[11px] text-slate-300">
              <span>{vi ? 'Tiến độ sạc SoC' : 'Charge Progress SoC'}</span>
              <span className="font-mono text-cyan-300 font-bold">{socPct.toFixed(1)}% · {packMetrics.activePowerKw} kW</span>
            </div>
            <div className="h-2 rounded-full bg-slate-800 overflow-hidden">
              <div
                className={`h-full transition-all duration-300 ${
                  bmsTripped ? 'bg-rose-500' : packMetrics.tempSafe ? 'bg-emerald-400' : 'bg-amber-400'
                }`}
                style={{ width: `${Math.min(100, socPct)}%` }}
              />
            </div>
          </div>
        </>
      )}

      {activeStep === 3 && (
        <form onSubmit={handleSaveReflection} className="space-y-3">
          <div className="space-y-1.5 text-xs">
            <div className={`p-2 rounded-lg flex items-center gap-2 ${inspectedFaultModule ? 'bg-emerald-500/15 text-emerald-200' : 'bg-white/5 text-slate-400'}`}>
              <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
              <span>{vi ? 'Đã kiểm tra phát hiện lỗi Module M4' : 'Diagnosed fault at Module M4'}</span>
            </div>
            <div className={`p-2 rounded-lg flex items-center gap-2 ${packMetrics.balanceSafe ? 'bg-emerald-500/15 text-emerald-200' : 'bg-white/5 text-slate-400'}`}>
              <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
              <span>{vi ? `Cân bằng cell ≤ ${SAFE_DELTA_MV} mV (hiện tại: ${packMetrics.deltaMv} mV)` : `Cell delta ≤ ${SAFE_DELTA_MV} mV (now: ${packMetrics.deltaMv} mV)`}</span>
            </div>
            <div className={`p-2 rounded-lg flex items-center gap-2 ${packMetrics.tempSafe ? 'bg-emerald-500/15 text-emerald-200' : 'bg-white/5 text-slate-400'}`}>
              <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
              <span>{vi ? `Nhiệt độ pack ≤ ${SAFE_MAX_TEMP_C} °C (hiện tại: ${packMetrics.maxTempC} °C)` : `Pack temp ≤ ${SAFE_MAX_TEMP_C} °C (now: ${packMetrics.maxTempC} °C)`}</span>
            </div>
            <div className={`p-2 rounded-lg flex items-center gap-2 ${packMetrics.chargingSafe ? 'bg-emerald-500/15 text-emerald-200' : 'bg-white/5 text-slate-400'}`}>
              <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
              <span>{vi ? `Sạc an toàn đạt SoC ≥ ${TARGET_SOC_PCT}% (hiện tại: ${socPct.toFixed(1)}%)` : `Safe charging SoC ≥ ${TARGET_SOC_PCT}% (now: ${socPct.toFixed(1)}%)`}</span>
            </div>
          </div>

          <textarea
            rows={2}
            value={reflectionText}
            onChange={(e) => setReflectionText(e.target.value)}
            placeholder={
              vi
                ? 'Phản tư: Vì sao trạm sạc nhanh DC cần BMS và làm mát chất lỏng phối hợp thay vì chỉ đẩy công suất tối đa?'
                : 'Reflection: Why must DC fast chargers coordinate BMS balancing and liquid cooling instead of pushing maximum power?'
            }
            className="w-full rounded-xl bg-slate-900/90 border border-white/15 p-2.5 text-xs text-white focus:outline-none focus:border-cyan-400"
          />

          <button
            type="button"
            disabled={!packMetrics.allSafeAndVerified || webglError || contextLost}
            onClick={handleConfirmComplete}
            className="w-full py-2.5 px-4 rounded-xl bg-emerald-400 hover:bg-emerald-300 disabled:bg-slate-800 disabled:text-slate-500 text-slate-950 text-xs font-bold inline-flex items-center justify-center gap-1.5"
          >
            <ShieldCheck className="w-4 h-4" />
            {verified3D
              ? vi ? 'Đã hoàn thành & lưu hồ sơ ✓' : 'Completed & Saved ✓'
              : vi ? 'Xác nhận hoàn thành' : 'Confirm Completion'}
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
          ? 'Thiết bị không hỗ trợ WebGL 3D. Em vẫn có thể kiểm tra 6 module cell bên dưới, hạ chế độ sạc, bật cân bằng BMS và tăng bơm làm mát ở bảng bên phải.'
          : 'WebGL 3D is unavailable. You can still inspect the 6 cell modules below, adjust charge mode, enable BMS balancing, and tune cooling on the right panel.'}
      </p>
      <div className="grid grid-cols-3 gap-2 text-xs font-mono">
        {modules.map((m) => (
          <button
            type="button"
            key={m.id}
            onClick={() => handleSelectModule(m.id)}
            className={`p-2 rounded-xl border text-left ${
              m.tempC >= 46
                ? 'bg-rose-500/20 border-rose-400 text-rose-100'
                : m.tempC > SAFE_MAX_TEMP_C
                  ? 'bg-amber-500/20 border-amber-400 text-amber-100'
                  : 'bg-emerald-500/20 border-emerald-400 text-emerald-100'
            }`}
          >
            <div className="font-bold">{m.id}</div>
            <div>{m.voltageV.toFixed(2)}V · {m.tempC.toFixed(1)}°C</div>
          </button>
        ))}
      </div>
    </div>
  );

  return (
    <LabWorkspaceLayout
      title={vi ? 'Pin Cao áp EV, BMS & Trạm sạc 3D' : 'EV Battery Pack, BMS & Charging 3D'}
      subtitle={
        vi
          ? 'Chẩn đoán lệch áp cell & quá nhiệt khi sạc nhanh DC trên bộ pin cắt lớp có làm mát chất lỏng.'
          : 'Diagnose cell voltage imbalance and DC fast-charge overheating on a liquid-cooled cutaway EV battery pack.'
      }
      accentColor="#22d3ee"
      icon={<BatteryCharging size={18} />}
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
          ? `Pack giả lập 400V / 64 kWh gồm 6 cụm module đại diện. Mô hình nhiệt I²R & làm mát chất lỏng được đơn giản hóa: BMS tự giảm công suất (derating) trên ${DERATE_TEMP_C}°C và ngắt bảo vệ tại ${TRIP_TEMP_C}°C.`
          : `Representative 400V / 64 kWh pack with 6 modules. Simplified educational I²R heating & cooling: BMS derates above ${DERATE_TEMP_C}°C and trips at ${TRIP_TEMP_C}°C.`
      }
      safetyNote={
        vi
          ? 'Mô phỏng kỹ thuật giáo dục — KHÔNG hướng dẫn tháo mở, đo kiểm hay tác động trực tiếp lên bộ pin cao áp (400V–800V) hay trạm sạc xe điện thực tế.'
          : 'Educational technical simulation — NEVER open, probe, or service real high-voltage (400V–800V) EV battery packs or live charging stations.'
      }
      extraDetails={
        <div className="space-y-2 text-xs text-slate-300">
          <div className="flex items-center justify-between gap-2">
            <span>
              <strong className="text-cyan-300">{vi ? `Đầu dò [${selectedModule.id}]:` : `Probe [${selectedModule.id}]:`}</strong>{' '}
              {selectedModule.voltageV.toFixed(2)} V · {selectedModule.tempC.toFixed(1)} °C
            </span>
            <button
              type="button"
              onClick={() => setCutawayOpen((v) => !v)}
              className="px-2 py-1 rounded-lg bg-white/10 hover:bg-white/15 text-cyan-200 inline-flex items-center gap-1"
            >
              <Eye className="w-3 h-3" />
              {cutawayOpen ? (vi ? 'Nắp mở' : 'Cutaway') : vi ? 'Nắp đóng' : 'Lid On'}
            </button>
          </div>
          <div className="text-[11px] font-mono text-slate-400">
            Pack {packMetrics.packVoltageV} V · Coolant {packMetrics.coolantOutletC}°C
          </div>
          {statusLog && <div className="text-slate-400">{statusLog}</div>}
        </div>
      }
      extraDetailsLabel={vi ? 'Đầu dò BMS & Nắp cắt lớp 3D' : 'BMS Probe & Cutaway Lid'}
      viewportRef={mountRef}
      useFallback={webglError}
      webglFallback={webglFallback}
      webglLost={contextLost}
      onReset={handleResetScenario}
      onClose={onClose}
      stepContent={stepContent}
    />
  );
};

export default EvBatteryChargingSimulation3D;
