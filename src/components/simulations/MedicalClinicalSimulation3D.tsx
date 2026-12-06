import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import {
  Activity,
  AlertTriangle,
  Bell,
  CheckCircle2,
  Droplets,
  Info,
  ShieldCheck,
  Stethoscope,
  Wind,
} from 'lucide-react';
import { beveledBox } from './labGeometry';
import { createLabStudio } from './labStudio';
import { LabWorkspaceLayout } from './LabWorkspaceLayout';
import type { LabCameraPreset, LabLegendItem, LabMetricPill, LabStepItem } from './LabWorkspaceLayout';
import { useLanguage } from '../../i18n/LanguageContext';
import type { LabCompletionRecord } from '../../types';

export interface MedicalClinicalSimulation3DProps {
  onClose: () => void;
  onComplete?: (payload?: LabCompletionRecord) => void;
}

type CameraPreset = 'overview' | 'monitor' | 'iv_o2' | 'bed';
type ClinicalPartId = 'monitor' | 'oxygen' | 'iv_pump' | 'bed' | 'call_light';
type AlertOptionId = 'low_spo2' | 'iv_occlusion' | 'high_fever' | 'low_glucose';

function sampleEcg(phase: number): number {
  // Normalized synthetic P-QRS-T cardiac cycle over phase in [0, 1)
  const p = ((phase % 1) + 1) % 1;
  if (p > 0.1 && p < 0.18) return Math.sin(((p - 0.1) / 0.08) * Math.PI) * 0.18; // P wave
  if (p >= 0.24 && p < 0.27) return -0.22; // Q dip
  if (p >= 0.27 && p < 0.31) return Math.sin(((p - 0.27) / 0.04) * Math.PI) * 1.0; // R peak
  if (p >= 0.31 && p < 0.35) return -0.32; // S dip
  if (p >= 0.44 && p < 0.58) return Math.sin(((p - 0.44) / 0.14) * Math.PI) * 0.28; // T wave
  return 0;
}

function paintVitalMonitor(
  canvas: HTMLCanvasElement,
  hr: number,
  spo2: number,
  bpSys: number,
  bpDia: number,
  ivOccluded: boolean,
  o2FlowLpm: number,
  phaseSec: number
) {
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const w = canvas.width;
  const h = canvas.height;
  const hasAlarm = spo2 < 92 || ivOccluded;

  // Dark clinical monitor screen background
  ctx.fillStyle = '#07111a';
  ctx.fillRect(0, 0, w, h);

  // Subtle oscilloscope grid
  ctx.strokeStyle = 'rgba(148, 163, 184, 0.1)';
  ctx.lineWidth = 1;
  for (let gx = 0; gx <= w; gx += 32) {
    ctx.beginPath();
    ctx.moveTo(gx, 0);
    ctx.lineTo(gx, h);
    ctx.stroke();
  }
  for (let gy = 0; gy <= h; gy += 32) {
    ctx.beginPath();
    ctx.moveTo(0, gy);
    ctx.lineTo(w, gy);
    ctx.stroke();
  }

  // Top alarm / status bar
  ctx.fillStyle = hasAlarm ? '#991b1b' : '#065f46';
  ctx.fillRect(0, 0, w, 34);
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 16px monospace';
  const banner = hasAlarm
    ? spo2 < 92 && ivOccluded
      ? 'ALARM: SpO2 LOW (<92%) · IV OCCLUSION'
      : spo2 < 92
        ? 'ALARM: SpO2 LOW (<92%) — CHECK O2'
        : 'ALARM: IV INFUSION PUMP OCCLUDED'
    : 'SIMULATED VITALS · STABLE GREEN ZONE';
  ctx.fillText(banner, 14, 22);

  // Scrolling ECG Trace (top waveform)
  const ecgBaseY = 104;
  const beatsPerSec = hr / 60;
  ctx.strokeStyle = '#22c55e';
  ctx.lineWidth = 3;
  ctx.beginPath();
  for (let x = 14; x < 330; x += 2) {
    const tSample = (x / 180) * beatsPerSec + phaseSec * beatsPerSec;
    const y = ecgBaseY - sampleEcg(tSample) * 44;
    if (x === 14) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.stroke();

  // Scrolling SpO2 Pleth Trace (bottom waveform)
  const plethBaseY = 204;
  ctx.strokeStyle = spo2 < 92 ? '#f59e0b' : '#38bdf8';
  ctx.lineWidth = 2.8;
  ctx.beginPath();
  const amp = spo2 < 92 ? 14 : 26;
  for (let x = 14; x < 330; x += 2) {
    const u = ((x / 160) * beatsPerSec + phaseSec * beatsPerSec) * Math.PI * 2;
    const wave = Math.sin(u) * 0.7 + Math.sin(u * 2 - 0.8) * 0.3;
    const y = plethBaseY - wave * amp;
    if (x === 14) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.stroke();

  // Right numeric vital readouts
  ctx.fillStyle = '#22c55e';
  ctx.font = 'bold 14px monospace';
  ctx.fillText('HR (bpm)', 352, 62);
  ctx.font = 'bold 46px monospace';
  ctx.fillText(`${Math.round(hr)}`, 352, 108);

  ctx.fillStyle = spo2 < 92 ? '#f87171' : '#38bdf8';
  ctx.font = 'bold 14px monospace';
  ctx.fillText('SpO2 (%)', 352, 148);
  ctx.font = 'bold 46px monospace';
  ctx.fillText(`${Math.round(spo2)}%`, 352, 194);

  // Bottom bar: BP, O2 Flow, IV Pump
  ctx.fillStyle = '#0f1c29';
  ctx.fillRect(0, 248, w, 72);
  ctx.fillStyle = '#cbd5e1';
  ctx.font = 'bold 15px monospace';
  ctx.fillText(`BP: ${bpSys}/${bpDia} mmHg`, 16, 278);
  ctx.fillStyle = o2FlowLpm >= 4 ? '#5eead4' : '#fbbf24';
  ctx.fillText(`O2 SIM: ${o2FlowLpm} L/min`, 220, 278);
  ctx.fillStyle = ivOccluded ? '#fca5a5' : '#6ee7b7';
  ctx.fillText(`IV PUMP: ${ivOccluded ? 'OCCLUDED' : 'INFUSING OK'}`, 16, 304);
  ctx.fillStyle = '#94a3b8';
  ctx.font = '12px sans-serif';
  ctx.fillText('EDUCATIONAL SIM ONLY', 352, 304);
}

export const MedicalClinicalSimulation3D: React.FC<MedicalClinicalSimulation3DProps> = ({
  onClose,
  onComplete,
}) => {
  const { language } = useLanguage();
  const vi = language === 'vi';

  const mountRef = useRef<HTMLDivElement>(null);
  const [webglUnavailable, setWebglUnavailable] = useState(false);
  const [contextLost, setContextLost] = useState(false);
  const [sceneEpoch, setSceneEpoch] = useState(0);

  // Simulated clinical bay states (initial alert state: low SpO2 + IV occlusion)
  const [activeStepIndex, setActiveStepIndex] = useState(0);
  const [baselineRead, setBaselineRead] = useState(false);
  const [selectedAlerts, setSelectedAlerts] = useState<AlertOptionId[]>([]);
  const [o2FlowLpm, setO2FlowLpm] = useState<number>(0); // 0 -> 4 L/min simulated
  const [bedElevated, setBedElevated] = useState(false);
  const [ivOccluded, setIvOccluded] = useState(true);
  const [doctorNotified, setDoctorNotified] = useState(false);

  // Smoothly settling simulated vitals
  const [spo2Pct, setSpo2Pct] = useState<number>(88);
  const [hrBpm, setHrBpm] = useState<number>(116);
  const [verified, setVerified] = useState(false);
  const [selectedPart, setSelectedPart] = useState<ClinicalPartId>('monitor');
  const [cameraPreset, setCameraPreset] = useState<CameraPreset>('overview');
  const [reflectionAnswer, setReflectionAnswer] = useState('');
  const [reflectionSaved, setReflectionSaved] = useState(false);
  const completionFiredRef = useRef(false);

  const [statusNotice, setStatusNotice] = useState<{
    tone: 'info' | 'success' | 'warning' | 'danger';
    text: string;
  }>({
    tone: 'danger',
    text: vi
      ? 'Báo động giường bệnh mô phỏng: Monitor ghi nhận SpO₂ giảm còn 88%, nhịp tim 116 lần/phút và bơm truyền dịch báo tắc đường truyền.'
      : 'Simulated bedside alarm: Monitor shows SpO₂ down to 88%, HR 116 bpm, and an IV infusion pump occlusion alert.',
  });

  // Smoothly evolve simulated SpO2 & HR toward targets when O2 & IV are serviced (pauses when hidden)
  useEffect(() => {
    const timer = window.setInterval(() => {
      if (document.hidden) return;
      const targetSpo2 = o2FlowLpm >= 4 ? (bedElevated ? 98 : 96) : 88;
      const targetHr = o2FlowLpm >= 4 && !ivOccluded ? 76 : o2FlowLpm >= 4 ? 92 : 116;

      setSpo2Pct((prev) => {
        if (Math.abs(targetSpo2 - prev) < 0.4) return targetSpo2;
        return Number((prev + Math.sign(targetSpo2 - prev) * 1.6).toFixed(1));
      });
      setHrBpm((prev) => {
        if (Math.abs(targetHr - prev) < 1) return targetHr;
        return Math.round(prev + Math.sign(targetHr - prev) * 5);
      });
    }, 550);
    return () => window.clearInterval(timer);
  }, [o2FlowLpm, bedElevated, ivOccluded]);

  const bpSys = o2FlowLpm >= 4 && !ivOccluded ? 118 : 136;
  const bpDia = o2FlowLpm >= 4 && !ivOccluded ? 76 : 86;

  const alertsIdentifiedCorrectly = useMemo(
    () =>
      selectedAlerts.includes('low_spo2') &&
      selectedAlerts.includes('iv_occlusion') &&
      !selectedAlerts.includes('high_fever') &&
      !selectedAlerts.includes('low_glucose'),
    [selectedAlerts]
  );

  const vitalsStable = spo2Pct >= 95 && hrBpm <= 86 && !ivOccluded && o2FlowLpm >= 4;
  const step1Done = baselineRead;
  const step2Done = alertsIdentifiedCorrectly;
  const step3Done = o2FlowLpm >= 4 && !ivOccluded && doctorNotified;
  const step4Done = step1Done && step2Done && step3Done && vitalsStable && verified;

  // Live snapshot ref for Three.js loop
  const liveRef = useRef({
    hrBpm: 116,
    spo2Pct: 88,
    bpSys: 136,
    bpDia: 86,
    o2FlowLpm: 0,
    bedElevated: false,
    ivOccluded: true,
    doctorNotified: false,
    selectedPart: 'monitor' as ClinicalPartId,
  });
  liveRef.current = {
    hrBpm,
    spo2Pct,
    bpSys,
    bpDia,
    o2FlowLpm,
    bedElevated,
    ivOccluded,
    doctorNotified,
    selectedPart,
  };

  // Camera orbit refs
  const targetOrbitRef = useRef({ theta: 0.2, phi: 1.18, radius: 8.8, lookX: 0.05, lookY: 1.05, lookZ: 0 });
  const currentOrbitRef = useRef({ theta: 0.2, phi: 1.18, radius: 8.8, lookX: 0.05, lookY: 1.05, lookZ: 0 });

  const applyCameraPreset = useCallback((preset: CameraPreset) => {
    setCameraPreset(preset);
    if (preset === 'overview') {
      targetOrbitRef.current = { theta: 0.2, phi: 1.18, radius: 8.8, lookX: 0.05, lookY: 1.05, lookZ: 0 };
    } else if (preset === 'monitor') {
      targetOrbitRef.current = { theta: 0.36, phi: 1.38, radius: 4.1, lookX: -1.65, lookY: 1.48, lookZ: -0.35 };
    } else if (preset === 'iv_o2') {
      targetOrbitRef.current = { theta: -0.25, phi: 1.28, radius: 5.5, lookX: 0.75, lookY: 1.45, lookZ: -0.55 };
    } else {
      targetOrbitRef.current = { theta: 0.05, phi: 1.12, radius: 5.8, lookX: 0, lookY: 0.9, lookZ: 0.25 };
    }
  }, []);

  const handleInspect3DPart = useCallback(
    (part: ClinicalPartId) => {
      setSelectedPart(part);
      setBaselineRead(true);
      const copy: Record<ClinicalPartId, [string, string]> = {
        monitor: [
          'Monitor sinh hiệu đầu giường: Theo dõi liên tục điện tim ECG (HR), độ bão hòa oxy (SpO₂) và huyết áp mô phỏng.',
          'Bedside Vital-Signs Monitor: Continuously displays simulated ECG (HR), oxygen saturation (SpO₂), and blood pressure.',
        ],
        oxygen: [
          'Lưu lượng kế Oxy tường & bình làm ẩm: Viên bi nổi cho biết lưu lượng oxy mô phỏng (L/phút). Hiện đang ở 0 L/phút!',
          'Wall Oxygen Flowmeter & Humidifier: Floating ball shows simulated O₂ flow (L/min). Currently closed at 0 L/min!',
        ],
        iv_pump: [
          'Giá truyền dịch & bơm tiêm điện: Đèn đỏ báo tắc đường truyền khiến giọt dịch ngừng chảy trong buồng nhỏ giọt.',
          'IV Infusion Pump Stand: Red indicator signals simulated line occlusion halting droplets in the drip chamber.',
        ],
        bed: [
          'Giường bệnh điều chỉnh tư thế: Nâng nhẹ đầu giường (tư thế nửa ngồi mô phỏng) giúp hỗ trợ thông thoáng hô hấp.',
          'Adjustable Hospital Bed: Gentle semi-Fowler backrest elevation supports simulated respiratory comfort.',
        ],
        call_light: [
          'Đèn gọi báo bác sĩ trực: Dùng để thông báo nhanh nhóm lâm sàng ngay khi phát hiện thay đổi sinh hiệu.',
          'Clinician Escalation Beacon: Alerts the on-duty physician promptly whenever simulated vitals change.',
        ],
      };
      setStatusNotice({ tone: 'info', text: copy[part][vi ? 0 : 1] });
    },
    [vi]
  );

  const handleInspect3DRef = useRef(handleInspect3DPart);
  handleInspect3DRef.current = handleInspect3DPart;

  // Build 3D Modern Hospital Clinical Bay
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
      console.warn('Medical Clinical 3D WebGL unavailable:', err);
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

    scene.add(new THREE.AmbientLight(0xdbeafe, 0.45));
    const keyLight = new THREE.DirectionalLight(0xfff8f0, 2.1);
    keyLight.position.set(5, 11, 7);
    keyLight.castShadow = true;
    scene.add(keyLight);

    const clickableMeshes: THREE.Mesh[] = [];
    const registerClickable = (mesh: THREE.Mesh, id: ClinicalPartId) => {
      mesh.userData.partId = id;
      clickableMeshes.push(mesh);
      return mesh;
    };

    const floorY = -0.57;

    // Calm, matte hospital PBR materials (no specular white bloom!)
    const headwallMat = new THREE.MeshStandardMaterial({ color: 0x334454, roughness: 0.85, metalness: 0.08 });
    const railMat = new THREE.MeshStandardMaterial({ color: 0x475a6c, roughness: 0.55, metalness: 0.45 });
    const medFrameMat = new THREE.MeshStandardMaterial({ color: 0x8ea0b2, roughness: 0.48, metalness: 0.58 });
    const darkTrimMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.5, metalness: 0.52 });
    const mattressMat = new THREE.MeshStandardMaterial({ color: 0x6b8294, roughness: 0.86, metalness: 0.04 });
    const blanketMat = new THREE.MeshStandardMaterial({ color: 0x0f766e, roughness: 0.88, metalness: 0.02 });
    const linenMat = new THREE.MeshStandardMaterial({ color: 0x9fb5c2, roughness: 0.84, metalness: 0.02 });
    const chromeMat = new THREE.MeshStandardMaterial({ color: 0x94a3b8, roughness: 0.3, metalness: 0.82 });
    const glassClearMat = new THREE.MeshPhysicalMaterial({
      color: 0xbaf0ff,
      transparent: true,
      opacity: 0.28,
      roughness: 0.1,
      metalness: 0.05,
      depthWrite: false,
    });

    // =========================================================================
    // 1. CLINICAL BAY FLOOR MAT & ARCHITECTURAL HEADWALL (z = -1.45)
    // =========================================================================
    const bayMat = new THREE.Mesh(
      beveledBox(6.4, 0.04, 4.4),
      new THREE.MeshStandardMaterial({ color: 0x243342, roughness: 0.82 })
    );
    bayMat.position.set(0, floorY + 0.02, 0.15);
    scene.add(bayMat);

    const headwall = new THREE.Mesh(beveledBox(6.2, 3.1, 0.22), headwallMat);
    headwall.position.set(0, floorY + 1.55, -1.45);
    scene.add(headwall);

    // Recessed medical gas & power console bar across headwall
    const consoleRail = new THREE.Mesh(beveledBox(5.2, 0.46, 0.14), railMat);
    consoleRail.position.set(0, floorY + 1.72, -1.3);
    scene.add(consoleRail);

    // Subtle calm accent light strip along upper headwall
    const covelightMat = new THREE.MeshStandardMaterial({
      color: 0x7dd3fc,
      emissive: 0x38bdf8,
      emissiveIntensity: 0.85,
      roughness: 0.3,
    });
    const coveStrip = new THREE.Mesh(beveledBox(4.8, 0.06, 0.08), covelightMat);
    coveStrip.position.set(0, floorY + 2.72, -1.32);
    scene.add(coveStrip);

    // Clinician / Doctor Escalation Call Light Dome on Headwall
    const callLightMat = new THREE.MeshStandardMaterial({
      color: 0x64748b,
      emissive: 0x334155,
      emissiveIntensity: 0.2,
      roughness: 0.25,
    });
    const callLightDome = registerClickable(new THREE.Mesh(new THREE.SphereGeometry(0.14, 18, 14), callLightMat), 'call_light');
    callLightDome.position.set(1.25, floorY + 2.52, -1.3);
    scene.add(callLightDome);

    // =========================================================================
    // 2. WALL OXYGEN FLOWMETER & HUMIDIFIER BOTTLE (x = -0.82, z = -1.24)
    // =========================================================================
    const o2Group = new THREE.Group();
    o2Group.position.set(-0.82, floorY + 1.72, -1.2);
    scene.add(o2Group);

    const o2Outlet = registerClickable(
      new THREE.Mesh(
        beveledBox(0.24, 0.24, 0.12),
        new THREE.MeshStandardMaterial({ color: 0x15803d, roughness: 0.4 })
      ),
      'oxygen'
    );
    o2Group.add(o2Outlet);

    // Vertical transparent O2 flowmeter column
    const flowTube = registerClickable(new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.065, 0.44, 16), glassClearMat), 'oxygen');
    flowTube.position.set(0, 0.28, 0.12);
    o2Group.add(flowTube);
    const flowCapTop = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.075, 0.05, 16), chromeMat);
    flowCapTop.position.set(0, 0.51, 0.12);
    o2Group.add(flowCapTop);
    const flowKnob = registerClickable(
      new THREE.Mesh(
        new THREE.CylinderGeometry(0.055, 0.055, 0.08, 14),
        new THREE.MeshStandardMaterial({ color: 0x22c55e, roughness: 0.35 })
      ),
      'oxygen'
    );
    flowKnob.rotation.z = Math.PI / 2;
    flowKnob.position.set(0.11, 0.1, 0.12);
    o2Group.add(flowKnob);

    // Animated floating flowmeter ball (rises cleanly when O2 flow = 4 L/min!)
    const flowBall = new THREE.Mesh(
      new THREE.SphereGeometry(0.042, 14, 14),
      new THREE.MeshStandardMaterial({ color: 0x38bdf8, emissive: 0x22d3ee, emissiveIntensity: 1.2 })
    );
    flowBall.position.set(0, 0.12, 0.12);
    o2Group.add(flowBall);

    // Humidifier water jar beneath flowmeter + animated O2 micro-bubbles
    const humJar = registerClickable(new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.095, 0.32, 16), glassClearMat), 'oxygen');
    humJar.position.set(0, -0.22, 0.12);
    o2Group.add(humJar);
    const humWater = new THREE.Mesh(
      new THREE.CylinderGeometry(0.092, 0.084, 0.16, 16),
      new THREE.MeshStandardMaterial({ color: 0x0ea5e9, transparent: true, opacity: 0.45, roughness: 0.2 })
    );
    humWater.position.set(0, -0.29, 0.12);
    o2Group.add(humWater);

    const bubbleMat = new THREE.MeshBasicMaterial({ color: 0xbae6fd, transparent: true, opacity: 0.8 });
    const bubbleGeo = new THREE.SphereGeometry(0.018, 8, 8);
    const o2Bubbles: { mesh: THREE.Mesh; offset: number; angle: number }[] = [];
    for (let i = 0; i < 6; i++) {
      const b = new THREE.Mesh(bubbleGeo, bubbleMat);
      b.visible = false;
      o2Group.add(b);
      o2Bubbles.push({ mesh: b, offset: i / 6, angle: i * 1.1 });
    }

    // Flexible O2 tubing leading to head of bed
    const o2TubeCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-0.82, floorY + 1.44, -1.04),
      new THREE.Vector3(-0.62, floorY + 1.15, -0.78),
      new THREE.Vector3(-0.22, floorY + 1.02, -0.45),
    ]);
    scene.add(
      new THREE.Mesh(
        new THREE.TubeGeometry(o2TubeCurve, 24, 0.018, 8, false),
        new THREE.MeshStandardMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.72, roughness: 0.3 })
      )
    );

    // =========================================================================
    // 3. ADJUSTABLE HOSPITAL PATIENT BED (CENTER: x = 0, z = 0.25)
    // =========================================================================
    const bedGroup = new THREE.Group();
    bedGroup.position.set(0, floorY, 0.25);
    scene.add(bedGroup);

    // Chassis + 4 medical locking caster wheels
    const bedChassis = new THREE.Mesh(beveledBox(1.52, 0.14, 2.38), medFrameMat);
    bedChassis.position.set(0, 0.56, 0);
    bedGroup.add(bedChassis);
    for (const x of [-0.66, 0.66]) {
      for (const z of [-1.02, 1.02]) {
        const leg = new THREE.Mesh(beveledBox(0.09, 0.42, 0.09), darkTrimMat);
        leg.position.set(x, 0.32, z);
        bedGroup.add(leg);
        const wheel = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 0.06, 14), darkTrimMat);
        wheel.rotation.z = Math.PI / 2;
        wheel.position.set(x, 0.08, z);
        bedGroup.add(wheel);
      }
    }

    // Headboard & footboard
    const headboard = registerClickable(new THREE.Mesh(beveledBox(1.56, 0.74, 0.09), medFrameMat), 'bed');
    headboard.position.set(0, 0.96, -1.18);
    bedGroup.add(headboard);
    const footboard = new THREE.Mesh(beveledBox(1.56, 0.52, 0.09), medFrameMat);
    footboard.position.set(0, 0.85, 1.18);
    bedGroup.add(footboard);

    // Side safety rails
    for (const side of [-0.79, 0.79]) {
      const topRail = registerClickable(new THREE.Mesh(beveledBox(0.05, 0.06, 1.38), chromeMat), 'bed');
      topRail.position.set(side, 1.02, -0.15);
      bedGroup.add(topRail);
      for (const z of [-0.72, 0.42]) {
        const post = new THREE.Mesh(beveledBox(0.045, 0.36, 0.045), chromeMat);
        post.position.set(side, 0.82, z);
        bedGroup.add(post);
      }
    }

    // Lower stationary mattress + blanket
    const lowerMattress = registerClickable(new THREE.Mesh(beveledBox(1.42, 0.22, 1.38), mattressMat), 'bed');
    lowerMattress.position.set(0, 0.75, 0.44);
    bedGroup.add(lowerMattress);
    const blanket = registerClickable(new THREE.Mesh(beveledBox(1.46, 0.14, 1.36), blanketMat), 'bed');
    blanket.position.set(0, 0.9, 0.42);
    bedGroup.add(blanket);

    // Articulating Upper Backrest Pivot (elevates gently when semi-Fowler checked!)
    const backrestPivot = new THREE.Group();
    backrestPivot.position.set(0, 0.66, -0.24);
    bedGroup.add(backrestPivot);
    const upperMattress = registerClickable(new THREE.Mesh(beveledBox(1.42, 0.22, 0.86), mattressMat), 'bed');
    upperMattress.position.set(0, 0.09, -0.43);
    backrestPivot.add(upperMattress);
    const pillow = new THREE.Mesh(beveledBox(0.76, 0.14, 0.38), linenMat);
    pillow.position.set(0, 0.24, -0.66);
    backrestPivot.add(pillow);

    // Calm minimal clinical mannequin silhouette (clean educational simulation representation)
    const mannequinMat = new THREE.MeshStandardMaterial({ color: 0x7a96a8, roughness: 0.72 });
    const torso = new THREE.Mesh(beveledBox(0.56, 0.22, 0.56), blanketMat);
    torso.position.set(0, 0.28, -0.24);
    backrestPivot.add(torso);
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.16, 18, 16), mannequinMat);
    head.position.set(0, 0.38, -0.64);
    backrestPivot.add(head);

    // =========================================================================
    // 4. BEDSIDE VITAL-SIGNS MONITOR WITH LIVE ANIMATED ECG CANVAS (x = -1.95)
    // =========================================================================
    const monitorGroup = new THREE.Group();
    monitorGroup.position.set(-1.95, floorY, -0.25);
    monitorGroup.rotation.y = 0.36;
    scene.add(monitorGroup);

    // Rolling stand
    const standBase = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.48, 0.08, 18), darkTrimMat);
    standBase.position.y = 0.04;
    monitorGroup.add(standBase);
    const standPole = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.065, 1.5, 16), chromeMat);
    standPole.position.y = 0.8;
    monitorGroup.add(standPole);

    // Monitor housing
    const monBody = registerClickable(new THREE.Mesh(beveledBox(1.42, 0.96, 0.24), darkTrimMat), 'monitor');
    monBody.position.set(0, 1.72, 0);
    monitorGroup.add(monBody);

    // Live animated ECG & SpO2 canvas screen
    const monCanvas = document.createElement('canvas');
    monCanvas.width = 512;
    monCanvas.height = 320;
    paintVitalMonitor(monCanvas, 116, 88, 136, 86, true, 0, 0);
    const monTex = new THREE.CanvasTexture(monCanvas);
    monTex.colorSpace = THREE.SRGBColorSpace;
    const monScreen = registerClickable(
      new THREE.Mesh(
        new THREE.PlaneGeometry(1.28, 0.8),
        new THREE.MeshStandardMaterial({
          map: monTex,
          emissiveMap: monTex,
          emissive: 0xffffff,
          emissiveIntensity: 0.72,
          roughness: 0.22,
        })
      ),
      'monitor'
    );
    monScreen.position.set(0, 1.72, 0.128);
    monitorGroup.add(monScreen);

    // Top alarm beacon bar on monitor bezel
    const monAlarmMat = new THREE.MeshStandardMaterial({
      color: 0xef4444,
      emissive: 0xef4444,
      emissiveIntensity: 1.8,
      roughness: 0.2,
    });
    const monAlarmBar = new THREE.Mesh(beveledBox(0.54, 0.065, 0.09), monAlarmMat);
    monAlarmBar.position.set(0, 2.23, 0.05);
    monitorGroup.add(monAlarmBar);

    // =========================================================================
    // 5. IV INFUSION PUMP STAND & ANIMATED DRIP CHAMBER (RIGHT: x = 1.98)
    // =========================================================================
    const ivGroup = new THREE.Group();
    ivGroup.position.set(1.98, floorY, -0.1);
    ivGroup.rotation.y = -0.32;
    scene.add(ivGroup);

    const ivBase = new THREE.Mesh(new THREE.CylinderGeometry(0.4, 0.45, 0.07, 16), darkTrimMat);
    ivBase.position.y = 0.035;
    ivGroup.add(ivBase);
    const ivPole = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.042, 2.55, 14), chromeMat);
    ivPole.position.y = 1.3;
    ivGroup.add(ivPole);
    const ivHookBar = new THREE.Mesh(beveledBox(0.56, 0.04, 0.04), chromeMat);
    ivHookBar.position.set(0, 2.56, 0);
    ivGroup.add(ivHookBar);

    // Translucent Saline IV Bag hanging from left hook
    const ivBag = registerClickable(
      new THREE.Mesh(
        beveledBox(0.28, 0.42, 0.11),
        new THREE.MeshPhysicalMaterial({
          color: 0x7dd3fc,
          transparent: true,
          opacity: 0.42,
          roughness: 0.16,
          depthWrite: false,
        })
      ),
      'iv_pump'
    );
    ivBag.position.set(-0.2, 2.28, 0);
    ivGroup.add(ivBag);
    const salineLiquid = new THREE.Mesh(
      beveledBox(0.24, 0.28, 0.08),
      new THREE.MeshStandardMaterial({ color: 0x0ea5e9, transparent: true, opacity: 0.55, roughness: 0.2 })
    );
    salineLiquid.position.set(-0.2, 2.21, 0);
    ivGroup.add(salineLiquid);

    // Drip Chamber & Animated Saline Droplets
    const dripChamber = registerClickable(new THREE.Mesh(new THREE.CylinderGeometry(0.048, 0.048, 0.22, 14), glassClearMat), 'iv_pump');
    dripChamber.position.set(-0.2, 1.94, 0);
    ivGroup.add(dripChamber);
    const dripDropMat = new THREE.MeshStandardMaterial({
      color: 0x38bdf8,
      emissive: 0x22d3ee,
      emissiveIntensity: 1.8,
    });
    const dripDrops: { mesh: THREE.Mesh; offset: number }[] = [];
    for (let i = 0; i < 3; i++) {
      const d = new THREE.Mesh(new THREE.SphereGeometry(0.022, 10, 10), dripDropMat);
      d.position.set(-0.2, 1.94, 0);
      ivGroup.add(d);
      dripDrops.push({ mesh: d, offset: i / 3 });
    }

    // Smart Infusion Pump Controller clamped on pole
    const pumpBox = registerClickable(new THREE.Mesh(beveledBox(0.56, 0.44, 0.28), darkTrimMat), 'iv_pump');
    pumpBox.position.set(0, 1.38, 0.06);
    ivGroup.add(pumpBox);
    const pumpLedMat = new THREE.MeshStandardMaterial({
      color: 0xef4444,
      emissive: 0xef4444,
      emissiveIntensity: 2.0,
    });
    const pumpLedStrip = new THREE.Mesh(beveledBox(0.42, 0.06, 0.04), pumpLedMat);
    pumpLedStrip.position.set(0, 1.52, 0.21);
    ivGroup.add(pumpLedStrip);
    const pumpDisplay = new THREE.Mesh(
      beveledBox(0.4, 0.16, 0.03),
      new THREE.MeshStandardMaterial({ color: 0x0b2533, emissive: 0x0ea5e9, emissiveIntensity: 0.45 })
    );
    pumpDisplay.position.set(0, 1.36, 0.21);
    ivGroup.add(pumpDisplay);

    // Translucent IV infusion line from pump toward patient bedside
    const ivLineCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(1.85, floorY + 1.18, -0.05),
      new THREE.Vector3(1.38, floorY + 0.92, 0.18),
      new THREE.Vector3(0.66, floorY + 0.94, 0.22),
    ]);
    const ivLineMat = new THREE.MeshStandardMaterial({
      color: 0x38bdf8,
      emissive: 0xef4444,
      emissiveIntensity: 0.35,
      roughness: 0.3,
    });
    scene.add(new THREE.Mesh(new THREE.TubeGeometry(ivLineCurve, 24, 0.018, 8, false), ivLineMat));

    // Selection halo ring
    const selectionRingMat = new THREE.MeshBasicMaterial({
      color: 0x38bdf8,
      transparent: true,
      opacity: 0.85,
      side: THREE.DoubleSide,
    });
    const selectionRing = new THREE.Mesh(new THREE.RingGeometry(0.38, 0.46, 32), selectionRingMat);
    scene.add(selectionRing);

    const partFocusPos: Record<ClinicalPartId, THREE.Vector3> = {
      monitor: new THREE.Vector3(-1.85, floorY + 1.72, 0.05),
      oxygen: new THREE.Vector3(-0.82, floorY + 1.82, -0.95),
      iv_pump: new THREE.Vector3(1.92, floorY + 1.48, 0.18),
      bed: new THREE.Vector3(0, floorY + 1.15, 0.25),
      call_light: new THREE.Vector3(1.25, floorY + 2.52, -1.1),
    };

    // Shared CHẠM Studio infrastructure
    const studio = createLabStudio(scene, renderer, camera, container, 'automotive');
    const envGroup = scene.getObjectByName('studio-environment');
    if (envGroup) {
      envGroup.children.forEach((child, idx) => {
        if (idx > 0) child.visible = false;
      });
    }

    // Orbit, Pinch & Raycast Controls
    let isDragging = false;
    let dragDist = 0;
    let prevX = 0;
    let prevY = 0;
    let pinchDist: number | null = null;
    const raycaster = new THREE.Raycaster();
    const ndc = new THREE.Vector2();

    const tryPick = (clientX: number, clientY: number) => {
      const rect = dom.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;
      ndc.x = ((clientX - rect.left) / rect.width) * 2 - 1;
      ndc.y = -((clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(ndc, camera);
      const hits = raycaster.intersectObjects(clickableMeshes, false);
      if (hits.length > 0) {
        const partId = hits[0].object.userData.partId as ClinicalPartId | undefined;
        if (partId) handleInspect3DRef.current(partId);
      }
    };

    const onMouseDown = (e: MouseEvent) => {
      isDragging = true;
      dragDist = 0;
      prevX = e.clientX;
      prevY = e.clientY;
    };
    const onMouseMove = (e: MouseEvent) => {
      if (!isDragging) return;
      const dx = e.clientX - prevX;
      const dy = e.clientY - prevY;
      dragDist += Math.hypot(dx, dy);
      targetOrbitRef.current.theta -= dx * 0.008;
      targetOrbitRef.current.phi = Math.max(0.32, Math.min(1.5, targetOrbitRef.current.phi - dy * 0.007));
      prevX = e.clientX;
      prevY = e.clientY;
    };
    const onMouseUp = (e: MouseEvent) => {
      if (isDragging && dragDist < 6) tryPick(e.clientX, e.clientY);
      isDragging = false;
    };
    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      targetOrbitRef.current.radius = Math.max(3.6, Math.min(14.5, targetOrbitRef.current.radius + e.deltaY * 0.01));
    };
    const onTouchStart = (e: TouchEvent) => {
      if (e.touches.length === 1) {
        isDragging = true;
        dragDist = 0;
        prevX = e.touches[0].clientX;
        prevY = e.touches[0].clientY;
        pinchDist = null;
      } else if (e.touches.length === 2) {
        isDragging = false;
        pinchDist = Math.hypot(
          e.touches[0].clientX - e.touches[1].clientX,
          e.touches[0].clientY - e.touches[1].clientY
        );
      }
    };
    const onTouchMove = (e: TouchEvent) => {
      if (e.touches.length === 1 && isDragging) {
        const dx = e.touches[0].clientX - prevX;
        const dy = e.touches[0].clientY - prevY;
        dragDist += Math.hypot(dx, dy);
        targetOrbitRef.current.theta -= dx * 0.01;
        targetOrbitRef.current.phi = Math.max(0.32, Math.min(1.5, targetOrbitRef.current.phi - dy * 0.009));
        prevX = e.touches[0].clientX;
        prevY = e.touches[0].clientY;
      } else if (e.touches.length === 2 && pinchDist !== null) {
        const nextDist = Math.hypot(
          e.touches[0].clientX - e.touches[1].clientX,
          e.touches[0].clientY - e.touches[1].clientY
        );
        targetOrbitRef.current.radius = Math.max(3.6, Math.min(14.5, targetOrbitRef.current.radius + (pinchDist - nextDist) * 0.02));
        pinchDist = nextDist;
      }
    };
    const onTouchEnd = (e: TouchEvent) => {
      if (isDragging && dragDist < 8 && e.changedTouches.length === 1) {
        tryPick(e.changedTouches[0].clientX, e.changedTouches[0].clientY);
      }
      isDragging = false;
      pinchDist = null;
    };

    dom.addEventListener('mousedown', onMouseDown);
    window.addEventListener('mousemove', onMouseMove);
    window.addEventListener('mouseup', onMouseUp);
    dom.addEventListener('wheel', onWheel, { passive: false });
    dom.addEventListener('touchstart', onTouchStart, { passive: true });
    dom.addEventListener('touchmove', onTouchMove, { passive: true });
    dom.addEventListener('touchend', onTouchEnd, { passive: true });

    let animId = 0;
    let lastMonitorDraw = 0;
    const startClock = performance.now();

    const animate = () => {
      animId = requestAnimationFrame(animate);
      if (document.hidden) return;

      const now = performance.now();
      const t = (now - startClock) * 0.001;
      const live = liveRef.current;

      // Smooth orbit interpolation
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

      // 1. Live animated ECG + SpO2 monitor canvas (~12 fps)
      if (now - lastMonitorDraw > 85) {
        lastMonitorDraw = now;
        paintVitalMonitor(
          monCanvas,
          live.hrBpm,
          live.spo2Pct,
          live.bpSys,
          live.bpDia,
          live.ivOccluded,
          live.o2FlowLpm,
          studio.reducedMotion ? 0 : t
        );
        monTex.needsUpdate = true;
      }

      // 2. Monitor alarm bar & IV pump LEDs
      const hasAlarm = live.spo2Pct < 92 || live.ivOccluded;
      const pulse = 0.5 + 0.5 * Math.sin(t * 8);
      monAlarmMat.color.setHex(hasAlarm ? 0xef4444 : 0x10b981);
      monAlarmMat.emissive.setHex(hasAlarm ? 0xef4444 : 0x10b981);
      monAlarmMat.emissiveIntensity = hasAlarm ? 1.2 + pulse * 1.6 : 1.1;

      pumpLedMat.color.setHex(live.ivOccluded ? 0xef4444 : 0x10b981);
      pumpLedMat.emissive.setHex(live.ivOccluded ? 0xef4444 : 0x10b981);
      pumpLedMat.emissiveIntensity = live.ivOccluded ? 1.4 + pulse * 1.5 : 1.3;
      ivLineMat.emissive.setHex(live.ivOccluded ? 0xef4444 : 0x0ea5e9);
      ivLineMat.emissiveIntensity = live.ivOccluded ? 0.55 : 0.25;

      // 3. IV Drip Chamber droplets (halt on occlusion, drip steadily when clear)
      if (!live.ivOccluded && !studio.reducedMotion) {
        dripDrops.forEach((d) => {
          const u = (t * 0.85 + d.offset) % 1;
          d.mesh.position.y = 2.02 - u * 0.17;
          d.mesh.visible = true;
        });
      } else {
        dripDrops.forEach((d) => {
          d.mesh.visible = false;
        });
      }

      // 4. O2 Flowmeter floating ball & humidifier micro-bubbles
      const targetBallY = live.o2FlowLpm >= 4 ? 0.36 : 0.12;
      flowBall.position.y += (targetBallY - flowBall.position.y) * 0.14;
      if (live.o2FlowLpm >= 4 && !studio.reducedMotion) {
        o2Bubbles.forEach((b) => {
          const u = (t * 1.2 + b.offset) % 1;
          b.mesh.position.set(Math.cos(b.angle) * 0.035, -0.35 + u * 0.15, 0.12 + Math.sin(b.angle) * 0.035);
          b.mesh.visible = true;
        });
      } else {
        o2Bubbles.forEach((b) => {
          b.mesh.visible = false;
        });
      }

      // 5. Adjustable bed semi-Fowler backrest tilt
      const targetBackTilt = live.bedElevated ? 0.42 : 0.1;
      backrestPivot.rotation.x += (targetBackTilt - backrestPivot.rotation.x) * 0.1;

      // 6. Headwall clinician escalation beacon
      callLightMat.color.setHex(live.doctorNotified ? 0x38bdf8 : 0x64748b);
      callLightMat.emissive.setHex(live.doctorNotified ? 0x0ea5e9 : 0x334155);
      callLightMat.emissiveIntensity = live.doctorNotified ? 1.8 : 0.15;

      // 7. Selection highlight ring
      selectionRing.position.lerp(partFocusPos[live.selectedPart], 0.16);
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
      monTex.dispose();
      studio.dispose();
      renderer.dispose();
    };
  }, [webglUnavailable, sceneEpoch]);

  // Action Handlers
  const handleToggleAlertChoice = (opt: AlertOptionId) => {
    setBaselineRead(true);
    setSelectedAlerts((prev) => {
      const next = prev.includes(opt) ? prev.filter((item) => item !== opt) : [...prev, opt];
      if (opt === 'high_fever' || opt === 'low_glucose') {
        setStatusNotice({
          tone: 'warning',
          text:
            opt === 'high_fever'
              ? vi
                ? 'Chưa khớp dữ liệu monitor: Monitor đang báo tụt SpO₂ (88%) và tắc bơm truyền dịch, không có cảnh báo sốt cao.'
                : 'Not supported by monitor readings: The monitor alarms show low SpO₂ (88%) and IV pump occlusion, not fever.'
              : vi
                ? 'Chưa khớp dữ liệu monitor: Cảnh báo đang hoạt động là SpO₂ < 92% và tắc đường truyền dịch.'
                : 'Not supported by monitor readings: Active alarms are SpO₂ < 92% and IV occlusion.',
        });
      } else if (next.includes('low_spo2') && next.includes('iv_occlusion') && !next.includes('high_fever') && !next.includes('low_glucose')) {
        setStatusNotice({
          tone: 'success',
          text: vi
            ? 'Chính xác! Em đã xác định đúng 2 cảnh báo mô phỏng (tụt SpO₂ < 92% & tắc đường truyền dịch). Chuyển sang Bước 3!'
            : 'Spot on! You identified both simulated alerts (SpO₂ < 92% & IV occlusion). Proceed to Step 3!',
        });
      }
      return next;
    });
  };

  const handleCheckOxygen = () => {
    setBaselineRead(true);
    setSelectedPart('oxygen');
    const nextFlow = o2FlowLpm >= 4 ? 0 : 4;
    setO2FlowLpm(nextFlow);
    setBedElevated(nextFlow >= 4);
    setVerified(false);
    applyCameraPreset('iv_o2');
    setStatusNotice({
      tone: nextFlow >= 4 ? 'success' : 'warning',
      text:
        nextFlow >= 4
          ? vi
            ? 'Đã kiểm tra lưu lượng kế Oxy mô phỏng (4 L/phút) và nâng nhẹ đầu giường — quan sát viên bi nổi lên và SpO₂ tăng dần về vùng xanh!'
            : 'Checked simulated O₂ flowmeter (4 L/min) and gently elevated backrest — watch the flow ball rise and SpO₂ recover!'
          : vi
            ? 'Đã đóng lại lưu lượng Oxy mô phỏng (0 L/phút) để quan sát sự suy giảm SpO₂.'
            : 'Closed simulated O₂ flowmeter (0 L/min) to compare low SpO₂ state.',
    });
  };

  const handleCheckIvPump = () => {
    setBaselineRead(true);
    setSelectedPart('iv_pump');
    const nextOccluded = !ivOccluded;
    setIvOccluded(nextOccluded);
    setVerified(false);
    applyCameraPreset('iv_o2');
    setStatusNotice({
      tone: nextOccluded ? 'warning' : 'success',
      text: nextOccluded
        ? vi
          ? 'Đã mô phỏng gập/tắc dây truyền dịch trở lại — bơm tiêm điện phát báo động đỏ.'
          : 'Re-introduced simulated IV line occlusion — pump alarm triggered.'
        : vi
          ? 'Đã kiểm tra thông dây truyền & xóa báo động tắc bơm! Quan sát đèn bơm chuyển xanh và giọt dịch nhỏ đều trở lại.'
          : 'Cleared simulated IV occlusion alarm! Watch the pump LED turn green and drip droplets resume.',
    });
  };

  const handleNotifyDoctor = () => {
    setBaselineRead(true);
    setSelectedPart('call_light');
    setDoctorNotified(true);
    setStatusNotice({
      tone: o2FlowLpm >= 4 && !ivOccluded ? 'success' : 'info',
      text:
        o2FlowLpm >= 4 && !ivOccluded
          ? vi
            ? 'Đã gọi báo bác sĩ trực & ghi nhận bàn giao đầy đủ! Hãy quan sát sinh hiệu ổn định ở Bước 4.'
            : 'Notified on-duty physician and logged clinical handoff! Review steady vitals in Step 4.'
          : vi
            ? 'Đã bật đèn gọi báo bác sĩ trực! Đừng quên kiểm tra luôn lưu lượng Oxy mô phỏng và thông tắc bơm truyền dịch.'
            : 'Activated physician escalation beacon! Also complete the simulated O₂ flowmeter and IV pump checks.',
    });
  };

  const handleVerifyStable = () => {
    if (!step2Done) {
      setStatusNotice({
        tone: 'warning',
        text: vi
          ? 'Hãy hoàn thành Bước 2 (chọn đúng 2 cảnh báo: Tụt SpO₂ & Tắc bơm truyền dịch).'
          : 'Complete Step 2 first by identifying both active alerts (Low SpO₂ & IV occlusion).',
      });
      return;
    }
    if (!step3Done || !vitalsStable) {
      setStatusNotice({
        tone: 'warning',
        text: vi
          ? 'Cần kiểm tra đủ: mở Oxy mô phỏng (4 L/phút), thông tắc bơm dịch, gọi báo bác sĩ trực và đợi SpO₂ ≥ 95%.'
          : 'Complete all checks: simulated O₂ (4 L/min), clear IV occlusion, notify physician, and confirm SpO₂ ≥ 95%.',
      });
      return;
    }
    setVerified(true);
    applyCameraPreset('monitor');
    setStatusNotice({
      tone: 'success',
      text: vi
        ? `XÁC NHẬN ỔN ĐỊNH! Sinh hiệu mô phỏng về vùng xanh (SpO₂ ${Math.round(spo2Pct)}%, HR ${hrBpm} bpm, bơm dịch ổn định).`
        : `STABLE VITALS CONFIRMED! Monitor shows green zone (SpO₂ ${Math.round(spo2Pct)}%, HR ${hrBpm} bpm, IV pump normal).`,
    });
    if (!webglUnavailable && !contextLost && !completionFiredRef.current && onComplete) {
      completionFiredRef.current = true;
      onComplete({
        labId: 'medical_clinical',
        completedAt: new Date().toISOString(),
        mode: '3d',
        summary: vi
          ? `Hoàn thành quy trình theo dõi sinh hiệu mô phỏng: ổn định SpO₂ ${Math.round(spo2Pct)}%, HR ${hrBpm} bpm và xử lý cảnh báo bơm dịch.`
          : `Completed clinical bay workflow: stabilized simulated SpO₂ ${Math.round(spo2Pct)}%, HR ${hrBpm} bpm, and cleared IV alert.`,
        metrics: {
          spo2Pct: Math.round(spo2Pct),
          hrBpm,
          o2FlowLpm,
          ivCleared: !ivOccluded,
          doctorNotified,
        },
      });
    }
  };

  const handleSaveReflection = (e: React.FormEvent) => {
    e.preventDefault();
    setReflectionSaved(true);
    if (!webglUnavailable && !contextLost && onComplete) {
      completionFiredRef.current = true;
      onComplete({
        labId: 'medical_clinical',
        completedAt: new Date().toISOString(),
        mode: '3d',
        summary: vi
          ? 'Hoàn thành phòng 3D Y khoa & Lâm sàng kèm phản tư.'
          : 'Completed Clinical & Medical Care 3D Lab with reflection.',
        reflection: reflectionAnswer.trim() || undefined,
        metrics: {
          spo2Pct: Math.round(spo2Pct),
          hrBpm,
          verified,
        },
      });
    }
  };

  const handleResetAll = () => {
    setActiveStepIndex(0);
    setBaselineRead(false);
    setSelectedAlerts([]);
    setO2FlowLpm(0);
    setBedElevated(false);
    setIvOccluded(true);
    setDoctorNotified(false);
    setSpo2Pct(88);
    setHrBpm(116);
    setVerified(false);
    setReflectionSaved(false);
    setSelectedPart('monitor');
    completionFiredRef.current = false;
    applyCameraPreset('overview');
    setStatusNotice({
      tone: 'danger',
      text: vi
        ? 'Đã đặt lại phòng lâm sàng mô phỏng về trạng thái báo động ban đầu (SpO₂ 88%, tắc bơm dịch).'
        : 'Reset clinical bay to initial alarm state (SpO₂ 88%, IV occlusion).',
    });
  };

  const steps: LabStepItem[] = [
    { id: 'read', shortLabel: vi ? 'Đọc chỉ số sinh hiệu ban đầu' : 'Read baseline vitals', done: step1Done },
    { id: 'alerts', shortLabel: vi ? 'Phát hiện 2 cảnh báo lâm sàng' : 'Identify 2 clinical alerts', done: step2Done },
    { id: 'respond', shortLabel: vi ? 'Quy trình kiểm tra ưu tiên' : 'Priority clinical checks', done: step3Done },
    { id: 'verify', shortLabel: vi ? 'Sinh hiệu ổn định & phản tư' : 'Confirm vitals & reflect', done: step4Done },
  ];

  const layoutMetrics: LabMetricPill[] = [
    {
      label: 'SpO₂',
      value: `${Math.round(spo2Pct)}%`,
      tone: spo2Pct >= 95 ? 'ok' : spo2Pct >= 92 ? 'warn' : 'danger',
    },
    {
      label: vi ? 'Nhịp tim' : 'HR',
      value: `${hrBpm} bpm`,
      tone: hrBpm <= 90 ? 'ok' : hrBpm <= 105 ? 'warn' : 'danger',
    },
    {
      label: vi ? 'Bơm dịch' : 'IV Pump',
      value: ivOccluded ? (vi ? 'Tắc dây' : 'Occluded') : (vi ? 'Ổn định' : 'Normal'),
      tone: ivOccluded ? 'danger' : 'ok',
    },
  ];

  const cameraPresets: LabCameraPreset[] = [
    { id: 'overview', label: vi ? 'Toàn cảnh' : 'Overview' },
    { id: 'monitor', label: 'Monitor' },
    { id: 'iv_o2', label: vi ? 'Oxy & Bơm dịch' : 'O₂ & IV' },
    { id: 'bed', label: vi ? 'Giường bệnh' : 'Bed' },
  ];

  const legend: LabLegendItem[] = [
    { color: '#22c55e', label: 'ECG / HR' },
    { color: '#38bdf8', label: 'SpO₂ / O₂' },
    { color: '#ef4444', label: vi ? 'Báo động' : 'Alarm' },
  ];

  const calloutClass =
    statusNotice.tone === 'danger'
      ? 'bg-rose-950/60 border-rose-500/45 text-rose-100'
      : statusNotice.tone === 'warning'
        ? 'bg-amber-950/55 border-amber-500/40 text-amber-100'
        : statusNotice.tone === 'success'
          ? 'bg-emerald-950/55 border-emerald-500/40 text-emerald-100'
          : 'bg-slate-900/80 border-teal-500/30 text-slate-200';

  const activeCallout = (
    <div role="status" className={`p-3 rounded-xl border text-xs leading-relaxed flex items-start gap-2 ${calloutClass}`}>
      {statusNotice.tone === 'danger' || statusNotice.tone === 'warning' ? (
        <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5 text-rose-400" />
      ) : statusNotice.tone === 'success' ? (
        <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5 text-emerald-400" />
      ) : (
        <Info className="w-4 h-4 shrink-0 mt-0.5 text-teal-400" />
      )}
      <span>{statusNotice.text}</span>
    </div>
  );

  const stepContent = (() => {
    if (activeStepIndex === 0) {
      return (
        <div className="space-y-3">
          <p className="text-xs text-slate-300 m-0">
            {vi
              ? 'Quan sát monitor sinh hiệu, lưu lượng kế Oxy tường và giá bơm truyền dịch (có thể nhấp trực tiếp trên mô hình 3D).'
              : 'Inspect the bedside monitor, wall oxygen flowmeter, and IV pump stand (clickable in 3D).'}
          </p>
          <div className="grid grid-cols-2 gap-2 font-mono text-xs">
            <div className="p-2.5 rounded-xl bg-slate-900/80 border border-slate-700/70">
              <div className="text-[10px] text-slate-400">SpO₂ / HR</div>
              <strong className={spo2Pct < 92 ? 'text-rose-400' : 'text-emerald-300'}>
                {Math.round(spo2Pct)}% · {hrBpm} bpm
              </strong>
            </div>
            <div className="p-2.5 rounded-xl bg-slate-900/80 border border-slate-700/70">
              <div className="text-[10px] text-slate-400">O₂ / IV</div>
              <strong className={ivOccluded ? 'text-amber-300' : 'text-emerald-300'}>
                {o2FlowLpm} L/m · {ivOccluded ? 'ALERT' : 'OK'}
              </strong>
            </div>
          </div>
          <button
            type="button"
            onClick={() => {
              setBaselineRead(true);
              setSelectedPart('monitor');
              applyCameraPreset('monitor');
              setStatusNotice({
                tone: 'info',
                text: vi
                  ? 'Đã ghi nhận sinh hiệu ban đầu: SpO₂ = 88% (thấp), HR = 116 bpm (nhanh), Oxy = 0 L/phút, Bơm dịch báo tắc. Chuyển sang Bước 2!'
                  : 'Logged baseline vitals: SpO₂ 88% (low), HR 116 bpm (elevated), O₂ 0 L/min, IV pump occluded. Proceed to Step 2!',
              });
            }}
            className={`w-full min-h-[44px] py-2 px-3 rounded-xl text-xs font-bold border transition flex items-center justify-center gap-2 ${
              baselineRead
                ? 'bg-emerald-600/20 border-emerald-500/40 text-emerald-300'
                : 'bg-teal-500 hover:bg-teal-400 text-slate-950 border-teal-400'
            }`}
          >
            <Activity className="w-4 h-4" />
            <span>
              {baselineRead
                ? vi ? '✓ Đã đọc & ghi nhận sinh hiệu' : '✓ Baseline Vitals Logged'
                : vi ? 'Đọc cận cảnh monitor & ghi nhận' : 'Zoom Monitor & Log Vitals'}
            </span>
          </button>
          <p className="text-[11px] text-slate-400 m-0">
            {vi
              ? '* Mô hình giáo dục hướng nghiệp — KHÔNG phải hướng dẫn chẩn đoán hay điều trị y tế thực tế.'
              : '* Career-exploration educational model — NOT clinical diagnosis or medical treatment guidance.'}
          </p>
        </div>
      );
    }

    if (activeStepIndex === 1) {
      const options: { id: AlertOptionId; vi: string; en: string }[] = [
        { id: 'low_spo2', vi: 'Tụt SpO₂ mô phỏng (< 92%) & Oxy đang ở 0 L/phút', en: 'Low simulated SpO₂ (< 92%) & O₂ at 0 L/min' },
        { id: 'iv_occlusion', vi: 'Báo động tắc đường truyền bơm tiêm điện', en: 'IV infusion pump occlusion alarm' },
        { id: 'high_fever', vi: 'Cảnh báo sốt cao 40 °C', en: 'High fever 40 °C alarm' },
        { id: 'low_glucose', vi: 'Cảnh báo hạ đường huyết mao mạch', en: 'Capillary hypoglycemia alarm' },
      ];
      return (
        <div className="space-y-2.5">
          <p className="text-xs text-slate-300 m-0">
            {vi
              ? 'Chọn đúng 2 cảnh báo đang hiển thị trên hệ thống đầu giường:'
              : 'Select the 2 active alerts shown on the bedside equipment:'}
          </p>
          <div className="space-y-1.5">
            {options.map((opt) => {
              const active = selectedAlerts.includes(opt.id);
              const isCorrectChoice = opt.id === 'low_spo2' || opt.id === 'iv_occlusion';
              return (
                <button
                  key={opt.id}
                  type="button"
                  aria-pressed={active}
                  onClick={() => handleToggleAlertChoice(opt.id)}
                  className={`w-full min-h-[42px] py-2 px-3 rounded-xl border text-left text-xs font-medium transition flex items-center justify-between gap-2 ${
                    active
                      ? isCorrectChoice
                        ? 'bg-emerald-950/55 border-emerald-400 text-emerald-100'
                        : 'bg-rose-950/55 border-rose-400 text-rose-100'
                      : 'bg-slate-900/75 border-slate-700 text-slate-200 hover:bg-slate-800'
                  }`}
                >
                  <span>{vi ? opt.vi : opt.en}</span>
                  {active && <CheckCircle2 className="w-4 h-4 shrink-0" />}
                </button>
              );
            })}
          </div>
          {activeCallout}
        </div>
      );
    }

    if (activeStepIndex === 2) {
      return (
        <div className="space-y-2.5">
          <p className="text-xs text-slate-300 m-0">
            {vi
              ? 'Thực hiện đầy đủ 3 bước kiểm tra ưu tiên mô phỏng (Hô hấp/Oxy → Đường truyền → Báo bác sĩ trực):'
              : 'Complete all 3 simulated priority checks (Oxygen → IV line → Physician escalation):'}
          </p>

          <button
            type="button"
            onClick={handleCheckOxygen}
            className={`w-full min-h-[50px] p-3 rounded-xl border text-left transition space-y-0.5 ${
              o2FlowLpm < 4
                ? 'bg-amber-950/60 hover:bg-amber-900/65 border-amber-500/50 text-amber-100'
                : 'bg-emerald-950/45 hover:bg-emerald-900/55 border-emerald-500/45 text-emerald-200'
            }`}
          >
            <div className="font-bold flex items-center gap-2 text-xs">
              <Wind className="w-4 h-4 shrink-0" />
              <span>
                {o2FlowLpm < 4
                  ? vi ? '1. Kiểm tra Oxy tường (4 L/phút) & nâng đầu giường' : '1. Set Wall O₂ (4 L/min) & Elevate Bed'
                  : vi ? '✓ Oxy mô phỏng 4 L/phút · Đầu giường đã nâng' : '✓ O₂ Flow 4 L/min · Semi-Fowler Set'}
              </span>
            </div>
            <div className="text-[11px] opacity-85 pl-6">
              {vi ? `SpO₂ hiện tại: ${Math.round(spo2Pct)}%` : `Current SpO₂: ${Math.round(spo2Pct)}%`}
            </div>
          </button>

          <button
            type="button"
            onClick={handleCheckIvPump}
            className={`w-full min-h-[50px] p-3 rounded-xl border text-left transition space-y-0.5 ${
              ivOccluded
                ? 'bg-rose-950/60 hover:bg-rose-900/65 border-rose-500/50 text-rose-100'
                : 'bg-emerald-950/45 hover:bg-emerald-900/55 border-emerald-500/45 text-emerald-200'
            }`}
          >
            <div className="font-bold flex items-center gap-2 text-xs">
              <Droplets className="w-4 h-4 shrink-0" />
              <span>
                {ivOccluded
                  ? vi ? '2. Thông dây truyền & xóa báo động bơm dịch' : '2. Clear IV Line Occlusion Alarm'
                  : vi ? '✓ Đường truyền dịch thông suốt' : '✓ IV Infusion Flowing Normally'}
              </span>
            </div>
            <div className="text-[11px] opacity-85 pl-6">
              {ivOccluded
                ? vi ? 'Trạng thái bơm: Tắc dây (đèn đỏ)' : 'Pump status: Occluded (red alarm)'
                : vi ? 'Giọt dịch nhỏ đều · Đèn xanh ổn định' : 'Steady drip · Green pump indicator'}
            </div>
          </button>

          <button
            type="button"
            onClick={handleNotifyDoctor}
            className={`w-full min-h-[46px] p-3 rounded-xl border text-left transition ${
              doctorNotified
                ? 'bg-sky-950/55 border-sky-400/50 text-sky-100'
                : 'bg-slate-900/80 hover:bg-slate-800 border-slate-600 text-slate-100'
            }`}
          >
            <div className="font-bold flex items-center gap-2 text-xs">
              <Bell className="w-4 h-4 shrink-0 text-sky-400" />
              <span>
                {doctorNotified
                  ? vi ? '✓ 3. Đã gọi báo bác sĩ trực & bàn giao ca' : '✓ 3. On-Duty Physician Notified'
                  : vi ? '3. Gọi báo bác sĩ trực & bàn giao thông số' : '3. Escalate to On-Duty Physician'}
              </span>
            </div>
          </button>

          {activeCallout}
        </div>
      );
    }

    // Step 3: Verify & Reflect
    return (
      <div className="space-y-3">
        <div className="grid grid-cols-2 gap-2 font-mono text-xs">
          <div className="p-2.5 rounded-xl bg-slate-900/80 border border-slate-700/70">
            <div className="text-[10px] text-slate-400">{vi ? 'Ban đầu' : 'Baseline'}</div>
            <div className="text-rose-300 font-bold">88% · 116 bpm</div>
          </div>
          <div className="p-2.5 rounded-xl bg-slate-900/80 border border-slate-700/70">
            <div className="text-[10px] text-slate-400">{vi ? 'Hiện tại' : 'Current'}</div>
            <div className={vitalsStable ? 'text-emerald-300 font-bold' : 'text-amber-300 font-bold'}>
              {Math.round(spo2Pct)}% · {hrBpm} bpm
            </div>
          </div>
        </div>

        <button
          type="button"
          onClick={handleVerifyStable}
          className={`w-full min-h-[44px] py-2.5 px-3 rounded-xl font-bold text-xs flex items-center justify-center gap-2 transition ${
            verified
              ? 'bg-emerald-600 text-white'
              : 'bg-teal-500 hover:bg-teal-400 text-slate-950'
          }`}
        >
          <ShieldCheck className="w-4 h-4" />
          <span>
            {verified
              ? vi ? '✓ Đã xác nhận sinh hiệu vùng xanh' : '✓ Green-Zone Vitals Confirmed'
              : vi ? 'Xác nhận sinh hiệu ổn định' : 'Confirm Stable Vitals'}
          </span>
        </button>

        {activeCallout}

        <form onSubmit={handleSaveReflection} className="space-y-2 pt-2 border-t border-slate-700/60">
          <label htmlFor="med-reflection" className="block text-xs font-semibold text-teal-300">
            {vi ? 'Phản tư nghề Y khoa & Điều dưỡng' : 'Clinical & Nursing Care Reflection'}
          </label>
          <textarea
            id="med-reflection"
            rows={2}
            value={reflectionAnswer}
            onChange={(e) => setReflectionAnswer(e.target.value)}
            placeholder={
              vi
                ? 'Em cảm nhận thế nào về sự bình tĩnh, thứ tự ưu tiên và phối hợp nhóm trong phòng lâm sàng?'
                : 'How did you feel about calm prioritization and teamwork in a clinical bay?'
            }
            className="w-full rounded-xl bg-slate-900 border border-slate-700 p-2.5 text-xs text-white focus:outline-none focus:border-teal-400"
          />
          <div className="flex items-center justify-between gap-2">
            {reflectionSaved ? (
              <span className="text-emerald-400 font-semibold flex items-center gap-1 text-xs">
                <CheckCircle2 className="w-3.5 h-3.5" />
                {webglUnavailable || contextLost
                  ? vi ? 'Đã ghi chú (chưa hoàn thành 3D)' : 'Saved (3D unavailable)'
                  : vi ? 'Đã lưu phản tư!' : 'Reflection saved!'}
              </span>
            ) : (
              <span className="text-[11px] text-slate-400">
                {vi ? 'Lưu riêng, không đổi điểm RIASEC' : 'Saved separately from RIASEC'}
              </span>
            )}
            <button
              type="submit"
              className="min-h-[38px] px-3.5 py-1.5 rounded-full bg-teal-500 hover:bg-teal-400 text-slate-950 text-xs font-bold"
            >
              {vi ? 'Lưu phản tư' : 'Save'}
            </button>
          </div>
        </form>
      </div>
    );
  })();

  const extraDetails = (
    <div className="space-y-2 font-mono text-xs">
      <div className="flex justify-between">
        <span className="text-slate-400">{vi ? 'Huyết áp mô phỏng' : 'Simulated BP'}</span>
        <strong className="text-white">{bpSys}/{bpDia} mmHg</strong>
      </div>
      <div className="flex justify-between">
        <span className="text-slate-400">{vi ? 'Lưu lượng Oxy tường' : 'Wall O₂ Flow'}</span>
        <strong className={o2FlowLpm >= 4 ? 'text-teal-300' : 'text-amber-300'}>{o2FlowLpm} L/min</strong>
      </div>
      <div className="flex justify-between">
        <span className="text-slate-400">{vi ? 'Tư thế đầu giường' : 'Bed Elevation'}</span>
        <strong className="text-slate-200">{bedElevated ? (vi ? 'Nửa ngồi (~30°)' : 'Semi-Fowler (~30°)') : (vi ? 'Nằm phẳng' : 'Flat')}</strong>
      </div>
      <div className="flex justify-between">
        <span className="text-slate-400">{vi ? 'Báo bác sĩ trực' : 'Physician Alert'}</span>
        <strong className={doctorNotified ? 'text-sky-300' : 'text-slate-400'}>{doctorNotified ? 'OK' : '—'}</strong>
      </div>
    </div>
  );

  const webglFallback = (
    <div className="p-5 flex flex-col gap-4 bg-slate-950 min-h-full">
      <div role="alert" className="p-3.5 rounded-2xl bg-teal-950/60 border border-teal-500/40 text-xs text-teal-100 space-y-1">
        <div className="font-bold flex items-center gap-1.5 text-teal-300">
          <AlertTriangle className="w-4 h-4 shrink-0" />
          <span>
            {vi
              ? 'Chế độ thay thế không có đồ họa 3D (WebGL không khả dụng)'
              : 'Accessible Non-3D Fallback Mode (WebGL Unavailable)'}
          </span>
        </div>
        <p className="text-teal-100/85 m-0">
          {vi
            ? 'Bạn vẫn có thể xem bảng sinh hiệu mô phỏng và thực hành quy trình bên phải. Chế độ này KHÔNG đánh dấu hoàn thành phòng 3D.'
            : 'You can review simulated vitals and practice the workflow on the right. This mode does NOT mark the 3D lab completed.'}
        </p>
      </div>
      <div className="rounded-2xl border border-slate-800 bg-slate-900/90 p-4 space-y-3">
        <div className="text-xs font-bold text-teal-300 uppercase tracking-wider">
          {vi ? 'Bảng sinh hiệu đầu giường (Mô phỏng giáo dục)' : 'Bedside Vitals Readout (Educational Sim)'}
        </div>
        <svg viewBox="0 0 640 190" className="w-full h-auto" role="img" aria-label="Simulated clinical vital signs monitor">
          <rect x="20" y="16" width="600" height="158" rx="14" fill="#07111a" stroke={vitalsStable ? '#10b981' : '#ef4444'} strokeWidth="2.5" />
          <polyline
            fill="none"
            stroke="#22c55e"
            strokeWidth="3"
            points="44,82 110,82 124,72 138,82 152,88 162,40 174,98 186,82 222,70 250,82 350,82 364,72 378,82 392,88 402,40 414,98 426,82"
          />
          <text x="465" y="72" fill="#22c55e" fontSize="22" fontWeight="bold" fontFamily="monospace">HR {hrBpm}</text>
          <text x="465" y="112" fill={spo2Pct < 92 ? '#f87171' : '#38bdf8'} fontSize="22" fontWeight="bold" fontFamily="monospace">SpO2 {Math.round(spo2Pct)}%</text>
          <text x="44" y="148" fill="#cbd5e1" fontSize="14" fontFamily="monospace">
            BP {bpSys}/{bpDia} · O2 {o2FlowLpm} L/min · IV: {ivOccluded ? 'OCCLUDED' : 'OK'}
          </text>
        </svg>
      </div>
    </div>
  );

  return (
    <LabWorkspaceLayout
      title={vi ? 'Y khoa & Chăm sóc Lâm sàng' : 'Clinical & Medical Care'}
      subtitle={
        vi
          ? 'Quan sát monitor sinh hiệu mô phỏng, phát hiện cảnh báo SpO₂/bơm dịch và thực hành thứ tự ưu tiên phối hợp lâm sàng.'
          : 'Read simulated bedside vitals, spot SpO₂ & IV alerts, and practice calm clinical prioritization.'
      }
      accentColor="#2dd4bf"
      icon={<Stethoscope size={19} />}
      steps={steps}
      activeStepIndex={activeStepIndex}
      onSelectStep={setActiveStepIndex}
      metrics={layoutMetrics}
      cameraPresets={cameraPresets}
      activeCamera={cameraPreset}
      onSelectCamera={(id) => applyCameraPreset(id as CameraPreset)}
      legend={legend}
      assumptions={
        vi
          ? 'Các chỉ số HR (bpm), SpO₂ (%), huyết áp (mmHg), lưu lượng oxy (L/phút) và cảnh báo bơm tiêm điện đều là kịch bản mô phỏng giáo dục đơn giản hóa nhằm giúp học sinh hình dung môi trường làm việc y tế.'
          : 'HR (bpm), SpO₂ (%), BP (mmHg), wall O₂ (L/min), and IV alerts are simplified educational simulations illustrating clinical workflows.'
      }
      safetyNote={
        vi
          ? 'Mô hình giáo dục hướng nghiệp — KHÔNG phải hướng dẫn chẩn đoán, cấp cứu hay điều trị y tế thực tế. Khi có tình huống sức khỏe thật, hãy liên hệ cơ sở y tế hoặc bác sĩ có chuyên môn.'
          : 'Educational career-exploration simulation — NOT medical diagnosis, emergency guidance, or real clinical treatment instructions.'
      }
      extraDetails={extraDetails}
      extraDetailsLabel={vi ? 'Thông số lâm sàng chi tiết' : 'Detailed Clinical Readout'}
      useFallback={webglUnavailable}
      webglFallback={webglFallback}
      webglLost={contextLost}
      onRecoverWebgl={() => {
        setContextLost(false);
        setSceneEpoch((n) => n + 1);
      }}
      onReset={handleResetAll}
      onClose={onClose}
      viewportRef={mountRef}
      stepContent={stepContent}
      language={language}
    />
  );
};

export default MedicalClinicalSimulation3D;
