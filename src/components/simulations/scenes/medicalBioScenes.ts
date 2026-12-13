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

export function buildMedicalBioScene(
  labId: LabId,
  ctx: SceneRuntimeContext,
): SceneBuildResult {
  const { scene, registerClickable, accentHex, floorY } = ctx;
  const updateHalo = attachSelectionHalo(scene, accentHex, floorY);
  const anchors = new Map<string, THREE.Object3D>();

  scene.add(makeChassis([9.2, 0.16, 6.2], [0, floorY + 0.08, 0], 0x1b2634, { metalness: 0.25, roughness: 0.55 }));

  if (labId === 'medical_imaging_ct') {
    const gantryGroup = new THREE.Group();
    const ringMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, metalness: 0.3, roughness: 0.35 });
    const torus = new THREE.Mesh(new THREE.TorusGeometry(1.45, 0.42, 20, 48), ringMat);
    torus.position.set(0, floorY + 1.85, -0.4);
    const innerGlow = new THREE.Mesh(
      new THREE.TorusGeometry(1.06, 0.04, 10, 48),
      new THREE.MeshStandardMaterial({ color: 0x38bdf8, emissive: 0x0ea5e9, emissiveIntensity: 1.5 }),
    );
    innerGlow.position.set(0, floorY + 1.85, -0.4);
    gantryGroup.add(torus, innerGlow, makeChassis([3.2, 0.6, 1.1], [0, floorY + 0.4, -0.4], 0xcbd5e1));
    scene.add(gantryGroup);
    registerGroupClickable(gantryGroup, 'ct_gantry', registerClickable);
    anchors.set('ct_gantry', gantryGroup);

    const couchGroup = new THREE.Group();
    const bed = makeChassis([1.0, 0.18, 3.2], [0, floorY + 1.25, 1.1], 0x38bdf8, { metalness: 0.35 });
    const base = makeChassis([0.75, 1.0, 1.6], [0, floorY + 0.65, 1.4], 0x94a3b8);
    couchGroup.add(bed, base);
    scene.add(couchGroup);
    registerGroupClickable(couchGroup, 'patient_couch', registerClickable);
    anchors.set('patient_couch', couchGroup);

    const shieldGroup = new THREE.Group();
    shieldGroup.add(makeChassis([0.16, 2.2, 3.0], [-3.2, floorY + 1.2, 0.3], 0xfbbf24, { transparent: true, opacity: 0.35 }));
    scene.add(shieldGroup);
    registerGroupClickable(shieldGroup, 'lead_shield', registerClickable);
    anchors.set('lead_shield', shieldGroup);

    const consoleGroup = new THREE.Group();
    consoleGroup.add(makeChassis([1.5, 1.1, 0.7], [3.0, floorY + 0.7, 0.5], 0x1e293b));
    consoleGroup.add(makeChassis([1.2, 0.75, 0.08], [3.0, floorY + 1.55, 0.45], 0x0f172a, { emissive: 0x38bdf8, emissiveIntensity: 0.9 }));
    scene.add(consoleGroup);
    registerGroupClickable(consoleGroup, 'recon_console', registerClickable);
    anchors.set('recon_console', consoleGroup);

    return {
      update(_dt, elapsed, state, selectedPartId, running) {
        const offset = Number(state.table_offset_cm ?? 8);
        bed.position.x = offset * 0.05;
        innerGlow.rotation.z = elapsed * (running ? 5 : 1.2);
        updateHalo(anchors.get(selectedPartId || '')?.position ?? null, elapsed);
      },
    };
  }

  if (labId === 'clinical_hematology_lab') {
    const centGroup = new THREE.Group();
    centGroup.add(makeChassis([1.8, 0.95, 1.6], [-2.1, floorY + 0.6, 0], 0xe2e8f0, { metalness: 0.35 }));
    const rotor = makeCylinder(0.55, 0.55, 0.18, [-2.1, floorY + 1.15, 0], 0xf43f5e, { metalness: 0.7 });
    centGroup.add(rotor);
    scene.add(centGroup);
    registerGroupClickable(centGroup, 'centrifuge_unit', registerClickable);
    anchors.set('centrifuge_unit', centGroup);

    const analyzerGroup = new THREE.Group();
    analyzerGroup.add(makeChassis([2.2, 1.4, 1.5], [0.6, floorY + 0.85, -0.4], 0x38bdf8, { metalness: 0.4, emissive: 0x0284c7, emissiveIntensity: 0.3 }));
    scene.add(analyzerGroup);
    registerGroupClickable(analyzerGroup, 'analyzer_bench', registerClickable);
    anchors.set('analyzer_bench', analyzerGroup);

    const hoodGroup = new THREE.Group();
    hoodGroup.add(makeChassis([1.8, 2.0, 1.3], [3.0, floorY + 1.1, -0.3], 0xcbd5e1));
    hoodGroup.add(makeChassis([1.5, 0.9, 0.08], [3.0, floorY + 1.35, 0.35], 0x34d399, { transparent: true, opacity: 0.35 }));
    scene.add(hoodGroup);
    registerGroupClickable(hoodGroup, 'biosafety_hood', registerClickable);
    anchors.set('biosafety_hood', hoodGroup);

    const rackGroup = new THREE.Group();
    for (let i = 0; i < 6; i++) {
      rackGroup.add(makeCylinder(0.06, 0.06, 0.42, [-0.3 + i * 0.22, floorY + 0.42, 1.4], 0xe11d48, { emissive: 0xf43f5e, emissiveIntensity: 0.35 }));
    }
    scene.add(rackGroup);
    registerGroupClickable(rackGroup, 'barcode_rack', registerClickable);
    anchors.set('barcode_rack', rackGroup);

    return {
      update(dt, elapsed, state, selectedPartId, running) {
        const rpm = Number(state.centrifuge_rpm ?? 5500);
        const balanced = Boolean(state.rotor_balanced);
        rotor.rotation.y += dt * (running ? (rpm / 700) : 2);
        rotor.position.x = -2.1 + (!balanced ? Math.sin(elapsed * 28) * 0.05 : 0);
        updateHalo(anchors.get(selectedPartId || '')?.position ?? null, elapsed);
      },
    };
  }

  if (labId === 'dental_cadcam_clinic') {
    const chairGroup = new THREE.Group();
    chairGroup.add(makeChassis([1.1, 0.5, 2.3], [-2.2, floorY + 0.45, 0.3], 0x2dd4bf, { roughness: 0.35 }));
    chairGroup.add(makeChassis([1.0, 1.1, 0.35], [-2.2, floorY + 1.0, -0.7], 0x14b8a6));
    scene.add(chairGroup);
    registerGroupClickable(chairGroup, 'dental_chair', registerClickable);
    anchors.set('dental_chair', chairGroup);

    const archGroup = new THREE.Group();
    const arch = new THREE.Mesh(
      new THREE.TorusGeometry(0.75, 0.16, 12, 24, Math.PI),
      new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.25 }),
    );
    arch.rotation.x = Math.PI / 2;
    arch.position.set(0.2, floorY + 1.15, 0.2);
    const crown = makeCylinder(0.14, 0.16, 0.26, [0.2, floorY + 1.25, -0.55], 0x38bdf8, { emissive: 0x0ea5e9, emissiveIntensity: 0.8 });
    archGroup.add(arch, crown, makeChassis([1.8, 0.8, 1.4], [0.2, floorY + 0.55, 0.1], 0x1e293b));
    scene.add(archGroup);
    registerGroupClickable(archGroup, 'arch_model', registerClickable);
    anchors.set('arch_model', archGroup);

    const millGroup = new THREE.Group();
    millGroup.add(makeChassis([1.6, 1.5, 1.4], [2.8, floorY + 0.9, -0.5], 0x64748b, { metalness: 0.65 }));
    const spindle = makeCylinder(0.08, 0.04, 0.55, [2.8, floorY + 1.25, -0.2], 0xa78bfa, { emissive: 0x8b5cf6, emissiveIntensity: 0.9 });
    millGroup.add(spindle);
    scene.add(millGroup);
    registerGroupClickable(millGroup, 'cadcam_mill', registerClickable);
    anchors.set('cadcam_mill', millGroup);

    const autoGroup = new THREE.Group();
    autoGroup.add(makeChassis([1.3, 0.9, 1.0], [2.7, floorY + 0.6, 1.4], 0x34d399, { metalness: 0.4 }));
    scene.add(autoGroup);
    registerGroupClickable(autoGroup, 'autoclave_bay', registerClickable);
    anchors.set('autoclave_bay', autoGroup);

    return {
      update(_dt, elapsed, state, selectedPartId, running) {
        const um = Number(state.occlusal_um ?? 180);
        crown.position.y = floorY + 1.18 + (um / 200) * 0.22;
        spindle.rotation.y = elapsed * (running ? 8 : 2);
        updateHalo(anchors.get(selectedPartId || '')?.position ?? null, elapsed);
      },
    };
  }

  if (labId === 'pharma_bioreactor_gmp') {
    const vesselGroup = new THREE.Group();
    const tank = makeCylinder(0.95, 0.95, 2.3, [-0.6, floorY + 1.35, 0], 0xcbd5e1, { metalness: 0.82, roughness: 0.2 });
    const sightGlass = makeCylinder(0.65, 0.65, 0.9, [-0.6, floorY + 1.35, 0.45], 0x10b981, { transparent: true, opacity: 0.55, emissive: 0x059669, emissiveIntensity: 0.5 });
    vesselGroup.add(tank, sightGlass);
    scene.add(vesselGroup);
    registerGroupClickable(vesselGroup, 'bioreactor_vessel', registerClickable);
    anchors.set('bioreactor_vessel', vesselGroup);

    const airlockGroup = new THREE.Group();
    airlockGroup.add(makeChassis([1.8, 2.3, 0.2], [-3.1, floorY + 1.25, 0.3], 0x38bdf8, { transparent: true, opacity: 0.4 }));
    scene.add(airlockGroup);
    registerGroupClickable(airlockGroup, 'airlock_gauge', registerClickable);
    anchors.set('airlock_gauge', airlockGroup);

    const cipGroup = new THREE.Group();
    cipGroup.add(makeCylinder(0.42, 0.42, 1.5, [1.6, floorY + 0.9, -0.9], 0xfbbf24, { metalness: 0.7 }));
    scene.add(cipGroup);
    registerGroupClickable(cipGroup, 'cip_skid', registerClickable);
    anchors.set('cip_skid', cipGroup);

    const qaGroup = new THREE.Group();
    qaGroup.add(makeChassis([1.4, 1.5, 0.6], [2.9, floorY + 0.9, 0.7], 0x1e293b, { emissive: 0x8b5cf6, emissiveIntensity: 0.5 }));
    scene.add(qaGroup);
    registerGroupClickable(qaGroup, 'qa_panel', registerClickable);
    anchors.set('qa_panel', qaGroup);

    return {
      update(_dt, elapsed, state, selectedPartId, running) {
        const temp = Number(state.reactor_temp ?? 42);
        const ph = Number(state.reactor_ph ?? 5.8);
        const good = temp >= 36 && temp <= 37.5 && ph >= 6.8 && ph <= 7.2;
        const mat = sightGlass.material as THREE.MeshStandardMaterial;
        mat.color.setHex(good ? 0x10b981 : 0xf59e0b);
        mat.emissive.setHex(good ? 0x059669 : 0xd97706);
        mat.emissiveIntensity = running ? 0.9 + Math.sin(elapsed * 4) * 0.3 : 0.45;
        updateHalo(anchors.get(selectedPartId || '')?.position ?? null, elapsed);
      },
    };
  }

  if (labId === 'gene_therapy_pcr') {
    const pcrGroup = new THREE.Group();
    pcrGroup.add(makeChassis([1.8, 0.95, 1.5], [-1.9, floorY + 0.65, 0], 0x334155, { metalness: 0.5 }));
    const lid = makeChassis([1.6, 0.25, 1.3], [-1.9, floorY + 1.25, 0], 0xa78bfa, { emissive: 0x7c3aed, emissiveIntensity: 0.55 });
    pcrGroup.add(lid);
    scene.add(pcrGroup);
    registerGroupClickable(pcrGroup, 'thermocycler', registerClickable);
    anchors.set('thermocycler', pcrGroup);

    const gelGroup = new THREE.Group();
    gelGroup.add(makeChassis([1.9, 0.35, 1.4], [0.6, floorY + 0.4, 0.3], 0x0f172a));
    const bands: THREE.Mesh[] = [];
    for (let i = 0; i < 4; i++) {
      const b = makeChassis([0.24, 0.08, 0.9], [0.0 + i * 0.4, floorY + 0.62, 0.3], 0x22d3ee, { emissive: 0x06b6d4, emissiveIntensity: 1.4 });
      bands.push(b);
      gelGroup.add(b);
    }
    scene.add(gelGroup);
    registerGroupClickable(gelGroup, 'gel_box', registerClickable);
    anchors.set('gel_box', gelGroup);

    const pipGroup = new THREE.Group();
    pipGroup.add(makeChassis([1.2, 0.55, 0.9], [0.5, floorY + 0.45, -1.5], 0x34d399, { metalness: 0.35 }));
    scene.add(pipGroup);
    registerGroupClickable(pipGroup, 'pipette_station', registerClickable);
    anchors.set('pipette_station', pipGroup);

    const incGroup = new THREE.Group();
    incGroup.add(makeChassis([1.5, 2.0, 1.4], [3.0, floorY + 1.15, -0.2], 0xe2e8f0, { metalness: 0.4 }));
    incGroup.add(makeChassis([1.1, 1.3, 0.08], [3.0, floorY + 1.2, 0.52], 0xfbbf24, { transparent: true, opacity: 0.35 }));
    scene.add(incGroup);
    registerGroupClickable(incGroup, 'co2_incubator', registerClickable);
    anchors.set('co2_incubator', incGroup);

    return {
      update(_dt, elapsed, state, selectedPartId, running) {
        const anneal = Number(state.anneal_temp ?? 48);
        const sharp = anneal >= 56 && anneal <= 62;
        bands.forEach((b, i) => {
          const mat = b.material as THREE.MeshStandardMaterial;
          mat.emissiveIntensity = sharp ? 1.8 : 0.45;
          b.scale.z = sharp ? 0.25 : 0.9;
          if (running) b.position.z = 0.25 + Math.sin(elapsed * 3 + i) * 0.08;
        });
        updateHalo(anchors.get(selectedPartId || '')?.position ?? null, elapsed);
      },
    };
  }

  // clinical_pharmacy_dispensing
  const dispGroup = new THREE.Group();
  dispGroup.add(makeChassis([2.1, 2.0, 1.2], [-1.8, floorY + 1.15, -0.3], 0x34d399, { metalness: 0.35 }));
  scene.add(dispGroup);
  registerGroupClickable(dispGroup, 'dispense_robot', registerClickable);
  anchors.set('dispense_robot', dispGroup);

  const coldGroup = new THREE.Group();
  coldGroup.add(makeChassis([1.4, 2.1, 1.2], [0.4, floorY + 1.2, -0.5], 0xe2e8f0));
  const coldGlass = makeChassis([1.1, 1.5, 0.08], [0.4, floorY + 1.25, 0.12], 0x38bdf8, { transparent: true, opacity: 0.45, emissive: 0x0ea5e9, emissiveIntensity: 0.6 });
  coldGroup.add(coldGlass);
  scene.add(coldGroup);
  registerGroupClickable(coldGroup, 'cold_cabinet', registerClickable);
  anchors.set('cold_cabinet', coldGroup);

  const cdssGroup = new THREE.Group();
  cdssGroup.add(makeChassis([1.6, 1.1, 0.7], [2.6, floorY + 0.75, 0.2], 0x1e293b));
  const alertScreen = makeChassis([1.3, 0.85, 0.06], [2.6, floorY + 1.55, 0.15], 0xf43f5e, { emissive: 0xe11d48, emissiveIntensity: 1.0 });
  cdssGroup.add(alertScreen);
  scene.add(cdssGroup);
  registerGroupClickable(cdssGroup, 'interaction_screen', registerClickable);
  anchors.set('interaction_screen', cdssGroup);

  const counselGroup = new THREE.Group();
  counselGroup.add(makeChassis([2.4, 0.9, 0.9], [0, floorY + 0.6, 1.7], 0xfbbf24, { roughness: 0.45 }));
  scene.add(counselGroup);
  registerGroupClickable(counselGroup, 'counsel_window', registerClickable);
  anchors.set('counsel_window', counselGroup);

  return {
    update(_dt, elapsed, state, selectedPartId) {
      const temp = Number(state.biologics_temp ?? 10);
      const safeCold = temp >= 2 && temp <= 6;
      const gMat = coldGlass.material as THREE.MeshStandardMaterial;
      gMat.color.setHex(safeCold ? 0x38bdf8 : 0xf97316);
      const aMat = alertScreen.material as THREE.MeshStandardMaterial;
      const safeDose = String(state.dose_tier) === 'adjusted' && Boolean(state.double_check);
      aMat.color.setHex(safeDose ? 0x34d399 : 0xf43f5e);
      aMat.emissive.setHex(safeDose ? 0x10b981 : 0xe11d48);
      updateHalo(anchors.get(selectedPartId || '')?.position ?? null, elapsed);
    },
  };
}
