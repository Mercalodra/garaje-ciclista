import type { GarageState } from '@/types';
import { DEFAULT_GARAGE_STATE } from '@/lib/defaultData';

const STORAGE_KEY = 'garaje-ciclista-v1';

export function loadGarageState(): GarageState {
  if (typeof window === 'undefined') {
    return DEFAULT_GARAGE_STATE;
  }

  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_GARAGE_STATE;
    const parsed = JSON.parse(raw) as Partial<GarageState>;

    if (!Array.isArray(parsed.bikes) || parsed.bikes.length === 0) {
      return DEFAULT_GARAGE_STATE;
    }

    return {
      bikes: parsed.bikes,
      maintenanceHistory: Array.isArray(parsed.maintenanceHistory)
        ? parsed.maintenanceHistory
        : DEFAULT_GARAGE_STATE.maintenanceHistory,
      rides: Array.isArray(parsed.rides) ? parsed.rides : DEFAULT_GARAGE_STATE.rides,
      stravaConfig: {
        ...DEFAULT_GARAGE_STATE.stravaConfig,
        ...(parsed.stravaConfig ?? {}),
      },
      riderWeightKg:
        typeof parsed.riderWeightKg === 'number' && parsed.riderWeightKg > 30
          ? parsed.riderWeightKg
          : DEFAULT_GARAGE_STATE.riderWeightKg,
    };
  } catch {
    return DEFAULT_GARAGE_STATE;
  }
}

export function saveGarageState(state: GarageState): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore quota errors gracefully
  }
}

export function resetGarageState(): GarageState {
  if (typeof window !== 'undefined') {
    try {
      window.localStorage.removeItem(STORAGE_KEY);
    } catch {
      // Ignore
    }
  }
  return DEFAULT_GARAGE_STATE;
}
