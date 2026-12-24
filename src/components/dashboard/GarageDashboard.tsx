'use client';

import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  Bike as BikeIcon,
  CheckCircle2,
  Clock,
  Edit3,
  Mountain,
  Plus,
  Route,
  Ruler,
  TrendingUp,
  Wrench,
  X,
} from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import type { Bike } from '@/types';
import { getWearPercentage, getWearStatus } from '@/types';
import { useGarage } from '@/context/GarageContext';

export function GarageDashboard() {
  const { state, updateBike, addQuickActivity, setActiveTab } = useGarage();
  const [mounted, setMounted] = useState(false);
  const [editingBike, setEditingBike] = useState<Bike | null>(null);
  const [quickBike, setQuickBike] = useState<Bike | null>(null);

  // Edit form fields
  const [editName, setEditName] = useState('');
  const [editModel, setEditModel] = useState('');
  const [editTire, setEditTire] = useState('');
  const [editKm, setEditKm] = useState('');
  const [editHours, setEditHours] = useState('');
  const [editWeight, setEditWeight] = useState('');

  // Quick add fields
  const [addKm, setAddKm] = useState('35');
  const [addHours, setAddHours] = useState('1.5');

  useEffect(() => {
    setMounted(true);
  }, []);

  const totalKm = useMemo(
    () => state.bikes.reduce((acc, b) => acc + b.totalKm, 0),
    [state.bikes]
  );
  const totalHours = useMemo(
    () => state.bikes.reduce((acc, b) => acc + b.totalHours, 0),
    [state.bikes]
  );
  const totalElevation = useMemo(
    () => state.rides.reduce((acc, r) => acc + r.elevationM, 0),
    [state.rides]
  );
  const alertsCount = useMemo(
    () =>
      state.bikes.reduce(
        (acc, b) =>
          acc + b.components.filter((c) => getWearStatus(c) !== 'ok').length,
        0
      ),
    [state.bikes]
  );

  // Chart data: recent rides grouped chronologically
  const recentChartData = useMemo(() => {
    const sorted = [...state.rides]
      .sort((a, b) => a.date.localeCompare(b.date))
      .slice(-6);

    return sorted.map((r) => ({
      name: r.date.slice(5),
      title: r.title,
      Ruta: r.bikeType === 'ruta' ? r.distanceKm : 0,
      MTB: r.bikeType === 'mtb' ? r.distanceKm : 0,
    }));
  }, [state.rides]);

  // Component wear summary for quick visual
  const bikeComparisonData = useMemo(
    () =>
      state.bikes.map((b) => ({
        name: b.type === 'ruta' ? 'Ruta' : 'MTB',
        km: Math.round(b.totalKm),
        horas: Math.round(b.totalHours),
      })),
    [state.bikes]
  );

  function openEdit(bike: Bike) {
    setEditingBike(bike);
    setEditName(bike.name);
    setEditModel(bike.model);
    setEditTire(bike.tireSize);
    setEditKm(String(bike.totalKm));
    setEditHours(String(bike.totalHours));
    setEditWeight(String(bike.weightKg));
  }

  function handleSaveEdit(e: React.FormEvent) {
    e.preventDefault();
    if (!editingBike) return;
    updateBike(editingBike.id, {
      name: editName.trim() || editingBike.name,
      model: editModel.trim() || editingBike.model,
      tireSize: editTire.trim() || editingBike.tireSize,
      totalKm: Math.max(0, parseFloat(editKm) || 0),
      totalHours: Math.max(0, parseFloat(editHours) || 0),
      weightKg: Math.max(4, parseFloat(editWeight) || editingBike.weightKg),
    });
    setEditingBike(null);
  }

  function handleQuickAdd(e: React.FormEvent) {
    e.preventDefault();
    if (!quickBike) return;
    const km = Math.max(0, parseFloat(addKm) || 0);
    const hours = Math.max(0, parseFloat(addHours) || 0);
    addQuickActivity(quickBike.id, km, hours);
    setQuickBike(null);
  }

  return (
    <div className="space-y-6">
      {/* Hero Banner */}
      <div className="relative overflow-hidden rounded-2xl border border-carbon-600/80 bg-gradient-to-br from-carbon-850 via-carbon-900 to-carbon-950 p-5 md:p-6">
        <div className="absolute -top-16 -right-16 w-56 h-56 rounded-full bg-strava/15 blur-3xl pointer-events-none" />
        <div className="absolute -bottom-16 left-1/3 w-56 h-56 rounded-full bg-garmin/15 blur-3xl pointer-events-none" />
        <div className="relative flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-strava">
              Panel de Control · Garmin & Strava Ready
            </p>
            <h1 className="font-display font-extrabold text-3xl md:text-4xl text-white tracking-tight mt-1">
              Bienvenido a tu Garaje Ciclista
            </h1>
            <p className="text-sm text-slate-400 mt-1 max-w-xl">
              Lleva el control exacto de tu bici de Ruta y MTB, anticipa el desgaste de componentes y registra tus mejores salidas.
            </p>
          </div>
          <div className="flex flex-wrap gap-2.5 shrink-0">
            <button
              type="button"
              onClick={() => setActiveTab('strava')}
              className="btn-primary text-sm"
            >
              <Route className="w-4 h-4" />
              Importar GPX
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('mantenimiento')}
              className="btn-ghost text-sm"
            >
              <Wrench className="w-4 h-4" />
              Ver taller
            </button>
          </div>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 md:gap-4">
        <div className="sport-card p-4">
          <div className="flex items-center justify-between text-slate-400 text-xs font-semibold uppercase tracking-wider">
            <span>Km totales</span>
            <Ruler className="w-4 h-4 text-strava" />
          </div>
          <p className="font-display font-extrabold text-3xl text-white mt-2">
            {totalKm.toLocaleString('es-ES', { maximumFractionDigits: 1 })}
            <span className="text-base font-semibold text-slate-400 ml-1">km</span>
          </p>
        </div>

        <div className="sport-card p-4">
          <div className="flex items-center justify-between text-slate-400 text-xs font-semibold uppercase tracking-wider">
            <span>Horas</span>
            <Clock className="w-4 h-4 text-sky-400" />
          </div>
          <p className="font-display font-extrabold text-3xl text-white mt-2">
            {totalHours.toFixed(1)}
            <span className="text-base font-semibold text-slate-400 ml-1">h</span>
          </p>
        </div>

        <div className="sport-card p-4">
          <div className="flex items-center justify-between text-slate-400 text-xs font-semibold uppercase tracking-wider">
            <span>Desnivel diario</span>
            <Mountain className="w-4 h-4 text-emerald-400" />
          </div>
          <p className="font-display font-extrabold text-3xl text-white mt-2">
            +{totalElevation.toLocaleString('es-ES')}
            <span className="text-base font-semibold text-slate-400 ml-1">m</span>
          </p>
        </div>

        <button
          type="button"
          onClick={() => setActiveTab('mantenimiento')}
          className="sport-card p-4 text-left hover:border-amber-500/50 transition"
        >
          <div className="flex items-center justify-between text-slate-400 text-xs font-semibold uppercase tracking-wider">
            <span>Por revisar</span>
            <AlertTriangle
              className={`w-4 h-4 ${alertsCount > 0 ? 'text-amber-400' : 'text-emerald-400'}`}
            />
          </div>
          <p
            className={`font-display font-extrabold text-3xl mt-2 ${
              alertsCount > 0 ? 'text-amber-400' : 'text-emerald-400'
            }`}
          >
            {alertsCount}
            <span className="text-base font-semibold text-slate-400 ml-1">
              {alertsCount === 1 ? 'pieza' : 'piezas'}
            </span>
          </p>
        </button>
      </div>

      {/* Main 2 Bikes Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 md:gap-5">
        {state.bikes.map((bike) => {
          const isRuta = bike.type === 'ruta';
          const worstPct = Math.max(
            0,
            ...bike.components.map((c) => getWearPercentage(c))
          );
          const criticalItems = bike.components.filter(
            (c) => getWearStatus(c) === 'critical'
          );
          const warningItems = bike.components.filter(
            (c) => getWearStatus(c) === 'warning'
          );

          return (
            <div
              key={bike.id}
              className={`relative overflow-hidden rounded-2xl bg-carbon-850 border p-5 md:p-6 transition-all ${
                isRuta
                  ? 'border-strava/35 hover:border-strava/70'
                  : 'border-garmin/35 hover:border-garmin/70'
              }`}
            >
              {/* Top gradient accent line */}
              <div
                className={`absolute top-0 inset-x-0 h-1 ${
                  isRuta
                    ? 'bg-gradient-to-r from-strava to-orange-400'
                    : 'bg-gradient-to-r from-garmin to-cyan-400'
                }`}
              />

              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div
                    className={`w-12 h-12 rounded-xl flex items-center justify-center shrink-0 ${
                      isRuta
                        ? 'bg-strava-soft text-strava'
                        : 'bg-garmin-soft text-sky-400'
                    }`}
                  >
                    {isRuta ? (
                      <BikeIcon className="w-6 h-6" />
                    ) : (
                      <Mountain className="w-6 h-6" />
                    )}
                  </div>
                  <div>
                    <span
                      className={`inline-block text-[10px] font-extrabold uppercase tracking-[0.18em] px-2 py-0.5 rounded-full ${
                        isRuta
                          ? 'bg-strava-soft text-strava'
                          : 'bg-garmin-soft text-sky-400'
                      }`}
                    >
                      {isRuta ? 'Bicicleta de Ruta' : 'Bicicleta de MTB'}
                    </span>
                    <h3 className="font-display font-extrabold text-2xl text-white leading-tight mt-1">
                      {bike.name}
                    </h3>
                    <p className="text-sm text-slate-400">{bike.model}</p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => openEdit(bike)}
                  className="p-2.5 rounded-xl bg-carbon-800 hover:bg-carbon-700 border border-carbon-600 text-slate-300 hover:text-white transition"
                  title="Editar bicicleta"
                  aria-label="Editar bicicleta"
                >
                  <Edit3 className="w-4 h-4" />
                </button>
              </div>

              {/* Bike Telemetry Metrics */}
              <div className="grid grid-cols-3 gap-2.5 mt-5">
                <div className="rounded-xl bg-carbon-900/90 border border-carbon-600/60 p-3">
                  <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                    Kilómetros
                  </p>
                  <p className="font-display font-extrabold text-xl sm:text-2xl text-white mt-0.5">
                    {bike.totalKm.toLocaleString('es-ES', {
                      maximumFractionDigits: 1,
                    })}
                  </p>
                </div>
                <div className="rounded-xl bg-carbon-900/90 border border-carbon-600/60 p-3">
                  <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                    Horas
                  </p>
                  <p className="font-display font-extrabold text-xl sm:text-2xl text-white mt-0.5">
                    {bike.totalHours.toFixed(1)}h
                  </p>
                </div>
                <div className="rounded-xl bg-carbon-900/90 border border-carbon-600/60 p-3">
                  <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                    Llantas
                  </p>
                  <p className="font-display font-bold text-lg sm:text-xl text-white mt-0.5 truncate">
                    {bike.tireSize}
                  </p>
                </div>
              </div>

              {/* Health status bar */}
              <div className="mt-4 rounded-xl bg-carbon-900/70 border border-carbon-600/50 p-3.5">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold text-slate-300 flex items-center gap-1.5">
                    {criticalItems.length > 0 ? (
                      <>
                        <AlertTriangle className="w-3.5 h-3.5 text-red-400" />
                        <span className="text-red-400">
                          {criticalItems.length} componente(s) en rojo
                        </span>
                      </>
                    ) : warningItems.length > 0 ? (
                      <>
                        <AlertTriangle className="w-3.5 h-3.5 text-amber-400" />
                        <span className="text-amber-400">
                          {warningItems.length} próximo(s) a servicio
                        </span>
                      </>
                    ) : (
                      <>
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                        <span className="text-emerald-400">Lista para rodar</span>
                      </>
                    )}
                  </span>
                  <span className="text-slate-400 font-medium">
                    Máx. desgaste: <strong className="text-white">{worstPct}%</strong>
                  </span>
                </div>
                <div className="mt-2 h-2 rounded-full bg-carbon-700 overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-all duration-500 ${
                      worstPct >= 90
                        ? 'bg-red-500'
                        : worstPct >= 70
                        ? 'bg-amber-400'
                        : 'bg-emerald-500'
                    }`}
                    style={{ width: `${Math.min(100, worstPct)}%` }}
                  />
                </div>
              </div>

              {/* Card actions */}
              <div className="mt-4 grid grid-cols-2 gap-2.5">
                <button
                  type="button"
                  onClick={() => {
                    setQuickBike(bike);
                    setAddKm(isRuta ? '45' : '25');
                    setAddHours(isRuta ? '1.6' : '1.8');
                  }}
                  className={isRuta ? 'btn-primary text-sm' : 'btn-garmin text-sm'}
                >
                  <Plus className="w-4 h-4" />
                  Sumar rodada
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab('mantenimiento')}
                  className="btn-ghost text-sm"
                >
                  <Wrench className="w-4 h-4" />
                  Componentes ({bike.components.length})
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {/* Charts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 md:gap-5">
        <div className="sport-card p-5 lg:col-span-2">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="font-display font-bold text-xl text-white flex items-center gap-2">
                <TrendingUp className="w-5 h-5 text-strava" />
                Progreso de últimas rodadas (km)
              </h3>
              <p className="text-xs text-slate-400">
                Comparativa entre salidas de Ruta y MTB registradas en tu diario.
              </p>
            </div>
            <div className="flex items-center gap-3 text-xs font-semibold">
              <span className="flex items-center gap-1.5 text-slate-300">
                <span className="w-2.5 h-2.5 rounded-sm bg-strava" />
                Ruta
              </span>
              <span className="flex items-center gap-1.5 text-slate-300">
                <span className="w-2.5 h-2.5 rounded-sm bg-garmin" />
                MTB
              </span>
            </div>
          </div>

          <div className="h-60 w-full">
            {mounted ? (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={recentChartData} barGap={4} margin={{ top: 12, right: 8, left: 4, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#222A36" vertical={false} />
                  <XAxis
                    dataKey="name"
                    stroke="#94A3B8"
                    fontSize={12}
                    tickLine={false}
                    axisLine={false}
                  />
                  <YAxis
                    stroke="#94A3B8"
                    fontSize={12}
                    tickLine={false}
                    axisLine={false}
                    unit=" km"
                    width={62}
                  />
                  <Tooltip
                    cursor={{ fill: 'rgba(255,255,255,0.04)' }}
                    contentStyle={{
                      backgroundColor: '#14181F',
                      border: '1px solid #27303F',
                      borderRadius: '12px',
                      fontSize: '12px',
                      color: '#F8FAFC',
                    }}
                  />
                  <Bar dataKey="Ruta" fill="#FC4C02" radius={[6, 6, 0, 0]} maxBarSize={42} />
                  <Bar dataKey="MTB" fill="#007CC3" radius={[6, 6, 0, 0]} maxBarSize={42} />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-full rounded-xl bg-carbon-900 animate-pulse" />
            )}
          </div>
        </div>

        <div className="sport-card p-5">
          <h3 className="font-display font-bold text-xl text-white">
            Kilometraje por bici
          </h3>
          <p className="text-xs text-slate-400 mb-4">
            Acumulado histórico guardado en tu garaje.
          </p>
          <div className="h-44 w-full">
            {mounted ? (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={bikeComparisonData} layout="vertical" margin={{ left: 0, right: 16 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#222A36" horizontal={false} />
                  <XAxis type="number" stroke="#94A3B8" fontSize={11} tickLine={false} axisLine={false} />
                  <YAxis
                    type="category"
                    dataKey="name"
                    stroke="#F8FAFC"
                    fontSize={13}
                    fontWeight={700}
                    tickLine={false}
                    axisLine={false}
                    width={46}
                  />
                  <Tooltip
                    cursor={{ fill: 'rgba(255,255,255,0.04)' }}
                    contentStyle={{
                      backgroundColor: '#14181F',
                      border: '1px solid #27303F',
                      borderRadius: '12px',
                      fontSize: '12px',
                      color: '#F8FAFC',
                    }}
                  />
                  <Bar dataKey="km" name="Km totales" fill="#FC4C02" radius={[0, 8, 8, 0]} barSize={26} />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-full rounded-xl bg-carbon-900 animate-pulse" />
            )}
          </div>
          <div className="mt-3 pt-3 border-t border-carbon-600/70 space-y-2 text-xs">
            {state.bikes.map((b) => (
              <div key={b.id} className="flex items-center justify-between">
                <span className="text-slate-400">{b.name}</span>
                <span className="font-bold text-white">
                  {b.totalKm.toLocaleString('es-ES')} km · {b.totalHours.toFixed(1)} h
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Edit Bike Modal */}
      {editingBike && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-4">
          <div className="w-full max-w-md rounded-2xl bg-carbon-850 border border-carbon-600 p-5 md:p-6 shadow-2xl">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-display font-extrabold text-2xl text-white">
                Editar Bici de {editingBike.type === 'ruta' ? 'Ruta' : 'MTB'}
              </h3>
              <button
                type="button"
                onClick={() => setEditingBike(null)}
                className="p-2 rounded-lg text-slate-400 hover:bg-carbon-700 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleSaveEdit} className="space-y-3.5">
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">
                  Nombre / Apodo
                </label>
                <input
                  className="field-input"
                  value={editName}
                  onChange={(e) => setEditName(e.target.value)}
                  required
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">
                  Marca y Modelo
                </label>
                <input
                  className="field-input"
                  value={editModel}
                  onChange={(e) => setEditModel(e.target.value)}
                  required
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">
                    Medida de llantas
                  </label>
                  <input
                    className="field-input"
                    value={editTire}
                    onChange={(e) => setEditTire(e.target.value)}
                    placeholder={editingBike.type === 'ruta' ? '700x28c' : '29x2.35"'}
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">
                    Peso bici (kg)
                  </label>
                  <input
                    className="field-input"
                    type="number"
                    step="0.1"
                    value={editWeight}
                    onChange={(e) => setEditWeight(e.target.value)}
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">
                    Km acumulados
                  </label>
                  <input
                    className="field-input"
                    type="number"
                    step="0.1"
                    value={editKm}
                    onChange={(e) => setEditKm(e.target.value)}
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">
                    Horas acumuladas
                  </label>
                  <input
                    className="field-input"
                    type="number"
                    step="0.1"
                    value={editHours}
                    onChange={(e) => setEditHours(e.target.value)}
                  />
                </div>
              </div>
              <div className="flex gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={() => setEditingBike(null)}
                  className="btn-ghost flex-1"
                >
                  Cancelar
                </button>
                <button type="submit" className="btn-primary flex-1">
                  Guardar cambios
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Quick Add Activity Modal */}
      {quickBike && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-4">
          <div className="w-full max-w-sm rounded-2xl bg-carbon-850 border border-carbon-600 p-5 md:p-6 shadow-2xl">
            <div className="flex items-center justify-between mb-3">
              <h3 className="font-display font-extrabold text-2xl text-white">
                Sumar Rodada Rápida
              </h3>
              <button
                type="button"
                onClick={() => setQuickBike(null)}
                className="p-2 rounded-lg text-slate-400 hover:bg-carbon-700 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <p className="text-xs text-slate-400 mb-4">
              Se sumará automáticamente a <strong className="text-white">{quickBike.name}</strong> y a todos sus componentes.
            </p>
            <form onSubmit={handleQuickAdd} className="space-y-3.5">
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">
                  Distancia recorrida (km)
                </label>
                <input
                  className="field-input text-lg font-bold"
                  type="number"
                  step="0.1"
                  min="0"
                  value={addKm}
                  onChange={(e) => setAddKm(e.target.value)}
                  required
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">
                  Tiempo total (horas)
                </label>
                <input
                  className="field-input text-lg font-bold"
                  type="number"
                  step="0.1"
                  min="0"
                  value={addHours}
                  onChange={(e) => setAddHours(e.target.value)}
                  required
                />
              </div>
              <div className="flex gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={() => setQuickBike(null)}
                  className="btn-ghost flex-1"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className={`flex-1 ${
                    quickBike.type === 'ruta' ? 'btn-primary' : 'btn-garmin'
                  }`}
                >
                  Sumar ahora
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
