import type { BikeType, RideEntry } from '@/types';

export interface StravaActivity {
  id: number;
  name: string;
  type: 'Ride' | 'MountainBikeRide' | 'GravelRide' | 'VirtualRide' | string;
  sport_type?: string;
  distance: number; // meters
  moving_time: number; // seconds
  elapsed_time: number; // seconds
  total_elevation_gain: number; // meters
  start_date_local: string; // ISO
  gear_id?: string | null;
}

export function buildStravaAuthUrl(clientId: string, redirectUri: string): string {
  const params = new URLSearchParams({
    client_id: clientId.trim(),
    redirect_uri: redirectUri.trim(),
    response_type: 'code',
    approval_prompt: 'auto',
    scope: 'read,activity:read_all',
  });
  return `https://www.strava.com/oauth/authorize?${params.toString()}`;
}

export function mapStravaSportToBikeType(activity: StravaActivity): BikeType {
  const sport = (activity.sport_type || activity.type || '').toLowerCase();
  if (sport.includes('mountain') || sport.includes('mtb') || sport.includes('gravel')) {
    return 'mtb';
  }
  return 'ruta';
}

export function mapStravaActivityToRide(
  activity: StravaActivity,
  bikeId: string,
  bikeTypeOverride?: BikeType
): RideEntry {
  return {
    id: `strava-${activity.id}`,
    title: activity.name,
    date: activity.start_date_local.slice(0, 10),
    bikeId,
    bikeType: bikeTypeOverride ?? mapStravaSportToBikeType(activity),
    distanceKm: Number((activity.distance / 1000).toFixed(1)),
    elevationM: Math.round(activity.total_elevation_gain),
    durationHours: Number((activity.moving_time / 3600).toFixed(2)),
    companions: 'Sincronizado desde Strava',
    notes: 'Actividad importada automáticamente mediante OAuth2 de Strava.',
    source: 'strava',
  };
}
