import type { BikeType } from '@/types';

export type TerrainCondition = 'seco' | 'humedo' | 'lodo';
export type ClimateCondition = 'fresco' | 'templado' | 'caluroso' | 'extremo';

export interface TirePressureInput {
  bikeType: BikeType;
  riderWeightKg: number;
  bikeWeightKg: number;
  tireWidth: string; // e.g. '25', '28', '30', '32' for Ruta (mm), or '2.1', '2.25', '2.35', '2.4', '2.6' for MTB (in)
  tubeless: boolean;
  terrain: TerrainCondition;
}

export interface TirePressureResult {
  frontPsi: number;
  rearPsi: number;
  frontBar: number;
  rearBar: number;
  tips: string[];
}

const PSI_TO_BAR = 0.0689476;

export function calculateTirePressure(input: TirePressureInput): TirePressureResult {
  const totalWeight = Math.max(45, input.riderWeightKg + input.bikeWeightKg);
  const tips: string[] = [];

  if (input.bikeType === 'ruta') {
    const widthMm = parseFloat(input.tireWidth) || 28;
    // Reference base around 84 kg total weight, 28mm tire -> ~76 psi rear / ~71 psi front
    const weightFactor = totalWeight / 84;
    const widthFactor = Math.pow(28 / widthMm, 1.35);

    let rear = 76 * weightFactor * widthFactor;
    let front = rear * 0.93;

    if (input.tubeless) {
      rear *= 0.89;
      front *= 0.89;
      tips.push('Tubeless permite bajar ~10-12% de presión mejorando comodidad y rodadura.');
    } else {
      tips.push('Con cámara evitas pellizcos manteniendo al menos 55-65 PSI según el ancho.');
    }

    if (input.terrain === 'humedo') {
      rear -= 4;
      front -= 4;
      tips.push('Asfalto húmedo: reducir 4 PSI aumenta la huella de contacto en frenada.');
    } else if (input.terrain === 'lodo') {
      rear -= 7;
      front -= 7;
      tips.push('Lastre / gravilla o pavé rugoso: baja presión para mayor control y tracción.');
    } else {
      tips.push('Asfalto seco: presión balanceada entre velocidad, comodidad y agarre en curva.');
    }

    const frontPsi = Math.round(Math.min(110, Math.max(42, front)));
    const rearPsi = Math.round(Math.min(115, Math.max(45, rear)));

    return {
      frontPsi,
      rearPsi,
      frontBar: Number((frontPsi * PSI_TO_BAR).toFixed(2)),
      rearBar: Number((rearPsi * PSI_TO_BAR).toFixed(2)),
      tips,
    };
  }

  // MTB (width in inches, e.g. 2.1 - 2.6)
  const widthIn = parseFloat(input.tireWidth) || 2.35;
  const weightFactor = totalWeight / 87;
  const widthFactor = Math.pow(2.35 / widthIn, 1.15);

  let rear = 26 * weightFactor * widthFactor;
  let front = rear * 0.88;

  if (input.tubeless) {
    rear *= 0.87;
    front *= 0.86;
    tips.push('Con tubeless puedes rodar más bajo sin riesgo de llantazos por pellizco.');
  } else {
    rear *= 1.1;
    front *= 1.1;
    tips.push('Con cámara sube ~2-3 PSI para prevenir pinchazos en raíces o piedras.');
  }

  if (input.terrain === 'humedo') {
    rear -= 1.8;
    front -= 2.0;
    tips.push('Terreno húmedo: baja ~2 PSI para morder mejor en raíces y roca mojada.');
  } else if (input.terrain === 'lodo') {
    rear -= 3.2;
    front -= 3.5;
    tips.push('Lodo o lastre suelto: baja presión para maximizar tracción en subidas técnicas.');
  } else {
    tips.push('Terreno seco y compacto: ideal para rodar rápido sin flaneo lateral.');
  }

  const frontPsi = Math.round(Math.min(40, Math.max(15, front)) * 10) / 10;
  const rearPsi = Math.round(Math.min(44, Math.max(17, rear)) * 10) / 10;

  return {
    frontPsi,
    rearPsi,
    frontBar: Number((frontPsi * PSI_TO_BAR).toFixed(2)),
    rearBar: Number((rearPsi * PSI_TO_BAR).toFixed(2)),
    tips,
  };
}

export interface NutritionInput {
  bikeType: BikeType;
  distanceKm: number;
  elevationM: number;
  climate: ClimateCondition;
}

export interface NutritionResult {
  estimatedHours: number;
  waterMl: number;
  bottles750: number;
  carbsPerHourG: number;
  totalCarbsG: number;
  sodiumMg: number;
  gelsEquivalent: number;
  practicalGuide: string[];
}

export function calculateNutrition(input: NutritionInput): NutritionResult {
  const distance = Math.max(5, input.distanceKm);
  const elevation = Math.max(0, input.elevationM);

  // Average speed estimate including climbing penalty
  const baseSpeed = input.bikeType === 'ruta' ? 27 : 15;
  const estimatedHours = Number(
    Math.max(0.5, distance / baseSpeed + elevation / 900).toFixed(1)
  );

  const mlPerHourByClimate: Record<ClimateCondition, number> = {
    fresco: 500,
    templado: 650,
    caluroso: 850,
    extremo: 1050,
  };

  const sodiumPerHourByClimate: Record<ClimateCondition, number> = {
    fresco: 350,
    templado: 500,
    caluroso: 750,
    extremo: 950,
  };

  const mlPerHour = mlPerHourByClimate[input.climate];
  const waterMl = Math.round((mlPerHour * estimatedHours) / 50) * 50;
  const bottles750 = Number((waterMl / 750).toFixed(1));

  // Carbs target scales with duration
  let carbsPerHourG = 35;
  if (estimatedHours >= 3) carbsPerHourG = 75;
  else if (estimatedHours >= 2) carbsPerHourG = 60;
  else if (estimatedHours >= 1.2) carbsPerHourG = 45;

  // Higher intensity for big climbs
  if (elevation >= 1000 && carbsPerHourG < 75) {
    carbsPerHourG += 10;
  }

  const totalCarbsG = Math.round(carbsPerHourG * estimatedHours);
  const sodiumMg = Math.round(sodiumPerHourByClimate[input.climate] * estimatedHours);
  const gelsEquivalent = Math.max(1, Math.round(totalCarbsG / 25));

  const practicalGuide: string[] = [
    `Toma 1 sorbo cada 15 min (~${Math.round(mlPerHour / 4)} ml) para no esperar a sentir sed.`,
    `Lleva aprox. ${Math.ceil(bottles750)} bidones de 750 ml (o planea una recarga a mitad de ruta).`,
    `Objetivo energético: ${carbsPerHourG} g/h. Ejemplo: 1 gel (25 g) o 1 banano + bebida isotónica cada 40-45 min.`,
    input.climate === 'caluroso' || input.climate === 'extremo'
      ? 'Clima exigente: añade 1 pastilla o sobrecito de electrolitos por cada bidón.'
      : 'Combina agua pura en un bidón y sales/carbohidratos en el otro.',
  ];

  return {
    estimatedHours,
    waterMl,
    bottles750,
    carbsPerHourG,
    totalCarbsG,
    sodiumMg,
    gelsEquivalent,
    practicalGuide,
  };
}
