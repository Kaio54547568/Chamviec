import { beveledBox } from './labGeometry';
import { createLabStudio } from './labStudio';
import { LabToolbar } from './LabToolbar';
import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { 
  Cpu, 
  RotateCcw, 
  X, 
  CheckCircle2, 
  AlertTriangle,
  Play, 
  Layers, 
  HelpCircle, 
  Sparkles,
  Activity,
  Zap,
  Radio,
  Eye,
  Info
} from 'lucide-react';
import { useLanguage } from '../../i18n/LanguageContext';

interface SemiconductorSimulation3DProps {
  onClose: () => void;
  onComplete?: () => void;
}

// 4 phases of semiconductor value chain
type ValueChainPhase = 'design' | 'fab' | 'packaging' | 'testing';

export const SemiconductorSimulation3D: React.FC<SemiconductorSimulation3DProps> = ({ onClose, onComplete }) => {
  const { t, language } = useLanguage();
  const mountRef = useRef<HTMLDivElement>(null);
  const [webglError,setWebglError]=useState(false);

  // Simulation State
  const [selectedPhase, setSelectedPhase] = useState<ValueChainPhase>('testing');
  const [chipRotationDeg, setChipRotationDeg] = useState<number>(180); // Start misaligned (180deg) to require student interaction!
  const [isChipPlaced, setIsChipPlaced] = useState<boolean>(false);
  const [probesConnected, setProbesConnected] = useState<boolean>(false);
  const [diagnosticState, setDiagnosticState] = useState<'idle' | 'running' | 'success' | 'failed'>('idle');
  const diagnosticRef=useRef(diagnosticState); diagnosticRef.current=diagnosticState;
  const [diagnosticMessage, setDiagnosticMessage] = useState<string>('');
  const [activeViewMode, setActiveViewMode] = useState<'testbed' | 'wafer' | 'die'>('testbed');
  const [reflectionAnswer, setReflectionAnswer] = useState<string>('');
  const [reflectionSaved, setReflectionSaved] = useState<boolean>(false);

  // Three.js References
  const sceneRef = useRef<THREE.Scene | null>(null);
  const rendererRef = useRef<THREE.WebGLRenderer | null>(null);
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);
  const animFrameIdRef = useRef<number | null>(null);

  // Meshes groups
  const testbedGroupRef = useRef<THREE.Group | null>(null);
  const waferGroupRef = useRef<THREE.Group | null>(null);
  const chipMeshRef = useRef<THREE.Group | null>(null);
  const probeLeftRef = useRef<THREE.Group | null>(null);
  const probeRightRef = useRef<THREE.Group | null>(null);
  const pin1MarkerRef = useRef<THREE.Mesh | null>(null);
  const glowLightRef = useRef<THREE.PointLight | null>(null);
  const targetChipYRef = useRef<number>(2.6);
  const targetChipRotRef = useRef<number>(Math.PI);
  const targetProbeOffsetRef = useRef<number>(0);

  // Orbit rotation interaction
  const isDraggingRef = useRef(false);
  const previousMousePositionRef = useRef({ x: 0, y: 0 });
  const cameraAngleRef = useRef({ theta: Math.PI / 3.5, phi: Math.PI / 3, radius: 14 });

  const updateCamera = () => {
    if (!cameraRef.current) return;
    const { theta, phi, radius } = cameraAngleRef.current;
    cameraRef.current.position.x = radius * Math.sin(phi) * Math.sin(theta);
    cameraRef.current.position.y = radius * Math.cos(phi);
    cameraRef.current.position.z = radius * Math.sin(phi) * Math.cos(theta);
    cameraRef.current.lookAt(0, 0, 0);
  };

  useEffect(() => {
    if (!mountRef.current) return;

    const width = mountRef.current.clientWidth || 800;
    const height = mountRef.current.clientHeight || 500;

    // 1. Scene
    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x0a0f1d);
    sceneRef.current = scene;

    // 2. Camera
    const camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 100);
    cameraRef.current = camera;
    updateCamera();

    // 3. Renderer
    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false });
      renderer.setSize(width, height);
      renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
      renderer.shadowMap.enabled = true;
      renderer.shadowMap.type = THREE.PCFSoftShadowMap;
      mountRef.current.appendChild(renderer.domElement);
      rendererRef.current = renderer;
    } catch (err) {
      setWebglError(true);
      console.warn('WebGL init failed:', err);
      return;
    }

    // 4. Lights
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.7);
    scene.add(ambientLight);

    const dirLight = new THREE.DirectionalLight(0xffffff, 1.2);
    dirLight.position.set(8, 14, 8);
    dirLight.castShadow = true;
    dirLight.shadow.mapSize.width = 1024;
    dirLight.shadow.mapSize.height = 1024;
    scene.add(dirLight);

    // Blue diagnostic glow light
    const glowLight = new THREE.PointLight(0x06b6d4, 0, 10);
    glowLight.position.set(0, 2, 0);
    scene.add(glowLight);
    glowLightRef.current = glowLight;

    // Grid Floor
    const gridHelper = new THREE.GridHelper(20, 20, 0x1e293b, 0x0f172a);
    gridHelper.position.y = -2;
    scene.add(gridHelper);

    // ==========================================
    // BUILD 3D TESTBED & ATE SOCKET
    // ==========================================
    const testbedGroup = new THREE.Group();
    testbedGroupRef.current = testbedGroup;
    scene.add(testbedGroup);

    // Main Test PCB Board (Dark Green Glossy)
    const pcbGeo = beveledBox(9, 0.4, 7);
    const pcbMat = new THREE.MeshStandardMaterial({
      color: 0x064e3b, // Deep PCB emerald green
      roughness: 0.3,
      metalness: 0.2
    });
    const pcbMesh = new THREE.Mesh(pcbGeo, pcbMat);
    pcbMesh.receiveShadow = true;
    testbedGroup.add(pcbMesh);

    // Golden Copper Traces on PCB
    const traceMat = new THREE.MeshStandardMaterial({
      color: 0xd97706,
      roughness: 0.2,
      metalness: 0.9
    });
    for (let i = -3; i <= 3; i += 0.8) {
      const traceGeo = beveledBox(0.12, 0.02, 6);
      const traceMesh = new THREE.Mesh(traceGeo, traceMat);
      traceMesh.position.set(i, 0.21, 0);
      testbedGroup.add(traceMesh);
    }

    // Socket Base (Black Thermoplastic with central pin bed)
    const socketBaseGeo = beveledBox(4.2, 0.5, 4.2);
    const socketBaseMat = new THREE.MeshStandardMaterial({
      color: 0x18181b,
      roughness: 0.6,
      metalness: 0.1
    });
    const socketBase = new THREE.Mesh(socketBaseGeo, socketBaseMat);
    socketBase.position.set(0, 0.4, 0);
    testbedGroup.add(socketBase);

    // Socket Cavity (where chip goes in)
    const cavityGeo = beveledBox(3.2, 0.1, 3.2);
    const cavityMat = new THREE.MeshStandardMaterial({
      color: 0x09090b,
      roughness: 0.8
    });
    const cavity = new THREE.Mesh(cavityGeo, cavityMat);
    cavity.position.set(0, 0.61, 0);
    testbedGroup.add(cavity);

    // Gold Contact Pins Grid inside Socket (8x8 tiny pins)
    const pinMat = new THREE.MeshStandardMaterial({
      color: 0xf59e0b,
      metalness: 0.95,
      roughness: 0.1
    });
    const pinGeo = new THREE.CylinderGeometry(0.04, 0.04, 0.15, 6);
    for (let px = -1.2; px <= 1.2; px += 0.4) {
      for (let pz = -1.2; pz <= 1.2; pz += 0.4) {
        const pinMesh = new THREE.Mesh(pinGeo, pinMat);
        pinMesh.position.set(px, 0.68, pz);
        testbedGroup.add(pinMesh);
      }
    }

    // SOCKET PIN 1 ALIGNMENT TRIANGLE MARK (Top-Left corner of socket: x=-1.4, z=-1.4)
    const socketMarkGeo = new THREE.ConeGeometry(0.18, 0.2, 3);
    const socketMarkMat = new THREE.MeshBasicMaterial({ color: 0xef4444 }); // Red indicator on socket
    const socketMark = new THREE.Mesh(socketMarkGeo, socketMarkMat);
    socketMark.rotation.x = Math.PI / 2;
    socketMark.position.set(-1.6, 0.66, -1.6);
    testbedGroup.add(socketMark);

    // ==========================================
    // BUILD CHIP (BGA Package Substrate + Bare Die + Pin 1 Notch)
    // ==========================================
    const chipGroup = new THREE.Group();
    chipMeshRef.current = chipGroup;
    chipGroup.position.set(0, isChipPlaced ? 0.8 : 2.5, 0);
    chipGroup.rotation.y = (chipRotationDeg * Math.PI) / 180;
    testbedGroup.add(chipGroup);

    // 1. Organic BGA Substrate (Dark Green / Blue Laminate)
    const substrateGeo = beveledBox(3.0, 0.2, 3.0);
    const substrateMat = new THREE.MeshStandardMaterial({
      color: 0x0f766e,
      roughness: 0.4,
      metalness: 0.3
    });
    const substrateMesh = new THREE.Mesh(substrateGeo, substrateMat);
    chipGroup.add(substrateMesh);

    // 2. Silicon Bare Die in center (Glossy Iridescent Lithographic Die)
    const dieCanvas = document.createElement('canvas');
    dieCanvas.width = 256;
    dieCanvas.height = 256;
    const dctx = dieCanvas.getContext('2d');
    if (dctx) {
      const grad = dctx.createLinearGradient(0, 0, 256, 256);
      grad.addColorStop(0, '#0f172a');
      grad.addColorStop(0.5, '#1e3a5f');
      grad.addColorStop(1, '#115e59');
      dctx.fillStyle = grad;
      dctx.fillRect(0, 0, 256, 256);
      // Core macro blocks (CPU/NPU/SRAM arrays)
      const blocks = [
        [18, 18, 96, 96, '#0284c7'],
        [130, 18, 108, 60, '#14b8a6'],
        [130, 92, 108, 72, '#38bdf8'],
        [18, 130, 96, 108, '#0d9488'],
        [130, 178, 108, 60, '#6366f1'],
      ] as const;
      blocks.forEach(([bx, by, bw, bh, col]) => {
        dctx.fillStyle = col + '55';
        dctx.fillRect(bx, by, bw, bh);
        dctx.strokeStyle = col;
        dctx.lineWidth = 2;
        dctx.strokeRect(bx, by, bw, bh);
        dctx.strokeStyle = 'rgba(224,242,254,0.32)';
        dctx.lineWidth = 1;
        for (let gx = bx + 8; gx < bx + bw; gx += 8) {
          dctx.beginPath(); dctx.moveTo(gx, by); dctx.lineTo(gx, by + bh); dctx.stroke();
        }
        for (let gy = by + 8; gy < by + bh; gy += 8) {
          dctx.beginPath(); dctx.moveTo(bx, gy); dctx.lineTo(bx + bw, gy); dctx.stroke();
        }
      });
      // Perimeter gold bond pads
      dctx.fillStyle = '#facc15';
      for (let i = 16; i <= 240; i += 14) {
        dctx.fillRect(i, 4, 6, 6);
        dctx.fillRect(i, 246, 6, 6);
        dctx.fillRect(4, i, 6, 6);
        dctx.fillRect(246, i, 6, 6);
      }
    }
    const dieTexture = new THREE.CanvasTexture(dieCanvas);
    dieTexture.colorSpace = THREE.SRGBColorSpace;
    const dieGeo = beveledBox(1.85, 0.14, 1.85);
    const dieMat = new THREE.MeshPhysicalMaterial({
      map: dieTexture,
      emissiveMap: dieTexture,
      emissive: 0x38bdf8,
      emissiveIntensity: 0.42,
      iridescence: 0.9,
      iridescenceIOR: 1.45,
      clearcoat: 1,
      clearcoatRoughness: 0.08,
      roughness: 0.12,
      metalness: 0.85,
    });
    const dieMesh = new THREE.Mesh(dieGeo, dieMat);
    dieMesh.position.set(0, 0.15, 0);
    chipGroup.add(dieMesh);

    // Gold wire-bonding micro-arcs connecting die perimeter to BGA substrate
    const wireMat = new THREE.MeshStandardMaterial({ color: 0xfbbf24, metalness: 0.96, roughness: 0.15 });
    for (let i = -0.68; i <= 0.68; i += 0.34) {
      for (const side of [-1, 1]) {
        const arcX = new THREE.CatmullRomCurve3([
          new THREE.Vector3(side * 0.88, 0.21, i),
          new THREE.Vector3(side * 1.05, 0.32, i),
          new THREE.Vector3(side * 1.24, 0.11, i),
        ]);
        chipGroup.add(new THREE.Mesh(new THREE.TubeGeometry(arcX, 8, 0.011, 5, false), wireMat));
        const arcZ = new THREE.CatmullRomCurve3([
          new THREE.Vector3(i, 0.21, side * 0.88),
          new THREE.Vector3(i, 0.32, side * 1.05),
          new THREE.Vector3(i, 0.11, side * 1.24),
        ]);
        chipGroup.add(new THREE.Mesh(new THREE.TubeGeometry(arcZ, 8, 0.011, 5, false), wireMat));
      }
    }

    // SMD decoupling capacitors around the ATE test socket
    const smdBodyMat = new THREE.MeshStandardMaterial({ color: 0x92400e, roughness: 0.45, metalness: 0.2 });
    const smdCapMat = new THREE.MeshStandardMaterial({ color: 0xd4d4d8, roughness: 0.2, metalness: 0.92 });
    for (let s = -2.4; s <= 2.4; s += 0.6) {
      for (const zSide of [-2.7, 2.7]) {
        const smd = new THREE.Mesh(beveledBox(0.22, 0.1, 0.12), smdBodyMat);
        smd.position.set(s, 0.25, zSide);
        testbedGroup.add(smd);
        const cap = new THREE.Mesh(beveledBox(0.05, 0.105, 0.125), smdCapMat);
        cap.position.set(s + 0.09, 0.25, zSide);
        testbedGroup.add(cap);
      }
    }

    // Animated Data Pulse Beads along PCB copper traces + Laser Scan Bar
    const pulseMat = new THREE.MeshStandardMaterial({
      color: 0x38bdf8,
      emissive: 0x22d3ee,
      emissiveIntensity: 2.6,
      roughness: 0.1,
    });
    const dataPulses: { mesh: THREE.Mesh; x: number; speed: number; phase: number }[] = [];
    for (let i = -3; i <= 3; i += 0.8) {
      const bead = new THREE.Mesh(new THREE.SphereGeometry(0.065, 10, 10), pulseMat);
      bead.position.set(i, 0.26, 0);
      testbedGroup.add(bead);
      dataPulses.push({ mesh: bead, x: i, speed: 1.6 + (Math.abs(i) % 1.1), phase: i * 1.7 });
    }

    const scanBarMat = new THREE.MeshBasicMaterial({
      color: 0x22d3ee,
      transparent: true,
      opacity: 0,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const scanBar = new THREE.Mesh(new THREE.PlaneGeometry(3.3, 0.12), scanBarMat);
    scanBar.rotation.x = -Math.PI / 2;
    scanBar.position.set(0, 1.06, 0);
    testbedGroup.add(scanBar);

    // 3. CHIP PIN 1 INDEX NOTCH (Golden dot on Top-Left corner of substrate: x=-1.2, z=-1.2)
    const pin1DotGeo = new THREE.CylinderGeometry(0.12, 0.12, 0.05, 12);
    const pin1DotMat = new THREE.MeshStandardMaterial({
      color: 0xfacc15, // Golden yellow Pin 1 dot
      metalness: 0.9,
      roughness: 0.2
    });
    const pin1Dot = new THREE.Mesh(pin1DotGeo, pin1DotMat);
    pin1Dot.position.set(-1.2, 0.12, -1.2);
    chipGroup.add(pin1Dot);
    pin1MarkerRef.current = pin1Dot;

    // ==========================================
    // BUILD ATE TEST PROBES (Left and Right robotic arms)
    // ==========================================
    const probeLeft = new THREE.Group();
    probeLeftRef.current = probeLeft;
    testbedGroup.add(probeLeft);

    const probeRight = new THREE.Group();
    probeRightRef.current = probeRight;
    testbedGroup.add(probeRight);

    // Left probe arm
    const armMat = new THREE.MeshStandardMaterial({ color: 0x94a3b8, metalness: 0.8, roughness: 0.2 });
    const tipMat = new THREE.MeshStandardMaterial({ color: 0xeab308, metalness: 0.95, roughness: 0.1 });

    const armGeoL = new THREE.CylinderGeometry(0.1, 0.1, 2.5);
    const armMeshL = new THREE.Mesh(armGeoL, armMat);
    armMeshL.rotation.z = Math.PI / 4;
    armMeshL.position.set(-3.2, 2.0, 0);
    probeLeft.add(armMeshL);

    const needleGeoL = new THREE.CylinderGeometry(0.03, 0.01, 1.0);
    const needleMeshL = new THREE.Mesh(needleGeoL, tipMat);
    needleMeshL.position.set(-2.2, 1.1, 0);
    needleMeshL.rotation.z = Math.PI / 6;
    probeLeft.add(needleMeshL);

    // Right probe arm
    const armMeshR = new THREE.Mesh(armGeoL, armMat);
    armMeshR.rotation.z = -Math.PI / 4;
    armMeshR.position.set(3.2, 2.0, 0);
    probeRight.add(armMeshR);

    const needleMeshR = new THREE.Mesh(needleGeoL, tipMat);
    needleMeshR.position.set(2.2, 1.1, 0);
    needleMeshR.rotation.z = -Math.PI / 6;
    probeRight.add(needleMeshR);

    // ==========================================
    // BUILD 300MM SILICON WAFER (Alternative view)
    // ==========================================
    const waferGroup = new THREE.Group();
    waferGroupRef.current = waferGroup;
    waferGroup.visible = false;
    scene.add(waferGroup);

    const waferCanvas = document.createElement('canvas');
    waferCanvas.width = 512;
    waferCanvas.height = 512;
    const wctx = waferCanvas.getContext('2d');
    if (wctx) {
      const wg = wctx.createRadialGradient(256, 256, 12, 256, 256, 256);
      wg.addColorStop(0, '#38bdf8');
      wg.addColorStop(0.45, '#1e293b');
      wg.addColorStop(0.8, '#0f766e');
      wg.addColorStop(1, '#312e81');
      wctx.fillStyle = wg;
      wctx.fillRect(0, 0, 512, 512);
      wctx.strokeStyle = 'rgba(186,230,253,0.42)';
      wctx.lineWidth = 1.5;
      for (let step = 0; step <= 512; step += 28) {
        wctx.beginPath(); wctx.moveTo(step, 0); wctx.lineTo(step, 512); wctx.stroke();
        wctx.beginPath(); wctx.moveTo(0, step); wctx.lineTo(512, step); wctx.stroke();
      }
      for (let x = 14; x < 500; x += 28) {
        for (let y = 14; y < 500; y += 28) {
          wctx.fillStyle = (x + y) % 56 === 0 ? 'rgba(56,189,248,0.28)' : 'rgba(250,204,21,0.16)';
          wctx.fillRect(x - 10, y - 10, 20, 20);
        }
      }
    }
    const waferTex = new THREE.CanvasTexture(waferCanvas);
    waferTex.colorSpace = THREE.SRGBColorSpace;
    const waferDiscGeo = new THREE.CylinderGeometry(3.6, 3.6, 0.09, 64);
    const waferMat = new THREE.MeshPhysicalMaterial({
      map: waferTex,
      emissiveMap: waferTex,
      emissive: 0x38bdf8,
      emissiveIntensity: 0.22,
      iridescence: 1,
      iridescenceIOR: 1.5,
      clearcoat: 1,
      clearcoatRoughness: 0.06,
      color: 0x94a3b8,
      roughness: 0.08,
      metalness: 0.92,
    });
    const waferDisc = new THREE.Mesh(waferDiscGeo, waferMat);
    waferGroup.add(waferDisc);

    // Metallic wafer vacuum chuck ring beneath wafer
    const chuckRing = new THREE.Mesh(
      new THREE.TorusGeometry(3.68, 0.08, 14, 72),
      new THREE.MeshStandardMaterial({ color: 0x38bdf8, emissive: 0x0ea5e9, emissiveIntensity: 1.3, metalness: 0.85, roughness: 0.2 })
    );
    chuckRing.rotation.x = Math.PI / 2;
    chuckRing.position.y = -0.04;
    waferGroup.add(chuckRing);

    // Mouse drag handlers for 3D rotation
    const onMouseDown = (e: MouseEvent) => {
      isDraggingRef.current = true;
      previousMousePositionRef.current = { x: e.clientX, y: e.clientY };
    };

    const onMouseMove = (e: MouseEvent) => {
      if (!isDraggingRef.current) return;
      const deltaX = e.clientX - previousMousePositionRef.current.x;
      const deltaY = e.clientY - previousMousePositionRef.current.y;

      cameraAngleRef.current.theta -= deltaX * 0.008;
      cameraAngleRef.current.phi = Math.max(0.2, Math.min(Math.PI / 2.1, cameraAngleRef.current.phi - deltaY * 0.008));

      updateCamera();
      previousMousePositionRef.current = { x: e.clientX, y: e.clientY };
    };

    const onMouseUp = () => {
      isDraggingRef.current = false;
    };

    const onWheel = (e: WheelEvent) => {
      cameraAngleRef.current.radius = Math.max(7, Math.min(22, cameraAngleRef.current.radius + e.deltaY * 0.015));
      updateCamera();
      e.preventDefault();
    };

    const domElement = renderer.domElement;
    const touchStart=(event:TouchEvent)=>{const t=event.touches[0];if(t)onMouseDown({clientX:t.clientX,clientY:t.clientY} as MouseEvent);};
    const touchMove=(event:TouchEvent)=>{const t=event.touches[0];if(t)onMouseMove({clientX:t.clientX,clientY:t.clientY} as MouseEvent);};
    domElement.addEventListener('touchstart',touchStart,{passive:true});
    domElement.addEventListener('touchmove',touchMove,{passive:true});
    window.addEventListener('touchend',onMouseUp);
    domElement.addEventListener('mousedown', onMouseDown);
    window.addEventListener('mousemove', onMouseMove);
    window.addEventListener('mouseup', onMouseUp);
    domElement.addEventListener('wheel', onWheel);

    // Animation Loop
    const startTime = performance.now();
    const studio = createLabStudio(scene, renderer, camera, mountRef.current!, 'semiconductor');
    const animate = () => {
      animFrameIdRef.current = requestAnimationFrame(animate);
      const elapsedTime = (performance.now() - startTime) / 1000;

      // Smoothly interpolate chip placement, rotation, and robotic probes
      if (chipMeshRef.current) {
        chipMeshRef.current.position.y += (targetChipYRef.current - chipMeshRef.current.position.y) * 0.14;
        chipMeshRef.current.rotation.y += (targetChipRotRef.current - chipMeshRef.current.rotation.y) * 0.16;
      }
      if (probeLeftRef.current && probeRightRef.current) {
        const tOff = targetProbeOffsetRef.current;
        probeLeftRef.current.position.x += (tOff * 0.6 - probeLeftRef.current.position.x) * 0.14;
        probeLeftRef.current.position.y += (-tOff * 0.4 - probeLeftRef.current.position.y) * 0.14;
        probeRightRef.current.position.x += (-tOff * 0.6 - probeRightRef.current.position.x) * 0.14;
        probeRightRef.current.position.y += (-tOff * 0.4 - probeRightRef.current.position.y) * 0.14;
      }

      // Data pulses racing along gold PCB traces & holographic laser scanner
      const isRunning = diagnosticRef.current === 'running';
      const isSuccess = diagnosticRef.current === 'success';
      dataPulses.forEach((p) => {
        const speedMult = isRunning ? 3.2 : isSuccess ? 1.8 : 0.6;
        p.mesh.position.z = ((elapsedTime * p.speed * speedMult + p.phase) % 5.6) - 2.8;
        p.mesh.visible = !studio.reducedMotion;
      });
      if (isRunning || isSuccess) {
        scanBarMat.opacity = isRunning ? 0.8 : 0.28 + Math.sin(elapsedTime * 3) * 0.12;
        scanBarMat.color.setHex(isSuccess ? 0x10b981 : 0x22d3ee);
        scanBar.position.z = Math.sin(elapsedTime * (isRunning ? 4.5 : 1.5)) * 1.45;
      } else {
        scanBarMat.opacity = 0;
      }

      // Subtle breathing glow when diagnostic running or successful
      if (glowLightRef.current) {
        if (isRunning) {
          glowLightRef.current.color.setHex(0x22d3ee);
          glowLightRef.current.intensity = 2.2 + Math.sin(elapsedTime * 8) * 1.2;
        } else if (isSuccess) {
          glowLightRef.current.color.setHex(0x10b981);
          glowLightRef.current.intensity = 2.6;
        } else {
          glowLightRef.current.intensity = 0.35;
        }
      }

      // Slowly rotate wafer if in wafer view
      if (waferGroupRef.current && waferGroupRef.current.visible) {
        if (!studio.reducedMotion) waferGroupRef.current.rotation.y = elapsedTime * 0.12;
      }

      studio.render();
    };
    animate();

    // Clean up
    return () => {
      if (animFrameIdRef.current) cancelAnimationFrame(animFrameIdRef.current);
      domElement.removeEventListener('mousedown', onMouseDown);
      domElement.removeEventListener('touchstart',touchStart);
      domElement.removeEventListener('touchmove',touchMove);
      window.removeEventListener('touchend',onMouseUp);
      window.removeEventListener('mousemove', onMouseMove);
      window.removeEventListener('mouseup', onMouseUp);
      domElement.removeEventListener('wheel', onWheel);

      if (mountRef.current && domElement.parentNode === mountRef.current) {
        mountRef.current.removeChild(domElement);
      }
      studio.dispose();
      renderer.dispose();
    };
  }, []);

  // Sync Chip Rotation in 3D (smoothly interpolated in animate loop)
  useEffect(() => {
    targetChipRotRef.current = (chipRotationDeg * Math.PI) / 180;
  }, [chipRotationDeg]);

  // Sync Chip Placed height in 3D
  useEffect(() => {
    targetChipYRef.current = isChipPlaced ? 0.82 : 2.6;
  }, [isChipPlaced]);

  // Sync Probe connection positions
  useEffect(() => {
    targetProbeOffsetRef.current = probesConnected ? 1 : 0;
  }, [probesConnected]);

  // Sync View Mode
  useEffect(() => {
    if (testbedGroupRef.current && waferGroupRef.current) {
      if (activeViewMode === 'wafer') {
        testbedGroupRef.current.visible = false;
        waferGroupRef.current.visible = true;
      } else {
        testbedGroupRef.current.visible = true;
        waferGroupRef.current.visible = false;
      }
    }
  }, [activeViewMode]);

  // Handlers for student tasks
  const handleRotateChip = () => {
    if (isChipPlaced) {
      setDiagnosticState('failed');
      setDiagnosticMessage(
        language === 'vi'
          ? 'Em hãy nhấc chip ra khỏi socket trước khi xoay chiều!'
          : 'Please lift the chip out of the socket before rotating it!'
      );
      return;
    }
    setChipRotationDeg((prev) => (prev + 90) % 360);
    setDiagnosticState('idle');
    setDiagnosticMessage('');
  };

  const handleTogglePlaceChip = () => {
    setIsChipPlaced((prev) => !prev);
    setDiagnosticState('idle');
    setDiagnosticMessage('');
  };

  const handleToggleProbes = () => {
    if (!isChipPlaced) {
      setDiagnosticState('failed');
      setDiagnosticMessage(
        language === 'vi'
          ? 'Vui lòng gắn chip vào socket trước khi kết nối đầu dò kiểm thử!'
          : 'Please place the chip into the socket before connecting the ATE test probes!'
      );
      return;
    }
    setProbesConnected((prev) => !prev);
    setDiagnosticState('idle');
    setDiagnosticMessage('');
  };

  const handleRunDiagnostic = () => {
    if (!isChipPlaced) {
      setDiagnosticState('failed');
      setDiagnosticMessage(
        language === 'vi'
          ? 'LỖI KIỂM THỬ: Chưa gắn chip vào socket thử nghiệm.'
          : 'TEST ERROR: The IC package has not been seated into the test socket.'
      );
      return;
    }

    if (!probesConnected) {
      setDiagnosticState('failed');
      setDiagnosticMessage(
        language === 'vi'
          ? 'LỖI TÍN HIỆU: Đầu dò kiểm thử ATE chưa kết nối vào các điểm đo test pads.'
          : 'SIGNAL ERROR: ATE test probes are not connected to the test pads.'
      );
      return;
    }

    setDiagnosticState('running');
    setDiagnosticMessage(
      language === 'vi'
        ? 'Đang chạy chu trình quét kiểm thử ATE scan test (100.000 patterns)...'
        : 'Running ATE scan test pattern sequence (100,000 test vectors)...'
    );

    setTimeout(() => {
      // Pin 1 notch must be at 0 degrees to align with top-left socket notch!
      if (chipRotationDeg === 0) {
        setDiagnosticState('success');
        setDiagnosticMessage(
          language === 'vi'
            ? 'ATE TEST PASSED: Chip hoạt động hoàn hảo! Tần số xung nhịp: 3.2 GHz | Điện áp lõi: 1.05V | Công suất tiêu thụ: 12.4W | Nhiệt độ vận hành: 42°C.'
            : 'ATE TEST PASSED: IC operates within specification! Clock Frequency: 3.2 GHz | Core Voltage: 1.05V | Thermal Power: 12.4W | Operating Temp: 42°C.'
        );
        if (onComplete) onComplete();
      } else {
        setDiagnosticState('failed');
        setDiagnosticMessage(
          language === 'vi'
            ? `LỖI CHẬP NGUỒN: Góc đặt lệch ${chipRotationDeg}°. Điểm khuyết Pin 1 bị ngược chiều với socket! Hệ thống tự động ngắt nguồn bảo vệ chip.`
            : `POWER SHORT FAULT: Chip misaligned by ${chipRotationDeg}°. Pin 1 notch does not match the socket index! Over-current protection tripped automatically.`
        );
      }
    }, 1500);
  };

  const handleSaveReflection = () => {
    if (!reflectionAnswer.trim()) return;
    setReflectionSaved(true);
  };

  return (
    <div role="dialog" aria-modal="true" aria-label="MICROELECTRONICS" className="lab-backdrop fixed inset-0 z-50 flex items-center justify-center bg-slate-950/85 backdrop-blur-md p-2 sm:p-4">
      <div className="lab-session lab-semiconductor relative w-full max-w-6xl h-[95vh] bg-slate-900 border border-slate-700 rounded-2xl flex flex-col overflow-hidden shadow-2xl">
        <LabToolbar name="MICROELECTRONICS" onClose={onClose} />
      {webglError&&<p role="alert" className="lab-webgl-error">{language==='vi'?'Thiết bị không khởi tạo được đồ họa 3D. Bạn vẫn có thể đọc hướng dẫn và sử dụng bảng điều khiển bên dưới. Hãy thử trình duyệt hỗ trợ WebGL để xem mô hình.':'3D graphics are unavailable on this device. Instructions and the control panel remain accessible. Try a WebGL-capable browser to view the model.'}</p>}
        {/* Top Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-800 bg-slate-900/90">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-cyan-500/20 text-cyan-400 flex items-center justify-center border border-cyan-500/30">
              <Cpu className="w-6 h-6" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-xs text-slate-400">
                  {language === 'vi' ? 'Kỹ thuật bán dẫn' : 'Semiconductor engineering'}
                </span>
              </div>
              <h2 className="text-lg font-bold text-white">
                {language === 'vi'
                  ? 'Đo kiểm & đóng gói vi mạch'
                  : 'Microchip packaging & testing'}
              </h2>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 text-slate-400 hover:text-white rounded-lg hover:bg-slate-800 transition"
            title={language === 'vi' ? 'Đóng mô phỏng' : 'Close simulation'}
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        {/* 4 PHASES VALUE CHAIN SELECTOR */}
        <div className="grid grid-cols-4 border-b border-slate-800 bg-slate-950 text-xs">
          <button
            onClick={() => { setSelectedPhase('design'); setActiveViewMode('testbed'); }}
            className={`py-3 px-3 text-center border-b-2 transition ${
              selectedPhase === 'design'
                ? 'border-cyan-500 text-cyan-400 bg-cyan-950/20 font-bold'
                : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            {language === 'vi' ? '1. Thiết kế' : '1. Design'}
          </button>
          <button
            onClick={() => { setSelectedPhase('fab'); setActiveViewMode('wafer'); }}
            className={`py-3 px-3 text-center border-b-2 transition ${
              selectedPhase === 'fab'
                ? 'border-cyan-500 text-cyan-400 bg-cyan-950/20 font-bold'
                : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            {language === 'vi' ? '2. Chế tạo' : '2. Fabrication'}
          </button>
          <button
            onClick={() => { setSelectedPhase('packaging'); setActiveViewMode('testbed'); }}
            className={`py-3 px-3 text-center border-b-2 transition ${
              selectedPhase === 'packaging'
                ? 'border-cyan-500 text-cyan-400 bg-cyan-950/20 font-bold'
                : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            {language === 'vi' ? '3. Đóng gói' : '3. Packaging'}
          </button>
          <button
            onClick={() => { setSelectedPhase('testing'); setActiveViewMode('testbed'); }}
            className={`py-3 px-3 text-center border-b-2 transition ${
              selectedPhase === 'testing'
                ? 'border-cyan-500 text-cyan-400 bg-cyan-950/20 font-bold'
                : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            {language === 'vi' ? '4. Đo kiểm' : '4. Testing'}
          </button>
        </div>

        {/* Main Content Area */}
        <div className="flex-1 grid grid-cols-1 lg:grid-cols-12 min-h-0 overflow-hidden">
          {/* 3D WebGL Canvas (8 cols on lg) */}
          <div className="lg:col-span-8 relative bg-slate-950 flex flex-col">
            <div ref={mountRef} className="lab-viewport flex-1 w-full h-full cursor-grab active:cursor-grabbing" />

            {/* In-canvas Guidance Overlay */}
            <details className="lab-help absolute top-4 left-4 bg-slate-900/90 backdrop-blur-md border border-slate-700/60 p-3 rounded-xl max-w-sm text-xs text-slate-300">
              <summary className="font-semibold text-cyan-400 cursor-pointer">
                <Info className="w-4 h-4" /> {language === 'vi' ? 'Hướng dẫn thao tác 3D:' : '3D Controls & Alignment Guide:'}
              </summary>
              {language === 'vi' ? (
                <>
                  <p>• Kéo chuột để xoay 360° quan sát chân tiếp xúc.</p>
                  <p>• Lăn chuột để phóng to / thu nhỏ linh kiện.</p>
                  <p>• 🔴 Góc đỏ trên socket: Vị trí chân số 1 chuẩn.</p>
                  <p>• 🟡 Chấm vàng trên chip: Điểm khuyết Pin 1 của chip.</p>
                </>
              ) : (
                <>
                  <p>• Drag to orbit 360° around the contact pins.</p>
                  <p>• Scroll wheel to zoom in/out on the IC package.</p>
                  <p>• 🔴 Red Socket Marker: Reference Pin 1 corner.</p>
                  <p>• 🟡 Gold Chip Dot: IC Package Pin 1 index mark.</p>
                </>
              )}
            </details>

            {/* Quick View Switches */}
            <div className="absolute bottom-4 left-4 flex gap-2">
              <button
                onClick={() => setActiveViewMode('testbed')}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition ${
                  activeViewMode === 'testbed'
                    ? 'bg-cyan-600 text-white border-cyan-400'
                    : 'bg-slate-800 text-slate-300 border-slate-700 hover:bg-slate-700'
                }`}
              >
                {language === 'vi' ? 'Bo mạch kiểm thử ATE' : 'ATE Test Loadboard'}
              </button>
              <button
                onClick={() => setActiveViewMode('wafer')}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition ${
                  activeViewMode === 'wafer'
                    ? 'bg-cyan-600 text-white border-cyan-400'
                    : 'bg-slate-800 text-slate-300 border-slate-700 hover:bg-slate-700'
                }`}
              >
                {language === 'vi' ? 'Phiến Wafer 300mm' : '300mm Silicon Wafer'}
              </button>
            </div>
          </div>

          {/* Right Control & Diagnostics Panel (4 cols on lg) */}
          <div className="lg:col-span-4 bg-slate-900/70 border-l border-slate-800 flex flex-col overflow-y-auto p-4 sm:p-5 gap-4">
            {/* Step-by-step Interactive Tasks */}
            <div className="bg-slate-800/80 border border-slate-700 rounded-xl p-4">
              <h3 className="text-sm font-bold text-white flex items-center gap-2 mb-3">
                <Activity className="w-4 h-4 text-cyan-400" />
                {language === 'vi' ? 'Nhiệm vụ kiểm thử chip:' : 'IC Testing Checklist:'}
              </h3>

              <div className="space-y-3 text-xs">
                {/* Task 1: Check Pin 1 & Rotate */}
                <div className="p-3 bg-slate-900/60 rounded-lg border border-slate-700/60">
                  <div className="flex justify-between items-center mb-2">
                    <span className="font-semibold text-slate-200">
                      {language === 'vi' ? '1. Định hướng Pin 1:' : '1. Pin 1 Orientation:'}
                    </span>
                    <span className={`px-2 py-0.5 rounded font-mono ${chipRotationDeg === 0 ? 'bg-emerald-500/20 text-emerald-400' : 'bg-amber-500/20 text-amber-400'}`}>
                      {chipRotationDeg}° {chipRotationDeg === 0 ? (language === 'vi' ? '(Chuẩn Pin 1)' : '(Aligned)') : (language === 'vi' ? '(Lệch)' : '(Misaligned)')}
                    </span>
                  </div>
                  <p className="text-slate-400 text-[11px] mb-2.5">
                    {language === 'vi'
                      ? 'Xoay chip sao cho chấm vàng (Pin 1) trùng góc với tam giác đỏ trên socket.'
                      : 'Rotate the IC until the gold dot (Pin 1) matches the red triangle corner on the socket.'}
                  </p>
                  <button
                    onClick={handleRotateChip}
                    className="w-full py-2 bg-slate-800 hover:bg-slate-700 text-cyan-300 border border-slate-600 rounded-lg font-medium flex items-center justify-center gap-2 transition"
                  >
                    <RotateCcw className="w-4 h-4" /> {language === 'vi' ? 'Xoay chip 90° (+90°)' : 'Rotate Chip 90° (+90°)'}
                  </button>
                </div>

                {/* Task 2: Insert into socket */}
                <div className="p-3 bg-slate-900/60 rounded-lg border border-slate-700/60">
                  <div className="flex justify-between items-center mb-2">
                    <span className="font-semibold text-slate-200">
                      {language === 'vi' ? '2. Gắn chip vào socket:' : '2. Seat Chip in Socket:'}
                    </span>
                    <span className={`px-2 py-0.5 rounded font-mono ${isChipPlaced ? 'bg-emerald-500/20 text-emerald-400' : 'bg-slate-700 text-slate-300'}`}>
                      {isChipPlaced ? (language === 'vi' ? 'Đã gắn' : 'Seated') : (language === 'vi' ? 'Đang nhấc' : 'Lifted')}
                    </span>
                  </div>
                  <button
                    onClick={handleTogglePlaceChip}
                    className={`w-full py-2 rounded-lg font-medium border flex items-center justify-center gap-2 transition ${
                      isChipPlaced
                        ? 'bg-amber-600/30 text-amber-300 border-amber-500/40 hover:bg-amber-600/40'
                        : 'bg-cyan-600 hover:bg-cyan-500 text-white border-cyan-400'
                    }`}
                  >
                    {isChipPlaced
                      ? (language === 'vi' ? 'Nhấc chip ra khỏi socket' : 'Lift Chip Out of Socket')
                      : (language === 'vi' ? 'Hạ chip vào khay socket' : 'Seat Chip into Socket')}
                  </button>
                </div>

                {/* Task 3: Connect ATE Test Probes */}
                <div className="p-3 bg-slate-900/60 rounded-lg border border-slate-700/60">
                  <div className="flex justify-between items-center mb-2">
                    <span className="font-semibold text-slate-200">
                      {language === 'vi' ? '3. Đầu dò kiểm thử ATE:' : '3. ATE Test Probes:'}
                    </span>
                    <span className={`px-2 py-0.5 rounded font-mono ${probesConnected ? 'bg-emerald-500/20 text-emerald-400' : 'bg-slate-700 text-slate-300'}`}>
                      {probesConnected ? (language === 'vi' ? 'Đã kết nối' : 'Engaged') : (language === 'vi' ? 'Chưa tiếp xúc' : 'Retracted')}
                    </span>
                  </div>
                  <button
                    onClick={handleToggleProbes}
                    className={`w-full py-2 rounded-lg font-medium border flex items-center justify-center gap-2 transition ${
                      probesConnected
                        ? 'bg-slate-800 text-slate-300 border-slate-700'
                        : 'bg-emerald-600 hover:bg-emerald-500 text-white border-emerald-400'
                    }`}
                  >
                    <Zap className="w-4 h-4" />
                    {probesConnected
                      ? (language === 'vi' ? 'Rút đầu dò kiểm thử' : 'Retract Test Probes')
                      : (language === 'vi' ? 'Tiếp xúc đầu dò ATE (Test Probes)' : 'Engage ATE Test Probes')}
                  </button>
                </div>

                {/* Task 4: Run Diagnostic */}
                <button
                  onClick={handleRunDiagnostic}
                  disabled={diagnosticState === 'running'}
                  className="w-full py-2.5 bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-500 hover:to-blue-500 text-white font-bold rounded-xl shadow-lg shadow-cyan-900/30 flex items-center justify-center gap-2 transition disabled:opacity-50"
                >
                  <Play className="w-4 h-4 fill-current" />
                  {language === 'vi' ? 'Chạy chương trình chẩn đoán ATE' : 'Run ATE Diagnostic Sequence'}
                </button>
              </div>
            </div>

            {/* Diagnostic Result Screen */}
            {diagnosticMessage && (
              <div
                className={`p-3.5 rounded-xl border text-xs leading-relaxed ${
                  diagnosticState === 'success'
                    ? 'bg-emerald-950/60 border-emerald-500/50 text-emerald-200'
                    : diagnosticState === 'failed'
                    ? 'bg-rose-950/60 border-rose-500/50 text-rose-200'
                    : 'bg-cyan-950/60 border-cyan-500/50 text-cyan-200'
                }`}
              >
                <div className="flex items-center gap-2 font-bold mb-1">
                  {diagnosticState === 'success' && <CheckCircle2 className="w-4 h-4 text-emerald-400" />}
                  {diagnosticState === 'failed' && <AlertTriangle className="w-4 h-4 text-rose-400" />}
                  {diagnosticState === 'running' && <Activity className="w-4 h-4 animate-spin text-cyan-400" />}
                  <span>
                    {diagnosticState === 'success' && (language === 'vi' ? 'KẾT QUẢ ĐO KIỂM: ĐẠT CHUẨN (PASS)' : 'TEST RESULT: PASSED')}
                    {diagnosticState === 'failed' && (language === 'vi' ? 'KẾT QUẢ ĐO KIỂM: LỖI (FAIL)' : 'TEST RESULT: FAILED')}
                    {diagnosticState === 'running' && (language === 'vi' ? 'HỆ THỐNG ĐANG QUÉT TÍN HIỆU...' : 'SCANNING TEST VECTORS...')}
                  </span>
                </div>
                <p>{diagnosticMessage}</p>
              </div>
            )}

            {/* Knowledge Box */}
            <details className="lab-help bg-slate-800/50 border border-slate-700/60 rounded-xl p-3.5 text-xs text-slate-300">
              <summary className="font-semibold text-cyan-400 cursor-pointer">
                <Sparkles className="w-4 h-4" /> {language === 'vi' ? 'Kiến thức chuỗi bán dẫn:' : 'Semiconductor Value Chain Insight:'}
              </summary>
              <p className="leading-relaxed text-[11px] text-slate-400">
                {language === 'vi'
                  ? 'Ở giai đoạn 4 (Testing), con chip sau khi đóng gói được thử nghiệm tự động bằng máy ATE với hàng triệu xung tín hiệu để phát hiện lỗi logic, rò rỉ điện hoặc quá nhiệt trước khi lắp vào điện thoại hay ô tô.'
                  : 'In Phase 4 (ATE Testing), packaged chips undergo automated high-speed testing using millions of signal vectors to detect logic defects, current leakage, or thermal issues before shipping into smartphones or EVs.'}
              </p>
            </details>

            {/* Reflection Form */}
            <details className="lab-help bg-slate-800/80 border border-slate-700 rounded-xl p-4 text-xs">
              <summary className="font-bold text-white cursor-pointer">
                <HelpCircle className="w-4 h-4 text-cyan-400" />
                {language === 'vi' ? 'Cảm nhận sau trải nghiệm:' : 'Post-Lab Reflection:'}
              </summary>
              <p className="text-slate-400 text-[11px] mb-2">
                {language === 'vi'
                  ? 'Sau khi quan sát vi mạch và thử xoay chip đúng điểm khuyết Pin 1, em thấy công việc kỹ sư đo kiểm bán dẫn đòi hỏi đức tính gì nhất?'
                  : 'After inspecting the IC package and aligning the Pin 1 index mark, what qualities do you think are most critical for a Semiconductor Test Engineer?'}
              </p>
              <textarea
                value={reflectionAnswer}
                onChange={(e) => setReflectionAnswer(e.target.value)}
                placeholder={
                  language === 'vi'
                    ? 'Ví dụ: Em thấy công việc này đòi hỏi sự chính xác tuyệt đối, cẩn thận và tính kỷ luật cao vì một sai sót nhỏ sẽ gây chập nguồn linh kiện...'
                    : 'E.g., This role requires extreme precision, patience, and systematic discipline because even a minor orientation error can short-circuit the chip...'
                }
                className="w-full h-20 p-2.5 bg-slate-900 border border-slate-700 rounded-lg text-slate-200 placeholder-slate-500 focus:outline-none focus:border-cyan-500 text-xs"
              />
              <button
                onClick={handleSaveReflection}
                disabled={reflectionSaved || !reflectionAnswer.trim()}
                className="mt-2.5 w-full py-2 bg-slate-700 hover:bg-slate-600 text-white font-medium rounded-lg transition disabled:opacity-50 flex items-center justify-center gap-2"
              >
                {reflectionSaved ? <CheckCircle2 className="w-4 h-4 text-emerald-400" /> : null}
                {reflectionSaved
                  ? (language === 'vi' ? 'Đã lưu cảm nhận vào hồ sơ cá nhân' : 'Reflection saved to profile')
                  : (language === 'vi' ? 'Lưu phản tư của em' : 'Save Reflection')}
              </button>
            </details>
          </div>
        </div>
      </div>
    </div>
  );
};
