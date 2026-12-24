import type { GarageState } from '@/types';

export const DEFAULT_GARAGE_STATE: GarageState = {
  riderWeightKg: 76,
  bikes: [
    {
      id: 'bike-ruta',
      type: 'ruta',
      name: 'La Flecha Naranja',
      model: 'Specialized Tarmac SL7 Comp',
      tireSize: '700x28c',
      totalKm: 3420,
      totalHours: 118.5,
      weightKg: 7.9,
      components: [
        {
          id: 'ruta-cadena',
          name: 'Cadena',
          category: 'transmision',
          unit: 'km',
          currentWear: 2240,
          maxWear: 3000,
          lastServiceDate: '2026-08-14',
          notes: 'Shimano Ultegra 12v · lubricante cera',
        },
        {
          id: 'ruta-pastillas',
          name: 'Pastillas de freno',
          category: 'frenos',
          unit: 'km',
          currentWear: 3120,
          maxWear: 4000,
          lastServiceDate: '2026-06-02',
          notes: 'Resina L05A con disipador',
        },
        {
          id: 'ruta-llantas',
          name: 'Llantas',
          category: 'ruedas',
          unit: 'km',
          currentWear: 4120,
          maxWear: 4500,
          lastServiceDate: '2026-03-18',
          notes: 'Continental GP5000 S TR 700x28c',
        },
        {
          id: 'ruta-cables',
          name: 'Cables / Cambios',
          category: 'cables',
          unit: 'km',
          currentWear: 3420,
          maxWear: 6000,
          lastServiceDate: '2026-04-10',
          notes: 'Ajuste de indexado y fundas',
        },
      ],
    },
    {
      id: 'bike-mtb',
      type: 'mtb',
      name: 'Bestia de Montaña',
      model: 'Trek Supercaliber 9.8 GX',
      tireSize: '29x2.35"',
      totalKm: 1890,
      totalHours: 96.0,
      weightKg: 10.6,
      components: [
        {
          id: 'mtb-cadena',
          name: 'Cadena',
          category: 'transmision',
          unit: 'km',
          currentWear: 1180,
          maxWear: 1500,
          lastServiceDate: '2026-07-22',
          notes: 'SRAM GX Eagle 12v',
        },
        {
          id: 'mtb-pastillas',
          name: 'Pastillas de freno',
          category: 'frenos',
          unit: 'km',
          currentWear: 1460,
          maxWear: 1600,
          lastServiceDate: '2026-05-19',
          notes: 'Metálicas para bajadas húmedas',
        },
        {
          id: 'mtb-llantas',
          name: 'Llantas',
          category: 'ruedas',
          unit: 'km',
          currentWear: 1890,
          maxWear: 2500,
          lastServiceDate: '2026-02-28',
          notes: 'Maxxis Rekon Race 2.35 EXO',
        },
        {
          id: 'mtb-cables',
          name: 'Cables / Cambios',
          category: 'cables',
          unit: 'km',
          currentWear: 1590,
          maxWear: 3000,
          lastServiceDate: '2026-04-05',
          notes: 'Revisar tensión del desviador trasero',
        },
        {
          id: 'mtb-tubeless',
          name: 'Líquido tubeless',
          category: 'tubeless',
          unit: 'km',
          currentWear: 1060,
          maxWear: 1200,
          lastServiceDate: '2026-09-01',
          notes: 'Recarga de 90 ml por rueda cada 3 meses o 1200 km',
        },
        {
          id: 'mtb-suspension',
          name: 'Servicio de suspensión',
          category: 'suspension',
          unit: 'horas',
          currentWear: 46,
          maxWear: 50,
          lastServiceDate: '2026-06-25',
          notes: 'Fox 32 Step-Cast + IsoStrut · retenes y aceite',
        },
      ],
    },
  ],
  maintenanceHistory: [
    {
      id: 'hist-1',
      bikeId: 'bike-mtb',
      bikeName: 'Bestia de Montaña',
      bikeType: 'mtb',
      componentId: 'mtb-tubeless',
      componentName: 'Líquido tubeless',
      date: '2026-09-01',
      odometerKm: 830,
      note: 'Se repuso sellante en ambas ruedas y se revisaron válvulas.',
    },
    {
      id: 'hist-2',
      bikeId: 'bike-ruta',
      bikeName: 'La Flecha Naranja',
      bikeType: 'ruta',
      componentId: 'ruta-cadena',
      componentName: 'Cadena',
      date: '2026-08-14',
      odometerKm: 1180,
      note: 'Cadena nueva encerada con eslabón rápido.',
    },
    {
      id: 'hist-3',
      bikeId: 'bike-mtb',
      bikeName: 'Bestia de Montaña',
      bikeType: 'mtb',
      componentId: 'mtb-cadena',
      componentName: 'Cadena',
      date: '2026-07-22',
      odometerKm: 710,
      note: 'Cambio preventivo al marcar 0.5% de elongación.',
    },
  ],
  rides: [
    {
      id: 'ride-1',
      title: 'Subida al Alto de Patios',
      date: '2026-12-20',
      bikeId: 'bike-ruta',
      bikeType: 'ruta',
      distanceKm: 64.5,
      elevationM: 1240,
      durationHours: 2.6,
      companions: 'Carlos, Andrés y Diego',
      notes: 'Parada obligatoria por café y almojábana en la cima. Ritmo alegre en el primer puerto y bajada rápida con viento a favor.',
      source: 'strava',
    },
    {
      id: 'ride-2',
      title: 'Travesía Senderos del Bosque',
      date: '2026-12-13',
      bikeId: 'bike-mtb',
      bikeType: 'mtb',
      distanceKm: 38.2,
      elevationM: 980,
      durationHours: 2.8,
      companions: 'Sebastián y Mario',
      notes: 'Mucho lodo en el tramo de raíces del km 18. Bajamos presión a 20 PSI adelante y el agarre mejoró muchísimo.',
      source: 'gpx',
      gpxFileName: 'senderos-bosque.gpx',
    },
    {
      id: 'ride-3',
      title: 'Rodada Dominical de Café',
      date: '2026-12-06',
      bikeId: 'bike-ruta',
      bikeType: 'ruta',
      distanceKm: 92.0,
      elevationM: 860,
      durationHours: 3.2,
      companions: 'Grupo Madrugadores (7 ciclistas)',
      notes: 'Excelente relevo en el plano. Desayuno en el pueblo en el km 55, empanadas espectaculares.',
      source: 'manual',
    },
    {
      id: 'ride-4',
      title: 'Circuito XC El Mirador',
      date: '2026-11-28',
      bikeId: 'bike-mtb',
      bikeType: 'mtb',
      distanceKm: 29.4,
      elevationM: 760,
      durationHours: 2.1,
      companions: 'Luis y Mateo',
      notes: 'Repechos duros al final. Vista increíble en el mirador; llevar dos bidones porque no hay agua en el camino.',
      source: 'manual',
    },
  ],
  stravaConfig: {
    clientId: '',
    clientSecret: '',
    redirectUri: 'http://localhost:3000/api/strava/callback',
    connected: false,
  },
};

// GPX de ejemplo realista (~28.4 km, ~510 m desnivel positivo)
export const SAMPLE_GPX_XML = `<?xml version="1.0" encoding="UTF-8"?>
<gpx version="1.1" creator="Garaje Ciclista" xmlns="http://www.topografix.com/GPX/1/1">
  <metadata>
    <name>Circuito Mirador de la Sierra (Ejemplo)</name>
    <time>2026-12-22T06:30:00Z</time>
  </metadata>
  <trk>
    <name>Circuito Mirador de la Sierra</name>
    <type>cycling</type>
    <trkseg>
      <trkpt lat="4.6510" lon="-74.0550"><ele>2580</ele><time>2026-12-22T06:30:00Z</time></trkpt>
      <trkpt lat="4.6585" lon="-74.0510"><ele>2615</ele><time>2026-12-22T06:36:00Z</time></trkpt>
      <trkpt lat="4.6660" lon="-74.0455"><ele>2658</ele><time>2026-12-22T06:43:00Z</time></trkpt>
      <trkpt lat="4.6730" lon="-74.0385"><ele>2710</ele><time>2026-12-22T06:51:00Z</time></trkpt>
      <trkpt lat="4.6805" lon="-74.0310"><ele>2775</ele><time>2026-12-22T07:01:00Z</time></trkpt>
      <trkpt lat="4.6870" lon="-74.0225"><ele>2842</ele><time>2026-12-22T07:12:00Z</time></trkpt>
      <trkpt lat="4.6925" lon="-74.0140"><ele>2915</ele><time>2026-12-22T07:24:00Z</time></trkpt>
      <trkpt lat="4.6990" lon="-74.0085"><ele>2988</ele><time>2026-12-22T07:36:00Z</time></trkpt>
      <trkpt lat="4.7060" lon="-74.0060"><ele>3035</ele><time>2026-12-22T07:45:00Z</time></trkpt>
      <trkpt lat="4.7130" lon="-74.0110"><ele>3012</ele><time>2026-12-22T07:50:00Z</time></trkpt>
      <trkpt lat="4.7195" lon="-74.0195"><ele>2965</ele><time>2026-12-22T07:55:00Z</time></trkpt>
      <trkpt lat="4.7240" lon="-74.0290"><ele>2910</ele><time>2026-12-22T08:00:00Z</time></trkpt>
      <trkpt lat="4.7210" lon="-74.0410"><ele>2955</ele><time>2026-12-22T08:07:00Z</time></trkpt>
      <trkpt lat="4.7145" lon="-74.0525"><ele>2990</ele><time>2026-12-22T08:14:00Z</time></trkpt>
      <trkpt lat="4.7055" lon="-74.0600"><ele>2925</ele><time>2026-12-22T08:21:00Z</time></trkpt>
      <trkpt lat="4.6950" lon="-74.0645"><ele>2850</ele><time>2026-12-22T08:27:00Z</time></trkpt>
      <trkpt lat="4.6840" lon="-74.0660"><ele>2780</ele><time>2026-12-22T08:33:00Z</time></trkpt>
      <trkpt lat="4.6730" lon="-74.0645"><ele>2705</ele><time>2026-12-22T08:39:00Z</time></trkpt>
      <trkpt lat="4.6635" lon="-74.0620"><ele>2645</ele><time>2026-12-22T08:44:00Z</time></trkpt>
      <trkpt lat="4.6560" lon="-74.0585"><ele>2602</ele><time>2026-12-22T08:48:00Z</time></trkpt>
      <trkpt lat="4.6510" lon="-74.0550"><ele>2580</ele><time>2026-12-22T08:52:00Z</time></trkpt>
    </trkseg>
  </trk>
</gpx>`;
