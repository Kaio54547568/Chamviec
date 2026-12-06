import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import {
  AlertTriangle,
  Bot,
  CheckCircle2,
  Crosshair,
  Info,
  Play,
  ShieldCheck,
  Sliders,
} from 'lucide-react';
import { beveledBox } from './labGeometry';
import { createLabStudio } from './labStudio';
import { LabWorkspaceLayout } from './LabWorkspaceLayout';
import type { LabCameraPreset, LabLegendItem, LabMetricPill, LabStepItem } from './LabWorkspaceLayout';
import { useLanguage } from '../../i18n/LanguageContext';
import type { LabCompletionRecord } from '../../types';

export interface RoboticsAutomationSimulation3DProps {
  onClose: () => void;
  onComplete?: (payload?: LabCompletionRecord) => void;
}

type CameraPreset = 'overview' | 'robot' | 'sensor' | 'bins';
type ConveyorSpeed = 'slow' | 'standard' | 'fast';
type RobotPartId = 'robot' | 'sensor' | 'conveyor' | 'bins' | 'curtain';

interface RobotMetrics {
  accuracyPct: number;
  throughputPpm: number;
  speedLabelVi: string;
  speedLabelEn: string;
  cycleOverflow: boolean;
  isCalibrationOptimal: boolean;
  statusVi: string;
  statusEn: string;
  statusTone: LabMetricPill['tone'];
}

export const RoboticsAutomationSimulation3D: React.FC<RoboticsAutomationSimulation3DProps> = ({
  onClose,
  onComplete,
}) => {
  const { language } = useLanguage();
  const vi = language === 'vi';

  const mountRef = useRef<HTMLDivElement>(null);
  const [webglUnavailable, setWebglUnavailable] = useState(false);
  const [contextLost, setContextLost] = useState(false);
  const [sceneEpoch, setSceneEpoch] = useState(0);

  // Core cell state (starts with realistic optical-sensor misalignment + overly fast conveyor)
  const [activeStepIndex, setActiveStepIndex] = useState(0);
  const [faultInspected, setFaultInspected] = useState(false);
  const [sensorAligned, setSensorAligned] = useState(false);
  const [conveyorSpeed, setConveyorSpeed] = useState<ConveyorSpeed>('fast');
  const [pickTaught, setPickTaught] = useState(false);
  const [placeTaught, setPlaceTaught] = useState(false);
  const [cycleRunning, setCycleRunning] = useState(false);
  const [sortedGoodCount, setSortedGoodCount] = useState(0);
  const [sortedRejectCount, setSortedRejectCount] = useState(0);
  const [missedCount, setMissedCount] = useState(3);
  const [verified, setVerified] = useState(false);
  const [selectedPart, setSelectedPart] = useState<RobotPartId>('sensor');
  const [cameraPreset, setCameraPreset] = useState<CameraPreset>('overview');
  const [reflectionAnswer, setReflectionAnswer] = useState('');
  const [reflectionSaved, setReflectionSaved] = useState(false);
  const completionFiredRef = useRef(false);

  const [statusNotice, setStatusNotice] = useState<{
    tone: 'info' | 'success' | 'warning' | 'danger';
    text: string;
  }>({
    tone: 'warning',
    text: vi
      ? 'Cảnh báo dây chuyền: Cảm biến quang bị lệch góc và băng tải chạy quá nhanh khiến robot 6 trục gắp hụt/nhầm khay (độ chính xác ~42%).'
      : 'Line alert: Misaligned optical gate and excessive belt speed are causing pick/sort errors (~42% accuracy).',
  });

  const metrics = useMemo<RobotMetrics>(() => {
    const cycleOverflow = conveyorSpeed === 'fast';
    const isCalibrationOptimal = sensorAligned && conveyorSpeed !== 'fast';
    let accuracyPct = 42;
    if (sensorAligned && !cycleOverflow && pickTaught && placeTaught) {
      accuracyPct = conveyorSpeed === 'standard' ? 98 : 99;
    } else if (sensorAligned && !cycleOverflow) {
      accuracyPct = 78;
    } else if (sensorAligned && cycleOverflow) {
      accuracyPct = 64;
    } else if (pickTaught && placeTaught) {
      accuracyPct = 54;
    }

    const throughputPpm = !cycleRunning
      ? sensorAligned
        ? 0
        : 12
      : conveyorSpeed === 'slow'
        ? 14
        : conveyorSpeed === 'standard'
          ? 24
          : 31;

    const statusVi = !sensorAligned
      ? 'Lệch cảm biến'
      : cycleOverflow
        ? 'Quá tốc độ'
        : cycleRunning
          ? 'Đang phân loại'
          : pickTaught && placeTaught
            ? 'Sẵn sàng chạy'
            : 'Chưa dạy điểm';
    const statusEn = !sensorAligned
      ? 'Sensor Fault'
      : cycleOverflow
        ? 'Overspeed'
        : cycleRunning
          ? 'Sorting Active'
          : pickTaught && placeTaught
            ? 'Ready to Run'
            : 'Needs Teaching';

    const statusTone: LabMetricPill['tone'] = !sensorAligned
      ? 'danger'
      : cycleOverflow
        ? 'warn'
        : accuracyPct >= 95 && cycleRunning
          ? 'ok'
          : 'neutral';

    return {
      accuracyPct,
      throughputPpm,
      speedLabelVi: conveyorSpeed === 'slow' ? 'Chậm (0.6 m/s)' : conveyorSpeed === 'standard' ? 'Tiêu chuẩn (1.0 m/s)' : 'Quá nhanh (1.8 m/s)',
      speedLabelEn: conveyorSpeed === 'slow' ? 'Slow (0.6 m/s)' : conveyorSpeed === 'standard' ? 'Standard (1.0 m/s)' : 'Too Fast (1.8 m/s)',
      cycleOverflow,
      isCalibrationOptimal,
      statusVi,
      statusEn,
      statusTone,
    };
  }, [sensorAligned, conveyorSpeed, pickTaught, placeTaught, cycleRunning]);

  const totalSorted = sortedGoodCount + sortedRejectCount;
  const step1Done = faultInspected;
  const step2Done = sensorAligned && !metrics.cycleOverflow;
  const step3Done = pickTaught && placeTaught && totalSorted >= 4;
  const step4Done = step1Done && step2Done && step3Done && verified;

  // Sorting cycle counter when running (pauses when tab hidden)
  useEffect(() => {
    if (!cycleRunning) return;
    const intervalMs = conveyorSpeed === 'slow' ? 1600 : conveyorSpeed === 'standard' ? 1150 : 850;
    const timer = window.setInterval(() => {
      if (document.hidden) return;
      if (!sensorAligned || conveyorSpeed === 'fast') {
        setMissedCount((m) => Math.min(20, m + 1));
        return;
      }
      setSortedGoodCount((g) => {
        if ((g + sortedRejectCount) % 2 === 0) return Math.min(12, g + 1);
        return g;
      });
      setSortedRejectCount((r) => {
        if ((sortedGoodCount + r) % 2 === 1) return Math.min(12, r + 1);
        return r;
      });
    }, intervalMs);
    return () => window.clearInterval(timer);
  }, [cycleRunning, conveyorSpeed, sensorAligned, sortedGoodCount, sortedRejectCount]);

  // Live state snapshot ref for Three.js loop
  const liveRef = useRef({
    sensorAligned: false,
    conveyorSpeed: 'fast' as ConveyorSpeed,
    pickTaught: false,
    placeTaught: false,
    cycleRunning: false,
    sortedGoodCount: 0,
    sortedRejectCount: 0,
    selectedPart: 'sensor' as RobotPartId,
    teachPreview: 'idle' as 'idle' | 'pick' | 'place',
  });
  liveRef.current.sensorAligned = sensorAligned;
  liveRef.current.conveyorSpeed = conveyorSpeed;
  liveRef.current.pickTaught = pickTaught;
  liveRef.current.placeTaught = placeTaught;
  liveRef.current.cycleRunning = cycleRunning;
  liveRef.current.sortedGoodCount = sortedGoodCount;
  liveRef.current.sortedRejectCount = sortedRejectCount;
  liveRef.current.selectedPart = selectedPart;

  // Camera orbit refs
  const targetOrbitRef = useRef({ theta: 0.34, phi: 1.12, radius: 9.8, lookX: 0, lookY: 0.9, lookZ: 0.15 });
  const currentOrbitRef = useRef({ theta: 0.34, phi: 1.12, radius: 9.8, lookX: 0, lookY: 0.9, lookZ: 0.15 });

  const applyCameraPreset = useCallback((preset: CameraPreset) => {
    setCameraPreset(preset);
    if (preset === 'overview') {
      targetOrbitRef.current = { theta: 0.34, phi: 1.12, radius: 9.8, lookX: 0, lookY: 0.9, lookZ: 0.15 };
    } else if (preset === 'robot') {
      targetOrbitRef.current = { theta: 0.52, phi: 1.24, radius: 5.8, lookX: 0, lookY: 1.35, lookZ: -0.55 };
    } else if (preset === 'sensor') {
      targetOrbitRef.current = { theta: -0.25, phi: 1.24, radius: 5.0, lookX: -0.4, lookY: 1.15, lookZ: 1.05 };
    } else {
      targetOrbitRef.current = { theta: 0.0, phi: 0.95, radius: 7.4, lookX: 0, lookY: 0.55, lookZ: -0.25 };
    }
  }, []);

  const handleSelect3DPart = useCallback(
    (part: RobotPartId) => {
      setSelectedPart(part);
      if (!faultInspected) setFaultInspected(true);
      const copy: Record<RobotPartId, [string, string]> = {
        sensor: [
          'Cảm biến quang nhận diện sản phẩm: Đọc màu/kích thước gói hàng trước điểm gắp. Hiện bị lệch góc nên gửi sai tọa độ cho robot!',
          'Optical Vision/Photoelectric Gate: Detects package type & trigger position before pick. Currently tilted off-axis, sending wrong coordinates!',
        ],
        robot: [
          'Cánh tay robot công nghiệp 6 trục: Gắp sản phẩm từ điểm Pick và phân loại vào khay Đạt (xanh ngọc) hoặc khay Lỗi (cam).',
          '6-Axis Industrial Robot Arm: Picks packages at the Pick waypoint and sorts into Good (teal) or Reject (amber) bins.',
        ],
        conveyor: [
          'Băng tải cấp phôi tự động: Tốc độ băng tải phải đồng bộ với thời gian chu kỳ gắp của robot (~1.0 m/s tiêu chuẩn).',
          'Automated Infeed Conveyor: Belt speed must match robot cycle time (~1.0 m/s standard) to avoid missed picks.',
        ],
        bins: [
          'Hai khay phân loại (Đạt — Xanh ngọc & Lỗi — Cam): Kiểm tra độ chính xác phân loại sau khi chạy chu kỳ thử.',
          'Dual Sorting Bins (Good — Teal & Reject — Amber): Verify sorting accuracy after running test cycles.',
        ],
        curtain: [
          'Rèm sáng an toàn (Safety Light Curtain): Tự động dừng robot nếu có người bước vào vùng hoạt động.',
          'Safety Light Curtain: Immediately halts robot motion if anyone crosses the safeguarded cell perimeter.',
        ],
      };
      setStatusNotice({ tone: 'info', text: copy[part][vi ? 0 : 1] });
    },
    [faultInspected, vi]
  );

  const handleSelect3DRef = useRef(handleSelect3DPart);
  handleSelect3DRef.current = handleSelect3DPart;

  // Build 3D Industrial Robotics Sorting Cell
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
      console.warn('Robotics 3D WebGL unavailable:', err);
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

    scene.add(new THREE.AmbientLight(0xdbeafe, 0.42));
    const keyLight = new THREE.DirectionalLight(0xfff4e2, 2.2);
    keyLight.position.set(6, 12, 7);
    keyLight.castShadow = true;
    scene.add(keyLight);

    const clickableMeshes: THREE.Mesh[] = [];
    const registerClickable = (mesh: THREE.Mesh, id: RobotPartId) => {
      mesh.userData.partId = id;
      clickableMeshes.push(mesh);
      return mesh;
    };

    const floorY = -0.57;

    // Balanced industrial PBR materials
    const robotOrangeMat = new THREE.MeshStandardMaterial({ color: 0xea580c, roughness: 0.36, metalness: 0.42 });
    const darkCastMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.5, metalness: 0.65 });
    const alloyMat = new THREE.MeshStandardMaterial({ color: 0x64748b, roughness: 0.36, metalness: 0.78 });
    const rubberMat = new THREE.MeshStandardMaterial({ color: 0x151c24, roughness: 0.88, metalness: 0.08 });
    const yellowSafetyMat = new THREE.MeshStandardMaterial({ color: 0xca8a04, roughness: 0.55, metalness: 0.15 });
    const goodPkgMat = new THREE.MeshStandardMaterial({ color: 0x14b8a6, roughness: 0.48, metalness: 0.12 });
    const badPkgMat = new THREE.MeshStandardMaterial({ color: 0xf97316, roughness: 0.48, metalness: 0.12 });

    // =========================================================================
    // 1. SAFETY PERIMETER FLOOR LINES & LIGHT CURTAIN PILLARS
    // =========================================================================
    for (const z of [-2.0, 2.25]) {
      const strip = new THREE.Mesh(new THREE.BoxGeometry(7.2, 0.015, 0.1), yellowSafetyMat);
      strip.position.set(0, floorY + 0.01, z);
      scene.add(strip);
    }
    for (const x of [-3.55, 3.55]) {
      const strip = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.015, 4.35), yellowSafetyMat);
      strip.position.set(x, floorY + 0.01, 0.12);
      scene.add(strip);
    }

    // Two safety light-curtain pillars flanking cell front
    const curtainBeamMat = new THREE.MeshBasicMaterial({
      color: 0x10b981,
      transparent: true,
      opacity: 0.32,
      depthWrite: false,
    });
    for (const x of [-3.35, 3.35]) {
      const post = registerClickable(new THREE.Mesh(beveledBox(0.16, 2.15, 0.16), yellowSafetyMat), 'curtain');
      post.position.set(x, floorY + 1.08, 2.15);
      scene.add(post);
      const lens = new THREE.Mesh(beveledBox(0.05, 1.85, 0.08), darkCastMat);
      lens.position.set(x - Math.sign(x) * 0.08, floorY + 1.08, 2.15);
      scene.add(lens);
    }
    for (let h = 0; h < 4; h++) {
      const beam = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 6.55, 8), curtainBeamMat);
      beam.rotation.z = Math.PI / 2;
      beam.position.set(0, floorY + 0.55 + h * 0.42, 2.15);
      scene.add(beam);
    }

    // =========================================================================
    // 2. 6-AXIS ARTICULATED INDUSTRIAL ROBOT ARM ON PEDESTAL (x = 0, z = -0.68)
    // =========================================================================
    const robotBaseGroup = new THREE.Group();
    robotBaseGroup.position.set(0, floorY, -0.68);
    scene.add(robotBaseGroup);

    // Heavy bolted steel pedestal
    const pedestalPlate = new THREE.Mesh(new THREE.CylinderGeometry(0.76, 0.84, 0.14, 24), darkCastMat);
    pedestalPlate.position.y = 0.07;
    robotBaseGroup.add(pedestalPlate);
    const pedestalCol = registerClickable(
      new THREE.Mesh(new THREE.CylinderGeometry(0.46, 0.56, 0.72, 24), darkCastMat),
      'robot'
    );
    pedestalCol.position.y = 0.48;
    robotBaseGroup.add(pedestalCol);

    // Glowing robot status collar
    const robotLedMat = new THREE.MeshStandardMaterial({
      color: 0x22d3ee,
      emissive: 0x22d3ee,
      emissiveIntensity: 1.5,
    });
    const robotStatusRing = new THREE.Mesh(new THREE.TorusGeometry(0.51, 0.03, 10, 28), robotLedMat);
    robotStatusRing.rotation.x = Math.PI / 2;
    robotStatusRing.position.y = 0.82;
    robotBaseGroup.add(robotStatusRing);

    // J1 Yaw Turret
    const j1Pivot = new THREE.Group();
    j1Pivot.position.y = 0.88;
    robotBaseGroup.add(j1Pivot);
    const turret = registerClickable(new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.46, 0.36, 20), robotOrangeMat), 'robot');
    turret.position.y = 0.18;
    j1Pivot.add(turret);
    const shoulderClevis = new THREE.Mesh(beveledBox(0.56, 0.44, 0.52), robotOrangeMat);
    shoulderClevis.position.set(0, 0.44, 0.06);
    j1Pivot.add(shoulderClevis);

    // J2 Shoulder Pitch
    const j2Pivot = new THREE.Group();
    j2Pivot.position.set(0, 0.54, 0.08);
    j1Pivot.add(j2Pivot);
    const j2Drum = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, 0.64, 18), darkCastMat);
    j2Drum.rotation.z = Math.PI / 2;
    j2Pivot.add(j2Drum);
    const upperArm = registerClickable(new THREE.Mesh(beveledBox(0.26, 1.38, 0.28), robotOrangeMat), 'robot');
    upperArm.position.set(0, 0.68, 0);
    j2Pivot.add(upperArm);

    // J3 Elbow Pitch
    const j3Pivot = new THREE.Group();
    j3Pivot.position.set(0, 1.36, 0);
    j2Pivot.add(j3Pivot);
    const j3Drum = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.48, 18), darkCastMat);
    j3Drum.rotation.z = Math.PI / 2;
    j3Pivot.add(j3Drum);
    const forearm = registerClickable(new THREE.Mesh(beveledBox(0.2, 0.22, 1.24), robotOrangeMat), 'robot');
    forearm.position.set(0, 0.02, 0.62);
    j3Pivot.add(forearm);
    const forearmServo = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 0.34, 16), darkCastMat);
    forearmServo.rotation.x = Math.PI / 2;
    forearmServo.position.set(0, 0.05, -0.22);
    j3Pivot.add(forearmServo);

    // J4/J5/J6 Wrist & Pneumatic Parallel Gripper
    const wristPivot = new THREE.Group();
    wristPivot.position.set(0, 0.02, 1.28);
    j3Pivot.add(wristPivot);
    const wristBody = registerClickable(new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.14, 0.26, 16), alloyMat), 'robot');
    wristBody.rotation.x = Math.PI / 2;
    wristPivot.add(wristBody);
    const gripperBar = new THREE.Mesh(beveledBox(0.42, 0.1, 0.14), darkCastMat);
    gripperBar.position.set(0, -0.14, 0.08);
    wristPivot.add(gripperBar);

    const fingerL = new THREE.Mesh(beveledBox(0.06, 0.26, 0.1), alloyMat);
    fingerL.position.set(-0.16, -0.3, 0.08);
    wristPivot.add(fingerL);
    const fingerR = new THREE.Mesh(beveledBox(0.06, 0.26, 0.1), alloyMat);
    fingerR.position.set(0.16, -0.3, 0.08);
    wristPivot.add(fingerR);

    // Held package inside gripper jaws (visible during Pick → Lift → Slew!)
    const heldPkgMat = new THREE.MeshStandardMaterial({ color: 0x14b8a6, roughness: 0.45 });
    const heldPkg = new THREE.Mesh(beveledBox(0.34, 0.26, 0.34), heldPkgMat);
    heldPkg.position.set(0, -0.34, 0.08);
    heldPkg.visible = false;
    wristPivot.add(heldPkg);

    // =========================================================================
    // 3. OPTICAL-SENSOR CONVEYOR BELT & PACKAGES (z = 1.05)
    // =========================================================================
    const convGroup = new THREE.Group();
    convGroup.position.set(0, floorY, 1.05);
    scene.add(convGroup);

    for (const x of [-2.4, 0, 2.4]) {
      for (const z of [-0.46, 0.46]) {
        const leg = new THREE.Mesh(beveledBox(0.09, 0.72, 0.09), alloyMat);
        leg.position.set(x, 0.36, z);
        convGroup.add(leg);
      }
    }
    for (const z of [-0.52, 0.52]) {
      const rail = new THREE.Mesh(beveledBox(5.6, 0.18, 0.07), alloyMat);
      rail.position.set(0, 0.78, z);
      convGroup.add(rail);
    }
    const beltMesh = registerClickable(new THREE.Mesh(beveledBox(5.45, 0.12, 0.96), rubberMat), 'conveyor');
    beltMesh.position.set(0, 0.78, 0);
    convGroup.add(beltMesh);

    const slatMat = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.75 });
    const beltSlats: { mesh: THREE.Mesh; offset: number }[] = [];
    for (let i = 0; i < 14; i++) {
      const s = new THREE.Mesh(beveledBox(0.06, 0.02, 0.88), slatMat);
      s.position.set(-2.5 + i * 0.38, 0.85, 0);
      convGroup.add(s);
      beltSlats.push({ mesh: s, offset: i / 14 });
    }

    // Moving packages along conveyor (mix of Good teal & Defective amber/red)
    const conveyorPackages: { group: THREE.Group; offset: number; isGood: boolean }[] = [];
    for (let i = 0; i < 4; i++) {
      const isGood = i % 2 === 0;
      const pg = new THREE.Group();
      const box = registerClickable(
        new THREE.Mesh(beveledBox(0.38, 0.28, 0.38), isGood ? goodPkgMat : badPkgMat),
        'conveyor'
      );
      box.position.y = 0.14;
      pg.add(box);
      const marker = new THREE.Mesh(
        beveledBox(0.24, 0.025, 0.1),
        new THREE.MeshStandardMaterial({ color: isGood ? 0xe2e8f0 : 0xdc2626, roughness: 0.4 })
      );
      marker.position.y = 0.29;
      pg.add(marker);
      pg.position.set(-2.2 + i * 1.4, 0.85, 0);
      convGroup.add(pg);
      conveyorPackages.push({ group: pg, offset: i / 4, isGood });
    }

    // Optical Vision / Photoelectric Sensor Gate Arch (x = -0.85 on conveyor)
    const archGroup = new THREE.Group();
    archGroup.position.set(-0.95, 0.82, 0);
    convGroup.add(archGroup);
    for (const z of [-0.56, 0.56]) {
      const upright = registerClickable(new THREE.Mesh(beveledBox(0.1, 1.15, 0.1), darkCastMat), 'sensor');
      upright.position.set(0, 0.56, z);
      archGroup.add(upright);
    }
    const crossbar = registerClickable(new THREE.Mesh(beveledBox(0.14, 0.12, 1.24), darkCastMat), 'sensor');
    crossbar.position.set(0, 1.12, 0);
    archGroup.add(crossbar);

    // Articulating optical sensor head (tilted when misaligned, snaps straight when calibrated!)
    const sensorHeadPivot = new THREE.Group();
    sensorHeadPivot.position.set(0, 1.04, 0);
    archGroup.add(sensorHeadPivot);
    const sensorHousing = registerClickable(new THREE.Mesh(beveledBox(0.28, 0.2, 0.26), alloyMat), 'sensor');
    sensorHeadPivot.add(sensorHousing);
    const sensorLensMat = new THREE.MeshStandardMaterial({
      color: 0xef4444,
      emissive: 0xef4444,
      emissiveIntensity: 2.0,
    });
    const sensorLens = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.065, 0.06, 14), sensorLensMat);
    sensorLens.position.y = -0.11;
    sensorHeadPivot.add(sensorLens);

    // Translucent scanning laser cone beneath sensor head
    const laserMat = new THREE.MeshBasicMaterial({
      color: 0xef4444,
      transparent: true,
      opacity: 0.26,
      side: THREE.DoubleSide,
      depthWrite: false,
    });
    const laserFan = new THREE.Mesh(new THREE.ConeGeometry(0.38, 0.96, 4, 1, true), laserMat);
    laserFan.position.y = -0.58;
    laserFan.rotation.y = Math.PI / 4;
    sensorHeadPivot.add(laserFan);

    // =========================================================================
    // 4. TWO SORTING BINS (GOOD TEAL LEFT & REJECT AMBER RIGHT)
    // =========================================================================
    const buildBin = (x: number, colorHex: number) => {
      const bg = new THREE.Group();
      bg.position.set(x, floorY, -0.25);
      scene.add(bg);
      const binMat = new THREE.MeshStandardMaterial({ color: colorHex, roughness: 0.55, metalness: 0.2 });
      const base = registerClickable(new THREE.Mesh(beveledBox(1.25, 0.1, 1.15), darkCastMat), 'bins');
      base.position.y = 0.05;
      bg.add(base);
      const wallFB = beveledBox(1.25, 0.58, 0.08);
      const wallLR = beveledBox(0.08, 0.58, 1.15);
      for (const z of [-0.54, 0.54]) {
        const w = registerClickable(new THREE.Mesh(wallFB, binMat), 'bins');
        w.position.set(0, 0.34, z);
        bg.add(w);
      }
      for (const dx of [-0.58, 0.58]) {
        const w = registerClickable(new THREE.Mesh(wallLR, binMat), 'bins');
        w.position.set(dx, 0.34, 0);
        bg.add(w);
      }
      return bg;
    };

    const goodBinGroup = buildBin(-2.25, 0x0f766e);
    const rejectBinGroup = buildBin(2.25, 0xb45309);

    // Pre-allocated sorted package meshes inside bins (revealed as counts grow)
    const goodBinSlots: THREE.Mesh[] = [];
    const rejectBinSlots: THREE.Mesh[] = [];
    for (let i = 0; i < 6; i++) {
      const col = i % 2;
      const row = Math.floor(i / 2) % 2;
      const layer = Math.floor(i / 4);
      const gx = -0.26 + col * 0.52;
      const gz = -0.22 + row * 0.44;
      const gy = 0.24 + layer * 0.28;

      const gm = new THREE.Mesh(beveledBox(0.36, 0.24, 0.34), goodPkgMat);
      gm.position.set(gx, gy, gz);
      gm.visible = false;
      goodBinGroup.add(gm);
      goodBinSlots.push(gm);

      const rm = new THREE.Mesh(beveledBox(0.36, 0.24, 0.34), badPkgMat);
      rm.position.set(gx, gy, gz);
      rm.visible = false;
      rejectBinGroup.add(rm);
      rejectBinSlots.push(rm);
    }

    // Teach-pendant Waypoint Hologram Markers (Pick, Place-Good, Place-Reject)
    const makeWaypoint = (x: number, y: number, z: number, hex: number) => {
      const mat = new THREE.MeshBasicMaterial({
        color: hex,
        transparent: true,
        opacity: 0.35,
        side: THREE.DoubleSide,
      });
      const ring = new THREE.Mesh(new THREE.RingGeometry(0.28, 0.36, 28), mat);
      ring.rotation.x = -Math.PI / 2;
      ring.position.set(x, floorY + y, z);
      scene.add(ring);
      return { ring, mat };
    };
    const wpPick = makeWaypoint(0.1, 0.92, 1.05, 0x22d3ee);
    const wpGood = makeWaypoint(-2.25, 0.72, -0.25, 0x10b981);
    const wpReject = makeWaypoint(2.25, 0.72, -0.25, 0xf59e0b);

    // Selection halo ring
    const selectionRingMat = new THREE.MeshBasicMaterial({
      color: 0x38bdf8,
      transparent: true,
      opacity: 0.85,
      side: THREE.DoubleSide,
    });
    const selectionRing = new THREE.Mesh(new THREE.RingGeometry(0.4, 0.48, 32), selectionRingMat);
    scene.add(selectionRing);

    const partFocusPos: Record<RobotPartId, THREE.Vector3> = {
      robot: new THREE.Vector3(0, floorY + 1.85, -0.68),
      sensor: new THREE.Vector3(-0.95, floorY + 1.85, 1.05),
      conveyor: new THREE.Vector3(0.45, floorY + 0.95, 1.05),
      bins: new THREE.Vector3(-2.25, floorY + 0.75, -0.25),
      curtain: new THREE.Vector3(-3.35, floorY + 1.15, 2.15),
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
        const partId = hits[0].object.userData.partId as RobotPartId | undefined;
        if (partId) handleSelect3DRef.current(partId);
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
      targetOrbitRef.current.phi = Math.max(0.28, Math.min(1.5, targetOrbitRef.current.phi - dy * 0.007));
      prevX = e.clientX;
      prevY = e.clientY;
    };
    const onMouseUp = (e: MouseEvent) => {
      if (isDragging && dragDist < 6) tryPick(e.clientX, e.clientY);
      isDragging = false;
    };
    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      targetOrbitRef.current.radius = Math.max(4.4, Math.min(15.5, targetOrbitRef.current.radius + e.deltaY * 0.01));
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
        targetOrbitRef.current.phi = Math.max(0.28, Math.min(1.5, targetOrbitRef.current.phi - dy * 0.009));
        prevX = e.touches[0].clientX;
        prevY = e.touches[0].clientY;
      } else if (e.touches.length === 2 && pinchDist !== null) {
        const nextDist = Math.hypot(
          e.touches[0].clientX - e.touches[1].clientX,
          e.touches[0].clientY - e.touches[1].clientY
        );
        targetOrbitRef.current.radius = Math.max(4.4, Math.min(15.5, targetOrbitRef.current.radius + (pinchDist - nextDist) * 0.02));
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
    let beltPhase = 0;
    let cycleClock = 0;
    const startClock = performance.now();

    const animate = () => {
      animId = requestAnimationFrame(animate);
      if (document.hidden) return;

      const t = (performance.now() - startClock) * 0.001;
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

      // 1. Optical sensor head tilt & scanning laser color
      const targetTilt = live.sensorAligned ? 0 : 0.42;
      sensorHeadPivot.rotation.z += (targetTilt - sensorHeadPivot.rotation.z) * 0.14;
      const laserHex = live.sensorAligned ? 0x22d3ee : 0xef4444;
      sensorLensMat.color.setHex(laserHex);
      sensorLensMat.emissive.setHex(laserHex);
      laserMat.color.setHex(laserHex);
      laserMat.opacity = live.sensorAligned ? 0.24 + Math.sin(t * 5) * 0.05 : 0.34 + Math.sin(t * 10) * 0.12;

      // 2. Conveyor belt slats & moving packages
      if (!studio.reducedMotion) {
        const beltRate =
          live.conveyorSpeed === 'slow' ? 0.003 : live.conveyorSpeed === 'standard' ? 0.0055 : 0.0115;
        beltPhase = (beltPhase + beltRate) % 1;
        beltSlats.forEach((s) => {
          const u = (beltPhase + s.offset) % 1;
          s.mesh.position.x = -2.65 + u * 5.3;
        });
        conveyorPackages.forEach((p) => {
          const u = (beltPhase + p.offset) % 1;
          p.group.position.x = -2.55 + u * 5.1;
          // Show slight lateral wobble if sensor misaligned
          p.group.position.z = live.sensorAligned ? 0 : Math.sin(u * 14) * 0.08;
        });
      }

      // 3. 6-Axis Robot Articulated Kinematics (Faulty miss vs Teach Jog vs Smooth Pick-Place Cycle)
      let targetJ1 = 0;
      let targetJ2 = 0.25;
      let targetJ3 = 0.38;
      let gripOpen = 0.18;
      let showHeld = false;
      let heldIsGood = true;

      if (live.cycleRunning && !studio.reducedMotion) {
        const speedMult = live.conveyorSpeed === 'slow' ? 0.72 : live.conveyorSpeed === 'standard' ? 1.05 : 1.55;
        cycleClock += 0.018 * speedMult;
        const cycleNum = Math.floor(cycleClock / 4);
        const phase = cycleClock % 4; // 0..1 reach Pick, 1..2 lift & slew, 2..3 drop in bin, 3..4 return
        const sortToGood = cycleNum % 2 === 0;
        heldIsGood = sortToGood;
        const binYaw = sortToGood ? -1.32 : 1.32;
        const missOffset = live.sensorAligned ? 0 : 0.38;

        if (phase < 1) {
          // Reach down to Pick point on conveyor
          const k = phase;
          targetJ1 = missOffset;
          targetJ2 = THREE.MathUtils.lerp(0.15, 0.54, k);
          targetJ3 = THREE.MathUtils.lerp(0.2, 0.56, k);
          gripOpen = k > 0.75 ? 0.11 : 0.2;
          showHeld = k > 0.8 && live.sensorAligned;
        } else if (phase < 2) {
          // Lift and slew toward target bin
          const k = phase - 1;
          targetJ1 = THREE.MathUtils.lerp(missOffset, binYaw, k);
          targetJ2 = THREE.MathUtils.lerp(0.54, 0.12, Math.sin(k * Math.PI));
          targetJ3 = THREE.MathUtils.lerp(0.56, 0.22, Math.sin(k * Math.PI));
          gripOpen = 0.11;
          showHeld = live.sensorAligned;
        } else if (phase < 3) {
          // Lower into bin & open gripper
          const k = phase - 2;
          targetJ1 = binYaw;
          targetJ2 = THREE.MathUtils.lerp(0.2, 0.52, Math.sin(k * Math.PI));
          targetJ3 = THREE.MathUtils.lerp(0.28, 0.5, Math.sin(k * Math.PI));
          gripOpen = k > 0.5 ? 0.2 : 0.11;
          showHeld = k < 0.5 && live.sensorAligned;
        } else {
          // Return to ready above conveyor
          const k = phase - 3;
          targetJ1 = THREE.MathUtils.lerp(binYaw, 0, k);
          targetJ2 = 0.18;
          targetJ3 = 0.26;
          gripOpen = 0.2;
          showHeld = false;
        }
      } else if (live.teachPreview === 'pick') {
        targetJ1 = 0.04;
        targetJ2 = 0.52;
        targetJ3 = 0.54;
        gripOpen = 0.14;
      } else if (live.teachPreview === 'place') {
        targetJ1 = -1.32;
        targetJ2 = 0.44;
        targetJ3 = 0.46;
        gripOpen = 0.2;
      } else if (!live.sensorAligned && !studio.reducedMotion) {
        // Subtle erratic hunt motion while sensor is misaligned
        targetJ1 = Math.sin(t * 2.1) * 0.42;
        targetJ2 = 0.34 + Math.sin(t * 3.0) * 0.14;
        targetJ3 = 0.42 + Math.cos(t * 2.4) * 0.12;
      }

      j1Pivot.rotation.y += (targetJ1 - j1Pivot.rotation.y) * 0.14;
      j2Pivot.rotation.x += (targetJ2 - j2Pivot.rotation.x) * 0.14;
      j3Pivot.rotation.x += (targetJ3 - j3Pivot.rotation.x) * 0.14;
      wristPivot.rotation.x = -(j2Pivot.rotation.x + j3Pivot.rotation.x) * 0.72;
      fingerL.position.x += (-gripOpen - fingerL.position.x) * 0.22;
      fingerR.position.x += (gripOpen - fingerR.position.x) * 0.22;
      heldPkg.visible = showHeld;
      heldPkgMat.color.setHex(heldIsGood ? 0x14b8a6 : 0xf97316);

      // 4. Status ring & light curtain beam color
      const cellHex = !live.sensorAligned
        ? 0xef4444
        : live.conveyorSpeed === 'fast'
          ? 0xf59e0b
          : live.cycleRunning
            ? 0x10b981
            : 0x22d3ee;
      robotLedMat.color.setHex(cellHex);
      robotLedMat.emissive.setHex(cellHex);
      curtainBeamMat.color.setHex(live.sensorAligned ? 0x10b981 : 0xf59e0b);

      // 5. Waypoint rings brightness
      wpPick.mat.opacity = live.pickTaught ? 0.85 : 0.28 + Math.sin(t * 4) * 0.1;
      wpGood.mat.opacity = live.placeTaught ? 0.85 : 0.25;
      wpReject.mat.opacity = live.placeTaught ? 0.85 : 0.25;

      // 6. Sorted bin stack visibility
      goodBinSlots.forEach((m, i) => {
        m.visible = i < live.sortedGoodCount;
      });
      rejectBinSlots.forEach((m, i) => {
        m.visible = i < live.sortedRejectCount;
      });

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
      studio.dispose();
      renderer.dispose();
    };
  }, [webglUnavailable, sceneEpoch]);

  // Action Handlers
  const handleAlignSensor = () => {
    setFaultInspected(true);
    setSelectedPart('sensor');
    const next = !sensorAligned;
    setSensorAligned(next);
    setVerified(false);
    applyCameraPreset('sensor');
    setStatusNotice({
      tone: next ? 'success' : 'warning',
      text: next
        ? vi
          ? 'Đã căn chỉnh cảm biến quang thẳng trục! Tia quét chuyển xanh lam, đọc chính xác vị trí gói Đạt/Lỗi.'
          : 'Optical sensor aligned! Scanning beam is now cyan and accurately detects Good vs Reject packages.'
        : vi
          ? 'Đã tạo lại lỗi lệch cảm biến quang — quan sát tia đỏ lệch trục và robot gắp hụt.'
          : 'Re-introduced optical sensor misalignment — observe red tilted beam and missed picks.',
    });
  };

  const handleSpeedChange = (spd: ConveyorSpeed) => {
    setFaultInspected(true);
    setSelectedPart('conveyor');
    setConveyorSpeed(spd);
    setVerified(false);
    setStatusNotice({
      tone: spd === 'fast' ? 'warning' : 'success',
      text:
        spd === 'fast'
          ? vi
            ? 'Tốc độ 1.8 m/s quá nhanh so với chu kỳ tay máy — sản phẩm trôi qua trước khi robot kịp gắp!'
            : '1.8 m/s exceeds robot cycle speed — packages pass the pick station before gripping!'
          : spd === 'standard'
            ? vi
              ? 'Đã đặt băng tải tốc độ Tiêu chuẩn (1.0 m/s) — đồng bộ tối ưu giữa năng suất và độ chính xác!'
              : 'Set conveyor to Standard (1.0 m/s) — optimal balance between throughput and sorting accuracy!'
            : vi
              ? 'Đã đặt băng tải tốc độ Chậm (0.6 m/s) — rất chính xác nhưng sản lượng gói/phút thấp hơn.'
              : 'Set conveyor to Slow (0.6 m/s) — very accurate with lower packages/minute throughput.',
    });
  };

  const handleTeachPick = () => {
    setFaultInspected(true);
    setPickTaught(true);
    setSelectedPart('robot');
    liveRef.current.teachPreview = 'pick';
    applyCameraPreset('robot');
    setStatusNotice({
      tone: 'success',
      text: vi
        ? 'Đã lưu tọa độ Điểm Gắp (Pick) ngay giữa băng tải! Tiếp theo hãy dạy Điểm Đặt (Place).'
        : 'Saved Pick waypoint centered on the conveyor! Next, teach the Place waypoint.',
    });
  };

  const handleTeachPlace = () => {
    setFaultInspected(true);
    setPlaceTaught(true);
    setSelectedPart('bins');
    liveRef.current.teachPreview = 'place';
    applyCameraPreset('bins');
    setStatusNotice({
      tone: 'success',
      text: vi
        ? 'Đã lưu tọa độ Điểm Đặt (Place) cho cả Khay Đạt (xanh ngọc) & Khay Lỗi (cam)! Bấm "Chạy chu kỳ phân loại thử".'
        : 'Saved Place waypoints for both Good (teal) and Reject (amber) bins! Press "Run Sorting Cycle".',
    });
  };

  const handleToggleCycle = () => {
    if (!pickTaught || !placeTaught) {
      setStatusNotice({
        tone: 'warning',
        text: vi
          ? 'Hãy dạy đủ 2 điểm quỹ đạo (Pick và Place) trước khi cho robot chạy tự động!'
          : 'Teach both Pick and Place waypoints before starting automatic sorting!',
      });
      return;
    }
    const next = !cycleRunning;
    setCycleRunning(next);
    liveRef.current.teachPreview = 'idle';
    if (next) {
      applyCameraPreset('overview');
      setStatusNotice({
        tone: sensorAligned && conveyorSpeed !== 'fast' ? 'success' : 'warning',
        text:
          sensorAligned && conveyorSpeed !== 'fast'
            ? vi
              ? 'Robot 6 trục đang chạy chu kỳ Pick → Place tự động! Quan sát khay Đạt & khay Lỗi tăng dần.'
              : '6-axis robot executing automatic Pick → Place cycles! Watch Good & Reject bins fill.'
            : vi
              ? 'Robot đang chạy nhưng còn lỗi cảm biến hoặc băng tải quá nhanh — hãy quay lại Bước 2 hiệu chỉnh!'
              : 'Robot running, but sensor fault or overspeed remains — return to Step 2 to calibrate!',
      });
    } else {
      setStatusNotice({
        tone: 'info',
        text: vi ? 'Đã tạm dừng chu kỳ tự động.' : 'Paused automatic sorting cycle.',
      });
    }
  };

  const handleVerify = () => {
    if (!step2Done) {
      setStatusNotice({
        tone: 'warning',
        text: vi
          ? 'Cần hiệu chỉnh thẳng cảm biến quang và hạ tốc độ băng tải khỏi mức Quá nhanh (Bước 2).'
          : 'Align the optical sensor and reduce conveyor speed from Too Fast first (Step 2).',
      });
      return;
    }
    if (!pickTaught || !placeTaught || totalSorted < 4) {
      setStatusNotice({
        tone: 'warning',
        text: vi
          ? `Cần dạy đủ Pick → Place và chạy phân loại được ít nhất 4 gói hàng (hiện: ${totalSorted}/4).`
          : `Teach Pick → Place and sort at least 4 packages in test cycle (current: ${totalSorted}/4).`,
      });
      return;
    }
    setVerified(true);
    setStatusNotice({
      tone: 'success',
      text: vi
        ? `NGHIỆM THU ĐẠT! Độ chính xác phân loại đạt ${metrics.accuracyPct}% (${sortedGoodCount} gói Đạt, ${sortedRejectCount} gói Lỗi), rèm sáng an toàn thông suốt.`
        : `COMMISSIONING PASSED! Sorting accuracy reached ${metrics.accuracyPct}% (${sortedGoodCount} Good, ${sortedRejectCount} Reject) with active light-curtain safety.`,
    });
    if (!webglUnavailable && !contextLost && !completionFiredRef.current && onComplete) {
      completionFiredRef.current = true;
      onComplete({
        labId: 'robotics_automation',
        completedAt: new Date().toISOString(),
        mode: '3d',
        summary: vi
          ? `Hoàn thành hiệu chỉnh cảm biến quang, dạy điểm Pick→Place và phân loại tự động đạt ${metrics.accuracyPct}%.`
          : `Completed optical sensor calibration, Pick→Place teaching, and ${metrics.accuracyPct}% sorting accuracy.`,
        metrics: {
          accuracyPct: metrics.accuracyPct,
          throughputPpm: metrics.throughputPpm,
          sortedGoodCount,
          sortedRejectCount,
          conveyorSpeed,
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
        labId: 'robotics_automation',
        completedAt: new Date().toISOString(),
        mode: '3d',
        summary: vi
          ? 'Hoàn thành phòng 3D Robot & Tự động hóa kèm phản tư.'
          : 'Completed Robotics & Automation 3D Lab with reflection.',
        reflection: reflectionAnswer.trim() || undefined,
        metrics: {
          accuracyPct: metrics.accuracyPct,
          totalSorted,
          verified,
        },
      });
    }
  };

  const handleResetAll = () => {
    setActiveStepIndex(0);
    setFaultInspected(false);
    setSensorAligned(false);
    setConveyorSpeed('fast');
    setPickTaught(false);
    setPlaceTaught(false);
    setCycleRunning(false);
    setSortedGoodCount(0);
    setSortedRejectCount(0);
    setMissedCount(3);
    setVerified(false);
    setReflectionSaved(false);
    setSelectedPart('sensor');
    liveRef.current.teachPreview = 'idle';
    completionFiredRef.current = false;
    applyCameraPreset('overview');
    setStatusNotice({
      tone: 'warning',
      text: vi
        ? 'Đã đặt lại dây chuyền robot về tình huống lỗi cảm biến quang ban đầu.'
        : 'Reset robot sorting cell to initial optical-sensor fault state.',
    });
  };

  const steps: LabStepItem[] = [
    { id: 'inspect', shortLabel: vi ? 'Quan sát lỗi cảm biến quang' : 'Inspect optical sensor fault', done: step1Done },
    { id: 'calibrate', shortLabel: vi ? 'Hiệu chỉnh cảm biến & tốc độ' : 'Calibrate sensor & belt speed', done: step2Done },
    { id: 'teach', shortLabel: vi ? 'Dạy điểm Pick → Place & chạy thử' : 'Teach Pick → Place & run test', done: step3Done },
    { id: 'verify', shortLabel: vi ? 'Nghiệm thu & phản tư' : 'Verify accuracy & reflect', done: step4Done },
  ];

  const layoutMetrics: LabMetricPill[] = [
    {
      label: vi ? 'Chính xác' : 'Accuracy',
      value: `${metrics.accuracyPct}%`,
      tone: metrics.accuracyPct >= 95 ? 'ok' : metrics.accuracyPct >= 65 ? 'warn' : 'danger',
    },
    {
      label: vi ? 'Đã phân loại' : 'Sorted',
      value: `${totalSorted} ${vi ? 'gói' : 'pcs'}`,
      tone: totalSorted >= 4 ? 'ok' : 'neutral',
    },
    {
      label: vi ? 'Trạng thái' : 'Status',
      value: vi ? metrics.statusVi : metrics.statusEn,
      tone: metrics.statusTone,
    },
  ];

  const cameraPresets: LabCameraPreset[] = [
    { id: 'overview', label: vi ? 'Toàn cảnh' : 'Overview' },
    { id: 'robot', label: vi ? 'Robot 6 trục' : '6-Axis Arm' },
    { id: 'sensor', label: vi ? 'Cảm biến quang' : 'Optical Gate' },
    { id: 'bins', label: vi ? 'Khay phân loại' : 'Sort Bins' },
  ];

  const legend: LabLegendItem[] = [
    { color: '#14b8a6', label: vi ? 'Gói Đạt' : 'Good Pkg' },
    { color: '#f97316', label: vi ? 'Gói Lỗi' : 'Defective' },
    { color: '#22d3ee', label: vi ? 'Cảm biến chuẩn' : 'Aligned Laser' },
  ];

  const calloutClass =
    statusNotice.tone === 'danger'
      ? 'bg-rose-950/60 border-rose-500/45 text-rose-100'
      : statusNotice.tone === 'warning'
        ? 'bg-amber-950/55 border-amber-500/40 text-amber-100'
        : statusNotice.tone === 'success'
          ? 'bg-emerald-950/55 border-emerald-500/40 text-emerald-100'
          : 'bg-slate-900/80 border-orange-500/30 text-slate-200';

  const activeCallout = (
    <div role="status" className={`p-3 rounded-xl border text-xs leading-relaxed flex items-start gap-2 ${calloutClass}`}>
      {statusNotice.tone === 'danger' || statusNotice.tone === 'warning' ? (
        <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5 text-amber-400" />
      ) : statusNotice.tone === 'success' ? (
        <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5 text-emerald-400" />
      ) : (
        <Info className="w-4 h-4 shrink-0 mt-0.5 text-cyan-400" />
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
              ? 'Quan sát khung 3D: Cổng cảm biến quang đang nghiêng tia đỏ và băng tải chạy quá nhanh, làm robot gắp hụt gói hàng.'
              : 'Inspect the 3D cell: The optical gate is tilted with a red beam while the belt overspeeds, causing missed picks.'}
          </p>
          <button
            type="button"
            onClick={() => {
              setFaultInspected(true);
              setSelectedPart('sensor');
              applyCameraPreset('sensor');
              setStatusNotice({
                tone: 'info',
                text: vi
                  ? 'Đã xác định nguyên nhân: (1) Cảm biến quang bị lệch góc 24° và (2) Băng tải đang ở mức Quá nhanh (1.8 m/s). Chuyển sang Bước 2 để hiệu chỉnh!'
                  : 'Root causes identified: (1) Optical gate tilted 24° off-axis and (2) Belt running Too Fast (1.8 m/s). Proceed to Step 2!',
              });
            }}
            className={`w-full min-h-[44px] py-2 px-3 rounded-xl text-xs font-bold border transition flex items-center justify-center gap-2 ${
              faultInspected
                ? 'bg-emerald-600/20 border-emerald-500/40 text-emerald-300'
                : 'bg-orange-500 hover:bg-orange-400 text-slate-950 border-orange-400'
            }`}
          >
            <Crosshair className="w-4 h-4" />
            <span>
              {faultInspected
                ? vi ? '✓ Đã kiểm tra cổng cảm biến quang' : '✓ Optical Gate Fault Inspected'
                : vi ? 'Phóng cận cảnh & ghi nhận lỗi' : 'Zoom & Confirm Sensor Fault'}
            </span>
          </button>
          {activeCallout}
        </div>
      );
    }

    if (activeStepIndex === 1) {
      return (
        <div className="space-y-3">
          <button
            type="button"
            onClick={handleAlignSensor}
            className={`w-full min-h-[48px] p-3 rounded-xl border text-left transition space-y-0.5 ${
              !sensorAligned
                ? 'bg-rose-950/60 hover:bg-rose-900/65 border-rose-500/50 text-rose-100'
                : 'bg-emerald-950/45 hover:bg-emerald-900/55 border-emerald-500/45 text-emerald-200'
            }`}
          >
            <div className="font-bold flex items-center gap-2 text-xs">
              <Sliders className="w-4 h-4 shrink-0" />
              <span>
                {!sensorAligned
                  ? vi ? 'Hiệu chỉnh cảm biến quang về 0°' : 'Calibrate Optical Sensor to 0°'
                  : vi ? '✓ Cảm biến quang đã cân chỉnh' : '✓ Optical Sensor Calibrated'}
              </span>
            </div>
            <div className="text-[11px] opacity-85 pl-6">
              {!sensorAligned
                ? vi ? 'Trạng thái: Lệch góc (tia cảnh báo đỏ)' : 'Status: Tilted off-axis (red beam)'
                : vi ? 'Tia quét xanh lam chuẩn tâm băng tải' : 'Cyan beam centered over conveyor'}
            </div>
          </button>

          <div className="space-y-1.5">
            <div className="flex items-center justify-between text-xs">
              <span className="text-slate-300">{vi ? 'Tốc độ băng tải' : 'Conveyor Belt Speed'}</span>
              <strong className="font-mono text-orange-300">{vi ? metrics.speedLabelVi : metrics.speedLabelEn}</strong>
            </div>
            <div className="grid grid-cols-3 gap-1.5">
              {(
                [
                  ['slow', vi ? 'Chậm' : 'Slow'],
                  ['standard', vi ? 'Tiêu chuẩn' : 'Standard'],
                  ['fast', vi ? 'Quá nhanh' : 'Too Fast'],
                ] as const
              ).map(([spd, lbl]) => (
                <button
                  key={spd}
                  type="button"
                  onClick={() => handleSpeedChange(spd)}
                  className={`min-h-[40px] py-1.5 rounded-xl border text-xs font-semibold transition ${
                    conveyorSpeed === spd
                      ? spd === 'fast'
                        ? 'bg-rose-500 text-white border-rose-400 font-bold'
                        : 'bg-orange-500 text-slate-950 border-orange-400 font-bold'
                      : 'bg-slate-900/70 border-slate-700 text-slate-200 hover:bg-slate-800'
                  }`}
                >
                  {lbl}
                </button>
              ))}
            </div>
          </div>

          {activeCallout}
        </div>
      );
    }

    if (activeStepIndex === 2) {
      return (
        <div className="space-y-3">
          <p className="text-xs text-slate-300 m-0">
            {vi
              ? 'Dạy 2 điểm quỹ đạo trên Teach Pendant rồi cho cánh tay 6 trục chạy thử phân loại ít nhất 4 gói hàng.'
              : 'Teach both Pick & Place waypoints on the pendant, then run the 6-axis arm to sort at least 4 packages.'}
          </p>

          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={handleTeachPick}
              className={`min-h-[44px] py-2 px-2.5 rounded-xl border text-xs font-bold transition ${
                pickTaught
                  ? 'bg-emerald-950/50 border-emerald-500/45 text-emerald-200'
                  : 'bg-slate-900/80 hover:bg-slate-800 border-cyan-500/40 text-cyan-200'
              }`}
            >
              {pickTaught ? (vi ? '✓ Điểm Pick' : '✓ Pick Saved') : (vi ? '1. Dạy điểm Pick' : '1. Teach Pick')}
            </button>
            <button
              type="button"
              onClick={handleTeachPlace}
              className={`min-h-[44px] py-2 px-2.5 rounded-xl border text-xs font-bold transition ${
                placeTaught
                  ? 'bg-emerald-950/50 border-emerald-500/45 text-emerald-200'
                  : 'bg-slate-900/80 hover:bg-slate-800 border-amber-500/40 text-amber-200'
              }`}
            >
              {placeTaught ? (vi ? '✓ Điểm Place' : '✓ Place Saved') : (vi ? '2. Dạy điểm Place' : '2. Teach Place')}
            </button>
          </div>

          <button
            type="button"
            onClick={handleToggleCycle}
            className={`w-full min-h-[44px] py-2.5 px-3 rounded-xl font-bold text-xs flex items-center justify-center gap-2 transition ${
              cycleRunning
                ? 'bg-emerald-600 hover:bg-emerald-500 text-white'
                : 'bg-orange-500 hover:bg-orange-400 text-slate-950'
            }`}
          >
            <Play className="w-4 h-4 fill-current" />
            <span>
              {cycleRunning
                ? vi ? 'Tạm dừng chu kỳ phân loại' : 'Pause Sorting Cycle'
                : vi ? 'Chạy chu kỳ phân loại thử' : 'Run Test Sorting Cycle'}
            </span>
          </button>

          <div className="grid grid-cols-3 gap-1.5 text-center font-mono text-xs">
            <div className="p-2 rounded-xl bg-slate-900/80 border border-slate-700/70">
              <div className="text-[10px] text-teal-300">{vi ? 'Khay Đạt' : 'Good'}</div>
              <strong>{sortedGoodCount}</strong>
            </div>
            <div className="p-2 rounded-xl bg-slate-900/80 border border-slate-700/70">
              <div className="text-[10px] text-amber-300">{vi ? 'Khay Lỗi' : 'Reject'}</div>
              <strong>{sortedRejectCount}</strong>
            </div>
            <div className="p-2 rounded-xl bg-slate-900/80 border border-slate-700/70">
              <div className="text-[10px] text-rose-300">{vi ? 'Gắp hụt' : 'Missed'}</div>
              <strong>{missedCount}</strong>
            </div>
          </div>

          {activeCallout}
        </div>
      );
    }

    // Step 3: Verify & Reflect
    return (
      <div className="space-y-3">
        <div className="grid grid-cols-2 gap-2 font-mono text-xs">
          <div className="p-2.5 rounded-xl bg-slate-900/80 border border-slate-700/70">
            <div className="text-[11px] text-slate-400">{vi ? 'Độ chính xác' : 'Accuracy'}</div>
            <strong className={metrics.accuracyPct >= 95 ? 'text-emerald-300' : 'text-amber-300'}>
              {metrics.accuracyPct}% ({vi ? 'mục tiêu ≥ 95%' : 'target ≥ 95%'})
            </strong>
          </div>
          <div className="p-2.5 rounded-xl bg-slate-900/80 border border-slate-700/70">
            <div className="text-[11px] text-slate-400">{vi ? 'Nhịp phân loại' : 'Throughput'}</div>
            <strong className="text-cyan-300">{metrics.throughputPpm} {vi ? 'gói/phút' : 'pcs/min'}</strong>
          </div>
        </div>

        <button
          type="button"
          onClick={handleVerify}
          className={`w-full min-h-[44px] py-2.5 px-3 rounded-xl font-bold text-xs flex items-center justify-center gap-2 transition ${
            verified
              ? 'bg-emerald-600 text-white'
              : 'bg-orange-500 hover:bg-orange-400 text-slate-950'
          }`}
        >
          <ShieldCheck className="w-4 h-4" />
          <span>
            {verified
              ? vi ? '✓ Đã nghiệm thu dây chuyền robot' : '✓ Robot Cell Verified'
              : vi ? 'Xác nhận đạt chuẩn phân loại' : 'Verify Sorting Accuracy'}
          </span>
        </button>

        {activeCallout}

        <form onSubmit={handleSaveReflection} className="space-y-2 pt-2 border-t border-slate-700/60">
          <label htmlFor="robot-reflection" className="block text-xs font-semibold text-orange-300">
            {vi ? 'Phản tư nghề Robot & Tự động hóa' : 'Robotics & Automation Reflection'}
          </label>
          <textarea
            id="robot-reflection"
            rows={2}
            value={reflectionAnswer}
            onChange={(e) => setReflectionAnswer(e.target.value)}
            placeholder={
              vi
                ? 'Em thích khâu nào nhất: căn chỉnh cảm biến, tối ưu nhịp băng tải hay dạy quỹ đạo robot?'
                : 'Which part engaged you most: sensor alignment, belt pacing, or teaching waypoints?'
            }
            className="w-full rounded-xl bg-slate-900 border border-slate-700 p-2.5 text-xs text-white focus:outline-none focus:border-orange-400"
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
              className="min-h-[38px] px-3.5 py-1.5 rounded-full bg-orange-500 hover:bg-orange-400 text-slate-950 text-xs font-bold"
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
        <span className="text-slate-400">{vi ? 'Cảm biến quang' : 'Optical Gate'}</span>
        <strong className={sensorAligned ? 'text-emerald-300' : 'text-rose-400'}>
          {sensorAligned ? (vi ? 'Thẳng trục 0°' : 'Aligned 0°') : (vi ? 'Lệch 24°' : 'Tilted 24°')}
        </strong>
      </div>
      <div className="flex justify-between">
        <span className="text-slate-400">{vi ? 'Rèm sáng an toàn' : 'Light Curtain'}</span>
        <strong className="text-emerald-300">{vi ? 'Đang kích hoạt' : 'Armed'}</strong>
      </div>
      <div className="flex justify-between">
        <span className="text-slate-400">{vi ? 'Tốc độ băng tải' : 'Belt Speed'}</span>
        <strong className="text-white">{vi ? metrics.speedLabelVi : metrics.speedLabelEn}</strong>
      </div>
      <div className="flex justify-between">
        <span className="text-slate-400">{vi ? 'Đang chọn trên 3D' : 'Selected Part'}</span>
        <strong className="text-slate-200 uppercase">{selectedPart}</strong>
      </div>
    </div>
  );

  const webglFallback = (
    <div className="p-5 flex flex-col gap-4 bg-slate-950 min-h-full">
      <div role="alert" className="p-3.5 rounded-2xl bg-orange-950/60 border border-orange-500/40 text-xs text-orange-100 space-y-1">
        <div className="font-bold flex items-center gap-1.5 text-orange-300">
          <AlertTriangle className="w-4 h-4 shrink-0" />
          <span>
            {vi
              ? 'Chế độ thay thế không có đồ họa 3D (WebGL không khả dụng)'
              : 'Accessible Non-3D Fallback Mode (WebGL Unavailable)'}
          </span>
        </div>
        <p className="text-orange-100/85 m-0">
          {vi
            ? 'Bạn vẫn có thể xem sơ đồ ô robot phân loại và thực hành bảng điều khiển bên phải. Chế độ này KHÔNG đánh dấu hoàn thành phòng 3D.'
            : 'You can inspect the sorting cell schematic and practice controls on the right. This mode does NOT mark the 3D lab completed.'}
        </p>
      </div>
      <div className="rounded-2xl border border-slate-800 bg-slate-900/90 p-4 space-y-3">
        <div className="text-xs font-bold text-orange-300 uppercase tracking-wider">
          {vi ? 'Sơ đồ ô robot 6 trục phân loại cảm biến quang' : '6-Axis Optical Sorting Cell Schematic'}
        </div>
        <svg viewBox="0 0 640 190" className="w-full h-auto" role="img" aria-label="Robot sorting cell schematic">
          <rect x="40" y="120" width="560" height="44" rx="10" fill="#1e293b" stroke="#64748b" strokeWidth="2" />
          <text x="320" y="146" textAnchor="middle" fill="#cbd5e1" fontSize="12" fontWeight="bold">
            CONVEYOR · {vi ? metrics.speedLabelVi : metrics.speedLabelEn}
          </text>
          <rect x="140" y="70" width="110" height="42" rx="8" fill="#0f172a" stroke={sensorAligned ? '#22d3ee' : '#ef4444'} strokeWidth="2.5" />
          <text x="195" y="95" textAnchor="middle" fill={sensorAligned ? '#67e8f9' : '#fca5a5'} fontSize="11" fontWeight="bold">
            {sensorAligned ? 'OPTICAL: OK' : 'OPTICAL: TILT'}
          </text>
          <circle cx="330" cy="60" r="34" fill="#ea580c" stroke="#fed7aa" strokeWidth="2.5" />
          <text x="330" y="64" textAnchor="middle" fill="#fff" fontSize="12" fontWeight="bold">6-AXIS</text>
          <rect x="50" y="20" width="110" height="40" rx="8" fill="#0f766e" />
          <text x="105" y="45" textAnchor="middle" fill="#fff" fontSize="11" fontWeight="bold">GOOD: {sortedGoodCount}</text>
          <rect x="480" y="20" width="110" height="40" rx="8" fill="#b45309" />
          <text x="535" y="45" textAnchor="middle" fill="#fff" fontSize="11" fontWeight="bold">REJECT: {sortedRejectCount}</text>
        </svg>
      </div>
    </div>
  );

  return (
    <LabWorkspaceLayout
      title={vi ? 'Robot & Tự động hóa' : 'Robotics & Automation'}
      subtitle={
        vi
          ? 'Hiệu chỉnh cảm biến quang, đồng bộ tốc độ băng tải và dạy quỹ đạo Pick → Place cho cánh tay 6 trục.'
          : 'Calibrate an optical gate, synchronize belt speed, and teach Pick → Place waypoints for a 6-axis arm.'
      }
      accentColor="#fb923c"
      icon={<Bot size={19} />}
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
          ? 'Mô hình giáo dục cánh tay robot 6 trục phân loại sản phẩm theo tín hiệu cảm biến quang & rèm sáng an toàn. Nhịp độ và độ chính xác là chỉ số mô phỏng để minh họa nguyên lý tự động hóa.'
          : 'Educational 6-axis pick-and-place cell with optical gate and safety light curtain. Accuracy and pcs/min illustrate automation synchronization.'
      }
      safetyNote={
        vi
          ? 'Mô hình mô phỏng hướng nghiệp — KHÔNG thay thế đào tạo an toàn vận hành robot công nghiệp hay lập trình PLC/Teach Pendant thực tế.'
          : 'Career-exploration simulation — NOT industrial robot safety certification or real PLC/teach-pendant training.'
      }
      extraDetails={extraDetails}
      extraDetailsLabel={vi ? 'Thông số ô robot & an toàn' : 'Robot Cell & Safety Details'}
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

export default RoboticsAutomationSimulation3D;
