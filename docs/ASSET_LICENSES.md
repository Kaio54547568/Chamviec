# Asset Provenance & License Ledger — CHẠM VIỆC

- **Last Verified**: `2026-12-06`
- **Repository Branch**: `codex/expand-chamviec`
- **Scope**: All 10 interactive 3D career studio thumbnails (`public/assets/labs/*.webp`), procedural 3D scenes & shared studio infrastructure (`src/components/simulations/*`), app icons/brand assets, and third-party graphics/UI packages.

> **Policy**: CHẠM VIỆC does not bundle scraped stock photos, copyrighted third-party 3D models (`.glb`/`.gltf`), external HDRI skyboxes, or unverified expert portraits. All 4 newly added 3D studios and their thumbnails are original project assets rendered procedurally from Three.js scenes within this repository.

---

## 1. 3D Career Studio Thumbnails (`public/assets/labs/*.webp`)

All 10 paths below match `LAB_REGISTRY` in `src/data/labRegistry.ts` 1:1.

| # | `labId` | Asset Path | Dimensions | Creation Method & Provenance | License / Ownership | Status |
|---|---|---|---|---|---|---|
| 01 | `industrial_electrical` | `/assets/labs/electrical.webp` | `960 × 540` WebP (`39.9 KB`) | 100% first-party procedural Three.js viewport render captured directly from CHẠM VIỆC's `IndustrialElectricalSimulation3D.tsx` (`labs-power-hvac`, `2026-12-06`); zero third-party stock textures or models. | Project-owned original asset (CHẠM VIỆC / Kaio Works; safe for Web & Google Play distribution) | Verified `2026-12-06` |
| 02 | `hvac_thermal` | `/assets/labs/hvac.webp` | `960 × 540` WebP (`31.1 KB`) | 100% first-party procedural Three.js viewport render captured directly from CHẠM VIỆC's `HvacThermalSimulation3D.tsx` (`labs-power-hvac`, `2026-12-06`); zero third-party stock textures or models. | Project-owned original asset (CHẠM VIỆC / Kaio Works; safe for Web & Google Play distribution) | Verified `2026-12-06` |
| 03 | `solar_energy` | `/assets/labs/solar.webp` | `960 × 540` WebP (`30.5 KB`) | 100% first-party procedural Three.js studio render captured via headless Edge WebGL from CHẠM VIỆC's `SolarEnergySimulation3D.tsx` (`labs-solar-ev`, `2026-12-06`) and LANCZOS-downsampled to WebP via Pillow. | Project-owned original asset (CHẠM VIỆC / Kaio Works; safe for Web & Google Play distribution) | Verified `2026-12-06` |
| 04 | `ev_battery_charging` | `/assets/labs/ev-battery.webp` | `960 × 540` WebP (`35.6 KB`) | 100% first-party procedural Three.js studio render captured via headless Edge WebGL from CHẠM VIỆC's `EvBatteryChargingSimulation3D.tsx` (`labs-solar-ev`, `2026-12-06`) and LANCZOS-downsampled to WebP via Pillow. | Project-owned original asset (CHẠM VIỆC / Kaio Works; safe for Web & Google Play distribution) | Verified `2026-12-06` |
| 05 | `quantum` | `/assets/labs/quantum.webp` | `960 × 536` WebP | Existing CHẠM VIỆC repository studio thumbnail (baseline commit `adea15a`, pre-expansion project asset). | Existing internal project asset (CHẠM VIỆC repository) | Baseline verified `2026-12-06` |
| 06 | `semiconductor` | `/assets/labs/semiconductor.webp` | `767 × 759` WebP | Existing CHẠM VIỆC repository studio thumbnail captured from `SemiconductorSimulation3D.tsx` (baseline commit `adea15a`). | Existing internal project asset (CHẠM VIỆC repository) | Baseline verified `2026-12-06` |
| 07 | `automotive` | `/assets/labs/automotive.webp` | `767 × 640` WebP | Existing CHẠM VIỆC repository studio thumbnail captured from `AutomotiveTechnicianSimulation.tsx` (baseline commit `adea15a`). | Existing internal project asset (CHẠM VIỆC repository) | Baseline verified `2026-12-06` |
| 08 | `architecture` | `/assets/labs/architecture.webp` | `767 × 739` WebP | Existing CHẠM VIỆC repository studio thumbnail captured from `ArchitectureSimulation3D.tsx` (baseline commit `adea15a`). | Existing internal project asset (CHẠM VIỆC repository) | Baseline verified `2026-12-06` |
| 09 | `agriculture` | `/assets/labs/agriculture.webp` | `958 × 458` WebP | Existing CHẠM VIỆC repository studio thumbnail captured from `AgricultureSimulation3D.tsx` (baseline commit `adea15a`). | Existing internal project asset (CHẠM VIỆC repository) | Baseline verified `2026-12-06` |
| 10 | `circuit` | `/assets/labs/circuit.webp` | `960 × 452` WebP | Existing CHẠM VIỆC repository studio thumbnail captured from `CircuitSimulation3D.tsx` (baseline commit `adea15a`). | Existing internal project asset (CHẠM VIỆC repository) | Baseline verified `2026-12-06` |

---

## 2. Procedural 3D Scenes & Runtime Studio Assets

All 10 interactive 3D studios construct their meshes, materials, lighting, and textures **100% procedurally at runtime** with zero external network texture fetches or bundled third-party 3D meshes:

- **Shared studio infrastructure**:
  - `src/components/simulations/labStudio.ts`: Procedural brushed-metal & plaster `DataTexture` roughness/bump maps, canvas sky gradients, radial sprite glow textures (`createGlowSpriteTexture`), custom PBR tile shader (`studioSurface`), Three.js `RoomEnvironment` IBL, and post-processing pipeline (`EffectComposer`, `UnrealBloomPass`, `GTAOPass`, `OutputPass`).
  - `src/components/simulations/labGeometry.ts`: Procedural `beveledBox` (`RoundedBoxGeometry`), procedural leaf blade geometry, and furniture primitives.
  - `src/components/simulations/LabToolbar.tsx` & `src/components/simulations/labs.css`: Shared studio modal chrome, focus trap, keyboard `Escape` support, and visual quality selector (`balanced` / `cinematic` / `battery`).
- **4 new procedural 3D scenes**:
  - `IndustrialElectricalSimulation3D.tsx`: Procedural 3-phase control cabinet, DIN rail MCCB/contactor/overload relay, clamp ammeter, induction motor & conveyor belt.
  - `HvacThermalSimulation3D.tsx`: Procedural cutaway compressor, condenser, expansion valve, evaporator/filter, ductwork, refrigerant color gradients, and airflow particle stream.
  - `SolarEnergySimulation3D.tsx`: Procedural rooftop building, shading obstacles (stainless water tank, stairwell bulkhead, parapets), canvas-generated crystalline silicon PV cell texture, tiltable PV racks, hybrid inverter, BESS cabinet, DC conduit energy pulses, and solar arc orb.
  - `EvBatteryChargingSimulation3D.tsx`: Procedural cutaway 6-module lithium-ion battery pack with live thermal/voltage color coding, BMS control PCB & relays, serpentine cold plate + radiator fan + animated coolant loop, and DC/AC EV charger pedestal with CCS2 cable.
- **6 existing procedural 3D scenes** (preserved intact): `QuantumSimulation3D.tsx`, `SemiconductorSimulation3D.tsx`, `AutomotiveTechnicianSimulation.tsx`, `ArchitectureSimulation3D.tsx`, `AgricultureSimulation3D.tsx`, `CircuitSimulation3D.tsx`.

---

## 3. Third-Party Open-Source Graphics & UI Dependencies

| Package | Version (per `package.json`) | Usage in 3D Studios / UI | License |
|---|---|---|---|
| `three` | `^0.187.0` | WebGL rendering, procedural geometries, `RoomEnvironment`, `RoundedBoxGeometry`, `EffectComposer`, `UnrealBloomPass`, `GTAOPass`, `OutputPass` | MIT License |
| `lucide-react` | `^0.546.0` | Vector UI icons across `LabGallery`, `SimulationTasksView`, and 3D studio HUD/controls | ISC License |
| `react` / `react-dom` | `^19.0.1` | UI component framework & `React.lazy` / `Suspense` dynamic lab loading | MIT License |
| `tailwindcss` | `^4.3.3` | Utility styling for responsive studio panels | MIT License |

---

## 4. Brand, PWA & Consultation Media Notes

- **Brand & PWA icons** (`public/logo.png`, `public/favicon.png`, `public/icons/icon-192.png`, `public/icons/icon-512.png`, `public/icons/icon-maskable-512.png`): Existing CHẠM VIỆC project brand assets (baseline commit `adea15a`).
- **Consultation Expert Media**: Production consultation data (`src/data/consultation.ts`) intentionally ships empty (`[]`) with zero placeholder/scraped portrait photos; `ExpertCard` uses graceful initials/icon fallback when `avatarUrl` is absent or fails to load.
