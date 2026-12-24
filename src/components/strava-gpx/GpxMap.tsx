'use client';

import React, { useEffect, useRef } from 'react';
import L from 'leaflet';
import type { BikeType, GpxPoint } from '@/types';

interface GpxMapProps {
  points: GpxPoint[];
  bikeType: BikeType;
}

export default function GpxMap({ points, bikeType }: GpxMapProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<L.Map | null>(null);
  const layerGroupRef = useRef<L.LayerGroup | null>(null);

  useEffect(() => {
    if (!containerRef.current || mapRef.current) return;

    const map = L.map(containerRef.current, {
      zoomControl: true,
      scrollWheelZoom: true,
    }).setView([4.68, -74.03], 12);

    L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; OpenStreetMap contributors',
      maxZoom: 19,
    }).addTo(map);

    const tilePane = map.getPane('tilePane');
    if (tilePane) {
      tilePane.classList.add('dark-osm-tiles');
    }

    layerGroupRef.current = L.layerGroup().addTo(map);
    mapRef.current = map;

    return () => {
      map.remove();
      mapRef.current = null;
      layerGroupRef.current = null;
    };
  }, []);

  useEffect(() => {
    const map = mapRef.current;
    const group = layerGroupRef.current;
    if (!map || !group || points.length < 2) return;

    group.clearLayers();

    const latLngs: [number, number][] = points.map((p) => [p.lat, p.lon]);
    const color = bikeType === 'ruta' ? '#FC4C02' : '#007CC3';

    // Glow polyline underneath
    L.polyline(latLngs, {
      color,
      weight: 9,
      opacity: 0.28,
      lineCap: 'round',
      lineJoin: 'round',
    }).addTo(group);

    // Main track polyline
    const polyline = L.polyline(latLngs, {
      color,
      weight: 4,
      opacity: 1,
      lineCap: 'round',
      lineJoin: 'round',
    }).addTo(group);

    // Custom divIcon markers (no broken default PNG icon paths)
    const startIcon = L.divIcon({
      className: 'custom-start-icon',
      html: `<div style="width:16px;height:16px;border-radius:9999px;background:#22C55E;border:3px solid #0B0D10;box-shadow:0 0 0 3px rgba(34,197,94,0.35);"></div>`,
      iconSize: [16, 16],
      iconAnchor: [8, 8],
    });

    const endIcon = L.divIcon({
      className: 'custom-end-icon',
      html: `<div style="width:16px;height:16px;border-radius:9999px;background:${color};border:3px solid #FFFFFF;box-shadow:0 0 0 3px rgba(0,0,0,0.5);"></div>`,
      iconSize: [16, 16],
      iconAnchor: [8, 8],
    });

    const startPoint = L.latLng(latLngs[0]);
    const endPoint = L.latLng(latLngs[latLngs.length - 1]);
    const isLoop = startPoint.distanceTo(endPoint) < 60;

    if (isLoop) {
      const loopIcon = L.divIcon({
        className: 'custom-loop-icon',
        html: `<div style="width:20px;height:20px;border-radius:9999px;background:${color};border:4px solid #22C55E;box-shadow:0 0 0 3px rgba(11,13,16,0.85);"></div>`,
        iconSize: [20, 20],
        iconAnchor: [10, 10],
      });
      L.marker(latLngs[0], { icon: loopIcon })
        .bindPopup('<strong>Salida / Llegada</strong>')
        .addTo(group);
    } else {
      L.marker(latLngs[0], { icon: startIcon })
        .bindPopup('<strong>Salida</strong>')
        .addTo(group);

      L.marker(latLngs[latLngs.length - 1], { icon: endIcon })
        .bindPopup('<strong>Llegada</strong>')
        .addTo(group);
    }

    map.fitBounds(polyline.getBounds(), { padding: [28, 28] });
    window.setTimeout(() => map.invalidateSize(), 150);
  }, [points, bikeType]);

  return (
    <div
      ref={containerRef}
      className="w-full h-[300px] sm:h-[360px] rounded-2xl overflow-hidden border border-carbon-600/80 z-0"
    />
  );
}
