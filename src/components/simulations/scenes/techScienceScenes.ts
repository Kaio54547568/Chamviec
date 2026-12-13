import * as THREE from 'three';
import type { LabId } from '../../../types';
import {
  attachSelectionHalo,
  makeChassis,
  makeCylinder,
  registerGroupClickable,
  type SceneBuildResult,
  type SceneRuntimeContext,
} from './sceneTypes';

export function buildTechScienceScene(
  labId: LabId,
  ctx: SceneRuntimeContext,
): SceneBuildResult {
  const { scene, registerClickable, accentHex, floorY } = ctx;
  const updateHalo = attachSelectionHalo(scene, accentHex, floorY);
  const anchors = new Map<string, THREE.Object3D>();

  const stage = makeChassis([9.2, 0.18, 6.2], [0, floorY + 0.09, 0], 0x162231, {
    metalness: 0.4,
    roughness: 0.65,
  });
  scene.add(stage);

  if (labId === 'ai_gpu_cluster') {
    const gpuGroup = new THREE.Group();
    const gpuLeds: THREE.MeshStandardMaterial[] = [];
    for (let i = 0; i < 8; i++) {
      const x = -2.1 + (i % 4) * 1.15;
      const y = floorY + 0.85 + Math.floor(i / 4) * 0.95;
      const blade = makeChassis([0.96, 0.7, 1.8], [x, y, 0], 0x1e293b, { metalness: 0.72, roughness: 0.28 });
      gpuGroup.add(blade);
      const ledMat = new THREE.MeshStandardMaterial({ color: 0x38bdf8, emissive: 0x38bdf8, emissiveIntensity: 1.4 });
      gpuLeds.push(ledMat);
      const strip = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.08, 0.05), ledMat);
      strip.position.set(x, y + 0.16, 0.92);
      gpuGroup.add(strip);
    }
    scene.add(gpuGroup);
    registerGroupClickable(gpuGroup, 'gpu_nodes', registerClickable);
    anchors.set('gpu_nodes', gpuGroup);

    const nvlinkGroup = new THREE.Group();
    const bridgeMat = new THREE.MeshStandardMaterial({ color: 0x22d3ee, emissive: 0x22d3ee, emissiveIntensity: 1.1, metalness: 0.6, roughness: 0.25 });
    for (let i = 0; i < 3; i++) {
      const bar = new THREE.Mesh(new THREE.BoxGeometry(3.8, 0.09, 0.14), bridgeMat);
      bar.position.set(-0.35, floorY + 1.45, -0.6 + i * 0.55);
      nvlinkGroup.add(bar);
    }
    scene.add(nvlinkGroup);
    registerGroupClickable(nvlinkGroup, 'nvlink_fabric', registerClickable);
    anchors.set('nvlink_fabric', nvlinkGroup);

    const coolGroup = new THREE.Group();
    const pipeMat = new THREE.MeshStandardMaterial({ color: 0x34d399, emissive: 0x10b981, emissiveIntensity: 0.6, metalness: 0.5, roughness: 0.25 });
    for (const z of [-1.2, 1.2]) {
      const pipe = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 4.6, 16), pipeMat);
      pipe.rotation.z = Math.PI / 2;
      pipe.position.set(-0.3, floorY + 0.42, z);
      coolGroup.add(pipe);
    }
    const pump = makeCylinder(0.42, 0.48, 1.2, [-3.3, floorY + 0.75, 0.8], 0x0f766e, { metalness: 0.6 });
    coolGroup.add(pump);
    scene.add(coolGroup);
    registerGroupClickable(coolGroup, 'liquid_manifold', registerClickable);
    anchors.set('liquid_manifold', coolGroup);

    const monGroup = new THREE.Group();
    monGroup.add(makeChassis([1.8, 2.2, 0.9], [3.1, floorY + 1.2, -0.4], 0x0f172a, { metalness: 0.55 }));
    const screenMat = new THREE.MeshStandardMaterial({ color: 0x0c4a6e, emissive: 0x38bdf8, emissiveIntensity: 1.1 });
    const screen = new THREE.Mesh(new THREE.BoxGeometry(1.4, 1.1, 0.05), screenMat);
    screen.position.set(3.1, floorY + 1.45, 0.08);
    monGroup.add(screen);
    scene.add(monGroup);
    registerGroupClickable(monGroup, 'telemetry_rack', registerClickable);
    anchors.set('telemetry_rack', monGroup);

    return {
      update(_dt, elapsed, state, selectedPartId, running) {
        const batch = Number(state.batch_size ?? 128);
        const flow = Number(state.coolant_flow ?? 30);
        const prec = String(state.precision_mode ?? 'fp32');
        const hot = batch > 144 || flow < 30 || prec !== 'bf16';
        gpuLeds.forEach((m, idx) => {
          const pulse = 0.9 + Math.sin(elapsed * (running ? 6 : 2) + idx) * 0.4;
          m.color.setHex(hot ? 0xf59e0b : 0x38bdf8);
          m.emissive.setHex(hot ? 0xf97316 : 0x38bdf8);
          m.emissiveIntensity = pulse;
        });
        pipeMat.emissiveIntensity = 0.4 + (flow / 60) * 1.1;
        bridgeMat.emissiveIntensity = prec === 'bf16' ? 1.5 : 0.45;
        updateHalo(anchors.get(selectedPartId || '')?.position ?? null, elapsed);
      },
    };
  }

  if (labId === 'cloud_devops_pipeline') {
    const lbGroup = new THREE.Group();
    lbGroup.add(makeChassis([1.4, 1.1, 1.4], [-3.2, floorY + 0.75, 0], 0x0e7490, { metalness: 0.65, emissive: 0x0891b2, emissiveIntensity: 0.35 }));
    scene.add(lbGroup);
    registerGroupClickable(lbGroup, 'ingress_lb', registerClickable);
    anchors.set('ingress_lb', lbGroup);

    const podsGroup = new THREE.Group();
    const podMeshes: THREE.Mesh[] = [];
    for (let i = 0; i < 12; i++) {
      const px = -0.7 + (i % 4) * 0.72;
      const py = floorY + 0.55 + Math.floor(i / 4) * 0.62;
      const pod = makeChassis([0.52, 0.46, 0.52], [px, py, 0.4], 0x10b981, { metalness: 0.35, emissive: 0x059669, emissiveIntensity: 0.4 });
      podMeshes.push(pod);
      podsGroup.add(pod);
    }
    scene.add(podsGroup);
    registerGroupClickable(podsGroup, 'k8s_pods', registerClickable);
    anchors.set('k8s_pods', podsGroup);

    const ciGroup = new THREE.Group();
    const ring = new THREE.Mesh(
      new THREE.TorusGeometry(0.75, 0.12, 14, 36),
      new THREE.MeshStandardMaterial({ color: 0xa78bfa, emissive: 0x8b5cf6, emissiveIntensity: 0.9, metalness: 0.5 }),
    );
    ring.position.set(-1.3, floorY + 1.75, -1.6);
    ciGroup.add(ring);
    scene.add(ciGroup);
    registerGroupClickable(ciGroup, 'ci_runner', registerClickable);
    anchors.set('ci_runner', ciGroup);

    const dbGroup = new THREE.Group();
    for (let k = 0; k < 2; k++) {
      dbGroup.add(makeCylinder(0.58, 0.58, 1.25, [2.9, floorY + 0.82, -0.7 + k * 1.4], 0xf59e0b, { metalness: 0.55 }));
    }
    scene.add(dbGroup);
    registerGroupClickable(dbGroup, 'db_replica', registerClickable);
    anchors.set('db_replica', dbGroup);

    return {
      update(dt, elapsed, state, selectedPartId, running) {
        const replicas = Number(state.pod_replicas ?? 4);
        const activeCount = Math.max(1, Math.min(12, Math.round(replicas / 2)));
        const canary = Number(state.canary_pct ?? 90);
        const overload = replicas < 10 || canary > 35;
        podMeshes.forEach((m, i) => {
          m.visible = i < activeCount;
          const mat = m.material as THREE.MeshStandardMaterial;
          mat.color.setHex(overload ? 0xf43f5e : 0x34d399);
          mat.emissive.setHex(overload ? 0xe11d48 : 0x10b981);
        });
        ring.rotation.z += dt * (running ? 2.4 : 0.7);
        updateHalo(anchors.get(selectedPartId || '')?.position ?? null, elapsed);
      },
    };
  }

  if (labId === 'game_engine_physics') {
    const heroGroup = new THREE.Group();
    const torso = makeChassis([0.75, 1.0, 0.45], [-2.2, floorY + 1.35, 0], 0xc084fc, { metalness: 0.4, emissive: 0x9333ea, emissiveIntensity: 0.35 });
    const head = new THREE.Mesh(new THREE.OctahedronGeometry(0.36, 1), new THREE.MeshStandardMaterial({ color: 0xe879f9, roughness: 0.3, metalness: 0.5 }));
    head.position.set(-2.2, floorY + 2.25, 0);
    heroGroup.add(torso, head);
    scene.add(heroGroup);
    registerGroupClickable(heroGroup, 'hero_rig', registerClickable);
    anchors.set('hero_rig', heroGroup);

    const physGroup = new THREE.Group();
    const cubes: THREE.Mesh[] = [];
    for (let i = 0; i < 6; i++) {
      const c = makeChassis([0.44, 0.44, 0.44], [-0.4 + (i % 3) * 0.65, floorY + 0.5 + Math.floor(i / 3) * 0.6, 0.3], 0x38bdf8, { metalness: 0.3 });
      cubes.push(c);
      physGroup.add(c);
    }
    scene.add(physGroup);
    registerGroupClickable(physGroup, 'physics_sandbox', registerClickable);
    anchors.set('physics_sandbox', physGroup);

    const lightGroup = new THREE.Group();
    const orb = new THREE.Mesh(
      new THREE.SphereGeometry(0.32, 20, 20),
      new THREE.MeshStandardMaterial({ color: 0xfef08a, emissive: 0xfbbf24, emissiveIntensity: 2.0 }),
    );
    orb.position.set(0.4, floorY + 2.9, -0.8);
    lightGroup.add(orb, makeCylinder(0.06, 0.14, 2.5, [0.4, floorY + 1.4, -0.8], 0x475569));
    scene.add(lightGroup);
    registerGroupClickable(lightGroup, 'lighting_probe', registerClickable);
    anchors.set('lighting_probe', lightGroup);

    const hudGroup = new THREE.Group();
    hudGroup.add(makeChassis([1.9, 1.4, 0.15], [2.7, floorY + 1.15, -0.4], 0x0f172a, { metalness: 0.5 }));
    const bars: THREE.Mesh[] = [];
    for (let b = 0; b < 5; b++) {
      const bar = makeChassis([0.2, 0.6, 0.06], [2.05 + b * 0.32, floorY + 1.0, -0.3], 0x34d399, { emissive: 0x10b981, emissiveIntensity: 0.9 });
      bars.push(bar);
      hudGroup.add(bar);
    }
    scene.add(hudGroup);
    registerGroupClickable(hudGroup, 'profiler_hud', registerClickable);
    anchors.set('profiler_hud', hudGroup);

    return {
      update(_dt, elapsed, state, selectedPartId, running) {
        const lod = Number(state.lod_level ?? 20);
        const hz = Number(state.physics_hz ?? 240);
        const speed = running ? Math.min(4, hz / 60) : 1.0;
        head.rotation.y = elapsed * 0.8;
        cubes.forEach((c, i) => {
          c.position.y = floorY + 0.45 + Math.abs(Math.sin(elapsed * speed + i * 0.7)) * 0.75;
          c.rotation.x = elapsed * 0.6 + i;
        });
        const healthy = lod >= 60 && hz <= 120 && Boolean(state.instancing_on);
        bars.forEach((b, i) => {
          const mat = b.material as THREE.MeshStandardMaterial;
          mat.color.setHex(healthy ? 0x34d399 : 0xf59e0b);
          mat.emissive.setHex(healthy ? 0x10b981 : 0xd97706);
          b.scale.y = 0.5 + 0.6 * Math.abs(Math.sin(elapsed * 2 + i));
        });
        updateHalo(anchors.get(selectedPartId || '')?.position ?? null, elapsed);
      },
    };
  }

  if (labId === 'adas_autonomous_rig') {
    const carGroup = new THREE.Group();
    carGroup.add(makeChassis([3.2, 0.65, 1.5], [0, floorY + 0.58, 0], 0x334155, { metalness: 0.75, roughness: 0.25 }));
    carGroup.add(makeChassis([1.8, 0.55, 1.32], [-0.15, floorY + 1.15, 0], 0x1e293b, { metalness: 0.5, roughness: 0.2 }));
    for (const wx of [-1.05, 1.05]) {
      for (const wz of [-0.78, 0.78]) {
        const wheel = makeCylinder(0.32, 0.32, 0.22, [wx, floorY + 0.34, wz], 0x0f172a, { roughness: 0.85 });
        wheel.rotation.x = Math.PI / 2;
        carGroup.add(wheel);
      }
    }
    scene.add(carGroup);
    registerGroupClickable(carGroup, 'ecu_fusion', registerClickable);
    anchors.set('ecu_fusion', carGroup);

    const lidarGroup = new THREE.Group();
    const dome = makeCylinder(0.24, 0.28, 0.28, [-0.15, floorY + 1.56, 0], 0x60a5fa, { emissive: 0x3b82f6, emissiveIntensity: 1.2, metalness: 0.7 });
    const scanCone = new THREE.Mesh(
      new THREE.RingGeometry(1.6, 2.7, 36),
      new THREE.MeshBasicMaterial({ color: 0x60a5fa, transparent: true, opacity: 0.3, side: THREE.DoubleSide }),
    );
    scanCone.rotation.x = -Math.PI / 2;
    scanCone.position.set(0, floorY + 0.22, 0);
    lidarGroup.add(dome, scanCone);
    scene.add(lidarGroup);
    registerGroupClickable(lidarGroup, 'lidar_dome', registerClickable);
    anchors.set('lidar_dome', lidarGroup);

    const radarGroup = new THREE.Group();
    const radarBox = makeChassis([0.25, 0.22, 0.7], [1.65, floorY + 0.52, 0], 0x34d399, { emissive: 0x10b981, emissiveIntensity: 1.1 });
    const radarBeam = new THREE.Mesh(
      new THREE.ConeGeometry(0.9, 2.4, 20, 1, true),
      new THREE.MeshBasicMaterial({ color: 0x34d399, transparent: true, opacity: 0.24, side: THREE.DoubleSide }),
    );
    radarBeam.rotation.z = Math.PI / 2;
    radarBeam.position.set(2.9, floorY + 0.52, 0);
    radarGroup.add(radarBox, radarBeam);
    scene.add(radarGroup);
    registerGroupClickable(radarGroup, 'mmwave_radar', registerClickable);
    anchors.set('mmwave_radar', radarGroup);

    const camGroup = new THREE.Group();
    camGroup.add(makeChassis([0.22, 0.16, 0.6], [0.75, floorY + 1.15, 0], 0xfbbf24, { emissive: 0xd97706, emissiveIntensity: 0.9 }));
    const dummyTarget = makeCylinder(0.18, 0.2, 1.35, [3.6, floorY + 0.75, 0.2], 0xf43f5e, { emissive: 0xe11d48, emissiveIntensity: 0.45 });
    camGroup.add(dummyTarget);
    scene.add(camGroup);
    registerGroupClickable(camGroup, 'stereo_cam', registerClickable);
    anchors.set('stereo_cam', camGroup);

    return {
      update(_dt, elapsed, state, selectedPartId, running) {
        const range = Number(state.radar_range ?? 40);
        const fusion = Boolean(state.fusion_enabled);
        dome.rotation.y = elapsed * (running ? 7 : 2.5);
        radarBeam.scale.set(1, Math.max(0.5, range / 120), 1);
        const beamMat = radarBeam.material as THREE.MeshBasicMaterial;
        beamMat.opacity = fusion ? 0.36 : 0.14;
        scanCone.scale.setScalar(0.95 + Math.sin(elapsed * 3) * 0.08);
        updateHalo(anchors.get(selectedPartId || '')?.position ?? null, elapsed);
      },
    };
  }

  if (labId === 'crypto_blockchain_vault') {
    const hsmGroup = new THREE.Group();
    hsmGroup.add(makeChassis([1.8, 2.0, 1.8], [0, floorY + 1.1, 0], 0x1e1b4b, { metalness: 0.8, roughness: 0.25 }));
    const core = new THREE.Mesh(
      new THREE.IcosahedronGeometry(0.45, 0),
      new THREE.MeshStandardMaterial({ color: 0xa78bfa, emissive: 0x8b5cf6, emissiveIntensity: 1.5, metalness: 0.6 }),
    );
    core.position.set(0, floorY + 1.35, 0.95);
    hsmGroup.add(core);
    scene.add(hsmGroup);
    registerGroupClickable(hsmGroup, 'hsm_core', registerClickable);
    anchors.set('hsm_core', hsmGroup);

    const ringGroup = new THREE.Group();
    const keyNodes: THREE.Mesh[] = [];
    for (let i = 0; i < 5; i++) {
      const a = (i / 5) * Math.PI * 2;
      const node = new THREE.Mesh(
        new THREE.SphereGeometry(0.22, 16, 16),
        new THREE.MeshStandardMaterial({ color: 0x22d3ee, emissive: 0x06b6d4, emissiveIntensity: 1.1 }),
      );
      node.position.set(Math.cos(a) * 2.2, floorY + 1.2, Math.sin(a) * 2.2);
      keyNodes.push(node);
      ringGroup.add(node);
    }
    scene.add(ringGroup);
    registerGroupClickable(ringGroup, 'multisig_ring', registerClickable);
    anchors.set('multisig_ring', ringGroup);

    const auditGroup = new THREE.Group();
    auditGroup.add(makeChassis([1.2, 1.6, 0.3], [-3.0, floorY + 1.0, 0.5], 0x064e3b, { emissive: 0x10b981, emissiveIntensity: 0.45 }));
    scene.add(auditGroup);
    registerGroupClickable(auditGroup, 'audit_scanner', registerClickable);
    anchors.set('audit_scanner', auditGroup);

    const chainGroup = new THREE.Group();
    for (let b = 0; b < 4; b++) {
      chainGroup.add(makeChassis([0.65, 0.65, 0.65], [2.4, floorY + 0.55, -1.5 + b * 1.0], 0xfbbf24, { metalness: 0.6, emissive: 0xd97706, emissiveIntensity: 0.35 }));
    }
    scene.add(chainGroup);
    registerGroupClickable(chainGroup, 'ledger_chain', registerClickable);
    anchors.set('ledger_chain', chainGroup);

    return {
      update(_dt, elapsed, state, selectedPartId, running) {
        const quorum = Number(state.multisig_quorum ?? 1);
        keyNodes.forEach((n, idx) => {
          const mat = n.material as THREE.MeshStandardMaterial;
          const active = idx < quorum;
          mat.color.setHex(active ? 0x34d399 : 0x475569);
          mat.emissive.setHex(active ? 0x10b981 : 0x1e293b);
          mat.emissiveIntensity = active ? 1.4 : 0.2;
        });
        core.rotation.y = elapsed * (running ? 2.2 : 0.8);
        core.rotation.x = elapsed * 0.5;
        updateHalo(anchors.get(selectedPartId || '')?.position ?? null, elapsed);
      },
    };
  }

  // pcb_embedded_iot
  const pcbGroup = new THREE.Group();
  pcbGroup.add(makeChassis([6.2, 0.16, 4.0], [0, floorY + 0.55, 0], 0x065f46, { metalness: 0.25, roughness: 0.4 }));
  const mcu = makeChassis([1.2, 0.22, 1.2], [-0.4, floorY + 0.74, 0], 0x1e293b, { metalness: 0.7, roughness: 0.3 });
  pcbGroup.add(mcu);
  scene.add(pcbGroup);
  registerGroupClickable(pcbGroup, 'mcu_qfp', registerClickable);
  anchors.set('mcu_qfp', pcbGroup);

  const rfGroup = new THREE.Group();
  const rfChip = makeChassis([0.9, 0.2, 0.7], [2.2, floorY + 0.73, -0.8], 0x0284c7, { metalness: 0.65, emissive: 0x38bdf8, emissiveIntensity: 0.7 });
  const rfWave = new THREE.Mesh(
    new THREE.RingGeometry(0.45, 0.55, 28),
    new THREE.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.6, side: THREE.DoubleSide }),
  );
  rfWave.rotation.x = -Math.PI / 2;
  rfWave.position.set(2.2, floorY + 0.9, -0.8);
  rfGroup.add(rfChip, rfWave);
  scene.add(rfGroup);
  registerGroupClickable(rfGroup, 'rf_antenna', registerClickable);
  anchors.set('rf_antenna', rfGroup);

  const i2cGroup = new THREE.Group();
  const traceMats: THREE.MeshStandardMaterial[] = [];
  for (let i = 0; i < 4; i++) {
    const tMat = new THREE.MeshStandardMaterial({ color: 0xfbbf24, emissive: 0xf59e0b, emissiveIntensity: 0.9 });
    traceMats.push(tMat);
    const trace = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.05, 0.08), tMat);
    trace.position.set(-1.5, floorY + 0.66, -0.7 + i * 0.45);
    i2cGroup.add(trace);
  }
  scene.add(i2cGroup);
  registerGroupClickable(i2cGroup, 'i2c_traces', registerClickable);
  anchors.set('i2c_traces', i2cGroup);

  const probeGroup = new THREE.Group();
  probeGroup.add(makeCylinder(0.08, 0.14, 1.3, [-2.4, floorY + 1.25, 1.1], 0xf472b6, { emissive: 0xec4899, emissiveIntensity: 0.8 }));
  scene.add(probeGroup);
  registerGroupClickable(probeGroup, 'logic_probe', registerClickable);
  anchors.set('logic_probe', probeGroup);

  return {
    update(_dt, elapsed, state, selectedPartId, running) {
      const pullup = Number(state.pullup_kohm ?? 18);
      const caps = Number(state.decoupling_caps ?? 1);
      const clean = pullup >= 2.2 && pullup <= 4.7 && caps >= 4 && Boolean(state.split_gnd);
      traceMats.forEach((m) => {
        m.color.setHex(clean ? 0x34d399 : 0xfbbf24);
        m.emissive.setHex(clean ? 0x10b981 : 0xf59e0b);
      });
      const pulse = 1 + Math.sin(elapsed * (running ? 5 : 2)) * 0.35;
      rfWave.scale.setScalar(pulse);
      updateHalo(anchors.get(selectedPartId || '')?.position ?? null, elapsed);
    },
  };
}
