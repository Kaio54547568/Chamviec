import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

export function beveledBox(width = 1, height = 1, depth = 1) {
  return new RoundedBoxGeometry(width, height, depth, 2, Math.min(width, height, depth) * 0.065);
}

/** Curved, tapered leaf blade with a slightly serrated outline and a raised central rib. */
export function leafBlade() {
  const positions: number[] = [], uvs: number[] = [], indices: number[] = [];
  const rows = 20, columns = 8;
  for (let i = 0; i <= rows; i++) {
    const u = i / rows;
    const width = Math.pow(Math.sin(Math.PI * u), 0.85) * (0.96 + 0.04 * Math.cos(u * Math.PI * 20));
    for (let j = 0; j <= columns; j++) {
      const v = j / columns * 2 - 1;
      positions.push((u - 0.5) * 1.45, Math.sin(Math.PI * u) * (0.14 - Math.abs(v) * 0.11), v * width * 0.31);
      uvs.push(u, j / columns);
      if (i < rows && j < columns) {
        const a = i * (columns + 1) + j, b = a + columns + 1;
        indices.push(a, b, a + 1, a + 1, b, b + 1);
      }
    }
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geometry.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geometry.setIndex(indices); geometry.computeVertexNormals();
  return geometry;
}

export function furnishedObject(type: 'bed' | 'desk' | 'sofa' | 'dining' | 'wall') {
  const group = new THREE.Group();
  const wood = new THREE.MeshStandardMaterial({ color: 0x896850, roughness: 0.65 });
  const linen = new THREE.MeshStandardMaterial({ color: 0xdbd5c5, roughness: 0.95 });
  const metal = new THREE.MeshStandardMaterial({ color: 0x35444c, roughness: 0.35, metalness: 0.65 });
  const fabric = new THREE.MeshStandardMaterial({ color: type === 'bed' ? 0x708b93 : 0x788779, roughness: 0.9 });
  const block = (size: number[], at: number[], mat: THREE.Material) => {
    const mesh = new THREE.Mesh(beveledBox(...size as [number, number, number]), mat);
    mesh.position.set(...at as [number, number, number]); mesh.castShadow = true; mesh.receiveShadow = true; group.add(mesh);
    return mesh;
  };
  if (type === 'bed') {
    block([2.06, 0.22, 1.66], [0, 0.15, 0], wood);
    block([1.94, 0.24, 1.54], [0, 0.37, 0], linen);
    block([0.12, 0.96, 1.7], [-1.0, 0.5, 0], wood);
    block([1.3, 0.09, 1.56], [0.3, 0.52, 0], fabric);
    for (const z of [-0.42, 0.42]) block([0.44, 0.15, 0.6], [-0.66, 0.56, z], linen);
    // Warm bedside nightstand + glowing mini lamp
    block([0.42, 0.42, 0.42], [-0.75, 0.21, 1.08], wood);
    const shadeMat = new THREE.MeshStandardMaterial({ color: 0xfef3c7, emissive: 0xfbbf24, emissiveIntensity: 0.75, roughness: 0.5 });
    const shade = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.13, 0.16, 16), shadeMat);
    shade.position.set(-0.75, 0.56, 1.08);
    group.add(shade);
  } else if (type === 'sofa') {
    // Woven area rug beneath sofa
    const rugMat = new THREE.MeshStandardMaterial({ color: 0xcbc2b2, roughness: 0.96 });
    block([2.55, 0.02, 1.6], [0, 0.01, 0.2], rugMat);
    block([2.18, 0.3, 0.86], [0, 0.32, 0], fabric);
    block([2.18, 0.64, 0.22], [0, 0.66, -0.35], fabric);
    for (const x of [-1.02, 1.02]) block([0.19, 0.54, 0.92], [x, 0.52, 0], fabric);
    for (const x of [-0.48, 0.48]) block([0.92, 0.16, 0.64], [x, 0.55, 0.1], linen);
    // Accent throw cushions
    const accent = new THREE.MeshStandardMaterial({ color: 0xd97745, roughness: 0.88 });
    for (const x of [-0.72, 0.72]) {
      const cushion = block([0.28, 0.28, 0.12], [x, 0.72, -0.15], accent);
      cushion.rotation.z = x < 0 ? 0.18 : -0.18;
    }
    for (const x of [-0.85, 0.85]) for (const z of [-0.28, 0.28]) block([0.07, 0.2, 0.07], [x, 0.1, z], wood);
  } else if (type === 'wall') {
    block([2, 2.4, 0.15], [0, 1.2, 0], linen);
    block([2, 0.09, 0.19], [0, 0.045, 0], wood);
    // Decorative framed architectural artwork
    block([0.76, 0.54, 0.03], [0, 1.48, 0.09], wood);
    block([0.66, 0.44, 0.02], [0, 1.48, 0.105], fabric);
  } else {
    const width = type === 'desk' ? 1.45 : 1.65;
    const depth = type === 'desk' ? 0.74 : 0.92;
    block([width, 0.075, depth], [0, 0.74, 0], wood);
    for (const x of [-width / 2 + 0.12, width / 2 - 0.12]) for (const z of [-depth / 2 + 0.1, depth / 2 - 0.1]) block([0.065, 0.72, 0.065], [x, 0.36, z], metal);
    if (type === 'desk') {
      block([0.68, 0.4, 0.04], [0, 1.05, -0.2], metal);
      block([0.62, 0.33, 0.014], [0, 1.05, -0.173], new THREE.MeshStandardMaterial({ color: 0x0e3a52, emissive: 0x38bdf8, emissiveIntensity: 0.55 }));
      block([0.07, 0.17, 0.07], [0, 0.85, -0.2], metal);
      block([0.48, 0.025, 0.18], [0, 0.8, 0.1], metal);
      // Small desk succulent pot
      const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.045, 0.09, 12), new THREE.MeshStandardMaterial({ color: 0xc26d4a, roughness: 0.75 }));
      pot.position.set(0.52, 0.82, -0.16);
      group.add(pot);
      const plant = new THREE.Mesh(new THREE.DodecahedronGeometry(0.07, 0), new THREE.MeshStandardMaterial({ color: 0x4d7c0f, roughness: 0.7 }));
      plant.position.set(0.52, 0.9, -0.16);
      group.add(plant);
    } else {
      // Dining centerpiece ceramic vase
      const vase = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.09, 0.22, 16), linen);
      vase.position.set(0, 0.89, 0);
      group.add(vase);
    }
    const chairPositions = type === 'desk' ? [[0, 0.7]] : [[-0.5, 0.8], [0.5, 0.8], [-0.5, -0.8], [0.5, -0.8]];
    chairPositions.forEach(([x, z]) => {
      block([0.42, 0.08, 0.43], [x, 0.43, z], fabric);
      block([0.42, 0.43, 0.065], [x, 0.66, z + Math.sign(z) * 0.19], fabric);
      for (const dx of [-0.15, 0.15]) for (const dz of [-0.15, 0.15]) block([0.035, 0.4, 0.035], [x + dx, 0.2, z + dz], metal);
    });
  }
  // Do not retain materials that weren't used by this furnishing type.
  const used = new Set(group.children.map(child => (child as THREE.Mesh).material));
  [wood, linen, metal, fabric].forEach(material => { if (!used.has(material)) material.dispose(); });
  return group;
}
