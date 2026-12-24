'use client';

import React, { useEffect, useRef, useState } from 'react';
import dynamic from 'next/dynamic';
import {
  Activity,
  Bike,
  CheckCircle2,
  Clock,
  ExternalLink,
  FileUp,
  KeyRound,
  Link2,
  MapPin,
  Mountain,
  Ruler,
  ShieldCheck,
  Sparkles,
  UploadCloud,
  X,
} from 'lucide-react';
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import type { GpxSummary } from '@/types';
import { useGarage } from '@/context/GarageContext';
import { parseGpxString } from '@/lib/gpxParser';
import { SAMPLE_GPX_XML } from '@/lib/defaultData';
import { buildStravaAuthUrl } from '@/lib/strava';

const GpxMap = dynamic(() => import('./GpxMap'), {
  ssr: false,
  loading: () => (
    <div className="w-full h-[300px] sm:h-[360px] rounded-2xl bg-carbon-900 border border-carbon-600/80 flex items-center justify-center text-slate-400 text-sm animate-pulse">
      Cargando mapa interactivo…
    </div>
  ),
});

export function StravaGpxHub() {
  const { state, importGpxToBike, saveStravaConfig, setActiveTab, showToast } =
    useGarage();

  const [mounted, setMounted] = useState(false);
  const [dragging, setDragging] = useState(false);
  const [parseError, setParseError] = useState<string | null>(null);
  const [gpxSummary, setGpxSummary] = useState<GpxSummary | null>(null);

  // Assignment form
  const [targetBikeId, setTargetBikeId] = useState<string>(
    state.bikes[0]?.id ?? 'bike-ruta'
  );
  const [rideTitle, setRideTitle] = useState('');
  const [rideDate, setRideDate] = useState('');
  const [companions, setCompanions] = useState('');
  const [notes, setNotes] = useState('');
  const [assignedDone, setAssignedDone] = useState(false);

  // Strava OAuth2 modal
  const [showStravaModal, setShowStravaModal] = useState(false);
  const [clientId, setClientId] = useState(state.stravaConfig.clientId);
  const [clientSecret, setClientSecret] = useState(state.stravaConfig.clientSecret);
  const [redirectUri, setRedirectUri] = useState(
    state.stravaConfig.redirectUri || 'http://localhost:3000/api/strava/callback'
  );

  const fileInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    setMounted(true);
  }, []);

  const selectedBike =
    state.bikes.find((b) => b.id === targetBikeId) ?? state.bikes[0];

  function handleParsed(summary: GpxSummary) {
    setGpxSummary(summary);
    setRideTitle(summary.trackName);
    setRideDate(summary.startDate);
    setAssignedDone(false);
    setParseError(null);
  }

  function processFile(file: File) {
    if (!file.name.toLowerCase().endsWith('.gpx') && file.type !== 'application/gpx+xml') {
      setParseError('Por favor selecciona un archivo con extensión .GPX');
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      try {
        const text = String(reader.result || '');
        const summary = parseGpxString(text, file.name);
        handleParsed(summary);
        showToast(`Archivo "${file.name}" analizado con éxito.`);
      } catch (err) {
        setParseError(
          err instanceof Error ? err.message : 'No se pudo leer el archivo GPX.'
        );
      }
    };
    reader.onerror = () => setParseError('Error leyendo el archivo desde el dispositivo.');
    reader.readAsText(file);
  }

  function loadSampleGpx() {
    try {
      const summary = parseGpxString(SAMPLE_GPX_XML, 'mirador-sierra-ejemplo.gpx');
      handleParsed(summary);
      showToast('GPX de ejemplo cargado. ¡Asigna la ruta a tu bici!');
    } catch {
      setParseError('Error cargando el GPX de ejemplo.');
    }
  }

  function handleDrop(e: React.DragEvent<HTMLDivElement>) {
    e.preventDefault();
    setDragging(false);
    const file = e.dataTransfer.files?.[0];
    if (file) processFile(file);
  }

  function handleAssignToBike() {
    if (!gpxSummary || assignedDone) return;
    importGpxToBike(
      selectedBike.id,
      gpxSummary,
      rideTitle,
      rideDate,
      companions,
      notes
    );
    setAssignedDone(true);
  }

  function handleSaveStrava(e: React.FormEvent) {
    e.preventDefault();
    saveStravaConfig({
      clientId: clientId.trim(),
      clientSecret: clientSecret.trim(),
      redirectUri: redirectUri.trim(),
    });
  }

  const oauthPreviewUrl = clientId.trim()
    ? buildStravaAuthUrl(clientId, redirectUri)
    : '';

  return (
    <div className="space-y-5">
      {/* Strava Connection Card */}
      <div className="relative overflow-hidden rounded-2xl border border-strava/40 bg-gradient-to-br from-[#1C1412] via-carbon-850 to-carbon-900 p-5 md:p-6">
        <div className="absolute -top-12 -right-12 w-48 h-48 rounded-full bg-strava/20 blur-3xl pointer-events-none" />
        <div className="relative flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div className="flex items-start gap-3.5">
            <div className="w-12 h-12 rounded-xl bg-strava flex items-center justify-center shadow-strava-glow shrink-0">
              <Activity className="w-6 h-6 text-white" />
            </div>
            <div>
              <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-strava">
                API Strava OAuth2 · Compatible Garmin Connect
              </span>
              <h2 className="font-display font-extrabold text-2xl text-white mt-0.5">
                Sincronización Automática con Strava
              </h2>
              <p className="text-xs sm:text-sm text-slate-300 mt-1 max-w-xl">
                La arquitectura OAuth2 ya está lista en tu app (
                <code className="px-1.5 py-0.5 rounded bg-carbon-800 text-slate-200 font-mono text-[11px]">
                  /api/strava/auth
                </code>{' '}
                y{' '}
                <code className="px-1.5 py-0.5 rounded bg-carbon-800 text-slate-200 font-mono text-[11px]">
                  /callback
                </code>
                ). Vincula tu Client ID y Client Secret para jalar actividades automáticamente.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setShowStravaModal(true)}
            className="btn-primary shrink-0 px-5"
          >
            <Link2 className="w-4 h-4" />
            Conectar con Strava
          </button>
        </div>
      </div>

      {/* GPX Dropzone Card */}
      <div className="sport-card p-5 md:p-6 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div>
            <h3 className="font-display font-extrabold text-2xl text-white flex items-center gap-2">
              <MapPin className="w-5 h-5 text-sky-400" />
              Importador Local de Archivos .GPX
            </h3>
            <p className="text-xs sm:text-sm text-slate-400">
              Exporta cualquier actividad desde Garmin Connect o Strava en formato .GPX y súbela aquí para ver el mapa y sumar km a tus componentes.
            </p>
          </div>
          <button
            type="button"
            onClick={loadSampleGpx}
            className="btn-garmin text-xs sm:text-sm shrink-0"
          >
            <Sparkles className="w-4 h-4" />
            Cargar GPX de ejemplo
          </button>
        </div>

        {/* Drag & Drop Area */}
        <div
          onDragOver={(e) => {
            e.preventDefault();
            setDragging(true);
          }}
          onDragLeave={() => setDragging(false)}
          onDrop={handleDrop}
          onClick={() => fileInputRef.current?.click()}
          className={`cursor-pointer rounded-2xl border-2 border-dashed p-7 sm:p-9 text-center transition-all ${
            dragging
              ? 'border-strava bg-strava-soft scale-[1.01]'
              : 'border-carbon-500 bg-carbon-900/70 hover:border-strava/70 hover:bg-carbon-900'
          }`}
        >
          <input
            ref={fileInputRef}
            type="file"
            accept=".gpx,application/gpx+xml"
            className="hidden"
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (file) processFile(file);
              e.target.value = '';
            }}
          />
          <div className="w-14 h-14 mx-auto rounded-2xl bg-carbon-800 border border-carbon-600 flex items-center justify-center text-strava">
            {dragging ? <UploadCloud className="w-7 h-7" /> : <FileUp className="w-7 h-7" />}
          </div>
          <p className="font-display font-bold text-xl text-white mt-3">
            Arrastra tu archivo .GPX aquí o toca para buscarlo
          </p>
          <p className="text-xs text-slate-400 mt-1">
            Procesamiento 100% local en tu navegador · Privado y ultrarrápido
          </p>
        </div>

        {parseError && (
          <div className="rounded-xl bg-red-500/15 border border-red-500/40 px-4 py-3 text-sm text-red-300 font-medium">
            {parseError}
          </div>
        )}
      </div>

      {/* Parsed GPX Map, Stats, Elevation Profile & Bike Assignment */}
      {gpxSummary && (
        <div className="space-y-4">
          {/* Calculated Stats */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
            <div className="sport-card p-4">
              <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                <Ruler className="w-3.5 h-3.5 text-strava" />
                Distancia
              </p>
              <p className="font-display font-extrabold text-3xl text-white mt-1">
                {gpxSummary.distanceKm}
                <span className="text-sm font-semibold text-slate-400 ml-1">km</span>
              </p>
            </div>
            <div className="sport-card p-4">
              <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                <Mountain className="w-3.5 h-3.5 text-emerald-400" />
                Desnivel +
              </p>
              <p className="font-display font-extrabold text-3xl text-white mt-1">
                +{gpxSummary.elevationGainM}
                <span className="text-sm font-semibold text-slate-400 ml-1">m</span>
              </p>
            </div>
            <div className="sport-card p-4">
              <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                <Mountain className="w-3.5 h-3.5 text-sky-400" />
                Altura máx
              </p>
              <p className="font-display font-extrabold text-3xl text-white mt-1">
                {gpxSummary.maxElevationM}
                <span className="text-sm font-semibold text-slate-400 ml-1">m</span>
              </p>
            </div>
            <div className="sport-card p-4">
              <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                <Clock className="w-3.5 h-3.5 text-amber-400" />
                {gpxSummary.hasTimestamps ? 'Duración' : 'Duración est.'}
              </p>
              <p className="font-display font-extrabold text-3xl text-white mt-1">
                {gpxSummary.durationHours}
                <span className="text-sm font-semibold text-slate-400 ml-1">h</span>
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-5 gap-4">
            {/* Leaflet Interactive Map + Elevation Chart */}
            <div className="lg:col-span-3 space-y-4">
              <div className="sport-card p-4 space-y-3">
                <div className="flex items-center justify-between">
                  <h4 className="font-display font-bold text-lg text-white">
                    Trazado GPS · {gpxSummary.fileName}
                  </h4>
                  <span className="text-xs text-slate-400">
                    {gpxSummary.points.length} puntos
                  </span>
                </div>
                <GpxMap points={gpxSummary.points} bikeType={selectedBike.type} />
              </div>

              <div className="sport-card p-4">
                <h4 className="font-display font-bold text-lg text-white mb-2">
                  Perfil de elevación (m)
                </h4>
                <div className="h-44 w-full">
                  {mounted ? (
                    <ResponsiveContainer width="100%" height="100%">
                      <AreaChart data={gpxSummary.elevationProfile}>
                        <defs>
                          <linearGradient id="eleGrad" x1="0" y1="0" x2="0" y2="1">
                            <stop
                              offset="5%"
                              stopColor={selectedBike.type === 'ruta' ? '#FC4C02' : '#007CC3'}
                              stopOpacity={0.45}
                            />
                            <stop
                              offset="95%"
                              stopColor={selectedBike.type === 'ruta' ? '#FC4C02' : '#007CC3'}
                              stopOpacity={0.0}
                            />
                          </linearGradient>
                        </defs>
                        <CartesianGrid strokeDasharray="3 3" stroke="#222A36" vertical={false} />
                        <XAxis
                          dataKey="km"
                          stroke="#94A3B8"
                          fontSize={11}
                          tickLine={false}
                          axisLine={false}
                          unit=" km"
                        />
                        <YAxis
                          stroke="#94A3B8"
                          fontSize={11}
                          tickLine={false}
                          axisLine={false}
                          domain={['dataMin - 20', 'dataMax + 20']}
                          width={46}
                        />
                        <Tooltip
                          contentStyle={{
                            backgroundColor: '#14181F',
                            border: '1px solid #27303F',
                            borderRadius: '12px',
                            fontSize: '12px',
                            color: '#F8FAFC',
                          }}
                        />
                        <Area
                          type="monotone"
                          dataKey="ele"
                          name="Altitud (m)"
                          stroke={selectedBike.type === 'ruta' ? '#FC4C02' : '#007CC3'}
                          strokeWidth={2.5}
                          fill="url(#eleGrad)"
                        />
                      </AreaChart>
                    </ResponsiveContainer>
                  ) : null}
                </div>
              </div>
            </div>

            {/* Assignment Panel */}
            <div className="lg:col-span-2 sport-card p-5 space-y-4 flex flex-col justify-between">
              <div className="space-y-3.5">
                <h4 className="font-display font-extrabold text-xl text-white">
                  Asignar a tu bicicleta
                </h4>
                <p className="text-xs text-slate-400">
                  Al confirmar, se sumarán <strong className="text-white">+{gpxSummary.distanceKm} km</strong> y{' '}
                  <strong className="text-white">+{gpxSummary.durationHours} h</strong> a la bici elegida y a todos sus componentes, y se guardará en tu diario.
                </p>

                <div className="grid grid-cols-2 gap-2.5">
                  {state.bikes.map((bike) => {
                    const active = bike.id === targetBikeId;
                    const isRuta = bike.type === 'ruta';
                    return (
                      <button
                        key={bike.id}
                        type="button"
                        onClick={() => setTargetBikeId(bike.id)}
                        className={`rounded-xl border p-3 text-left transition min-h-[64px] ${
                          active
                            ? isRuta
                              ? 'bg-strava-soft border-strava text-white'
                              : 'bg-garmin-soft border-garmin text-white'
                            : 'bg-carbon-900 border-carbon-600 text-slate-400 hover:text-white'
                        }`}
                      >
                        <div className="flex items-center gap-1.5 text-[10px] font-extrabold uppercase">
                          <Bike className="w-3.5 h-3.5" />
                          {isRuta ? 'Ruta' : 'MTB'}
                        </div>
                        <p className="font-display font-bold text-base leading-tight mt-1 truncate">
                          {bike.name}
                        </p>
                      </button>
                    );
                  })}
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">
                    Nombre de la rodada
                  </label>
                  <input
                    className="field-input"
                    value={rideTitle}
                    onChange={(e) => setRideTitle(e.target.value)}
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">
                    Fecha
                  </label>
                  <input
                    type="date"
                    className="field-input"
                    value={rideDate}
                    onChange={(e) => setRideDate(e.target.value)}
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">
                    Compañeros (opcional)
                  </label>
                  <input
                    className="field-input"
                    placeholder="Ej: Carlos y Sebastián"
                    value={companions}
                    onChange={(e) => setCompanions(e.target.value)}
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">
                    Notas (opcional)
                  </label>
                  <textarea
                    className="field-input min-h-[76px]"
                    placeholder="Paradas de café, tramos técnicos, sensaciones..."
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                  />
                </div>
              </div>

              {assignedDone ? (
                <div className="space-y-2.5">
                  <div className="rounded-xl bg-emerald-500/15 border border-emerald-500/40 p-3 text-sm text-emerald-300 font-semibold flex items-center gap-2">
                    <CheckCircle2 className="w-5 h-5 shrink-0" />
                    <span>¡Km sumados a {selectedBike.name}!</span>
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => setActiveTab('mantenimiento')}
                      className="btn-ghost text-xs"
                    >
                      Ver desgaste
                    </button>
                    <button
                      type="button"
                      onClick={() => setActiveTab('diario')}
                      className="btn-primary text-xs"
                    >
                      Ir al diario
                    </button>
                  </div>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={handleAssignToBike}
                  className={
                    selectedBike.type === 'ruta'
                      ? 'btn-primary w-full'
                      : 'btn-garmin w-full'
                  }
                >
                  <CheckCircle2 className="w-4 h-4" />
                  Asignar a {selectedBike.type === 'ruta' ? 'Ruta' : 'MTB'} (+
                  {gpxSummary.distanceKm} km)
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Strava OAuth2 Setup Modal */}
      {showStravaModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
          <div className="w-full max-w-lg max-h-[90vh] overflow-y-auto rounded-2xl bg-carbon-850 border border-carbon-600 p-5 md:p-6 shadow-2xl space-y-4">
            <div className="flex items-start justify-between gap-3">
              <div>
                <span className="text-[11px] font-bold uppercase tracking-widest text-strava">
                  Configuración OAuth2
                </span>
                <h3 className="font-display font-extrabold text-2xl text-white">
                  Conectar API de Strava
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setShowStravaModal(false)}
                className="p-2 rounded-lg text-slate-400 hover:bg-carbon-700 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="rounded-xl bg-carbon-900 border border-carbon-600/70 p-4 space-y-2.5 text-xs sm:text-sm text-slate-300">
              <p className="font-bold text-white flex items-center gap-1.5">
                <KeyRound className="w-4 h-4 text-strava" />
                Pasos para vincular tus actividades:
              </p>
              <ol className="list-decimal list-inside space-y-1.5 text-slate-300">
                <li>
                  Entra a{' '}
                  <a
                    href="https://www.strava.com/settings/api"
                    target="_blank"
                    rel="noreferrer"
                    className="text-strava hover:underline inline-flex items-center gap-1 font-semibold"
                  >
                    strava.com/settings/api
                    <ExternalLink className="w-3 h-3" />
                  </a>{' '}
                  y crea una aplicación gratuita.
                </li>
                <li>
                  En <strong>Authorization Callback Domain</strong> escribe tu dominio (ej.{' '}
                  <code className="px-1.5 py-0.5 rounded bg-carbon-800 text-sky-300">
                    localhost
                  </code>{' '}
                  en pruebas).
                </li>
                <li>
                  Copia tu <strong>Client ID</strong> y <strong>Client Secret</strong> y colócalos en{' '}
                  <code className="px-1.5 py-0.5 rounded bg-carbon-800 text-amber-300">
                    .env.local
                  </code>{' '}
                  (revisa <code className="text-slate-200">.env.example</code>) para activar el flujo seguro del servidor.
                </li>
              </ol>
              <p className="text-[11px] text-slate-400 flex items-center gap-1.5 pt-1">
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                Por seguridad, nunca expongas tu Client Secret en el frontend público.
              </p>
            </div>

            <form onSubmit={handleSaveStrava} className="space-y-3">
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">
                  Client ID (vista previa local)
                </label>
                <input
                  className="field-input"
                  placeholder="Ej: 123456"
                  value={clientId}
                  onChange={(e) => setClientId(e.target.value)}
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">
                  Client Secret (referencia local / usar en .env.local)
                </label>
                <input
                  className="field-input"
                  type="password"
                  placeholder="••••••••••••••••"
                  value={clientSecret}
                  onChange={(e) => setClientSecret(e.target.value)}
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">
                  Redirect URI
                </label>
                <input
                  className="field-input text-xs"
                  value={redirectUri}
                  onChange={(e) => setRedirectUri(e.target.value)}
                />
              </div>

              {oauthPreviewUrl && (
                <div className="rounded-xl bg-carbon-900 border border-carbon-600 p-3">
                  <p className="text-[11px] font-bold text-slate-400 mb-1">
                    URL OAuth2 generada:
                  </p>
                  <p className="text-[11px] text-sky-300 break-all font-mono">
                    {oauthPreviewUrl}
                  </p>
                </div>
              )}

              <div className="flex flex-col sm:flex-row gap-2.5 pt-2">
                <button type="submit" className="btn-ghost flex-1">
                  Guardar en localStorage
                </button>
                <a
                  href="/api/strava/auth"
                  target="_blank"
                  rel="noreferrer"
                  className="btn-primary flex-1 text-center"
                >
                  Probar flujo OAuth2
                  <ExternalLink className="w-4 h-4" />
                </a>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
