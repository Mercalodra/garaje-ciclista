import type { Bike, RideEntry } from '@/types';

export function formatShortDateEs(isoDate: string): string {
  try {
    const [y, m, d] = isoDate.split('-').map(Number);
    const date = new Date(y, m - 1, d);
    return date.toLocaleDateString('es-ES', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    });
  } catch {
    return isoDate;
  }
}

export function buildWhatsAppText(ride: RideEntry, bike?: Bike): string {
  const modality = ride.bikeType === 'ruta' ? 'Ruta' : 'MTB';
  const bikeLabel = bike ? `${bike.name} (${bike.model})` : modality;
  const lines = [
    `*${ride.title}*`,
    `${formatShortDateEs(ride.date)} · ${modality}`,
    ``,
    `Bici: ${bikeLabel}`,
    `Distancia: ${ride.distanceKm.toFixed(1)} km`,
    `Desnivel: +${ride.elevationM} m`,
    `Tiempo: ${ride.durationHours.toFixed(1)} h`,
  ];

  if (ride.companions.trim()) {
    lines.push(`Compañeros: ${ride.companions.trim()}`);
  }
  if (ride.notes.trim()) {
    lines.push(``, `Notas: ${ride.notes.trim()}`);
  }

  lines.push(``, `Registrado en Garaje Ciclista`);
  return lines.join('\n');
}

function wrapText(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number,
  maxLines = 4
): string[] {
  const words = text.split(/\s+/);
  const lines: string[] = [];
  let current = '';

  for (const word of words) {
    const test = current ? `${current} ${word}` : word;
    if (ctx.measureText(test).width > maxWidth && current) {
      lines.push(current);
      current = word;
      if (lines.length === maxLines - 1) break;
    } else {
      current = test;
    }
  }
  if (current) lines.push(current);
  if (lines.length === maxLines && words.length > lines.join(' ').split(/\s+/).length) {
    lines[maxLines - 1] = lines[maxLines - 1].replace(/\.*$/, '') + '…';
  }
  return lines;
}

function roundRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}

export function renderRideCardToPngDataUrl(ride: RideEntry, bike?: Bike): string {
  const W = 1080;
  const H = 1350;
  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d');
  if (!ctx) return '';

  const accent = ride.bikeType === 'ruta' ? '#FC4C02' : '#007CC3';
  const secondary = ride.bikeType === 'ruta' ? '#007CC3' : '#FC4C02';

  // Background gradient
  const bg = ctx.createLinearGradient(0, 0, W, H);
  bg.addColorStop(0, '#0B0D10');
  bg.addColorStop(0.55, '#12161E');
  bg.addColorStop(1, '#090B0E');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, W, H);

  // Subtle decorative glow orbs
  const glow1 = ctx.createRadialGradient(180, 180, 40, 180, 180, 520);
  glow1.addColorStop(0, ride.bikeType === 'ruta' ? 'rgba(252,76,2,0.28)' : 'rgba(0,124,195,0.28)');
  glow1.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = glow1;
  ctx.fillRect(0, 0, W, H);

  const glow2 = ctx.createRadialGradient(920, 1180, 40, 920, 1180, 480);
  glow2.addColorStop(0, ride.bikeType === 'ruta' ? 'rgba(0,124,195,0.20)' : 'rgba(252,76,2,0.18)');
  glow2.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = glow2;
  ctx.fillRect(0, 0, W, H);

  // Top accent bar
  const barGrad = ctx.createLinearGradient(0, 0, W, 0);
  barGrad.addColorStop(0, accent);
  barGrad.addColorStop(1, secondary);
  ctx.fillStyle = barGrad;
  ctx.fillRect(0, 0, W, 16);

  // Outer subtle frame
  roundRect(ctx, 56, 68, W - 112, H - 136, 40);
  ctx.fillStyle = 'rgba(20, 24, 31, 0.85)';
  ctx.fill();
  ctx.lineWidth = 3;
  ctx.strokeStyle = '#27303F';
  ctx.stroke();

  // Brand header
  ctx.fillStyle = '#94A3B8';
  ctx.font = '700 28px system-ui, sans-serif';
  ctx.fillText('GARAJE CICLISTA', 112, 152);

  // Modality badge
  const badgeText = ride.bikeType === 'ruta' ? 'RUTA' : 'MTB';
  roundRect(ctx, W - 268, 112, 156, 58, 29);
  ctx.fillStyle = accent;
  ctx.fill();
  ctx.fillStyle = '#FFFFFF';
  ctx.font = '800 28px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(badgeText, W - 190, 151);
  ctx.textAlign = 'left';

  // Date
  ctx.fillStyle = accent;
  ctx.font = '600 32px system-ui, sans-serif';
  ctx.fillText(formatShortDateEs(ride.date).toUpperCase(), 112, 232);

  // Title
  ctx.fillStyle = '#F8FAFC';
  ctx.font = '800 72px system-ui, sans-serif';
  const titleLines = wrapText(ctx, ride.title, W - 224, 2);
  let y = 320;
  for (const line of titleLines) {
    ctx.fillText(line, 112, y);
    y += 84;
  }

  // Bike info
  ctx.fillStyle = '#CBD5E1';
  ctx.font = '500 32px system-ui, sans-serif';
  const bikeSubtitle = bike ? `${bike.name} · ${bike.model}` : badgeText;
  ctx.fillText(bikeSubtitle, 112, y + 10);

  // Stats grid
  const statsY = 540;
  const cardW = (W - 224 - 36) / 2;
  const stats = [
    { label: 'DISTANCIA', value: `${ride.distanceKm.toFixed(1)}`, unit: 'km', color: '#F8FAFC' },
    { label: 'DESNIVEL', value: `+${ride.elevationM}`, unit: 'm', color: accent },
    { label: 'TIEMPO', value: `${ride.durationHours.toFixed(1)}`, unit: 'h', color: '#F8FAFC' },
    {
      label: 'VEL. MEDIA',
      value: ride.durationHours > 0 ? `${(ride.distanceKm / ride.durationHours).toFixed(1)}` : '—',
      unit: 'km/h',
      color: secondary,
    },
  ];

  stats.forEach((st, idx) => {
    const col = idx % 2;
    const row = Math.floor(idx / 2);
    const sx = 112 + col * (cardW + 36);
    const sy = statsY + row * 196;

    roundRect(ctx, sx, sy, cardW, 166, 26);
    ctx.fillStyle = '#191F28';
    ctx.fill();
    ctx.lineWidth = 2;
    ctx.strokeStyle = '#2A3446';
    ctx.stroke();

    ctx.fillStyle = '#94A3B8';
    ctx.font = '700 24px system-ui, sans-serif';
    ctx.fillText(st.label, sx + 34, sy + 52);

    ctx.fillStyle = st.color;
    ctx.font = '800 72px system-ui, sans-serif';
    ctx.fillText(st.value, sx + 34, sy + 128);
    const valueWidth = ctx.measureText(st.value).width;

    ctx.fillStyle = '#94A3B8';
    ctx.font = '600 32px system-ui, sans-serif';
    ctx.fillText(st.unit, sx + 48 + valueWidth, sy + 126);
  });

  // Companions
  let infoY = 980;
  if (ride.companions.trim()) {
    ctx.fillStyle = '#94A3B8';
    ctx.font = '700 24px system-ui, sans-serif';
    ctx.fillText('CON QUIÉN RODÉ', 112, infoY);
    ctx.fillStyle = '#F1F5F9';
    ctx.font = '600 34px system-ui, sans-serif';
    ctx.fillText(wrapText(ctx, ride.companions.trim(), W - 224, 1)[0] || '', 112, infoY + 46);
    infoY += 96;
  }

  // Notes
  if (ride.notes.trim()) {
    ctx.fillStyle = '#94A3B8';
    ctx.font = '700 24px system-ui, sans-serif';
    ctx.fillText('NOTAS DE LA SALIDA', 112, infoY);
    ctx.fillStyle = '#CBD5E1';
    ctx.font = '400 30px system-ui, sans-serif';
    const noteLines = wrapText(ctx, ride.notes.trim(), W - 224, 3);
    let ny = infoY + 44;
    for (const nl of noteLines) {
      ctx.fillText(nl, 112, ny);
      ny += 42;
    }
  }

  // Footer divider
  ctx.strokeStyle = '#27303F';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(112, H - 150);
  ctx.lineTo(W - 112, H - 150);
  ctx.stroke();

  ctx.fillStyle = '#64748B';
  ctx.font = '600 26px system-ui, sans-serif';
  ctx.fillText('Listo para compartir en WhatsApp · Ruta & MTB', 112, H - 102);

  return canvas.toDataURL('image/png');
}
