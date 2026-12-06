import React, { useEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import {
  AlertTriangle,
  CheckCircle2,
  PackageCheck,
  Truck,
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

export interface LogisticsLabCompletionPayload {
  labId: string;
  completedAt: string;
  summary: string;
  reflection?: string;
  metrics?: Record<string, string | number | boolean>;
}

export interface SmartLogisticsSimulation3DProps {
  onClose: () => void;
  onComplete?: (payload?: LogisticsLabCompletionPayload) => void;
}

type RoutingMode = 'single_lane' | 'dual_lane';
type ZoneFocus = 'dock1' | 'dock2' | 'conveyor';
type CameraId = 'overview' | 'agv' | 'conveyor' | 'docks';

const TARGET_THROUGHPUT = 85; // orders/hour simulated
const MAX_CONGESTION_PCT = 20;
const TARGET_EXPRESS_PCT = 90;

export const SmartLogisticsSimulation3D: React.FC<SmartLogisticsSimulation3DProps> = ({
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

  // Initial bottleneck state: single outbound lane, no express priority, conveyor overflowing 2 AGVs
  const [inspectedZone, setInspectedZone] = useState<ZoneFocus>('dock1');
  const [diagnosedBottleneck, setDiagnosedBottleneck] = useState(false);
  const [routingMode, setRoutingMode] = useState<RoutingMode>('single_lane');
  const [expressPriority, setExpressPriority] = useState(false);
  const [conveyorSpeedPct, setConveyorSpeedPct] = useState(100);
  const [agvCount, setAgvCount] = useState(2);
  const [completed3D, setCompleted3D] = useState(false);
  const [reflectionText, setReflectionText] = useState('');
  const [reflectionSaved, setReflectionSaved] = useState(false);

  // Derived warehouse flow & Takt-time metrics
  const metricsData = useMemo(() => {
    const laneCapacity = routingMode === 'dual_lane' ? 1.0 : 0.56;
    // AGV clearing capacity scales with AGV count & lane availability
    const agvClearRate = agvCount * 28 * laneCapacity; // orders/hr clearing potential
    const conveyorFeedRate = conveyorSpeedPct * 1.15; // orders/hr arriving from packing

    // Overflow occurs when conveyor feeds faster than AGVs/docks can clear
    const overflowDelta = Math.max(0, conveyorFeedRate - agvClearRate);
    const baseQueuePct = routingMode === 'single_lane' ? 42 : 8;
    const congestionPct = Math.min(
      96,
      Math.max(6, Math.round(baseQueuePct + overflowDelta * 0.68))
    );

    // Effective throughput drops when congestion chokes aisles
    const rawFlow = Math.min(conveyorFeedRate, agvClearRate);
    const chokePenalty = congestionPct > 30 ? 1 - (congestionPct - 30) * 0.0075 : 1;
    const throughputPerHr = Math.max(22, Math.round(rawFlow * chokePenalty));

    const expressOnTimePct = Math.min(
      99,
      Math.max(
        48,
        Math.round(
          (expressPriority ? 82 : 60) +
            (routingMode === 'dual_lane' ? 16 : 0) -
            Math.max(0, congestionPct - 18) * 0.45
        )
      )
    );

    const isOverflowing = overflowDelta > 14;
    const routingSolved = routingMode === 'dual_lane' && expressPriority;
    const balancedSolved =
      routingSolved &&
      throughputPerHr >= TARGET_THROUGHPUT &&
      congestionPct <= MAX_CONGESTION_PCT &&
      expressOnTimePct >= TARGET_EXPRESS_PCT;

    return {
      throughputPerHr,
      congestionPct,
      expressOnTimePct,
      isOverflowing,
      routingSolved,
      balancedSolved,
    };
  }, [routingMode, expressPriority, conveyorSpeedPct, agvCount]);

  const liveRef = useRef({
    routingMode,
    expressPriority,
    conveyorSpeedPct,
    agvCount,
    congestionPct: 82,
    isOverflowing: true,
  });
  liveRef.current = {
    routingMode,
    expressPriority,
    conveyorSpeedPct,
    agvCount,
    congestionPct: metricsData.congestionPct,
    isOverflowing: metricsData.isOverflowing,
  };

  // Orbit camera refs
  const targetOrbitRef = useRef({ theta: 0.56, phi: 1.0, radius: 11.4, lookX: 0.2, lookY: 1.0, lookZ: 0.35 });
  const currentOrbitRef = useRef({ theta: 0.56, phi: 1.0, radius: 11.4, lookX: 0.2, lookY: 1.0, lookZ: 0.35 });
  const draggingRef = useRef(false);
  const pointerDownPosRef = useRef({ x: 0, y: 0 });
  const prevPointerRef = useRef({ x: 0, y: 0 });
  const pinchDistRef = useRef<number | null>(null);

  const applyCamera = (id: string) => {
    const preset = id as CameraId;
    setCameraPreset(preset);
    if (preset === 'overview') {
      targetOrbitRef.current = { theta: 0.56, phi: 1.0, radius: 11.4, lookX: 0.2, lookY: 1.0, lookZ: 0.35 };
    } else if (preset === 'agv') {
      targetOrbitRef.current = { theta: 0.15, phi: 0.85, radius: 8.0, lookX: 0.2, lookY: 0.6, lookZ: 1.1 };
    } else if (preset === 'conveyor') {
      targetOrbitRef.current = { theta: -0.45, phi: 0.96, radius: 6.8, lookX: -2.2, lookY: 0.7, lookZ: 3.1 };
    } else {
      targetOrbitRef.current = { theta: 1.15, phi: 1.02, radius: 7.2, lookX: 3.9, lookY: 1.2, lookZ: 1.2 };
    }
  };

  useEffect(() => {
    if (!mountRef.current) return;
    const container = mountRef.current;
    const width = container.clientWidth || 840;
    const height = container.clientHeight || 500;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(42, width / height, 0.1, 110);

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

    scene.add(new THREE.AmbientLight(0xe6f4ff, 0.36));
    const keyLight = new THREE.DirectionalLight(0xfff5e4, 2.3);
    keyLight.position.set(8, 12, 7);
    keyLight.castShadow = true;
    scene.add(keyLight);

    const root = new THREE.Group();
    scene.add(root);

    const steelMat = new THREE.MeshStandardMaterial({ color: 0x475569, roughness: 0.36, metalness: 0.76 });
    const orangeBeamMat = new THREE.MeshStandardMaterial({ color: 0xf97316, roughness: 0.45, metalness: 0.3 });
    const boxMat = new THREE.MeshStandardMaterial({ color: 0xc89b6e, roughness: 0.84 });
    const expressBoxMat = new THREE.MeshStandardMaterial({ color: 0xf59e0b, roughness: 0.52 });
    const tealAgvMat = new THREE.MeshStandardMaterial({ color: 0x14b8a6, roughness: 0.32, metalness: 0.46 });
    const darkMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.5, metalness: 0.4 });
    const bumperMat = new THREE.MeshStandardMaterial({ color: 0xfacc15, emissive: 0xeab308, emissiveIntensity: 0.45 });

    const grid = new THREE.GridHelper(30, 30, 0x38bdf8, 0x263b4d);
    grid.position.y = 0.01;
    root.add(grid);

    // 3 Multi-Tier Warehouse Pallet Racks
    for (let r = 0; r < 3; r++) {
      const rx = -3.4 + r * 2.45;
      const rg = new THREE.Group();
      rg.position.set(rx, 0, -2.4);
      for (const px of [-0.95, 0.95]) {
        for (const pz of [-0.48, 0.48]) {
          const post = new THREE.Mesh(new THREE.BoxGeometry(0.1, 3.0, 0.1), steelMat);
          post.position.set(px, 1.5, pz);
          post.castShadow = true;
          rg.add(post);
        }
      }
      for (let level = 0; level < 3; level++) {
        const ly = 0.52 + level * 0.96;
        const beamF = new THREE.Mesh(new THREE.BoxGeometry(2.0, 0.08, 0.08), orangeBeamMat);
        beamF.position.set(0, ly, 0.48);
        rg.add(beamF);
        const beamB = new THREE.Mesh(new THREE.BoxGeometry(2.0, 0.08, 0.08), orangeBeamMat);
        beamB.position.set(0, ly, -0.48);
        rg.add(beamB);
        for (const bx of [-0.45, 0.45]) {
          const box = new THREE.Mesh(
            beveledBox(0.74, 0.6, 0.74),
            (r + level) % 3 === 0 ? expressBoxMat : boxMat
          );
          box.position.set(bx, ly + 0.34, 0);
          box.castShadow = true;
          rg.add(box);
        }
      }
      root.add(rg);
    }

    // Glowing Optical AGV Guide Lanes
    const laneStdMat = new THREE.MeshStandardMaterial({
      color: 0x38bdf8,
      emissive: 0x0284c7,
      emissiveIntensity: 1.4,
    });
    const laneStd = new THREE.Mesh(new THREE.BoxGeometry(8.6, 0.025, 0.16), laneStdMat);
    laneStd.position.set(0, 0.02, 0.45);
    root.add(laneStd);

    const laneExpMat = new THREE.MeshStandardMaterial({
      color: 0x34d399,
      emissive: 0x10b981,
      emissiveIntensity: 0.3,
    });
    const laneExp = new THREE.Mesh(new THREE.BoxGeometry(8.6, 0.025, 0.16), laneExpMat);
    laneExp.position.set(0, 0.02, 2.05);
    root.add(laneExp);

    // Clickable Packing Conveyor Line + Animated Cartons + Overflow Pile
    const clickableMeshes: THREE.Object3D[] = [];
    const conveyorBase = new THREE.Mesh(beveledBox(4.6, 0.42, 0.88), darkMat);
    conveyorBase.position.set(-2.1, 0.45, 3.35);
    conveyorBase.castShadow = true;
    conveyorBase.userData = { zone: 'conveyor' };
    root.add(conveyorBase);
    clickableMeshes.push(conveyorBase);

    const conveyorCartons: THREE.Mesh[] = [];
    for (let i = 0; i < 5; i++) {
      const c = new THREE.Mesh(
        beveledBox(0.52, 0.4, 0.52),
        i % 2 === 0 ? expressBoxMat : boxMat
      );
      c.position.set(-4.0 + i * 0.9, 0.86, 3.35);
      c.castShadow = true;
      c.userData = { zone: 'conveyor' };
      root.add(c);
      conveyorCartons.push(c);
    }

    // Overflow buffer cartons stacked at conveyor exit (visible when conveyor outpaces AGVs!)
    const overflowGroup = new THREE.Group();
    overflowGroup.position.set(0.65, 0, 3.35);
    for (let i = 0; i < 3; i++) {
      const ob = new THREE.Mesh(beveledBox(0.5, 0.38, 0.5), expressBoxMat);
      ob.position.set((i % 2) * 0.55, 0.2 + Math.floor(i / 2) * 0.4, (i - 1) * 0.2);
      ob.castShadow = true;
      overflowGroup.add(ob);
    }
    root.add(overflowGroup);

    // 4 Autonomous Guided Vehicles (AGV-1 .. AGV-4)
    const agvObjects: {
      group: THREE.Group;
      beaconMat: THREE.MeshStandardMaterial;
      cargoMesh: THREE.Mesh;
      offset: number;
      expressAssigned: boolean;
    }[] = [];

    for (let i = 0; i < 4; i++) {
      const ag = new THREE.Group();
      const chassis = new THREE.Mesh(beveledBox(1.2, 0.26, 0.9), tealAgvMat);
      chassis.position.set(0, 0.2, 0);
      chassis.castShadow = true;
      ag.add(chassis);

      const bumper = new THREE.Mesh(new THREE.BoxGeometry(1.25, 0.08, 0.94), bumperMat);
      bumper.position.set(0, 0.11, 0);
      ag.add(bumper);

      const expressAssigned = i % 2 === 1;
      const cargoMesh = new THREE.Mesh(
        beveledBox(0.8, 0.62, 0.68),
        expressAssigned ? expressBoxMat : boxMat
      );
      cargoMesh.position.set(0, 0.65, 0);
      cargoMesh.castShadow = true;
      ag.add(cargoMesh);

      const beaconMat = new THREE.MeshStandardMaterial({
        color: 0x38bdf8,
        emissive: 0x0ea5e9,
        emissiveIntensity: 2.0,
      });
      const beacon = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 0.14, 12), beaconMat);
      beacon.position.set(0.48, 0.4, 0);
      ag.add(beacon);

      root.add(ag);
      agvObjects.push({
        group: ag,
        beaconMat,
        cargoMesh,
        offset: i * 0.25,
        expressAssigned,
      });
    }

    // Two Outbound Loading Docks (Dock 1 Standard at z=0.45, Dock 2 Express at z=2.05)
    const buildDock = (z: number, zone: ZoneFocus) => {
      const archL = new THREE.Mesh(beveledBox(0.26, 2.3, 0.22), steelMat);
      archL.position.set(4.5, 1.15, z - 0.6);
      archL.castShadow = true;
      archL.userData = { zone };
      root.add(archL);

      const archR = new THREE.Mesh(beveledBox(0.26, 2.3, 0.22), steelMat);
      archR.position.set(4.5, 1.15, z + 0.6);
      archR.castShadow = true;
      archR.userData = { zone };
      root.add(archR);

      const header = new THREE.Mesh(beveledBox(0.32, 0.34, 1.5), darkMat);
      header.position.set(4.5, 2.32, z);
      header.castShadow = true;
      header.userData = { zone };
      root.add(header);
      clickableMeshes.push(archL, archR, header);

      const beaconMat = new THREE.MeshStandardMaterial({
        color: 0xef4444,
        emissive: 0xef4444,
        emissiveIntensity: 2.0,
      });
      const beacon = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.12, 1.22), beaconMat);
      beacon.position.set(4.5, 2.55, z);
      root.add(beacon);
      return beaconMat;
    };

    const dock1BeaconMat = buildDock(0.45, 'dock1');
    const dock2BeaconMat = buildDock(2.05, 'dock2');

    // Shared studio infrastructure (reuses labStudio.ts, hides unrelated automotive props)
    const studio = createLabStudio(scene, renderer, camera, container, 'automotive');
    const studioEnv = scene.getObjectByName('studio-environment');
    if (studioEnv) {
      studioEnv.children.forEach((child, idx) => {
        if (idx === 0) child.position.y = -0.02;
        else child.visible = false;
      });
    }

    // Raycast click on Dock 1, Dock 2, or Conveyor
    const raycaster = new THREE.Raycaster();
    const pointerNdc = new THREE.Vector2();
    const pickZone = (cx: number, cy: number) => {
      const rect = dom.getBoundingClientRect();
      pointerNdc.x = ((cx - rect.left) / rect.width) * 2 - 1;
      pointerNdc.y = -((cy - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(pointerNdc, camera);
      const hits = raycaster.intersectObjects(clickableMeshes, false);
      if (!hits.length) return;
      const z = hits[0].object.userData?.zone as ZoneFocus | undefined;
      if (z) {
        setInspectedZone(z);
        setDiagnosedBottleneck(true);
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
      targetOrbitRef.current.phi = Math.max(0.32, Math.min(1.42, targetOrbitRef.current.phi - dy * 0.007));
    };
    const onPointerUp = (e: PointerEvent) => {
      if (!draggingRef.current) return;
      draggingRef.current = false;
      if (Math.hypot(e.clientX - pointerDownPosRef.current.x, e.clientY - pointerDownPosRef.current.y) < 6) {
        pickZone(e.clientX, e.clientY);
      }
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

      // Smooth camera orbit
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

      // Update Express Lane glow
      const dual = live.routingMode === 'dual_lane';
      laneExpMat.emissiveIntensity = dual ? 1.7 : 0.12;
      laneExpMat.color.setHex(dual ? 0x34d399 : 0x475569);

      // Dock status beacons
      const dock1Col = live.congestionPct > 45 ? 0xef4444 : live.congestionPct > MAX_CONGESTION_PCT ? 0xf59e0b : 0x10b981;
      dock1BeaconMat.color.setHex(dock1Col);
      dock1BeaconMat.emissive.setHex(dock1Col);
      dock1BeaconMat.emissiveIntensity = live.congestionPct > 45 ? 1.6 + Math.sin(elapsed * 9) * 0.8 : 1.7;

      const dock2Col = dual ? (live.expressPriority ? 0x10b981 : 0x38bdf8) : 0x475569;
      dock2BeaconMat.color.setHex(dock2Col);
      dock2BeaconMat.emissive.setHex(dock2Col);
      dock2BeaconMat.emissiveIntensity = dual ? 1.9 : 0.25;

      // Animate conveyor belt cartons proportional to conveyorSpeedPct
      const convSpeed = (live.conveyorSpeedPct / 100) * 1.45;
      conveyorCartons.forEach((carton, idx) => {
        const u = (elapsed * convSpeed * 0.24 + idx / conveyorCartons.length) % 1;
        carton.position.x = -4.1 + u * 4.1;
      });
      overflowGroup.visible = live.isOverflowing;

      // Animate active AGV carts along guide lanes (slow down visibly when congested!)
      const agvSpeed = live.congestionPct > 45 ? 0.11 : live.congestionPct > MAX_CONGESTION_PCT ? 0.2 : 0.34;
      agvObjects.forEach((agv, idx) => {
        agv.group.visible = idx < live.agvCount;
        if (!agv.group.visible) return;
        const onExpressLane = dual && agv.expressAssigned;
        const targetZ = onExpressLane ? 2.05 : 0.45;
        agv.group.position.z += (targetZ - agv.group.position.z) * 0.12;
        const u = (elapsed * agvSpeed + agv.offset) % 1;
        agv.group.position.x = -3.8 + u * 7.6;

        const bCol = live.congestionPct > 45 ? 0xef4444 : onExpressLane ? 0x34d399 : 0x38bdf8;
        agv.beaconMat.color.setHex(bCol);
        agv.beaconMat.emissive.setHex(bCol);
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
      studio.dispose();
      renderer.dispose();
    };
  }, []);

  const handleReset = () => {
    setActiveStep(0);
    setInspectedZone('dock1');
    setDiagnosedBottleneck(false);
    setRoutingMode('single_lane');
    setExpressPriority(false);
    setConveyorSpeedPct(100);
    setAgvCount(2);
    setCompleted3D(false);
    setReflectionSaved(false);
    applyCamera('overview');
  };

  const handleFinish = (e?: React.FormEvent) => {
    e?.preventDefault();
    if (webglError || contextLost || !metricsData.balancedSolved) return;
    setCompleted3D(true);
    if (reflectionText.trim()) setReflectionSaved(true);
    onComplete?.({
      labId: 'smart_logistics',
      completedAt: new Date().toISOString(),
      summary: vi
        ? `Tối ưu kho vận AGV: phân luồng 2 làn Express, ${agvCount} xe AGV, băng tải ${conveyorSpeedPct}% → thông lượng ${metricsData.throughputPerHr} đơn/giờ, tắc nghẽn ${metricsData.congestionPct}%, đơn gấp đúng hạn ${metricsData.expressOnTimePct}%.`
        : `Optimized AGV warehouse: dual Express routing, ${agvCount} AGVs, ${conveyorSpeedPct}% conveyor → ${metricsData.throughputPerHr} orders/h, ${metricsData.congestionPct}% congestion, ${metricsData.expressOnTimePct}% express on-time.`,
      reflection: reflectionText.trim() || undefined,
      metrics: {
        throughputPerHr: metricsData.throughputPerHr,
        congestionPct: metricsData.congestionPct,
        expressOnTimePct: metricsData.expressOnTimePct,
        agvCount,
        conveyorSpeedPct,
      },
    });
  };

  const steps: LabStepItem[] = [
    { id: 'inspect', shortLabel: vi ? 'Khảo sát nút thắt kho' : 'Inspect Bottleneck', done: diagnosedBottleneck || activeStep > 0 },
    { id: 'routing', shortLabel: vi ? 'Phân luồng AGV & Express' : 'Route AGVs & Express', done: metricsData.routingSolved },
    { id: 'balance', shortLabel: vi ? 'Cân chỉnh băng tải & AGV' : 'Balance Conveyor & AGVs', done: metricsData.balancedSolved },
    { id: 'verify', shortLabel: vi ? 'Xác nhận KPI & Phản tư' : 'Verify KPIs & Reflect', done: completed3D },
  ];

  const metrics: LabMetricPill[] = [
    {
      label: vi ? 'Thông lượng' : 'Throughput',
      value: `${metricsData.throughputPerHr} ${vi ? 'đơn/h' : 'ord/h'}`,
      tone: metricsData.throughputPerHr >= TARGET_THROUGHPUT ? 'ok' : metricsData.throughputPerHr >= 65 ? 'warn' : 'danger',
    },
    {
      label: vi ? 'Tắc nghẽn' : 'Congestion',
      value: `${metricsData.congestionPct}%`,
      tone: metricsData.congestionPct <= MAX_CONGESTION_PCT ? 'ok' : metricsData.congestionPct <= 45 ? 'warn' : 'danger',
    },
    {
      label: vi ? 'Đơn gấp đúng hạn' : 'Express On-Time',
      value: `${metricsData.expressOnTimePct}%`,
      tone: metricsData.expressOnTimePct >= TARGET_EXPRESS_PCT ? 'ok' : metricsData.expressOnTimePct >= 75 ? 'warn' : 'danger',
    },
  ];

  const cameraPresets: LabCameraPreset[] = [
    { id: 'overview', label: vi ? 'Toàn cảnh' : 'Overview' },
    { id: 'agv', label: vi ? 'Tuyến AGV' : 'AGV Lanes' },
    { id: 'conveyor', label: vi ? 'Băng tải' : 'Conveyor' },
    { id: 'docks', label: vi ? 'Cửa xuất' : 'Docks' },
  ];

  const legend: LabLegendItem[] = [
    { color: '#38bdf8', label: vi ? 'Làn tiêu chuẩn' : 'Standard lane' },
    { color: '#34d399', label: vi ? 'Làn Express' : 'Express lane' },
    { color: '#ef4444', label: vi ? 'Nút thắt tắc nghẽn' : 'Bottleneck' },
  ];

  const stepContent = (
    <div className="space-y-3.5 text-sm">
      {activeStep === 0 && (
        <>
          <p className="text-slate-200 leading-relaxed">
            {metricsData.balancedSolved
              ? vi
                ? `Kho đã thông suốt với 2 làn AGV song song: thông lượng đạt ${metricsData.throughputPerHr} đơn/h, tắc nghẽn giảm còn ${metricsData.congestionPct}% và đơn gấp đúng hạn ${metricsData.expressOnTimePct}%.`
                : `Warehouse flow is balanced across dual AGV lanes: ${metricsData.throughputPerHr} ord/h throughput, ${metricsData.congestionPct}% congestion, and ${metricsData.expressOnTimePct}% express on-time.`
              : routingMode === 'dual_lane'
                ? vi
                  ? `Cửa Express 2 đã mở (tắc nghẽn ${metricsData.congestionPct}%, thông lượng ${metricsData.throughputPerHr} đơn/h). Hãy tiếp tục cân chỉnh ưu tiên Express, số xe AGV và tốc độ băng tải để đạt mục tiêu.`
                  : `Express Dock 2 is open (${metricsData.congestionPct}% congestion, ${metricsData.throughputPerHr} ord/h). Continue tuning Express priority, AGV count, and conveyor speed to meet targets.`
                : vi
                  ? `Kho thương mại điện tử đang gặp nút thắt ở Cửa xuất 1 (tắc nghẽn ${metricsData.congestionPct}%, thông lượng ${metricsData.throughputPerHr} đơn/h), đơn giao gấp bị chậm trong khi Cửa xuất Express 2 đang đóng.`
                  : `The e-commerce fulfillment hub is bottlenecked at Outbound Dock 1 (${metricsData.congestionPct}% congestion, ${metricsData.throughputPerHr} ord/h), delaying express orders while Express Dock 2 sits closed.`}
          </p>
          <div className="grid grid-cols-3 gap-1.5 text-xs">
            {(
              [
                ['dock1', vi ? 'Cửa xuất 1' : 'Dock 1'],
                ['dock2', vi ? 'Cửa Express 2' : 'Express Dock 2'],
                ['conveyor', vi ? 'Băng tải' : 'Conveyor'],
              ] as const
            ).map(([z, lbl]) => (
              <button
                type="button"
                key={z}
                onClick={() => {
                  setInspectedZone(z);
                  setDiagnosedBottleneck(true);
                }}
                className={`p-2 rounded-xl border font-semibold ${
                  inspectedZone === z
                    ? 'bg-teal-500/20 border-teal-400 text-white'
                    : 'bg-white/5 border-white/10 text-slate-300'
                }`}
              >
                {lbl}
              </button>
            ))}
          </div>
          <div
            className={`p-3 rounded-xl border text-xs ${
              metricsData.balancedSolved
                ? 'bg-emerald-500/15 border-emerald-400/35 text-emerald-100'
                : 'bg-amber-500/15 border-amber-400/35 text-amber-100'
            }`}
          >
            {inspectedZone === 'dock1'
              ? routingMode === 'dual_lane' && metricsData.congestionPct <= MAX_CONGESTION_PCT
                ? vi
                  ? `Cửa xuất 1: Luồng hàng tiêu chuẩn thông thoáng (${metricsData.congestionPct}% tắc nghẽn) nhờ đã chia tải sang làn Express.`
                  : `Dock 1: Standard outbound flow is clear (${metricsData.congestionPct}% congestion) after offloading urgent traffic to Express.`
                : vi
                  ? `Cửa xuất 1: Mức tắc nghẽn hiện tại ${metricsData.congestionPct}% do luồng AGV dồn vào 1 làn hoặc tốc độ đẩy hàng vượt công suất.`
                  : `Dock 1: Currently at ${metricsData.congestionPct}% congestion from single-lane queueing or conveyor feed mismatch.`
              : inspectedZone === 'dock2'
                ? routingMode === 'dual_lane'
                  ? vi
                    ? `Cửa Express 2: Đã mở làn song song (${expressPriority ? 'đang ưu tiên đơn gấp' : 'chưa bật ưu tiên đơn gấp'}), tỷ lệ đúng hạn đạt ${metricsData.expressOnTimePct}%.`
                    : `Express Dock 2: Parallel lane is open (${expressPriority ? 'express priority active' : 'express priority off'}), express on-time at ${metricsData.expressOnTimePct}%.`
                  : vi
                    ? 'Cửa Express 2: Làn xuất nhanh chưa được mở để tách riêng các kiện hàng màu vàng cam.'
                    : 'Express Dock 2: Express guide lane is disabled, leaving priority amber orders stuck in standard queues.'
                : metricsData.isOverflowing
                  ? vi
                    ? `Băng tải đóng gói đang chạy ${conveyorSpeedPct}%, đẩy hàng nhanh hơn năng lực chở của ${agvCount} xe AGV gây dồn ứ đầu băng tải.`
                    : `Packing conveyor runs at ${conveyorSpeedPct}%, outpacing ${agvCount} AGVs and piling overflow cartons at the buffer.`
                  : vi
                    ? `Băng tải đóng gói (${conveyorSpeedPct}%) đang khớp nhịp ổn định với ${agvCount} xe AGV, không còn dồn ứ đầu ra.`
                    : `Packing conveyor (${conveyorSpeedPct}%) is well balanced with ${agvCount} AGVs with zero exit buffer pile-up.`}
          </div>
        </>
      )}

      {activeStep === 1 && (
        <>
          <p className="text-slate-200 leading-relaxed">
            {vi
              ? 'Mở làn phân luồng song song cho xe AGV và bật ưu tiên đơn gấp để tách dòng hàng Express ra khỏi hàng thường.'
              : 'Enable parallel dual-lane AGV routing and Express priority to separate urgent parcels from standard flow.'}
          </p>
          <div className="space-y-2.5">
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setRoutingMode('single_lane')}
                className={`p-2.5 rounded-xl border text-xs font-semibold ${
                  routingMode === 'single_lane'
                    ? 'bg-amber-500/25 border-amber-400 text-amber-100'
                    : 'bg-white/5 border-white/10 text-slate-300'
                }`}
              >
                {vi ? '1 làn chung (Tắc)' : 'Single Lane'}
              </button>
              <button
                type="button"
                onClick={() => setRoutingMode('dual_lane')}
                className={`p-2.5 rounded-xl border text-xs font-semibold ${
                  routingMode === 'dual_lane'
                    ? 'bg-emerald-500 text-slate-950 border-emerald-400'
                    : 'bg-white/5 border-white/10 text-slate-300'
                }`}
              >
                {vi ? '2 làn song song' : 'Dual Parallel Lanes'}
              </button>
            </div>

            <div className="flex items-center justify-between gap-2 p-2.5 rounded-xl bg-white/5 border border-white/10">
              <div className="text-xs">
                <div className="font-semibold text-white">
                  {vi ? 'Ưu tiên làn xuất nhanh (Express)' : 'Express Outbound Priority'}
                </div>
                <div className="text-[11px] text-slate-400">
                  {vi ? 'Tách kiện cam sang Cửa Express 2' : 'Routes amber priority pallets to Dock 2'}
                </div>
              </div>
              <button
                type="button"
                role="switch"
                aria-checked={expressPriority}
                onClick={() => setExpressPriority((v) => !v)}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold ${
                  expressPriority ? 'bg-teal-400 text-slate-950' : 'bg-slate-800 text-slate-300 border border-white/15'
                }`}
              >
                {expressPriority ? (vi ? 'Bật' : 'ON') : vi ? 'Tắt' : 'OFF'}
              </button>
            </div>

            {metricsData.routingSolved && (
              <div className="p-2.5 rounded-xl bg-emerald-500/15 border border-emerald-400/35 text-xs text-emerald-200 flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 shrink-0" />
                <span>
                  {vi
                    ? 'Làn Express đã thông thoáng! Sang Bước 3 để cân chỉnh tốc độ băng tải khớp với đội xe AGV.'
                    : 'Express lane is flowing! Continue to Step 3 to balance conveyor speed with AGV fleet capacity.'}
                </span>
              </div>
            )}
          </div>
        </>
      )}

      {activeStep === 2 && (
        <>
          <p className="text-slate-200 leading-relaxed">
            {vi
              ? 'Cân chỉnh tốc độ băng tải đóng gói với số lượng xe AGV để đạt ≥ 85 đơn/giờ mà không bị dồn ứ (tắc nghẽn ≤ 20%).'
              : 'Balance packing conveyor speed and active AGV count to reach ≥ 85 orders/h while keeping congestion ≤ 20%.'}
          </p>

          <div className="space-y-3">
            <div className="space-y-1">
              <div className="flex justify-between text-xs">
                <label htmlFor="logi-agv" className="text-slate-200 font-semibold">
                  {vi ? 'Số xe AGV vận hành' : 'Active AGV Fleet'}
                </label>
                <span className="font-mono font-bold text-teal-300">{agvCount} AGV</span>
              </div>
              <input
                id="logi-agv"
                type="range"
                min={2}
                max={4}
                step={1}
                value={agvCount}
                onChange={(e) => setAgvCount(Number(e.target.value))}
                className="w-full cursor-pointer"
              />
            </div>

            <div className="space-y-1">
              <div className="flex justify-between text-xs">
                <label htmlFor="logi-conv" className="text-slate-200 font-semibold">
                  {vi ? 'Tốc độ băng tải đóng gói' : 'Packing Conveyor Speed'}
                </label>
                <span className="font-mono font-bold text-amber-300">{conveyorSpeedPct}%</span>
              </div>
              <input
                id="logi-conv"
                type="range"
                min={40}
                max={100}
                step={5}
                value={conveyorSpeedPct}
                onChange={(e) => setConveyorSpeedPct(Number(e.target.value))}
                className="w-full cursor-pointer"
              />
            </div>

            {metricsData.isOverflowing && (
              <div role="status" className="p-2.5 rounded-xl bg-amber-500/15 border border-amber-400/40 text-xs text-amber-200 flex items-start gap-2">
                <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
                <span>
                  {vi
                    ? 'Dồn ứ đầu băng tải! Tốc độ băng tải đang cao hơn năng lực bốc xếp của đội AGV — hãy tăng số xe AGV hoặc giảm nhẹ tốc độ băng tải.'
                    : 'Buffer pile-up! Conveyor feed exceeds AGV clearing capacity — add AGVs or dial back conveyor speed.'}
                </span>
              </div>
            )}
          </div>
        </>
      )}

      {activeStep === 3 && (
        <form onSubmit={handleFinish} className="space-y-3">
          <div className="space-y-1.5 text-xs">
            <div className={`p-2 rounded-lg flex items-center gap-2 ${metricsData.throughputPerHr >= TARGET_THROUGHPUT ? 'bg-emerald-500/15 text-emerald-200' : 'bg-white/5 text-slate-400'}`}>
              <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
              <span>{vi ? `Thông lượng ≥ ${TARGET_THROUGHPUT} đơn/giờ (hiện tại: ${metricsData.throughputPerHr})` : `Throughput ≥ ${TARGET_THROUGHPUT} ord/h (now: ${metricsData.throughputPerHr})`}</span>
            </div>
            <div className={`p-2 rounded-lg flex items-center gap-2 ${metricsData.congestionPct <= MAX_CONGESTION_PCT ? 'bg-emerald-500/15 text-emerald-200' : 'bg-white/5 text-slate-400'}`}>
              <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
              <span>{vi ? `Tắc nghẽn ≤ ${MAX_CONGESTION_PCT}% (hiện tại: ${metricsData.congestionPct}%)` : `Congestion ≤ ${MAX_CONGESTION_PCT}% (now: ${metricsData.congestionPct}%)`}</span>
            </div>
            <div className={`p-2 rounded-lg flex items-center gap-2 ${metricsData.expressOnTimePct >= TARGET_EXPRESS_PCT ? 'bg-emerald-500/15 text-emerald-200' : 'bg-white/5 text-slate-400'}`}>
              <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
              <span>{vi ? `Đơn gấp đúng hạn ≥ ${TARGET_EXPRESS_PCT}% (hiện tại: ${metricsData.expressOnTimePct}%)` : `Express on-time ≥ ${TARGET_EXPRESS_PCT}% (now: ${metricsData.expressOnTimePct}%)`}</span>
            </div>
          </div>

          <textarea
            rows={3}
            value={reflectionText}
            onChange={(e) => setReflectionText(e.target.value)}
            placeholder={
              vi
                ? 'Phản tư ngắn: Vì sao chạy băng tải 100% tốc độ đôi khi lại làm tổng thông lượng kho thấp hơn so với nhịp cân bằng?'
                : 'Brief reflection: Why can running a conveyor at 100% actually lower total warehouse throughput compared to balanced flow?'
            }
            className="w-full rounded-xl bg-slate-900/90 border border-white/15 p-2.5 text-xs text-white focus:outline-none focus:border-teal-400"
          />

          <button
            type="submit"
            disabled={!metricsData.balancedSolved || webglError || contextLost}
            className="w-full py-2.5 px-4 rounded-xl bg-teal-400 hover:bg-teal-300 disabled:bg-slate-800 disabled:text-slate-500 text-slate-950 text-xs font-bold inline-flex items-center justify-center gap-1.5"
          >
            <PackageCheck className="w-4 h-4" />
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
          ? 'Thiết bị không khởi tạo được đồ họa 3D WebGL. Em vẫn có thể thực hành phân luồng AGV, mở làn Express và cân bằng tốc độ băng tải ở bảng điều khiển bên phải.'
          : 'WebGL 3D is unavailable. You can still practice dual-lane AGV routing, Express priority, and conveyor Takt-time balancing on the right panel.'}
      </p>
      <div className="grid grid-cols-3 gap-2 text-xs font-mono">
        <div className="p-2.5 rounded-xl bg-slate-900 border border-white/15">
          <div className="text-slate-400">{vi ? 'Thông lượng' : 'Throughput'}</div>
          <div className="font-bold text-teal-300">{metricsData.throughputPerHr} ord/h</div>
        </div>
        <div className="p-2.5 rounded-xl bg-slate-900 border border-white/15">
          <div className="text-slate-400">{vi ? 'Tắc nghẽn' : 'Congestion'}</div>
          <div className="font-bold text-amber-300">{metricsData.congestionPct}%</div>
        </div>
        <div className="p-2.5 rounded-xl bg-slate-900 border border-white/15">
          <div className="text-slate-400">Express</div>
          <div className="font-bold text-emerald-300">{metricsData.expressOnTimePct}%</div>
        </div>
      </div>
    </div>
  );

  return (
    <LabWorkspaceLayout
      title={vi ? 'Kho vận Thông minh & Điều phối AGV 3D' : 'Smart Warehouse & AGV Logistics 3D'}
      subtitle={
        vi
          ? 'Giải quyết nút thắt tắc nghẽn cửa xuất hàng, phân luồng xe tự hành AGV và cân bằng nhịp băng tải.'
          : 'Resolve outbound loading bottlenecks, route autonomous AGVs, and balance packing conveyor flow.'
      }
      accentColor="#2dd4bf"
      icon={<Truck size={18} />}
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
          ? 'Mô hình lưu lượng đơn/giờ, mức tắc nghẽn (%) và thời gian giao gấp sử dụng quan hệ cân bằng nhịp sản xuất (Takt-time) đơn giản hóa cho mục đích học tập hướng nghiệp.'
          : 'Simulated orders/hour, congestion (%), and express on-time metrics follow a simplified educational Takt-time warehouse model.'
      }
      safetyNote={
        vi
          ? 'Mô phỏng giáo dục quy trình điều phối kho — trong kho vận tự động thực tế cần tuân thủ vùng an toàn LiDAR của AGV, lối đi bộ phân tách và trang bị bảo hộ lao động.'
          : 'Educational logistics dispatch model — real automated warehouses require AGV LiDAR safety zones, separated walkways, and full PPE.'
      }
      extraDetails={
        <p className="text-xs text-slate-300 leading-relaxed">
          {vi
            ? 'Gợi ý: Mở phân luồng 2 làn + bật ưu tiên Express + chọn 4 xe AGV và tốc độ băng tải 75–85% để tối đa thông lượng mà không tràn đầu băng tải.'
            : 'Tip: Enable dual-lane routing + Express priority + 4 AGVs with 75–85% conveyor speed to maximize throughput without buffer overflow.'}
        </p>
      }
      extraDetailsLabel={vi ? 'Gợi ý cân bằng nhịp kho' : 'Flow Balancing Tip'}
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

export default SmartLogisticsSimulation3D;
