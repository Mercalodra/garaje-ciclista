'use client';

import React, { useState } from 'react';
import {
  Check,
  Copy,
  Download,
  MessageCircle,
  Users,
  X,
} from 'lucide-react';
import type { Bike, RideEntry } from '@/types';
import {
  buildWhatsAppText,
  formatShortDateEs,
  renderRideCardToPngDataUrl,
} from '@/lib/whatsappCard';
import { useGarage } from '@/context/GarageContext';

interface WhatsAppCardModalProps {
  ride: RideEntry;
  bike?: Bike;
  onClose: () => void;
}

export function WhatsAppCardModal({
  ride,
  bike,
  onClose,
}: WhatsAppCardModalProps) {
  const { showToast } = useGarage();
  const [copied, setCopied] = useState(false);

  const isRuta = ride.bikeType === 'ruta';
  const shareText = buildWhatsAppText(ride, bike);
  const whatsappUrl = `https://wa.me/?text=${encodeURIComponent(shareText)}`;
  const avgSpeed =
    ride.durationHours > 0
      ? (ride.distanceKm / ride.durationHours).toFixed(1)
      : '—';

  async function handleCopyText() {
    try {
      await navigator.clipboard.writeText(shareText);
      setCopied(true);
      showToast('Texto copiado para pegar en WhatsApp.');
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      showToast('No se pudo copiar automáticamente.', 'warning');
    }
  }

  function handleDownloadPng() {
    try {
      const dataUrl = renderRideCardToPngDataUrl(ride, bike);
      if (!dataUrl) return;
      const link = document.createElement('a');
      link.href = dataUrl;
      link.download = `garaje-ciclista-${ride.date}-${ride.bikeType}.png`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      showToast('Tarjeta PNG descargada. ¡Lista para enviar!');
    } catch {
      showToast('No se pudo generar la imagen PNG.', 'warning');
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
      <div className="w-full max-w-md max-h-[92vh] overflow-y-auto rounded-2xl bg-carbon-850 border border-carbon-600 p-4 sm:p-5 shadow-2xl space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="font-display font-extrabold text-2xl text-white">
            Tarjeta para WhatsApp
          </h3>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-lg text-slate-400 hover:bg-carbon-700 hover:text-white"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Visual Shareable Card Preview */}
        <div className="relative overflow-hidden rounded-2xl border border-carbon-600 bg-gradient-to-br from-[#0B0D10] via-[#131822] to-[#0B0D10] p-5 shadow-xl">
          <div
            className={`absolute top-0 inset-x-0 h-1.5 ${
              isRuta
                ? 'bg-gradient-to-r from-strava to-garmin'
                : 'bg-gradient-to-r from-garmin to-strava'
            }`}
          />
          <div
            className={`absolute -top-12 -right-12 w-36 h-36 rounded-full blur-2xl pointer-events-none ${
              isRuta ? 'bg-strava/25' : 'bg-garmin/25'
            }`}
          />

          <div className="relative space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-extrabold tracking-[0.22em] text-slate-400 uppercase">
                Garaje Ciclista
              </span>
              <span
                className={`rounded-full px-2.5 py-0.5 text-[10px] font-extrabold uppercase tracking-wider text-white ${
                  isRuta ? 'bg-strava' : 'bg-garmin'
                }`}
              >
                {isRuta ? 'Ruta' : 'MTB'}
              </span>
            </div>

            <div>
              <p
                className={`text-xs font-bold uppercase tracking-wider ${
                  isRuta ? 'text-strava' : 'text-sky-400'
                }`}
              >
                {formatShortDateEs(ride.date)}
              </p>
              <h4 className="font-display font-extrabold text-3xl text-white leading-tight mt-0.5">
                {ride.title}
              </h4>
              {bike && (
                <p className="text-xs text-slate-300 mt-1">
                  {bike.name} · {bike.model}
                </p>
              )}
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              <div className="rounded-xl bg-carbon-850/90 border border-carbon-600/80 p-3">
                <p className="text-[10px] font-bold uppercase text-slate-400">Distancia</p>
                <p className="font-display font-extrabold text-2xl text-white">
                  {ride.distanceKm.toFixed(1)}{' '}
                  <span className="text-xs text-slate-400 font-semibold">km</span>
                </p>
              </div>
              <div className="rounded-xl bg-carbon-850/90 border border-carbon-600/80 p-3">
                <p className="text-[10px] font-bold uppercase text-slate-400">Desnivel</p>
                <p
                  className={`font-display font-extrabold text-2xl ${
                    isRuta ? 'text-strava' : 'text-sky-400'
                  }`}
                >
                  +{ride.elevationM}{' '}
                  <span className="text-xs text-slate-400 font-semibold">m</span>
                </p>
              </div>
              <div className="rounded-xl bg-carbon-850/90 border border-carbon-600/80 p-3">
                <p className="text-[10px] font-bold uppercase text-slate-400">Tiempo</p>
                <p className="font-display font-extrabold text-2xl text-white">
                  {ride.durationHours.toFixed(1)}{' '}
                  <span className="text-xs text-slate-400 font-semibold">h</span>
                </p>
              </div>
              <div className="rounded-xl bg-carbon-850/90 border border-carbon-600/80 p-3">
                <p className="text-[10px] font-bold uppercase text-slate-400">Vel. Media</p>
                <p className="font-display font-extrabold text-2xl text-white">
                  {avgSpeed}{' '}
                  <span className="text-xs text-slate-400 font-semibold">km/h</span>
                </p>
              </div>
            </div>

            {ride.companions.trim() && (
              <div className="flex items-center gap-2 text-xs text-slate-300">
                <Users className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                <span>{ride.companions}</span>
              </div>
            )}

            {ride.notes.trim() && (
              <p className="text-xs text-slate-400 italic leading-relaxed border-t border-carbon-600/60 pt-2.5">
                &ldquo;{ride.notes}&rdquo;
              </p>
            )}
          </div>
        </div>

        {/* Share actions */}
        <div className="space-y-2.5">
          <button
            type="button"
            onClick={handleDownloadPng}
            className="btn-primary w-full"
          >
            <Download className="w-4 h-4" />
            Descargar Tarjeta (PNG)
          </button>

          <div className="grid grid-cols-2 gap-2.5">
            <button
              type="button"
              onClick={handleCopyText}
              className="btn-ghost text-sm"
            >
              {copied ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4" />}
              {copied ? 'Copiado' : 'Copiar texto'}
            </button>

            <a
              href={whatsappUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-semibold text-sm min-h-[44px] px-4 transition"
            >
              <MessageCircle className="w-4 h-4" />
              WhatsApp
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}
