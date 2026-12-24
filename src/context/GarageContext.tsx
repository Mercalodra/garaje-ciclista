'use client';

import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import type {
  ActiveTab,
  Bike,
  ComponentItem,
  GarageState,
  GpxSummary,
  MaintenanceRecord,
  RideEntry,
  StravaConfig,
} from '@/types';
import { DEFAULT_GARAGE_STATE } from '@/lib/defaultData';
import { loadGarageState, resetGarageState, saveGarageState } from '@/lib/storage';

interface GarageContextValue {
  state: GarageState;
  hydrated: boolean;
  activeTab: ActiveTab;
  setActiveTab: (tab: ActiveTab) => void;
  updateBike: (bikeId: string, updates: Partial<Pick<Bike, 'name' | 'model' | 'tireSize' | 'totalKm' | 'totalHours' | 'weightKg'>>) => void;
  addQuickActivity: (bikeId: string, km: number, hours: number) => void;
  logMaintenanceDone: (bikeId: string, componentId: string, note?: string) => void;
  updateComponentLimit: (bikeId: string, componentId: string, maxWear: number, currentWear?: number) => void;
  addComponent: (bikeId: string, component: Omit<ComponentItem, 'id'>) => void;
  deleteComponent: (bikeId: string, componentId: string) => void;
  importGpxToBike: (
    bikeId: string,
    summary: GpxSummary,
    title: string,
    date: string,
    companions: string,
    notes: string
  ) => RideEntry;
  addRide: (ride: Omit<RideEntry, 'id'>, syncBikeStats?: boolean) => RideEntry;
  deleteRide: (rideId: string) => void;
  saveStravaConfig: (config: Partial<StravaConfig>) => void;
  setRiderWeightKg: (weight: number) => void;
  resetAllData: () => void;
  toast: { message: string; tone: 'success' | 'info' | 'warning' } | null;
  showToast: (message: string, tone?: 'success' | 'info' | 'warning') => void;
}

const GarageContext = createContext<GarageContextValue | null>(null);

function applyWearIncrement(components: ComponentItem[], km: number, hours: number): ComponentItem[] {
  return components.map((comp) => {
    if (comp.unit === 'km') {
      return { ...comp, currentWear: Number((comp.currentWear + km).toFixed(1)) };
    }
    if (comp.unit === 'horas') {
      return { ...comp, currentWear: Number((comp.currentWear + hours).toFixed(1)) };
    }
    return comp;
  });
}

export function GarageProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<GarageState>(DEFAULT_GARAGE_STATE);
  const [hydrated, setHydrated] = useState(false);
  const [activeTab, setActiveTab] = useState<ActiveTab>('garaje');
  const [toast, setToast] = useState<{ message: string; tone: 'success' | 'info' | 'warning' } | null>(null);

  useEffect(() => {
    const loaded = loadGarageState();
    setState(loaded);
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (hydrated) {
      saveGarageState(state);
    }
  }, [state, hydrated]);

  const showToast = useCallback(
    (message: string, tone: 'success' | 'info' | 'warning' = 'success') => {
      setToast({ message, tone });
    },
    []
  );

  useEffect(() => {
    if (!toast) return;
    const t = window.setTimeout(() => setToast(null), 3200);
    return () => window.clearTimeout(t);
  }, [toast]);

  const updateBike = useCallback(
    (
      bikeId: string,
      updates: Partial<Pick<Bike, 'name' | 'model' | 'tireSize' | 'totalKm' | 'totalHours' | 'weightKg'>>
    ) => {
      setState((prev) => ({
        ...prev,
        bikes: prev.bikes.map((b) => (b.id === bikeId ? { ...b, ...updates } : b)),
      }));
      showToast('Bicicleta actualizada en tu garaje.');
    },
    [showToast]
  );

  const addQuickActivity = useCallback(
    (bikeId: string, km: number, hours: number) => {
      if (km <= 0 && hours <= 0) return;
      setState((prev) => ({
        ...prev,
        bikes: prev.bikes.map((b) =>
          b.id === bikeId
            ? {
                ...b,
                totalKm: Number((b.totalKm + km).toFixed(1)),
                totalHours: Number((b.totalHours + hours).toFixed(1)),
                components: applyWearIncrement(b.components, km, hours),
              }
            : b
        ),
      }));
      showToast(`+${km.toFixed(1)} km y +${hours.toFixed(1)} h sumados a tu bici y componentes.`);
    },
    [showToast]
  );

  const logMaintenanceDone = useCallback(
    (bikeId: string, componentId: string, note = '') => {
      const today = new Date().toISOString().slice(0, 10);
      setState((prev) => {
        const bike = prev.bikes.find((b) => b.id === bikeId);
        const comp = bike?.components.find((c) => c.id === componentId);
        if (!bike || !comp) return prev;

        const record: MaintenanceRecord = {
          id: `hist-${Date.now()}`,
          bikeId: bike.id,
          bikeName: bike.name,
          bikeType: bike.type,
          componentId: comp.id,
          componentName: comp.name,
          date: today,
          odometerKm: Math.round(bike.totalKm),
          note: note.trim() || 'Mantenimiento realizado y contador reiniciado.',
        };

        return {
          ...prev,
          bikes: prev.bikes.map((b) =>
            b.id === bikeId
              ? {
                  ...b,
                  components: b.components.map((c) =>
                    c.id === componentId
                      ? { ...c, currentWear: 0, lastServiceDate: today }
                      : c
                  ),
                }
              : b
          ),
          maintenanceHistory: [record, ...prev.maintenanceHistory],
        };
      });
      showToast('Mantenimiento registrado. Contador reiniciado a 0.');
    },
    [showToast]
  );

  const updateComponentLimit = useCallback(
    (bikeId: string, componentId: string, maxWear: number, currentWear?: number) => {
      setState((prev) => ({
        ...prev,
        bikes: prev.bikes.map((b) =>
          b.id === bikeId
            ? {
                ...b,
                components: b.components.map((c) =>
                  c.id === componentId
                    ? {
                        ...c,
                        maxWear: Math.max(1, maxWear),
                        currentWear:
                          typeof currentWear === 'number' ? Math.max(0, currentWear) : c.currentWear,
                      }
                    : c
                ),
              }
            : b
        ),
      }));
      showToast('Límite de desgaste actualizado.', 'info');
    },
    [showToast]
  );

  const addComponent = useCallback(
    (bikeId: string, component: Omit<ComponentItem, 'id'>) => {
      setState((prev) => ({
        ...prev,
        bikes: prev.bikes.map((b) =>
          b.id === bikeId
            ? {
                ...b,
                components: [
                  ...b.components,
                  { ...component, id: `comp-${Date.now()}` },
                ],
              }
            : b
        ),
      }));
      showToast(`Componente "${component.name}" agregado.`);
    },
    [showToast]
  );

  const deleteComponent = useCallback(
    (bikeId: string, componentId: string) => {
      setState((prev) => ({
        ...prev,
        bikes: prev.bikes.map((b) =>
          b.id === bikeId
            ? {
                ...b,
                components: b.components.filter((c) => c.id !== componentId),
              }
            : b
        ),
      }));
      showToast('Componente eliminado.', 'info');
    },
    [showToast]
  );

  const importGpxToBike = useCallback(
    (
      bikeId: string,
      summary: GpxSummary,
      title: string,
      date: string,
      companions: string,
      notes: string
    ): RideEntry => {
      const targetBike = state.bikes.find((b) => b.id === bikeId) ?? state.bikes[0];
      const newRide: RideEntry = {
        id: `ride-gpx-${Date.now()}`,
        title: title.trim() || summary.trackName,
        date: date || summary.startDate,
        bikeId: targetBike.id,
        bikeType: targetBike.type,
        distanceKm: summary.distanceKm,
        elevationM: summary.elevationGainM,
        durationHours: summary.durationHours,
        companions: companions.trim(),
        notes: notes.trim() || `Importado desde ${summary.fileName}.`,
        source: 'gpx',
        gpxFileName: summary.fileName,
      };

      setState((prev) => ({
        ...prev,
        bikes: prev.bikes.map((b) =>
          b.id === targetBike.id
            ? {
                ...b,
                totalKm: Number((b.totalKm + summary.distanceKm).toFixed(1)),
                totalHours: Number((b.totalHours + summary.durationHours).toFixed(1)),
                components: applyWearIncrement(
                  b.components,
                  summary.distanceKm,
                  summary.durationHours
                ),
              }
            : b
        ),
        rides: [newRide, ...prev.rides],
      }));

      showToast(
        `GPX asignado a ${targetBike.name}: +${summary.distanceKm} km sumados a componentes.`
      );
      return newRide;
    },
    [state.bikes, showToast]
  );

  const addRide = useCallback(
    (ride: Omit<RideEntry, 'id'>, syncBikeStats = true): RideEntry => {
      const newRide: RideEntry = { ...ride, id: `ride-${Date.now()}` };
      setState((prev) => ({
        ...prev,
        bikes: syncBikeStats
          ? prev.bikes.map((b) =>
              b.id === ride.bikeId
                ? {
                    ...b,
                    totalKm: Number((b.totalKm + ride.distanceKm).toFixed(1)),
                    totalHours: Number((b.totalHours + ride.durationHours).toFixed(1)),
                    components: applyWearIncrement(
                      b.components,
                      ride.distanceKm,
                      ride.durationHours
                    ),
                  }
                : b
            )
          : prev.bikes,
        rides: [newRide, ...prev.rides],
      }));
      showToast(
        syncBikeStats
          ? `Rodada guardada y +${ride.distanceKm} km sumados a tu bici.`
          : 'Rodada guardada en tu diario.'
      );
      return newRide;
    },
    [showToast]
  );

  const deleteRide = useCallback(
    (rideId: string) => {
      setState((prev) => ({
        ...prev,
        rides: prev.rides.filter((r) => r.id !== rideId),
      }));
      showToast('Rodada eliminada del diario.', 'info');
    },
    [showToast]
  );

  const saveStravaConfig = useCallback(
    (config: Partial<StravaConfig>) => {
      setState((prev) => ({
        ...prev,
        stravaConfig: { ...prev.stravaConfig, ...config },
      }));
      showToast('Configuración de Strava guardada en este dispositivo.');
    },
    [showToast]
  );

  const setRiderWeightKg = useCallback((weight: number) => {
    setState((prev) => ({
      ...prev,
      riderWeightKg: Math.min(150, Math.max(40, weight)),
    }));
  }, []);

  const resetAllData = useCallback(() => {
    const fresh = resetGarageState();
    setState(fresh);
    showToast('Datos restablecidos a los valores iniciales.', 'info');
  }, [showToast]);

  return (
    <GarageContext.Provider
      value={{
        state,
        hydrated,
        activeTab,
        setActiveTab,
        updateBike,
        addQuickActivity,
        logMaintenanceDone,
        updateComponentLimit,
        addComponent,
        deleteComponent,
        importGpxToBike,
        addRide,
        deleteRide,
        saveStravaConfig,
        setRiderWeightKg,
        resetAllData,
        toast,
        showToast,
      }}
    >
      {children}
    </GarageContext.Provider>
  );
}

export function useGarage() {
  const ctx = useContext(GarageContext);
  if (!ctx) throw new Error('useGarage debe usarse dentro de GarageProvider');
  return ctx;
}
