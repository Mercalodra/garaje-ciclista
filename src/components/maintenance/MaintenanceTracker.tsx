'use client';

import React, { useState } from 'react';
import {
  AlertTriangle,
  Calendar,
  CheckCircle2,
  Droplets,
  Gauge,
  History,
  Plus,
  RotateCcw,
  Settings2,
  Trash2,
  Wrench,
  X,
} from 'lucide-react';
import type { ComponentItem, WearUnit } from '@/types';
import { getWearPercentage, getWearStatus } from '@/types';
import { useGarage } from '@/context/GarageContext';
import { formatShortDateEs } from '@/lib/whatsappCard';

export function MaintenanceTracker() {
  const {
    state,
    logMaintenanceDone,
    updateComponentLimit,
    addComponent,
    deleteComponent,
  } = useGarage();

  const [selectedBikeId, setSelectedBikeId] = useState<string>(
    state.bikes[0]?.id ?? 'bike-ruta'
  );
  const [showHistory, setShowHistory] = useState(false);

  // Modal: Log maintenance done
  const [serviceModal, setServiceModal] = useState<{
    bikeId: string;
    comp: ComponentItem;
  } | null>(null);
  const [serviceNote, setServiceNote] = useState('');

  // Modal: Edit limit
  const [limitModal, setLimitModal] = useState<{
    bikeId: string;
    comp: ComponentItem;
  } | null>(null);
  const [newLimit, setNewLimit] = useState('');
  const [newCurrent, setNewCurrent] = useState('');

  // Modal: Add new component
  const [showAddComp, setShowAddComp] = useState(false);
  const [compName, setCompName] = useState('');
  const [compUnit, setCompUnit] = useState<WearUnit>('km');
  const [compMax, setCompMax] = useState('2500');
  const [compNotes, setCompNotes] = useState('');

  const activeBike =
    state.bikes.find((b) => b.id === selectedBikeId) ?? state.bikes[0];

  const filteredHistory = state.maintenanceHistory.filter(
    (h) => h.bikeId === activeBike.id
  );

  function handleConfirmService(e: React.FormEvent) {
    e.preventDefault();
    if (!serviceModal) return;
    logMaintenanceDone(serviceModal.bikeId, serviceModal.comp.id, serviceNote);
    setServiceModal(null);
    setServiceNote('');
  }

  function handleSaveLimit(e: React.FormEvent) {
    e.preventDefault();
    if (!limitModal) return;
    updateComponentLimit(
      limitModal.bikeId,
      limitModal.comp.id,
      parseFloat(newLimit) || limitModal.comp.maxWear,
      parseFloat(newCurrent)
    );
    setLimitModal(null);
  }

  function handleAddComponent(e: React.FormEvent) {
    e.preventDefault();
    if (!compName.trim()) return;
    addComponent(activeBike.id, {
      name: compName.trim(),
      category: 'otro',
      unit: compUnit,
      currentWear: 0,
      maxWear: Math.max(1, parseFloat(compMax) || 1000),
      lastServiceDate: new Date().toISOString().slice(0, 10),
      notes: compNotes.trim() || undefined,
    });
    setCompName('');
    setCompNotes('');
    setCompMax('2500');
    setShowAddComp(false);
  }

  function getCompIcon(comp: ComponentItem) {
    if (comp.category === 'tubeless') return <Droplets className="w-4 h-4 text-sky-400" />;
    if (comp.category === 'suspension') return <Gauge className="w-4 h-4 text-purple-400" />;
    return <Wrench className="w-4 h-4 text-slate-300" />;
  }

  return (
    <div className="space-y-5">
      {/* Header + Bike Switcher */}
      <div className="sport-card p-4 md:p-5">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div>
            <h2 className="font-display font-extrabold text-2xl md:text-3xl text-white">
              Tracker de Mantenimiento Automático
            </h2>
            <p className="text-xs sm:text-sm text-slate-400 mt-0.5">
              Barras de desgaste en verde, amarillo y rojo. Al importar GPX o sumar rodadas, el uso se actualiza solo.
            </p>
          </div>
          <div className="flex gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setShowHistory(!showHistory)}
              className="btn-ghost text-xs sm:text-sm"
            >
              <History className="w-4 h-4" />
              {showHistory ? 'Ver componentes' : `Historial (${filteredHistory.length})`}
            </button>
            <button
              type="button"
              onClick={() => setShowAddComp(true)}
              className="btn-primary text-xs sm:text-sm"
            >
              <Plus className="w-4 h-4" />
              Pieza
            </button>
          </div>
        </div>

        {/* Bike Tabs */}
        <div className="grid grid-cols-2 gap-2.5 mt-4">
          {state.bikes.map((bike) => {
            const isSelected = bike.id === activeBike.id;
            const isRuta = bike.type === 'ruta';
            const alerts = bike.components.filter(
              (c) => getWearStatus(c) !== 'ok'
            ).length;
            return (
              <button
                key={bike.id}
                type="button"
                onClick={() => setSelectedBikeId(bike.id)}
                className={`relative flex items-center justify-between gap-2 rounded-xl border p-3.5 text-left transition-all min-h-[60px] ${
                  isSelected
                    ? isRuta
                      ? 'bg-strava-soft border-strava text-white shadow-strava-glow'
                      : 'bg-garmin-soft border-garmin text-white shadow-garmin-glow'
                    : 'bg-carbon-900 border-carbon-600 text-slate-400 hover:text-white'
                }`}
              >
                <div className="min-w-0">
                  <p className="text-[10px] font-extrabold uppercase tracking-wider opacity-80">
                    {isRuta ? 'Ruta' : 'MTB'}
                  </p>
                  <p className="font-display font-bold text-lg leading-tight truncate">
                    {bike.name}
                  </p>
                </div>
                {alerts > 0 && (
                  <span className="shrink-0 inline-flex items-center justify-center min-w-[24px] h-6 px-1.5 rounded-full bg-red-500 text-white text-xs font-bold">
                    {alerts}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* Color Legend */}
      {!showHistory && (
        <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-xs font-semibold px-1 text-slate-300">
          <span className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" />
            Óptimo (&lt;70%)
          </span>
          <span className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-amber-400" />
            Atención (70–89%)
          </span>
          <span className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-red-500" />
            Mantenimiento urgente (≥90%)
          </span>
        </div>
      )}

      {/* Components Grid or History List */}
      {!showHistory ? (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {activeBike.components.map((comp) => {
            const pct = getWearPercentage(comp);
            const status = getWearStatus(comp);
            const remaining = Math.max(0, Number((comp.maxWear - comp.currentWear).toFixed(1)));
            const unitLabel = comp.unit === 'horas' ? 'h' : comp.unit === 'dias' ? 'días' : 'km';

            const barColor =
              status === 'critical'
                ? 'bg-red-500'
                : status === 'warning'
                ? 'bg-amber-400'
                : 'bg-emerald-500';
            const badgeStyle =
              status === 'critical'
                ? 'bg-red-500/15 text-red-400 border-red-500/40'
                : status === 'warning'
                ? 'bg-amber-500/15 text-amber-300 border-amber-500/40'
                : 'bg-emerald-500/15 text-emerald-400 border-emerald-500/40';

            return (
              <div
                key={comp.id}
                className={`sport-card p-5 flex flex-col justify-between gap-4 border ${
                  status === 'critical'
                    ? 'border-red-500/50'
                    : status === 'warning'
                    ? 'border-amber-500/40'
                    : 'border-carbon-600/80'
                }`}
              >
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-2.5">
                      <div className="w-9 h-9 rounded-lg bg-carbon-800 border border-carbon-600 flex items-center justify-center">
                        {getCompIcon(comp)}
                      </div>
                      <div>
                        <h3 className="font-display font-bold text-xl text-white leading-tight">
                          {comp.name}
                        </h3>
                        <p className="text-[11px] text-slate-400 flex items-center gap-1 mt-0.5">
                          <Calendar className="w-3 h-3" />
                          Último servicio: {formatShortDateEs(comp.lastServiceDate)}
                        </p>
                      </div>
                    </div>
                    <span
                      className={`shrink-0 inline-flex items-center gap-1 rounded-full border px-2.5 py-1 text-xs font-extrabold ${badgeStyle}`}
                    >
                      {status === 'critical' ? (
                        <AlertTriangle className="w-3 h-3" />
                      ) : status === 'ok' ? (
                        <CheckCircle2 className="w-3 h-3" />
                      ) : null}
                      {pct}%
                    </span>
                  </div>

                  {comp.notes && (
                    <p className="text-xs text-slate-400 mt-3 leading-relaxed">
                      {comp.notes}
                    </p>
                  )}

                  {/* Progress bar */}
                  <div className="mt-4">
                    <div className="flex items-center justify-between text-xs mb-1.5">
                      <span className="font-semibold text-white">
                        {comp.currentWear.toLocaleString('es-ES')} /{' '}
                        {comp.maxWear.toLocaleString('es-ES')} {unitLabel}
                      </span>
                      <span className="text-slate-400">
                        {remaining > 0 ? `Quedan ${remaining} ${unitLabel}` : 'Límite alcanzado'}
                      </span>
                    </div>
                    <div className="h-3 rounded-full bg-carbon-950 border border-carbon-700 overflow-hidden">
                      <div
                        className={`h-full rounded-full transition-all duration-500 ${barColor}`}
                        style={{ width: `${Math.min(100, pct)}%` }}
                      />
                    </div>
                  </div>
                </div>

                {/* Actions */}
                <div className="flex items-center gap-2 pt-1 min-w-0">
                  <button
                    type="button"
                    onClick={() => {
                      setServiceModal({ bikeId: activeBike.id, comp });
                      setServiceNote('');
                    }}
                    className={`flex-1 min-w-0 inline-flex items-center justify-center gap-1.5 rounded-xl font-bold text-xs sm:text-sm leading-tight min-h-[46px] px-3 transition active:scale-[0.98] ${
                      status === 'critical'
                        ? 'bg-red-500 hover:bg-red-400 text-white'
                        : 'bg-carbon-800 hover:bg-emerald-600 border border-carbon-600 hover:border-emerald-500 text-slate-100 hover:text-white'
                    }`}
                  >
                    <RotateCcw className="w-4 h-4 shrink-0" />
                    <span className="truncate">Mantenimiento hecho</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setLimitModal({ bikeId: activeBike.id, comp });
                      setNewLimit(String(comp.maxWear));
                      setNewCurrent(String(comp.currentWear));
                    }}
                    className="shrink-0 p-3 rounded-xl bg-carbon-800 hover:bg-carbon-700 border border-carbon-600 text-slate-300 hover:text-white min-h-[46px]"
                    title="Ajustar límite"
                    aria-label="Ajustar límite"
                  >
                    <Settings2 className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => deleteComponent(activeBike.id, comp.id)}
                    className="shrink-0 p-3 rounded-xl bg-carbon-800 hover:bg-red-950 border border-carbon-600 hover:border-red-500/50 text-slate-400 hover:text-red-400 min-h-[46px]"
                    title="Eliminar componente"
                    aria-label="Eliminar componente"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        /* History List */
        <div className="sport-card p-5 space-y-3">
          <h3 className="font-display font-bold text-xl text-white flex items-center gap-2">
            <History className="w-5 h-5 text-strava" />
            Historial de Mantenimiento · {activeBike.name}
          </h3>
          {filteredHistory.length === 0 ? (
            <p className="text-sm text-slate-400 py-8 text-center">
              Aún no hay servicios registrados para esta bicicleta.
            </p>
          ) : (
            <div className="space-y-2.5">
              {filteredHistory.map((item) => (
                <div
                  key={item.id}
                  className="rounded-xl bg-carbon-900 border border-carbon-600/70 p-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2"
                >
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/15 text-emerald-400 px-2.5 py-0.5 text-[11px] font-bold">
                        <CheckCircle2 className="w-3 h-3" />
                        Hecho
                      </span>
                      <p className="font-bold text-white text-sm">{item.componentName}</p>
                    </div>
                    <p className="text-xs text-slate-400 mt-1">{item.note}</p>
                  </div>
                  <div className="text-left sm:text-right shrink-0">
                    <p className="text-xs font-bold text-white">
                      {formatShortDateEs(item.date)}
                    </p>
                    <p className="text-[11px] text-slate-400">
                      Odómetro: {item.odometerKm.toLocaleString('es-ES')} km
                    </p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Confirm Maintenance Modal */}
      {serviceModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-4">
          <div className="w-full max-w-md rounded-2xl bg-carbon-850 border border-carbon-600 p-5 md:p-6 shadow-2xl">
            <div className="flex items-center justify-between mb-3">
              <h3 className="font-display font-extrabold text-2xl text-white">
                Confirmar Mantenimiento
              </h3>
              <button
                type="button"
                onClick={() => setServiceModal(null)}
                className="p-2 rounded-lg text-slate-400 hover:bg-carbon-700 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <p className="text-sm text-slate-300 mb-4">
              Se reiniciará <strong className="text-white">{serviceModal.comp.name}</strong> a{' '}
              <strong>0</strong> y se guardará la fecha de hoy en el historial de{' '}
              <strong className="text-white">{activeBike.name}</strong>.
            </p>
            <form onSubmit={handleConfirmService} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">
                  Nota opcional (marca, taller, detalle)
                </label>
                <textarea
                  className="field-input min-h-[84px]"
                  placeholder="Ej: Cadena KMC nueva o recarga de 90ml de líquido Stans..."
                  value={serviceNote}
                  onChange={(e) => setServiceNote(e.target.value)}
                />
              </div>
              <div className="flex gap-2.5">
                <button
                  type="button"
                  onClick={() => setServiceModal(null)}
                  className="btn-ghost flex-1"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="flex-1 inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold min-h-[46px] px-4"
                >
                  <CheckCircle2 className="w-4 h-4" />
                  Reiniciar y guardar
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Adjust Limit Modal */}
      {limitModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-4">
          <div className="w-full max-w-sm rounded-2xl bg-carbon-850 border border-carbon-600 p-5 shadow-2xl">
            <div className="flex items-center justify-between mb-3">
              <h3 className="font-display font-extrabold text-xl text-white">
                Ajustar {limitModal.comp.name}
              </h3>
              <button
                type="button"
                onClick={() => setLimitModal(null)}
                className="p-2 rounded-lg text-slate-400 hover:bg-carbon-700"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleSaveLimit} className="space-y-3.5">
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">
                  Uso actual ({limitModal.comp.unit})
                </label>
                <input
                  type="number"
                  step="0.1"
                  min="0"
                  className="field-input"
                  value={newCurrent}
                  onChange={(e) => setNewCurrent(e.target.value)}
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">
                  Límite de reemplazo/servicio ({limitModal.comp.unit})
                </label>
                <input
                  type="number"
                  step="1"
                  min="1"
                  className="field-input"
                  value={newLimit}
                  onChange={(e) => setNewLimit(e.target.value)}
                />
              </div>
              <div className="flex gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={() => setLimitModal(null)}
                  className="btn-ghost flex-1"
                >
                  Cancelar
                </button>
                <button type="submit" className="btn-primary flex-1">
                  Guardar
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Add Component Modal */}
      {showAddComp && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-4">
          <div className="w-full max-w-md rounded-2xl bg-carbon-850 border border-carbon-600 p-5 shadow-2xl">
            <div className="flex items-center justify-between mb-3">
              <h3 className="font-display font-extrabold text-2xl text-white">
                Agregar Componente
              </h3>
              <button
                type="button"
                onClick={() => setShowAddComp(false)}
                className="p-2 rounded-lg text-slate-400 hover:bg-carbon-700"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleAddComponent} className="space-y-3.5">
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">
                  Nombre de la pieza
                </label>
                <input
                  className="field-input"
                  placeholder="Ej: Rodamientos caja pedalier, cinta de manubrio..."
                  value={compName}
                  onChange={(e) => setCompName(e.target.value)}
                  required
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">
                    Unidad de desgaste
                  </label>
                  <select
                    className="field-input"
                    value={compUnit}
                    onChange={(e) => setCompUnit(e.target.value as WearUnit)}
                  >
                    <option value="km">Kilómetros (km)</option>
                    <option value="horas">Horas (h)</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">
                    Límite máximo
                  </label>
                  <input
                    className="field-input"
                    type="number"
                    min="1"
                    value={compMax}
                    onChange={(e) => setCompMax(e.target.value)}
                    required
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">
                  Nota o referencia
                </label>
                <input
                  className="field-input"
                  placeholder="Opcional"
                  value={compNotes}
                  onChange={(e) => setCompNotes(e.target.value)}
                />
              </div>
              <div className="flex gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={() => setShowAddComp(false)}
                  className="btn-ghost flex-1"
                >
                  Cancelar
                </button>
                <button type="submit" className="btn-primary flex-1">
                  Agregar
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
