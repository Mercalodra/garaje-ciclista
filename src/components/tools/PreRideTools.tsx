'use client';

import React, { useMemo, useState } from 'react';
import {
  Bike,
  CloudRain,
  Droplets,
  Flame,
  Gauge,
  Mountain,
  Sun,
  Thermometer,
  Wind,
  Zap,
} from 'lucide-react';
import type { BikeType } from '@/types';
import {
  calculateNutrition,
  calculateTirePressure,
  type ClimateCondition,
  type TerrainCondition,
} from '@/lib/calculators';
import { useGarage } from '@/context/GarageContext';

const RUTA_WIDTHS = ['25', '28', '30', '32'];
const MTB_WIDTHS = ['2.1', '2.25', '2.35', '2.4', '2.6'];

const TERRAINS: { id: TerrainCondition; label: string; desc: string }[] = [
  { id: 'seco', label: 'Seco', desc: 'Rápido y firme' },
  { id: 'humedo', label: 'Húmedo', desc: 'Más agarre' },
  { id: 'lodo', label: 'Lastre / Lodo', desc: 'Máxima tracción' },
];

const CLIMATES: { id: ClimateCondition; label: string; temp: string }[] = [
  { id: 'fresco', label: 'Fresco', temp: '< 15°C' },
  { id: 'templado', label: 'Templado', temp: '15–22°C' },
  { id: 'caluroso', label: 'Caluroso', temp: '23–30°C' },
  { id: 'extremo', label: 'Extremo', temp: '> 30°C' },
];

export function PreRideTools() {
  const { state, setRiderWeightKg } = useGarage();

  const [toolTab, setToolTab] = useState<'psi' | 'nutricion'>('psi');

  // Tire Pressure Calculator state
  const [bikeType, setBikeType] = useState<BikeType>('ruta');
  const [tireWidth, setTireWidth] = useState('28');
  const [tubeless, setTubeless] = useState(true);
  const [terrain, setTerrain] = useState<TerrainCondition>('seco');

  // Nutrition Calculator state
  const [nutBikeType, setNutBikeType] = useState<BikeType>('ruta');
  const [distanceKm, setDistanceKm] = useState(65);
  const [elevationM, setElevationM] = useState(950);
  const [climate, setClimate] = useState<ClimateCondition>('templado');

  const selectedBikeWeight = useMemo(() => {
    const found = state.bikes.find((b) => b.type === bikeType);
    return found ? found.weightKg : bikeType === 'ruta' ? 8 : 11;
  }, [state.bikes, bikeType]);

  const psiResult = useMemo(
    () =>
      calculateTirePressure({
        bikeType,
        riderWeightKg: state.riderWeightKg,
        bikeWeightKg: selectedBikeWeight,
        tireWidth,
        tubeless,
        terrain,
      }),
    [bikeType, state.riderWeightKg, selectedBikeWeight, tireWidth, tubeless, terrain]
  );

  const nutResult = useMemo(
    () =>
      calculateNutrition({
        bikeType: nutBikeType,
        distanceKm,
        elevationM,
        climate,
      }),
    [nutBikeType, distanceKm, elevationM, climate]
  );

  function switchPsiBikeType(next: BikeType) {
    setBikeType(next);
    setTireWidth(next === 'ruta' ? '28' : '2.35');
  }

  return (
    <div className="space-y-5">
      {/* Sub-tabs */}
      <div className="grid grid-cols-2 gap-2.5">
        <button
          type="button"
          onClick={() => setToolTab('psi')}
          className={`flex items-center justify-center gap-2 rounded-2xl border p-4 font-display font-bold text-lg transition-all min-h-[58px] ${
            toolTab === 'psi'
              ? 'bg-strava text-white border-strava shadow-strava-glow'
              : 'bg-carbon-850 text-slate-300 border-carbon-600 hover:text-white'
          }`}
        >
          <Gauge className="w-5 h-5" />
          Presión de Llantas (PSI)
        </button>
        <button
          type="button"
          onClick={() => setToolTab('nutricion')}
          className={`flex items-center justify-center gap-2 rounded-2xl border p-4 font-display font-bold text-lg transition-all min-h-[58px] ${
            toolTab === 'nutricion'
              ? 'bg-garmin text-white border-garmin shadow-garmin-glow'
              : 'bg-carbon-850 text-slate-300 border-carbon-600 hover:text-white'
          }`}
        >
          <Droplets className="w-5 h-5" />
          Hidratación y Carbs
        </button>
      </div>

      {toolTab === 'psi' ? (
        <div className="grid grid-cols-1 lg:grid-cols-5 gap-5">
          {/* Controls */}
          <div className="lg:col-span-3 sport-card p-5 md:p-6 space-y-5">
            <div>
              <h2 className="font-display font-extrabold text-2xl text-white">
                Calculadora Rápida de Presión
              </h2>
              <p className="text-xs sm:text-sm text-slate-400">
                Ajusta el tipo de bici, tu peso, ancho de cubierta y estado del terreno antes de salir.
              </p>
            </div>

            {/* Bike Type Toggle */}
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 mb-2">
                Tipo de Bicicleta
              </label>
              <div className="grid grid-cols-2 gap-2.5">
                <button
                  type="button"
                  onClick={() => switchPsiBikeType('ruta')}
                  className={`flex items-center justify-center gap-2 rounded-xl border py-3 font-bold text-sm min-h-[48px] transition ${
                    bikeType === 'ruta'
                      ? 'bg-strava-soft border-strava text-strava'
                      : 'bg-carbon-900 border-carbon-600 text-slate-400 hover:text-white'
                  }`}
                >
                  <Bike className="w-4 h-4" />
                  Ruta
                </button>
                <button
                  type="button"
                  onClick={() => switchPsiBikeType('mtb')}
                  className={`flex items-center justify-center gap-2 rounded-xl border py-3 font-bold text-sm min-h-[48px] transition ${
                    bikeType === 'mtb'
                      ? 'bg-garmin-soft border-garmin text-sky-400'
                      : 'bg-carbon-900 border-carbon-600 text-slate-400 hover:text-white'
                  }`}
                >
                  <Mountain className="w-4 h-4" />
                  MTB
                </button>
              </div>
            </div>

            {/* Rider Weight */}
            <div>
              <div className="flex items-center justify-between mb-2">
                <label className="text-xs font-bold uppercase tracking-wider text-slate-400">
                  Peso del ciclista
                </label>
                <span className="font-display font-extrabold text-2xl text-white">
                  {state.riderWeightKg} <span className="text-sm text-slate-400 font-semibold">kg</span>
                </span>
              </div>
              <input
                type="range"
                min={45}
                max={125}
                step={1}
                value={state.riderWeightKg}
                onChange={(e) => setRiderWeightKg(Number(e.target.value))}
                className={`w-full sport-slider ${bikeType === 'mtb' ? 'mtb' : ''}`}
              />
              <div className="flex justify-between text-[11px] text-slate-500 mt-1">
                <span>45 kg</span>
                <span>Bici est.: {selectedBikeWeight} kg</span>
                <span>125 kg</span>
              </div>
            </div>

            {/* Tire Width Chips */}
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 mb-2">
                Ancho de llanta ({bikeType === 'ruta' ? 'mm' : 'pulgadas'})
              </label>
              <div className="flex flex-wrap gap-2">
                {(bikeType === 'ruta' ? RUTA_WIDTHS : MTB_WIDTHS).map((w) => {
                  const active = tireWidth === w;
                  return (
                    <button
                      key={w}
                      type="button"
                      onClick={() => setTireWidth(w)}
                      className={`px-4 py-2.5 rounded-xl border font-bold text-sm min-h-[44px] transition ${
                        active
                          ? bikeType === 'ruta'
                            ? 'bg-strava text-white border-strava'
                            : 'bg-garmin text-white border-garmin'
                          : 'bg-carbon-900 border-carbon-600 text-slate-300 hover:border-slate-400'
                      }`}
                    >
                      {bikeType === 'ruta' ? `${w} mm` : `${w}"`}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Tubeless vs Tube */}
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 mb-2">
                Sistema de llanta
              </label>
              <div className="grid grid-cols-2 gap-2.5">
                <button
                  type="button"
                  onClick={() => setTubeless(true)}
                  className={`rounded-xl border py-2.5 font-bold text-sm min-h-[44px] transition ${
                    tubeless
                      ? 'bg-emerald-500/15 border-emerald-500 text-emerald-300'
                      : 'bg-carbon-900 border-carbon-600 text-slate-400'
                  }`}
                >
                  Tubeless
                </button>
                <button
                  type="button"
                  onClick={() => setTubeless(false)}
                  className={`rounded-xl border py-2.5 font-bold text-sm min-h-[44px] transition ${
                    !tubeless
                      ? 'bg-amber-500/15 border-amber-500 text-amber-300'
                      : 'bg-carbon-900 border-carbon-600 text-slate-400'
                  }`}
                >
                  Con cámara
                </button>
              </div>
            </div>

            {/* Terrain */}
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 mb-2">
                Condición del terreno
              </label>
              <div className="grid grid-cols-3 gap-2">
                {TERRAINS.map((t) => {
                  const active = terrain === t.id;
                  return (
                    <button
                      key={t.id}
                      type="button"
                      onClick={() => setTerrain(t.id)}
                      className={`rounded-xl border p-2.5 text-center transition min-h-[64px] flex flex-col items-center justify-center ${
                        active
                          ? bikeType === 'ruta'
                            ? 'bg-strava-soft border-strava text-white'
                            : 'bg-garmin-soft border-garmin text-white'
                          : 'bg-carbon-900 border-carbon-600 text-slate-400 hover:text-white'
                      }`}
                    >
                      {t.id === 'seco' ? (
                        <Sun className="w-4 h-4 mb-1" />
                      ) : t.id === 'humedo' ? (
                        <CloudRain className="w-4 h-4 mb-1" />
                      ) : (
                        <Wind className="w-4 h-4 mb-1" />
                      )}
                      <span className="text-xs font-bold leading-tight">{t.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* High-contrast PSI Result Card */}
          <div className="lg:col-span-2 flex flex-col gap-4">
            <div
              className={`rounded-2xl border p-6 space-y-5 bg-gradient-to-br from-carbon-850 to-carbon-950 ${
                bikeType === 'ruta' ? 'border-strava/50' : 'border-garmin/50'
              }`}
            >
              <p className="text-xs font-extrabold uppercase tracking-[0.2em] text-slate-400">
                Presión Recomendada · {bikeType === 'ruta' ? 'Ruta' : 'MTB'}
              </p>

              <div className="grid grid-cols-2 gap-3">
                <div className="rounded-2xl bg-carbon-900 border border-carbon-600 p-4 text-center">
                  <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                    Delantera
                  </p>
                  <p
                    className={`font-display font-extrabold text-5xl mt-1 ${
                      bikeType === 'ruta' ? 'text-strava' : 'text-sky-400'
                    }`}
                  >
                    {psiResult.frontPsi}
                  </p>
                  <p className="text-xs font-bold text-slate-300 mt-0.5">PSI</p>
                  <p className="text-[11px] text-slate-500 mt-1">{psiResult.frontBar} bar</p>
                </div>

                <div className="rounded-2xl bg-carbon-900 border border-carbon-600 p-4 text-center">
                  <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                    Trasera
                  </p>
                  <p className="font-display font-extrabold text-5xl text-white mt-1">
                    {psiResult.rearPsi}
                  </p>
                  <p className="text-xs font-bold text-slate-300 mt-0.5">PSI</p>
                  <p className="text-[11px] text-slate-500 mt-1">{psiResult.rearBar} bar</p>
                </div>
              </div>

              <div className="space-y-2.5 pt-2 border-t border-carbon-600/70">
                <p className="text-xs font-bold text-slate-200">
                  Consejos para esta salida:
                </p>
                {psiResult.tips.map((tip, i) => (
                  <p
                    key={i}
                    className="text-xs text-slate-400 leading-relaxed flex items-start gap-2"
                  >
                    <span
                      className={`w-1.5 h-1.5 rounded-full mt-1.5 shrink-0 ${
                        bikeType === 'ruta' ? 'bg-strava' : 'bg-sky-400'
                      }`}
                    />
                    <span>{tip}</span>
                  </p>
                ))}
              </div>
            </div>
          </div>
        </div>
      ) : (
        /* Hydration & Carbs Calculator */
        <div className="grid grid-cols-1 lg:grid-cols-5 gap-5">
          <div className="lg:col-span-3 sport-card p-5 md:p-6 space-y-5">
            <div>
              <h2 className="font-display font-extrabold text-2xl text-white">
                Calculadora de Hidratación y Carbohidratos
              </h2>
              <p className="text-xs sm:text-sm text-slate-400">
                Estima líquidos, bidones, carbohidratos por hora y sales según tu ruta y clima.
              </p>
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => setNutBikeType('ruta')}
                className={`rounded-xl border py-3 font-bold text-sm min-h-[46px] transition ${
                  nutBikeType === 'ruta'
                    ? 'bg-strava-soft border-strava text-strava'
                    : 'bg-carbon-900 border-carbon-600 text-slate-400'
                }`}
              >
                Ruta
              </button>
              <button
                type="button"
                onClick={() => setNutBikeType('mtb')}
                className={`rounded-xl border py-3 font-bold text-sm min-h-[46px] transition ${
                  nutBikeType === 'mtb'
                    ? 'bg-garmin-soft border-garmin text-sky-400'
                    : 'bg-carbon-900 border-carbon-600 text-slate-400'
                }`}
              >
                MTB
              </button>
            </div>

            <div>
              <div className="flex items-center justify-between mb-2">
                <label className="text-xs font-bold uppercase tracking-wider text-slate-400">
                  Distancia planeada
                </label>
                <span className="font-display font-extrabold text-2xl text-white">
                  {distanceKm} <span className="text-sm text-slate-400 font-semibold">km</span>
                </span>
              </div>
              <input
                type="range"
                min={10}
                max={200}
                step={5}
                value={distanceKm}
                onChange={(e) => setDistanceKm(Number(e.target.value))}
                className="w-full sport-slider"
              />
            </div>

            <div>
              <div className="flex items-center justify-between mb-2">
                <label className="text-xs font-bold uppercase tracking-wider text-slate-400">
                  Desnivel positivo
                </label>
                <span className="font-display font-extrabold text-2xl text-white">
                  +{elevationM} <span className="text-sm text-slate-400 font-semibold">m</span>
                </span>
              </div>
              <input
                type="range"
                min={0}
                max={3500}
                step={50}
                value={elevationM}
                onChange={(e) => setElevationM(Number(e.target.value))}
                className="w-full sport-slider mtb"
              />
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 mb-2">
                Clima esperado
              </label>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                {CLIMATES.map((c) => {
                  const active = climate === c.id;
                  return (
                    <button
                      key={c.id}
                      type="button"
                      onClick={() => setClimate(c.id)}
                      className={`rounded-xl border p-3 text-center transition min-h-[64px] ${
                        active
                          ? 'bg-garmin-soft border-garmin text-white'
                          : 'bg-carbon-900 border-carbon-600 text-slate-400 hover:text-white'
                      }`}
                    >
                      <Thermometer className="w-4 h-4 mx-auto mb-1 text-sky-400" />
                      <p className="text-xs font-bold">{c.label}</p>
                      <p className="text-[10px] text-slate-400">{c.temp}</p>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Nutrition Output Card */}
          <div className="lg:col-span-2 rounded-2xl border border-garmin/50 bg-gradient-to-br from-carbon-850 to-carbon-950 p-6 space-y-4">
            <div className="flex items-center justify-between">
              <p className="text-xs font-extrabold uppercase tracking-[0.18em] text-sky-400">
                Plan de Combustible
              </p>
              <span className="text-xs font-bold text-slate-300 bg-carbon-800 px-2.5 py-1 rounded-full">
                ~{nutResult.estimatedHours} h est.
              </span>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="rounded-2xl bg-carbon-900 border border-carbon-600 p-4">
                <Droplets className="w-4 h-4 text-sky-400 mb-1" />
                <p className="text-[11px] font-bold uppercase text-slate-400">Líquido total</p>
                <p className="font-display font-extrabold text-3xl text-white mt-0.5">
                  {nutResult.waterMl}
                  <span className="text-sm text-slate-400 ml-1">ml</span>
                </p>
                <p className="text-[11px] text-sky-400 font-semibold mt-0.5">
                  ≈ {nutResult.bottles750} bidones (750 ml)
                </p>
              </div>

              <div className="rounded-2xl bg-carbon-900 border border-carbon-600 p-4">
                <Flame className="w-4 h-4 text-strava mb-1" />
                <p className="text-[11px] font-bold uppercase text-slate-400">Carbs / hora</p>
                <p className="font-display font-extrabold text-3xl text-strava mt-0.5">
                  {nutResult.carbsPerHourG}
                  <span className="text-sm text-slate-400 ml-1">g/h</span>
                </p>
                <p className="text-[11px] text-slate-400 mt-0.5">
                  Total: {nutResult.totalCarbsG} g ({nutResult.gelsEquivalent} geles)
                </p>
              </div>
            </div>

            <div className="rounded-xl bg-carbon-900 border border-carbon-600/80 p-3.5 flex items-center justify-between">
              <span className="text-xs font-semibold text-slate-300 flex items-center gap-2">
                <Zap className="w-4 h-4 text-amber-400" />
                Sodio / Electrolitos totales
              </span>
              <span className="font-display font-extrabold text-xl text-amber-400">
                {nutResult.sodiumMg} mg
              </span>
            </div>

            <div className="space-y-2 pt-2 border-t border-carbon-600/70">
              <p className="text-xs font-bold text-slate-200">Guía práctica:</p>
              {nutResult.practicalGuide.map((line, idx) => (
                <p key={idx} className="text-xs text-slate-400 leading-relaxed flex gap-2">
                  <span className="w-1.5 h-1.5 rounded-full bg-garmin mt-1.5 shrink-0" />
                  <span>{line}</span>
                </p>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
