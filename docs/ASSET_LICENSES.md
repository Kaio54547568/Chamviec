# Asset Provenance & License Ledger — CHẠM VIỆC

- **Last Verified**: `2026-12-06`
- **Repository Branch**: `main` (Phase 7 — 16 Interactive 3D Career Studios)
- **Scope**: All **16** interactive 3D career studio thumbnails (`public/assets/labs/*.webp`), procedural 3D scenes & shared studio infrastructure (`src/components/simulations/*`), app icons/brand assets, and third-party graphics/UI packages.

> **Policy**: CHẠM VIỆC does not bundle scraped stock photos, copyrighted third-party 3D models (`.glb`/`.gltf`), external HDRI skyboxes, or unverified expert portraits. All 10 newly added 3D studios (Phases 1–7) and their thumbnails are 100% first-party procedural Three.js assets created within this repository.

---

## 1. 3D Career Studio Thumbnails (`public/assets/labs/*.webp`)

All 16 paths below match `LAB_REGISTRY` in `src/data/labRegistry.ts` 1:1.

| # | `labId` | Asset Path | Dimensions | Creation Method & Provenance | License / Ownership | Status |
|---|---|---|---|---|---|---|
| 01 | `industrial_electrical` | `/assets/labs/electrical.webp` | `960 × 540` WebP (`39.9 KB`) | 100% first-party procedural Three.js viewport render captured directly from CHẠM VIỆC's `IndustrialElectricalSimulation3D.tsx` (`labs-power-hvac`, `2026-12-06`); zero third-party stock textures or models. | Project-owned original asset (CHẠM VIỆC / Kaio Works; safe for Web & Google Play distribution) | Verified `2026-12-06` |
| 02 | `hvac_thermal` | `/assets/labs/hvac.webp` | `960 × 540` WebP (`31.1 KB`) | 100% first-party procedural Three.js viewport render captured directly from CHẠM VIỆC's `HvacThermalSimulation3D.tsx` (`labs-power-hvac`, `2026-12-06`); zero third-party stock textures or models. | Project-owned original asset (CHẠM VIỆC / Kaio Works; safe for Web & Google Play distribution) | Verified `2026-12-06` |
| 03 | `solar_energy` | `/assets/labs/solar.webp` | `960 × 540` WebP (`30.5 KB`) | 100% first-party procedural Three.js studio render captured via headless Edge WebGL from CHẠM VIỆC's `SolarEnergySimulation3D.tsx` (`labs-solar-ev`, `2026-12-06`) and LANCZOS-downsampled to WebP via Pillow. | Project-owned original asset (CHẠM VIỆC / Kaio Works; safe for Web & Google Play distribution) | Verified `2026-12-06` |
| 04 | `ev_battery_charging` | `/assets/labs/ev-battery.webp` | `960 × 540` WebP (`35.6 KB`) | 100% first-party procedural Three.js studio render captured via headless Edge WebGL from CHẠM VIỆC's `EvBatteryChargingSimulation3D.tsx` (`labs-solar-ev`, `2026-12-06`) and LANCZOS-downsampled to WebP via Pillow. | Project-owned original asset (CHẠM VIỆC / Kaio Works; safe for Web & Google Play distribution) | Verified `2026-12-06` |
| 05 | `robotics_automation` | `/assets/labs/robotics.webp` | `960 × 540` WebP (`45.8 KB`) | 100% first-party procedural Three.js render captured via headless Chrome WebGL from CHẠM VIỆC's `RoboticsAutomationSimulation3D.tsx` (`labs-power-hvac`, `2026-12-06`) and LANCZOS-downsampled to WebP via Pillow; zero third-party models/textures. | Project-owned original asset (CHẠM VIỆC / Kaio Works; safe for Web & Google Play distribution) | Verified `2026-12-06` |
| 06 | `medical_clinical` | `/assets/labs/medical.webp` | `960 × 540` WebP (`27.0 KB`) | 100% first-party procedural Three.js render captured via headless Chrome WebGL from CHẠM VIỆC's `MedicalClinicalSimulation3D.tsx` (`labs-power-hvac`, `2026-12-06`) and LANCZOS-downsampled to WebP via Pillow; zero third-party models/textures. | Project-owned original asset (CHẠM VIỆC / Kaio Works; safe for Web & Google Play distribution) | Verified `2026-12-06` |
| 07 | `network_cybersec` | `/assets/labs/network-soc.webp` | `960 × 540` WebP (`40.5 KB`) | 100% first-party procedural Three.js studio render captured via headless Edge WebGL from CHẠM VIỆC's `NetworkCybersecSimulation3D.tsx` (`labs-solar-ev`, `2026-12-06`) and LANCZOS-downsampled to WebP via Pillow. | Project-owned original asset (CHẠM VIỆC / Kaio Works; safe for Web & Google Play distribution) | Verified `2026-12-06` |
| 08 | `smart_logistics` | `/assets/labs/logistics.webp` | `960 × 540` WebP (`32.2 KB`) | 100% first-party procedural Three.js studio render captured via headless Edge WebGL from CHẠM VIỆC's `SmartLogisticsSimulation3D.tsx` (`labs-solar-ev`, `2026-12-06`) and LANCZOS-downsampled to WebP via Pillow. | Project-owned original asset (CHẠM VIỆC / Kaio Works; safe for Web & Google Play distribution) | Verified `2026-12-06` |
| 09 | `media_studio` | `/assets/labs/media-studio.webp` | `960 × 540` WebP (`26.9 KB`) | 100% first-party procedural Three.js studio render captured via headless Edge WebGL from CHẠM VIỆC's `MediaStudioSimulation3D.tsx` (`labs-media-civil`, `2026-12-06`) and LANCZOS-downsampled to WebP via Pillow; zero third-party models/textures. | Project-owned original asset (CHẠM VIỆC / Kaio Works; safe for Web & Google Play distribution) | Verified `2026-12-06` |
| 10 | `civil_bridge` | `/assets/labs/civil-bridge.webp` | `960 × 540` WebP (`30.3 KB`) | 100% first-party procedural Three.js studio render captured via headless Edge WebGL from CHẠM VIỆC's `CivilBridgeSimulation3D.tsx` (`labs-media-civil`, `2026-12-06`) and LANCZOS-downsampled to WebP via Pillow; zero third-party models/textures. | Project-owned original asset (CHẠM VIỆC / Kaio Works; safe for Web & Google Play distribution) | Verified `2026-12-06` |
| 11 | `quantum` | `/assets/labs/quantum.webp` | `960 × 536` WebP | Existing CHẠM VIỆC repository studio thumbnail (baseline commit `adea15a`, pre-expansion project asset). | Existing internal project asset (CHẠM VIỆC repository) | Baseline verified `2026-12-06` |
| 12 | `semiconductor` | `/assets/labs/semiconductor.webp` | `767 × 759` WebP | Existing CHẠM VIỆC repository studio thumbnail captured from `SemiconductorSimulation3D.tsx` (baseline commit `adea15a`). | Existing internal project asset (CHẠM VIỆC repository) | Baseline verified `2026-12-06` |
| 13 | `automotive` | `/assets/labs/automotive.webp` | `767 × 640` WebP | Existing CHẠM VIỆC repository studio thumbnail captured from `AutomotiveTechnicianSimulation.tsx` (baseline commit `adea15a`). | Existing internal project asset (CHẠM VIỆC repository) | Baseline verified `2026-12-06` |
| 14 | `architecture` | `/assets/labs/architecture.webp` | `767 × 739` WebP | Existing CHẠM VIỆC repository studio thumbnail captured from `ArchitectureSimulation3D.tsx` (baseline commit `adea15a`). | Existing internal project asset (CHẠM VIỆC repository) | Baseline verified `2026-12-06` |
| 15 | `agriculture` | `/assets/labs/agriculture.webp` | `958 × 458` WebP | Existing CHẠM VIỆC repository studio thumbnail captured from `AgricultureSimulation3D.tsx` (baseline commit `adea15a`). | Existing internal project asset (CHẠM VIỆC repository) | Baseline verified `2026-12-06` |
| 16 | `circuit` | `/assets/labs/circuit.webp` | `960 × 452` WebP | Existing CHẠM VIỆC repository studio thumbnail captured from `CircuitSimulation3D.tsx` (baseline commit `adea15a`). | Existing internal project asset (CHẠM VIỆC repository) | Baseline verified `2026-12-06` |

---

## 2. Procedural 3D Scenes & Shared Studio Infrastructure

All **16** interactive 3D studios construct their meshes, materials, lighting, and textures **100% procedurally at runtime** with zero external network texture fetches or bundled third-party 3D meshes:

- **Shared studio infrastructure**:
  - `src/components/simulations/LabWorkspaceLayout.tsx`: Unified Kaio M3 uncluttered studio shell (single 52px top bar, `?` Assumptions & Safety popover, max-3 viewport KPI strip, progressive 1-step-at-a-time wizard rail, Escape + Android `chamviec:back` handling, and WebGL recovery/fallback slot).
  - `src/components/simulations/labStudio.ts`: Procedural brushed-metal & plaster `DataTexture` roughness/bump maps, canvas sky gradients, radial sprite glow textures (`createGlowSpriteTexture`), custom PBR tile shader (`studioSurface`), Three.js `RoomEnvironment` IBL, and post-processing pipeline (`EffectComposer`, `UnrealBloomPass`, `GTAOPass`, `OutputPass`).
  - `src/components/simulations/labGeometry.ts`: Procedural `beveledBox` (`RoundedBoxGeometry`), procedural leaf blade geometry, and furniture primitives.
  - `src/components/simulations/LabToolbar.tsx` & `src/components/simulations/labs.css`: Shared studio modal chrome and responsive dark M3 styling.
- **10 expansion procedural 3D scenes**:
  - `IndustrialElectricalSimulation3D.tsx`, `HvacThermalSimulation3D.tsx`, `SolarEnergySimulation3D.tsx`, `EvBatteryChargingSimulation3D.tsx`
  - `RoboticsAutomationSimulation3D.tsx`, `MedicalClinicalSimulation3D.tsx`, `NetworkCybersecSimulation3D.tsx`, `SmartLogisticsSimulation3D.tsx`, `MediaStudioSimulation3D.tsx`, `CivilBridgeSimulation3D.tsx`
- **6 baseline procedural 3D scenes** (preserved intact & decluttered): `QuantumSimulation3D.tsx`, `SemiconductorSimulation3D.tsx`, `AutomotiveTechnicianSimulation.tsx`, `ArchitectureSimulation3D.tsx`, `AgricultureSimulation3D.tsx`, `CircuitSimulation3D.tsx`.

---

## 3. Third-Party Open-Source Graphics & UI Dependencies

| Package | Version (per `package.json`) | Usage in 3D Studios / UI | License |
|---|---|---|---|
| `three` | `^0.187.0` | WebGL rendering, procedural geometries, `RoomEnvironment`, `RoundedBoxGeometry`, `EffectComposer`, `UnrealBloomPass`, `GTAOPass`, `OutputPass` | MIT License |
| `lucide-react` | `^0.546.0` | Vector UI icons across `LabGallery`, `LabWorkspaceLayout`, `SimulationTasksView`, and 3D studio controls | ISC License |
| `react` / `react-dom` | `^19.0.1` | UI component framework & `React.lazy` / `Suspense` dynamic 16-lab code splitting | MIT License |
| `tailwindcss` | `^4.3.3` | Utility styling for responsive studio panels | MIT License |

---

## 4. Brand, PWA & Consultation Media Notes

- **Brand & PWA icons** (`public/logo.png`, `public/favicon.png`, `public/icons/icon-192.png`, `public/icons/icon-512.png`, `public/icons/icon-maskable-512.png`): Existing CHẠM VIỆC project brand assets (baseline commit `adea15a`).
- **Consultation Expert Media**: Production consultation data (`src/data/consultation.ts`) intentionally ships empty (`[]`) with zero placeholder/scraped portrait photos; `ExpertCard` uses graceful initials/icon fallback when `avatarUrl` is absent or fails to load.
