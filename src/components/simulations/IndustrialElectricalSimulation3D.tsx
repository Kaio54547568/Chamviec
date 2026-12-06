import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import {
  Activity,
  AlertTriangle,
  Camera,
  CheckCircle2,
  Eye,
  Gauge,
  HelpCircle,
  Info,
  Power,
  RefreshCw,
  RotateCcw,
  ShieldAlert,
  ShieldCheck,
  Wrench,
  X,
  Zap,
} from 'lucide-react';
import { beveledBox } from './labGeometry';
import { createGlowSpriteTexture, createLabStudio } from './labStudio';
import { LabToolbar } from './LabToolbar';
import { useLanguage } from '../../i18n/LanguageContext';
import type { LabCompletionRecord } from '../../types';

export interface IndustrialElectricalSimulation3DProps {
  onClose: () => void;
  onComplete?: (payload?: LabCompletionRecord) => void;
}

type CameraPreset = 'overview' | 'cabinet' | 'motor' | 'clamp';
type MccbRating = 16 | 25 | 40;
type OverloadSetting = 10 | 14 | 26;
type ClampBranch = 'L1' | 'L2' | 'L3' | 'feeder';
type FaultMode = 'none' | 'conveyor_jam' | 'open_phase_l2';
type ComponentId = 'mccb' | 'contactor' | 'overload' | 'terminals' | 'estop' | 'motor' | 'clamp';

interface ElectricalMetrics {
  powerAvailable: boolean;
  motorRunning: boolean;
  phaseCurrents: { L1: number; L2: number; L3: number };
  avgCurrent: number;
  maxCurrent: number;
  powerKw: number;
  clampReading: number;
  clampWarning: string | null;
  beltSpeedRatio: number;
  overcurrentRatio: number;
  configIssues: { code: string; vi: string; en: string }[];
  isRecommendedProtection: boolean;
  isHealthyRun: boolean;
  towerState: 'green' | 'amber' | 'red';
}

const NOMINAL_PHASE_L1 = 11.8;
const NOMINAL_PHASE_L2 = 11.7;
const NOMINAL_PHASE_L3 = 11.9;
const SIM_VOLTAGE_V = 400;
const SIM_COS_PHI = 0.85;

function paintClampLcd(
  canvas: HTMLCanvasElement,
  branch: ClampBranch,
  amps: number,
  status: 'ok' | 'warn' | 'trip' | 'off'
) {
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  const bg =
    status === 'trip'
      ? '#3b0a12'
      : status === 'warn'
        ? '#3b2506'
        : status === 'ok'
          ? '#072a24'
          : '#0f1c26';
  const fg =
    status === 'trip'
      ? '#fca5a5'
      : status === 'warn'
        ? '#fde047'
        : status === 'ok'
          ? '#6ee7b7'
          : '#94a3b8';

  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.strokeStyle = fg;
  ctx.lineWidth = 4;
  ctx.strokeRect(6, 6, canvas.width - 12, canvas.height - 12);

  ctx.fillStyle = '#cbd5e1';
  ctx.font = 'bold 20px monospace';
  const branchLabel =
    branch === 'feeder' ? 'BRANCH: MOTOR FEEDER' : `BRANCH: PHASE ${branch}`;
  ctx.fillText(branchLabel, 18, 36);

  ctx.fillStyle = fg;
  ctx.font = 'bold 62px monospace';
  ctx.fillText(`${amps.toFixed(1)} A`, 18, 112);

  ctx.fillStyle = '#94a3b8';
  ctx.font = 'bold 17px monospace';
  const stateLabel =
    status === 'trip'
      ? 'OVERLOAD / TRIP'
      : status === 'warn'
        ? 'ALERT: OVER THRESHOLD'
        : status === 'ok'
          ? '400V 3~ AC · NOMINAL'
          : '400V 3~ AC · STANDBY';
  ctx.fillText(stateLabel, 18, 148);
}

function paintCabinetDecal(canvas: HTMLCanvasElement) {
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  ctx.fillStyle = '#facc15';
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.strokeStyle = '#111827';
  ctx.lineWidth = 10;
  ctx.strokeRect(8, 8, canvas.width - 16, canvas.height - 16);

  // Hazard triangle
  ctx.beginPath();
  ctx.moveTo(64, 24);
  ctx.lineTo(104, 96);
  ctx.lineTo(24, 96);
  ctx.closePath();
  ctx.lineWidth = 6;
  ctx.stroke();

  // Lightning bolt inside triangle
  ctx.fillStyle = '#111827';
  ctx.beginPath();
  ctx.moveTo(66, 40);
  ctx.lineTo(50, 69);
  ctx.lineTo(63, 69);
  ctx.lineTo(57, 89);
  ctx.lineTo(79, 59);
  ctx.lineTo(66, 59);
  ctx.closePath();
  ctx.fill();

  ctx.font = 'bold 26px sans-serif';
  ctx.fillText('400V 3~ SIM', 120, 56);
  ctx.font = 'bold 18px monospace';
  ctx.fillText('MCCB · K1 · OL1', 120, 86);
  ctx.font = '14px sans-serif';
  ctx.fillText('EDU MODEL ONLY', 120, 110);
}

export const IndustrialElectricalSimulation3D: React.FC<IndustrialElectricalSimulation3DProps> = ({
  onClose,
  onComplete,
}) => {
  const { language } = useLanguage();
  const vi = language === 'vi';

  const mountRef = useRef<HTMLDivElement>(null);
  const [webglUnavailable, setWebglUnavailable] = useState(false);
  const [contextLost, setContextLost] = useState(false);
  const [sceneEpoch, setSceneEpoch] = useState(0);

  // Core industrial cabinet states
  const [schematicInspected, setSchematicInspected] = useState(false);
  const [mccbRating, setMccbRating] = useState<MccbRating>(16); // Starts undersized so learner configures 25A!
  const [overloadSetting, setOverloadSetting] = useState<OverloadSetting>(10); // Starts too low (10A) -> learner tunes to 14A!
  const [mccbClosed, setMccbClosed] = useState(false);
  const [mccbTripped, setMccbTripped] = useState(false);
  const [contactorClosed, setContactorClosed] = useState(false);
  const [overloadTripped, setOverloadTripped] = useState(false);
  const [estopActive, setEstopActive] = useState(false);

  // Fault & maintenance state
  const [activeFault, setActiveFault] = useState<FaultMode>('none');
  const [faultEncountered, setFaultEncountered] = useState(false);
  const [faultResolved, setFaultResolved] = useState(false);
  const [thermalLoadPct, setThermalLoadPct] = useState(0); // 0..100 -> trips at 100
  const [motorTempC, setMotorTempC] = useState(32);

  // Clamp ammeter & inspection state
  const [clampBranch, setClampBranch] = useState<ClampBranch>('L1');
  const [measuredBranches, setMeasuredBranches] = useState<string[]>([]);
  const [selectedComponent, setSelectedComponent] = useState<ComponentId>('mccb');
  const [cameraPreset, setCameraPreset] = useState<CameraPreset>('overview');

  // Feedback & reflection
  const [statusNotice, setStatusNotice] = useState<{
    tone: 'info' | 'success' | 'warning' | 'danger';
    text: string;
  }>({
    tone: 'info',
    text: vi
      ? 'Phiếu giao việc: Cấu hình bảo vệ cho động cơ băng tải 5.5 kW (400V 3 pha, dòng định mức ~11.8 A), đo dòng bằng ampe kìm và xử lý sự cố quá tải.'
      : 'Work order: Configure protection for a 5.5 kW conveyor motor (400V 3-phase, ~11.8 A nominal), measure currents with the clamp meter, and troubleshoot an overload fault.',
  });
  const [reflectionAnswer, setReflectionAnswer] = useState('');
  const [reflectionSaved, setReflectionSaved] = useState(false);
  const [recoveryConfirmed, setRecoveryConfirmed] = useState(false);
  const completionFiredRef = useRef(false);

  // Derived deterministic electrical metrics
  const metrics = useMemo<ElectricalMetrics>(() => {
    const powerAvailable = mccbClosed && !mccbTripped && !estopActive;
    const motorRunning = powerAvailable && contactorClosed && !overloadTripped;

    let L1 = 0;
    let L2 = 0;
    let L3 = 0;

    if (motorRunning) {
      if (activeFault === 'conveyor_jam') {
        L1 = 23.6;
        L2 = 23.4;
        L3 = 23.8;
      } else if (activeFault === 'open_phase_l2') {
        L1 = 20.5;
        L2 = 0.0;
        L3 = 20.3;
      } else {
        L1 = NOMINAL_PHASE_L1;
        L2 = NOMINAL_PHASE_L2;
        L3 = NOMINAL_PHASE_L3;
      }
    }

    const avgCurrent = (L1 + L2 + L3) / 3;
    const maxCurrent = Math.max(L1, L2, L3);
    const powerKw = motorRunning
      ? Number(((Math.sqrt(3) * SIM_VOLTAGE_V * avgCurrent * SIM_COS_PHI) / 1000).toFixed(2))
      : 0;

    const clampReading =
      clampBranch === 'L1'
        ? L1
        : clampBranch === 'L2'
          ? L2
          : clampBranch === 'L3'
            ? L3
            : Number(maxCurrent.toFixed(1));

    let clampWarning: string | null = null;
    if (motorRunning && activeFault === 'open_phase_l2' && clampBranch === 'L2') {
      clampWarning = vi
        ? 'Pha L2 = 0.0 A (mất pha!), trong khi L1 & L3 tăng vọt > 20 A!'
        : 'Phase L2 = 0.0 A (open phase!), while L1 & L3 surge > 20 A!';
    } else if (motorRunning && maxCurrent > overloadSetting) {
      clampWarning = vi
        ? `Dòng ${maxCurrent.toFixed(1)} A vượt ngưỡng rơ-le nhiệt (${overloadSetting} A)!`
        : `Current ${maxCurrent.toFixed(1)} A exceeds overload relay threshold (${overloadSetting} A)!`;
    } else if (motorRunning && activeFault === 'conveyor_jam') {
      clampWarning = vi
        ? `Cảnh báo quá dòng ${maxCurrent.toFixed(1)} A do kẹt băng tải!`
        : `Overcurrent alert ${maxCurrent.toFixed(1)} A caused by conveyor jam!`;
    }

    const configIssues: { code: string; vi: string; en: string }[] = [];
    if (mccbRating === 16) {
      configIssues.push({
        code: 'mccb_low',
        vi: 'MCCB 16 A hơi nhỏ so với dòng khởi động động cơ 5.5 kW (khuyến nghị 25 A).',
        en: '16 A MCCB is undersized for 5.5 kW motor starting margin (25 A recommended).',
      });
    } else if (mccbRating === 40) {
      configIssues.push({
        code: 'mccb_high',
        vi: 'MCCB 40 A quá lớn so với nhánh tải ~11.8 A, giảm mức bảo vệ dây dẫn (khuyến nghị 25 A).',
        en: '40 A MCCB is oversized for an ~11.8 A branch feeder, reducing cable protection (25 A recommended).',
      });
    }

    if (overloadSetting === 10) {
      configIssues.push({
        code: 'ol_low',
        vi: 'Rơ-le nhiệt 10 A thấp hơn dòng định mức 11.8 A → sẽ tự nhảy dù tải bình thường!',
        en: '10 A thermal overload is below 11.8 A nominal load → nuisance trips under normal load!',
      });
    } else if (overloadSetting === 26) {
      configIssues.push({
        code: 'ol_high',
        vi: 'Rơ-le nhiệt 26 A cao hơn cả dòng kẹt tải 23.6 A → không bảo vệ kịp động cơ khi quá dòng!',
        en: '26 A thermal overload exceeds 23.6 A stall current → fails to protect motor during jam!',
      });
    }

    const isRecommendedProtection = mccbRating === 25 && overloadSetting === 14;
    const isHealthyRun =
      motorRunning &&
      activeFault === 'none' &&
      isRecommendedProtection &&
      !overloadTripped &&
      !mccbTripped;

    const beltSpeedRatio = !motorRunning
      ? 0
      : activeFault === 'conveyor_jam'
        ? 0.08
        : activeFault === 'open_phase_l2'
          ? 0.35
          : 1.0;

    const overcurrentRatio = motorRunning ? maxCurrent / Math.max(1, overloadSetting) : 0;

    const towerState: 'green' | 'amber' | 'red' =
      estopActive || overloadTripped || mccbTripped || motorTempC >= 82 || activeFault !== 'none'
        ? 'red'
        : isHealthyRun
          ? 'green'
          : 'amber';

    return {
      powerAvailable,
      motorRunning,
      phaseCurrents: { L1, L2, L3 },
      avgCurrent,
      maxCurrent,
      powerKw,
      clampReading,
      clampWarning,
      beltSpeedRatio,
      overcurrentRatio,
      configIssues,
      isRecommendedProtection,
      isHealthyRun,
      towerState,
    };
  }, [
    mccbClosed,
    mccbTripped,
    estopActive,
    contactorClosed,
    overloadTripped,
    activeFault,
    clampBranch,
    overloadSetting,
    mccbRating,
    motorTempC,
    vi,
  ]);

  // Workflow milestone tracking (5 structured steps)
  const step1Done = schematicInspected;
  const step2Done = measuredBranches.length >= 2;
  const step3Done = metrics.isRecommendedProtection && (metrics.isHealthyRun || faultEncountered || faultResolved);
  const step4Done = faultEncountered && faultResolved && activeFault === 'none' && !overloadTripped && !mccbTripped;
  const step5Done = step1Done && step2Done && step3Done && step4Done && metrics.isHealthyRun && recoveryConfirmed;

  // Live thermal accumulation & threshold trip simulation loop (pauses when tab is hidden)
  useEffect(() => {
    const timer = window.setInterval(() => {
      if (document.hidden) return;

      if (!metrics.motorRunning) {
        setThermalLoadPct((prev) => Math.max(0, prev - 9));
        setMotorTempC((prev) => Math.max(30, Number((prev - 1.8).toFixed(1))));
        return;
      }

      const maxI = metrics.maxCurrent;

      // Case 1: MCCB undersized (16A) trips fast when fault or surge > 18A
      if (mccbRating === 16 && maxI > 18) {
        setMccbTripped(true);
        setMccbClosed(false);
        setContactorClosed(false);
        setStatusNotice({
          tone: 'danger',
          text: vi
            ? `MCCB 16 A đã NGẮT BẢO VỆ tức thời do dòng đạt ${maxI.toFixed(1)} A! Hãy kiểm tra sự cố tải và nâng MCCB lên 25 A phù hợp động cơ 5.5 kW.`
            : `16 A MCCB TRIPPED immediately as current hit ${maxI.toFixed(1)} A! Inspect the load fault and select the 25 A MCCB suited for the 5.5 kW motor.`,
        });
        return;
      }

      // Case 2: Current exceeds Overload Relay threshold -> accumulate thermal trip
      if (maxI > overloadSetting) {
        const rate = overloadSetting === 10 && activeFault === 'none' ? 24 : 34;
        setThermalLoadPct((prev) => {
          const next = Math.min(100, prev + rate);
          if (next >= 100) {
            setOverloadTripped(true);
            setContactorClosed(false);
            setStatusNotice({
              tone: 'danger',
              text:
                activeFault === 'none' && overloadSetting === 10
                  ? vi
                    ? 'Rơ-le nhiệt OL1 (10 A) ĐÃ TÁC ĐỘNG NGẮT MẠCH! Nguyên nhân: ngưỡng 10 A nhỏ hơn dòng tải bình thường (11.8 A). Hãy đặt lại OL1 và chỉnh ngưỡng lên 14 A.'
                    : 'Thermal Overload Relay OL1 (10 A) TRIPPED! Cause: 10 A setting is below the 11.8 A normal load. Reset OL1 and raise threshold to 14 A.'
                  : activeFault === 'conveyor_jam'
                    ? vi
                      ? `Rơ-le nhiệt OL1 (${overloadSetting} A) ĐÃ NGẮT BẢO VỆ ĐỘNG CƠ! Dòng quá tải ${maxI.toFixed(1)} A do kẹt băng tải vượt ngưỡng an toàn. Hãy ngắt MCCB, gỡ kẹt băng tải, bấm Reset OL1 rồi khởi động lại.`
                      : `Thermal Overload OL1 (${overloadSetting} A) TRIPPED TO PROTECT MOTOR! Jam overcurrent (${maxI.toFixed(1)} A) exceeded safe threshold. Isolate MCCB, clear the conveyor jam, reset OL1, and restart.`
                    : vi
                      ? `Rơ-le nhiệt OL1 (${overloadSetting} A) ĐÃ NGẮT DO MẤT PHA L2! Dòng 2 pha còn lại tăng vọt lên ${maxI.toFixed(1)} A. Hãy ngắt nguồn, kiểm tra & siết lại đầu cốt pha L2, reset OL1 rồi chạy lại.`
                      : `Thermal Overload OL1 (${overloadSetting} A) TRIPPED ON OPEN PHASE L2! Remaining phases surged to ${maxI.toFixed(1)} A. Isolate power, tighten L2 terminal lug, reset OL1, and restart.`,
            });
          }
          return next;
        });
        setMotorTempC((prev) => Math.min(105, Number((prev + 3.8).toFixed(1))));
        return;
      }

      // Case 3: Overload set dangerously high (26A) during active fault -> motor overheats until emergency thermal cutoff!
      if (activeFault !== 'none' && overloadSetting === 26) {
        setThermalLoadPct((prev) => Math.min(92, prev + 16));
        setMotorTempC((prev) => {
          const next = Math.min(110, Number((prev + 7.5).toFixed(1)));
          if (next >= 96) {
            setMccbTripped(true);
            setMccbClosed(false);
            setContactorClosed(false);
            setStatusNotice({
              tone: 'danger',
              text: vi
                ? 'NGUY HIỂM QUÁ NHIỆT (>96 °C)! Do đặt rơ-le nhiệt OL1 = 26 A quá cao so với dòng sự cố 23.6 A, OL1 không cắt kịp nên hệ thống phải cắt khẩn cấp. Hãy đặt OL1 = 14 A và xử lý sự cố!'
                : 'CRITICAL OVERHEAT (>96 °C)! Because OL1 was misconfigured at 26 A (above 23.6 A stall current), OL1 failed to trip in time and emergency cutoff triggered. Set OL1 = 14 A and fix the fault!',
            });
          }
          return next;
        });
        return;
      }

      // Healthy nominal operation -> settle smoothly near 48°C and ~18% thermal load
      setThermalLoadPct((prev) => {
        const target = 18;
        return prev > target ? Math.max(target, prev - 8) : Math.min(target, prev + 4);
      });
      setMotorTempC((prev) => {
        const target = 48;
        return prev > target
          ? Math.max(target, Number((prev - 1.5).toFixed(1)))
          : Math.min(target, Number((prev + 1.2).toFixed(1)));
      });
    }, 650);

    return () => window.clearInterval(timer);
  }, [metrics.motorRunning, metrics.maxCurrent, overloadSetting, mccbRating, activeFault, vi]);

  // Android hardware back support
  useEffect(() => {
    const onBack = (event: Event) => {
      event.preventDefault();
      onClose();
    };
    window.addEventListener('chamviec:back', onBack, { capture: true });
    return () => window.removeEventListener('chamviec:back', onBack, { capture: true });
  }, [onClose]);

  // Live snapshot ref for Three.js animation loop (avoids re-building scene on state change)
  const liveRef = useRef({
    mccbClosed: false,
    mccbTripped: false,
    contactorClosed: false,
    overloadTripped: false,
    estopActive: false,
    overloadSetting: 10 as OverloadSetting,
    activeFault: 'none' as FaultMode,
    clampBranch: 'L1' as ClampBranch,
    clampReading: 0,
    motorRunning: false,
    beltSpeedRatio: 0,
    maxCurrent: 0,
    motorTempC: 32,
    towerState: 'amber' as 'green' | 'amber' | 'red',
    selectedComponent: 'mccb' as ComponentId,
  });
  liveRef.current = {
    mccbClosed,
    mccbTripped,
    contactorClosed,
    overloadTripped,
    estopActive,
    overloadSetting,
    activeFault,
    clampBranch,
    clampReading: metrics.clampReading,
    motorRunning: metrics.motorRunning,
    beltSpeedRatio: metrics.beltSpeedRatio,
    maxCurrent: metrics.maxCurrent,
    motorTempC,
    towerState: metrics.towerState,
    selectedComponent,
  };

  // Camera orbit refs
  const targetOrbitRef = useRef({ theta: 0.22, phi: 1.18, radius: 10.6, lookX: 0.15, lookY: 0.65, lookZ: 0 });
  const currentOrbitRef = useRef({ theta: 0.22, phi: 1.18, radius: 10.6, lookX: 0.15, lookY: 0.65, lookZ: 0 });

  const applyCameraPreset = useCallback((preset: CameraPreset) => {
    setCameraPreset(preset);
    if (preset === 'overview') {
      targetOrbitRef.current = { theta: 0.22, phi: 1.18, radius: 10.6, lookX: 0.15, lookY: 0.65, lookZ: 0 };
    } else if (preset === 'cabinet') {
      targetOrbitRef.current = { theta: 0.12, phi: 1.42, radius: 5.4, lookX: -2.15, lookY: 1.05, lookZ: 0.15 };
    } else if (preset === 'motor') {
      targetOrbitRef.current = { theta: -0.34, phi: 1.24, radius: 6.2, lookX: 2.35, lookY: 0.45, lookZ: 0.05 };
    } else {
      targetOrbitRef.current = { theta: 0.36, phi: 1.32, radius: 4.5, lookX: -1.45, lookY: 0.35, lookZ: 0.55 };
    }
  }, []);

  const handleSelect3DComponent = useCallback(
    (id: ComponentId) => {
      setSelectedComponent(id);
      if (!schematicInspected) setSchematicInspected(true);
      const infoMap: Record<ComponentId, [string, string]> = {
        mccb: [
          'Aptomat khối MCCB 3P: Thiết bị đóng cắt chính và bảo vệ ngắn mạch/quá dòng cho toàn tủ.',
          '3-Pole Main MCCB: Primary circuit isolation and short-circuit / branch protection.',
        ],
        contactor: [
          'Khởi động từ K1: Đóng cắt mạch lực 3 pha từ xa thông qua cuộn hút điều khiển và liên động bảo vệ.',
          'Magnetic Contactor K1: Switches 3-phase motor power via control coil and safety interlocks.',
        ],
        overload: [
          'Rơ-le nhiệt OL1: Bảo vệ động cơ khi quá tải kéo dài (dòng vượt ngưỡng cài đặt trong thời gian nhất định).',
          'Thermal Overload Relay OL1: Protects the motor from sustained overcurrent beyond its set trip dial.',
        ],
        terminals: [
          'Cầu đấu động lực L1 / L2 / L3 / PE: Nơi đấu cáp ra động cơ và kiểm tra tiếp xúc từng pha.',
          'Power Terminal Block (L1/L2/L3/PE): Feeder cable terminations and phase continuity inspection point.',
        ],
        estop: [
          'Nút dừng khẩn cấp E-STOP: Cắt mạch điều khiển lập tức khi phát hiện nguy cơ mất an toàn.',
          'Emergency Stop (E-STOP): Immediately drops out the control circuit in hazardous conditions.',
        ],
        motor: [
          'Động cơ không đồng bộ 3 pha 5.5 kW & Băng tải: Tải cơ khí thực tế; kẹt băng tải làm dòng tăng gấp đôi.',
          '5.5 kW 3-Phase Induction Motor & Conveyor: Driven load; a mechanical jam doubles phase current.',
        ],
        clamp: [
          'Ampe kìm mô phỏng: Kẹp quanh từng dây pha đơn lẻ (L1/L2/L3) để đo dòng AC mà không cắt mạch.',
          'Simulated Clamp Ammeter: Clamps around an individual phase conductor (L1/L2/L3) to measure AC current.',
        ],
      };
      setStatusNotice({ tone: 'info', text: infoMap[id][vi ? 0 : 1] });
    },
    [schematicInspected, vi]
  );

  const handleSelect3DRef = useRef(handleSelect3DComponent);
  handleSelect3DRef.current = handleSelect3DComponent;

  // Build Three.js Scene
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
      console.warn('Industrial Electrical 3D WebGL unavailable:', err);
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

    // Core lights (refined by createLabStudio)
    scene.add(new THREE.AmbientLight(0xdbeafe, 0.4));
    const keyLight = new THREE.DirectionalLight(0xfff4e0, 2.2);
    keyLight.position.set(6, 12, 7);
    keyLight.castShadow = true;
    scene.add(keyLight);

    // Interactive click targets
    const clickableMeshes: THREE.Mesh[] = [];
    const registerClickable = (mesh: THREE.Mesh, componentId: ComponentId) => {
      mesh.userData.componentId = componentId;
      clickableMeshes.push(mesh);
      return mesh;
    };

    // Shared PBR materials (tuned so specular reflections never blow out ACES bloom)
    const cabinetSteelMat = new THREE.MeshStandardMaterial({ color: 0x9aa6b2, roughness: 0.56, metalness: 0.45 });
    const cabinetDarkMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.54, metalness: 0.5 });
    const backplateMat = new THREE.MeshStandardMaterial({ color: 0x64748b, roughness: 0.48, metalness: 0.62 });
    const dinRailMat = new THREE.MeshStandardMaterial({ color: 0x94a3b8, roughness: 0.36, metalness: 0.78 });
    const mccbBodyMat = new THREE.MeshStandardMaterial({ color: 0x263140, roughness: 0.48, metalness: 0.28 });
    const contactorBodyMat = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.44, metalness: 0.32 });
    const overloadBodyMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.46, metalness: 0.32 });
    const copperMat = new THREE.MeshStandardMaterial({ color: 0xd97706, roughness: 0.28, metalness: 0.88 });
    const yellowHazardMat = new THREE.MeshStandardMaterial({ color: 0xca8a04, roughness: 0.62, metalness: 0.12 });
    const rubberMat = new THREE.MeshStandardMaterial({ color: 0x141b22, roughness: 0.88, metalness: 0.08 });
    const motorBlueMat = new THREE.MeshStandardMaterial({
      color: 0x1e40af,
      emissive: 0x000000,
      emissiveIntensity: 0,
      roughness: 0.48,
      metalness: 0.55,
    });
    const steelMat = new THREE.MeshStandardMaterial({ color: 0x526273, roughness: 0.42, metalness: 0.72 });

    const floorY = -0.57;

    // =========================================================================
    // 1. FACTORY BAY FLOOR MARKINGS & ANTI-STATIC SAFETY MAT
    // =========================================================================
    const bayGroup = new THREE.Group();
    scene.add(bayGroup);

    // Anti-static dielectric rubber mat in front of control cabinet
    const rubberMatMesh = new THREE.Mesh(beveledBox(2.9, 0.035, 1.55), rubberMat);
    rubberMatMesh.position.set(-2.15, floorY + 0.02, 1.25);
    bayGroup.add(rubberMatMesh);

    // Yellow safety perimeter strips around cabinet & conveyor
    const stripGeoH = new THREE.BoxGeometry(9.6, 0.015, 0.12);
    const stripGeoV = new THREE.BoxGeometry(0.12, 0.015, 4.8);
    for (const z of [-2.15, 2.55]) {
      const s = new THREE.Mesh(stripGeoH, yellowHazardMat);
      s.position.set(0.3, floorY + 0.01, z);
      bayGroup.add(s);
    }
    for (const x of [-4.45, 5.05]) {
      const s = new THREE.Mesh(stripGeoV, yellowHazardMat);
      s.position.set(x, floorY + 0.01, 0.2);
      bayGroup.add(s);
    }

    // =========================================================================
    // 2. INDUSTRIAL 3-PHASE CONTROL CABINET (LEFT: x = -2.15)
    // =========================================================================
    const cabinetGroup = new THREE.Group();
    cabinetGroup.position.set(-2.15, floorY, -0.1);
    scene.add(cabinetGroup);

    // Plinth base
    const plinth = new THREE.Mesh(beveledBox(2.38, 0.24, 1.12), cabinetDarkMat);
    plinth.position.set(0, 0.12, 0);
    cabinetGroup.add(plinth);

    // Cabinet enclosure walls (open front so all DIN-rail switchgear is crisp & visible!)
    const cabBack = new THREE.Mesh(beveledBox(2.36, 3.05, 0.08), cabinetSteelMat);
    cabBack.position.set(0, 1.76, -0.52);
    cabinetGroup.add(cabBack);

    const cabTop = new THREE.Mesh(beveledBox(2.42, 0.1, 1.16), cabinetSteelMat);
    cabTop.position.set(0, 3.3, 0);
    cabinetGroup.add(cabTop);

    const cabBottom = new THREE.Mesh(beveledBox(2.38, 0.08, 1.14), cabinetSteelMat);
    cabBottom.position.set(0, 0.28, 0);
    cabinetGroup.add(cabBottom);

    for (const side of [-1, 1]) {
      const wall = new THREE.Mesh(beveledBox(0.08, 3.05, 1.12), cabinetSteelMat);
      wall.position.set(side * 1.15, 1.76, 0);
      cabinetGroup.add(wall);
    }

    // Internal galvanized mounting plate
    const mountPlate = new THREE.Mesh(beveledBox(2.08, 2.74, 0.04), backplateMat);
    mountPlate.position.set(0, 1.76, -0.44);
    cabinetGroup.add(mountPlate);

    // Hinged open door swung left (~112 deg)
    const doorPivot = new THREE.Group();
    doorPivot.position.set(-1.18, 1.76, 0.56);
    doorPivot.rotation.y = -1.92;
    cabinetGroup.add(doorPivot);
    const doorPanel = new THREE.Mesh(beveledBox(2.26, 2.98, 0.07), cabinetSteelMat);
    doorPanel.position.set(1.13, 0, 0);
    doorPivot.add(doorPanel);

    // High-voltage educational simulation decal on outside of open door
    const decalCanvas = document.createElement('canvas');
    decalCanvas.width = 320;
    decalCanvas.height = 128;
    paintCabinetDecal(decalCanvas);
    const decalTex = new THREE.CanvasTexture(decalCanvas);
    decalTex.colorSpace = THREE.SRGBColorSpace;
    const decalMat = new THREE.MeshStandardMaterial({ map: decalTex, roughness: 0.45 });
    const decalFront = new THREE.Mesh(new THREE.PlaneGeometry(0.92, 0.38), decalMat);
    decalFront.position.set(1.15, 0.72, 0.042);
    doorPivot.add(decalFront);
    const decalBack = new THREE.Mesh(new THREE.PlaneGeometry(0.92, 0.38), decalMat);
    decalBack.position.set(1.15, 0.72, -0.042);
    decalBack.rotation.y = Math.PI;
    doorPivot.add(decalBack);

    // Cable wiring ducts (grey slotted trunking around mounting plate)
    const ductMat = new THREE.MeshStandardMaterial({ color: 0x475569, roughness: 0.65 });
    for (const y of [0.68, 1.62, 2.92]) {
      const hDuct = new THREE.Mesh(beveledBox(1.96, 0.11, 0.12), ductMat);
      hDuct.position.set(0, y, -0.35);
      cabinetGroup.add(hDuct);
    }
    for (const x of [-0.94, 0.94]) {
      const vDuct = new THREE.Mesh(beveledBox(0.11, 2.34, 0.12), ductMat);
      vDuct.position.set(x, 1.8, -0.35);
      cabinetGroup.add(vDuct);
    }

    // Two DIN Rails
    for (const y of [2.32, 1.15]) {
      const rail = new THREE.Mesh(beveledBox(1.74, 0.09, 0.05), dinRailMat);
      rail.position.set(0, y, -0.4);
      cabinetGroup.add(rail);
    }

    // 2A. Main 3-Pole MCCB Breaker (Top-Left of DIN rail)
    const mccbGroup = new THREE.Group();
    mccbGroup.position.set(-0.46, 2.34, -0.22);
    cabinetGroup.add(mccbGroup);
    const mccbBox = registerClickable(new THREE.Mesh(beveledBox(0.62, 0.78, 0.34), mccbBodyMat), 'mccb');
    mccbGroup.add(mccbBox);

    // 3 phase copper lugs top & bottom of MCCB
    const phaseColors = [0xdc2626, 0xf59e0b, 0x2563eb];
    for (let p = 0; p < 3; p++) {
      const px = -0.18 + p * 0.18;
      for (const py of [0.42, -0.42]) {
        const lug = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 0.09, 10), copperMat);
        lug.position.set(px, py, -0.02);
        mccbGroup.add(lug);
      }
      const phaseTag = new THREE.Mesh(
        beveledBox(0.12, 0.05, 0.04),
        new THREE.MeshStandardMaterial({ color: phaseColors[p], roughness: 0.4 })
      );
      phaseTag.position.set(px, 0.31, 0.17);
      mccbGroup.add(phaseTag);
    }

    // MCCB toggle lever pivot
    const mccbLeverPivot = new THREE.Group();
    mccbLeverPivot.position.set(0, 0.04, 0.17);
    mccbGroup.add(mccbLeverPivot);
    const mccbLever = registerClickable(
      new THREE.Mesh(beveledBox(0.28, 0.09, 0.22), new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.35 })),
      'mccb'
    );
    mccbLever.position.set(0, 0, 0.09);
    mccbLeverPivot.add(mccbLever);

    const mccbStatusMat = new THREE.MeshStandardMaterial({
      color: 0x64748b,
      emissive: 0x64748b,
      emissiveIntensity: 0.4,
      roughness: 0.25,
    });
    const mccbStatusLed = new THREE.Mesh(beveledBox(0.16, 0.07, 0.03), mccbStatusMat);
    mccbStatusLed.position.set(0, -0.2, 0.17);
    mccbGroup.add(mccbStatusLed);

    // 2B. Magnetic Contactor K1 (Top-Right of DIN rail)
    const contactorGroup = new THREE.Group();
    contactorGroup.position.set(0.42, 2.34, -0.22);
    cabinetGroup.add(contactorGroup);
    const contactorBox = registerClickable(new THREE.Mesh(beveledBox(0.58, 0.64, 0.34), contactorBodyMat), 'contactor');
    contactorGroup.add(contactorBox);

    const contactorPlungerMat = new THREE.MeshStandardMaterial({
      color: 0x38bdf8,
      emissive: 0x0ea5e9,
      emissiveIntensity: 0.2,
      roughness: 0.3,
    });
    const contactorPlunger = registerClickable(new THREE.Mesh(beveledBox(0.24, 0.16, 0.1), contactorPlungerMat), 'contactor');
    contactorPlunger.position.set(0, 0.05, 0.19);
    contactorGroup.add(contactorPlunger);

    const contactorLedMat = new THREE.MeshStandardMaterial({
      color: 0x10b981,
      emissive: 0x10b981,
      emissiveIntensity: 0,
    });
    const contactorLed = new THREE.Mesh(new THREE.SphereGeometry(0.045, 12, 12), contactorLedMat);
    contactorLed.position.set(0.18, 0.22, 0.18);
    contactorGroup.add(contactorLed);

    // 2C. Thermal Overload Relay OL1 (Lower-Right under Contactor)
    const overloadGroup = new THREE.Group();
    overloadGroup.position.set(0.42, 1.32, -0.22);
    cabinetGroup.add(overloadGroup);
    const overloadBox = registerClickable(new THREE.Mesh(beveledBox(0.58, 0.56, 0.32), overloadBodyMat), 'overload');
    overloadGroup.add(overloadBox);

    // Overload dial knob
    const overloadDialPivot = new THREE.Group();
    overloadDialPivot.position.set(-0.12, 0.04, 0.18);
    overloadGroup.add(overloadDialPivot);
    const dialDisk = registerClickable(
      new THREE.Mesh(
        new THREE.CylinderGeometry(0.095, 0.095, 0.06, 20),
        new THREE.MeshStandardMaterial({ color: 0x38bdf8, roughness: 0.3, metalness: 0.4 })
      ),
      'overload'
    );
    dialDisk.rotation.x = Math.PI / 2;
    overloadDialPivot.add(dialDisk);
    const dialPointer = new THREE.Mesh(
      beveledBox(0.025, 0.08, 0.04),
      new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.2 })
    );
    dialPointer.position.set(0, 0.03, 0.03);
    overloadDialPivot.add(dialPointer);

    // Blue RESET button & Red TRIP LED on OL1
    const resetBtn = registerClickable(
      new THREE.Mesh(
        new THREE.CylinderGeometry(0.05, 0.05, 0.07, 14),
        new THREE.MeshStandardMaterial({ color: 0x2563eb, roughness: 0.35 })
      ),
      'overload'
    );
    resetBtn.rotation.x = Math.PI / 2;
    resetBtn.position.set(0.14, 0.06, 0.18);
    overloadGroup.add(resetBtn);

    const olTripLedMat = new THREE.MeshStandardMaterial({
      color: 0xef4444,
      emissive: 0xef4444,
      emissiveIntensity: 0,
    });
    const olTripLed = new THREE.Mesh(new THREE.SphereGeometry(0.048, 12, 12), olTripLedMat);
    olTripLed.position.set(0.14, -0.14, 0.18);
    overloadGroup.add(olTripLed);

    // 2D. Terminal Block Strip & PE Ground Bar (Lower-Left)
    const terminalGroup = new THREE.Group();
    terminalGroup.position.set(-0.44, 1.15, -0.26);
    cabinetGroup.add(terminalGroup);
    const termColors = [0xdc2626, 0xf59e0b, 0x2563eb, 0x22c55e];
    for (let i = 0; i < 4; i++) {
      const tb = registerClickable(
        new THREE.Mesh(
          beveledBox(0.14, 0.36, 0.24),
          new THREE.MeshStandardMaterial({ color: termColors[i], roughness: 0.42 })
        ),
        'terminals'
      );
      tb.position.set(-0.26 + i * 0.17, 0, 0);
      terminalGroup.add(tb);
      const screw = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.028, 0.05, 10), dinRailMat);
      screw.rotation.x = Math.PI / 2;
      screw.position.set(-0.26 + i * 0.17, 0.08, 0.12);
      terminalGroup.add(screw);
    }

    // 2E. E-STOP Mushroom Control Station (Mounted on Right Flank of Cabinet)
    const estopGroup = new THREE.Group();
    estopGroup.position.set(1.26, 1.72, 0.26);
    cabinetGroup.add(estopGroup);
    const estopBox = registerClickable(new THREE.Mesh(beveledBox(0.22, 0.36, 0.32), yellowHazardMat), 'estop');
    estopGroup.add(estopBox);
    const estopStem = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.12, 12), steelMat);
    estopStem.rotation.z = Math.PI / 2;
    estopStem.position.set(0.14, 0, 0);
    estopGroup.add(estopStem);
    const estopCapMat = new THREE.MeshStandardMaterial({
      color: 0xdc2626,
      emissive: 0xef4444,
      emissiveIntensity: 0.15,
      roughness: 0.28,
    });
    const estopMushroom = registerClickable(new THREE.Mesh(new THREE.SphereGeometry(0.12, 20, 14), estopCapMat), 'estop');
    estopMushroom.scale.set(0.65, 1, 1);
    estopMushroom.position.set(0.2, 0, 0);
    estopGroup.add(estopMushroom);

    // 2F. 3-Tier Industrial Stack Tower Light on Cabinet Roof
    const towerGroup = new THREE.Group();
    towerGroup.position.set(0.62, 3.35, 0.12);
    cabinetGroup.add(towerGroup);
    const towerPole = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.075, 0.28, 16), steelMat);
    towerPole.position.y = 0.14;
    towerGroup.add(towerPole);

    const tierGeo = new THREE.CylinderGeometry(0.13, 0.13, 0.2, 20);
    const greenLampMat = new THREE.MeshStandardMaterial({
      color: 0x10b981,
      emissive: 0x10b981,
      emissiveIntensity: 0.1,
      roughness: 0.2,
    });
    const amberLampMat = new THREE.MeshStandardMaterial({
      color: 0xf59e0b,
      emissive: 0xf59e0b,
      emissiveIntensity: 0.9,
      roughness: 0.2,
    });
    const redLampMat = new THREE.MeshStandardMaterial({
      color: 0xef4444,
      emissive: 0xef4444,
      emissiveIntensity: 0.1,
      roughness: 0.2,
    });
    const greenTier = new THREE.Mesh(tierGeo, greenLampMat);
    greenTier.position.y = 0.38;
    towerGroup.add(greenTier);
    const amberTier = new THREE.Mesh(tierGeo, amberLampMat);
    amberTier.position.y = 0.6;
    towerGroup.add(amberTier);
    const redTier = new THREE.Mesh(tierGeo, redLampMat);
    redTier.position.y = 0.82;
    towerGroup.add(redTier);
    const towerCap = new THREE.Mesh(new THREE.CylinderGeometry(0.135, 0.135, 0.06, 20), cabinetDarkMat);
    towerCap.position.y = 0.95;
    towerGroup.add(towerCap);

    const towerBeaconLight = new THREE.PointLight(0xf59e0b, 1.2, 7.5);
    towerBeaconLight.position.set(-1.53, floorY + 4.2, 0.02);
    scene.add(towerBeaconLight);

    // =========================================================================
    // 3. OVERHEAD CABLE TRAY & 3-PHASE POWER FEEDER CABLES WITH LIVE PULSES
    // =========================================================================
    const trayMat = new THREE.MeshStandardMaterial({ color: 0x64748b, roughness: 0.46, metalness: 0.72 });
    const cableTrayTop = new THREE.Mesh(beveledBox(3.7, 0.08, 0.44), trayMat);
    cableTrayTop.position.set(0.15, floorY + 3.42, -0.2);
    scene.add(cableTrayTop);
    // Vertical steel stanchion supporting right end of cable tray down to floor
    const trayColumn = new THREE.Mesh(beveledBox(0.12, 3.42, 0.12), steelMat);
    trayColumn.position.set(1.92, floorY + 1.71, -0.45);
    scene.add(trayColumn);
    const trayCantilever = new THREE.Mesh(beveledBox(0.12, 0.1, 0.48), steelMat);
    trayCantilever.position.set(1.92, floorY + 3.38, -0.24);
    scene.add(trayCantilever);
    for (const x of [-0.5, 0.65, 1.75]) {
      const bracket = new THREE.Mesh(beveledBox(0.08, 0.16, 0.46), trayMat);
      bracket.position.set(x, floorY + 3.46, -0.2);
      scene.add(bracket);
    }

    // 3-phase feeder curves seated cleanly inside overhead cable tray -> motor junction box
    const phaseCurves: THREE.CatmullRomCurve3[] = [];
    const phasePulseMeshes: { mesh: THREE.Mesh; phaseIdx: number; offset: number }[] = [];
    const pulseMaterials: THREE.MeshStandardMaterial[] = [];

    for (let p = 0; p < 3; p++) {
      const zOff = -0.1 + p * 0.1;
      const xStart = -1.73 + (p - 1) * 0.13;
      const curve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(xStart, floorY + 2.34, -0.28),
        new THREE.Vector3(xStart, floorY + 1.15, -0.32 + zOff * 0.4),
        new THREE.Vector3(-1.3 + p * 0.08, floorY + 1.25, -0.32 + zOff),
        new THREE.Vector3(-1.12 + p * 0.06, floorY + 3.36, -0.2 + zOff),
        new THREE.Vector3(-0.7 + p * 0.04, floorY + 3.49, -0.2 + zOff),
        new THREE.Vector3(0.45, floorY + 3.49, -0.2 + zOff),
        new THREE.Vector3(1.52, floorY + 3.48, -0.2 + zOff),
        new THREE.Vector3(1.74 + p * 0.04, floorY + 3.15, -0.18 + zOff * 0.8),
        new THREE.Vector3(1.74 + p * 0.04, floorY + 1.46, -0.1 + zOff * 0.6),
      ]);
      phaseCurves.push(curve);

      const cableMesh = new THREE.Mesh(
        new THREE.TubeGeometry(curve, 64, 0.036, 8, false),
        new THREE.MeshStandardMaterial({ color: phaseColors[p], roughness: 0.46, metalness: 0.14 })
      );
      scene.add(cableMesh);

      const pMat = new THREE.MeshStandardMaterial({
        color: 0xffffff,
        emissive: phaseColors[p],
        emissiveIntensity: 2.0,
        roughness: 0.15,
      });
      pulseMaterials.push(pMat);
      const pGeo = new THREE.SphereGeometry(0.056, 10, 10);
      for (let i = 0; i < 8; i++) {
        const bead = new THREE.Mesh(pGeo, pMat);
        bead.visible = false;
        scene.add(bead);
        phasePulseMeshes.push({ mesh: bead, phaseIdx: p, offset: i / 8 });
      }
    }

    // =========================================================================
    // 4. 3-PHASE INDUCTION MOTOR & INDUSTRIAL CONVEYOR BELT (RIGHT: x = 2.35)
    // =========================================================================
    const motorGroup = new THREE.Group();
    motorGroup.position.set(1.78, floorY + 0.72, -0.1);
    scene.add(motorGroup);

    // Motor base plate
    const motorBase = new THREE.Mesh(beveledBox(1.18, 0.18, 1.05), cabinetDarkMat);
    motorBase.position.set(0, -0.62, 0);
    motorGroup.add(motorBase);
    const motorPedestal = new THREE.Mesh(beveledBox(0.95, 0.52, 0.85), steelMat);
    motorPedestal.position.set(0, -0.32, 0);
    motorGroup.add(motorPedestal);

    // Finned motor stator body (vibrates slightly on jam!)
    const motorBodyGroup = new THREE.Group();
    motorGroup.add(motorBodyGroup);

    const stator = registerClickable(
      new THREE.Mesh(new THREE.CylinderGeometry(0.46, 0.46, 1.05, 24), motorBlueMat),
      'motor'
    );
    stator.rotation.z = Math.PI / 2;
    motorBodyGroup.add(stator);

    // Cooling fins around stator
    for (let a = 0; a < 12; a++) {
      const ang = (a / 12) * Math.PI * 2;
      const fin = new THREE.Mesh(beveledBox(0.86, 0.035, 0.09), motorBlueMat);
      fin.position.set(0, Math.cos(ang) * 0.47, Math.sin(ang) * 0.47);
      fin.rotation.x = ang;
      motorBodyGroup.add(fin);
    }

    // Top terminal junction box on motor
    const motorJbox = registerClickable(new THREE.Mesh(beveledBox(0.36, 0.24, 0.34), motorBlueMat), 'motor');
    motorJbox.position.set(-0.04, 0.56, 0);
    motorBodyGroup.add(motorJbox);

    // Spinning motor shaft & pulley
    const shaftGroup = new THREE.Group();
    shaftGroup.position.set(0.62, 0, 0);
    motorGroup.add(shaftGroup);
    const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 0.42, 14), dinRailMat);
    shaft.rotation.z = Math.PI / 2;
    shaftGroup.add(shaft);
    const pulley = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.18, 0.12, 20), cabinetDarkMat);
    pulley.rotation.z = Math.PI / 2;
    pulley.position.x = 0.14;
    shaftGroup.add(pulley);
    // Visual spoke stripe on pulley so rotation speed is immediately readable
    const spoke = new THREE.Mesh(beveledBox(0.13, 0.3, 0.04), yellowHazardMat);
    spoke.position.x = 0.15;
    shaftGroup.add(spoke);

    // Motor overheat glow sprite
    const heatTex = createGlowSpriteTexture('#f97316');
    const motorHeatHalo = new THREE.Sprite(
      new THREE.SpriteMaterial({
        map: heatTex,
        color: 0xff6b35,
        transparent: true,
        opacity: 0,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      })
    );
    motorHeatHalo.position.set(0, 0.15, 0);
    motorHeatHalo.scale.set(2.4, 2.4, 1);
    motorGroup.add(motorHeatHalo);

    // Industrial Belt Conveyor next to motor (x = 3.25)
    const conveyorGroup = new THREE.Group();
    conveyorGroup.position.set(3.22, floorY, 0.1);
    scene.add(conveyorGroup);

    // Conveyor steel legs & side rails
    for (const x of [-0.95, 0.95]) {
      for (const z of [-1.45, 1.45]) {
        const leg = new THREE.Mesh(beveledBox(0.1, 0.88, 0.1), steelMat);
        leg.position.set(x * 0.55, 0.44, z);
        conveyorGroup.add(leg);
      }
    }
    for (const side of [-0.56, 0.56]) {
      const rail = new THREE.Mesh(beveledBox(0.08, 0.22, 3.35), steelMat);
      rail.position.set(side, 0.92, 0);
      conveyorGroup.add(rail);
    }

    // Conveyor belt bed
    const beltBed = registerClickable(new THREE.Mesh(beveledBox(1.02, 0.14, 3.15), rubberMat), 'motor');
    beltBed.position.set(0, 0.92, 0);
    conveyorGroup.add(beltBed);

    // Front & back conveyor rollers
    const rollers: THREE.Mesh[] = [];
    for (const z of [-1.58, 1.58]) {
      const roller = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 1.04, 18), dinRailMat);
      roller.rotation.z = Math.PI / 2;
      roller.position.set(0, 0.92, z);
      conveyorGroup.add(roller);
      rollers.push(roller);
    }

    // Animated belt slats so motion speed / stall is unmistakable
    const slatMat = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.7 });
    const beltSlats: { mesh: THREE.Mesh; offset: number }[] = [];
    for (let i = 0; i < 10; i++) {
      const slat = new THREE.Mesh(beveledBox(0.96, 0.025, 0.07), slatMat);
      slat.position.set(0, 1.0, -1.4 + i * 0.31);
      conveyorGroup.add(slat);
      beltSlats.push({ mesh: slat, offset: i / 10 });
    }

    // 3 Industrial cargo crates riding the conveyor
    const crateMat = new THREE.MeshStandardMaterial({ color: 0xb47b47, roughness: 0.72 });
    const crateBandMat = new THREE.MeshStandardMaterial({ color: 0x0ea5e9, roughness: 0.4 });
    const crates: { group: THREE.Group; offset: number }[] = [];
    for (let i = 0; i < 3; i++) {
      const cg = new THREE.Group();
      const boxMesh = registerClickable(new THREE.Mesh(beveledBox(0.62, 0.42, 0.56), crateMat), 'motor');
      boxMesh.position.y = 0.21;
      cg.add(boxMesh);
      const band = new THREE.Mesh(beveledBox(0.64, 0.06, 0.14), crateBandMat);
      band.position.y = 0.26;
      cg.add(band);
      cg.position.set(0, 1.01, -1.0 + i * 1.0);
      conveyorGroup.add(cg);
      crates.push({ group: cg, offset: i / 3 });
    }

    // Jam Hazard Obstacle (appears on conveyor during conveyor_jam fault!)
    const jamGroup = new THREE.Group();
    jamGroup.position.set(0, 1.18, 0.35);
    jamGroup.visible = false;
    conveyorGroup.add(jamGroup);
    const jamBlock = new THREE.Mesh(
      beveledBox(1.16, 0.44, 0.36),
      new THREE.MeshStandardMaterial({
        color: 0xdc2626,
        emissive: 0xef4444,
        emissiveIntensity: 0.75,
        roughness: 0.35,
      })
    );
    jamBlock.rotation.y = 0.22;
    jamGroup.add(jamBlock);
    const jamStripe = new THREE.Mesh(beveledBox(1.18, 0.12, 0.38), yellowHazardMat);
    jamStripe.rotation.y = 0.22;
    jamGroup.add(jamStripe);

    // =========================================================================
    // 5. SIMULATED 3D DIGITAL CLAMP AMMETER (Moves smoothly onto probed branch!)
    // =========================================================================
    const clampGroup = new THREE.Group();
    clampGroup.position.set(-1.3, floorY + 1.25, 0.55);
    scene.add(clampGroup);

    const clampBodyMat = new THREE.MeshStandardMaterial({ color: 0xd97706, roughness: 0.4, metalness: 0.2 });
    const clampGripMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.65 });
    const clampJawMat = new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.35, metalness: 0.35 });

    const clampBody = registerClickable(new THREE.Mesh(beveledBox(0.46, 0.86, 0.18), clampBodyMat), 'clamp');
    clampGroup.add(clampBody);
    const clampSleeve = new THREE.Mesh(beveledBox(0.49, 0.38, 0.19), clampGripMat);
    clampSleeve.position.y = -0.22;
    clampGroup.add(clampSleeve);

    // Curved CT clamp jaws at top
    const jawLeft = new THREE.Mesh(new THREE.TorusGeometry(0.18, 0.042, 10, 20, Math.PI), clampJawMat);
    jawLeft.position.set(0, 0.56, 0);
    jawLeft.rotation.z = Math.PI / 2;
    clampGroup.add(jawLeft);
    const jawRight = new THREE.Mesh(new THREE.TorusGeometry(0.18, 0.042, 10, 20, Math.PI), clampJawMat);
    jawRight.position.set(0, 0.56, 0);
    jawRight.rotation.z = -Math.PI / 2;
    clampGroup.add(jawRight);

    // Live LCD screen canvas texture on clamp ammeter
    const lcdCanvas = document.createElement('canvas');
    lcdCanvas.width = 256;
    lcdCanvas.height = 168;
    paintClampLcd(lcdCanvas, 'L1', 0, 'off');
    const lcdTex = new THREE.CanvasTexture(lcdCanvas);
    lcdTex.colorSpace = THREE.SRGBColorSpace;
    const lcdScreen = registerClickable(
      new THREE.Mesh(
        new THREE.PlaneGeometry(0.38, 0.25),
        new THREE.MeshStandardMaterial({
          map: lcdTex,
          emissiveMap: lcdTex,
          emissive: 0xffffff,
          emissiveIntensity: 0.55,
          roughness: 0.2,
        })
      ),
      'clamp'
    );
    lcdScreen.position.set(0, 0.16, 0.095);
    clampGroup.add(lcdScreen);

    // Animated selection halo ring highlighting inspected component
    const selectionRingMat = new THREE.MeshBasicMaterial({
      color: 0x38bdf8,
      transparent: true,
      opacity: 0.85,
      side: THREE.DoubleSide,
    });
    const selectionRing = new THREE.Mesh(new THREE.RingGeometry(0.36, 0.44, 32), selectionRingMat);
    scene.add(selectionRing);

    const componentFocusPositions: Record<ComponentId, THREE.Vector3> = {
      mccb: new THREE.Vector3(-2.61, floorY + 2.34, 0.06),
      contactor: new THREE.Vector3(-1.73, floorY + 2.34, 0.06),
      overload: new THREE.Vector3(-1.73, floorY + 1.32, 0.06),
      terminals: new THREE.Vector3(-2.59, floorY + 1.15, -0.02),
      estop: new THREE.Vector3(-0.68, floorY + 1.72, 0.16),
      motor: new THREE.Vector3(1.78, floorY + 0.9, 0.52),
      clamp: new THREE.Vector3(-1.3, floorY + 1.35, 0.55),
    };

    const clampTargetPositions: Record<ClampBranch, THREE.Vector3> = {
      L1: new THREE.Vector3(-1.3, floorY + 1.55, -0.05),
      L2: new THREE.Vector3(-1.22, floorY + 1.55, 0.06),
      L3: new THREE.Vector3(-1.14, floorY + 1.55, 0.17),
      feeder: new THREE.Vector3(1.1, floorY + 2.78, 0.12),
    };

    // Attach shared CHẠM Studio (PMREM, ACES, Bloom, GTAO, ResizeObserver, Quality toggle, Disposal)
    const studio = createLabStudio(scene, renderer, camera, container, 'automotive');
    // Keep tiled industrial studio floor (index 0) & hide automotive-only tool chest / car props
    const envGroup = scene.getObjectByName('studio-environment');
    if (envGroup) {
      envGroup.children.forEach((child, idx) => {
        if (idx > 0) child.visible = false;
      });
    }

    // Pointer / Orbit / Pinch / Raycast Interaction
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
        const compId = hits[0].object.userData.componentId as ComponentId | undefined;
        if (compId) handleSelect3DRef.current(compId);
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
      if (isDragging && dragDistance < 6) {
        tryPickComponent(e.clientX, e.clientY);
      }
      isDragging = false;
    };
    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      targetOrbitRef.current.radius = Math.max(4.2, Math.min(16.5, targetOrbitRef.current.radius + e.deltaY * 0.01));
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
        targetOrbitRef.current.radius = Math.max(4.2, Math.min(16.5, targetOrbitRef.current.radius + delta * 0.02));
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
    let flowPhase = 0;
    let beltPhase = 0;
    let lastLcdKey = '';
    const startClock = performance.now();

    const animate = () => {
      animId = requestAnimationFrame(animate);
      if (document.hidden) return;

      const t = (performance.now() - startClock) * 0.001;
      const live = liveRef.current;

      // Smooth camera orbit interpolation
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

      // 1. MCCB handle & indicator
      const targetLeverRot = live.mccbTripped ? 0 : live.mccbClosed ? -0.58 : 0.58;
      mccbLeverPivot.rotation.x += (targetLeverRot - mccbLeverPivot.rotation.x) * 0.18;
      if (live.mccbTripped) {
        mccbStatusMat.color.setHex(0xef4444);
        mccbStatusMat.emissive.setHex(0xef4444);
        mccbStatusMat.emissiveIntensity = 1.6 + Math.sin(t * 8) * 0.6;
      } else if (live.mccbClosed) {
        mccbStatusMat.color.setHex(0x10b981);
        mccbStatusMat.emissive.setHex(0x10b981);
        mccbStatusMat.emissiveIntensity = 1.4;
      } else {
        mccbStatusMat.color.setHex(0x64748b);
        mccbStatusMat.emissive.setHex(0x334155);
        mccbStatusMat.emissiveIntensity = 0.2;
      }

      // 2. Contactor plunger & coil LED
      const targetPlungerZ = live.contactorClosed && live.mccbClosed && !live.estopActive && !live.overloadTripped ? 0.14 : 0.2;
      contactorPlunger.position.z += (targetPlungerZ - contactorPlunger.position.z) * 0.22;
      contactorLedMat.emissiveIntensity = live.motorRunning ? 2.2 : 0;

      // 3. Overload dial angle & Trip LED
      const targetDialAngle = live.overloadSetting === 10 ? 0.85 : live.overloadSetting === 14 ? 0 : -0.85;
      overloadDialPivot.rotation.z += (targetDialAngle - overloadDialPivot.rotation.z) * 0.16;
      olTripLedMat.emissiveIntensity = live.overloadTripped ? 2.5 + Math.sin(t * 10) * 1.1 : 0;

      // 4. E-STOP depression
      const targetEstopX = live.estopActive ? 0.14 : 0.21;
      estopMushroom.position.x += (targetEstopX - estopMushroom.position.x) * 0.2;
      estopCapMat.emissiveIntensity = live.estopActive ? 1.8 + Math.sin(t * 7) * 0.6 : 0.12;

      // 5. Tower stack light
      const flash = 0.5 + 0.5 * Math.sin(t * 9);
      greenLampMat.emissiveIntensity = live.towerState === 'green' ? 2.4 : 0.08;
      amberLampMat.emissiveIntensity = live.towerState === 'amber' ? 2.0 : 0.08;
      redLampMat.emissiveIntensity = live.towerState === 'red' ? 1.5 + flash * 2.4 : 0.08;
      if (live.towerState === 'red') {
        towerBeaconLight.color.setHex(0xef4444);
        towerBeaconLight.intensity = 1.4 + flash * 2.2;
      } else if (live.towerState === 'green') {
        towerBeaconLight.color.setHex(0x10b981);
        towerBeaconLight.intensity = 1.5;
      } else {
        towerBeaconLight.color.setHex(0xf59e0b);
        towerBeaconLight.intensity = 0.9;
      }

      // 6. Live 3-phase current pulses along feeder cables
      if (live.motorRunning && !studio.reducedMotion) {
        const speedMult = Math.min(2.6, Math.max(0.6, live.maxCurrent / 11.8));
        flowPhase = (flowPhase + 0.0065 * speedMult) % 1;
        for (let p = 0; p < 3; p++) {
          const isOpenL2 = live.activeFault === 'open_phase_l2' && p === 1;
          const isHigh = live.maxCurrent > 15;
          pulseMaterials[p].emissive.setHex(isHigh ? 0xff4500 : phaseColors[p]);
          pulseMaterials[p].emissiveIntensity = isHigh ? 3.8 : 2.6;
          for (let i = 0; i < 8; i++) {
            const entry = phasePulseMeshes[p * 8 + i];
            if (isOpenL2) {
              entry.mesh.visible = false;
            } else {
              const u = (flowPhase + entry.offset) % 1;
              entry.mesh.position.copy(phaseCurves[p].getPointAt(u));
              entry.mesh.visible = true;
            }
          }
        }
      } else {
        phasePulseMeshes.forEach((e) => {
          e.mesh.visible = false;
        });
      }

      // 7. Motor shaft, conveyor belt, crates, jam hazard & thermal glow
      jamGroup.visible = live.activeFault === 'conveyor_jam';
      if (live.motorRunning && !studio.reducedMotion) {
        const spinRate = 0.16 * live.beltSpeedRatio;
        shaftGroup.rotation.x += spinRate;
        rollers.forEach((r) => {
          r.rotation.x += spinRate * 0.7;
        });
        beltPhase = (beltPhase + 0.0055 * live.beltSpeedRatio) % 1;
        beltSlats.forEach((s) => {
          const u = (beltPhase + s.offset) % 1;
          s.mesh.position.z = -1.48 + u * 2.96;
        });
        crates.forEach((c) => {
          const u = (beltPhase + c.offset) % 1;
          c.group.position.z = -1.2 + u * 2.4;
        });
      }

      // Motor vibration & thermal orange sheen during jam/overheat
      const overheatRatio = Math.max(0, Math.min(1, (live.motorTempC - 52) / 48));
      motorBlueMat.emissive.setHex(0xea580c);
      motorBlueMat.emissiveIntensity = overheatRatio * 1.45;
      (motorHeatHalo.material as THREE.SpriteMaterial).opacity = overheatRatio * 0.75;
      if (live.motorRunning && live.activeFault !== 'none' && !studio.reducedMotion) {
        motorBodyGroup.position.x = Math.sin(t * 48) * 0.018;
        motorBodyGroup.position.y = Math.cos(t * 53) * 0.014;
      } else {
        motorBodyGroup.position.set(0, 0, 0);
      }

      // 8. Smoothly position Clamp Ammeter onto selected branch & update LCD texture only when changed
      const clampTarget = clampTargetPositions[live.clampBranch];
      clampGroup.position.lerp(clampTarget, 0.12);
      clampGroup.lookAt(camera.position.x, clampGroup.position.y, camera.position.z);

      const lcdStatus: 'ok' | 'warn' | 'trip' | 'off' =
        live.overloadTripped || live.mccbTripped || live.estopActive
          ? 'trip'
          : live.motorRunning && (live.activeFault !== 'none' || live.maxCurrent > live.overloadSetting)
            ? 'warn'
            : live.motorRunning
              ? 'ok'
              : 'off';
      const lcdKey = `${live.clampBranch}:${live.clampReading.toFixed(1)}:${lcdStatus}`;
      if (lcdKey !== lastLcdKey) {
        paintClampLcd(lcdCanvas, live.clampBranch, live.clampReading, lcdStatus);
        lcdTex.needsUpdate = true;
        lastLcdKey = lcdKey;
      }

      // 9. Selection highlight ring tracks inspected component
      const focusPos =
        live.selectedComponent === 'clamp'
          ? clampGroup.position
          : componentFocusPositions[live.selectedComponent];
      selectionRing.position.lerp(focusPos, 0.18);
      selectionRing.lookAt(camera.position);
      const ringScale = 0.92 + Math.sin(t * 4.2) * 0.08;
      selectionRing.scale.setScalar(ringScale);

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
      decalTex.dispose();
      lcdTex.dispose();
      heatTex.dispose();
      studio.dispose();
      renderer.dispose();
    };
  }, [webglUnavailable, sceneEpoch]);

  // Action handlers
  const handleSelectClampBranch = (branch: ClampBranch) => {
    setClampBranch(branch);
    setSelectedComponent('clamp');
    if (!schematicInspected) setSchematicInspected(true);
    setMeasuredBranches((prev) => (prev.includes(branch) ? prev : [...prev, branch]));
    setStatusNotice({
      tone: 'info',
      text: vi
        ? `Đã kẹp ampe kìm vào nhánh ${branch === 'feeder' ? 'Cáp tổng động cơ' : `Pha ${branch}`} — quan sát giá trị dòng (A) trên màn hình 3D.`
        : `Clamped ammeter onto ${branch === 'feeder' ? 'Motor Feeder' : `Phase ${branch}`} — inspect live current (A) on the 3D LCD.`,
    });
  };

  const handleToggleMccb = () => {
    if (!schematicInspected) setSchematicInspected(true);
    setSelectedComponent('mccb');
    if (estopActive) {
      setStatusNotice({
        tone: 'warning',
        text: vi
          ? 'Nút dừng khẩn cấp E-STOP đang nhấn! Hãy nhả E-STOP trước khi đóng nguồn MCCB.'
          : 'E-STOP is latched! Release the Emergency Stop button before closing the main MCCB.',
      });
      return;
    }
    if (mccbTripped) {
      setMccbTripped(false);
      setMccbClosed(false);
      setStatusNotice({
        tone: 'info',
        text: vi
          ? 'Đã đưa cần MCCB về vị trí OFF (Reset Trip). Kiểm tra cấu hình & sự cố trước khi đóng lại.'
          : 'Reset MCCB handle to OFF. Verify protection settings and clear faults before re-closing.',
      });
      return;
    }
    const next = !mccbClosed;
    setMccbClosed(next);
    if (!next) {
      setContactorClosed(false);
      setStatusNotice({
        tone: 'info',
        text: vi
          ? 'Đã ngắt MCCB nguồn chính — tủ đã cô lập năng lượng (an toàn để bảo trì mô phỏng).'
          : 'Main MCCB opened — branch isolated (safe for simulated maintenance).',
      });
    } else {
      setStatusNotice({
        tone: 'info',
        text: vi
          ? `Đã đóng MCCB (${mccbRating} A). Có thể bấm khởi động Contactor K1 để cấp điện cho động cơ băng tải.`
          : `Main MCCB (${mccbRating} A) closed. You can now energize Contactor K1 to start the conveyor motor.`,
      });
    }
  };

  const handleToggleContactor = () => {
    if (!schematicInspected) setSchematicInspected(true);
    setSelectedComponent('contactor');
    if (estopActive) {
      setStatusNotice({
        tone: 'danger',
        text: vi
          ? 'Khóa liên động an toàn: E-STOP đang kích hoạt nên cuộn hút K1 không thể đóng!'
          : 'Safety interlock: E-STOP is active, preventing Contactor K1 coil from energizing!',
      });
      return;
    }
    if (!mccbClosed || mccbTripped) {
      setStatusNotice({
        tone: 'warning',
        text: vi
          ? 'Chưa có nguồn lực! Phải đóng Aptomat tổng MCCB trước khi khởi động Contactor K1.'
          : 'No main power! Close the main MCCB breaker before starting Contactor K1.',
      });
      return;
    }
    if (overloadTripped) {
      setStatusNotice({
        tone: 'danger',
        text: vi
          ? 'Rơ-le nhiệt OL1 đang ở trạng thái TRIP! Hãy xử lý sự cố và bấm Reset OL1 trước khi chạy lại.'
          : 'Thermal Overload OL1 is TRIPPED! Resolve the fault and press Reset OL1 before restarting.',
      });
      return;
    }
    const next = !contactorClosed;
    setContactorClosed(next);
    if (next) {
      if (metrics.isRecommendedProtection && activeFault === 'none') {
        setStatusNotice({
          tone: 'success',
          text: vi
            ? 'Động cơ băng tải vận hành ổn định ở dòng ~11.8 A (MCCB 25 A, OL1 14 A)! Đèn tháp XANH sáng.'
            : 'Conveyor motor running smoothly at ~11.8 A (MCCB 25 A, OL1 14 A)! Green tower beacon lit.',
        });
      } else {
        setStatusNotice({
          tone: 'warning',
          text: vi
            ? 'Động cơ đã chạy — hãy dùng ampe kìm kiểm tra dòng điện và xem cảnh báo cấu hình bảo vệ!'
            : 'Motor energized — measure currents with the clamp meter and inspect protection warnings!',
        });
      }
    } else {
      setStatusNotice({
        tone: 'info',
        text: vi ? 'Đã dừng Contactor K1 — động cơ băng tải dừng êm.' : 'Contactor K1 de-energized — conveyor stopped.',
      });
    }
  };

  const handleToggleEstop = () => {
    setSelectedComponent('estop');
    const next = !estopActive;
    setEstopActive(next);
    if (next) {
      setContactorClosed(false);
      setStatusNotice({
        tone: 'danger',
        text: vi
          ? 'ĐÃ NHẤN E-STOP KHẨN CẤP! Mạch điều khiển K1 ngắt ngay lập tức để bảo vệ người và thiết bị.'
          : 'EMERGENCY STOP ENGAGED! Control circuit dropped out immediately to protect personnel and machinery.',
      });
    } else {
      setStatusNotice({
        tone: 'info',
        text: vi
          ? 'Đã xoay nhả nút E-STOP. Hệ thống sẵn sàng kiểm tra và khởi động lại theo đúng trình tự.'
          : 'Released E-STOP mushroom button. System ready for inspection and safe restart sequence.',
      });
    }
  };

  const handleResetOverload = () => {
    setSelectedComponent('overload');
    if (activeFault !== 'none') {
      setStatusNotice({
        tone: 'warning',
        text: vi
          ? 'Cảnh báo: Sự cố trên băng tải/đầu cốt vẫn chưa được khắc phục! Nếu chạy lại, dòng sẽ tiếp tục quá ngưỡng.'
          : 'Warning: The mechanical/phase fault is still active! Restarting will trip the relay again.',
      });
    } else {
      setStatusNotice({
        tone: 'success',
        text: vi
          ? 'Đã Reset rơ-le nhiệt OL1 về trạng thái sẵn sàng! Có thể đóng MCCB và khởi động K1.'
          : 'Thermal Overload OL1 reset! Ready to close MCCB and start Contactor K1.',
      });
    }
    setOverloadTripped(false);
    setThermalLoadPct(0);
  };

  const handleTriggerFault = (fault: FaultMode) => {
    setActiveFault(fault);
    setFaultEncountered(true);
    setFaultResolved(false);
    setRecoveryConfirmed(false);
    if (fault === 'conveyor_jam') {
      setSelectedComponent('motor');
      setStatusNotice({
        tone: 'danger',
        text: vi
          ? 'SỰ CỐ THỰC TẾ: Kẹt tải nặng trên băng tải! Dòng động cơ vọt lên ~23.6 A. Quan sát rơ-le nhiệt OL1 tác động & dùng ampe kìm kiểm tra.'
          : 'ACTIVE FAULT: Heavy mechanical jam on conveyor! Motor current spikes to ~23.6 A. Observe OL1 protection response and measure with the clamp meter.',
      });
    } else if (fault === 'open_phase_l2') {
      setSelectedComponent('terminals');
      setStatusNotice({
        tone: 'danger',
        text: vi
          ? 'SỰ CỐ THỰC TẾ: Lỏng đầu cốt gây mất pha L2! Hãy kẹp ampe kìm qua L1, L2, L3 để phát hiện pha nào = 0.0 A.'
          : 'ACTIVE FAULT: Loose lug caused Open Phase L2! Clamp across L1, L2, and L3 to spot which phase reads 0.0 A.',
      });
    }
  };

  const handleClearFault = () => {
    if (mccbClosed && !mccbTripped && !estopActive) {
      setStatusNotice({
        tone: 'danger',
        text: vi
          ? 'QUY TẮC AN TOÀN MÔ PHỎNG: Không thao tác gỡ kẹt/siết đầu cốt khi MCCB còn đang ĐÓNG! Hãy ngắt MCCB (hoặc nhấn E-STOP) trước.'
          : 'SIMULATED SAFETY RULE: Do NOT service conveyor jam or terminals while MCCB is CLOSED! Open MCCB (or engage E-STOP) first.',
      });
      return;
    }
    const prev = activeFault;
    setActiveFault('none');
    setFaultResolved(true);
    setStatusNotice({
      tone: 'success',
      text:
        prev === 'conveyor_jam'
          ? vi
            ? 'Đã gỡ vật cản kẹt băng tải an toàn khi đã cô lập nguồn! Tiếp theo: Reset OL1 (nếu nhảy), nhả E-STOP, đóng MCCB và khởi động K1.'
            : 'Safely cleared conveyor jam while isolated! Next: Reset OL1 (if tripped), release E-STOP, close MCCB, and start K1.'
          : vi
            ? 'Đã siết lại đầu cốt pha L2 trên cầu đấu an toàn! Tiếp theo: Reset OL1, đóng MCCB và đo lại dòng 3 pha cân bằng.'
            : 'Safely tightened Phase L2 terminal lug! Next: Reset OL1, close MCCB, and verify balanced 3-phase current.',
    });
  };

  const handleConfirmRecovery = () => {
    if (!metrics.isHealthyRun || !step4Done || !step2Done) {
      setStatusNotice({
        tone: 'warning',
        text: vi
          ? 'Chưa đạt điều kiện nghiệm thu: Cần đo ≥2 nhánh bằng ampe kìm, cấu hình MCCB 25 A + OL1 14 A, xử lý xong sự cố và chạy ổn định ở ~11.8 A.'
          : 'Verification criteria not met: Measure ≥2 branches with clamp meter, configure 25 A MCCB + 14 A OL1, clear the fault, and confirm steady ~11.8 A run.',
      });
      return;
    }
    setRecoveryConfirmed(true);
    setStatusNotice({
      tone: 'success',
      text: vi
        ? 'NGHIỆM THU ĐẠT! Tủ điện 3 pha bảo vệ đúng ngưỡng, băng tải vận hành êm ở 11.8 A cân bằng 3 pha. Hãy ghi phản tư bên dưới!'
        : 'COMMISSIONING PASSED! 3-phase cabinet protection verified and conveyor running balanced at 11.8 A. Save your reflection below!',
    });
    if (!webglUnavailable && !completionFiredRef.current && onComplete) {
      completionFiredRef.current = true;
      onComplete({
        labId: 'industrial_electrical',
        completedAt: new Date().toISOString(),
        mode: '3d',
        summary: vi
          ? 'Hoàn thành chẩn đoán tủ điện 3 pha, cấu hình MCCB 25A & OL1 14A và xử lý sự cố băng tải.'
          : 'Completed 3-phase control cabinet setup (25A MCCB, 14A OL1), clamp metering, and fault recovery.',
        metrics: {
          mccbRating,
          overloadSetting,
          avgCurrentA: Number(metrics.avgCurrent.toFixed(1)),
          powerKw: metrics.powerKw,
          branchesMeasured: measuredBranches.length,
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
        labId: 'industrial_electrical',
        completedAt: new Date().toISOString(),
        mode: '3d',
        summary: vi
          ? 'Hoàn thành phòng 3D Điện công nghiệp & Tủ điều khiển kèm phản tư.'
          : 'Completed Industrial Electrical & Control Cabinet 3D Lab with reflection.',
        reflection: reflectionAnswer.trim() || undefined,
        metrics: {
          mccbRating,
          overloadSetting,
          avgCurrentA: Number(metrics.avgCurrent.toFixed(1)),
          recoveryConfirmed,
        },
      });
    }
  };

  const handleResetAll = () => {
    setSchematicInspected(false);
    setMccbRating(16);
    setOverloadSetting(10);
    setMccbClosed(false);
    setMccbTripped(false);
    setContactorClosed(false);
    setOverloadTripped(false);
    setEstopActive(false);
    setActiveFault('none');
    setFaultEncountered(false);
    setFaultResolved(false);
    setThermalLoadPct(0);
    setMotorTempC(32);
    setClampBranch('L1');
    setMeasuredBranches([]);
    setSelectedComponent('mccb');
    setRecoveryConfirmed(false);
    setReflectionSaved(false);
    completionFiredRef.current = false;
    applyCameraPreset('overview');
    setStatusNotice({
      tone: 'info',
      text: vi
        ? 'Đã đặt lại toàn bộ tủ điện & băng tải về trạng thái ban đầu.'
        : 'Reset control cabinet, conveyor, and clamp ammeter to initial state.',
    });
  };

  const workflowSteps = [
    { id: 1, done: step1Done, label: vi ? '1. Đọc sơ đồ' : '1. Schematic' },
    { id: 2, done: step2Done, label: vi ? '2. Đo ampe kìm' : '2. Clamp Meter' },
    { id: 3, done: step3Done, label: vi ? '3. Cấu hình bảo vệ' : '3. Protection' },
    { id: 4, done: step4Done, label: vi ? '4. Xử lý sự cố' : '4. Fault Fix' },
    { id: 5, done: step5Done, label: vi ? '5. Nghiệm thu' : '5. Verified' },
  ];

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={vi ? 'Phòng 3D Điện công nghiệp và Tủ điều khiển' : 'Industrial Electrical 3D Lab'}
      className="lab-backdrop fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4 overflow-y-auto"
    >
      <div
        className="lab-session rounded-3xl max-w-6xl w-full flex flex-col overflow-hidden my-auto max-h-[96dvh] text-slate-100"
        style={{ '--lab-accent': '#f59e0b' } as React.CSSProperties}
      >
        <LabToolbar name="INDUSTRIAL CONTROL CABINET" onClose={onClose} />

        {/* Header */}
        <div className="flex flex-wrap items-center justify-between gap-2 px-4 sm:px-5 py-3 border-b border-amber-500/20 bg-slate-950/75">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-10 h-10 rounded-2xl bg-amber-500/20 text-amber-300 flex items-center justify-center border border-amber-400/40 shrink-0">
              <Zap className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <span className="text-[10px] sm:text-[11px] font-bold text-amber-300 uppercase tracking-wider block">
                {vi ? 'ĐIỆN CÔNG NGHIỆP & TỦ ĐIỀU KHIỂN' : 'INDUSTRIAL ELECTRICAL & CONTROL'}
              </span>
              <h2 className="text-sm sm:text-lg font-bold text-white truncate">
                {vi
                  ? 'Tủ điều khiển 3 pha · Bảo vệ & Chẩn đoán động cơ băng tải'
                  : '3-Phase Control Cabinet · Motor Protection & Conveyor Diagnostics'}
              </h2>
            </div>
          </div>

          <div className="flex items-center gap-1.5 sm:gap-2">
            {!webglUnavailable && (
              <div className="hidden md:flex items-center gap-1 bg-slate-900/90 p-1 rounded-xl border border-amber-500/25 text-[11px]">
                {(
                  [
                    ['overview', vi ? 'Toàn cảnh' : 'Overview'],
                    ['cabinet', vi ? 'Trong tủ điện' : 'Cabinet'],
                    ['motor', vi ? 'Động cơ' : 'Motor'],
                    ['clamp', vi ? 'Ampe kìm' : 'Clamp'],
                  ] as const
                ).map(([id, label]) => (
                  <button
                    key={id}
                    type="button"
                    onClick={() => applyCameraPreset(id)}
                    className={`px-2.5 py-1 rounded-lg font-semibold transition ${
                      cameraPreset === id
                        ? 'bg-amber-500 text-slate-950'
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

        {/* Educational Safety & Assumptions Banner */}
        <div className="px-4 sm:px-5 py-2 bg-amber-950/35 border-b border-amber-500/20 flex flex-wrap items-center justify-between gap-2 text-[11px] text-amber-100/90">
          <span className="flex items-center gap-1.5">
            <ShieldAlert className="w-3.5 h-3.5 text-amber-400 shrink-0" />
            <strong>{vi ? 'An toàn:' : 'Safety:'}</strong>{' '}
            {vi
              ? 'Mô hình giáo dục mô phỏng — KHÔNG phải hướng dẫn sửa chữa điện thực tế hay tiếp cận thiết bị đang mang điện.'
              : 'Educational simulation only — NOT real electrical repair instructions or authorization to approach live switchgear.'}
          </span>
          <span className="text-slate-300 font-mono text-[10px]">
            {vi
              ? 'Giả định: 400V 3~ · 5.5 kW · cos φ = 0.85 · I_đm ≈ 11.8 A'
              : 'Assumed: 400V 3~ · 5.5 kW · cos φ = 0.85 · I_rated ≈ 11.8 A'}
          </span>
        </div>

        {/* Main Workspace Grid */}
        <div className="flex-1 grid grid-cols-1 lg:grid-cols-12 min-h-0 overflow-y-auto">
          {/* Left 7 Cols: 3D Viewport or Accessible Non-3D Fallback */}
          <div className="lg:col-span-7 flex flex-col bg-slate-950 relative border-b lg:border-b-0 lg:border-r border-slate-800">
            {webglUnavailable ? (
              <div className="flex-1 p-5 flex flex-col justify-between gap-4 bg-slate-950">
                <div role="alert" className="p-3.5 rounded-2xl bg-amber-950/60 border border-amber-500/40 text-xs text-amber-100 space-y-1">
                  <div className="font-bold flex items-center gap-1.5 text-amber-300">
                    <AlertTriangle className="w-4 h-4 shrink-0" />
                    <span>
                      {vi
                        ? 'Chế độ thay thế không có đồ họa 3D (WebGL không khả dụng)'
                        : 'Accessible Non-3D Fallback Mode (WebGL Unavailable)'}
                    </span>
                  </div>
                  <p className="text-amber-100/85">
                    {vi
                      ? 'Bạn vẫn có thể đọc sơ đồ một sợi, điều chỉnh cấu hình bảo vệ và thử tình huống sự cố bên phải. Lưu ý: chế độ này KHÔNG đánh dấu hoàn thành phòng thí nghiệm 3D.'
                      : 'You can inspect the schematic, test protection settings, and practice fault workflows on the right. Note: this mode does NOT mark the 3D lab as completed.'}
                  </p>
                </div>

                {/* Accessible SVG Single-Line Schematic */}
                <div className="rounded-2xl border border-slate-800 bg-slate-900/90 p-4 space-y-3">
                  <div className="text-xs font-bold text-amber-300 uppercase tracking-wider">
                    {vi ? 'Sơ đồ nguyên lý mạch lực 3 pha (400V 3~)' : '3-Phase Power Single-Line Schematic (400V 3~)'}
                  </div>
                  <svg viewBox="0 0 640 160" className="w-full h-auto" role="img" aria-label="3-phase motor schematic">
                    <line x1="25" y1="80" x2="615" y2="80" stroke={metrics.motorRunning ? '#f59e0b' : '#475569'} strokeWidth="4" />
                    {/* Source */}
                    <rect x="20" y="50" width="90" height="60" rx="10" fill="#0f172a" stroke="#38bdf8" strokeWidth="2" />
                    <text x="65" y="76" textAnchor="middle" fill="#e0f2fe" fontSize="13" fontWeight="bold">400V 3~</text>
                    <text x="65" y="96" textAnchor="middle" fill="#94a3b8" fontSize="10">L1·L2·L3</text>
                    {/* MCCB */}
                    <rect x="145" y="48" width="105" height="64" rx="10" fill="#1e293b" stroke={mccbTripped ? '#ef4444' : mccbClosed ? '#10b981' : '#94a3b8'} strokeWidth="2.5" />
                    <text x="197" y="74" textAnchor="middle" fill="#ffffff" fontSize="12" fontWeight="bold">MCCB {mccbRating}A</text>
                    <text x="197" y="95" textAnchor="middle" fill={mccbTripped ? '#fca5a5' : mccbClosed ? '#6ee7b7' : '#cbd5e1'} fontSize="11">
                      {mccbTripped ? 'TRIP' : mccbClosed ? 'ON' : 'OFF'}
                    </text>
                    {/* K1 */}
                    <rect x="285" y="48" width="95" height="64" rx="10" fill="#1e293b" stroke={metrics.motorRunning ? '#10b981' : '#64748b'} strokeWidth="2.5" />
                    <text x="332" y="74" textAnchor="middle" fill="#ffffff" fontSize="12" fontWeight="bold">K1</text>
                    <text x="332" y="95" textAnchor="middle" fill="#cbd5e1" fontSize="11">
                      {contactorClosed && metrics.powerAvailable && !overloadTripped ? 'CLOSED' : 'OPEN'}
                    </text>
                    {/* OL1 */}
                    <rect x="412" y="48" width="95" height="64" rx="10" fill="#1e293b" stroke={overloadTripped ? '#ef4444' : '#38bdf8'} strokeWidth="2.5" />
                    <text x="459" y="74" textAnchor="middle" fill="#ffffff" fontSize="12" fontWeight="bold">OL1 {overloadSetting}A</text>
                    <text x="459" y="95" textAnchor="middle" fill={overloadTripped ? '#fca5a5' : '#7dd3fc'} fontSize="11">
                      {overloadTripped ? 'TRIPPED' : `${thermalLoadPct}%`}
                    </text>
                    {/* Motor */}
                    <circle cx="570" cy="80" r="34" fill="#1e3a8a" stroke={activeFault !== 'none' ? '#ef4444' : metrics.motorRunning ? '#34d399' : '#64748b'} strokeWidth="3" />
                    <text x="570" y="76" textAnchor="middle" fill="#ffffff" fontSize="14" fontWeight="bold">M 3~</text>
                    <text x="570" y="95" textAnchor="middle" fill="#bae6fd" fontSize="11">{metrics.avgCurrent.toFixed(1)}A</text>
                  </svg>
                  <div className="grid grid-cols-3 gap-2 text-center font-mono text-xs">
                    <div className="p-2 rounded-xl bg-slate-950 border border-slate-800">
                      <span className="text-rose-400">L1:</span> {metrics.phaseCurrents.L1.toFixed(1)} A
                    </div>
                    <div className="p-2 rounded-xl bg-slate-950 border border-slate-800">
                      <span className="text-amber-400">L2:</span> {metrics.phaseCurrents.L2.toFixed(1)} A
                    </div>
                    <div className="p-2 rounded-xl bg-slate-950 border border-slate-800">
                      <span className="text-sky-400">L3:</span> {metrics.phaseCurrents.L3.toFixed(1)} A
                    </div>
                  </div>
                </div>
              </div>
            ) : (
              <div className="lab-viewport flex-1 min-h-[340px] lg:min-h-[450px] relative" ref={mountRef}>
                {/* WebGL context lost recovery overlay */}
                {contextLost && (
                  <div role="alert" className="absolute inset-0 z-20 bg-slate-950/90 flex flex-col items-center justify-center p-6 text-center gap-3">
                    <AlertTriangle className="w-8 h-8 text-amber-400" />
                    <p className="text-sm font-bold text-white">
                      {vi ? 'Kết nối đồ họa 3D tạm thời bị gián đoạn (WebGL Context Lost)' : '3D Graphics Context Temporarily Lost'}
                    </p>
                    <button
                      type="button"
                      onClick={() => {
                        setContextLost(false);
                        setSceneEpoch((n) => n + 1);
                      }}
                      className="px-4 py-2 rounded-xl bg-amber-500 text-slate-950 font-bold text-xs flex items-center gap-1.5"
                    >
                      <RefreshCw className="w-3.5 h-3.5" />
                      {vi ? 'Khôi phục khung 3D' : 'Restore 3D Viewport'}
                    </button>
                  </div>
                )}

                {/* Top HUD Telemetry Overlay */}
                <div className="pointer-events-none absolute top-3 left-3 right-3 flex flex-wrap items-start justify-between gap-2 text-[11px]">
                  <div className="bg-slate-950/80 backdrop-blur-md border border-amber-500/35 rounded-xl px-3 py-2 space-y-0.5">
                    <div className="flex items-center gap-1.5 font-bold">
                      <span
                        className={`w-2.5 h-2.5 rounded-full ${
                          metrics.towerState === 'green'
                            ? 'bg-emerald-400 shadow-[0_0_8px_#34d399]'
                            : metrics.towerState === 'red'
                              ? 'bg-rose-500 animate-pulse shadow-[0_0_8px_#f43f5e]'
                              : 'bg-amber-400'
                        }`}
                      />
                      <span className="text-amber-300">
                        {metrics.motorRunning
                          ? activeFault !== 'none'
                            ? vi
                              ? 'CẢNH BÁO SỰ CỐ TẢI'
                              : 'LOAD FAULT ACTIVE'
                            : vi
                              ? 'ĐỘNG CƠ ĐANG CHẠY'
                              : 'MOTOR RUNNING'
                          : overloadTripped || mccbTripped
                            ? vi
                              ? 'ĐÃ NGẮT BẢO VỆ (TRIP)'
                              : 'PROTECTION TRIPPED'
                            : estopActive
                              ? 'E-STOP ACTIVE'
                              : vi
                                ? 'CHỜ KHỞI ĐỘNG'
                                : 'STANDBY'}
                      </span>
                    </div>
                    <div className="font-mono text-[10px] text-slate-300">
                      L1:{metrics.phaseCurrents.L1.toFixed(1)}A · L2:{metrics.phaseCurrents.L2.toFixed(1)}A · L3:
                      {metrics.phaseCurrents.L3.toFixed(1)}A
                    </div>
                  </div>

                  <div className="bg-slate-950/80 backdrop-blur-md border border-cyan-500/35 rounded-xl px-3 py-2 text-right font-mono text-[10px]">
                    <div className="text-cyan-300 font-bold">
                      {vi ? 'AMPE KÌM' : 'CLAMP'} ({clampBranch.toUpperCase()}):{' '}
                      <span className="text-white text-xs">{metrics.clampReading.toFixed(1)} A</span>
                    </div>
                    <div className="text-slate-300">
                      P: <strong className="text-white">{metrics.powerKw.toFixed(2)} kW</strong> · T_motor:{' '}
                      <strong className={motorTempC > 75 ? 'text-rose-400' : 'text-emerald-300'}>
                        {motorTempC.toFixed(0)}°C
                      </strong>
                    </div>
                  </div>
                </div>

                {/* Mobile Camera Preset Pills & Click Hint */}
                <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between gap-2">
                  <div className="flex md:hidden items-center gap-1 bg-slate-950/85 p-1 rounded-xl border border-amber-500/30 text-[10px]">
                    {(
                      [
                        ['overview', vi ? 'Toàn cảnh' : 'All'],
                        ['cabinet', vi ? 'Tủ điện' : 'Cabinet'],
                        ['motor', vi ? 'Động cơ' : 'Motor'],
                        ['clamp', vi ? 'Ampe kìm' : 'Clamp'],
                      ] as const
                    ).map(([id, label]) => (
                      <button
                        key={id}
                        type="button"
                        onClick={() => applyCameraPreset(id)}
                        className={`px-2 py-1 rounded-lg font-semibold ${
                          cameraPreset === id ? 'bg-amber-500 text-slate-950' : 'text-slate-300'
                        }`}
                      >
                        {label}
                      </button>
                    ))}
                  </div>
                  <div className="hidden sm:flex items-center gap-1.5 bg-slate-950/80 backdrop-blur-md border border-slate-700/80 rounded-xl px-2.5 py-1 text-[10px] text-slate-300 ml-auto">
                    <Eye className="w-3 h-3 text-amber-400" />
                    <span>
                      {vi
                        ? 'Nhấp trực tiếp MCCB, K1, OL1, E-STOP hoặc Động cơ trong khung 3D để kiểm tra'
                        : 'Click MCCB, K1, OL1, E-STOP, or Motor directly in 3D to inspect'}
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

          {/* Right 5 Cols: Interactive Engineering Control Panel */}
          <div className="lg:col-span-5 p-4 space-y-3.5 overflow-y-auto bg-slate-900/85">
            {/* Live Diagnostic Feedback Box */}
            <div
              role="status"
              className={`p-3 rounded-2xl border text-xs leading-relaxed flex items-start gap-2 ${
                statusNotice.tone === 'danger'
                  ? 'bg-rose-950/75 border-rose-500/50 text-rose-100'
                  : statusNotice.tone === 'warning'
                    ? 'bg-amber-950/70 border-amber-500/45 text-amber-100'
                    : statusNotice.tone === 'success'
                      ? 'bg-emerald-950/70 border-emerald-500/45 text-emerald-100'
                      : 'bg-slate-950/85 border-cyan-500/30 text-slate-200'
              }`}
            >
              {statusNotice.tone === 'danger' || statusNotice.tone === 'warning' ? (
                <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5 text-amber-400" />
              ) : statusNotice.tone === 'success' ? (
                <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5 text-emerald-400" />
              ) : (
                <Info className="w-4 h-4 shrink-0 mt-0.5 text-cyan-400" />
              )}
              <span>{statusNotice.text}</span>
            </div>

            {/* Step 1: Work Order & Simple Single-Line Schematic */}
            <div className="p-3 rounded-2xl bg-slate-950/80 border border-slate-800 space-y-2 text-xs">
              <div className="flex items-center justify-between gap-2">
                <span className="font-bold text-amber-300 flex items-center gap-1.5">
                  <Activity className="w-3.5 h-3.5" />
                  {vi ? '1. Sơ đồ mạch lực & Dữ kiện tải' : '1. Power Schematic & Load Spec'}
                </span>
                <button
                  type="button"
                  onClick={() => {
                    setSchematicInspected(true);
                    applyCameraPreset('cabinet');
                    setStatusNotice({
                      tone: 'info',
                      text: vi
                        ? 'Đã đối chiếu sơ đồ 400V 3~ → MCCB → K1 → OL1 → Động cơ 5.5 kW (~11.8 A). Tiếp theo hãy cấu hình bảo vệ & đo dòng!'
                        : 'Reviewed 400V 3~ → MCCB → K1 → OL1 → 5.5 kW Motor (~11.8 A). Next, configure protection and measure branch currents!',
                    });
                  }}
                  className={`px-2.5 py-1 rounded-lg text-[11px] font-bold border transition ${
                    schematicInspected
                      ? 'bg-emerald-600/20 border-emerald-500/40 text-emerald-300'
                      : 'bg-amber-500 hover:bg-amber-400 text-slate-950 border-amber-400'
                  }`}
                >
                  {schematicInspected
                    ? vi
                      ? '✓ Đã đọc sơ đồ'
                      : '✓ Inspected'
                    : vi
                      ? 'Mở & xác nhận sơ đồ'
                      : 'Inspect Schematic'}
                </button>
              </div>
              <div className="font-mono text-[10px] px-2.5 py-1.5 rounded-xl bg-slate-900 text-cyan-200 border border-slate-800 flex items-center justify-between">
                <span>400V 3~ → MCCB → K1 → OL1 → M (5.5 kW)</span>
                <span className="text-amber-300">I_đm ≈ 11.8 A</span>
              </div>
            </div>

            {/* Step 2: Simulated Clamp Ammeter Branch Selector */}
            <div className="p-3 rounded-2xl bg-slate-950/80 border border-cyan-500/25 space-y-2 text-xs">
              <div className="flex items-center justify-between">
                <span className="font-bold text-cyan-300 flex items-center gap-1.5">
                  <Gauge className="w-3.5 h-3.5" />
                  {vi ? '2. Ampe kìm mô phỏng (Chọn nhánh đo)' : '2. Simulated Clamp Ammeter'}
                </span>
                <span className="font-mono font-bold text-white">{metrics.clampReading.toFixed(1)} A</span>
              </div>
              <div className="grid grid-cols-4 gap-1.5">
                {(
                  [
                    ['L1', 'Pha L1'],
                    ['L2', 'Pha L2'],
                    ['L3', 'Pha L3'],
                    ['feeder', vi ? 'Cáp tải' : 'Feeder'],
                  ] as const
                ).map(([b, lbl]) => (
                  <button
                    key={b}
                    type="button"
                    onClick={() => handleSelectClampBranch(b)}
                    className={`py-1.5 px-2 rounded-xl border text-[11px] font-semibold transition ${
                      clampBranch === b
                        ? 'bg-cyan-500/25 border-cyan-400 text-cyan-200'
                        : 'bg-slate-900 border-slate-700 text-slate-300 hover:bg-slate-800'
                    }`}
                  >
                    {lbl}
                    {measuredBranches.includes(b) ? ' ✓' : ''}
                  </button>
                ))}
              </div>
              {metrics.clampWarning && (
                <p className="text-[11px] text-rose-300 font-medium">{metrics.clampWarning}</p>
              )}
            </div>

            {/* Step 3: Protection Settings & Power Switching */}
            <div className="p-3 rounded-2xl bg-slate-950/80 border border-amber-500/25 space-y-3 text-xs">
              <span className="font-bold text-amber-300 flex items-center gap-1.5">
                <Power className="w-3.5 h-3.5" />
                {vi ? '3. Cấu hình bảo vệ & Đóng cắt tủ điện' : '3. Protection Config & Switching'}
              </span>

              {/* MCCB Rating */}
              <div className="space-y-1">
                <div className="flex items-center justify-between text-[11px]">
                  <span className="text-slate-300">{vi ? 'Dòng định mức MCCB 3P:' : '3P MCCB Rated Current:'}</span>
                  <span className="font-mono font-bold text-amber-300">{mccbRating} A</span>
                </div>
                <div className="grid grid-cols-3 gap-1.5">
                  {([16, 25, 40] as const).map((r) => (
                    <button
                      key={r}
                      type="button"
                      onClick={() => {
                        setMccbRating(r);
                        setSelectedComponent('mccb');
                      }}
                      className={`py-1.5 rounded-xl font-mono font-bold border text-xs transition ${
                        mccbRating === r
                          ? 'bg-amber-500 text-slate-950 border-amber-400'
                          : 'bg-slate-900 border-slate-700 text-slate-300 hover:bg-slate-800'
                      }`}
                    >
                      {r} A
                    </button>
                  ))}
                </div>
              </div>

              {/* Overload Relay Threshold */}
              <div className="space-y-1">
                <div className="flex items-center justify-between text-[11px]">
                  <span className="text-slate-300">{vi ? 'Ngưỡng rơ-le nhiệt OL1:' : 'Overload Relay OL1 Trip:'}</span>
                  <span className="font-mono font-bold text-cyan-300">{overloadSetting} A</span>
                </div>
                <div className="grid grid-cols-3 gap-1.5">
                  {([10, 14, 26] as const).map((s) => (
                    <button
                      key={s}
                      type="button"
                      onClick={() => {
                        setOverloadSetting(s);
                        setSelectedComponent('overload');
                      }}
                      className={`py-1.5 rounded-xl font-mono font-bold border text-xs transition ${
                        overloadSetting === s
                          ? 'bg-cyan-500 text-slate-950 border-cyan-400'
                          : 'bg-slate-900 border-slate-700 text-slate-300 hover:bg-slate-800'
                      }`}
                    >
                      {s} A
                    </button>
                  ))}
                </div>
              </div>

              {/* Config warning pills */}
              {metrics.configIssues.length > 0 && (
                <div className="space-y-1">
                  {metrics.configIssues.map((issue) => (
                    <div
                      key={issue.code}
                      className="text-[11px] px-2.5 py-1.5 rounded-xl bg-amber-950/60 border border-amber-500/35 text-amber-200"
                    >
                      • {vi ? issue.vi : issue.en}
                    </div>
                  ))}
                </div>
              )}

              {/* Thermal accumulator bar */}
              <div className="space-y-1">
                <div className="flex items-center justify-between text-[10px] text-slate-400">
                  <span>{vi ? 'Tích lũy nhiệt rơ-le OL1' : 'OL1 Thermal Memory'}</span>
                  <span className="font-mono">{thermalLoadPct}%</span>
                </div>
                <div className="h-2 rounded-full bg-slate-800 overflow-hidden">
                  <div
                    className={`h-full transition-all duration-300 ${
                      thermalLoadPct >= 75
                        ? 'bg-rose-500'
                        : thermalLoadPct >= 45
                          ? 'bg-amber-400'
                          : 'bg-emerald-400'
                    }`}
                    style={{ width: `${Math.min(100, thermalLoadPct)}%` }}
                  />
                </div>
              </div>

              {/* Switching Controls */}
              <div className="grid grid-cols-2 gap-2 pt-0.5">
                <button
                  type="button"
                  onClick={handleToggleMccb}
                  className={`py-2 px-2.5 rounded-xl font-bold text-xs border transition ${
                    mccbTripped
                      ? 'bg-rose-600/30 border-rose-400 text-rose-200 hover:bg-rose-600/45'
                      : mccbClosed
                        ? 'bg-emerald-600 hover:bg-emerald-500 border-emerald-400 text-white'
                        : 'bg-slate-800 hover:bg-slate-700 border-slate-600 text-slate-200'
                  }`}
                >
                  {mccbTripped
                    ? vi
                      ? 'MCCB: ĐÃ TRIP (Reset)'
                      : 'MCCB: TRIPPED (Reset)'
                    : mccbClosed
                      ? vi
                        ? 'MCCB: ĐANG ĐÓNG'
                        : 'MCCB: ON'
                      : vi
                        ? 'Đóng MCCB Chính'
                        : 'Close Main MCCB'}
                </button>

                <button
                  type="button"
                  onClick={handleToggleContactor}
                  className={`py-2 px-2.5 rounded-xl font-bold text-xs border transition ${
                    metrics.motorRunning
                      ? 'bg-cyan-600 hover:bg-cyan-500 border-cyan-400 text-white'
                      : 'bg-slate-800 hover:bg-slate-700 border-slate-600 text-slate-200'
                  }`}
                >
                  {metrics.motorRunning
                    ? vi
                      ? 'Dừng K1 (Stop)'
                      : 'Stop K1'
                    : vi
                      ? 'Chạy K1 (Start)'
                      : 'Start K1'}
                </button>

                <button
                  type="button"
                  onClick={handleToggleEstop}
                  className={`py-2 px-2.5 rounded-xl font-bold text-xs border transition ${
                    estopActive
                      ? 'bg-rose-600 hover:bg-rose-500 border-rose-300 text-white'
                      : 'bg-rose-950/60 hover:bg-rose-900/70 border-rose-500/40 text-rose-200'
                  }`}
                >
                  {estopActive
                    ? vi
                      ? 'Nhả nút E-STOP'
                      : 'Release E-STOP'
                    : vi
                      ? 'Dừng khẩn E-STOP'
                      : 'Hit E-STOP'}
                </button>

                <button
                  type="button"
                  onClick={handleResetOverload}
                  disabled={!overloadTripped}
                  className="py-2 px-2.5 rounded-xl font-bold text-xs border transition bg-blue-600 hover:bg-blue-500 border-blue-400 text-white disabled:opacity-40 disabled:cursor-not-allowed"
                >
                  {vi ? 'Reset Rơ-le OL1' : 'Reset Relay OL1'}
                </button>
              </div>
            </div>

            {/* Step 4: Fault Troubleshooting & Recovery Verification */}
            <div className="p-3 rounded-2xl bg-slate-950/80 border border-rose-500/25 space-y-2.5 text-xs">
              <div className="flex items-center justify-between">
                <span className="font-bold text-rose-300 flex items-center gap-1.5">
                  <Wrench className="w-3.5 h-3.5" />
                  {vi ? '4. Kịch bản sự cố & Phục hồi hệ thống' : '4. Fault Scenario & Recovery'}
                </span>
                {activeFault !== 'none' && (
                  <span className="px-2 py-0.5 rounded-full bg-rose-500/20 text-rose-300 border border-rose-500/40 text-[10px] font-bold">
                    {activeFault === 'conveyor_jam'
                      ? vi
                        ? 'Kẹt băng tải'
                        : 'Conveyor Jam'
                      : vi
                        ? 'Mất pha L2'
                        : 'Open Phase L2'}
                  </span>
                )}
              </div>

              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => handleTriggerFault('conveyor_jam')}
                  className="py-2 px-2.5 rounded-xl bg-rose-950/70 hover:bg-rose-900/70 border border-rose-500/40 text-rose-200 font-semibold text-[11px]"
                >
                  {vi ? '⚡ Tạo lỗi: Kẹt băng tải' : '⚡ Fault: Conveyor Jam'}
                </button>
                <button
                  type="button"
                  onClick={() => handleTriggerFault('open_phase_l2')}
                  className="py-2 px-2.5 rounded-xl bg-amber-950/70 hover:bg-amber-900/70 border border-amber-500/40 text-amber-200 font-semibold text-[11px]"
                >
                  {vi ? '⚡ Tạo lỗi: Mất pha L2' : '⚡ Fault: Open Phase L2'}
                </button>
              </div>

              {activeFault !== 'none' && (
                <button
                  type="button"
                  onClick={handleClearFault}
                  className="w-full py-2 px-3 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-black text-xs flex items-center justify-center gap-1.5"
                >
                  <Wrench className="w-3.5 h-3.5" />
                  {activeFault === 'conveyor_jam'
                    ? vi
                      ? 'Gỡ kẹt băng tải (cần ngắt MCCB trước)'
                      : 'Clear Conveyor Jam (isolate MCCB first)'
                    : vi
                      ? 'Siết lại đầu cốt pha L2 (cần ngắt MCCB trước)'
                      : 'Tighten Phase L2 Lug (isolate MCCB first)'}
                </button>
              )}

              <button
                type="button"
                onClick={handleConfirmRecovery}
                className={`w-full py-2.5 px-3 rounded-xl font-bold text-xs flex items-center justify-center gap-1.5 transition ${
                  recoveryConfirmed
                    ? 'bg-emerald-600 text-white'
                    : 'bg-emerald-600/25 hover:bg-emerald-600/40 border border-emerald-400/50 text-emerald-200'
                }`}
              >
                <ShieldCheck className="w-4 h-4" />
                <span>
                  {recoveryConfirmed
                    ? vi
                      ? '✓ Đã nghiệm thu phục hồi hệ thống'
                      : '✓ System Recovery Verified'
                    : vi
                      ? '5. Xác nhận nghiệm thu phục hồi'
                      : '5. Verify System Recovery'}
                </span>
              </button>
            </div>

            {/* Step 5: Kolb Reflection */}
            <details className="lab-help p-3 rounded-2xl bg-slate-950/70 border border-slate-800 text-xs text-slate-300 space-y-2">
              <summary className="font-bold text-amber-300 cursor-pointer">
                <HelpCircle className="w-3.5 h-3.5" />
                {vi ? 'Tổng kết & Phản tư nghề Điện công nghiệp' : 'Summary & Industrial Electrical Reflection'}
              </summary>
              <p className="text-[11px] text-slate-400 leading-relaxed">
                {vi
                  ? 'Kỹ sư & kỹ thuật viên điện công nghiệp không chỉ đấu dây mà phải đọc sơ đồ mạch lực/điều khiển, chọn khí cụ bảo vệ đúng ngưỡng và tuân thủ cô lập nguồn an toàn trước khi bảo trì.'
                  : 'Industrial electrical engineers read schematics, coordinate MCCB and thermal overload thresholds, and strictly verify isolation before servicing machinery.'}
              </p>
              <form onSubmit={handleSaveReflection} className="space-y-2 pt-1">
                <textarea
                  rows={2}
                  value={reflectionAnswer}
                  onChange={(e) => setReflectionAnswer(e.target.value)}
                  placeholder={
                    vi
                      ? 'Em ấn tượng nhất ở bước nào (đọc sơ đồ, đo ampe kìm, chỉnh rơ-le nhiệt hay tìm lỗi)?'
                      : 'Which step engaged you most (schematic reading, clamp metering, relay tuning, or troubleshooting)?'
                  }
                  className="w-full rounded-xl bg-slate-900 border border-slate-700 p-2.5 text-xs text-white focus:outline-none focus:border-amber-400"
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
                    className="px-3 py-1.5 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs font-bold"
                  >
                    {vi ? 'Lưu phản tư' : 'Save Reflection'}
                  </button>
                </div>
              </form>
            </details>

            {/* Quick Camera Hint */}
            {!webglUnavailable && (
              <div className="flex items-center justify-between text-[10px] text-slate-400 px-1">
                <span className="flex items-center gap-1">
                  <Camera className="w-3 h-3 text-amber-400" />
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

export default IndustrialElectricalSimulation3D;
