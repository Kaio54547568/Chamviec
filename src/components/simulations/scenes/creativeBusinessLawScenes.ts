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

export function buildCreativeBusinessLawScene(
  labId: LabId,
  ctx: SceneRuntimeContext,
): SceneBuildResult {
  const { scene, registerClickable, accentHex, floorY } = ctx;
  const updateHalo = attachSelectionHalo(scene, accentHex, floorY);
  const anchors = new Map<string, THREE.Object3D>();

  scene.add(makeChassis([9.2, 0.16, 6.2], [0, floorY + 0.08, 0], 0x1e2532, { roughness: 0.68 }));

  if (labId === 'sustainable_fashion_atelier') {
    const manGroup = new THREE.Group();
    manGroup.add(makeCylinder(0.06, 0.32, 1.1, [-2.2, floorY + 0.7, 0], 0x94a3b8));
    manGroup.add(makeCylinder(0.32, 0.24, 0.95, [-2.2, floorY + 1.65, 0], 0xfb7185, { roughness: 0.6 }));
    scene.add(manGroup);
    registerGroupClickable(manGroup, 'mannequin_form', registerClickable);
    anchors.set('mannequin_form', manGroup);

    const cutGroup = new THREE.Group();
    cutGroup.add(makeChassis([3.2, 0.85, 1.8], [0.4, floorY + 0.55, 0.2], 0x334155));
    const cloth = makeChassis([2.8, 0.06, 1.5], [0.4, floorY + 1.0, 0.2], 0x34d399, { emissive: 0x059669, emissiveIntensity: 0.25 });
    cutGroup.add(cloth);
    scene.add(cutGroup);
    registerGroupClickable(cutGroup, 'cutting_table', registerClickable);
    anchors.set('cutting_table', cutGroup);

    const rackGroup = new THREE.Group();
    for (let i = 0; i < 3; i++) {
      rackGroup.add(makeCylinder(0.16, 0.16, 1.3, [2.9, floorY + 0.9, -0.8 + i * 0.75], [0xe1bd92, 0x86efac, 0x38bdf8][i]));
    }
    scene.add(rackGroup);
    registerGroupClickable(rackGroup, 'textile_rack', registerClickable);
    anchors.set('textile_rack', rackGroup);

    const stageGroup = new THREE.Group();
    stageGroup.add(makeChassis([2.0, 0.2, 2.0], [0, floorY + 0.25, -1.8], 0xa78bfa, { emissive: 0x7c3aed, emissiveIntensity: 0.45 }));
    scene.add(stageGroup);
    registerGroupClickable(stageGroup, 'lookbook_stage', registerClickable);
    anchors.set('lookbook_stage', stageGroup);

    return {
      update(_dt, elapsed, state, selectedPartId) {
        const eff = Number(state.marker_eff ?? 65);
        (cloth.material as THREE.MeshStandardMaterial).color.setHex(eff >= 85 ? 0x34d399 : 0xfbbf24);
        updateHalo(anchors.get(selectedPartId || '')?.position ?? null, elapsed);
      },
    };
  }

  if (labId === 'culinary_smart_kitchen') {
    const hotGroup = new THREE.Group();
    hotGroup.add(makeChassis([3.0, 0.95, 1.1], [-1.5, floorY + 0.62, -0.8], 0x475569, { metalness: 0.65 }));
    const flame = makeChassis([2.4, 0.12, 0.5], [-1.5, floorY + 1.14, -0.8], 0xfb923c, { emissive: 0xf97316, emissiveIntensity: 1.2 });
    hotGroup.add(flame);
    scene.add(hotGroup);
    registerGroupClickable(hotGroup, 'hot_line', registerClickable);
    anchors.set('hot_line', hotGroup);

    const coldGroup = new THREE.Group();
    const fridge = makeChassis([1.4, 2.0, 1.1], [2.2, floorY + 1.15, -0.9], 0x38bdf8, { metalness: 0.55 });
    coldGroup.add(fridge);
    scene.add(coldGroup);
    registerGroupClickable(coldGroup, 'cold_haccp', registerClickable);
    anchors.set('cold_haccp', coldGroup);

    const barGroup = new THREE.Group();
    barGroup.add(makeChassis([1.6, 1.0, 1.0], [2.4, floorY + 0.65, 1.3], 0x78350f));
    scene.add(barGroup);
    registerGroupClickable(barGroup, 'bar_station', registerClickable);
    anchors.set('bar_station', barGroup);

    const expoGroup = new THREE.Group();
    expoGroup.add(makeChassis([3.0, 0.9, 1.0], [-1.2, floorY + 0.6, 1.3], 0x34d399, { metalness: 0.45 }));
    scene.add(expoGroup);
    registerGroupClickable(expoGroup, 'expo_pass', registerClickable);
    anchors.set('expo_pass', expoGroup);

    return {
      update(_dt, elapsed, state, selectedPartId) {
        const temp = Number(state.prep_fridge_c ?? 9);
        (fridge.material as THREE.MeshStandardMaterial).color.setHex(temp <= 4 ? 0x38bdf8 : 0xf97316);
        updateHalo(anchors.get(selectedPartId || '')?.position ?? null, elapsed);
      },
    };
  }

  if (labId === 'hotel_resort_operations') {
    const deskGroup = new THREE.Group();
    deskGroup.add(makeChassis([3.2, 1.05, 0.9], [-1.6, floorY + 0.68, 1.3], 0xeab308, { roughness: 0.4 }));
    scene.add(deskGroup);
    registerGroupClickable(deskGroup, 'front_desk', registerClickable);
    anchors.set('front_desk', deskGroup);

    const miceGroup = new THREE.Group();
    for (let i = 0; i < 4; i++) {
      miceGroup.add(makeCylinder(0.45, 0.45, 0.5, [1.5 + (i % 2) * 1.3, floorY + 0.42, -0.9 + Math.floor(i / 2) * 1.2], 0xa78bfa));
    }
    scene.add(miceGroup);
    registerGroupClickable(miceGroup, 'mice_hall', registerClickable);
    anchors.set('mice_hall', miceGroup);

    const concGroup = new THREE.Group();
    concGroup.add(makeChassis([1.4, 1.0, 0.8], [-2.8, floorY + 0.65, -1.2], 0x34d399));
    scene.add(concGroup);
    registerGroupClickable(concGroup, 'concierge_lounge', registerClickable);
    anchors.set('concierge_lounge', concGroup);

    const hkGroup = new THREE.Group();
    hkGroup.add(makeChassis([1.4, 2.2, 1.2], [2.9, floorY + 1.25, 1.5], 0x38bdf8, { metalness: 0.4 }));
    scene.add(hkGroup);
    registerGroupClickable(hkGroup, 'hk_hub', registerClickable);
    anchors.set('hk_hub', hkGroup);

    return {
      update(_dt, elapsed, _state, selectedPartId) {
        updateHalo(anchors.get(selectedPartId || '')?.position ?? null, elapsed);
      },
    };
  }

  if (labId === 'ecommerce_livestream_hub') {
    const liveGroup = new THREE.Group();
    liveGroup.add(makeChassis([2.2, 0.85, 1.1], [-2.0, floorY + 0.58, 0.4], 0xf97316));
    const ringLight = new THREE.Mesh(
      new THREE.TorusGeometry(0.45, 0.05, 12, 32),
      new THREE.MeshStandardMaterial({ color: 0xfef08a, emissive: 0xfde047, emissiveIntensity: 1.8 }),
    );
    ringLight.position.set(-2.0, floorY + 1.6, 1.3);
    liveGroup.add(ringLight);
    scene.add(liveGroup);
    registerGroupClickable(liveGroup, 'live_set', registerClickable);
    anchors.set('live_set', liveGroup);

    const funnelGroup = new THREE.Group();
    const funnel = makeCylinder(1.1, 0.32, 1.5, [0.4, floorY + 1.25, 0], 0x38bdf8, { transparent: true, opacity: 0.65, emissive: 0x0284c7, emissiveIntensity: 0.5 });
    funnelGroup.add(funnel);
    scene.add(funnelGroup);
    registerGroupClickable(funnelGroup, 'cro_funnel', registerClickable);
    anchors.set('cro_funnel', funnelGroup);

    const stockGroup = new THREE.Group();
    for (let i = 0; i < 4; i++) {
      stockGroup.add(makeChassis([0.55, 0.55, 0.55], [2.7, floorY + 0.45 + i * 0.45, -0.7], 0x34d399));
    }
    scene.add(stockGroup);
    registerGroupClickable(stockGroup, 'stock_buffer', registerClickable);
    anchors.set('stock_buffer', stockGroup);

    const adGroup = new THREE.Group();
    adGroup.add(makeChassis([1.6, 1.2, 0.15], [2.6, floorY + 1.15, 1.2], 0xa78bfa, { emissive: 0x8b5cf6, emissiveIntensity: 0.55 }));
    scene.add(adGroup);
    registerGroupClickable(adGroup, 'ad_metrics', registerClickable);
    anchors.set('ad_metrics', adGroup);

    return {
      update(_dt, elapsed, state, selectedPartId, running) {
        const steps = Number(state.checkout_steps ?? 6);
        funnel.scale.x = steps <= 3 ? 1.2 : 0.75;
        funnel.rotation.y = elapsed * (running ? 1.8 : 0.4);
        updateHalo(anchors.get(selectedPartId || '')?.position ?? null, elapsed);
      },
    };
  }

  if (labId === 'fintech_trading_floor') {
    const riskGroup = new THREE.Group();
    const pillars: THREE.Mesh[] = [];
    for (let i = 0; i < 4; i++) {
      const p = makeChassis([0.48, 0.9 + i * 0.35, 0.48], [-2.5 + i * 0.72, floorY + 0.8 + i * 0.15, 0], 0xfbbf24, { emissive: 0xd97706, emissiveIntensity: 0.45 });
      pillars.push(p);
      riskGroup.add(p);
    }
    scene.add(riskGroup);
    registerGroupClickable(riskGroup, 'risk_columns', registerClickable);
    anchors.set('risk_columns', riskGroup);

    const gwGroup = new THREE.Group();
    gwGroup.add(makeChassis([1.5, 1.4, 0.9], [0.9, floorY + 0.85, 0.9], 0x38bdf8, { emissive: 0x0284c7, emissiveIntensity: 0.6 }));
    scene.add(gwGroup);
    registerGroupClickable(gwGroup, 'fintech_gateway', registerClickable);
    anchors.set('fintech_gateway', gwGroup);

    const auditGroup = new THREE.Group();
    auditGroup.add(makeChassis([1.4, 1.1, 0.8], [2.8, floorY + 0.7, 0.6], 0x34d399));
    scene.add(auditGroup);
    registerGroupClickable(auditGroup, 'audit_ledger', registerClickable);
    anchors.set('audit_ledger', auditGroup);

    const cfaGroup = new THREE.Group();
    cfaGroup.add(makeChassis([2.4, 1.35, 0.18], [1.2, floorY + 1.5, -1.5], 0x1e293b, { emissive: 0x8b5cf6, emissiveIntensity: 0.75 }));
    scene.add(cfaGroup);
    registerGroupClickable(cfaGroup, 'cfa_terminal', registerClickable);
    anchors.set('cfa_terminal', cfaGroup);

    return {
      update(_dt, elapsed, state, selectedPartId) {
        const liq = Number(state.liquidity_pct ?? 7);
        pillars.forEach((p, idx) => {
          p.scale.y = 0.6 + (liq / 35) * (0.7 + idx * 0.15);
        });
        updateHalo(anchors.get(selectedPartId || '')?.position ?? null, elapsed);
      },
    };
  }

  // courtroom_arbitration_hall
  const tribGroup = new THREE.Group();
  tribGroup.add(makeChassis([3.6, 1.25, 1.0], [0, floorY + 0.78, -1.5], 0x92400e));
  tribGroup.add(makeChassis([3.8, 0.25, 1.6], [0, floorY + 0.22, -1.5], 0xe1bd92));
  scene.add(tribGroup);
  registerGroupClickable(tribGroup, 'tribunal_bench', registerClickable);
  anchors.set('tribunal_bench', tribGroup);

  const evGroup = new THREE.Group();
  const podium = makeChassis([0.75, 1.15, 0.65], [0, floorY + 0.72, 0.3], 0x38bdf8, { emissive: 0x0284c7, emissiveIntensity: 0.45 });
  evGroup.add(podium);
  scene.add(evGroup);
  registerGroupClickable(evGroup, 'evidence_podium', registerClickable);
  anchors.set('evidence_podium', evGroup);

  const counselGroup = new THREE.Group();
  counselGroup.add(makeChassis([1.5, 0.75, 0.9], [-2.1, floorY + 0.52, 0.8], 0xfbbf24));
  counselGroup.add(makeChassis([1.5, 0.75, 0.9], [2.1, floorY + 0.52, 0.8], 0xfbbf24));
  scene.add(counselGroup);
  registerGroupClickable(counselGroup, 'counsel_tables', registerClickable);
  anchors.set('counsel_tables', counselGroup);

  const boothGroup = new THREE.Group();
  boothGroup.add(makeChassis([1.2, 1.8, 1.2], [3.3, floorY + 1.05, -1.2], 0x34d399, { transparent: true, opacity: 0.55 }));
  scene.add(boothGroup);
  registerGroupClickable(boothGroup, 'interpreter_booth', registerClickable);
  anchors.set('interpreter_booth', boothGroup);

  return {
    update(_dt, elapsed, state, selectedPartId) {
      const ok = String(state.evidence_rule) === 'authenticated';
      (podium.material as THREE.MeshStandardMaterial).color.setHex(ok ? 0x34d399 : 0x38bdf8);
      updateHalo(anchors.get(selectedPartId || '')?.position ?? null, elapsed);
    },
  };
}
