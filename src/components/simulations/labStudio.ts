import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { GTAOPass } from 'three/addons/postprocessing/GTAOPass.js';

export type LabKind = 'semiconductor' | 'architecture' | 'agriculture' | 'circuit' | 'automotive' | 'quantum';
export type LabQuality = 'balanced' | 'cinematic' | 'battery';

const palettes: Record<LabKind, {
  background: number;
  zenith: number;
  horizon: number;
  accent: number;
  secondary: number;
  floor: number;
  particleColor: number;
  bloomStrength: number;
  bloomThreshold: number;
}> = {
  semiconductor: {
    background: 0x0b1623,
    zenith: 0x050a12,
    horizon: 0x13283d,
    accent: 0x38bdf8,
    secondary: 0x2dd4bf,
    floor: -2.02,
    particleColor: 0x67e8f9,
    bloomStrength: 0.34,
    bloomThreshold: 1.05,
  },
  architecture: {
    background: 0xc2d5e3,
    zenith: 0x699fd1,
    horizon: 0xe9dfd0,
    accent: 0xf5c882,
    secondary: 0x93c5fd,
    floor: -0.025,
    particleColor: 0xfff3d6,
    bloomStrength: 0.16,
    bloomThreshold: 1.45,
  },
  agriculture: {
    background: 0xaec6b8,
    zenith: 0x6ba092,
    horizon: 0xd9e8d7,
    accent: 0x86efac,
    secondary: 0xfde68a,
    floor: -0.52,
    particleColor: 0xd9f99d,
    bloomStrength: 0.2,
    bloomThreshold: 1.35,
  },
  circuit: {
    background: 0x101926,
    zenith: 0x070c14,
    horizon: 0x1c2b3d,
    accent: 0xfbbf24,
    secondary: 0x38bdf8,
    floor: -1.03,
    particleColor: 0xfde68a,
    bloomStrength: 0.38,
    bloomThreshold: 0.98,
  },
  automotive: {
    background: 0x111a24,
    zenith: 0x070d14,
    horizon: 0x1d2d3c,
    accent: 0x38bdf8,
    secondary: 0xf97316,
    floor: -0.57,
    particleColor: 0x93c5fd,
    bloomStrength: 0.3,
    bloomThreshold: 1.08,
  },
  quantum: {
    background: 0x070b18,
    zenith: 0x03050d,
    horizon: 0x131d3b,
    accent: 0x818cf8,
    secondary: 0x22d3ee,
    floor: -2.4,
    particleColor: 0x67e8f9,
    bloomStrength: 0.48,
    bloomThreshold: 0.88,
  },
};

// Local micro-surface maps: subtle brushed metal and plaster grain without network assets.
function finishTexture(brushed: boolean) {
  const size = 128;
  const pixels = new Uint8Array(size * size * 4);
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const noise = Math.sin(x * 12.9898 + y * 78.233) * 43758.5453;
      const grain = noise - Math.floor(noise);
      const streak = Math.sin(y * 1.9 + Math.sin(x * 0.08) * 0.6) * 18;
      const value = Math.round(brushed ? 152 + streak + grain * 14 : 182 + grain * 34);
      const offset = (y * size + x) * 4;
      pixels[offset] = pixels[offset + 1] = pixels[offset + 2] = Math.max(0, Math.min(255, value));
      pixels[offset + 3] = 255;
    }
  }
  const texture = new THREE.DataTexture(pixels, size, size, THREE.RGBAFormat);
  texture.wrapS = texture.wrapT = THREE.RepeatWrapping;
  texture.magFilter = THREE.LinearFilter;
  texture.minFilter = THREE.LinearMipmapLinearFilter;
  texture.generateMipmaps = true;
  texture.anisotropy = 8;
  texture.needsUpdate = true;
  return texture;
}

// Rich studio backdrop gradient with atmospheric horizon glow.
function skyTexture(kind: LabKind) {
  const p = palettes[kind];
  const canvas = document.createElement('canvas');
  canvas.width = 16;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;
  const zenith = new THREE.Color(p.zenith);
  const mid = new THREE.Color(p.background);
  const horizon = new THREE.Color(p.horizon);
  const gradient = ctx.createLinearGradient(0, 0, 0, 512);
  gradient.addColorStop(0, `#${zenith.getHexString()}`);
  gradient.addColorStop(0.42, `#${mid.getHexString()}`);
  gradient.addColorStop(0.74, `#${horizon.getHexString()}`);
  gradient.addColorStop(1, `#${mid.clone().lerp(zenith, 0.35).getHexString()}`);
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, 16, 512);
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

/** Soft radial glow sprite texture for volumetric halos, sparks, and light cones. */
export function createGlowSpriteTexture(innerHex: string, outerHex = 'rgba(0,0,0,0)') {
  const size = 128;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  const g = ctx.createRadialGradient(size / 2, size / 2, 2, size / 2, size / 2, size / 2);
  g.addColorStop(0, '#ffffff');
  g.addColorStop(0.22, innerHex);
  g.addColorStop(0.55, innerHex + '55');
  g.addColorStop(1, outerHex);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, size, size);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/** PBR surface shader: subtle aggregate, metallic sheen variation, and architectural tile joints. */
export function studioSurface(color: number, scale = 1) {
  const material = new THREE.MeshStandardMaterial({ color, roughness: 0.72, metalness: 0.16 });
  material.onBeforeCompile = (shader) => {
    shader.uniforms.labScale = { value: scale };
    shader.vertexShader = `varying vec3 labWorldPosition;\n${shader.vertexShader}`.replace(
      '#include <worldpos_vertex>',
      '#include <worldpos_vertex>\nlabWorldPosition = (modelMatrix * vec4(transformed, 1.0)).xyz;'
    );
    shader.fragmentShader = `varying vec3 labWorldPosition;\nuniform float labScale;\n${shader.fragmentShader}`.replace(
      '#include <color_fragment>',
      `#include <color_fragment>
       vec2 tile = labWorldPosition.xz * labScale;
       vec2 tileId = floor(tile);
       vec2 edge = abs(fract(tile) - 0.5);
       float joint = smoothstep(0.472, 0.494, max(edge.x, edge.y));
       float tileVar = fract(sin(dot(tileId, vec2(41.1, 289.7))) * 43758.5453);
       float grain = fract(sin(dot(floor(tile * 260.0), vec2(12.9898, 78.233))) * 43758.5453);
       float radialFade = 1.0 - smoothstep(10.0, 34.0, length(labWorldPosition.xz));
       diffuseColor.rgb *= mix(0.95, 1.05, tileVar) * mix(0.96, 1.04, grain) * mix(1.0, 0.62, joint) * mix(0.72, 1.04, radialFade);`
    );
  };
  material.customProgramCacheKey = () => 'lab-surface-v2';
  return material;
}

export function createLabStudio(
  scene: THREE.Scene,
  renderer: THREE.WebGLRenderer,
  camera: THREE.PerspectiveCamera,
  container: HTMLElement,
  kind: LabKind
) {
  const palette = palettes[kind];
  const outdoors = kind === 'architecture' || kind === 'agriculture';
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let quality: LabQuality = 'balanced';
  try {
    quality = (localStorage.getItem('cham_lab_quality') as LabQuality) || 'balanced';
  } catch {}
  if (!['balanced', 'cinematic', 'battery'].includes(quality)) quality = 'balanced';

  const sky = skyTexture(kind);
  scene.background = sky;
  scene.fog = new THREE.FogExp2(palette.background, outdoors ? 0.014 : kind === 'quantum' ? 0.022 : 0.018);

  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = outdoors ? 1.04 : kind === 'quantum' ? 1.12 : 1.08;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.domElement.style.touchAction = 'none';
  renderer.domElement.setAttribute('aria-label', 'Interactive 3D career workspace');

  const pmrem = new THREE.PMREMGenerator(renderer);
  const room = new RoomEnvironment();
  const environment = pmrem.fromScene(room, 0.04);
  scene.environment = environment.texture;
  scene.environmentIntensity = outdoors ? 0.6 : kind === 'quantum' ? 0.95 : 0.85;
  room.dispose();
  pmrem.dispose();

  // Keep existing dynamic sun and task lights. Refine shadow quality & physically balanced intensities.
  let hasKey = false;
  scene.traverse((object) => {
    if (object instanceof THREE.AmbientLight) object.intensity = outdoors ? 0.34 : 0.28;
    if (object instanceof THREE.PointLight) object.castShadow = false;
    if (object instanceof THREE.DirectionalLight) {
      object.intensity = outdoors ? 2.5 : 2.15;
      object.castShadow = !hasKey;
      hasKey = true;
      Object.assign(object.shadow.camera, { left: -12, right: 12, top: 12, bottom: -12, near: 0.1, far: 55 });
      object.shadow.camera.updateProjectionMatrix();
      object.shadow.bias = -0.00018;
      object.shadow.normalBias = 0.022;
    }
    if (object instanceof THREE.GridHelper) {
      const materials = Array.isArray(object.material) ? object.material : [object.material];
      materials.forEach((material) => {
        material.transparent = true;
        material.opacity = 0.12;
        material.depthWrite = false;
      });
    }
    if (object instanceof THREE.Mesh) {
      object.receiveShadow = true;
      const materials = Array.isArray(object.material) ? object.material : [object.material];
      object.castShadow = materials.every((material) => !material.transparent);
      materials.forEach((material) => {
        if (material instanceof THREE.MeshStandardMaterial) {
          material.envMapIntensity = Math.max(material.envMapIntensity || 0, 0.95);
        }
      });
    }
  });

  // Three-point studio lighting: Hemisphere + Key + Accent Rim + Secondary Counter-Fill
  scene.add(
    new THREE.HemisphereLight(
      outdoors ? 0xe6f4ff : 0xc4e0f9,
      outdoors ? 0x6b7456 : 0x1e293b,
      outdoors ? 1.25 : 0.85
    )
  );
  if (!hasKey) {
    const sun = new THREE.DirectionalLight(kind === 'quantum' ? 0xfff4e0 : 0xfff2da, 2.6);
    sun.position.set(7, 11, 5);
    sun.castShadow = true;
    Object.assign(sun.shadow.camera, { left: -10, right: 10, top: 10, bottom: -10, far: 45 });
    sun.shadow.camera.updateProjectionMatrix();
    sun.shadow.normalBias = 0.022;
    scene.add(sun);
  }
  const rim = new THREE.DirectionalLight(palette.accent, outdoors ? 0.55 : 1.35);
  rim.position.set(-8, 6, -8);
  scene.add(rim);

  const counterFill = new THREE.DirectionalLight(palette.secondary, outdoors ? 0.35 : 0.72);
  counterFill.position.set(8, 3.5, -7);
  scene.add(counterFill);

  const dressing = new THREE.Group();
  dressing.name = 'studio-environment';
  const box = (size: number[], position: number[], material: THREE.Material) => {
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(size[0], size[1], size[2]), material);
    mesh.position.set(position[0], position[1], position[2]);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    dressing.add(mesh);
    return mesh;
  };

  const alloy = new THREE.MeshStandardMaterial({ color: 0x708694, roughness: 0.26, metalness: 0.86 });
  const graphite = new THREE.MeshStandardMaterial({ color: 0x1e2c38, roughness: 0.52, metalness: 0.42 });
  const warmWood = new THREE.MeshStandardMaterial({ color: 0x9b7556, roughness: 0.62 });
  const lamp = new THREE.MeshStandardMaterial({
    color: 0xe6f7ff,
    emissive: palette.accent,
    emissiveIntensity: 2.2,
    roughness: 0.25,
  });

  const floor = new THREE.Mesh(
    new THREE.PlaneGeometry(80, 80),
    kind === 'architecture'
      ? new THREE.MeshStandardMaterial({ color: 0x6f845c, roughness: 0.96 })
      : studioSurface(outdoors ? 0x869188 : kind === 'quantum' ? 0x172136 : 0x2a3744, outdoors ? 0.5 : 0.68)
  );
  floor.rotation.x = -Math.PI / 2;
  floor.position.y = palette.floor;
  floor.receiveShadow = true;
  dressing.add(floor);

  if (kind === 'semiconductor' || kind === 'circuit') {
    const benchY = kind === 'semiconductor' ? -0.6 : -0.78;
    if (kind === 'semiconductor') box([12.4, 0.26, 9.2], [0, benchY, 0], graphite);
    for (const x of [-5.6, 5.6]) {
      for (const z of [-3.9, 3.9]) box([0.2, 1.25, 0.2], [x, -1.35, z], alloy);
    }
    for (const z of [-4.35, 4.35]) box([12.4, 0.06, 0.06], [0, benchY + 0.14, z], alloy);
    // Cleanroom overhead gantry + soft LED light bars
    for (const x of [-5.1, 5.1]) {
      box([0.14, 5.8, 0.14], [x, 1.4, -4.6], alloy);
      box([0.2, 0.1, 3.8], [x, 4.3, -3.2], lamp);
    }
    box([10.4, 0.12, 0.16], [0, 4.32, -4.6], alloy);
    // Background telemetry oscilloscope wall display
    box([4.4, 1.85, 0.35], [0, 1.15, -5.45], graphite);
    box(
      [4.0, 1.45, 0.04],
      [0, 1.15, -5.22],
      new THREE.MeshStandardMaterial({
        color: 0x0b222e,
        emissive: kind === 'semiconductor' ? 0x0e7490 : 0xb45309,
        emissiveIntensity: 0.65,
        roughness: 0.2,
      })
    );
    for (let i = 0; i < 11; i++) {
      box([0.16, 0.14 + (i % 4) * 0.2, 0.03], [-1.7 + i * 0.34, 0.92, -5.18], lamp);
    }
  }

  if (kind === 'architecture') {
    // Architectural presentation plinth, terrace pavers, and botanical grove
    box([10.8, 0.18, 8.8], [0, -0.09, 0], new THREE.MeshStandardMaterial({ color: 0xb1b7b0, roughness: 0.82 }));
    for (let i = 0; i < 9; i++) box([0.55, 0.045, 1.5], [-2.5 + i * 0.64, 0.025, 4.8], warmWood);
    const foliage = new THREE.MeshStandardMaterial({ color: 0x7b9855, roughness: 0.82, side: THREE.DoubleSide });
    const leafShape = new THREE.Shape();
    leafShape.moveTo(0, -0.13);
    leafShape.bezierCurveTo(-0.11, -0.04, -0.09, 0.08, 0, 0.15);
    leafShape.bezierCurveTo(0.09, 0.08, 0.11, -0.04, 0, -0.13);
    const leafGeometry = new THREE.ShapeGeometry(leafShape, 3);
    const leafTransform = new THREE.Object3D();
    const random = (seed: number) => {
      const value = Math.sin(seed * 127.1) * 43758.5453;
      return value - Math.floor(value);
    };
    for (const x of [-6.4, 6.4]) {
      for (const z of [-4.6, 4.1]) {
        const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.11, 1.8, 10), warmWood);
        trunk.position.set(x, 0.9, z);
        trunk.castShadow = true;
        dressing.add(trunk);
        for (let branch = 0; branch < 5; branch++) {
          const angle = branch * 2.4;
          const curve = new THREE.LineCurve3(
            new THREE.Vector3(x, 1.1 + branch * 0.15, z),
            new THREE.Vector3(x + Math.cos(angle) * 0.45, 2.1 + branch * 0.12, z + Math.sin(angle) * 0.45)
          );
          const twig = new THREE.Mesh(new THREE.TubeGeometry(curve, 1, 0.023, 6), warmWood);
          dressing.add(twig);
        }
        const leaves = new THREE.InstancedMesh(leafGeometry, foliage, 520);
        for (let i = 0; i < 520; i++) {
          const azimuth = random(i + 1) * Math.PI * 2;
          const vertical = random(i + 610) * 2 - 1;
          const radial = Math.cbrt(random(i + 1200));
          const ring = Math.sqrt(1 - vertical * vertical);
          leafTransform.position.set(
            x + Math.cos(azimuth) * ring * radial * 0.88,
            2.2 + vertical * radial * 1.08,
            z + Math.sin(azimuth) * ring * radial * 0.88
          );
          leafTransform.rotation.set(random(i + 33) * Math.PI, azimuth, random(i + 44) * Math.PI);
          leafTransform.scale.setScalar(0.8 + random(i + 9) * 0.72);
          leafTransform.updateMatrix();
          leaves.setMatrixAt(i, leafTransform.matrix);
          leaves.setColorAt(
            i,
            new THREE.Color().setHSL(0.22 + random(i + 17) * 0.03, 0.34, 0.36 + random(i + 32) * 0.24)
          );
        }
        leaves.castShadow = true;
        leaves.receiveShadow = true;
        dressing.add(leaves);
      }
    }
  }

  if (kind === 'agriculture') {
    const glass = new THREE.MeshPhysicalMaterial({
      color: 0xd2ede4,
      roughness: 0.14,
      metalness: 0.02,
      transparent: true,
      opacity: 0.14,
      side: THREE.DoubleSide,
      depthWrite: false,
    });
    for (const z of [-5, -2.5, 0, 2.5, 5]) {
      const arch = new THREE.Mesh(new THREE.TorusGeometry(6.5, 0.05, 8, 48, Math.PI), alloy);
      arch.position.set(0, -0.5, z);
      dressing.add(arch);
    }
    for (const angle of [0.35, 0.85, 1.57, 2.29, 2.79]) {
      const purlin = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 10.6, 8), alloy);
      purlin.rotation.x = Math.PI / 2;
      purlin.position.set(Math.cos(angle) * 6.5, -0.5 + Math.sin(angle) * 6.5, 0);
      dressing.add(purlin);
    }
    for (const x of [-6.4, 6.4]) {
      box([0.07, 0.07, 11], [x, 0.2, 0], alloy);
      box([0.025, 3.2, 11], [x, 1.0, 0], glass).castShadow = false;
    }
    for (const x of [-3.8, 3.8]) {
      box([1.25, 0.8, 6.8], [x, -0.08, 0], graphite);
      box([1.15, 0.06, 6.5], [x, 0.35, 0], new THREE.MeshStandardMaterial({ color: 0x473d2c, roughness: 1 }));
      for (let z = -2.5; z <= 2.5; z += 0.68) {
        const leaf = new THREE.Mesh(
          new THREE.SphereGeometry(0.29, 12, 10),
          new THREE.MeshStandardMaterial({ color: z > 0 ? 0x5c8c3e : 0x3e7738, roughness: 0.72 })
        );
        leaf.scale.set(1.25, 0.72, 1);
        leaf.position.set(x, 0.66, z);
        leaf.castShadow = true;
        dressing.add(leaf);
      }
    }
  }

  if (kind === 'automotive') {
    box([18, 5.2, 0.25], [0, 2.0, -8], graphite);
    for (let x = -7; x <= 7; x += 2) box([0.05, 3.8, 0.04], [x, 2.0, -7.84], alloy);
    // Red mechanic tool cabinet with chrome handles
    box([4.2, 1.25, 0.95], [-5, 0.15, -5.5], new THREE.MeshStandardMaterial({ color: 0x992626, roughness: 0.32, metalness: 0.68 }));
    for (let i = 0; i < 4; i++) box([3.8, 0.04, 0.07], [-5, -0.2 + i * 0.25, -5.0], alloy);
    // Diagnostic workbench on the right
    box([2.6, 1.05, 0.85], [5.2, 0.05, -5.5], graphite);
    box(
      [1.3, 0.78, 0.06],
      [5.2, 1.0, -5.5],
      new THREE.MeshStandardMaterial({ color: 0x0c273b, emissive: 0x0284c7, emissiveIntensity: 0.9, roughness: 0.2 })
    );
    // Safety bay lane stripes
    for (const x of [-3.4, 3.4]) {
      box([0.13, 0.025, 8.6], [x, -0.535, 0], new THREE.MeshStandardMaterial({ color: 0xeab308, roughness: 0.7 }));
    }
    // Overhead workshop LED bays
    for (const x of [-4, 0, 4]) box([0.26, 0.08, 5.4], [x, 4.2, -1.2], lamp);
  }

  if (kind === 'quantum') {
    // Cryogenic Quantum Lab circular pedestal & glowing calibration rings
    const ringMat = new THREE.MeshStandardMaterial({
      color: 0x38bdf8,
      emissive: 0x22d3ee,
      emissiveIntensity: 1.8,
      roughness: 0.2,
      metalness: 0.8,
    });
    const goldAccent = new THREE.MeshStandardMaterial({
      color: 0xf5c56c,
      roughness: 0.24,
      metalness: 0.92,
    });
    const dais = new THREE.Mesh(new THREE.CylinderGeometry(5.8, 6.2, 0.22, 48), graphite);
    dais.position.set(0, -2.29, 0);
    dais.receiveShadow = true;
    dressing.add(dais);

    const outerGlowRing = new THREE.Mesh(new THREE.TorusGeometry(5.75, 0.035, 12, 72), ringMat);
    outerGlowRing.rotation.x = Math.PI / 2;
    outerGlowRing.position.set(0, -2.17, 0);
    dressing.add(outerGlowRing);

    const innerGoldRing = new THREE.Mesh(new THREE.TorusGeometry(3.2, 0.025, 10, 64), goldAccent);
    innerGoldRing.rotation.x = Math.PI / 2;
    innerGoldRing.position.set(0, -2.17, 0);
    dressing.add(innerGoldRing);

    // 4 architectural cryo-lab support columns around the perimeter
    for (let i = 0; i < 4; i++) {
      const a = (i * Math.PI) / 2 + Math.PI / 4;
      const px = Math.cos(a) * 6.8;
      const pz = Math.sin(a) * 6.8;
      const col = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.18, 7.6, 16), alloy);
      col.position.set(px, 1.4, pz);
      dressing.add(col);
      const strip = new THREE.Mesh(new THREE.BoxGeometry(0.06, 5.2, 0.06), ringMat);
      strip.position.set(px * 0.96, 1.4, pz * 0.96);
      dressing.add(strip);
    }

    // Overhead circular cleanroom luminaire halo
    const halo = new THREE.Mesh(new THREE.TorusGeometry(4.4, 0.06, 12, 64), lamp);
    halo.rotation.x = Math.PI / 2;
    halo.position.set(0, 4.9, 0);
    dressing.add(halo);
  }

  scene.add(dressing);

  // Subtle floating ambient dust / cleanroom / quantum particles for cinematic depth
  const particleCount = kind === 'quantum' ? 140 : 75;
  const particlePositions = new Float32Array(particleCount * 3);
  const particlePhases = new Float32Array(particleCount);
  for (let i = 0; i < particleCount; i++) {
    const angle = i * 2.39996;
    const r = 1.6 + ((i * 19.3) % 7.5);
    particlePositions[i * 3] = Math.cos(angle) * r;
    particlePositions[i * 3 + 1] = palette.floor + 0.6 + ((i * 7.13) % 5.6);
    particlePositions[i * 3 + 2] = Math.sin(angle) * r;
    particlePhases[i] = i * 0.73;
  }
  const particleGeo = new THREE.BufferGeometry();
  particleGeo.setAttribute('position', new THREE.BufferAttribute(particlePositions, 3));
  const particleSprite = createGlowSpriteTexture(`#${new THREE.Color(palette.particleColor).getHexString()}`);
  const particleMat = new THREE.PointsMaterial({
    color: palette.particleColor,
    map: particleSprite,
    size: kind === 'quantum' ? 0.14 : 0.09,
    transparent: true,
    opacity: outdoors ? 0.28 : 0.55,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  const ambientParticles = new THREE.Points(particleGeo, particleMat);
  ambientParticles.name = 'studio-ambient-particles';
  scene.add(ambientParticles);

  const brushed = finishTexture(true);
  const matte = finishTexture(false);
  scene.traverse((object) => {
    if (!(object instanceof THREE.Mesh)) return;
    (Array.isArray(object.material) ? object.material : [object.material]).forEach((material) => {
      if (!(material instanceof THREE.MeshStandardMaterial) || material.transparent) return;
      if (material.metalness > 0.5 && material.roughness > 0.1 && !material.roughnessMap) {
        material.roughnessMap = brushed;
        material.bumpMap = brushed;
        material.bumpScale = 0.006;
      } else if (material.roughness > 0.7 && !material.bumpMap) {
        material.bumpMap = matte;
        material.bumpScale = 0.011;
      }
      material.needsUpdate = true;
    });
  });
  brushed.anisotropy = matte.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());

  let composer: EffectComposer | undefined;
  let bloom: UnrealBloomPass | undefined;
  let ao: GTAOPass | undefined;
  let composerMode: LabQuality | null = null;
  const observer = new ResizeObserver(() => resize());

  function rebuildComposer(mode: LabQuality) {
    if (composer) {
      composer.passes.forEach((pass) => pass.dispose());
      composer.dispose();
      composer = undefined;
      bloom = undefined;
      ao = undefined;
    }
    if (mode === 'battery') {
      composerMode = mode;
      return;
    }
    const size = renderer.getDrawingBufferSize(new THREE.Vector2());
    const w = Math.max(1, size.x);
    const h = Math.max(1, size.y);
    const target = new THREE.WebGLRenderTarget(w, h, {
      type: THREE.HalfFloatType,
      samples: mode === 'cinematic' ? 4 : 2,
    });
    composer = new EffectComposer(renderer, target);
    composer.addPass(new RenderPass(scene, camera));
    if (mode === 'cinematic') {
      try {
        ao = new GTAOPass(scene, camera, Math.max(1, container.clientWidth), Math.max(1, container.clientHeight));
        ao.output = GTAOPass.OUTPUT.Default;
        ao.blendIntensity = 0.78;
        ao.updateGtaoMaterial({
          radius: 0.45,
          distanceExponent: 1.4,
          thickness: 1.2,
          scale: 1.0,
          samples: 12,
          distanceFallOff: 1.0,
          screenSpaceRadius: false,
        });
        ao.updatePdMaterial({ lumaPhi: 10, depthPhi: 2, normalPhi: 3, radius: 5, rings: 2, samples: 12 });
        composer.addPass(ao);
      } catch {
        ao = undefined;
      }
    }
    bloom = new UnrealBloomPass(
      new THREE.Vector2(Math.max(1, container.clientWidth), Math.max(1, container.clientHeight)),
      mode === 'cinematic' ? palette.bloomStrength * 1.15 : palette.bloomStrength,
      0.45,
      palette.bloomThreshold
    );
    composer.addPass(bloom);
    composer.addPass(new OutputPass());
    composerMode = mode;
  }

  function resize() {
    const width = Math.max(1, container.clientWidth);
    const height = Math.max(1, container.clientHeight);
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
    renderer.setSize(width, height);
    composer?.setSize(width, height);
    ao?.setSize(width, height);
  }

  function applyQuality() {
    const ratio = quality === 'battery' ? 1 : quality === 'cinematic' ? 1.85 : 1.45;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, ratio));
    renderer.shadowMap.enabled = quality !== 'battery';
    ambientParticles.visible = quality !== 'battery';
    scene.traverse((object) => {
      if (object instanceof THREE.DirectionalLight && object.castShadow) {
        const mapSize = quality === 'cinematic' ? 2048 : 1024;
        object.shadow.mapSize.set(mapSize, mapSize);
        object.shadow.map?.dispose();
        object.shadow.map = null;
      }
    });
    if (composerMode !== quality) {
      rebuildComposer(quality);
    }
    composer?.setPixelRatio(renderer.getPixelRatio());
    resize();
  }

  const onQuality = (event: Event) => {
    quality = (event as CustomEvent<LabQuality>).detail;
    applyQuality();
  };
  window.addEventListener('cham-lab-quality', onQuality);
  observer.observe(container);
  applyQuality();

  let lastFrame = 0;
  const startClock = performance.now();
  return {
    render() {
      const now = performance.now();
      if (document.hidden || (quality === 'battery' && now - lastFrame < 32)) return;
      lastFrame = now;
      if (!reducedMotion && ambientParticles.visible) {
        const t = (now - startClock) * 0.001;
        const pos = particleGeo.attributes.position as THREE.BufferAttribute;
        for (let i = 0; i < particleCount; i++) {
          const baseY = palette.floor + 0.6 + ((i * 7.13) % 5.6);
          pos.setY(i, baseY + Math.sin(t * 0.6 + particlePhases[i]) * 0.22);
        }
        pos.needsUpdate = true;
        ambientParticles.rotation.y = t * 0.035;
      }
      if (composer && quality !== 'battery') composer.render();
      else renderer.render(scene, camera);
    },
    reducedMotion,
    dispose() {
      observer.disconnect();
      window.removeEventListener('cham-lab-quality', onQuality);
      composer?.passes.forEach((pass) => pass.dispose());
      composer?.dispose();
      scene.environment = null;
      environment.dispose();
      const geometries = new Set<THREE.BufferGeometry>();
      const materials = new Set<THREE.Material>();
      const textures = new Set<THREE.Texture>();
      scene.traverse((object) => {
        if (object instanceof THREE.InstancedMesh) object.dispose();
        if (object instanceof THREE.Mesh || object instanceof THREE.Line || object instanceof THREE.Points) {
          geometries.add(object.geometry);
          (Array.isArray(object.material) ? object.material : [object.material]).forEach((material) =>
            materials.add(material)
          );
        } else if (object instanceof THREE.Sprite) {
          if (object.material) {
            materials.add(object.material);
            if (object.material.map) textures.add(object.material.map);
          }
        }
        if (object instanceof THREE.Light && 'shadow' in object) (object as THREE.DirectionalLight).shadow?.dispose();
      });
      materials.forEach((material) =>
        Object.values(material).forEach((value) => {
          if (value instanceof THREE.Texture) textures.add(value);
        })
      );
      geometries.forEach((value) => value.dispose());
      materials.forEach((value) => value.dispose());
      textures.forEach((value) => value.dispose());
      alloy.dispose();
      graphite.dispose();
      warmWood.dispose();
      lamp.dispose();
      brushed.dispose();
      matte.dispose();
      sky.dispose();
      particleSprite.dispose();
      renderer.renderLists?.dispose();
    },
  };
}
