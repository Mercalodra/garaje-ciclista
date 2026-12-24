'use client';

import React, { useEffect } from 'react';
import {
  Activity,
  Bike,
  BookOpen,
  Gauge,
  Wrench,
  CheckCircle2,
  AlertTriangle,
  Info,
} from 'lucide-react';
import type { ActiveTab } from '@/types';
import { getWearStatus } from '@/types';
import { useGarage } from '@/context/GarageContext';

interface NavItem {
  id: ActiveTab;
  label: string;
  shortLabel: string;
  icon: React.ComponentType<{ className?: string }>;
}

const NAV_ITEMS: NavItem[] = [
  { id: 'garaje', label: 'Mi Garaje', shortLabel: 'Garaje', icon: Bike },
  { id: 'mantenimiento', label: 'Mantenimiento', shortLabel: 'Taller', icon: Wrench },
  { id: 'strava', label: 'Strava / GPX', shortLabel: 'GPX', icon: Activity },
  { id: 'herramientas', label: 'Pre-Salida', shortLabel: 'Tools', icon: Gauge },
  { id: 'diario', label: 'Diario', shortLabel: 'Diario', icon: BookOpen },
];

export function AppShell({ children }: { children: React.ReactNode }) {
  const { state, activeTab, setActiveTab, toast } = useGarage();

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, [activeTab]);

  const criticalCount = state.bikes.reduce(
    (acc, bike) =>
      acc +
      bike.components.filter((c) => getWearStatus(c) === 'critical').length,
    0
  );

  const currentNav = NAV_ITEMS.find((n) => n.id === activeTab) ?? NAV_ITEMS[0];

  return (
    <div className="min-h-screen bg-carbon-950 flex flex-col md:flex-row">
      {/* Desktop Sidebar */}
      <aside className="hidden md:flex md:flex-col md:w-64 lg:w-72 md:fixed md:inset-y-0 bg-carbon-900 border-r border-carbon-600/80 z-30">
        <div className="p-6 border-b border-carbon-600/70">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-strava to-garmin flex items-center justify-center shadow-strava-glow">
              <Bike className="w-6 h-6 text-white" />
            </div>
            <div>
              <h1 className="font-display font-extrabold text-2xl tracking-tight leading-none text-white">
                GARAJE
              </h1>
              <p className="text-[11px] font-bold tracking-[0.22em] text-strava uppercase mt-0.5">
                Ciclista
              </p>
            </div>
          </div>
          <div className="mt-4 flex items-center gap-2 text-[11px] text-slate-400">
            <span className="inline-flex items-center gap-1 rounded-full bg-strava-soft px-2 py-0.5 text-strava font-semibold">
              Ruta
            </span>
            <span className="inline-flex items-center gap-1 rounded-full bg-garmin-soft px-2 py-0.5 text-sky-400 font-semibold">
              MTB
            </span>
            <span className="ml-auto text-slate-500">Garmin · Strava</span>
          </div>
        </div>

        <nav className="flex-1 p-4 space-y-1.5">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            const showBadge = item.id === 'mantenimiento' && criticalCount > 0;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveTab(item.id)}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl font-semibold text-sm transition-all min-h-[48px] ${
                  active
                    ? 'bg-strava text-white shadow-strava-glow'
                    : 'text-slate-300 hover:bg-carbon-800 hover:text-white'
                }`}
              >
                <Icon className="w-5 h-5 shrink-0" />
                <span>{item.label}</span>
                {showBadge && (
                  <span
                    className={`ml-auto inline-flex items-center justify-center min-w-[22px] h-[22px] px-1.5 rounded-full text-xs font-bold ${
                      active ? 'bg-white text-strava' : 'bg-red-500 text-white'
                    }`}
                  >
                    {criticalCount}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        <div className="p-4 border-t border-carbon-600/70">
          <div className="rounded-xl bg-carbon-850 border border-carbon-600/70 p-3.5 text-xs text-slate-400">
            <p className="font-semibold text-slate-200 flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-emerald-400" />
              Datos guardados en local
            </p>
            <p className="mt-1 leading-relaxed">
              PWA lista para instalar en tu celular. Arquitectura OAuth2 preparada para Strava.
            </p>
          </div>
        </div>
      </aside>

      {/* Main content area */}
      <div className="flex-1 flex flex-col md:pl-64 lg:pl-72 min-h-screen">
        {/* Top Mobile / Compact Header */}
        <header className="sticky top-0 z-20 bg-carbon-950/90 backdrop-blur-md border-b border-carbon-600/70 px-4 md:px-8 py-3.5 flex items-center justify-between">
          <div className="flex items-center gap-2.5 md:hidden">
            <div className="w-9 h-9 rounded-lg bg-gradient-to-br from-strava to-garmin flex items-center justify-center">
              <Bike className="w-5 h-5 text-white" />
            </div>
            <div>
              <p className="font-display font-extrabold text-lg leading-none tracking-tight text-white">
                GARAJE <span className="text-strava">CICLISTA</span>
              </p>
              <p className="text-[11px] text-slate-400 leading-tight">{currentNav.label}</p>
            </div>
          </div>

          <div className="hidden md:flex items-center gap-3">
            <h2 className="font-display font-extrabold text-2xl tracking-tight text-white uppercase">
              {currentNav.label}
            </h2>
          </div>

          <div className="flex items-center gap-2">
            {criticalCount > 0 && (
              <button
                type="button"
                onClick={() => setActiveTab('mantenimiento')}
                className="inline-flex items-center gap-1.5 rounded-full bg-red-500/15 border border-red-500/40 px-3 py-1.5 text-xs font-bold text-red-400 hover:bg-red-500/25 transition"
              >
                <AlertTriangle className="w-3.5 h-3.5" />
                <span>
                  {criticalCount} {criticalCount === 1 ? 'alerta' : 'alertas'}
                </span>
              </button>
            )}
            <span className="hidden sm:inline-flex items-center gap-1.5 rounded-full bg-carbon-800 border border-carbon-600 px-3 py-1.5 text-xs font-medium text-slate-300">
              <span
                className={`w-2 h-2 rounded-full ${
                  state.stravaConfig.connected ? 'bg-strava' : 'bg-slate-500'
                }`}
              />
              {state.stravaConfig.connected ? 'Strava conectado' : 'Modo local'}
            </span>
          </div>
        </header>

        {/* Scrollable page content */}
        <main className="flex-1 w-full max-w-6xl mx-auto px-4 md:px-8 pt-5 pb-28 md:pb-10">
          {children}
        </main>
      </div>

      {/* Mobile Bottom Navigation */}
      <nav className="md:hidden fixed bottom-0 inset-x-0 z-30 bg-carbon-900/95 backdrop-blur-lg border-t border-carbon-600/80 pb-safe">
        <div className="grid grid-cols-5 px-1 pt-1">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            const showBadge = item.id === 'mantenimiento' && criticalCount > 0;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveTab(item.id)}
                className={`relative flex flex-col items-center justify-center gap-1 py-2 min-h-[54px] rounded-xl transition-colors ${
                  active ? 'text-strava' : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                <div className="relative">
                  <Icon className="w-5 h-5" />
                  {showBadge && (
                    <span className="absolute -top-1.5 -right-2 min-w-[16px] h-[16px] px-1 rounded-full bg-red-500 text-white text-[10px] font-bold flex items-center justify-center">
                      {criticalCount}
                    </span>
                  )}
                </div>
                <span className={`text-[10px] font-bold tracking-wide ${active ? 'text-strava' : 'text-slate-400'}`}>
                  {item.shortLabel}
                </span>
                {active && (
                  <span className="absolute top-0 left-1/2 -translate-x-1/2 w-8 h-0.5 rounded-full bg-strava" />
                )}
              </button>
            );
          })}
        </div>
      </nav>

      {/* Toast notification */}
      {toast && (
        <div className="fixed bottom-20 md:bottom-6 left-1/2 -translate-x-1/2 z-50 w-[calc(100%-2rem)] max-w-md pointer-events-none">
          <div
            className={`flex items-center gap-2.5 rounded-xl px-4 py-3 text-sm font-semibold shadow-2xl border backdrop-blur-md ${
              toast.tone === 'warning'
                ? 'bg-amber-950/90 border-amber-500/50 text-amber-200'
                : toast.tone === 'info'
                ? 'bg-carbon-800/95 border-garmin/50 text-sky-200'
                : 'bg-emerald-950/90 border-emerald-500/50 text-emerald-200'
            }`}
          >
            {toast.tone === 'warning' ? (
              <AlertTriangle className="w-4 h-4 shrink-0" />
            ) : toast.tone === 'info' ? (
              <Info className="w-4 h-4 shrink-0" />
            ) : (
              <CheckCircle2 className="w-4 h-4 shrink-0" />
            )}
            <span>{toast.message}</span>
          </div>
        </div>
      )}
    </div>
  );
}
