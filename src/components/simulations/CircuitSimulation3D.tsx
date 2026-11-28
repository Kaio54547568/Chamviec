import { beveledBox } from './labGeometry';
import { createLabStudio, createGlowSpriteTexture } from './labStudio';
import { LabToolbar } from './LabToolbar';
import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { 
  Zap, 
  RotateCcw, 
  X, 
  Eye, 
  CheckCircle2, 
  HelpCircle, 
  Sparkles,
  Layers,
  ArrowRight
} from 'lucide-react';
import { useLanguage } from '../../i18n/LanguageContext';

interface CircuitSimulation3DProps {
  onClose: () => void;
  onComplete?: () => void;
}

export const CircuitSimulation3D: React.FC<CircuitSimulation3DProps> = ({ onClose, onComplete }) => {
  const { t, language } = useLanguage();
  const mountRef = useRef<HTMLDivElement>(null);

  // Simulation State
  const [isSwitchClosed, setIsSwitchClosed] = useState(false);
  const [wireConnected, setWireConnected] = useState(true);
  const [voltage, setVoltage] = useState(12); // Volts: 6V, 12V, 24V
  const [is2DMode, setIs2DMode] = useState(false);
  const [missionStep, setMissionStep] = useState(1);
  const [reflectionAnswer, setReflectionAnswer] = useState('');
  const [reflectionSaved, setReflectionSaved] = useState(false);

  // Three.js refs for live updates
  const sceneRef = useRef<THREE.Scene | null>(null);
  const rendererRef = useRef<THREE.WebGLRenderer | null>(null);
  const bulbLightRef = useRef<THREE.PointLight | null>(null);
  const bulbMeshRef = useRef<THREE.Mesh | null>(null);
  const switchLeverRef = useRef<THREE.Mesh | null>(null);
  const filamentMatRef = useRef<THREE.MeshStandardMaterial | null>(null);
  const bulbHaloRef = useRef<THREE.Sprite | null>(null);
  const meterNeedleRef = useRef<THREE.Group | null>(null);
  const liveCircuitRef = useRef({ closed: false, voltage: 12 });
  liveCircuitRef.current = { closed: isSwitchClosed && wireConnected, voltage };

  // Orbit controls state
  const isDraggingRef = useRef(false);
  const previousMousePositionRef = useRef({ x: 0, y: 0 });
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);
  const cameraAngleRef = useRef({ theta: Math.PI / 4, phi: Math.PI / 3, radius: 14 });

  useEffect(() => {
    if (is2DMode || !mountRef.current) return;

    const width = mountRef.current.clientWidth || 800;
    const height = mountRef.current.clientHeight || 500;

    // Scene
    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x0f172a);
    sceneRef.current = scene;

    // Camera
    const camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 100);
    cameraRef.current = camera;
    updateCameraPosition();

    // Renderer
    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false });
      renderer.setSize(width, height);
      renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
      renderer.shadowMap.enabled = true;
      mountRef.current.appendChild(renderer.domElement);
      rendererRef.current = renderer;
    } catch (e) {
      console.warn('WebGL not supported, falling back to 2D:', e);
      setIs2DMode(true);
      return;
    }

    // Grid Floor / Workbench
    const tableGeo = beveledBox(14, 0.5, 10);
    const tableMat = new THREE.MeshStandardMaterial({ color: 0x949b8f, roughness: 0.86 });
    const tableMesh = new THREE.Mesh(tableGeo, tableMat);
    tableMesh.position.y = -0.75;
    tableMesh.receiveShadow = true;
    scene.add(tableMesh);

    // Ambient & Directional Light
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.6);
    scene.add(ambientLight);

    const dirLight = new THREE.DirectionalLight(0xffffff, 0.8);
    dirLight.position.set(5, 12, 7);
    dirLight.castShadow = true;
    scene.add(dirLight);

    // 1. Power Supply / Battery 12V (Left: x = -4, z = 0)
    const batteryGeo = beveledBox(2.2, 1.8, 1.6);
    const batteryMat = new THREE.MeshStandardMaterial({ color: 0x34424b, roughness: 0.42, metalness: 0.65 });
    const battery = new THREE.Mesh(batteryGeo, batteryMat);
    battery.position.set(-4, 0.4, 0);
    battery.castShadow = true;
    scene.add(battery);

    const steel = new THREE.MeshStandardMaterial({ color: 0xa9b2b6, metalness: 0.9, roughness: 0.28 });
    const rubber = new THREE.MeshStandardMaterial({ color: 0x182126, roughness: 0.9 });
    const detail = (geometry: THREE.BufferGeometry, material: THREE.Material, x: number, y: number, z: number) => {
      const mesh = new THREE.Mesh(geometry, material); mesh.position.set(x, y, z); scene.add(mesh); return mesh;
    };
    detail(beveledBox(2.08, 1.65, 0.06), steel, -4, 0.4, 0.82);
    for (const x of [-4.75, -3.25]) for (const z of [-0.55, 0.55]) detail(new THREE.CylinderGeometry(0.14, 0.17, 0.16, 12), rubber, x, -0.43, z);
    for (let i = 0; i < 9; i++) detail(beveledBox(0.025, 0.62, 0.06), rubber, -4.8 + i * 0.11, 0.22, 0.86);
    const labelCanvas = document.createElement('canvas'); labelCanvas.width = 512; labelCanvas.height = 192;
    const labelContext = labelCanvas.getContext('2d');
    if (labelContext) {
      labelContext.fillStyle = '#101d23'; labelContext.fillRect(0, 0, 512, 192);
      labelContext.fillStyle = '#d8e8e1'; labelContext.font = '20px monospace'; labelContext.fillText('REGULATED DC / LAB SUPPLY', 22, 34);
      labelContext.fillStyle = '#99dcc0'; labelContext.font = '64px monospace'; labelContext.fillText('DC OUTPUT', 22, 118);
      labelContext.fillStyle = '#8fa7ad'; labelContext.font = '18px monospace'; labelContext.fillText('0—24 V     CURRENT LIMITED', 22, 164);
      const labelTexture = new THREE.CanvasTexture(labelCanvas); labelTexture.colorSpace = THREE.SRGBColorSpace;
      detail(new THREE.PlaneGeometry(1.65, 0.62), new THREE.MeshStandardMaterial({ map: labelTexture, emissiveMap: labelTexture, emissive: 0xffffff, emissiveIntensity: 0.18, roughness: 0.45 }), -4, 0.82, 0.86);
    }
    detail(new THREE.CylinderGeometry(0.2, 0.2, 0.12, 24), rubber, -3.42, 0.12, 0.91).rotation.x = Math.PI / 2;

    // Battery terminals (+ Red, - Black)
    const termGeo = new THREE.CylinderGeometry(0.15, 0.15, 0.4, 16);
    const posTermMat = new THREE.MeshStandardMaterial({ color: 0xef4444, metalness: 0.8 });
    const negTermMat = new THREE.MeshStandardMaterial({ color: 0x111827, metalness: 0.8 });

    const posTerm = new THREE.Mesh(termGeo, posTermMat);
    posTerm.position.set(-3.5, 1.4, -0.4);
    scene.add(posTerm);

    const negTerm = new THREE.Mesh(termGeo, negTermMat);
    negTerm.position.set(-3.5, 1.4, 0.4);
    scene.add(negTerm);

    // 2. Light Bulb & Socket (Right: x = 4, z = 0)
    const socketGeo = new THREE.CylinderGeometry(0.9, 1.1, 0.6, 24);
    const socketMat = new THREE.MeshStandardMaterial({ color: 0xe2ded2, metalness: 0, roughness: 0.25 });
    const socket = new THREE.Mesh(socketGeo, socketMat);
    socket.position.set(4, -0.2, 0);
    scene.add(socket);

    detail(new THREE.CylinderGeometry(0.43, 0.55, 0.45, 32), socketMat, 4, 0.2, 0);
    for (let i = 0; i < 5; i++) {
      const thread = detail(new THREE.TorusGeometry(0.29, 0.033, 8, 40), steel, 4, 0.32 + i * 0.07, 0);
      thread.rotation.x = Math.PI / 2;
    }
    for (const x of [3.3, 4.7]) detail(new THREE.CylinderGeometry(0.06, 0.06, 0.035, 6), steel, x, 0.11, 0);

    const bulbGlassGeo = new THREE.LatheGeometry([
      new THREE.Vector2(0.24, -0.15), new THREE.Vector2(0.26, 0.03), new THREE.Vector2(0.35, 0.2),
      new THREE.Vector2(0.56, 0.4), new THREE.Vector2(0.68, 0.65), new THREE.Vector2(0.65, 0.9),
      new THREE.Vector2(0.5, 1.12), new THREE.Vector2(0.25, 1.26), new THREE.Vector2(0, 1.3),
    ], 48);
    const bulbGlassMat = new THREE.MeshPhysicalMaterial({
      clearcoat: 1, transmission: 0.45, thickness: 0.06, ior: 1.46,
      color: 0xffffff,
      transparent: true,
      opacity: 0.35,
      roughness: 0.06,
      metalness: 0,
      emissive: 0x000000,
    });
    const bulbMesh = new THREE.Mesh(bulbGlassGeo, bulbGlassMat);
    bulbMesh.position.set(4, 0.65, 0);
    scene.add(bulbMesh);
    bulbMeshRef.current = bulbMesh;

    const filamentMaterial = new THREE.MeshStandardMaterial({
      color: 0xb45309,
      emissive: 0xffb347,
      emissiveIntensity: 0,
      metalness: 0.75,
      roughness: 0.35,
    });
    filamentMatRef.current = filamentMaterial;
    for (const x of [3.85, 4.15]) {
      const support = new THREE.LineCurve3(new THREE.Vector3(x, 0.55, 0), new THREE.Vector3(x, 1.35, 0));
      detail(new THREE.TubeGeometry(support, 1, 0.012, 6), steel, 0, 0, 0);
    }
    const filamentPoints = Array.from({ length: 81 }, (_, i) => new THREE.Vector3(3.85 + i / 80 * 0.3, 1.35 + Math.sin(i / 80 * Math.PI * 16) * 0.04, Math.cos(i / 80 * Math.PI * 16) * 0.04));
    detail(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(filamentPoints), 100, 0.014, 6), filamentMaterial, 0, 0, 0);

    // Volumetric warm bulb halo sprite
    const haloTex = createGlowSpriteTexture('#fde047');
    const bulbHalo = new THREE.Sprite(
      new THREE.SpriteMaterial({
        map: haloTex,
        color: 0xffedd5,
        transparent: true,
        opacity: 0,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      })
    );
    bulbHalo.position.set(4, 1.32, 0);
    bulbHalo.scale.set(3.2, 3.2, 1);
    scene.add(bulbHalo);
    bulbHaloRef.current = bulbHalo;

    // 3D Analog Voltmeter mounted at center-front of workbench
    const meterGroup = new THREE.Group();
    meterGroup.position.set(0, -0.05, 1.85);
    meterGroup.rotation.x = -0.35;
    scene.add(meterGroup);
    const meterBody = new THREE.Mesh(beveledBox(1.5, 1.05, 0.55), new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.45, metalness: 0.5 }));
    meterGroup.add(meterBody);
    const dialCanvas = document.createElement('canvas');
    dialCanvas.width = 256; dialCanvas.height = 160;
    const mctx = dialCanvas.getContext('2d');
    if (mctx) {
      mctx.fillStyle = '#f8fafc'; mctx.fillRect(0, 0, 256, 160);
      mctx.strokeStyle = '#0f172a'; mctx.lineWidth = 3;
      mctx.beginPath(); mctx.arc(128, 138, 92, Math.PI * 1.15, Math.PI * 1.85); mctx.stroke();
      mctx.fillStyle = '#0f172a'; mctx.font = 'bold 16px monospace';
      ['0V', '6V', '12V', '18V', '24V'].forEach((lbl, idx) => {
        const a = Math.PI * (1.15 + idx * 0.175);
        mctx.fillText(lbl, 114 + Math.cos(a) * 108, 142 + Math.sin(a) * 108);
      });
      mctx.fillStyle = '#b45309'; mctx.font = 'bold 20px sans-serif'; mctx.fillText('VOLTMETER DC', 56, 128);
    }
    const dialTex = new THREE.CanvasTexture(dialCanvas);
    dialTex.colorSpace = THREE.SRGBColorSpace;
    const dialFace = new THREE.Mesh(new THREE.PlaneGeometry(1.26, 0.78), new THREE.MeshStandardMaterial({ map: dialTex, roughness: 0.35 }));
    dialFace.position.set(0, 0.04, 0.285);
    meterGroup.add(dialFace);
    const needlePivot = new THREE.Group();
    needlePivot.position.set(0, -0.22, 0.3);
    const needleMesh = new THREE.Mesh(beveledBox(0.025, 0.54, 0.02), new THREE.MeshStandardMaterial({ color: 0xdc2626, emissive: 0xef4444, emissiveIntensity: 0.4 }));
    needleMesh.position.y = 0.24;
    needlePivot.add(needleMesh);
    needlePivot.rotation.z = 0.85;
    meterGroup.add(needlePivot);
    meterNeedleRef.current = needlePivot;

    // Glowing PointLight inside Bulb
    const bulbLight = new THREE.PointLight(0xfef08a, 0, 10, 1.5);
    bulbLight.position.set(4, 0.7, 0);
    scene.add(bulbLight);
    bulbLightRef.current = bulbLight;

    // 3. Knife Switch (Center: x = 0, z = -2.5)
    const switchBaseGeo = beveledBox(2, 0.25, 1.2);
    const switchBaseMat = new THREE.MeshStandardMaterial({ color: 0x493729, roughness: 0.65 });
    const switchBase = new THREE.Mesh(switchBaseGeo, switchBaseMat);
    switchBase.position.set(0, -0.35, -2.5);
    scene.add(switchBase);
    const brass = new THREE.MeshStandardMaterial({ color: 0xb59452, metalness: 0.85, roughness: 0.3 });
    for (const x of [-0.72, 0.72]) {
      detail(beveledBox(0.3, 0.16, 0.48), brass, x, -0.15, -2.5);
      for (const z of [-2.85, -2.15]) detail(new THREE.CylinderGeometry(0.07, 0.07, 0.05, 6), steel, x, -0.2, z);
    }

    // Lever
    const leverGeo = beveledBox(1.6, 0.12, 0.25);
    const leverMat = new THREE.MeshStandardMaterial({ color: 0xf59e0b, metalness: 0.9, roughness: 0.2 });
    const lever = new THREE.Mesh(leverGeo, leverMat);
    lever.position.set(0, 0.2, -2.5);
    lever.rotation.z = Math.PI / 4; // Open by default
    scene.add(lever);
    switchLeverRef.current = lever;

    // 4. Electrical Wires (Tubes) + Animated Electron Flow Beads
    const wireCurves: THREE.CatmullRomCurve3[] = [];
    const createWire = (points: THREE.Vector3[], color: number) => {
      const curve = new THREE.CatmullRomCurve3(points);
      wireCurves.push(curve);
      const wireGeo = new THREE.TubeGeometry(curve, 36, 0.08, 10, false);
      const wireMat = new THREE.MeshStandardMaterial({ color, roughness: 0.38, metalness: 0.15 });
      const mesh = new THREE.Mesh(wireGeo, wireMat);
      scene.add(mesh);
      return mesh;
    };

    // Wire 1: Battery (+) to Switch
    createWire([
      new THREE.Vector3(-3.5, 1.4, -0.4),
      new THREE.Vector3(-2.5, 0.5, -2),
      new THREE.Vector3(-0.9, -0.2, -2.5),
    ], 0xef4444);

    // Wire 2: Switch to Bulb
    createWire([
      new THREE.Vector3(0.9, -0.2, -2.5),
      new THREE.Vector3(2.5, 0.5, -1.8),
      new THREE.Vector3(3.6, 0.1, -0.5),
    ], 0xef4444);

    // Wire 3: Bulb return to Battery (-)
    createWire([
      new THREE.Vector3(3.6, 0.1, 0.5),
      new THREE.Vector3(1.5, -0.2, 2.5),
      new THREE.Vector3(-1.5, -0.2, 2.5),
      new THREE.Vector3(-3.5, 1.4, 0.4),
    ], 0x1e293b);

    // Glowing current-flow beads gliding along wires when circuit is closed
    const electronMat = new THREE.MeshStandardMaterial({
      color: 0xfef08a,
      emissive: 0xfbbf24,
      emissiveIntensity: 3.0,
      roughness: 0.1,
    });
    const electronGeo = new THREE.SphereGeometry(0.11, 10, 10);
    const electrons: { mesh: THREE.Mesh; curveIdx: number; offset: number }[] = [];
    wireCurves.forEach((_, curveIdx) => {
      const count = curveIdx === 2 ? 7 : 5;
      for (let i = 0; i < count; i++) {
        const mesh = new THREE.Mesh(electronGeo, electronMat);
        mesh.visible = false;
        scene.add(mesh);
        electrons.push({ mesh, curveIdx, offset: i / count });
      }
    });

    // Mouse & Touch Orbit Controls
    const handleMouseDown = (e: MouseEvent) => {
      isDraggingRef.current = true;
      previousMousePositionRef.current = { x: e.clientX, y: e.clientY };
    };

    const handleMouseMove = (e: MouseEvent) => {
      if (!isDraggingRef.current) return;
      const deltaX = e.clientX - previousMousePositionRef.current.x;
      const deltaY = e.clientY - previousMousePositionRef.current.y;
      cameraAngleRef.current.theta -= deltaX * 0.01;
      cameraAngleRef.current.phi = Math.max(0.1, Math.min(Math.PI / 2 - 0.05, cameraAngleRef.current.phi - deltaY * 0.01));
      updateCameraPosition();
      previousMousePositionRef.current = { x: e.clientX, y: e.clientY };
    };

    const handleMouseUp = () => {
      isDraggingRef.current = false;
    };

    const handleWheel = (e: WheelEvent) => {
      e.preventDefault();
      cameraAngleRef.current.radius = Math.max(6, Math.min(22, cameraAngleRef.current.radius + e.deltaY * 0.015));
      updateCameraPosition();
    };

    // Touch support for mobile
    let touchStartX = 0;
    let touchStartY = 0;
    const handleTouchStart = (e: TouchEvent) => {
      if (e.touches.length === 1) {
        touchStartX = e.touches[0].clientX;
        touchStartY = e.touches[0].clientY;
      }
    };
    const handleTouchMove = (e: TouchEvent) => {
      if (e.touches.length === 1) {
        const deltaX = e.touches[0].clientX - touchStartX;
        const deltaY = e.touches[0].clientY - touchStartY;
        cameraAngleRef.current.theta -= deltaX * 0.015;
        cameraAngleRef.current.phi = Math.max(0.1, Math.min(Math.PI / 2 - 0.05, cameraAngleRef.current.phi - deltaY * 0.015));
        updateCameraPosition();
        touchStartX = e.touches[0].clientX;
        touchStartY = e.touches[0].clientY;
      }
    };

    const dom = renderer.domElement;
    dom.addEventListener('mousedown', handleMouseDown);
    window.addEventListener('mousemove', handleMouseMove);
    window.addEventListener('mouseup', handleMouseUp);
    dom.addEventListener('wheel', handleWheel, { passive: false });
    dom.addEventListener('touchstart', handleTouchStart, { passive: true });
    dom.addEventListener('touchmove', handleTouchMove, { passive: true });

    // Window resize
    const handleResize = () => {
      if (!mountRef.current || !rendererRef.current || !cameraRef.current) return;
      const w = mountRef.current.clientWidth;
      const h = mountRef.current.clientHeight;
      cameraRef.current.aspect = w / h;
      cameraRef.current.updateProjectionMatrix();
      rendererRef.current.setSize(w, h);
    };
    window.addEventListener('resize', handleResize);

    // Animation Loop
    let animId: number;
    let flowPhase = 0;
    const studio = createLabStudio(scene, renderer, camera, mountRef.current!, 'circuit');
    const animate = () => {
      animId = requestAnimationFrame(animate);
      const { closed, voltage: liveV } = liveCircuitRef.current;

      // Smooth knife switch lever animation
      if (switchLeverRef.current) {
        const targetRot = closed ? 0 : Math.PI / 4;
        const targetY = closed ? -0.18 : 0.2;
        switchLeverRef.current.rotation.z += (targetRot - switchLeverRef.current.rotation.z) * 0.18;
        switchLeverRef.current.position.y += (targetY - switchLeverRef.current.position.y) * 0.18;
      }

      // Smooth voltmeter needle deflection (0.85 rad at 0V -> -0.85 rad at 24V)
      if (meterNeedleRef.current) {
        const targetNeedle = closed ? 0.85 - (liveV / 24) * 1.7 : 0.85;
        meterNeedleRef.current.rotation.z += (targetNeedle - meterNeedleRef.current.rotation.z) * 0.12;
      }

      // Animate luminous electrons flowing through wires
      if (closed && !studio.reducedMotion) {
        flowPhase += 0.0055 * (liveV / 12);
        electrons.forEach((e) => {
          const t = (flowPhase + e.offset) % 1;
          const pt = wireCurves[e.curveIdx].getPointAt(t);
          e.mesh.position.copy(pt);
          e.mesh.visible = true;
        });
      } else {
        electrons.forEach((e) => { e.mesh.visible = false; });
      }

      // Subtle filament & halo flicker when lit
      if (bulbHaloRef.current && filamentMatRef.current) {
        if (closed) {
          const power = liveV / 12;
          const shimmer = 1 + Math.sin(performance.now() * 0.012) * 0.04;
          filamentMatRef.current.emissiveIntensity = Math.min(4.2, power * 2.4 * shimmer);
          (bulbHaloRef.current.material as THREE.SpriteMaterial).opacity = Math.min(0.85, power * 0.42 * shimmer);
          const s = 2.4 + power * 1.1;
          bulbHaloRef.current.scale.set(s, s, 1);
        } else {
          filamentMatRef.current.emissiveIntensity = 0;
          (bulbHaloRef.current.material as THREE.SpriteMaterial).opacity = 0;
        }
      }

      studio.render();
    };
    animate();

    return () => {
      cancelAnimationFrame(animId);
      dom.removeEventListener('mousedown', handleMouseDown);
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseup', handleMouseUp);
      dom.removeEventListener('wheel', handleWheel);
      dom.removeEventListener('touchstart', handleTouchStart);
      dom.removeEventListener('touchmove', handleTouchMove);
      window.removeEventListener('resize', handleResize);
      if (mountRef.current && dom) {
        mountRef.current.removeChild(dom);
      }
      studio.dispose();
      renderer.dispose();
    };
  }, [is2DMode]);

  function updateCameraPosition() {
    if (!cameraRef.current) return;
    const { theta, phi, radius } = cameraAngleRef.current;
    cameraRef.current.position.x = radius * Math.sin(phi) * Math.sin(theta);
    cameraRef.current.position.y = radius * Math.cos(phi);
    cameraRef.current.position.z = radius * Math.sin(phi) * Math.cos(theta);
    cameraRef.current.lookAt(0, 0, 0);
  }

  // React to circuit states: switch & voltage & wire
  useEffect(() => {
    const isCircuitClosed = isSwitchClosed && wireConnected;

    if (switchLeverRef.current) {
      switchLeverRef.current.rotation.z = isSwitchClosed ? 0 : Math.PI / 4;
      switchLeverRef.current.position.y = isSwitchClosed ? -0.2 : 0.2;
    }

    if (bulbLightRef.current && bulbMeshRef.current) {
      if (isCircuitClosed) {
        (bulbMeshRef.current.material as THREE.MeshStandardMaterial).color.setHex(0xffebbb);
        const intensity = (voltage / 12) * 4;
        bulbLightRef.current.intensity = intensity;
        const color = voltage > 12 ? 0xffedd5 : 0xfef08a;
        bulbLightRef.current.color.setHex(color);
        (bulbMeshRef.current.material as THREE.MeshStandardMaterial).emissive.setHex(color);
        (bulbMeshRef.current.material as THREE.MeshStandardMaterial).emissiveIntensity = Math.min(2.5, intensity * 0.8);
      } else {
        (bulbMeshRef.current.material as THREE.MeshStandardMaterial).color.setHex(0xa7b2ad);
        bulbLightRef.current.intensity = 0;
        (bulbMeshRef.current.material as THREE.MeshStandardMaterial).emissive.setHex(0x000000);
        (bulbMeshRef.current.material as THREE.MeshStandardMaterial).emissiveIntensity = 0;
      }
    }

    if (isCircuitClosed && missionStep === 1) {
      setMissionStep(2);
    }
  }, [isSwitchClosed, wireConnected, voltage, missionStep, is2DMode]);

  const handleToggleSwitch = () => {
    setIsSwitchClosed(prev => !prev);
  };

  const handleResetCamera = () => {
    cameraAngleRef.current = { theta: Math.PI / 4, phi: Math.PI / 3, radius: 14 };
    updateCameraPosition();
  };

  const handleSaveReflection = (e: React.FormEvent) => {
    e.preventDefault();
    setReflectionSaved(true);
    if (onComplete) onComplete();
  };

  const isLit = isSwitchClosed && wireConnected;

  return (
    <div role="dialog" aria-modal="true" aria-label="ELECTRICAL BENCH" className="lab-backdrop fixed inset-0 z-50 bg-slate-950/85 backdrop-blur-md flex items-center justify-center p-2 sm:p-4 animate-fade-in overflow-y-auto">
      <div className="lab-session lab-circuit bg-slate-900 border border-slate-700 rounded-3xl max-w-5xl w-full p-4 sm:p-6 shadow-2xl flex flex-col space-y-4 my-auto max-h-[95vh] overflow-y-auto text-slate-100">
        <LabToolbar name="ELECTRICAL BENCH" onClose={onClose} />
        {/* Top Header */}
        <div className="flex items-center justify-between pb-3 border-b border-slate-800">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-amber-500/20 text-amber-400 flex items-center justify-center border border-amber-500/30">
              <Zap className="w-5 h-5 fill-current" />
            </div>
            <div>
              <span className="text-[11px] font-bold text-amber-400 uppercase tracking-wider">
                {language === 'vi' ? 'ĐIỆN & ĐIỆN TỬ' : 'ELECTRICAL ENGINEERING'}
              </span>
              <h3 className="text-base sm:text-lg font-bold text-white">
                {language === 'vi' ? 'Lắp mạch & thử điện áp' : 'Circuit wiring & voltage control'}
              </h3>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => setIs2DMode(prev => !prev)}
              className="px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-medium border border-slate-700 flex items-center gap-1.5"
              title={is2DMode ? t.simulation.toggle3D : t.simulation.toggle2DFallback}
            >
              <Layers className="w-3.5 h-3.5 text-cyan-400" />
              <span className="hidden sm:inline">{is2DMode ? (language === 'vi' ? 'Chế độ 3D' : '3D Mode') : (language === 'vi' ? 'Chế độ 2D' : '2D Mode')}</span>
            </button>

            {/* Explicit Close Button */}
            <button
              onClick={onClose}
              className="p-2 rounded-xl bg-slate-800 hover:bg-rose-900/60 text-slate-400 hover:text-white transition-colors"
              title={t.common.close}
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Mission Banner */}
        <div className="p-3.5 rounded-2xl bg-slate-800/80 border border-slate-700/80 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs">
          <div className="space-y-0.5">
            <div className="font-bold text-cyan-300 flex items-center gap-1.5">
              <Sparkles className="w-4 h-4 text-cyan-400" />
              <span>
                {language === 'vi'
                  ? `${t.simulation.missionGoal}: Đóng mạch kín và nâng điện áp nguồn lên 12V để thắp sáng bóng đèn nhà xưởng`
                  : `${t.simulation.missionGoal}: Close the circuit and raise DC supply voltage to 12V to illuminate the industrial lamp`}
              </span>
            </div>
            <p className="text-slate-400">
              {language === 'vi'
                ? 'Thao tác: Bấm nút "Đóng / Ngắt cầu dao" hoặc kéo thanh trượt điện áp bên dưới.'
                : 'Action: Click "Close / Open Circuit" or select DC voltage levels below to observe circuit behavior.'}
            </p>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <span className={`px-3 py-1 rounded-full font-bold text-[11px] ${
              isLit ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/40' : 'bg-amber-500/20 text-amber-400 border border-amber-500/40'
            }`}>
              {isLit 
                ? (language === 'vi' ? '✓ Mạch Kín (Đèn Sáng)' : '✓ Closed Circuit (Lit)') 
                : (language === 'vi' ? '○ Mạch Hở (Đèn Tắt)' : '○ Open Circuit (Off)')}
            </span>
          </div>
        </div>

        {/* Main Simulation View (3D or 2D Fallback) */}
        <div className="relative rounded-2xl overflow-hidden border border-slate-800 bg-slate-950 aspect-video sm:aspect-[16/9] max-h-[460px] flex items-center justify-center">
          {is2DMode ? (
            /* 2D Fallback SVG / Schematic Diagram */
            <div className="w-full h-full p-6 flex flex-col items-center justify-center space-y-6 bg-slate-950">
              <div className="relative w-72 sm:w-96 h-48 border-2 border-dashed border-slate-700 rounded-2xl p-4 flex items-center justify-between">
                {/* Battery */}
                <div className="flex flex-col items-center p-3 rounded-xl bg-sky-950 border border-sky-600">
                  <span className="font-mono font-bold text-sky-400 text-sm">+{voltage}V</span>
                  <span className="text-[10px] text-slate-400">{language === 'vi' ? 'Nguồn Pin' : 'DC Source'}</span>
                </div>

                {/* Switch */}
                <button
                  onClick={handleToggleSwitch}
                  className={`p-3 rounded-xl border font-bold text-xs transition-all ${
                    isSwitchClosed ? 'bg-emerald-950 border-emerald-500 text-emerald-300' : 'bg-rose-950 border-rose-500 text-rose-300'
                  }`}
                >
                  {isSwitchClosed
                    ? (language === 'vi' ? 'Cầu dao: ĐÓNG' : 'Switch: CLOSED')
                    : (language === 'vi' ? 'Cầu dao: MỞ' : 'Switch: OPEN')}
                </button>

                {/* Bulb */}
                <div className={`w-14 h-14 rounded-full flex items-center justify-center border-2 transition-all shadow-lg ${
                  isLit ? 'bg-amber-300 border-amber-100 shadow-amber-400/50 scale-110' : 'bg-slate-800 border-slate-600 text-slate-500'
                }`}>
                  <Zap className={`w-6 h-6 ${isLit ? 'text-amber-950 fill-current' : 'text-slate-500'}`} />
                </div>
              </div>
              <p className="text-xs text-slate-400">
                {language === 'vi' ? 'Chế độ 2D sơ đồ mạch điện nguyên lý' : '2D Electrical Schematic View'}
              </p>
            </div>
          ) : (
            <>
              {/* 3D WebGL Canvas Container */}
              <div ref={mountRef} className="lab-viewport w-full h-full cursor-grab active:cursor-grabbing" />

              {/* Floating Camera / Controls Tip */}
              <div className="absolute bottom-3 left-3 bg-slate-900/80 backdrop-blur-md px-3 py-1.5 rounded-xl border border-slate-700/80 text-[11px] text-slate-400 flex items-center gap-2">
                <Eye className="w-3.5 h-3.5 text-cyan-400" />
                <span>{t.simulation.controlsHelp}</span>
              </div>

              <button
                onClick={handleResetCamera}
                className="absolute top-3 right-3 p-2 rounded-xl bg-slate-900/80 hover:bg-slate-800 text-slate-300 border border-slate-700 text-xs flex items-center gap-1.5 backdrop-blur-md"
                title={t.simulation.resetView}
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span className="text-[11px]">{t.simulation.resetView}</span>
              </button>
            </>
          )}
        </div>

        {/* Interactive Controls Bar */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 p-4 rounded-2xl bg-slate-800/60 border border-slate-700/60 text-xs">
          {/* Switch Toggle */}
          <div className="flex flex-col justify-center space-y-1.5">
            <span className="font-bold text-slate-300">
              {language === 'vi' ? '1. Cầu dao điều khiển (Switch):' : '1. Knife Switch Control:'}
            </span>
            <button
              onClick={handleToggleSwitch}
              className={`py-2 px-4 rounded-xl font-bold transition-all shadow-md flex items-center justify-center gap-2 ${
                isSwitchClosed
                  ? 'bg-emerald-600 hover:bg-emerald-500 text-white'
                  : 'bg-amber-600 hover:bg-amber-500 text-white'
              }`}
            >
              <Zap className="w-4 h-4 fill-current" />
              <span>{isSwitchClosed ? (language === 'vi' ? 'Ngắt Cầu Dao (Mở Mạch)' : 'Open Circuit') : (language === 'vi' ? 'Đóng Cầu Dao (Kín Mạch)' : 'Close Circuit')}</span>
            </button>
          </div>

          {/* Voltage Selector */}
          <div className="flex flex-col justify-center space-y-1.5">
            <div className="flex items-center justify-between">
              <span className="font-bold text-slate-300">
                {language === 'vi' ? '2. Điện áp nguồn DC:' : '2. DC Supply Voltage:'}
              </span>
              <span className="font-mono font-bold text-cyan-400">{voltage} V</span>
            </div>
            <div className="flex items-center gap-2">
              {[6, 12, 24].map((v) => (
                <button
                  key={v}
                  onClick={() => setVoltage(v)}
                  className={`flex-1 py-1.5 rounded-lg font-mono font-semibold transition-colors ${
                    voltage === v
                      ? 'bg-cyan-600 text-white'
                      : 'bg-slate-700 text-slate-300 hover:bg-slate-600'
                  }`}
                >
                  {v}V
                </button>
              ))}
            </div>
          </div>

          {/* Circuit Health Indicator */}
          <div className="flex flex-col justify-center space-y-1">
            <span className="font-bold text-slate-300">
              {language === 'vi' ? '3. Thông số kỹ thuật mạch:' : '3. Live Circuit Telemetry:'}
            </span>
            <div className="text-[11px] text-slate-400 space-y-0.5">
              <div>
                {language === 'vi' ? 'Dòng điện dự tính:' : 'Estimated Current:'}{' '}
                <strong className="text-white font-mono">{isLit ? (voltage / 6).toFixed(1) + ' A' : '0.0 A'}</strong>
              </div>
              <div>
                {language === 'vi' ? 'Công suất tiêu thụ:' : 'Power Consumption:'}{' '}
                <strong className="text-white font-mono">{isLit ? ((voltage * voltage) / 6).toFixed(0) + ' W' : '0 W'}</strong>
              </div>
            </div>
          </div>
        </div>

        {/* Kolb Experiential Reflection Form */}
        <details className="lab-help p-4 rounded-2xl bg-slate-800/80 border border-slate-700 space-y-3 text-xs">
          <summary className="font-bold text-amber-400 cursor-pointer">
            <HelpCircle className="w-4 h-4 text-amber-400" />
            <span>{language === 'vi' ? 'Ghi lại trải nghiệm của bạn' : 'Reflect on your experience'}</span>
          </summary>

          {language === 'vi' ? (
            <ol className="list-decimal list-inside space-y-1 text-slate-300 leading-relaxed">
              <li><strong>Trải nghiệm (Experience):</strong> Khi đóng cầu dao và tăng điện áp từ 6V lên 24V, bóng đèn và dòng điện thay đổi thế nào?</li>
              <li><strong>Quan sát (Reflect):</strong> Tại sao nếu hở bất kỳ đoạn dây nào thì toàn bộ hệ thống không thể hoạt động?</li>
              <li><strong>Khái niệm hóa (Think):</strong> Định luật Ohm (I = U / R) và an toàn lao động điện trong nhà máy công nghiệp.</li>
              <li><strong>Thử nghiệm (Apply):</strong> Trong nhà máy sản xuất tự động, kỹ sư điện sử dụng rơ-le và cảm biến để tự ngắt mạch khi quá tải ra sao?</li>
            </ol>
          ) : (
            <ol className="list-decimal list-inside space-y-1 text-slate-300 leading-relaxed">
              <li><strong>Experience:</strong> When closing the switch and raising voltage from 6V to 24V, how do bulb brightness and current change?</li>
              <li><strong>Reflect:</strong> Why does any break along the conductor loop stop the entire electrical circuit from operating?</li>
              <li><strong>Conceptualize:</strong> Review Ohm&apos;s Law (I = V / R) and electrical safety protocols in industrial plants.</li>
              <li><strong>Apply:</strong> In automated factories, how do electrical engineers use relays and circuit breakers to trip on overload?</li>
            </ol>
          )}

          <form onSubmit={handleSaveReflection} className="space-y-2 pt-1">
            <textarea
              value={reflectionAnswer}
              onChange={(e) => setReflectionAnswer(e.target.value)}
              placeholder={
                language === 'vi'
                  ? 'Ghi lại bài học hoặc cảm nhận của em sau khi hoàn thành phòng thí nghiệm mạch điện...'
                  : 'Record your takeaways or impressions after completing the electrical circuit lab...'
              }
              className="w-full h-16 p-2.5 rounded-xl bg-slate-900 border border-slate-700 text-slate-200 text-xs focus:ring-2 focus:ring-cyan-500 focus:outline-none"
            />
            <div className="flex items-center justify-between">
              {reflectionSaved ? (
                <span className="text-xs text-emerald-400 font-bold flex items-center gap-1">
                  <CheckCircle2 className="w-4 h-4" />
                  {language === 'vi' ? 'Đã lưu phản tư vào báo cáo!' : 'Saved reflection to your career report!'}
                </span>
              ) : (
                <span className="text-[11px] text-slate-500">
                  {language === 'vi'
                    ? 'Hoàn thành chu trình Kolb giúp em đánh giá độ phù hợp với nhóm nghề Kỹ thuật (R - Realistic).'
                    : 'Completing the Kolb cycle helps evaluate your fit with Engineering & Technical careers (R - Realistic).'}
                </span>
              )}
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={onClose}
                  className="px-3.5 py-1.5 rounded-xl border border-slate-700 text-slate-300 hover:bg-slate-800 text-xs font-medium"
                >
                  {t.common.close}
                </button>
                <button
                  type="submit"
                  className="px-4 py-1.5 rounded-xl bg-cyan-600 hover:bg-cyan-500 text-white font-bold text-xs"
                >
                  {language === 'vi' ? 'Lưu phản tư' : 'Save Reflection'}
                </button>
              </div>
            </div>
          </form>
        </details>
      </div>
    </div>
  );
};
