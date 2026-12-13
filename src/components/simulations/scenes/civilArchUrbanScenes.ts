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

export function buildCivilArchUrbanScene(
  labId: LabId,
  ctx: SceneRuntimeContext,
): SceneBuildResult {
  const { scene, registerClickable, accentHex, floorY } = ctx;
  const updateHalo = attachSelectionHalo(scene, accentHex, floorY);
  const anchors = new Map<string, THREE.Object3D>();

  scene.add(makeChassis([9.4, 0.16, 6.4], [0, floorY + 0.08, 0], 0x1e293b, { roughness: 0.72 }));

  if (labId === 'metro_tunnel_tbm') {
    const segGroup = new THREE.Group();
    for (let i = 0; i < 4; i++) {
      const ring = new THREE.Mesh(
        new THREE.TorusGeometry(1.45, 0.22, 12, 32),
        new THREE.MeshStandardMaterial({ color: 0x94a3b8, roughness: 0.6 }),
      );
      ring.rotation.y = Math.PI / 2;
      ring.position.set(-2.3 + i * 0.85, floorY + 1.55, 0);
      segGroup.add(ring);
    }
    scene.add(segGroup);
    registerGroupClickable(segGroup, 'segment_ring', registerClickable);
    anchors.set('segment_ring', segGroup);

    const cutterGroup = new THREE.Group();
    const head = makeCylinder(1.38, 1.38, 0.45, [1.1, floorY + 1.55, 0], 0xf59e0b, { metalness: 0.75, emissive: 0xd97706, emissiveIntensity: 0.35 });
    head.rotation.z = Math.PI / 2;
    cutterGroup.add(head);
    scene.add(cutterGroup);
    registerGroupClickable(cutterGroup, 'cutter_head', registerClickable);
    anchors.set('cutter_head', cutterGroup);

    const ventGroup = new THREE.Group();
    const duct = makeCylinder(0.24, 0.24, 4.2, [-0.9, floorY + 2.55, 0.85], 0x34d399, { emissive: 0x059669, emissiveIntensity: 0.45 });
    duct.rotation.z = Math.PI / 2;
    ventGroup.add(duct);
    scene.add(ventGroup);
    registerGroupClickable(ventGroup, 'vent_duct', registerClickable);
    anchors.set('vent_duct', ventGroup);

    const muckGroup = new THREE.Group();
    muckGroup.add(makeChassis([3.8, 0.32, 0.8], [-1.0, floorY + 0.65, -0.5], 0x38bdf8));
    scene.add(muckGroup);
    registerGroupClickable(muckGroup, 'muck_conveyor', registerClickable);
    anchors.set('muck_conveyor', muckGroup);

    return {
      update(dt, elapsed, state, selectedPartId, running) {
        const bar = Number(state.face_bar ?? 0.75);
        head.rotation.x += dt * (running ? 1.8 : 0.45);
        (head.material as THREE.MeshStandardMaterial).emissiveIntensity = bar >= 2.0 ? 0.25 : 0.85;
        updateHalo(anchors.get(selectedPartId || '')?.position ?? null, elapsed);
      },
    };
  }

  if (labId === 'urban_smart_planning') {
    const todGroup = new THREE.Group();
    todGroup.add(makeChassis([8.2, 0.08, 0.9], [0, floorY + 0.2, 0], 0x38bdf8, { emissive: 0x0284c7, emissiveIntensity: 0.35 }));
    scene.add(todGroup);
    registerGroupClickable(todGroup, 'transit_spine', registerClickable);
    anchors.set('transit_spine', todGroup);

    const parkGroup = new THREE.Group();
    const parkMat = new THREE.MeshStandardMaterial({ color: 0x34d399, roughness: 0.7 });
    const parkPad = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.14, 2.2), parkMat);
    parkPad.position.set(-1.9, floorY + 0.22, -1.6);
    parkGroup.add(parkPad);
    scene.add(parkGroup);
    registerGroupClickable(parkGroup, 'sponge_park', registerClickable);
    anchors.set('sponge_park', parkGroup);

    const gisGroup = new THREE.Group();
    gisGroup.add(makeChassis([3.2, 0.12, 2.2], [2.0, floorY + 0.22, 1.6], 0xfbbf24, { transparent: true, opacity: 0.55 }));
    scene.add(gisGroup);
    registerGroupClickable(gisGroup, 'gis_grid', registerClickable);
    anchors.set('gis_grid', gisGroup);

    const skyGroup = new THREE.Group();
    for (let i = 0; i < 6; i++) {
      skyGroup.add(makeChassis([0.75, 0.8 + (i % 3) * 0.65, 0.75], [-2.5 + i * 1.0, floorY + 0.6 + (i % 3) * 0.3, 1.4], 0xa78bfa, { metalness: 0.3 }));
    }
    scene.add(skyGroup);
    registerGroupClickable(skyGroup, 'skyline_blocks', registerClickable);
    anchors.set('skyline_blocks', skyGroup);

    return {
      update(_dt, elapsed, state, selectedPartId) {
        const green = Number(state.green_pct ?? 15);
        parkPad.scale.set(0.7 + (green / 65) * 0.8, 1, 0.7 + (green / 65) * 0.8);
        updateHalo(anchors.get(selectedPartId || '')?.position ?? null, elapsed);
      },
    };
  }

  if (labId === 'bim_digital_twin') {
    const structGroup = new THREE.Group();
    for (const x of [-2.4, 2.4]) {
      structGroup.add(makeChassis([0.45, 2.8, 0.45], [x, floorY + 1.5, 0], 0x94a3b8));
    }
    structGroup.add(makeChassis([5.4, 0.45, 0.55], [0, floorY + 2.45, 0], 0x94a3b8));
    scene.add(structGroup);
    registerGroupClickable(structGroup, 'struct_frame', registerClickable);
    anchors.set('struct_frame', structGroup);

    const mepGroup = new THREE.Group();
    const duct = makeChassis([5.6, 0.38, 0.55], [0, floorY + 2.42, 0.05], 0xf43f5e, { emissive: 0xe11d48, emissiveIntensity: 0.75 });
    mepGroup.add(duct);
    scene.add(mepGroup);
    registerGroupClickable(mepGroup, 'mep_clash', registerClickable);
    anchors.set('mep_clash', mepGroup);

    const fitGroup = new THREE.Group();
    fitGroup.add(makeChassis([5.4, 0.08, 3.4], [0, floorY + 1.75, 0], 0xfbbf24, { transparent: true, opacity: 0.24 }));
    scene.add(fitGroup);
    registerGroupClickable(fitGroup, 'interior_fitout', registerClickable);
    anchors.set('interior_fitout', fitGroup);

    const qsGroup = new THREE.Group();
    qsGroup.add(makeChassis([1.4, 1.2, 0.25], [3.3, floorY + 0.9, 1.5], 0x34d399, { emissive: 0x10b981, emissiveIntensity: 0.45 }));
    scene.add(qsGroup);
    registerGroupClickable(qsGroup, 'qs_takeoff', registerClickable);
    anchors.set('qs_takeoff', qsGroup);

    return {
      update(_dt, elapsed, state, selectedPartId) {
        const drop = Number(state.duct_drop_cm ?? 5);
        duct.position.y = floorY + 2.45 - drop * 0.014;
        const clear = drop >= 25 && drop <= 40;
        const mat = duct.material as THREE.MeshStandardMaterial;
        mat.color.setHex(clear ? 0x34d399 : 0xf43f5e);
        mat.emissive.setHex(clear ? 0x10b981 : 0xe11d48);
        updateHalo(anchors.get(selectedPartId || '')?.position ?? null, elapsed);
      },
    };
  }

  if (labId === 'heritage_conservation_scan') {
    const timberGroup = new THREE.Group();
    for (const x of [-1.6, 1.6]) {
      for (const z of [-1.2, 1.2]) {
        timberGroup.add(makeCylinder(0.14, 0.16, 2.2, [x, floorY + 1.2, z], 0x92400e));
      }
    }
    timberGroup.add(makeChassis([4.2, 0.35, 3.2], [0, floorY + 2.35, 0], 0xb45309));
    scene.add(timberGroup);
    registerGroupClickable(timberGroup, 'timber_pavilion', registerClickable);
    anchors.set('timber_pavilion', timberGroup);

    const laserGroup = new THREE.Group();
    const head = makeChassis([0.36, 0.36, 0.36], [-2.8, floorY + 1.35, 1.8], 0x38bdf8, { emissive: 0x0ea5e9, emissiveIntensity: 1.0 });
    laserGroup.add(head, makeCylinder(0.06, 0.14, 1.15, [-2.8, floorY + 0.65, 1.8], 0x64748b));
    scene.add(laserGroup);
    registerGroupClickable(laserGroup, 'laser_tripod', registerClickable);
    anchors.set('laser_tripod', laserGroup);

    const cliGroup = new THREE.Group();
    cliGroup.add(makeChassis([0.5, 0.8, 0.3], [2.6, floorY + 0.65, 1.5], 0xfbbf24, { emissive: 0xd97706, emissiveIntensity: 0.4 }));
    scene.add(cliGroup);
    registerGroupClickable(cliGroup, 'climate_sensor', registerClickable);
    anchors.set('climate_sensor', cliGroup);

    const lightGroup = new THREE.Group();
    lightGroup.add(makeCylinder(0.15, 0.24, 0.35, [2.2, floorY + 2.3, -1.6], 0x34d399, { emissive: 0x10b981, emissiveIntensity: 0.8 }));
    scene.add(lightGroup);
    registerGroupClickable(lightGroup, 'museum_light', registerClickable);
    anchors.set('museum_light', lightGroup);

    return {
      update(_dt, elapsed, _state, selectedPartId, running) {
        head.rotation.y = elapsed * (running ? 3.5 : 1.0);
        updateHalo(anchors.get(selectedPartId || '')?.position ?? null, elapsed);
      },
    };
  }

  if (labId === 'container_port_crane') {
    const vesselGroup = new THREE.Group();
    vesselGroup.add(makeChassis([5.4, 0.8, 2.0], [-0.4, floorY + 0.55, 1.4], 0x0284c7, { metalness: 0.4 }));
    scene.add(vesselGroup);
    registerGroupClickable(vesselGroup, 'container_vessel', registerClickable);
    anchors.set('container_vessel', vesselGroup);

    const craneGroup = new THREE.Group();
    craneGroup.add(makeChassis([0.35, 3.2, 0.35], [-1.6, floorY + 1.75, -0.4], 0xf59e0b));
    craneGroup.add(makeChassis([0.35, 3.2, 0.35], [0.8, floorY + 1.75, -0.4], 0xf59e0b));
    craneGroup.add(makeChassis([3.2, 0.28, 3.6], [-0.4, floorY + 3.2, 0.6], 0xfbbf24));
    const trolleyBox = makeChassis([0.9, 0.5, 0.55], [-0.4, floorY + 2.2, 1.2], 0x34d399, { emissive: 0x10b981, emissiveIntensity: 0.35 });
    craneGroup.add(trolleyBox);
    scene.add(craneGroup);
    registerGroupClickable(craneGroup, 'sts_crane', registerClickable);
    anchors.set('sts_crane', craneGroup);

    const reeferGroup = new THREE.Group();
    for (let i = 0; i < 3; i++) {
      reeferGroup.add(makeChassis([1.0, 0.55, 0.6], [-2.5 + i * 1.1, floorY + 0.45, -1.6], 0x34d399));
    }
    scene.add(reeferGroup);
    registerGroupClickable(reeferGroup, 'reefer_yard', registerClickable);
    anchors.set('reefer_yard', reeferGroup);

    const gateGroup = new THREE.Group();
    const gate = makeChassis([1.4, 1.4, 0.4], [3.1, floorY + 0.85, -1.2], 0xf43f5e, { emissive: 0xe11d48, emissiveIntensity: 0.7 });
    gateGroup.add(gate);
    scene.add(gateGroup);
    registerGroupClickable(gateGroup, 'customs_gate', registerClickable);
    anchors.set('customs_gate', gateGroup);

    return {
      update(_dt, elapsed, state, selectedPartId, running) {
        const moves = Number(state.crane_moves ?? 15);
        trolleyBox.position.z = running ? Math.sin(elapsed * (moves / 15)) * 1.4 : 1.1;
        const ok = String(state.hs_match) === 'verified';
        const mat = gate.material as THREE.MeshStandardMaterial;
        mat.color.setHex(ok ? 0x34d399 : 0xf43f5e);
        mat.emissive.setHex(ok ? 0x10b981 : 0xe11d48);
        updateHalo(anchors.get(selectedPartId || '')?.position ?? null, elapsed);
      },
    };
  }

  // uiux_product_studio
  const phoneGroup = new THREE.Group();
  phoneGroup.add(makeChassis([1.5, 2.7, 0.18], [-1.8, floorY + 1.55, 0], 0x0f172a, { metalness: 0.6 }));
  const ctaBtn = makeChassis([1.0, 0.35, 0.06], [-1.8, floorY + 0.9, 0.12], 0xf472b6, { emissive: 0xec4899, emissiveIntensity: 0.9 });
  phoneGroup.add(ctaBtn);
  scene.add(phoneGroup);
  registerGroupClickable(phoneGroup, 'phone_mockup', registerClickable);
  anchors.set('phone_mockup', phoneGroup);

  const gripGroup = new THREE.Group();
  gripGroup.add(makeChassis([1.3, 0.55, 1.7], [0.5, floorY + 0.55, 0.3], 0x38bdf8, { metalness: 0.35 }));
  scene.add(gripGroup);
  registerGroupClickable(gripGroup, 'ergonomic_shell', registerClickable);
  anchors.set('ergonomic_shell', gripGroup);

  const swatchGroup = new THREE.Group();
  for (let i = 0; i < 4; i++) {
    swatchGroup.add(makeChassis([0.45, 0.65, 0.12], [2.4, floorY + 0.6 + i * 0.45, -0.8], [0xf472b6, 0x38bdf8, 0xfbbf24, 0x34d399][i]));
  }
  scene.add(swatchGroup);
  registerGroupClickable(swatchGroup, 'color_swatch', registerClickable);
  anchors.set('color_swatch', swatchGroup);

  const deskGroup = new THREE.Group();
  deskGroup.add(makeChassis([1.8, 0.75, 1.1], [2.5, floorY + 0.55, 1.3], 0x34d399));
  scene.add(deskGroup);
  registerGroupClickable(deskGroup, 'usability_desk', registerClickable);
  anchors.set('usability_desk', deskGroup);

  return {
    update(_dt, elapsed, state, selectedPartId) {
      const px = Number(state.touch_px ?? 28);
      ctaBtn.scale.y = Math.max(0.6, px / 44);
      updateHalo(anchors.get(selectedPartId || '')?.position ?? null, elapsed);
    },
  };
}
