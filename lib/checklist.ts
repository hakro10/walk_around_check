export type Category = 'In-Cab' | 'External' | 'Trailer';

export interface ChecklistItem {
  code: string;
  category: Category;
  label: string;
  isSafetyCritical: boolean;
}

export const CHECKLIST_ITEMS: ChecklistItem[] = [
  // In-Cab
  { code: 'CAB_MIRRORS_GLASS', category: 'In-Cab', label: 'Mirrors and glass (condition/alignment)', isSafetyCritical: true },
  { code: 'CAB_WIPERS_WASHERS', category: 'In-Cab', label: 'Windscreen wipers and washers', isSafetyCritical: true },
  { code: 'CAB_SEATBELTS', category: 'In-Cab', label: 'Seatbelts (condition and operation)', isSafetyCritical: true },
  { code: 'CAB_DASHBOARD_WARNINGS', category: 'In-Cab', label: 'Dashboard warning lights and gauges', isSafetyCritical: true },
  { code: 'CAB_STEERING', category: 'In-Cab', label: 'Steering (play and operation)', isSafetyCritical: true },
  { code: 'CAB_HORN', category: 'In-Cab', label: 'Horn', isSafetyCritical: false },
  { code: 'CAB_BRAKES_AIR', category: 'In-Cab', label: 'Brakes and air build-up', isSafetyCritical: true },

  // Jurisdiction Specific In-Cab (Combined)
  { code: 'CAB_DISCS_DISPLAY', category: 'In-Cab', label: 'Tax/Insurance/Transport discs displayed', isSafetyCritical: false },

  // External
  { code: 'EXT_LIGHTS_INDICATORS', category: 'External', label: 'Lights and indicators', isSafetyCritical: true },
  { code: 'EXT_FUEL_OIL_LEAKS', category: 'External', label: 'Fuel/Oil leaks', isSafetyCritical: true },
  { code: 'EXT_BATTERY', category: 'External', label: 'Battery (security and condition)', isSafetyCritical: false },
  { code: 'EXT_TYRES_WHEELS', category: 'External', label: 'Tyres (tread/condition) and wheel nuts', isSafetyCritical: true },
  { code: 'EXT_EXHAUST', category: 'External', label: 'Exhaust system (security/leaks)', isSafetyCritical: false },
  { code: 'EXT_BODY_WINGS', category: 'External', label: 'Bodywork, wings, and mudguards', isSafetyCritical: false },
  { code: 'EXT_COUPLING', category: 'External', label: 'Coupling security', isSafetyCritical: true },

  // Jurisdiction Specific External (Combined)
  { code: 'EXT_ADBLUE', category: 'External', label: 'AdBlue levels', isSafetyCritical: false },
  { code: 'EXT_SPRAY_SUPPRESSION', category: 'External', label: 'Spray suppression', isSafetyCritical: false },

  // Trailer
  { code: 'TRL_BRAKES_AIR_LINES', category: 'Trailer', label: 'Trailer air lines and brakes', isSafetyCritical: true },
  { code: 'TRL_LIGHTS_REFLECTORS', category: 'Trailer', label: 'Trailer lights and reflectors', isSafetyCritical: true },
  { code: 'TRL_TYRES_WHEELS', category: 'Trailer', label: 'Trailer tyres and wheel nuts', isSafetyCritical: true },
  { code: 'TRL_DOORS_LOAD', category: 'Trailer', label: 'Doors and load security', isSafetyCritical: true },
  { code: 'TRL_LANDING_LEGS', category: 'Trailer', label: 'Landing legs and handle', isSafetyCritical: false },
];

export function getChecklist(hasTrailer: boolean): ChecklistItem[] {
  return CHECKLIST_ITEMS.filter(item => {
    // Filter by trailer
    if (!hasTrailer && item.category === 'Trailer') {
      return false;
    }
    return true;
  });
}
