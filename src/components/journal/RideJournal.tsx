'use client';

import React, { useMemo, useState } from 'react';
import {
  Calendar,
  Clock,
  Mountain,
  Plus,
  Ruler,
  Share2,
  Trash2,
  Users,
  X,
} from 'lucide-react';
import type { BikeType, RideEntry } from '@/types';
import { useGarage } from '@/context/GarageContext';
import { formatShortDateEs } from '@/lib/whatsappCard';
import { WhatsAppCardModal } from './WhatsAppCardModal';

export function RideJournal() {
  const { state, addRide, deleteRide } = useGarage();
  const [filter, setFilter] = useState<'all' | BikeType>('all');
  const [showCreate, setShowCreate] = useState(false);
  const [cardRide, setCardRide] = useState<RideEntry | null>(null);

  // Create form fields
  const [title, setTitle] = useState('');
  const [date, setDate] = useState(new Date().toISOString().slice(0, 10));
  const [bikeId, setBikeId] = useState(state.bikes[0]?.id ?? 'bike-ruta');
  const [distanceKm, setDistanceKm] = useState('45');
  const [elevationM, setElevationM] = useState('680');
  const [durationHours, setDurationHours] = useState('2.0');
  const [companions, setCompanions] = useState('');
  const [notes, setNotes] = useState('');
  const [syncStats, setSyncStats] = useState(true);

  const filteredRides = useMemo(() => {
    const list =
      filter === 'all'
        ? state.rides
        : state.rides.filter((r) => r.bikeType === filter);
    return [...list].sort((a, b) => b.date.localeCompare(a.date));
  }, [state.rides, filter]);

  function handleCreateRide(e: React.FormEvent) {
    e.preventDefault();
    const bike = state.bikes.find((b) => b.id === bikeId) ?? state.bikes[0];
    if (!title.trim()) return;

    addRide(
      {
        title: title.trim(),
        date: date || new Date().toISOString().slice(0, 10),
        bikeId: bike.id,
        bikeType: bike.type,
        distanceKm: Math.max(0.1, parseFloat(distanceKm) || 0),
        elevationM: Math.max(0, Math.round(parseFloat(elevationM) || 0)),
        durationHours: Math.max(0.1, parseFloat(durationHours) || 0),
        companions: companions.trim(),
        notes: notes.trim(),
        source: 'manual',
      },
      syncStats
    );

    setTitle('');
    setCompanions('');
    setNotes('');
    setShowCreate(false);
  }

  return (
    <div className="space-y-5">
      {/* Header + Filters */}
      <div className="sport-card p-4 md:p-5 flex flex-col gap-4">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div>
            <h2 className="font-display font-extrabold text-2xl md:text-3xl text-white">
              Diario de Rodadas con Amigos
            </h2>
            <p className="text-xs sm:text-sm text-slate-400">
              Guarda tus salidas favoritas, paradas de café y tramos técnicos. Genera tarjetas listas para WhatsApp.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setShowCreate(true)}
            className="btn-primary shrink-0"
          >
            <Plus className="w-4 h-4" />
            Nueva rodada
          </button>
        </div>

        <div className="flex items-center gap-2">
          {(['all', 'ruta', 'mtb'] as const).map((f) => {
            const active = filter === f;
            const label =
              f === 'all' ? `Todas (${state.rides.length})` : f === 'ruta' ? 'Ruta' : 'MTB';
            return (
              <button
                key={f}
                type="button"
                onClick={() => setFilter(f)}
                className={`px-4 py-2 rounded-full text-xs font-bold border transition min-h-[38px] ${
                  active
                    ? f === 'mtb'
                      ? 'bg-garmin border-garmin text-white'
                      : 'bg-strava border-strava text-white'
                    : 'bg-carbon-900 border-carbon-600 text-slate-300 hover:text-white'
                }`}
              >
                {label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Rides Feed */}
      {filteredRides.length === 0 ? (
        <div className="sport-card p-10 text-center text-slate-400 text-sm">
          No hay rodadas registradas en esta categoría. ¡Agrega la primera!
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filteredRides.map((ride) => {
            const bike = state.bikes.find((b) => b.id === ride.bikeId);
            const isRuta = ride.bikeType === 'ruta';
            return (
              <div
                key={ride.id}
                className="sport-card p-5 flex flex-col justify-between gap-4 hover:border-carbon-500 transition"
              >
                <div className="space-y-3">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <span
                          className={`rounded-full px-2.5 py-0.5 text-[10px] font-extrabold uppercase tracking-wider ${
                            isRuta
                              ? 'bg-strava-soft text-strava'
                              : 'bg-garmin-soft text-sky-400'
                          }`}
                        >
                          {isRuta ? 'Ruta' : 'MTB'}
                        </span>
                        <span className="text-[11px] font-semibold text-slate-400 flex items-center gap-1">
                          <Calendar className="w-3 h-3" />
                          {formatShortDateEs(ride.date)}
                        </span>
                        {ride.source !== 'manual' && (
                          <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded-full bg-carbon-700 text-slate-300">
                            {ride.source}
                          </span>
                        )}
                      </div>
                      <h3 className="font-display font-extrabold text-2xl text-white mt-1.5 leading-tight">
                        {ride.title}
                      </h3>
                      {bike && (
                        <p className="text-xs text-slate-400">{bike.name}</p>
                      )}
                    </div>

                    <button
                      type="button"
                      onClick={() => deleteRide(ride.id)}
                      className="p-2 rounded-lg text-slate-500 hover:bg-red-950 hover:text-red-400 transition"
                      title="Eliminar rodada"
                      aria-label="Eliminar rodada"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>

                  {/* Stats row */}
                  <div className="grid grid-cols-3 gap-2">
                    <div className="rounded-xl bg-carbon-900 border border-carbon-600/60 p-2.5">
                      <p className="text-[10px] font-semibold text-slate-400 flex items-center gap-1">
                        <Ruler className="w-3 h-3 text-strava" />
                        Distancia
                      </p>
                      <p className="font-display font-extrabold text-xl text-white">
                        {ride.distanceKm.toFixed(1)}
                        <span className="text-xs text-slate-400 font-semibold ml-0.5">km</span>
                      </p>
                    </div>
                    <div className="rounded-xl bg-carbon-900 border border-carbon-600/60 p-2.5">
                      <p className="text-[10px] font-semibold text-slate-400 flex items-center gap-1">
                        <Mountain className="w-3 h-3 text-emerald-400" />
                        Desnivel
                      </p>
                      <p className="font-display font-extrabold text-xl text-white">
                        +{ride.elevationM}
                        <span className="text-xs text-slate-400 font-semibold ml-0.5">m</span>
                      </p>
                    </div>
                    <div className="rounded-xl bg-carbon-900 border border-carbon-600/60 p-2.5">
                      <p className="text-[10px] font-semibold text-slate-400 flex items-center gap-1">
                        <Clock className="w-3 h-3 text-sky-400" />
                        Tiempo
                      </p>
                      <p className="font-display font-extrabold text-xl text-white">
                        {ride.durationHours.toFixed(1)}
                        <span className="text-xs text-slate-400 font-semibold ml-0.5">h</span>
                      </p>
                    </div>
                  </div>

                  {ride.companions && (
                    <p className="text-xs text-slate-300 flex items-center gap-1.5">
                      <Users className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                      <span>{ride.companions}</span>
                    </p>
                  )}

                  {ride.notes && (
                    <p className="text-xs text-slate-400 leading-relaxed bg-carbon-900/60 rounded-xl p-3 border border-carbon-600/40">
                      {ride.notes}
                    </p>
                  )}
                </div>

                <button
                  type="button"
                  onClick={() => setCardRide(ride)}
                  className={
                    isRuta ? 'btn-primary w-full text-sm' : 'btn-garmin w-full text-sm'
                  }
                >
                  <Share2 className="w-4 h-4" />
                  Generar Tarjeta para WhatsApp
                </button>
              </div>
            );
          })}
        </div>
      )}

      {/* New Ride Modal */}
      {showCreate && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
          <div className="w-full max-w-md max-h-[92vh] overflow-y-auto rounded-2xl bg-carbon-850 border border-carbon-600 p-5 md:p-6 shadow-2xl">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-display font-extrabold text-2xl text-white">
                Registrar Nueva Rodada
              </h3>
              <button
                type="button"
                onClick={() => setShowCreate(false)}
                className="p-2 rounded-lg text-slate-400 hover:bg-carbon-700 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleCreateRide} className="space-y-3.5">
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">
                  Título de la salida
                </label>
                <input
                  className="field-input"
                  placeholder="Ej: Vuelta a la Laguna con el parche"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">
                    Fecha
                  </label>
                  <input
                    type="date"
                    className="field-input"
                    value={date}
                    onChange={(e) => setDate(e.target.value)}
                    required
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">
                    Bicicleta usada
                  </label>
                  <select
                    className="field-input"
                    value={bikeId}
                    onChange={(e) => setBikeId(e.target.value)}
                  >
                    {state.bikes.map((b) => (
                      <option key={b.id} value={b.id}>
                        {b.type === 'ruta' ? 'Ruta' : 'MTB'} · {b.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-2.5">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">
                    Km
                  </label>
                  <input
                    type="number"
                    step="0.1"
                    min="0.1"
                    className="field-input"
                    value={distanceKm}
                    onChange={(e) => setDistanceKm(e.target.value)}
                    required
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">
                    Desnivel (m)
                  </label>
                  <input
                    type="number"
                    min="0"
                    className="field-input"
                    value={elevationM}
                    onChange={(e) => setElevationM(e.target.value)}
                    required
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">
                    Horas
                  </label>
                  <input
                    type="number"
                    step="0.1"
                    min="0.1"
                    className="field-input"
                    value={durationHours}
                    onChange={(e) => setDurationHours(e.target.value)}
                    required
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">
                  ¿Con quién rodaste?
                </label>
                <input
                  className="field-input"
                  placeholder="Ej: Pedro, Juan y Laura"
                  value={companions}
                  onChange={(e) => setCompanions(e.target.value)}
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">
                  Notas (paradas de comida, tramos técnicos)
                </label>
                <textarea
                  className="field-input min-h-[84px]"
                  placeholder="Ej: Café y panadería en el km 32, subida exigente al final..."
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                />
              </div>

              <label className="flex items-center gap-2.5 text-xs text-slate-300 cursor-pointer pt-1">
                <input
                  type="checkbox"
                  checked={syncStats}
                  onChange={(e) => setSyncStats(e.target.checked)}
                  className="w-4 h-4 accent-[#FC4C02] rounded"
                />
                <span>Sumar estos km y horas automáticamente a la bici y sus componentes</span>
              </label>

              <div className="flex gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={() => setShowCreate(false)}
                  className="btn-ghost flex-1"
                >
                  Cancelar
                </button>
                <button type="submit" className="btn-primary flex-1">
                  Guardar rodada
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* WhatsApp Share Card Modal */}
      {cardRide && (
        <WhatsAppCardModal
          ride={cardRide}
          bike={state.bikes.find((b) => b.id === cardRide.bikeId)}
          onClose={() => setCardRide(null)}
        />
      )}
    </div>
  );
}
