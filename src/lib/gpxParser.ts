import type { ElevationProfilePoint, GpxPoint, GpxSummary } from '@/types';

const EARTH_RADIUS_KM = 6371;
const ELEVATION_NOISE_THRESHOLD_M = 2;

function toRad(deg: number): number {
  return (deg * Math.PI) / 180;
}

function haversineKm(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) * Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return EARTH_RADIUS_KM * c;
}

function downsampleProfile(points: GpxPoint[], maxSamples = 90): ElevationProfilePoint[] {
  if (points.length === 0) return [];
  if (points.length <= maxSamples) {
    return points.map((p) => ({
      km: Number(p.distKm.toFixed(1)),
      ele: Math.round(p.ele),
    }));
  }

  const step = (points.length - 1) / (maxSamples - 1);
  const sampled: ElevationProfilePoint[] = [];
  for (let i = 0; i < maxSamples; i++) {
    const idx = Math.round(i * step);
    const p = points[idx];
    sampled.push({
      km: Number(p.distKm.toFixed(1)),
      ele: Math.round(p.ele),
    });
  }
  return sampled;
}

export function parseGpxString(xmlText: string, fileName = 'ruta.gpx'): GpxSummary {
  const parser = new DOMParser();
  const doc = parser.parseFromString(xmlText, 'application/xml');

  const parserError = doc.querySelector('parsererror');
  if (parserError) {
    throw new Error('El archivo no es un XML/GPX válido.');
  }

  // Prefer track points (<trkpt>), fallback to route points (<rtept>)
  let nodes = Array.from(doc.getElementsByTagName('trkpt'));
  if (nodes.length < 2) {
    nodes = Array.from(doc.getElementsByTagName('rtept'));
  }

  if (nodes.length < 2) {
    throw new Error('El archivo GPX no contiene suficientes puntos GPS (mínimo 2).');
  }

  const trackNameNode =
    doc.querySelector('trk > name') ||
    doc.querySelector('rte > name') ||
    doc.querySelector('metadata > name');
  const trackName =
    trackNameNode?.textContent?.trim() || fileName.replace(/\.gpx$/i, '').replace(/[-_]/g, ' ');

  const points: GpxPoint[] = [];
  let totalDistKm = 0;
  let elevationGainM = 0;
  let minEle = Infinity;
  let maxEle = -Infinity;
  let lastAcceptedEle: number | null = null;
  let firstTimeMs: number | null = null;
  let lastTimeMs: number | null = null;

  for (let i = 0; i < nodes.length; i++) {
    const node = nodes[i];
    const lat = parseFloat(node.getAttribute('lat') || '');
    const lon = parseFloat(node.getAttribute('lon') || '');
    if (Number.isNaN(lat) || Number.isNaN(lon)) continue;

    const eleNode = node.getElementsByTagName('ele')[0];
    const ele = eleNode ? parseFloat(eleNode.textContent || '0') || 0 : 0;

    const timeNode = node.getElementsByTagName('time')[0];
    const timeStr = timeNode?.textContent?.trim();
    if (timeStr) {
      const ms = Date.parse(timeStr);
      if (!Number.isNaN(ms)) {
        if (firstTimeMs === null) firstTimeMs = ms;
        lastTimeMs = ms;
      }
    }

    if (points.length > 0) {
      const prev = points[points.length - 1];
      totalDistKm += haversineKm(prev.lat, prev.lon, lat, lon);
    }

    if (ele < minEle) minEle = ele;
    if (ele > maxEle) maxEle = ele;

    if (lastAcceptedEle === null) {
      lastAcceptedEle = ele;
    } else {
      const diff = ele - lastAcceptedEle;
      if (diff >= ELEVATION_NOISE_THRESHOLD_M) {
        elevationGainM += diff;
        lastAcceptedEle = ele;
      } else if (diff <= -ELEVATION_NOISE_THRESHOLD_M) {
        lastAcceptedEle = ele;
      }
    }

    points.push({
      lat,
      lon,
      ele,
      time: timeStr,
      distKm: totalDistKm,
    });
  }

  if (points.length < 2) {
    throw new Error('No se encontraron coordenadas válidas en el archivo GPX.');
  }

  const hasTimestamps =
    firstTimeMs !== null && lastTimeMs !== null && lastTimeMs > firstTimeMs;
  const durationHours = hasTimestamps
    ? Number(((lastTimeMs! - firstTimeMs!) / 3_600_000).toFixed(2))
    : Number((totalDistKm / 22).toFixed(2));

  const startDate =
    firstTimeMs !== null
      ? new Date(firstTimeMs).toISOString().slice(0, 10)
      : new Date().toISOString().slice(0, 10);

  return {
    fileName,
    trackName,
    distanceKm: Number(totalDistKm.toFixed(1)),
    elevationGainM: Math.round(elevationGainM),
    maxElevationM: Math.round(maxEle === -Infinity ? 0 : maxEle),
    minElevationM: Math.round(minEle === Infinity ? 0 : minEle),
    durationHours: Math.max(0.1, durationHours),
    hasTimestamps,
    startDate,
    points,
    elevationProfile: downsampleProfile(points),
  };
}
