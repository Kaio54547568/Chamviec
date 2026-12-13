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

export function buildEnergyEnvAgriScene(
  labId: LabId,
  ctx: SceneRuntimeContext,
): SceneBuildResult {
  const { scene, registerClickable, accentHex, floorY } = ctx;
  const updateHalo = attachSelectionHalo(scene, accentHex, floorY);
  const anchors = new Map<string, THREE.Object3D>();

  if (labId === 'offshore_wind_turbine') {
    const sea = makeChassis([12, 0.14, 9], [0, floorY + 0.07, 0], 0x0369a1, { roughness: 0.25, metalness: 0.2 });
    scene.add(sea);

    const monoGroup = new THREE.Group();
    monoGroup.add(makeCylinder(0.32, 0.48, 3.2, [0, floorY + 1.65, 0], 0xe2e8f0, { metalness: 0.45 }));
    monoGroup.add(makeCylinder(0.58, 0.62, 0.5, [0, floorY + 0.32, 0], 0xfacc15, { roughness: 0.5 }));
    scene.add(monoGroup);
    registerGroupClickable(monoGroup, 'monopile_base', registerClickable);
    anchors.set('monopile_base', monoGroup);

    const nacelleGroup = new THREE.Group();
    const nacelle = makeChassis([0.75, 0.7, 1.5], [0, floorY + 3.45, 0], 0xf8fafc, { metalness: 0.4 });
    nacelleGroup.add(nacelle);
    scene.add(nacelleGroup);
    registerGroupClickable(nacelleGroup, 'nacelle_box', registerClickable);
    anchors.set('nacelle_box', nacelleGroup);

    const rotorGroup = new THREE.Group();
    rotorGroup.position.set(0, floorY + 3.45, 0.85);
    const hub = new THREE.Mesh(new THREE.SphereGeometry(0.28, 16, 16), new THREE.MeshStandardMaterial({ color: 0x38bdf8, metalness: 0.5 }));
    rotorGroup.add(hub);
    const blades: THREE.Mesh[] = [];
    for (let i = 0; i < 3; i++) {
      const a = (i / 3) * Math.PI * 2;
      const pivot = new THREE.Group();
      pivot.rotation.z = a;
      const blade = makeChassis([0.16, 1.9, 0.06], [0, 1.0, 0], 0xf1f5f9, { roughness: 0.25 });
      blades.push(blade);
      pivot.add(blade);
      rotorGroup.add(pivot);
    }
    scene.add(rotorGroup);
    registerGroupClickable(rotorGroup, 'rotor_blades', registerClickable);
    anchors.set('rotor_blades', rotorGroup);

    const cableGroup = new THREE.Group();
    cableGroup.add(makeChassis([1.2, 0.7, 1.0], [2.9, floorY + 0.45, 0.7], 0x1e293b, { emissive: 0x38bdf8, emissiveIntensity: 0.4 }));
    scene.add(cableGroup);
    registerGroupClickable(cableGroup, 'subsea_cable', registerClickable);
    anchors.set('subsea_cable', cableGroup);

    return {
      update(dt, elapsed, state, selectedPartId, running) {
        const pitch = Number(state.blade_pitch ?? 0);
        const yaw = Number(state.yaw_error ?? 25);
        nacelleGroup.rotation.y = (yaw * Math.PI) / 180;
        rotorGroup.rotation.y = (yaw * Math.PI) / 180;
        rotorGroup.rotation.z -= dt * (running ? 2.4 : 0.9);
        blades.forEach((b) => {
          b.rotation.y = (pitch * Math.PI) / 180;
        });
        updateHalo(anchors.get(selectedPartId || '')?.position ?? null, elapsed);
      },
    };
  }

  scene.add(makeChassis([9.4, 0.16, 6.4], [0, floorY + 0.08, 0], 0x1e293b, { roughness: 0.7 }));

  if (labId === 'wastewater_treatment_plant') {
    const screenGroup = new THREE.Group();
    screenGroup.add(makeChassis([1.6, 0.9, 2.0], [-3.2, floorY + 0.55, 0], 0x475569));
    scene.add(screenGroup);
    registerGroupClickable(screenGroup, 'screen_grit', registerClickable);
    anchors.set('screen_grit', screenGroup);

    const aeroGroup = new THREE.Group();
    aeroGroup.add(makeChassis([2.4, 1.0, 2.4], [-0.5, floorY + 0.6, 0], 0x334155));
    const waterA = makeChassis([2.2, 0.15, 2.2], [-0.5, floorY + 1.05, 0], 0x06b6d4, { transparent: true, opacity: 0.78, emissive: 0x0891b2, emissiveIntensity: 0.5 });
    aeroGroup.add(waterA);
    scene.add(aeroGroup);
    registerGroupClickable(aeroGroup, 'aeration_basin', registerClickable);
    anchors.set('aeration_basin', aeroGroup);

    const clarGroup = new THREE.Group();
    clarGroup.add(makeCylinder(1.25, 1.25, 0.9, [2.4, floorY + 0.55, 0], 0x64748b));
    const clarWater = makeCylinder(1.15, 1.15, 0.12, [2.4, floorY + 0.98, 0], 0x34d399, { transparent: true, opacity: 0.78 });
    const bridge = makeChassis([2.3, 0.12, 0.22], [2.4, floorY + 1.1, 0], 0xe2e8f0);
    clarGroup.add(clarWater, bridge);
    scene.add(clarGroup);
    registerGroupClickable(clarGroup, 'clarifier_tank', registerClickable);
    anchors.set('clarifier_tank', clarGroup);

    const uvGroup = new THREE.Group();
    const uvLamp = makeChassis([1.8, 0.3, 0.8], [2.4, floorY + 0.3, 2.0], 0xa78bfa, { emissive: 0x8b5cf6, emissiveIntensity: 1.0 });
    uvGroup.add(uvLamp);
    scene.add(uvGroup);
    registerGroupClickable(uvGroup, 'uv_channel', registerClickable);
    anchors.set('uv_channel', uvGroup);

    return {
      update(dt, elapsed, state, selectedPartId, running) {
        const doVal = Number(state.blower_do ?? 0.5);
        const uv = Boolean(state.uv_active);
        bridge.rotation.y += dt * (running ? 0.9 : 0.25);
        (waterA.material as THREE.MeshStandardMaterial).emissiveIntensity = 0.2 + (doVal / 6) * 0.9;
        (uvLamp.material as THREE.MeshStandardMaterial).emissiveIntensity = uv ? 1.8 : 0.15;
        updateHalo(anchors.get(selectedPartId || '')?.position ?? null, elapsed);
      },
    };
  }

  if (labId === 'circular_recycling_mrf') {
    const nirGroup = new THREE.Group();
    nirGroup.add(makeChassis([1.5, 1.6, 1.8], [-1.5, floorY + 0.95, 0], 0x0284c7, { emissive: 0x38bdf8, emissiveIntensity: 0.45 }));
    scene.add(nirGroup);
    registerGroupClickable(nirGroup, 'nir_scanner', registerClickable);
    anchors.set('nir_scanner', nirGroup);

    const magGroup = new THREE.Group();
    const drum = makeCylinder(0.42, 0.42, 1.5, [0.7, floorY + 0.95, 0], 0xfbbf24, { metalness: 0.7 });
    drum.rotation.x = Math.PI / 2;
    magGroup.add(drum);
    scene.add(magGroup);
    registerGroupClickable(magGroup, 'eddy_magnet', registerClickable);
    anchors.set('eddy_magnet', magGroup);

    const baleGroup = new THREE.Group();
    baleGroup.add(makeChassis([1.4, 1.1, 1.2], [2.8, floorY + 0.7, 0], 0x10b981));
    scene.add(baleGroup);
    registerGroupClickable(baleGroup, 'baler_press', registerClickable);
    anchors.set('baler_press', baleGroup);

    const boardGroup = new THREE.Group();
    boardGroup.add(makeChassis([2.2, 1.2, 0.15], [0, floorY + 1.8, -2.0], 0x0f172a, { emissive: 0x10b981, emissiveIntensity: 0.6 }));
    scene.add(boardGroup);
    registerGroupClickable(boardGroup, 'carbon_board', registerClickable);
    anchors.set('carbon_board', boardGroup);

    const belt = makeChassis([6.8, 0.25, 1.2], [0, floorY + 0.45, 0], 0x334155);
    scene.add(belt);

    return {
      update(dt, elapsed, state, selectedPartId, running) {
        const speed = Number(state.belt_mpm ?? 110);
        if (Boolean(state.magnet_on)) {
          drum.rotation.y += dt * (running ? speed / 25 : 1.0);
        }
        updateHalo(anchors.get(selectedPartId || '')?.position ?? null, elapsed);
      },
    };
  }

  if (labId === 'agri_drone_precision') {
    const cropsGroup = new THREE.Group();
    for (let r = -2; r <= 2; r++) {
      cropsGroup.add(makeChassis([6.2, 0.28, 0.55], [0, floorY + 0.3, r * 0.9], r === 0 ? 0xfbbf24 : 0x65a30d));
    }
    scene.add(cropsGroup);
    registerGroupClickable(cropsGroup, 'crop_rows', registerClickable);
    anchors.set('crop_rows', cropsGroup);

    const droneGroup = new THREE.Group();
    droneGroup.position.set(0, floorY + 2.3, 0);
    droneGroup.add(makeChassis([0.8, 0.22, 0.8], [0, 0, 0], 0x84cc16, { metalness: 0.4 }));
    const rotors: THREE.Mesh[] = [];
    for (const [rx, rz] of [[-0.75, -0.75], [0.75, -0.75], [-0.75, 0.75], [0.75, 0.75]]) {
      const r = makeChassis([0.55, 0.03, 0.1], [rx, 0.18, rz], 0xe2e8f0);
      rotors.push(r);
      droneGroup.add(r);
    }
    scene.add(droneGroup);
    registerGroupClickable(droneGroup, 'hexacopter', registerClickable);
    anchors.set('hexacopter', droneGroup);

    const camGroup = new THREE.Group();
    camGroup.add(makeCylinder(0.18, 0.2, 0.25, [0, floorY + 2.05, 0], 0x38bdf8, { emissive: 0x0284c7, emissiveIntensity: 0.8 }));
    scene.add(camGroup);
    registerGroupClickable(camGroup, 'ndvi_camera', registerClickable);
    anchors.set('ndvi_camera', camGroup);

    const rtkGroup = new THREE.Group();
    rtkGroup.add(makeCylinder(0.08, 0.12, 1.8, [-3.6, floorY + 1.0, -2.0], 0x34d399, { emissive: 0x10b981, emissiveIntensity: 0.8 }));
    scene.add(rtkGroup);
    registerGroupClickable(rtkGroup, 'rtk_base', registerClickable);
    anchors.set('rtk_base', rtkGroup);

    return {
      update(dt, elapsed, state, selectedPartId, running) {
        const alt = Number(state.flight_alt_m ?? 7.0);
        const targetY = floorY + 1.0 + (alt / 8.0) * 1.9;
        droneGroup.position.y = targetY + Math.sin(elapsed * 2.5) * 0.06;
        droneGroup.position.x = running ? Math.sin(elapsed * 0.9) * 2.1 : 0;
        camGroup.position.set(droneGroup.position.x, droneGroup.position.y - 2.3, 0);
        rotors.forEach((r) => { r.rotation.y += dt * 16; });
        updateHalo(anchors.get(selectedPartId || '')?.position ?? null, elapsed);
      },
    };
  }

  if (labId === 'ras_aquaculture_farm') {
    const tankGroup = new THREE.Group();
    tankGroup.add(makeCylinder(1.85, 1.85, 1.15, [-1.4, floorY + 0.72, 0], 0x334155));
    const water = makeCylinder(1.75, 1.75, 0.15, [-1.4, floorY + 1.24, 0], 0x22d3ee, { transparent: true, opacity: 0.78, emissive: 0x06b6d4, emissiveIntensity: 0.4 });
    tankGroup.add(water);
    scene.add(tankGroup);
    registerGroupClickable(tankGroup, 'culture_tank', registerClickable);
    anchors.set('culture_tank', tankGroup);

    const drumGroup = new THREE.Group();
    drumGroup.add(makeCylinder(0.65, 0.65, 1.2, [1.3, floorY + 0.75, -1.1], 0x94a3b8, { metalness: 0.7 }));
    scene.add(drumGroup);
    registerGroupClickable(drumGroup, 'drum_filter', registerClickable);
    anchors.set('drum_filter', drumGroup);

    const bioGroup = new THREE.Group();
    bioGroup.add(makeChassis([1.5, 1.1, 1.5], [1.5, floorY + 0.7, 1.1], 0x34d399, { transparent: true, opacity: 0.7 }));
    scene.add(bioGroup);
    registerGroupClickable(bioGroup, 'biofilter_bed', registerClickable);
    anchors.set('biofilter_bed', bioGroup);

    const oxyGroup = new THREE.Group();
    oxyGroup.add(makeCylinder(0.28, 0.5, 1.8, [3.2, floorY + 1.05, 0], 0xfbbf24, { metalness: 0.55 }));
    scene.add(oxyGroup);
    registerGroupClickable(oxyGroup, 'oxygen_cone', registerClickable);
    anchors.set('oxygen_cone', oxyGroup);

    return {
      update(_dt, elapsed, state, selectedPartId, running) {
        const doVal = Number(state.tank_do ?? 3.5);
        (water.material as THREE.MeshStandardMaterial).emissiveIntensity = (running ? 0.6 : 0.25) + (doVal / 10) * 0.6;
        updateHalo(anchors.get(selectedPartId || '')?.position ?? null, elapsed);
      },
    };
  }

  // environmental_monitoring_station
  const mastGroup = new THREE.Group();
  mastGroup.add(makeCylinder(0.09, 0.14, 3.0, [-1.8, floorY + 1.6, 0], 0x94a3b8, { metalness: 0.75 }));
  const vane = makeChassis([0.9, 0.12, 0.15], [-1.8, floorY + 3.05, 0], 0x34d399);
  mastGroup.add(vane);
  scene.add(mastGroup);
  registerGroupClickable(mastGroup, 'weather_mast', registerClickable);
  anchors.set('weather_mast', mastGroup);

  const gasGroup = new THREE.Group();
  gasGroup.add(makeChassis([1.5, 1.6, 1.1], [0.4, floorY + 0.95, 0], 0x38bdf8, { metalness: 0.45 }));
  scene.add(gasGroup);
  registerGroupClickable(gasGroup, 'gas_analyzer', registerClickable);
  anchors.set('gas_analyzer', gasGroup);

  const radGroup = new THREE.Group();
  radGroup.add(makeCylinder(0.22, 0.28, 1.4, [2.4, floorY + 0.85, 0.9], 0xfbbf24, { emissive: 0xd97706, emissiveIntensity: 0.5 }));
  scene.add(radGroup);
  registerGroupClickable(radGroup, 'rad_probe', registerClickable);
  anchors.set('rad_probe', radGroup);

  const solarGroup = new THREE.Group();
  const panel = makeChassis([1.4, 0.08, 1.0], [2.4, floorY + 1.75, -0.9], 0x1d4ed8, { metalness: 0.6 });
  panel.rotation.x = 0.45;
  solarGroup.add(panel, makeCylinder(0.08, 0.1, 1.5, [2.4, floorY + 0.9, -0.9], 0x64748b));
  scene.add(solarGroup);
  registerGroupClickable(solarGroup, 'solar_telemetry', registerClickable);
  anchors.set('solar_telemetry', solarGroup);

  return {
    update(_dt, elapsed, _state, selectedPartId, running) {
      vane.rotation.y = elapsed * (running ? 2.4 : 0.8);
      updateHalo(anchors.get(selectedPartId || '')?.position ?? null, elapsed);
    },
  };
}
