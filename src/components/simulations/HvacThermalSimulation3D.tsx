import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import {
  AlertTriangle,
  Camera,
  CheckCircle2,
  Eye,
  Fan,
  Flame,
  Gauge,
  HelpCircle,
  Info,
  RefreshCw,
  RotateCcw,
  ShieldAlert,
  ShieldCheck,
  Snowflake,
  Thermometer,
  Wind,
  Wrench,
  X,
  Zap,
} from 'lucide-react';
import { beveledBox } from './labGeometry';
import { createGlowSpriteTexture, createLabStudio } from './labStudio';
import { LabToolbar } from './LabToolbar';
import { useLanguage } from '../../i18n/LanguageContext';
import type { LabCompletionRecord } from '../../types';

export interface HvacThermalSimulation3DProps {
  onClose: () => void;
  onComplete?: (payload?: LabCompletionRecord) => void;
}

type CameraPreset = 'overview' | 'outdoor' | 'cycle' | 'room';
type FanSpeed = 'low' | 'medium' | 'high';
type HvacComponentId = 'compressor' | 'condenser' | 'expansion_valve' | 'evaporator_filter' | 'indoor_room';

interface HvacTelemetry {
  airflowM3h: number;
  supplyTempC: number;
  roomTempC: number;
  highPressureBar: number;
  lowPressureBar: number;
  powerKw: number;
  comfortStatus: 'hot' | 'comfort' | 'overcooled';
  iaqStatus: 'low' | 'optimal' | 'high_load';
  highPressureAlarm: boolean;
  lowAirflowAlarm: boolean;
  isBalancedOptimal: boolean;
  warnings: { code: string; vi: string; en: string }[];
}

const OUTDOOR_TEMP_C = 36.0;
const BASELINE_INITIAL_KW = 2.85;
const BASELINE_INITIAL_TEMP = 29.4;

function paintThermostatDisplay(
  canvas: HTMLCanvasElement,
  roomTempC: number,
  setpointC: number,
  powerKw: number,
  comfort: 'hot' | 'comfort' | 'overcooled',
  alarm: boolean
) {
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const bg = alarm
    ? '#3b0d14'
    : comfort === 'comfort'
      ? '#062c27'
      : comfort === 'hot'
        ? '#3b1e08'
        : '#082544';
  const accent = alarm
    ? '#fca5a5'
    : comfort === 'comfort'
      ? '#5eead4'
      : comfort === 'hot'
        ? '#fdba74'
        : '#7dd3fc';

  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.strokeStyle = accent;
  ctx.lineWidth = 4;
  ctx.strokeRect(6, 6, canvas.width - 12, canvas.height - 12);

  ctx.fillStyle = '#cbd5e1';
  ctx.font = 'bold 17px monospace';
  ctx.fillText('ROOM BMS SENSOR', 16, 30);

  ctx.fillStyle = accent;
  ctx.font = 'bold 54px monospace';
  ctx.fillText(`${roomTempC.toFixed(1)}°C`, 16, 94);

  ctx.fillStyle = '#e2e8f0';
  ctx.font = 'bold 18px monospace';
  ctx.fillText(`SET: ${setpointC}°C   ${powerKw.toFixed(2)} kW`, 16, 134);

  ctx.fillStyle = accent;
  ctx.font = 'bold 15px sans-serif';
  const tag = alarm
    ? 'ALARM: CHECK HEAT EXCHANGE'
    : comfort === 'comfort'
      ? 'COMFORT ZONE (24-26°C)'
      : comfort === 'hot'
        ? 'TOO WARM (>26°C)'
        : 'OVERCOOLED (<24°C)';
  ctx.fillText(tag, 16, 160);
}

export const HvacThermalSimulation3D: React.FC<HvacThermalSimulation3DProps> = ({
  onClose,
  onComplete,
}) => {
  const { language } = useLanguage();
  const vi = language === 'vi';

  const mountRef = useRef<HTMLDivElement>(null);
  const [webglUnavailable, setWebglUnavailable] = useState(false);
  const [contextLost, setContextLost] = useState(false);
  const [sceneEpoch, setSceneEpoch] = useState(0);

  // Controllable HVAC simulation parameters (initial faulted, wasteful state)
  const [systemOn, setSystemOn] = useState(true);
  const [filterDirty, setFilterDirty] = useState(true);
  const [condenserBlocked, setCondenserBlocked] = useState(true);
  const [setpointC, setSetpointC] = useState(20); // Starts too low (wasteful)
  const [fanSpeed, setFanSpeed] = useState<FanSpeed>('low');
  const [freshAirPct, setFreshAirPct] = useState(35); // Starts too high (hot outdoor load)

  // Inspection & guided workflow tracking
  const [workOrderAccepted, setWorkOrderAccepted] = useState(false);
  const [tracedStages, setTracedStages] = useState<HvacComponentId[]>([]);
  const [selectedComponent, setSelectedComponent] = useState<HvacComponentId>('evaporator_filter');
  const [cameraPreset, setCameraPreset] = useState<CameraPreset>('overview');
  const [stabilityVerified, setStabilityVerified] = useState(false);
  const [reflectionAnswer, setReflectionAnswer] = useState('');
  const [reflectionSaved, setReflectionSaved] = useState(false);
  const completionFiredRef = useRef(false);

  const [statusNotice, setStatusNotice] = useState<{
    tone: 'info' | 'success' | 'warning' | 'danger';
    text: string;
  }>({
    tone: 'warning',
    text: vi
      ? 'Phiếu tiếp nhận sự cố: Phòng học 45 m² đang nóng (~29.4 °C) dù điều hòa chạy hết công suất (~2.85 kW). Hãy truy vết chu trình lạnh, kiểm tra dàn nóng/lọc gió và tối ưu cài đặt!'
      : 'Service ticket: 45 m² room stays warm (~29.4 °C) while HVAC draws ~2.85 kW. Trace the refrigeration cycle, clear heat-exchange faults, and balance comfort with energy!',
  });

  // Consistent deterministic educational HVAC model
  const telemetry = useMemo<HvacTelemetry>(() => {
    if (!systemOn) {
      return {
        airflowM3h: 0,
        supplyTempC: 32.5,
        roomTempC: 33.4,
        highPressureBar: 7.2,
        lowPressureBar: 7.2,
        powerKw: 0.05,
        comfortStatus: 'hot',
        iaqStatus: 'low',
        highPressureAlarm: false,
        lowAirflowAlarm: false,
        isBalancedOptimal: false,
        warnings: [
          {
            code: 'system_off',
            vi: 'Hệ thống HVAC đang tắt — nhiệt độ phòng tăng tiến gần nhiệt độ ngoài trời.',
            en: 'HVAC system is OFF — indoor temperature drifts toward outdoor ambient.',
          },
        ],
      };
    }

    const baseAirflow = fanSpeed === 'low' ? 720 : fanSpeed === 'medium' ? 1080 : 1420;
    const airflowM3h = Math.round(baseAirflow * (filterDirty ? 0.52 : 1.0));

    const fanCoolFactor = fanSpeed === 'low' ? 0.78 : fanSpeed === 'medium' ? 1.0 : 1.12;
    const fanPowerKw = fanSpeed === 'low' ? 0.14 : fanSpeed === 'medium' ? 0.24 : 0.42;

    // Heat-exchange fouling penalties
    const filterPenaltyTemp = filterDirty ? 4.4 : 0;
    const condenserPenaltyTemp = condenserBlocked ? 3.5 : 0;
    const freshAirPenaltyTemp = Math.max(0, (freshAirPct - 15) * 0.085);
    const lowFanPenaltyTemp = fanSpeed === 'low' ? 1.35 : fanSpeed === 'medium' ? 0.25 : 0;

    // Room temp settles relative to setpoint + thermal penalties (consistent & monotonic)
    const rawRoomTemp =
      setpointC +
      filterPenaltyTemp +
      condenserPenaltyTemp +
      freshAirPenaltyTemp +
      lowFanPenaltyTemp;
    const roomTempC = Number(Math.min(OUTDOOR_TEMP_C - 1.5, Math.max(18.5, rawRoomTemp)).toFixed(1));

    // Supply air temperature leaving evaporator coil
    const deltaT = (filterDirty ? 9.6 : 10.2) * (condenserBlocked ? 0.74 : 1.0) * (fanSpeed === 'high' ? 0.88 : 1.0);
    const supplyTempC = Number(Math.max(10.5, roomTempC - deltaT).toFixed(1));

    // Simulated relative pressures (bar mô phỏng)
    const highPressureBar = Number(
      (
        16.2 +
        (condenserBlocked ? 8.1 : 0) +
        (26 - Math.min(26, setpointC)) * 0.22 +
        (freshAirPct - 15) * 0.045 -
        (fanCoolFactor - 1) * 0.6
      ).toFixed(1)
    );
    const lowPressureBar = Number(
      (5.4 - (filterDirty ? 1.7 : 0) + (roomTempC - 24) * 0.08).toFixed(1)
    );

    // Electrical power consumption (kW) — responds consistently to setpoint, faults, fan, and fresh air load
    const setpointDemandKw = Math.max(0.55, 1.25 + (25 - setpointC) * 0.145);
    const condenserPowerPenalty = condenserBlocked ? 0.68 : 0;
    const filterPowerPenalty = filterDirty ? 0.24 : 0;
    const freshAirPowerPenalty = Math.max(0, (freshAirPct - 15) * 0.015);
    const powerKw = Number(
      Math.max(
        0.55,
        setpointDemandKw +
          fanPowerKw +
          condenserPowerPenalty +
          filterPowerPenalty +
          freshAirPowerPenalty -
          (setpointC >= 27 ? 0.25 : 0)
      ).toFixed(2)
    );

    const comfortStatus: 'hot' | 'comfort' | 'overcooled' =
      roomTempC > 26.0 ? 'hot' : roomTempC < 24.0 ? 'overcooled' : 'comfort';
    const iaqStatus: 'low' | 'optimal' | 'high_load' =
      freshAirPct < 15 ? 'low' : freshAirPct > 25 ? 'high_load' : 'optimal';

    const highPressureAlarm = highPressureBar >= 22.0;
    const lowAirflowAlarm = airflowM3h < 700;

    const warnings: { code: string; vi: string; en: string }[] = [];
    if (filterDirty) {
      warnings.push({
        code: 'dirty_filter',
        vi: `Phin lọc gió bám bụi dày: lưu lượng gió cấp tụt còn ${airflowM3h} m³/h, dàn lạnh trao đổi nhiệt kém.`,
        en: `Clogged air filter: supply airflow dropped to ${airflowM3h} m³/h, starving evaporator heat transfer.`,
      });
    }
    if (condenserBlocked) {
      warnings.push({
        code: 'blocked_condenser',
        vi: `Dàn ngưng (dàn nóng) bị che gió: áp suất đẩy tăng cao ${highPressureBar} bar (mô phỏng), máy nén ăn điện mạnh!`,
        en: `Outdoor condenser blocked: discharge pressure spiked to ${highPressureBar} bar (simulated), surging compressor kW!`,
      });
    }
    if (comfortStatus === 'overcooled') {
      warnings.push({
        code: 'overcooled',
        vi: `Setpoint ${setpointC}°C làm phòng quá lạnh (${roomTempC}°C) và gây tốn điện (${powerKw} kW). Hãy tăng về 24–25°C.`,
        en: `${setpointC}°C setpoint overcools the room (${roomTempC}°C) and wastes power (${powerKw} kW). Try 24–25°C.`,
      });
    } else if (comfortStatus === 'hot' && !filterDirty && !condenserBlocked) {
      warnings.push({
        code: 'too_warm',
        vi: `Phòng vẫn hơi nóng (${roomTempC}°C > 26°C). Hãy giảm setpoint về 24–25°C hoặc tăng quạt lên Trung bình.`,
        en: `Room remains warm (${roomTempC}°C > 26°C). Lower setpoint to 24–25°C or raise fan speed to Medium.`,
      });
    }
    if (iaqStatus === 'low') {
      warnings.push({
        code: 'low_fresh_air',
        vi: 'Gió tươi < 15%: thiếu trao đổi oxy (nguy cơ tích tụ CO₂ trong phòng kín). Khuyến nghị 15–25%.',
        en: 'Fresh air < 15%: insufficient ventilation (risk of indoor CO₂ buildup). Recommended 15–25%.',
      });
    } else if (iaqStatus === 'high_load') {
      warnings.push({
        code: 'high_fresh_air',
        vi: `Gió tươi ${freshAirPct}% đưa nhiều khí nóng 36°C từ ngoài trời vào, làm tăng tải lạnh & điện năng.`,
        en: `${freshAirPct}% fresh air brings excess 36°C outdoor heat load, increasing cooling & kW demand.`,
      });
    }
    if (!filterDirty && !condenserBlocked && powerKw > 1.85) {
      warnings.push({
        code: 'high_power',
        vi: `Công suất điện ${powerKw} kW vượt mục tiêu tiết kiệm (≤ 1.85 kW). Hãy tối ưu setpoint (24–25°C), quạt Trung bình và gió tươi 15–25%.`,
        en: `Power draw ${powerKw} kW exceeds efficiency target (≤ 1.85 kW). Tune setpoint (24–25°C), Medium fan, and 15–25% fresh air.`,
      });
    }

    const isBalancedOptimal =
      !filterDirty &&
      !condenserBlocked &&
      comfortStatus === 'comfort' &&
      iaqStatus === 'optimal' &&
      powerKw <= 1.85;

    return {
      airflowM3h,
      supplyTempC,
      roomTempC,
      highPressureBar,
      lowPressureBar,
      powerKw,
      comfortStatus,
      iaqStatus,
      highPressureAlarm,
      lowAirflowAlarm,
      isBalancedOptimal,
      warnings,
    };
  }, [systemOn, filterDirty, condenserBlocked, setpointC, fanSpeed, freshAirPct]);

  // 5-Step guided workflow milestones
  const step1Done = workOrderAccepted;
  const step2Done = tracedStages.length >= 3;
  const step3Done = !filterDirty && !condenserBlocked;
  const step4Done = step3Done && telemetry.isBalancedOptimal;
  const step5Done = step1Done && step2Done && step3Done && step4Done && stabilityVerified;

  // Android hardware back support
  useEffect(() => {
    const onBack = (event: Event) => {
      event.preventDefault();
      onClose();
    };
    window.addEventListener('chamviec:back', onBack, { capture: true });
    return () => window.removeEventListener('chamviec:back', onBack, { capture: true });
  }, [onClose]);

  // Live snapshot ref for Three.js loop
  const liveRef = useRef({
    systemOn: true,
    filterDirty: true,
    condenserBlocked: true,
    setpointC: 20,
    fanSpeed: 'low' as FanSpeed,
    freshAirPct: 35,
    airflowM3h: 374,
    roomTempC: 29.4,
    powerKw: 2.85,
    highPressureAlarm: true,
    comfortStatus: 'hot' as 'hot' | 'comfort' | 'overcooled',
    selectedComponent: 'evaporator_filter' as HvacComponentId,
  });
  liveRef.current = {
    systemOn,
    filterDirty,
    condenserBlocked,
    setpointC,
    fanSpeed,
    freshAirPct,
    airflowM3h: telemetry.airflowM3h,
    roomTempC: telemetry.roomTempC,
    powerKw: telemetry.powerKw,
    highPressureAlarm: telemetry.highPressureAlarm,
    comfortStatus: telemetry.comfortStatus,
    selectedComponent,
  };

  // Camera orbit refs
  const targetOrbitRef = useRef({ theta: 0.16, phi: 1.2, radius: 11.4, lookX: 0.1, lookY: 0.95, lookZ: 0 });
  const currentOrbitRef = useRef({ theta: 0.16, phi: 1.2, radius: 11.4, lookX: 0.1, lookY: 0.95, lookZ: 0 });

  const applyCameraPreset = useCallback((preset: CameraPreset) => {
    setCameraPreset(preset);
    if (preset === 'overview') {
      targetOrbitRef.current = { theta: 0.16, phi: 1.2, radius: 11.4, lookX: 0.1, lookY: 0.95, lookZ: 0 };
    } else if (preset === 'outdoor') {
      targetOrbitRef.current = { theta: 0.42, phi: 1.28, radius: 5.8, lookX: -3.1, lookY: 0.85, lookZ: 0.1 };
    } else if (preset === 'cycle') {
      targetOrbitRef.current = { theta: 0.04, phi: 1.32, radius: 6.4, lookX: 0.1, lookY: 0.95, lookZ: 0.15 };
    } else {
      targetOrbitRef.current = { theta: -0.35, phi: 1.24, radius: 6.2, lookX: 3.15, lookY: 1.05, lookZ: 0.15 };
    }
  }, []);

  const handleInspectStage = useCallback(
    (id: HvacComponentId) => {
      setSelectedComponent(id);
      if (!workOrderAccepted) setWorkOrderAccepted(true);
      setTracedStages((prev) => (prev.includes(id) ? prev : [...prev, id]));

      const descMap: Record<HvacComponentId, [string, string]> = {
        compressor: [
          'Bước 1 — Máy nén (Compressor): Nén môi chất hơi áp suất thấp thành hơi nóng áp suất cao (màu đỏ-cam). Khi dàn nóng bị che gió, máy nén phải làm việc nặng hơn và tăng kW!',
          'Stage 1 — Compressor: Compresses low-pressure vapor into hot high-pressure vapor (red-orange). Blocked condenser forces higher head pressure and kW draw!',
        ],
        condenser: [
          'Bước 2 — Dàn ngưng / Dàn nóng (Condenser): Quạt thổi gió ngoài trời giúp môi chất nóng tỏa nhiệt và ngưng tụ thành lỏng. Vật cản che gió sẽ gây cảnh báo áp suất cao!',
          'Stage 2 — Condenser (Outdoor Unit): Outdoor fan rejects heat so hot vapor condenses to liquid. Airflow blockage triggers high-pressure alarm!',
        ],
        expansion_valve: [
          'Bước 3 — Van tiết lưu (Expansion Valve): Giảm áp suất đột ngột khiến môi chất lạnh sâu (chuyển sang màu xanh băng) trước khi đi vào dàn lạnh.',
          'Stage 3 — Expansion Valve: Throttles high-pressure liquid into cold low-pressure mist (icy cyan) entering the evaporator.',
        ],
        evaporator_filter: [
          'Bước 4 — Dàn lạnh & Phin lọc gió (AHU / Evaporator): Hấp thụ nhiệt từ gió phòng để cấp gió mát. Lọc gió bám bụi làm tụt mạnh lưu lượng m³/h!',
          'Stage 4 — Evaporator & Air Filter (AHU): Absorbs heat from room air to deliver cool supply airflow. A dirty filter severely chokes m³/h airflow!',
        ],
        indoor_room: [
          'Vùng điều hòa (Indoor Zone): Theo dõi cân bằng giữa nhiệt độ tiện nghi (24–26 °C), gió tươi thông thoáng (15–25%) và điện năng tiêu thụ (kW).',
          'Cooled Indoor Zone: Balances occupant comfort (24–26 °C), healthy fresh air (15–25%), and electrical demand (kW).',
        ],
      };
      setStatusNotice({ tone: 'info', text: descMap[id][vi ? 0 : 1] });
    },
    [workOrderAccepted, vi]
  );

  const handleInspectStageRef = useRef(handleInspectStage);
  handleInspectStageRef.current = handleInspectStage;

  // Build 3D Cutaway HVAC Scene
  useEffect(() => {
    if (webglUnavailable || !mountRef.current) return;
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
    } catch (err) {
      console.warn('HVAC 3D WebGL unavailable:', err);
      setWebglUnavailable(true);
      return;
    }

    const dom = renderer.domElement;
    const onContextLost = (e: Event) => {
      e.preventDefault();
      setContextLost(true);
    };
    const onContextRestored = () => {
      setContextLost(false);
    };
    dom.addEventListener('webglcontextlost', onContextLost, false);
    dom.addEventListener('webglcontextrestored', onContextRestored, false);

    scene.add(new THREE.AmbientLight(0xdbeafe, 0.42));
    const keyLight = new THREE.DirectionalLight(0xfff6e5, 2.25);
    keyLight.position.set(6, 12, 8);
    keyLight.castShadow = true;
    scene.add(keyLight);

    const clickableMeshes: THREE.Mesh[] = [];
    const registerClickable = (mesh: THREE.Mesh, componentId: HvacComponentId) => {
      mesh.userData.componentId = componentId;
      clickableMeshes.push(mesh);
      return mesh;
    };

    const floorY = -0.57;

    // Shared PBR materials (balanced matte/metallic contrast — prevents white wall bloom!)
    const sheetMetalMat = new THREE.MeshStandardMaterial({ color: 0x6f7f8f, roughness: 0.52, metalness: 0.62 });
    const darkMetalMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.5, metalness: 0.58 });
    const copperMat = new THREE.MeshStandardMaterial({ color: 0xc96a12, roughness: 0.28, metalness: 0.88 });
    const brassMat = new THREE.MeshStandardMaterial({ color: 0xd4a017, roughness: 0.28, metalness: 0.85 });
    const glassMat = new THREE.MeshPhysicalMaterial({
      color: 0x7dd3fc,
      transparent: true,
      opacity: 0.12,
      roughness: 0.12,
      metalness: 0.05,
      depthWrite: false,
      side: THREE.DoubleSide,
    });
    const ductMat = new THREE.MeshStandardMaterial({ color: 0x5c6d7e, roughness: 0.44, metalness: 0.72 });
    const wallMat = new THREE.MeshStandardMaterial({ color: 0x3b4a5a, roughness: 0.88, metalness: 0.06 });
    const dividerGlassMat = new THREE.MeshPhysicalMaterial({
      color: 0x38bdf8,
      transparent: true,
      opacity: 0.2,
      roughness: 0.14,
      metalness: 0.08,
      depthWrite: false,
    });

    // Raised mechanical plinth separating Outdoor Zone (left) & Indoor Zone (right)
    const outdoorPad = new THREE.Mesh(
      beveledBox(3.4, 0.16, 2.9),
      new THREE.MeshStandardMaterial({ color: 0x263342, roughness: 0.86 })
    );
    outdoorPad.position.set(-3.1, floorY + 0.08, 0);
    scene.add(outdoorPad);

    // Architectural insulated cutaway partition wall (low masonry sill + translucent thermal window so refrigerant loop stays fully visible!)
    const dividerBase = new THREE.Mesh(beveledBox(0.18, 0.68, 2.8), wallMat);
    dividerBase.position.set(-1.42, floorY + 0.34, -0.15);
    scene.add(dividerBase);
    const dividerFrameTop = new THREE.Mesh(beveledBox(0.18, 0.12, 2.8), darkMetalMat);
    dividerFrameTop.position.set(-1.42, floorY + 2.48, -0.15);
    scene.add(dividerFrameTop);
    for (const z of [-1.48, 1.18]) {
      const post = new THREE.Mesh(beveledBox(0.18, 1.9, 0.12), darkMetalMat);
      post.position.set(-1.42, floorY + 1.56, z);
      scene.add(post);
    }
    const dividerPane = new THREE.Mesh(new THREE.BoxGeometry(0.05, 1.74, 2.54), dividerGlassMat);
    dividerPane.position.set(-1.42, floorY + 1.55, -0.15);
    scene.add(dividerPane);

    // =========================================================================
    // 1. OUTDOOR UNIT: SCROLL COMPRESSOR + CONDENSER COIL + AXIAL FAN (x = -3.1)
    // =========================================================================
    const outdoorGroup = new THREE.Group();
    outdoorGroup.position.set(-3.1, floorY + 0.16, 0);
    scene.add(outdoorGroup);

    // Cutaway outdoor chassis frame
    const outdoorBase = new THREE.Mesh(beveledBox(2.8, 0.12, 1.9), darkMetalMat);
    outdoorBase.position.set(0, 0.06, 0);
    outdoorGroup.add(outdoorBase);
    const outdoorTop = new THREE.Mesh(beveledBox(2.8, 0.1, 1.9), sheetMetalMat);
    outdoorTop.position.set(0, 2.05, 0);
    outdoorGroup.add(outdoorTop);
    const outdoorLeft = new THREE.Mesh(beveledBox(0.08, 1.95, 1.88), sheetMetalMat);
    outdoorLeft.position.set(-1.36, 1.06, 0);
    outdoorGroup.add(outdoorLeft);

    // 1A. Hermetic Scroll Compressor (Right side of outdoor chassis)
    const compressorGroup = new THREE.Group();
    compressorGroup.position.set(0.75, 0.72, 0.1);
    outdoorGroup.add(compressorGroup);

    const compressorMat = new THREE.MeshStandardMaterial({
      color: 0x0f172a,
      emissive: 0xef4444,
      emissiveIntensity: 0.15,
      roughness: 0.35,
      metalness: 0.72,
    });
    const compBody = registerClickable(
      new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.4, 1.12, 24), compressorMat),
      'compressor'
    );
    compressorGroup.add(compBody);
    const compCap = new THREE.Mesh(new THREE.SphereGeometry(0.38, 20, 12), compressorMat);
    compCap.scale.y = 0.45;
    compCap.position.y = 0.56;
    compressorGroup.add(compCap);

    // Glowing compressor pressure ring
    const compRingMat = new THREE.MeshStandardMaterial({
      color: 0xf97316,
      emissive: 0xf97316,
      emissiveIntensity: 1.2,
      roughness: 0.2,
    });
    const compRing = new THREE.Mesh(new THREE.TorusGeometry(0.41, 0.032, 10, 28), compRingMat);
    compRing.rotation.x = Math.PI / 2;
    compRing.position.y = 0.38;
    compressorGroup.add(compRing);

    // 1B. Condenser Finned Coil Bank & Spinning Outdoor Fan (Left side of outdoor chassis)
    const condenserGroup = new THREE.Group();
    condenserGroup.position.set(-0.48, 1.05, 0);
    outdoorGroup.add(condenserGroup);

    // Copper coil backplate + fin rows
    const coilFrame = registerClickable(
      new THREE.Mesh(
        beveledBox(1.25, 1.55, 0.28),
        new THREE.MeshStandardMaterial({ color: 0x94a3b8, roughness: 0.4, metalness: 0.75 })
      ),
      'condenser'
    );
    coilFrame.position.set(0, 0, -0.58);
    condenserGroup.add(coilFrame);
    for (let r = 0; r < 6; r++) {
      const tube = new THREE.Mesh(new THREE.CylinderGeometry(0.038, 0.038, 1.15, 10), copperMat);
      tube.rotation.z = Math.PI / 2;
      tube.position.set(0, -0.58 + r * 0.23, -0.44);
      condenserGroup.add(tube);
    }

    // Outdoor axial fan shroud + 5 spinning blades
    const fanShroud = registerClickable(new THREE.Mesh(new THREE.TorusGeometry(0.64, 0.06, 12, 32), darkMetalMat), 'condenser');
    fanShroud.position.set(0, 0.04, 0.56);
    condenserGroup.add(fanShroud);

    const outdoorFanPivot = new THREE.Group();
    outdoorFanPivot.position.set(0, 0.04, 0.52);
    condenserGroup.add(outdoorFanPivot);
    const fanHub = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 0.12, 16), darkMetalMat);
    fanHub.rotation.x = Math.PI / 2;
    outdoorFanPivot.add(fanHub);
    const bladeMat = new THREE.MeshStandardMaterial({ color: 0x38bdf8, roughness: 0.38, metalness: 0.45 });
    for (let b = 0; b < 5; b++) {
      const ang = (b / 5) * Math.PI * 2;
      const bladeHolder = new THREE.Group();
      bladeHolder.rotation.z = ang;
      const blade = new THREE.Mesh(beveledBox(0.18, 0.52, 0.03), bladeMat);
      blade.position.y = 0.32;
      blade.rotation.y = 0.35;
      bladeHolder.add(blade);
      outdoorFanPivot.add(bladeHolder);
    }

    // Visual Obstruction Board blocking Condenser Fan when `condenserBlocked` is true!
    const obstructionGroup = new THREE.Group();
    obstructionGroup.position.set(0, 0.04, 0.88);
    condenserGroup.add(obstructionGroup);
    const cardboardMat = new THREE.MeshStandardMaterial({
      color: 0x9a6434,
      emissive: 0xb91c1c,
      emissiveIntensity: 0.22,
      roughness: 0.88,
    });
    const blockPanel = registerClickable(new THREE.Mesh(beveledBox(1.38, 1.38, 0.09), cardboardMat), 'condenser');
    blockPanel.rotation.z = 0.08;
    obstructionGroup.add(blockPanel);
    const warnBar = new THREE.Mesh(
      beveledBox(1.32, 0.18, 0.11),
      new THREE.MeshStandardMaterial({ color: 0xef4444, emissive: 0xef4444, emissiveIntensity: 0.65 })
    );
    warnBar.rotation.z = -0.35;
    obstructionGroup.add(warnBar);

    // =========================================================================
    // 2. EXPANSION VALVE (TXV) AT CENTER-LEFT (x = -0.78)
    // =========================================================================
    const valveGroup = new THREE.Group();
    valveGroup.position.set(-0.78, floorY + 0.86, 0.48);
    scene.add(valveGroup);
    const valveBody = registerClickable(new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.16, 0.34, 16), brassMat), 'expansion_valve');
    valveGroup.add(valveBody);
    const valveCap = registerClickable(new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.08, 18), brassMat), 'expansion_valve');
    valveCap.position.y = 0.2;
    valveGroup.add(valveCap);
    const valveRingMat = new THREE.MeshStandardMaterial({
      color: 0x22d3ee,
      emissive: 0x22d3ee,
      emissiveIntensity: 1.5,
    });
    const valveGlow = new THREE.Mesh(new THREE.TorusGeometry(0.17, 0.025, 10, 24), valveRingMat);
    valveGlow.rotation.x = Math.PI / 2;
    valveGlow.position.y = -0.04;
    valveGroup.add(valveGlow);

    // =========================================================================
    // 3. AHU / EVAPORATOR COIL + PLEATED AIR FILTER + DAMPER (x = 0.65)
    // =========================================================================
    const ahuGroup = new THREE.Group();
    ahuGroup.position.set(0.65, floorY + 0.12, 0);
    scene.add(ahuGroup);

    // Sheet-metal AHU box with open/glass front cutout so coil & filter are unmistakably visible!
    const ahuBase = new THREE.Mesh(beveledBox(2.2, 0.12, 1.55), darkMetalMat);
    ahuBase.position.set(0, 0.06, 0);
    ahuGroup.add(ahuBase);
    const ahuTop = new THREE.Mesh(beveledBox(2.2, 0.1, 1.55), sheetMetalMat);
    ahuTop.position.set(0, 1.85, 0);
    ahuGroup.add(ahuTop);
    const ahuBack = new THREE.Mesh(beveledBox(2.2, 1.75, 0.08), sheetMetalMat);
    ahuBack.position.set(0, 0.96, -0.74);
    ahuGroup.add(ahuBack);
    const ahuFrontGlass = new THREE.Mesh(new THREE.PlaneGeometry(2.08, 1.66), glassMat);
    ahuFrontGlass.position.set(0, 0.96, 0.76);
    ahuGroup.add(ahuFrontGlass);

    // Removable Pleated Air Filter Cartridge (left inside AHU)
    const filterMat = new THREE.MeshStandardMaterial({
      color: 0x5c4632, // Starts dusty dark brown! Switches to clean bright white when serviced!
      roughness: 0.92,
      metalness: 0.04,
    });
    const filterGroup = new THREE.Group();
    filterGroup.position.set(-0.62, 0.95, 0);
    ahuGroup.add(filterGroup);
    const filterFrame = registerClickable(new THREE.Mesh(beveledBox(0.24, 1.48, 1.24), darkMetalMat), 'evaporator_filter');
    filterGroup.add(filterFrame);
    for (let p = 0; p < 7; p++) {
      const pleat = registerClickable(new THREE.Mesh(beveledBox(0.28, 0.14, 1.12), filterMat), 'evaporator_filter');
      pleat.position.set(0, -0.54 + p * 0.18, 0);
      pleat.rotation.z = 0.25;
      filterGroup.add(pleat);
    }

    // Frosted Evaporator Cooling Coil (center inside AHU)
    const evapCoilMat = new THREE.MeshStandardMaterial({
      color: 0x38bdf8,
      emissive: 0x0ea5e9,
      emissiveIntensity: 0.55,
      roughness: 0.25,
      metalness: 0.78,
    });
    const evapCoil = registerClickable(new THREE.Mesh(beveledBox(0.42, 1.44, 1.18), evapCoilMat), 'evaporator_filter');
    evapCoil.position.set(-0.04, 0.95, 0);
    ahuGroup.add(evapCoil);

    // Supply Centrifugal Blower Wheel (right inside AHU)
    const blowerPivot = new THREE.Group();
    blowerPivot.position.set(0.66, 1.0, 0);
    ahuGroup.add(blowerPivot);
    const blowerDrum = registerClickable(
      new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.42, 0.72, 20, 1, true), sheetMetalMat),
      'evaporator_filter'
    );
    blowerDrum.rotation.x = Math.PI / 2;
    blowerPivot.add(blowerDrum);
    for (let i = 0; i < 8; i++) {
      const ang = (i / 8) * Math.PI * 2;
      const fin = new THREE.Mesh(beveledBox(0.04, 0.14, 0.7), bladeMat);
      fin.position.set(Math.cos(ang) * 0.36, Math.sin(ang) * 0.36, 0);
      fin.rotation.z = ang;
      blowerPivot.add(fin);
    }

    // Articulating Fresh-Air Intake Damper atop AHU (angle tracks freshAirPct!)
    const damperBox = new THREE.Mesh(beveledBox(0.58, 0.42, 0.58), ductMat);
    damperBox.position.set(-0.62, 2.1, 0);
    ahuGroup.add(damperBox);
    const damperBladePivot = new THREE.Group();
    damperBladePivot.position.set(-0.62, 2.1, 0);
    ahuGroup.add(damperBladePivot);
    const damperBlade = new THREE.Mesh(
      beveledBox(0.46, 0.04, 0.46),
      new THREE.MeshStandardMaterial({ color: 0x38bdf8, roughness: 0.3, metalness: 0.6 })
    );
    damperBladePivot.add(damperBlade);

    // =========================================================================
    // 4. 4-STAGE COLOR-CODED REFRIGERANT PIPE LOOP + ANIMATED FLOW PARTICLES
    // =========================================================================
    const hotVaporMat = new THREE.MeshStandardMaterial({
      color: 0xef4444,
      emissive: 0xdc2626,
      emissiveIntensity: 0.55,
      roughness: 0.28,
      metalness: 0.65,
    });
    const warmLiquidMat = new THREE.MeshStandardMaterial({
      color: 0xf59e0b,
      emissive: 0xd97706,
      emissiveIntensity: 0.4,
      roughness: 0.28,
      metalness: 0.65,
    });
    const coldMistMat = new THREE.MeshStandardMaterial({
      color: 0x22d3ee,
      emissive: 0x06b6d4,
      emissiveIntensity: 0.65,
      roughness: 0.24,
      metalness: 0.65,
    });
    const coolReturnMat = new THREE.MeshStandardMaterial({
      color: 0x38bdf8,
      emissive: 0x0284c7,
      emissiveIntensity: 0.42,
      roughness: 0.28,
      metalness: 0.65,
    });

    const refrigerantSegments: { curve: THREE.CatmullRomCurve3; mat: THREE.MeshStandardMaterial; beadColor: number }[] = [
      // 1 -> 2: Compressor discharge -> Condenser top (Hot High-Pressure Vapor)
      {
        curve: new THREE.CatmullRomCurve3([
          new THREE.Vector3(-2.35, floorY + 1.48, 0.1),
          new THREE.Vector3(-2.55, floorY + 1.9, -0.35),
          new THREE.Vector3(-3.55, floorY + 1.82, -0.44),
        ]),
        mat: hotVaporMat,
        beadColor: 0xff4d4f,
      },
      // 2 -> 3: Condenser bottom -> Expansion Valve (Warm High-Pressure Liquid)
      {
        curve: new THREE.CatmullRomCurve3([
          new THREE.Vector3(-3.55, floorY + 0.65, -0.44),
          new THREE.Vector3(-2.2, floorY + 0.52, 0.52),
          new THREE.Vector3(-0.92, floorY + 0.86, 0.48),
        ]),
        mat: warmLiquidMat,
        beadColor: 0xfbbf24,
      },
      // 3 -> 4: Expansion Valve -> Evaporator coil bottom (Cold Low-Pressure Mist)
      {
        curve: new THREE.CatmullRomCurve3([
          new THREE.Vector3(-0.64, floorY + 0.86, 0.48),
          new THREE.Vector3(-0.1, floorY + 0.72, 0.45),
          new THREE.Vector3(0.55, floorY + 0.62, 0.2),
        ]),
        mat: coldMistMat,
        beadColor: 0x22d3ee,
      },
      // 4 -> 1: Evaporator top -> Compressor suction (Cool Low-Pressure Vapor)
      {
        curve: new THREE.CatmullRomCurve3([
          new THREE.Vector3(0.62, floorY + 1.68, -0.22),
          new THREE.Vector3(-0.85, floorY + 1.72, -0.36),
          new THREE.Vector3(-2.1, floorY + 1.35, -0.18),
          new THREE.Vector3(-2.35, floorY + 1.05, 0.1),
        ]),
        mat: coolReturnMat,
        beadColor: 0x60a5fa,
      },
    ];

    const refrigBeads: { mesh: THREE.Mesh; segIdx: number; offset: number }[] = [];
    const beadGeo = new THREE.SphereGeometry(0.068, 10, 10);
    refrigerantSegments.forEach((seg, segIdx) => {
      const pipe = new THREE.Mesh(new THREE.TubeGeometry(seg.curve, 36, 0.062, 12, false), seg.mat);
      scene.add(pipe);
      const bMat = new THREE.MeshStandardMaterial({
        color: 0xffffff,
        emissive: seg.beadColor,
        emissiveIntensity: 2.2,
        roughness: 0.15,
      });
      for (let i = 0; i < 8; i++) {
        const m = new THREE.Mesh(beadGeo, bMat);
        scene.add(m);
        refrigBeads.push({ mesh: m, segIdx, offset: i / 8 });
      }
    });

    // =========================================================================
    // 5. SUPPLY & RETURN DUCTWORK + CUTAWAY INDOOR ROOM ZONE (RIGHT: x = 3.45)
    // =========================================================================
    // Supply duct (AHU top-right -> Room ceiling diffuser)
    const supplyDuct1 = new THREE.Mesh(beveledBox(1.45, 0.34, 0.56), ductMat);
    supplyDuct1.position.set(2.35, floorY + 2.38, 0);
    scene.add(supplyDuct1);
    const supplyElbow = new THREE.Mesh(beveledBox(0.42, 0.92, 0.56), ductMat);
    supplyElbow.position.set(1.62, floorY + 2.1, 0);
    scene.add(supplyElbow);

    // Return duct (Room lower-left grille -> AHU intake left)
    const returnDuct = new THREE.Mesh(beveledBox(1.25, 0.3, 0.52), ductMat);
    returnDuct.position.set(1.9, floorY + 0.42, -0.35);
    scene.add(returnDuct);

    // Cutaway Indoor Room Enclosure
    const roomGroup = new THREE.Group();
    roomGroup.position.set(3.55, floorY, 0);
    scene.add(roomGroup);

    const roomFloor = registerClickable(
      new THREE.Mesh(
        beveledBox(2.9, 0.12, 2.7),
        new THREE.MeshStandardMaterial({ color: 0x7a6047, roughness: 0.82 })
      ),
      'indoor_room'
    );
    roomFloor.position.set(0, 0.06, 0);
    roomGroup.add(roomFloor);

    const roomBackWall = registerClickable(new THREE.Mesh(beveledBox(2.9, 2.52, 0.1), wallMat), 'indoor_room');
    roomBackWall.position.set(0, 1.32, -1.3);
    roomGroup.add(roomBackWall);
    const roomRightWall = registerClickable(new THREE.Mesh(beveledBox(0.1, 2.52, 2.7), wallMat), 'indoor_room');
    roomRightWall.position.set(1.42, 1.32, 0);
    roomGroup.add(roomRightWall);
    const roomRoof = new THREE.Mesh(beveledBox(2.94, 0.1, 2.74), darkMetalMat);
    roomRoof.position.set(0, 2.58, 0);
    roomGroup.add(roomRoof);

    // Ceiling Supply Air Diffuser Grille
    const diffuser = new THREE.Mesh(beveledBox(0.92, 0.08, 0.66), darkMetalMat);
    diffuser.position.set(-0.32, 2.5, 0);
    roomGroup.add(diffuser);

    // Room desks/chairs so scale & purpose (classroom/office) is instantly readable
    const deskWoodMat = new THREE.MeshStandardMaterial({ color: 0x8b6748, roughness: 0.65 });
    for (const z of [-0.55, 0.55]) {
      const deskTop = new THREE.Mesh(beveledBox(1.15, 0.06, 0.58), deskWoodMat);
      deskTop.position.set(0.28, 0.78, z);
      roomGroup.add(deskTop);
      for (const dx of [-0.5, 0.5]) {
        const leg = new THREE.Mesh(beveledBox(0.05, 0.72, 0.48), darkMetalMat);
        leg.position.set(0.28 + dx, 0.42, z);
        roomGroup.add(leg);
      }
      const monitor = new THREE.Mesh(
        beveledBox(0.46, 0.3, 0.03),
        new THREE.MeshStandardMaterial({ color: 0x0f172a, emissive: 0x38bdf8, emissiveIntensity: 0.35 })
      );
      monitor.position.set(0.55, 1.02, z);
      monitor.rotation.y = -Math.PI / 2;
      roomGroup.add(monitor);
    }

    // Live Wall Thermostat / BMS Display inside room (back wall)
    const thermoCanvas = document.createElement('canvas');
    thermoCanvas.width = 280;
    thermoCanvas.height = 176;
    paintThermostatDisplay(thermoCanvas, 29.4, 20, 2.85, 'hot', true);
    const thermoTex = new THREE.CanvasTexture(thermoCanvas);
    thermoTex.colorSpace = THREE.SRGBColorSpace;
    const thermoMesh = registerClickable(
      new THREE.Mesh(
        new THREE.PlaneGeometry(0.95, 0.6),
        new THREE.MeshStandardMaterial({
          map: thermoTex,
          emissiveMap: thermoTex,
          emissive: 0xffffff,
          emissiveIntensity: 0.62,
          roughness: 0.25,
        })
      ),
      'indoor_room'
    );
    thermoMesh.position.set(0.1, 1.68, -1.23);
    roomGroup.add(thermoMesh);

    // Volumetric Thermal Room Tint Box + Dynamic Room Thermal Light
    const thermalZoneMat = new THREE.MeshBasicMaterial({
      color: 0xf97316,
      transparent: true,
      opacity: 0.14,
      depthWrite: false,
    });
    const thermalZoneBox = new THREE.Mesh(new THREE.BoxGeometry(2.72, 2.34, 2.46), thermalZoneMat);
    thermalZoneBox.position.set(0, 1.28, 0);
    roomGroup.add(thermalZoneBox);

    const roomThermalLight = new THREE.PointLight(0xf97316, 0.8, 5.8);
    roomThermalLight.position.set(3.55, floorY + 2.05, 0.1);
    scene.add(roomThermalLight);

    // Animated Indoor Airflow Stream Particles (Supply diffuser -> sweeps room -> Return grille)
    const airflowCurves = [
      new THREE.CatmullRomCurve3([
        new THREE.Vector3(1.62, floorY + 2.38, 0),
        new THREE.Vector3(3.2, floorY + 2.32, 0),
        new THREE.Vector3(4.2, floorY + 1.4, 0.45),
        new THREE.Vector3(3.4, floorY + 0.55, 0.15),
        new THREE.Vector3(2.15, floorY + 0.42, -0.35),
      ]),
      new THREE.CatmullRomCurve3([
        new THREE.Vector3(1.62, floorY + 2.38, -0.14),
        new THREE.Vector3(3.15, floorY + 2.25, -0.55),
        new THREE.Vector3(4.35, floorY + 1.35, -0.45),
        new THREE.Vector3(3.35, floorY + 0.58, -0.45),
        new THREE.Vector3(2.15, floorY + 0.42, -0.35),
      ]),
      new THREE.CatmullRomCurve3([
        new THREE.Vector3(1.62, floorY + 2.38, 0.14),
        new THREE.Vector3(3.3, floorY + 2.15, 0.62),
        new THREE.Vector3(4.1, floorY + 1.15, 0.72),
        new THREE.Vector3(3.05, floorY + 0.52, 0.1),
        new THREE.Vector3(2.15, floorY + 0.42, -0.35),
      ]),
    ];

    const airGlowTex = createGlowSpriteTexture('#38bdf8');
    const evapMistHalo = new THREE.Sprite(
      new THREE.SpriteMaterial({
        map: airGlowTex,
        color: 0x38bdf8,
        transparent: true,
        opacity: 0.18,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      })
    );
    evapMistHalo.position.set(0.6, floorY + 1.08, 0.25);
    evapMistHalo.scale.set(2.3, 1.9, 1);
    scene.add(evapMistHalo);
    const airParticleMat = new THREE.MeshStandardMaterial({
      color: 0xbae6fd,
      emissive: 0x38bdf8,
      emissiveIntensity: 2.2,
      transparent: true,
      opacity: 0.85,
      roughness: 0.1,
    });
    const airGeo = new THREE.SphereGeometry(0.052, 8, 8);
    const airParticles: { mesh: THREE.Mesh; curveIdx: number; offset: number }[] = [];
    airflowCurves.forEach((_, curveIdx) => {
      for (let i = 0; i < 14; i++) {
        const m = new THREE.Mesh(airGeo, airParticleMat);
        scene.add(m);
        airParticles.push({ mesh: m, curveIdx, offset: i / 14 });
      }
    });

    // Warm Condenser Exhaust Plume Particles blowing out front of outdoor fan
    const exhaustMat = new THREE.MeshStandardMaterial({
      color: 0xfdba74,
      emissive: 0xf97316,
      emissiveIntensity: 2.0,
      transparent: true,
      opacity: 0.7,
    });
    const exhaustParticles: { mesh: THREE.Mesh; offset: number; radial: number; angle: number }[] = [];
    for (let i = 0; i < 14; i++) {
      const m = new THREE.Mesh(airGeo, exhaustMat);
      scene.add(m);
      exhaustParticles.push({
        mesh: m,
        offset: i / 14,
        radial: 0.12 + (i % 5) * 0.1,
        angle: i * 1.45,
      });
    }

    // Selection highlight ring for clicked component
    const selectionRingMat = new THREE.MeshBasicMaterial({
      color: 0x38bdf8,
      transparent: true,
      opacity: 0.85,
      side: THREE.DoubleSide,
    });
    const selectionRing = new THREE.Mesh(new THREE.RingGeometry(0.42, 0.5, 32), selectionRingMat);
    scene.add(selectionRing);

    const componentFocusPositions: Record<HvacComponentId, THREE.Vector3> = {
      compressor: new THREE.Vector3(-2.35, floorY + 0.95, 0.45),
      condenser: new THREE.Vector3(-3.58, floorY + 1.25, 0.72),
      expansion_valve: new THREE.Vector3(-0.78, floorY + 0.9, 0.65),
      evaporator_filter: new THREE.Vector3(0.45, floorY + 1.05, 0.85),
      indoor_room: new THREE.Vector3(3.65, floorY + 1.6, 0.45),
    };

    // Attach shared CHẠM Studio infrastructure
    const studio = createLabStudio(scene, renderer, camera, container, 'automotive');
    const envGroup = scene.getObjectByName('studio-environment');
    if (envGroup) {
      envGroup.children.forEach((child, idx) => {
        if (idx > 0) child.visible = false;
      });
    }

    // Pointer / Touch / Pinch / Raycast Interaction
    let isDragging = false;
    let dragDistance = 0;
    let prevX = 0;
    let prevY = 0;
    let pinchDistance: number | null = null;
    const raycaster = new THREE.Raycaster();
    const ndc = new THREE.Vector2();

    const tryPickComponent = (clientX: number, clientY: number) => {
      const rect = dom.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;
      ndc.x = ((clientX - rect.left) / rect.width) * 2 - 1;
      ndc.y = -((clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(ndc, camera);
      const hits = raycaster.intersectObjects(clickableMeshes, false);
      if (hits.length > 0) {
        const compId = hits[0].object.userData.componentId as HvacComponentId | undefined;
        if (compId) handleInspectStageRef.current(compId);
      }
    };

    const onMouseDown = (e: MouseEvent) => {
      isDragging = true;
      dragDistance = 0;
      prevX = e.clientX;
      prevY = e.clientY;
    };
    const onMouseMove = (e: MouseEvent) => {
      if (!isDragging) return;
      const dx = e.clientX - prevX;
      const dy = e.clientY - prevY;
      dragDistance += Math.hypot(dx, dy);
      targetOrbitRef.current.theta -= dx * 0.008;
      targetOrbitRef.current.phi = Math.max(0.28, Math.min(1.52, targetOrbitRef.current.phi - dy * 0.007));
      prevX = e.clientX;
      prevY = e.clientY;
    };
    const onMouseUp = (e: MouseEvent) => {
      if (isDragging && dragDistance < 6) tryPickComponent(e.clientX, e.clientY);
      isDragging = false;
    };
    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      targetOrbitRef.current.radius = Math.max(4.4, Math.min(17.5, targetOrbitRef.current.radius + e.deltaY * 0.01));
    };

    const onTouchStart = (e: TouchEvent) => {
      if (e.touches.length === 1) {
        isDragging = true;
        dragDistance = 0;
        prevX = e.touches[0].clientX;
        prevY = e.touches[0].clientY;
        pinchDistance = null;
      } else if (e.touches.length === 2) {
        isDragging = false;
        pinchDistance = Math.hypot(
          e.touches[0].clientX - e.touches[1].clientX,
          e.touches[0].clientY - e.touches[1].clientY
        );
      }
    };
    const onTouchMove = (e: TouchEvent) => {
      if (e.touches.length === 1 && isDragging) {
        const dx = e.touches[0].clientX - prevX;
        const dy = e.touches[0].clientY - prevY;
        dragDistance += Math.hypot(dx, dy);
        targetOrbitRef.current.theta -= dx * 0.01;
        targetOrbitRef.current.phi = Math.max(0.28, Math.min(1.52, targetOrbitRef.current.phi - dy * 0.009));
        prevX = e.touches[0].clientX;
        prevY = e.touches[0].clientY;
      } else if (e.touches.length === 2 && pinchDistance !== null) {
        const nextDist = Math.hypot(
          e.touches[0].clientX - e.touches[1].clientX,
          e.touches[0].clientY - e.touches[1].clientY
        );
        const delta = pinchDistance - nextDist;
        targetOrbitRef.current.radius = Math.max(4.4, Math.min(17.5, targetOrbitRef.current.radius + delta * 0.02));
        pinchDistance = nextDist;
      }
    };
    const onTouchEnd = (e: TouchEvent) => {
      if (isDragging && dragDistance < 8 && e.changedTouches.length === 1) {
        tryPickComponent(e.changedTouches[0].clientX, e.changedTouches[0].clientY);
      }
      isDragging = false;
      pinchDistance = null;
    };

    dom.addEventListener('mousedown', onMouseDown);
    window.addEventListener('mousemove', onMouseMove);
    window.addEventListener('mouseup', onMouseUp);
    dom.addEventListener('wheel', onWheel, { passive: false });
    dom.addEventListener('touchstart', onTouchStart, { passive: true });
    dom.addEventListener('touchmove', onTouchMove, { passive: true });
    dom.addEventListener('touchend', onTouchEnd, { passive: true });

    // Animation loop
    let animId = 0;
    let refrigPhase = 0;
    let airPhase = 0;
    let lastThermoKey = '';
    const startClock = performance.now();
    const warmColor = new THREE.Color(0xf97316);
    const comfortColor = new THREE.Color(0x14b8a6);
    const coldColor = new THREE.Color(0x38bdf8);
    const activeRoomColor = new THREE.Color(0xf97316);

    const animate = () => {
      animId = requestAnimationFrame(animate);
      if (document.hidden) return;

      const t = (performance.now() - startClock) * 0.001;
      const live = liveRef.current;

      // Smooth camera interpolation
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

      // 1. Obstruction board & filter cartridge visual state
      obstructionGroup.visible = live.condenserBlocked;
      filterMat.color.lerp(new THREE.Color(live.filterDirty ? 0x5c4632 : 0xf1f5f9), 0.14);

      // Damper blade angle reflects freshAirPct (10% -> nearly flat, 40% -> wide open)
      const targetDamperRot = ((live.freshAirPct - 10) / 30) * 1.15 + 0.18;
      damperBladePivot.rotation.z += (targetDamperRot - damperBladePivot.rotation.z) * 0.15;

      // 2. Compressor vibration & pressure halo
      const stress = live.highPressureAlarm ? 1 : 0;
      compRingMat.color.setHex(stress ? 0xef4444 : 0x38bdf8);
      compRingMat.emissive.setHex(stress ? 0xef4444 : 0x0ea5e9);
      compRingMat.emissiveIntensity = live.systemOn ? (stress ? 2.4 + Math.sin(t * 9) * 0.9 : 1.3) : 0.15;
      compressorMat.emissiveIntensity = live.systemOn ? (stress ? 0.55 : 0.08) : 0;
      if (live.systemOn && !studio.reducedMotion) {
        const vib = 0.005 + (live.powerKw / 3.0) * 0.012;
        compressorGroup.position.x = 0.75 + Math.sin(t * 44) * vib;
      } else {
        compressorGroup.position.x = 0.75;
      }

      // 3. Outdoor condenser fan & AHU supply blower spin speed
      if (live.systemOn && !studio.reducedMotion) {
        outdoorFanPivot.rotation.z -= live.condenserBlocked ? 0.06 : 0.22;
        const blowerSpin = live.fanSpeed === 'low' ? 0.1 : live.fanSpeed === 'medium' ? 0.2 : 0.32;
        blowerPivot.rotation.z -= blowerSpin * (live.filterDirty ? 0.65 : 1.0);
      }

      // 4. Refrigerant pipe glow & flowing droplets
      hotVaporMat.emissiveIntensity = live.systemOn ? (live.condenserBlocked ? 1.55 : 0.62) : 0.05;
      coldMistMat.emissiveIntensity = live.systemOn ? (live.filterDirty ? 0.3 : 0.95) : 0.05;
      if (live.systemOn && !studio.reducedMotion) {
        const rSpeed = live.condenserBlocked ? 0.0032 : 0.0068;
        refrigPhase = (refrigPhase + rSpeed) % 1;
        refrigBeads.forEach((b) => {
          const u = (refrigPhase + b.offset) % 1;
          b.mesh.position.copy(refrigerantSegments[b.segIdx].curve.getPointAt(u));
          b.mesh.visible = true;
        });
      } else {
        refrigBeads.forEach((b) => {
          b.mesh.visible = false;
        });
      }

      // 5. Indoor airflow ribbon particles (dim/sparse when filter dirty; crisp & brisk when clean!)
      if (live.systemOn && !studio.reducedMotion) {
        const airSpeed = (live.airflowM3h / 1080) * 0.0072;
        airPhase = (airPhase + airSpeed) % 1;
        airParticleMat.opacity = live.filterDirty ? 0.32 : 0.88;
        airParticleMat.emissiveIntensity = live.filterDirty ? 0.75 : 2.3;
        const particleScale = live.filterDirty ? 0.68 : 1.08;
        airParticles.forEach((p) => {
          const u = (airPhase + p.offset) % 1;
          p.mesh.position.copy(airflowCurves[p.curveIdx].getPointAt(u));
          p.mesh.scale.setScalar(particleScale);
          p.mesh.visible = true;
        });
      } else {
        airParticles.forEach((p) => {
          p.mesh.visible = false;
        });
      }

      // 6. Outdoor condenser exhaust plume particles
      if (live.systemOn && !studio.reducedMotion) {
        exhaustMat.opacity = live.condenserBlocked ? 0.22 : 0.72;
        exhaustParticles.forEach((p) => {
          const u = (t * (live.condenserBlocked ? 0.28 : 0.85) + p.offset) % 1;
          const dist = live.condenserBlocked ? u * 0.28 : u * 1.45;
          p.mesh.position.set(
            -3.58 + Math.cos(p.angle + u * 2.5) * p.radial * (1 + u * 0.8),
            floorY + 1.25 + Math.sin(p.angle + u * 2.5) * p.radial * (1 + u * 0.8) + u * 0.22,
            0.62 + dist
          );
          p.mesh.visible = true;
        });
      } else {
        exhaustParticles.forEach((p) => {
          p.mesh.visible = false;
        });
      }

      // 7. Indoor room thermal color tinting (Warm orange >26°C, Comfort emerald-aqua 24-26°C, Cold cyan <24°C)
      if (live.roomTempC > 26) {
        const f = Math.min(1, (live.roomTempC - 26) / 5);
        activeRoomColor.copy(comfortColor).lerp(warmColor, f);
      } else if (live.roomTempC < 24) {
        const f = Math.min(1, (24 - live.roomTempC) / 4);
        activeRoomColor.copy(comfortColor).lerp(coldColor, f);
      } else {
        activeRoomColor.copy(comfortColor);
      }
      thermalZoneMat.color.copy(activeRoomColor);
      thermalZoneMat.opacity = live.comfortStatus === 'comfort' ? 0.1 : 0.15;
      roomThermalLight.color.copy(activeRoomColor);
      roomThermalLight.intensity = live.systemOn ? 0.75 : 0.35;

      // 8. Wall thermostat display live CanvasTexture update
      const thermoKey = `${live.roomTempC.toFixed(1)}:${live.setpointC}:${live.powerKw.toFixed(2)}:${live.comfortStatus}:${live.highPressureAlarm}`;
      if (thermoKey !== lastThermoKey) {
        paintThermostatDisplay(
          thermoCanvas,
          live.roomTempC,
          live.setpointC,
          live.powerKw,
          live.comfortStatus,
          live.highPressureAlarm
        );
        thermoTex.needsUpdate = true;
        lastThermoKey = thermoKey;
      }

      // 9. Selection halo ring tracks inspected stage
      selectionRing.position.lerp(componentFocusPositions[live.selectedComponent], 0.16);
      selectionRing.lookAt(camera.position);
      selectionRing.scale.setScalar(0.92 + Math.sin(t * 4.0) * 0.08);

      studio.render();
    };
    animate();

    return () => {
      cancelAnimationFrame(animId);
      dom.removeEventListener('webglcontextlost', onContextLost);
      dom.removeEventListener('webglcontextrestored', onContextRestored);
      dom.removeEventListener('mousedown', onMouseDown);
      window.removeEventListener('mousemove', onMouseMove);
      window.removeEventListener('mouseup', onMouseUp);
      dom.removeEventListener('wheel', onWheel);
      dom.removeEventListener('touchstart', onTouchStart);
      dom.removeEventListener('touchmove', onTouchMove);
      dom.removeEventListener('touchend', onTouchEnd);
      if (dom.parentNode === container) container.removeChild(dom);
      thermoTex.dispose();
      airGlowTex.dispose();
      studio.dispose();
      renderer.dispose();
    };
  }, [webglUnavailable, sceneEpoch]);

  // Action handlers
  const handleToggleFilterClean = () => {
    if (!workOrderAccepted) setWorkOrderAccepted(true);
    setSelectedComponent('evaporator_filter');
    setTracedStages((prev) => (prev.includes('evaporator_filter') ? prev : [...prev, 'evaporator_filter']));
    const nextDirty = !filterDirty;
    setFilterDirty(nextDirty);
    setStabilityVerified(false);
    setStatusNotice({
      tone: nextDirty ? 'warning' : 'success',
      text: nextDirty
        ? vi
          ? 'Đã mô phỏng phin lọc gió bám bụi trở lại — quan sát lưu lượng gió (m³/h) và dòng hạt khí tụt giảm!'
          : 'Re-introduced clogged air filter fault — observe supply airflow (m³/h) and air particles dropping!'
        : vi
          ? 'Đã vệ sinh phin lọc gió dàn lạnh! Luồng gió cấp tăng mạnh trở lại và dàn lạnh trao đổi nhiệt hiệu quả hơn.'
          : 'Cleaned AHU air filter! Supply airflow surged back and evaporator heat transfer improved.',
    });
  };

  const handleToggleCondenserClear = () => {
    if (!workOrderAccepted) setWorkOrderAccepted(true);
    setSelectedComponent('condenser');
    setTracedStages((prev) => (prev.includes('condenser') ? prev : [...prev, 'condenser']));
    const nextBlocked = !condenserBlocked;
    setCondenserBlocked(nextBlocked);
    setStabilityVerified(false);
    setStatusNotice({
      tone: nextBlocked ? 'warning' : 'success',
      text: nextBlocked
        ? vi
          ? 'Đã mô phỏng vật cản che gió dàn nóng — áp suất đẩy tăng vọt và máy nén tiêu tốn nhiều điện hơn!'
          : 'Re-introduced outdoor condenser blockage — discharge pressure and compressor kW spiked!'
        : vi
          ? 'Đã gỡ vật che gió dàn nóng! Nhiệt thải ra môi trường thông suốt, áp suất cao hạ về vùng an toàn và điện năng giảm rõ rệt.'
          : 'Cleared condenser airflow obstruction! Heat rejection restored, discharge pressure normalized, and kW dropped.',
    });
  };

  const handleVerifyStability = () => {
    if (!step2Done) {
      setStatusNotice({
        tone: 'warning',
        text: vi
          ? 'Hãy truy vết ít nhất 3 bước của chu trình lạnh (nhấp trên mô hình 3D hoặc bấm nút 4 bước chu trình) trước khi xác nhận!'
          : 'Trace at least 3 stages of the refrigeration cycle (click in 3D or use the 4-stage buttons) before verifying!',
      });
      return;
    }
    if (!step3Done) {
      setStatusNotice({
        tone: 'danger',
        text: vi
          ? 'Còn sự cố cản trở trao đổi nhiệt! Hãy vệ sinh phin lọc gió VÀ gỡ vật che gió dàn nóng.'
          : 'Heat-exchange faults remain! Clean the air filter AND clear the condenser obstruction.',
      });
      return;
    }
    if (!telemetry.isBalancedOptimal) {
      setStatusNotice({
        tone: 'warning',
        text: vi
          ? `Chưa cân bằng tiện nghi & điện năng: Nhiệt độ phòng cần đạt 24–26 °C (hiện ${telemetry.roomTempC}°C), gió tươi 15–25% (hiện ${freshAirPct}%), và điện năng ≤ 1.85 kW (hiện ${telemetry.powerKw} kW).`
          : `Comfort–energy balance not met yet: Room must be 24–26 °C (now ${telemetry.roomTempC}°C), fresh air 15–25% (now ${freshAirPct}%), and power ≤ 1.85 kW (now ${telemetry.powerKw} kW).`,
      });
      return;
    }
    setStabilityVerified(true);
    const savedPct = Math.round(((BASELINE_INITIAL_KW - telemetry.powerKw) / BASELINE_INITIAL_KW) * 100);
    setStatusNotice({
      tone: 'success',
      text: vi
        ? `XÁC NHẬN ỔN ĐỊNH ĐẠT! Phòng đạt ${telemetry.roomTempC}°C (vùng tiện nghi 24–26°C), công suất giảm từ ${BASELINE_INITIAL_KW} kW còn ${telemetry.powerKw} kW (tiết kiệm ~${savedPct}% mô phỏng).`
        : `STEADY-STATE VERIFIED! Room stabilized at ${telemetry.roomTempC}°C (24–26°C comfort zone), cutting power from ${BASELINE_INITIAL_KW} kW to ${telemetry.powerKw} kW (~${savedPct}% simulated savings).`,
    });
    if (!webglUnavailable && !completionFiredRef.current && onComplete) {
      completionFiredRef.current = true;
      onComplete({
        labId: 'hvac_thermal',
        completedAt: new Date().toISOString(),
        mode: '3d',
        summary: vi
          ? `Hoàn thành chẩn đoán HVAC: khắc phục lọc gió & dàn nóng, ổn định phòng ${telemetry.roomTempC}°C ở ${telemetry.powerKw} kW.`
          : `Completed HVAC lab: cleared filter & condenser faults, balanced room at ${telemetry.roomTempC}°C and ${telemetry.powerKw} kW.`,
        metrics: {
          roomTempC: telemetry.roomTempC,
          supplyTempC: telemetry.supplyTempC,
          airflowM3h: telemetry.airflowM3h,
          powerKw: telemetry.powerKw,
          highPressureBar: telemetry.highPressureBar,
          freshAirPct,
        },
      });
    }
  };

  const handleSaveReflection = (e: React.FormEvent) => {
    e.preventDefault();
    setReflectionSaved(true);
    if (!webglUnavailable && onComplete) {
      completionFiredRef.current = true;
      onComplete({
        labId: 'hvac_thermal',
        completedAt: new Date().toISOString(),
        mode: '3d',
        summary: vi
          ? 'Hoàn thành phòng 3D Nhiệt lạnh & HVAC kèm ghi chú phản tư.'
          : 'Completed Thermal & HVAC 3D Lab with reflection.',
        reflection: reflectionAnswer.trim() || undefined,
        metrics: {
          roomTempC: telemetry.roomTempC,
          powerKw: telemetry.powerKw,
          stabilityVerified,
        },
      });
    }
  };

  const handleResetAll = () => {
    setSystemOn(true);
    setFilterDirty(true);
    setCondenserBlocked(true);
    setSetpointC(20);
    setFanSpeed('low');
    setFreshAirPct(35);
    setWorkOrderAccepted(false);
    setTracedStages([]);
    setSelectedComponent('evaporator_filter');
    setStabilityVerified(false);
    setReflectionSaved(false);
    completionFiredRef.current = false;
    applyCameraPreset('overview');
    setStatusNotice({
      tone: 'warning',
      text: vi
        ? 'Đã đặt lại hệ thống HVAC về tình huống sự cố ban đầu (phòng ~29.4 °C, ~2.85 kW).'
        : 'Reset HVAC system to initial faulted state (~29.4 °C room, ~2.85 kW draw).',
    });
  };

  const workflowSteps = [
    { id: 1, done: step1Done, label: vi ? '1. Nhận việc' : '1. Ticket' },
    { id: 2, done: step2Done, label: vi ? '2. Truy vết 4 bước' : '2. Trace Cycle' },
    { id: 3, done: step3Done, label: vi ? '3. Bảo trì dàn/lọc' : '3. Fix Faults' },
    { id: 4, done: step4Done, label: vi ? '4. Cân bằng 24–26°C' : '4. Balance kW' },
    { id: 5, done: step5Done, label: vi ? '5. Ổn định' : '5. Verified' },
  ];

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={vi ? 'Phòng 3D Nhiệt lạnh và HVAC' : 'Thermal & HVAC 3D Lab'}
      className="lab-backdrop fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4 overflow-y-auto"
    >
      <div
        className="lab-session rounded-3xl max-w-6xl w-full flex flex-col overflow-hidden my-auto max-h-[96dvh] text-slate-100"
        style={{ '--lab-accent': '#38bdf8' } as React.CSSProperties}
      >
        <LabToolbar name="THERMAL & HVAC STUDIO" onClose={onClose} />

        {/* Header */}
        <div className="flex flex-wrap items-center justify-between gap-2 px-4 sm:px-5 py-3 border-b border-sky-500/20 bg-slate-950/75">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-10 h-10 rounded-2xl bg-sky-500/20 text-sky-300 flex items-center justify-center border border-sky-400/40 shrink-0">
              <Snowflake className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <span className="text-[10px] sm:text-[11px] font-bold text-sky-300 uppercase tracking-wider block">
                {vi ? 'KỸ THUẬT NHIỆT LẠNH & HVAC' : 'THERMAL ENGINEERING & HVAC'}
              </span>
              <h2 className="text-sm sm:text-lg font-bold text-white truncate">
                {vi
                  ? 'Chu trình lạnh nén hơi · Luồng gió & Cân bằng tiện nghi – điện năng'
                  : 'Vapor-Compression Cycle · Airflow & Comfort–Energy Optimization'}
              </h2>
            </div>
          </div>

          <div className="flex items-center gap-1.5 sm:gap-2">
            {!webglUnavailable && (
              <div className="hidden md:flex items-center gap-1 bg-slate-900/90 p-1 rounded-xl border border-sky-500/25 text-[11px]">
                {(
                  [
                    ['overview', vi ? 'Toàn cảnh' : 'Overview'],
                    ['outdoor', vi ? 'Dàn nóng' : 'Outdoor'],
                    ['cycle', vi ? 'Chu trình/AHU' : 'Cycle/AHU'],
                    ['room', vi ? 'Phòng lạnh' : 'Indoor Room'],
                  ] as const
                ).map(([id, label]) => (
                  <button
                    key={id}
                    type="button"
                    onClick={() => applyCameraPreset(id)}
                    className={`px-2.5 py-1 rounded-lg font-semibold transition ${
                      cameraPreset === id
                        ? 'bg-sky-500 text-slate-950'
                        : 'text-slate-300 hover:bg-slate-800'
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>
            )}

            <button
              type="button"
              onClick={handleResetAll}
              className="px-2.5 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 text-xs font-semibold flex items-center gap-1.5"
              title={vi ? 'Đặt lại phòng thí nghiệm' : 'Reset lab'}
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">{vi ? 'Đặt lại' : 'Reset'}</span>
            </button>

            <button
              type="button"
              onClick={onClose}
              className="p-2 rounded-xl bg-slate-800 hover:bg-rose-900/60 text-slate-300 hover:text-white"
              aria-label={vi ? 'Đóng mô phỏng' : 'Close simulation'}
              title={vi ? 'Đóng' : 'Close'}
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Units, Assumptions & Safety Banner */}
        <div className="px-4 sm:px-5 py-2 bg-sky-950/35 border-b border-sky-500/20 flex flex-wrap items-center justify-between gap-2 text-[11px] text-sky-100/90">
          <span className="flex items-center gap-1.5">
            <ShieldAlert className="w-3.5 h-3.5 text-sky-400 shrink-0" />
            <strong>{vi ? 'Giả định giáo dục:' : 'Educational Model:'}</strong>{' '}
            {vi
              ? 'Phòng 45 m², ngoài trời 36 °C. Các chỉ số bar (mô phỏng), °C, m³/h, kW là mô hình xu hướng — KHÔNG phải phương trình nhiệt động chính xác hay hướng dẫn nạp môi chất thực tế.'
              : '45 m² room, 36 °C outdoor ambient. Simulated bar, °C, m³/h, and kW illustrate heat-transfer trends — NOT exact thermodynamic calculations or refrigerant charging instructions.'}
          </span>
        </div>

        {/* Main Workspace Grid */}
        <div className="flex-1 grid grid-cols-1 lg:grid-cols-12 min-h-0 overflow-y-auto">
          {/* Left 7 Cols: 3D Cutaway Viewport or Accessible Non-3D Fallback */}
          <div className="lg:col-span-7 flex flex-col bg-slate-950 relative border-b lg:border-b-0 lg:border-r border-slate-800">
            {webglUnavailable ? (
              <div className="flex-1 p-5 flex flex-col justify-between gap-4 bg-slate-950">
                <div role="alert" className="p-3.5 rounded-2xl bg-sky-950/60 border border-sky-500/40 text-xs text-sky-100 space-y-1">
                  <div className="font-bold flex items-center gap-1.5 text-sky-300">
                    <AlertTriangle className="w-4 h-4 shrink-0" />
                    <span>
                      {vi
                        ? 'Chế độ thay thế không có đồ họa 3D (WebGL không khả dụng)'
                        : 'Accessible Non-3D Fallback Mode (WebGL Unavailable)'}
                    </span>
                  </div>
                  <p className="text-sky-100/85">
                    {vi
                      ? 'Bạn vẫn có thể truy vết sơ đồ 4 bước chu trình lạnh, xử lý lỗi lọc gió/dàn nóng và tối ưu cài đặt bên phải. Lưu ý: chế độ này KHÔNG đánh dấu hoàn thành phòng 3D.'
                      : 'You can trace the 4-stage refrigeration diagram, fix heat-exchange faults, and balance settings on the right. Note: this mode does NOT mark the 3D lab as completed.'}
                  </p>
                </div>

                {/* Accessible 4-Stage Refrigeration Cycle SVG */}
                <div className="rounded-2xl border border-slate-800 bg-slate-900/90 p-4 space-y-3">
                  <div className="text-xs font-bold text-sky-300 uppercase tracking-wider">
                    {vi ? 'Sơ đồ chu trình lạnh 4 bước & Luồng gió phòng' : '4-Stage Refrigeration Cycle & Room Airflow'}
                  </div>
                  <svg viewBox="0 0 640 200" className="w-full h-auto" role="img" aria-label="HVAC 4-stage cycle schematic">
                    {/* Cycle connecting pipes */}
                    <path d="M130 60 L260 60" stroke="#ef4444" strokeWidth="5" fill="none" />
                    <path d="M360 60 L490 60 L490 140" stroke="#f59e0b" strokeWidth="5" fill="none" />
                    <path d="M440 140 L260 140" stroke="#22d3ee" strokeWidth="5" fill="none" />
                    <path d="M160 140 L80 140 L80 85" stroke="#38bdf8" strokeWidth="5" fill="none" />
                    {/* 1. Compressor */}
                    <rect x="20" y="30" width="115" height="58" rx="10" fill="#1e293b" stroke="#f97316" strokeWidth="2.5" />
                    <text x="77" y="55" textAnchor="middle" fill="#fff" fontSize="11" fontWeight="bold">1. Máy nén</text>
                    <text x="77" y="74" textAnchor="middle" fill="#fdba74" fontSize="10">{telemetry.powerKw} kW</text>
                    {/* 2. Condenser */}
                    <rect x="260" y="30" width="125" height="58" rx="10" fill="#1e293b" stroke={condenserBlocked ? '#ef4444' : '#f59e0b'} strokeWidth="2.5" />
                    <text x="322" y="55" textAnchor="middle" fill="#fff" fontSize="11" fontWeight="bold">2. Dàn ngưng</text>
                    <text x="322" y="74" textAnchor="middle" fill={condenserBlocked ? '#fca5a5' : '#fde047'} fontSize="10">
                      {telemetry.highPressureBar} bar {condenserBlocked ? '(Bị che!)' : '(Thông thoáng)'}
                    </text>
                    {/* 3. Expansion Valve */}
                    <rect x="440" y="112" width="130" height="56" rx="10" fill="#1e293b" stroke="#22d3ee" strokeWidth="2.5" />
                    <text x="505" y="137" textAnchor="middle" fill="#fff" fontSize="11" fontWeight="bold">3. Van tiết lưu</text>
                    <text x="505" y="156" textAnchor="middle" fill="#67e8f9" fontSize="10">Hạ áp → {telemetry.lowPressureBar} bar</text>
                    {/* 4. Evaporator & Room */}
                    <rect x="145" y="112" width="150" height="56" rx="10" fill="#1e293b" stroke={filterDirty ? '#f59e0b' : '#10b981'} strokeWidth="2.5" />
                    <text x="220" y="137" textAnchor="middle" fill="#fff" fontSize="11" fontWeight="bold">4. Dàn lạnh & Phòng</text>
                    <text x="220" y="156" textAnchor="middle" fill="#a7f3d0" fontSize="10">
                      {telemetry.roomTempC}°C · {telemetry.airflowM3h} m³/h
                    </text>
                  </svg>
                </div>
              </div>
            ) : (
              <div className="lab-viewport flex-1 min-h-[340px] lg:min-h-[450px] relative" ref={mountRef}>
                {/* WebGL Context Lost Overlay */}
                {contextLost && (
                  <div role="alert" className="absolute inset-0 z-20 bg-slate-950/90 flex flex-col items-center justify-center p-6 text-center gap-3">
                    <AlertTriangle className="w-8 h-8 text-sky-400" />
                    <p className="text-sm font-bold text-white">
                      {vi ? 'Kết nối đồ họa 3D tạm thời bị gián đoạn (WebGL Context Lost)' : '3D Graphics Context Temporarily Lost'}
                    </p>
                    <button
                      type="button"
                      onClick={() => {
                        setContextLost(false);
                        setSceneEpoch((n) => n + 1);
                      }}
                      className="px-4 py-2 rounded-xl bg-sky-500 text-slate-950 font-bold text-xs flex items-center gap-1.5"
                    >
                      <RefreshCw className="w-3.5 h-3.5" />
                      {vi ? 'Khôi phục khung 3D' : 'Restore 3D Viewport'}
                    </button>
                  </div>
                )}

                {/* Top Live Sensor HUD Overlay */}
                <div className="pointer-events-none absolute top-3 left-3 right-3 flex flex-wrap items-start justify-between gap-2 text-[11px]">
                  <div className="bg-slate-950/80 backdrop-blur-md border border-sky-500/35 rounded-xl px-3 py-2 space-y-0.5">
                    <div className="flex items-center gap-1.5 font-bold">
                      <Thermometer
                        className={`w-3.5 h-3.5 ${
                          telemetry.comfortStatus === 'comfort'
                            ? 'text-emerald-400'
                            : telemetry.comfortStatus === 'hot'
                              ? 'text-orange-400'
                              : 'text-sky-300'
                        }`}
                      />
                      <span className="text-white">{telemetry.roomTempC.toFixed(1)} °C</span>
                      <span
                        className={`px-1.5 py-0.5 rounded text-[10px] ${
                          telemetry.comfortStatus === 'comfort'
                            ? 'bg-emerald-500/20 text-emerald-300'
                            : telemetry.comfortStatus === 'hot'
                              ? 'bg-orange-500/20 text-orange-300'
                              : 'bg-sky-500/20 text-sky-300'
                        }`}
                      >
                        {telemetry.comfortStatus === 'comfort'
                          ? vi
                            ? 'Tiện nghi 24–26°C'
                            : 'Comfort 24–26°C'
                          : telemetry.comfortStatus === 'hot'
                            ? vi
                              ? 'Phòng nóng'
                              : 'Too Warm'
                            : vi
                              ? 'Quá lạnh'
                              : 'Overcooled'}
                      </span>
                    </div>
                    <div className="font-mono text-[10px] text-slate-300">
                      {vi ? 'Gió cấp' : 'Supply'}: <strong className="text-cyan-300">{telemetry.supplyTempC.toFixed(1)}°C</strong> ·{' '}
                      <strong className={telemetry.lowAirflowAlarm ? 'text-amber-300' : 'text-white'}>
                        {telemetry.airflowM3h} m³/h
                      </strong>
                    </div>
                  </div>

                  <div className="bg-slate-950/80 backdrop-blur-md border border-orange-500/35 rounded-xl px-3 py-2 text-right font-mono text-[10px]">
                    <div className="flex items-center justify-end gap-1.5 font-bold">
                      <Zap className="w-3.5 h-3.5 text-amber-400" />
                      <span className={telemetry.powerKw > 1.85 ? 'text-rose-300' : 'text-emerald-300'}>
                        {telemetry.powerKw.toFixed(2)} kW
                      </span>
                    </div>
                    <div className="text-slate-300">
                      HP:{' '}
                      <strong className={telemetry.highPressureAlarm ? 'text-rose-400' : 'text-amber-300'}>
                        {telemetry.highPressureBar} bar
                      </strong>{' '}
                      · LP: <strong className="text-sky-300">{telemetry.lowPressureBar} bar</strong>{' '}
                      <span className="text-slate-400">({vi ? 'mô phỏng' : 'sim'})</span>
                    </div>
                  </div>
                </div>

                {/* Bottom Color Legend + Mobile Camera Presets */}
                <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between gap-2">
                  <div className="flex md:hidden items-center gap-1 bg-slate-950/85 p-1 rounded-xl border border-sky-500/30 text-[10px]">
                    {(
                      [
                        ['overview', vi ? 'Toàn cảnh' : 'All'],
                        ['outdoor', vi ? 'Dàn nóng' : 'Out'],
                        ['cycle', 'AHU'],
                        ['room', vi ? 'Phòng' : 'Room'],
                      ] as const
                    ).map(([id, label]) => (
                      <button
                        key={id}
                        type="button"
                        onClick={() => applyCameraPreset(id)}
                        className={`px-2 py-1 rounded-lg font-semibold ${
                          cameraPreset === id ? 'bg-sky-500 text-slate-950' : 'text-slate-300'
                        }`}
                      >
                        {label}
                      </button>
                    ))}
                  </div>
                  <div className="hidden sm:flex items-center gap-2.5 bg-slate-950/80 backdrop-blur-md border border-slate-700/80 rounded-xl px-3 py-1 text-[10px] text-slate-300 ml-auto">
                    <span className="flex items-center gap-1">
                      <span className="w-2 h-2 rounded-full bg-rose-500" />
                      {vi ? 'Hơi nóng cao áp' : 'Hot HP Vapor'}
                    </span>
                    <span className="flex items-center gap-1">
                      <span className="w-2 h-2 rounded-full bg-amber-400" />
                      {vi ? 'Lỏng ấm' : 'Warm Liquid'}
                    </span>
                    <span className="flex items-center gap-1">
                      <span className="w-2 h-2 rounded-full bg-cyan-400" />
                      {vi ? 'Lạnh hạ áp / Gió cấp' : 'Cold LP / Supply Air'}
                    </span>
                  </div>
                </div>
              </div>
            )}

            {/* 5-Step Guided Progress Bar */}
            <div className="px-3.5 py-2.5 bg-slate-950/95 border-t border-slate-800 grid grid-cols-2 sm:grid-cols-5 gap-1.5 text-[10px]">
              {workflowSteps.map((s) => (
                <div
                  key={s.id}
                  className={`px-2 py-1.5 rounded-xl border flex items-center gap-1.5 ${
                    s.done
                      ? 'bg-emerald-500/15 border-emerald-400/45 text-emerald-300 font-semibold'
                      : 'bg-slate-900 border-slate-800 text-slate-400'
                  }`}
                >
                  <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                  <span className="truncate">{s.label}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Right 5 Cols: HVAC Diagnostics, Maintenance & Tuning Controls */}
          <div className="lg:col-span-5 p-4 space-y-3.5 overflow-y-auto bg-slate-900/85">
            {/* Live Feedback Notice */}
            <div
              role="status"
              className={`p-3 rounded-2xl border text-xs leading-relaxed flex items-start gap-2 ${
                statusNotice.tone === 'danger'
                  ? 'bg-rose-950/75 border-rose-500/50 text-rose-100'
                  : statusNotice.tone === 'warning'
                    ? 'bg-amber-950/70 border-amber-500/45 text-amber-100'
                    : statusNotice.tone === 'success'
                      ? 'bg-emerald-950/70 border-emerald-500/45 text-emerald-100'
                      : 'bg-slate-950/85 border-sky-500/30 text-slate-200'
              }`}
            >
              {statusNotice.tone === 'danger' || statusNotice.tone === 'warning' ? (
                <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5 text-amber-400" />
              ) : statusNotice.tone === 'success' ? (
                <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5 text-emerald-400" />
              ) : (
                <Info className="w-4 h-4 shrink-0 mt-0.5 text-sky-400" />
              )}
              <span>{statusNotice.text}</span>
            </div>

            {/* Step 1 & 2: 4-Stage Cycle Trace Buttons */}
            <div className="p-3 rounded-2xl bg-slate-950/80 border border-sky-500/25 space-y-2 text-xs">
              <div className="flex items-center justify-between gap-2">
                <span className="font-bold text-sky-300 flex items-center gap-1.5">
                  <Eye className="w-3.5 h-3.5" />
                  {vi ? '1–2. Truy vết 4 bước chu trình lạnh' : '1–2. Trace 4-Stage Cooling Cycle'}
                </span>
                <span className="font-mono text-[10px] text-slate-400">{tracedStages.length}/4</span>
              </div>
              <div className="grid grid-cols-2 gap-1.5">
                {(
                  [
                    ['compressor', vi ? '1. Máy nén' : '1. Compressor', 'outdoor'],
                    ['condenser', vi ? '2. Dàn ngưng' : '2. Condenser', 'outdoor'],
                    ['expansion_valve', vi ? '3. Van tiết lưu' : '3. Expansion Valve', 'cycle'],
                    ['evaporator_filter', vi ? '4. Dàn lạnh & Lọc' : '4. Evaporator & Filter', 'cycle'],
                  ] as const
                ).map(([id, label, cam]) => {
                  const visited = tracedStages.includes(id);
                  return (
                    <button
                      key={id}
                      type="button"
                      onClick={() => {
                        handleInspectStage(id);
                        applyCameraPreset(cam);
                      }}
                      className={`py-1.5 px-2.5 rounded-xl border text-left text-[11px] font-semibold transition flex items-center justify-between ${
                        selectedComponent === id
                          ? 'bg-sky-500/25 border-sky-400 text-sky-200'
                          : visited
                            ? 'bg-emerald-950/40 border-emerald-500/35 text-emerald-200'
                            : 'bg-slate-900 border-slate-700 text-slate-300 hover:bg-slate-800'
                      }`}
                    >
                      <span className="truncate">{label}</span>
                      {visited && <CheckCircle2 className="w-3.5 h-3.5 shrink-0 text-emerald-400" />}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Step 3: Heat-Exchange Fault Maintenance */}
            <div className="p-3 rounded-2xl bg-slate-950/80 border border-orange-500/30 space-y-2.5 text-xs">
              <div className="flex items-center justify-between">
                <span className="font-bold text-orange-300 flex items-center gap-1.5">
                  <Wrench className="w-3.5 h-3.5" />
                  {vi ? '3. Khắc phục cản trở trao đổi nhiệt' : '3. Heat-Exchange Fault Maintenance'}
                </span>
                <button
                  type="button"
                  onClick={() => setSystemOn((prev) => !prev)}
                  className={`px-2 py-0.5 rounded-lg text-[10px] font-bold border ${
                    systemOn
                      ? 'bg-emerald-500/20 border-emerald-500/40 text-emerald-300'
                      : 'bg-slate-800 border-slate-600 text-slate-400'
                  }`}
                >
                  {systemOn ? 'HVAC: ON' : 'HVAC: OFF'}
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={handleToggleFilterClean}
                  className={`p-2.5 rounded-xl border text-left transition space-y-1 ${
                    filterDirty
                      ? 'bg-amber-950/65 hover:bg-amber-900/70 border-amber-500/50 text-amber-100'
                      : 'bg-emerald-950/50 hover:bg-emerald-900/60 border-emerald-500/45 text-emerald-200'
                  }`}
                >
                  <div className="font-bold flex items-center gap-1.5 text-[11px]">
                    <Wind className="w-3.5 h-3.5 shrink-0" />
                    <span>
                      {filterDirty
                        ? vi
                          ? 'Vệ sinh lọc gió bám bụi'
                          : 'Clean Dirty Air Filter'
                        : vi
                          ? '✓ Lọc gió đã sạch'
                          : '✓ Air Filter Clean'}
                    </span>
                  </div>
                  <div className="text-[10px] opacity-85">
                    {filterDirty
                      ? vi
                        ? 'Lỗi: Cản gió dàn lạnh (-48% m³/h)'
                        : 'Fault: Restricted airflow (-48%)'
                      : vi
                        ? 'Bấm lại để thử so sánh khi bẩn'
                        : 'Click again to compare dirty state'}
                  </div>
                </button>

                <button
                  type="button"
                  onClick={handleToggleCondenserClear}
                  className={`p-2.5 rounded-xl border text-left transition space-y-1 ${
                    condenserBlocked
                      ? 'bg-rose-950/65 hover:bg-rose-900/70 border-rose-500/50 text-rose-100'
                      : 'bg-emerald-950/50 hover:bg-emerald-900/60 border-emerald-500/45 text-emerald-200'
                  }`}
                >
                  <div className="font-bold flex items-center gap-1.5 text-[11px]">
                    <Flame className="w-3.5 h-3.5 shrink-0" />
                    <span>
                      {condenserBlocked
                        ? vi
                          ? 'Gỡ vật che gió dàn nóng'
                          : 'Clear Condenser Block'
                        : vi
                          ? '✓ Dàn nóng thông thoáng'
                          : '✓ Condenser Unblocked'}
                    </span>
                  </div>
                  <div className="text-[10px] opacity-85">
                    {condenserBlocked
                      ? vi
                        ? 'Lỗi: Áp suất cao & tốn kW'
                        : 'Fault: High pressure & kW spike'
                      : vi
                        ? 'Bấm lại để thử so sánh khi bị che'
                        : 'Click again to compare blocked state'}
                  </div>
                </button>
              </div>
            </div>

            {/* Step 4: Comfort vs Energy Tuning Controls */}
            <div className="p-3 rounded-2xl bg-slate-950/80 border border-cyan-500/25 space-y-3 text-xs">
              <div className="flex items-center justify-between">
                <span className="font-bold text-cyan-300 flex items-center gap-1.5">
                  <Gauge className="w-3.5 h-3.5" />
                  {vi ? '4. Tối ưu tiện nghi (24–26 °C) & điện năng' : '4. Comfort (24–26 °C) vs Energy Tuning'}
                </span>
                <span className="text-[10px] font-mono text-slate-400">{vi ? 'Mục tiêu ≤ 1.85 kW' : 'Target ≤ 1.85 kW'}</span>
              </div>

              {/* Setpoint Slider */}
              <div className="space-y-1">
                <div className="flex items-center justify-between text-[11px]">
                  <span className="text-slate-300">{vi ? 'Nhiệt độ cài đặt (Setpoint):' : 'Temperature Setpoint:'}</span>
                  <span className="font-mono font-bold text-white">{setpointC} °C</span>
                </div>
                <input
                  type="range"
                  min={18}
                  max={30}
                  step={1}
                  value={setpointC}
                  onChange={(e) => {
                    setSetpointC(Number(e.target.value));
                    setStabilityVerified(false);
                  }}
                  aria-label={vi ? 'Nhiệt độ cài đặt (°C)' : 'Setpoint temperature (°C)'}
                  className="w-full cursor-pointer"
                />
                <div className="flex justify-between text-[10px] text-slate-400">
                  <span>18 °C ({vi ? 'tốn điện' : 'high kW'})</span>
                  <span className="text-emerald-300">24–25 °C</span>
                  <span>30 °C ({vi ? 'nóng' : 'warm'})</span>
                </div>
              </div>

              {/* Fan Speed Selector */}
              <div className="space-y-1">
                <div className="flex items-center justify-between text-[11px]">
                  <span className="text-slate-300 flex items-center gap-1">
                    <Fan className="w-3.5 h-3.5 text-sky-400" />
                    {vi ? 'Tốc độ quạt cấp AHU:' : 'AHU Supply Fan Speed:'}
                  </span>
                  <span className="font-mono font-bold text-sky-300">{telemetry.airflowM3h} m³/h</span>
                </div>
                <div className="grid grid-cols-3 gap-1.5">
                  {(
                    [
                      ['low', vi ? 'Thấp' : 'Low'],
                      ['medium', vi ? 'Trung bình' : 'Medium'],
                      ['high', vi ? 'Cao' : 'High'],
                    ] as const
                  ).map(([spd, lbl]) => (
                    <button
                      key={spd}
                      type="button"
                      onClick={() => {
                        setFanSpeed(spd);
                        setStabilityVerified(false);
                      }}
                      className={`py-1.5 rounded-xl border text-xs font-semibold transition ${
                        fanSpeed === spd
                          ? 'bg-sky-500 text-slate-950 border-sky-400 font-bold'
                          : 'bg-slate-900 border-slate-700 text-slate-300 hover:bg-slate-800'
                      }`}
                    >
                      {lbl}
                    </button>
                  ))}
                </div>
              </div>

              {/* Fresh Air Damper Ratio */}
              <div className="space-y-1">
                <div className="flex items-center justify-between text-[11px]">
                  <span className="text-slate-300">{vi ? 'Tỷ lệ gió tươi (Fresh Air Damper):' : 'Fresh Air Intake Ratio:'}</span>
                  <span
                    className={`font-mono font-bold ${
                      telemetry.iaqStatus === 'optimal' ? 'text-emerald-300' : 'text-amber-300'
                    }`}
                  >
                    {freshAirPct}%
                  </span>
                </div>
                <input
                  type="range"
                  min={10}
                  max={40}
                  step={5}
                  value={freshAirPct}
                  onChange={(e) => {
                    setFreshAirPct(Number(e.target.value));
                    setStabilityVerified(false);
                  }}
                  aria-label={vi ? 'Tỷ lệ gió tươi (%)' : 'Fresh air ratio (%)'}
                  className="w-full cursor-pointer"
                />
                <div className="flex justify-between text-[10px] text-slate-400">
                  <span>10% ({vi ? 'bí khí' : 'low IAQ'})</span>
                  <span className="text-emerald-300">15–25% ({vi ? 'khuyến nghị' : 'balanced'})</span>
                  <span>40% ({vi ? 'tải nóng cao' : 'hot load'})</span>
                </div>
              </div>

              {/* Active Warnings List */}
              {telemetry.warnings.length > 0 && (
                <div className="space-y-1">
                  {telemetry.warnings.slice(0, 3).map((w) => (
                    <div
                      key={w.code}
                      className="text-[11px] px-2.5 py-1.5 rounded-xl bg-amber-950/55 border border-amber-500/35 text-amber-200"
                    >
                      • {vi ? w.vi : w.en}
                    </div>
                  ))}
                </div>
              )}

              {/* Live Before/After Comparison + Verify Stability Button */}
              <div className="grid grid-cols-2 gap-2 text-[11px] font-mono pt-0.5">
                <div className="p-2 rounded-xl bg-slate-900 border border-slate-800">
                  <div className="text-[10px] text-slate-400">{vi ? 'Trước xử lý' : 'Before Fix'}</div>
                  <div className="text-orange-300 font-bold">
                    {BASELINE_INITIAL_TEMP}°C · {BASELINE_INITIAL_KW} kW
                  </div>
                </div>
                <div className="p-2 rounded-xl bg-slate-900 border border-slate-800">
                  <div className="text-[10px] text-slate-400">{vi ? 'Hiện tại' : 'Current'}</div>
                  <div className={telemetry.isBalancedOptimal ? 'text-emerald-300 font-bold' : 'text-sky-300 font-bold'}>
                    {telemetry.roomTempC}°C · {telemetry.powerKw} kW
                  </div>
                </div>
              </div>

              <button
                type="button"
                onClick={handleVerifyStability}
                className={`w-full py-2.5 px-3 rounded-xl font-bold text-xs flex items-center justify-center gap-1.5 transition ${
                  stabilityVerified
                    ? 'bg-emerald-600 text-white'
                    : 'bg-sky-500 hover:bg-sky-400 text-slate-950 font-black'
                }`}
              >
                <ShieldCheck className="w-4 h-4" />
                <span>
                  {stabilityVerified
                    ? vi
                      ? '✓ Đã xác nhận vận hành ổn định & tiết kiệm'
                      : '✓ Steady-State Comfort & Energy Verified'
                    : vi
                      ? '5. Kiểm tra ổn định hệ thống'
                      : '5. Verify Steady-State Balance'}
                </span>
              </button>
            </div>

            {/* Step 5: Kolb Reflection */}
            <details className="lab-help p-3 rounded-2xl bg-slate-950/70 border border-slate-800 text-xs text-slate-300 space-y-2">
              <summary className="font-bold text-sky-300 cursor-pointer">
                <HelpCircle className="w-3.5 h-3.5" />
                {vi ? 'Tổng kết & Phản tư nghề Nhiệt lạnh – HVAC' : 'Summary & Thermal / HVAC Reflection'}
              </summary>
              <p className="text-[11px] text-slate-400 leading-relaxed">
                {vi
                  ? 'Trong thực tế, kỹ sư Nhiệt lạnh & vận hành BMS tòa nhà luôn tìm điểm cân bằng giữa tiện nghi nhiệt, chất lượng không khí (gió tươi) và chi phí điện năng — bảo trì lọc gió/dàn ngưng thường giúp tiết kiệm lớn hơn nhiều so với chỉ hạ nhiệt độ cài đặt.'
                  : 'HVAC and BMS engineers continuously balance occupant comfort, fresh-air ventilation, and energy use — maintaining coils and filters often yields bigger gains than lowering setpoints.'}
              </p>
              <form onSubmit={handleSaveReflection} className="space-y-2 pt-1">
                <textarea
                  rows={2}
                  value={reflectionAnswer}
                  onChange={(e) => setReflectionAnswer(e.target.value)}
                  placeholder={
                    vi
                      ? 'Em rút ra điều gì khi so sánh điện năng trước và sau khi vệ sinh lọc gió, gỡ che dàn nóng và chỉnh setpoint?'
                      : 'What stood out when comparing energy draw before and after servicing the filter, condenser, and setpoint?'
                  }
                  className="w-full rounded-xl bg-slate-900 border border-slate-700 p-2.5 text-xs text-white focus:outline-none focus:border-sky-400"
                />
                <div className="flex items-center justify-between gap-2">
                  {reflectionSaved ? (
                    <span className="text-emerald-400 font-bold flex items-center gap-1 text-[11px]">
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      {webglUnavailable
                        ? vi
                          ? 'Đã ghi chú (chế độ không 3D).'
                          : 'Note recorded (non-3D mode).'
                        : vi
                          ? 'Đã lưu phản tư!'
                          : 'Reflection saved!'}
                    </span>
                  ) : (
                    <span className="text-[10px] text-slate-500">
                      {vi ? 'Không quy đổi thành điểm RIASEC' : 'Recorded separately from RIASEC'}
                    </span>
                  )}
                  <button
                    type="submit"
                    className="px-3 py-1.5 rounded-lg bg-sky-500 hover:bg-sky-400 text-slate-950 text-xs font-bold"
                  >
                    {vi ? 'Lưu phản tư' : 'Save Reflection'}
                  </button>
                </div>
              </form>
            </details>

            {!webglUnavailable && (
              <div className="flex items-center justify-between text-[10px] text-slate-400 px-1">
                <span className="flex items-center gap-1">
                  <Camera className="w-3 h-3 text-sky-400" />
                  {vi ? 'Đang chọn:' : 'Inspecting:'} <strong className="text-slate-200 uppercase">{selectedComponent}</strong>
                </span>
                <span>{vi ? 'Kéo 1 ngón xoay · 2 ngón phóng to' : '1-finger orbit · 2-finger pinch'}</span>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default HvacThermalSimulation3D;
