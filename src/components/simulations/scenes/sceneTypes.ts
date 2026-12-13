import * as THREE from 'three';
import { beveledBox } from '../labGeometry';
import type { LabId } from '../../../types';

export type SceneControlState = Record<string, number | string | boolean>;

export interface SceneRuntimeContext {
  scene: THREE.Scene;
  registerClickable: (object: THREE.Object3D, partId: string) => void;
  accentHex: string;
  floorY: number;
}

export interface SceneBuildResult {
  update: (
    dt: number,
    elapsed: number,
    state: SceneControlState,
    selectedPartId: string | null,
    running: boolean,
  ) => void;
}

export type SceneBuilderFn = (
  labId: LabId,
  ctx: SceneRuntimeContext,
) => SceneBuildResult;

export function makeChassis(
  size: [number, number, number],
  pos: [number, number, number],
  color: number,
  options: { metalness?: number; roughness?: number; emissive?: number; emissiveIntensity?: number; transparent?: boolean; opacity?: number } = {},
) {
  const mat = new THREE.MeshStandardMaterial({
    color,
    metalness: options.metalness ?? 0.35,
    roughness: options.roughness ?? 0.45,
    emissive: options.emissive ?? 0x000000,
    emissiveIntensity: options.emissiveIntensity ?? 0,
    transparent: options.transparent ?? false,
    opacity: options.opacity ?? 1,
  });
  const mesh = new THREE.Mesh(beveledBox(size[0], size[1], size[2]), mat);
  mesh.position.set(pos[0], pos[1], pos[2]);
  mesh.castShadow = !options.transparent;
  mesh.receiveShadow = true;
  return mesh;
}

export function makeCylinder(
  rTop: number,
  rBottom: number,
  height: number,
  pos: [number, number, number],
  color: number,
  options: { metalness?: number; roughness?: number; emissive?: number; emissiveIntensity?: number; transparent?: boolean; opacity?: number; radialSegments?: number } = {},
) {
  const mat = new THREE.MeshStandardMaterial({
    color,
    metalness: options.metalness ?? 0.45,
    roughness: options.roughness ?? 0.4,
    emissive: options.emissive ?? 0x000000,
    emissiveIntensity: options.emissiveIntensity ?? 0,
    transparent: options.transparent ?? false,
    opacity: options.opacity ?? 1,
  });
  const mesh = new THREE.Mesh(
    new THREE.CylinderGeometry(rTop, rBottom, height, options.radialSegments ?? 24),
    mat,
  );
  mesh.position.set(pos[0], pos[1], pos[2]);
  mesh.castShadow = !options.transparent;
  mesh.receiveShadow = true;
  return mesh;
}

export function attachSelectionHalo(
  scene: THREE.Scene,
  accentHex: string,
  floorY: number,
): (pos: THREE.Vector3 | null, elapsed: number) => void {
  const ringMat = new THREE.MeshBasicMaterial({
    color: new THREE.Color(accentHex),
    transparent: true,
    opacity: 0.72,
    side: THREE.DoubleSide,
  });
  const ring = new THREE.Mesh(new THREE.RingGeometry(0.65, 0.8, 36), ringMat);
  ring.rotation.x = -Math.PI / 2;
  ring.position.y = floorY + 0.03;
  ring.visible = false;
  scene.add(ring);

  return (pos, elapsed) => {
    if (!pos) {
      ring.visible = false;
      return;
    }
    ring.visible = true;
    ring.position.set(pos.x, floorY + 0.03, pos.z);
    const pulse = 1 + Math.sin(elapsed * 4.5) * 0.08;
    ring.scale.set(pulse, pulse, 1);
  };
}

export function registerGroupClickable(
  group: THREE.Object3D,
  partId: string,
  registerClickable: (obj: THREE.Object3D, partId: string) => void,
) {
  group.userData.partId = partId;
  group.traverse((child) => {
    if (child instanceof THREE.Mesh) {
      child.userData.partId = partId;
      registerClickable(child, partId);
    }
  });
}

export function createPartAnchorMap() {
  return new Map<string, THREE.Object3D>();
}
