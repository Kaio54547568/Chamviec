import React, { lazy, type ComponentType, type LazyExoticComponent } from 'react';
import type { LabCompletionRecord, LabId } from '../../types';

/**
 * Shared component props contract accepted by all 3D lab studio components.
 * Existing 6 labs accept `{ onClose, onComplete?: () => void }` and ignore optional payload args;
 * all 4 new labs pass a structured `LabCompletionRecord`-compatible payload to `onComplete`.
 */
export interface LabComponentProps {
  onClose: () => void;
  onComplete?: (payload?: LabCompletionRecord) => void;
}

export type LabLazyComponent = LazyExoticComponent<ComponentType<LabComponentProps>>;

function makeProceduralLoader(labId: LabId): LabLazyComponent {
  return lazy(() =>
    import('./ProceduralLab3D').then((m) => ({
      default: ((props: LabComponentProps) =>
        React.createElement(m.ProceduralLab3D, { ...props, labId })) as ComponentType<LabComponentProps>,
    })),
  );
}

/**
 * React lazy component loaders strictly separated from serializable `LAB_REGISTRY` metadata.
 * Every `LabId` registered in `src/data/labRegistry.ts` maps to its lazy component here.
 */
export const LAB_LOADERS: Record<LabId, LabLazyComponent> = {
  semiconductor: lazy(() =>
    import('./SemiconductorSimulation3D').then((m) => ({
      default: m.SemiconductorSimulation3D as ComponentType<LabComponentProps>,
    })),
  ),
  automotive: lazy(() =>
    import('./AutomotiveTechnicianSimulation').then((m) => ({
      default: m.AutomotiveTechnicianSimulation as ComponentType<LabComponentProps>,
    })),
  ),
  architecture: lazy(() =>
    import('./ArchitectureSimulation3D').then((m) => ({
      default: m.ArchitectureSimulation3D as ComponentType<LabComponentProps>,
    })),
  ),
  agriculture: lazy(() =>
    import('./AgricultureSimulation3D').then((m) => ({
      default: m.AgricultureSimulation3D as ComponentType<LabComponentProps>,
    })),
  ),
  circuit: lazy(() =>
    import('./CircuitSimulation3D').then((m) => ({
      default: m.CircuitSimulation3D as ComponentType<LabComponentProps>,
    })),
  ),
  quantum: lazy(() =>
    import('./QuantumSimulation3D').then((m) => ({
      default: m.QuantumSimulation3D as ComponentType<LabComponentProps>,
    })),
  ),
  industrial_electrical: lazy(() =>
    import('./IndustrialElectricalSimulation3D').then((m) => ({
      default: m.IndustrialElectricalSimulation3D as ComponentType<LabComponentProps>,
    })),
  ),
  hvac_thermal: lazy(() =>
    import('./HvacThermalSimulation3D').then((m) => ({
      default: m.HvacThermalSimulation3D as ComponentType<LabComponentProps>,
    })),
  ),
  solar_energy: lazy(() =>
    import('./SolarEnergySimulation3D').then((m) => ({
      default: m.SolarEnergySimulation3D as ComponentType<LabComponentProps>,
    })),
  ),
  ev_battery_charging: lazy(() =>
    import('./EvBatteryChargingSimulation3D').then((m) => ({
      default: m.EvBatteryChargingSimulation3D as ComponentType<LabComponentProps>,
    })),
  ),
  robotics_automation: lazy(() =>
    import('./RoboticsAutomationSimulation3D').then((m) => ({
      default: m.RoboticsAutomationSimulation3D as ComponentType<LabComponentProps>,
    })),
  ),
  medical_clinical: lazy(() =>
    import('./MedicalClinicalSimulation3D').then((m) => ({
      default: m.MedicalClinicalSimulation3D as ComponentType<LabComponentProps>,
    })),
  ),
  network_cybersec: lazy(() =>
    import('./NetworkCybersecSimulation3D').then((m) => ({
      default: m.NetworkCybersecSimulation3D as ComponentType<LabComponentProps>,
    })),
  ),
  smart_logistics: lazy(() =>
    import('./SmartLogisticsSimulation3D').then((m) => ({
      default: m.SmartLogisticsSimulation3D as ComponentType<LabComponentProps>,
    })),
  ),
  media_studio: lazy(() =>
    import('./MediaStudioSimulation3D').then((m) => ({
      default: m.MediaStudioSimulation3D as ComponentType<LabComponentProps>,
    })),
  ),
  civil_bridge: lazy(() =>
    import('./CivilBridgeSimulation3D').then((m) => ({
      default: m.CivilBridgeSimulation3D as ComponentType<LabComponentProps>,
    })),
  ),
  ai_gpu_cluster: makeProceduralLoader('ai_gpu_cluster'),
  cloud_devops_pipeline: makeProceduralLoader('cloud_devops_pipeline'),
  game_engine_physics: makeProceduralLoader('game_engine_physics'),
  adas_autonomous_rig: makeProceduralLoader('adas_autonomous_rig'),
  crypto_blockchain_vault: makeProceduralLoader('crypto_blockchain_vault'),
  pcb_embedded_iot: makeProceduralLoader('pcb_embedded_iot'),
  medical_imaging_ct: makeProceduralLoader('medical_imaging_ct'),
  clinical_hematology_lab: makeProceduralLoader('clinical_hematology_lab'),
  dental_cadcam_clinic: makeProceduralLoader('dental_cadcam_clinic'),
  pharma_bioreactor_gmp: makeProceduralLoader('pharma_bioreactor_gmp'),
  gene_therapy_pcr: makeProceduralLoader('gene_therapy_pcr'),
  clinical_pharmacy_dispensing: makeProceduralLoader('clinical_pharmacy_dispensing'),
  offshore_wind_turbine: makeProceduralLoader('offshore_wind_turbine'),
  wastewater_treatment_plant: makeProceduralLoader('wastewater_treatment_plant'),
  circular_recycling_mrf: makeProceduralLoader('circular_recycling_mrf'),
  agri_drone_precision: makeProceduralLoader('agri_drone_precision'),
  ras_aquaculture_farm: makeProceduralLoader('ras_aquaculture_farm'),
  environmental_monitoring_station: makeProceduralLoader('environmental_monitoring_station'),
  metro_tunnel_tbm: makeProceduralLoader('metro_tunnel_tbm'),
  urban_smart_planning: makeProceduralLoader('urban_smart_planning'),
  bim_digital_twin: makeProceduralLoader('bim_digital_twin'),
  heritage_conservation_scan: makeProceduralLoader('heritage_conservation_scan'),
  container_port_crane: makeProceduralLoader('container_port_crane'),
  uiux_product_studio: makeProceduralLoader('uiux_product_studio'),
  sustainable_fashion_atelier: makeProceduralLoader('sustainable_fashion_atelier'),
  culinary_smart_kitchen: makeProceduralLoader('culinary_smart_kitchen'),
  hotel_resort_operations: makeProceduralLoader('hotel_resort_operations'),
  ecommerce_livestream_hub: makeProceduralLoader('ecommerce_livestream_hub'),
  fintech_trading_floor: makeProceduralLoader('fintech_trading_floor'),
  courtroom_arbitration_hall: makeProceduralLoader('courtroom_arbitration_hall'),
};

/**
 * Layout hints for legacy labs that render inline panels instead of self-contained fullscreen modals.
 */
export const LAB_WRAPPER_CONFIG: Partial<Record<LabId, { backdropModal: boolean }>> = {
  automotive: { backdropModal: true },
};

export function getLabLoader(labId: LabId): LabLazyComponent {
  return LAB_LOADERS[labId];
}
