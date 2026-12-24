export type BikeType = 'ruta' | 'mtb';

export type WearUnit = 'km' | 'horas' | 'dias';

export type ActiveTab = 'garaje' | 'mantenimiento' | 'strava' | 'herramientas' | 'diario';

export interface ComponentItem {
  id: string;
  name: string;
  category:
    | 'transmision'
    | 'frenos'
    | 'ruedas'
    | 'cables'
    | 'tubeless'
    | 'suspension'
    | 'otro';
  unit: WearUnit;
  currentWear: number;
  maxWear: number;
  lastServiceDate: string; // YYYY-MM-DD
  notes?: string;
}

export interface Bike {
  id: string;
  type: BikeType;
  name: string;
  model: string;
  tireSize: string;
  totalKm: number;
  totalHours: number;
  weightKg: number;
  components: ComponentItem[];
}

export interface MaintenanceRecord {
  id: string;
  bikeId: string;
  bikeName: string;
  bikeType: BikeType;
  componentId: string;
  componentName: string;
  date: string; // YYYY-MM-DD
  odometerKm: number;
  note: string;
}

export interface GpxPoint {
  lat: number;
  lon: number;
  ele: number;
  time?: string;
  distKm: number;
}

export interface ElevationProfilePoint {
  km: number;
  ele: number;
}

export interface GpxSummary {
  fileName: string;
  trackName: string;
  distanceKm: number;
  elevationGainM: number;
  maxElevationM: number;
  minElevationM: number;
  durationHours: number;
  hasTimestamps: boolean;
  startDate: string;
  points: GpxPoint[];
  elevationProfile: ElevationProfilePoint[];
}

export interface RideEntry {
  id: string;
  title: string;
  date: string; // YYYY-MM-DD
  bikeId: string;
  bikeType: BikeType;
  distanceKm: number;
  elevationM: number;
  durationHours: number;
  companions: string;
  notes: string;
  source: 'manual' | 'gpx' | 'strava';
  gpxFileName?: string;
}

export interface StravaConfig {
  clientId: string;
  clientSecret: string;
  redirectUri: string;
  connected: boolean;
  athleteName?: string;
  lastSync?: string;
}

export interface GarageState {
  bikes: Bike[];
  maintenanceHistory: MaintenanceRecord[];
  rides: RideEntry[];
  stravaConfig: StravaConfig;
  riderWeightKg: number;
}

export type WearStatus = 'ok' | 'warning' | 'critical';

export function getWearPercentage(item: Pick<ComponentItem, 'currentWear' | 'maxWear'>): number {
  if (item.maxWear <= 0) return 0;
  return Math.round((item.currentWear / item.maxWear) * 100);
}

export function getWearStatus(item: Pick<ComponentItem, 'currentWear' | 'maxWear'>): WearStatus {
  const pct = getWearPercentage(item);
  if (pct >= 90) return 'critical';
  if (pct >= 70) return 'warning';
  return 'ok';
}
