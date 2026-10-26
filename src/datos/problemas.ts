import type { Problema } from '../tipos/dominio';

export const PROBLEMAS: readonly Problema[] = [
  {
    id: 'early_blight',
    name: 'Early Blight',
    symptoms: ['brown_spots', 'yellowing', 'wilting'],
    cropIds: ['tomato', 'potato', 'pepper'],
    severity: 'high',
    actions: [
      'Elimina las hojas afectadas de inmediato.',
      'Aplica fungicida de cobre.',
      'Riega en la base, mantén el follaje seco.',
    ],
  },
  {
    id: 'late_blight',
    name: 'Late Blight',
    symptoms: ['black_spots', 'wilting', 'rot'],
    cropIds: ['tomato', 'potato'],
    severity: 'high',
    actions: [
      'Elimina y destruye las plantas infectadas (no las compostes).',
      'Mejora la circulación de aire.',
      'Aplica fungicida de forma preventiva en las plantas sanas.',
    ],
  },
  {
    id: 'powdery_mildew',
    name: 'Powdery Mildew',
    symptoms: ['white_powder', 'curling'],
    cropIds: ['zucchini', 'cucumber', 'mint', 'chard'],
    severity: 'medium',
    actions: [
      'Adelgaza las plantas para mejorar la ventilación.',
      'Rocía una mezcla de 1 parte de leche y 9 de agua cada semana.',
      'Evita el riego por encima del follaje.',
    ],
  },
  {
    id: 'blossom_end_rot',
    name: 'Blossom End Rot',
    symptoms: ['rot', 'brown_spots'],
    cropIds: ['tomato', 'pepper', 'zucchini'],
    severity: 'medium',
    actions: [
      'Riega de forma constante: el riego irregular es la causa principal.',
      'Acolcha el suelo para mantener la humedad estable.',
      'Es un problema de absorción de calcio, no una enfermedad: se deben retirar los frutos afectados.',
    ],
  },
  {
    id: 'aphids',
    name: 'Aphids',
    symptoms: ['sticky', 'curling', 'yellowing', 'stunted'],
    cropIds: null,
    severity: 'medium',
    actions: [
      'Rocía con un chorro fuerte de agua.',
      'Introduce mariquitas o crisopas.',
      'Aplica jabón insecticida a los brotes infestados.',
    ],
  },
  {
    id: 'whitefly',
    name: 'Whitefly',
    symptoms: ['sticky', 'yellowing', 'wilting'],
    cropIds: ['tomato', 'cucumber', 'zucchini', 'cabbage'],
    severity: 'medium',
    actions: [
      'Usa trampas amarillas adhesivas.',
      'Aplica jabón insecticida por el envés de las hojas.',
      'Retira las hojas con infestación fuerte.',
    ],
  },
  {
    id: 'cutworm',
    name: 'Cutworm',
    symptoms: ['chewed', 'wilting'],
    cropIds: ['tomato', 'pepper', 'lettuce', 'cabbage', 'bean'],
    severity: 'medium',
    actions: [
      'Coloca collares de cartón alrededor del tallo de las plántulas.',
      'Revisa el suelo al anochecer y retira las larvas a mano.',
      'Mantén la cama libre de restos de plantas.',
    ],
  },
  {
    id: 'slugs',
    name: 'Slugs and Snails',
    symptoms: ['holes', 'chewed'],
    cropIds: ['lettuce', 'cabbage', 'strawberry', 'spinach', 'chard'],
    severity: 'medium',
    actions: [
      'Coloca trampas de cerveza o recógelos a mano por la noche.',
      'Usa cáscara de huevo triturada o barreras de cinta de cobre.',
      'Reduce la humedad y los escondrijos cerca de la cama.',
    ],
  },
  {
    id: 'overwatering',
    name: 'Overwatering / Root Rot',
    symptoms: ['yellowing', 'wilting', 'rot'],
    cropIds: null,
    severity: 'high',
    actions: [
      'Deja de regar hasta que los 2-3 cm superiores del suelo estén secos.',
      'Comprueba que la cama drena bien.',
      'Retira las plantas con tallos mushy: no se recuperarán.',
    ],
  },
  {
    id: 'nitrogen_deficiency',
    name: 'Nitrogen Deficiency',
    symptoms: ['yellowing', 'stunted'],
    cropIds: ['corn', 'tomato', 'lettuce', 'cabbage'],
    severity: 'low',
    actions: [
      'Abona con un fertilizante orgánico equilibrado.',
      'Añade compost alrededor de la base de la planta.',
      'Planta una companera fijadora de nitrógeno, como los frijoles, la próxima temporada.',
    ],
  },
  {
    id: 'tomato_hornworm',
    name: 'Tomato Hornworm',
    symptoms: ['chewed', 'holes'],
    cropIds: ['tomato', 'pepper'],
    severity: 'medium',
    actions: [
      'Inspecciona las plantas al amanecer y retira los gusanos verdes grandes.',
      'Planta eneldo o albahaca cerca para atraer avispas parasitoides.',
      'Aplica Bt (Bacillus thuringiensis) si la infestación es fuerte.',
    ],
  },
  {
    id: 'mosaic_virus',
    name: 'Mosaic Virus',
    symptoms: ['mottled', 'curling', 'stunted'],
    cropIds: ['tomato', 'pepper', 'cucumber', 'bean'],
    severity: 'high',
    actions: [
      'Elimina y destruye las plantas infectadas.',
      'Controla los pulgones, que propagan el virus.',
      'Lávate las manos y las herramientas tras manipular plantas infectadas.',
    ],
  },
  {
    id: 'downy_mildew',
    name: 'Downy Mildew',
    symptoms: ['yellowing', 'brown_spots'],
    cropIds: ['lettuce', 'spinach', 'cucumber', 'basil', 'cabbage'],
    severity: 'medium',
    actions: [
      'Mejora la circulación de aire entre las plantas.',
      'Riega por la mañana para que el follaje se seque antes del anochecer.',
      'Aplica fungicida de cobre en el envés de las hojas.',
    ],
  },
  {
    id: 'leaf_miner',
    name: 'Leaf Miner',
    symptoms: ['holes', 'mottled', 'stunted'],
    cropIds: ['chard', 'spinach', 'lettuce', 'tomato'],
    severity: 'low',
    actions: [
      'Retira y desecha las hojas con túneles visibles.',
      'Usa cubiertas de fila al inicio de la temporada.',
      'Planta caléndula o capuchina cerca como cultivo cebo.',
    ],
  },
] as const;

export function buscarProblema(id: string): Problema | undefined {
  return PROBLEMAS.find((problema) => problema.id === id);
}

/**
 * Nombres en español para la UI. Los tools WebMCP siguen exponiendo
 * `name` en inglés: es el contrato con el modelo.
 */
export const NOMBRES_PROBLEMA_ES: Record<string, string> = {
  early_blight: 'Mildiu temprano',
  late_blight: 'Mildiu tardío',
  powdery_mildew: 'Oídio',
  blossom_end_rot: 'Pudrición del extremo floral',
  aphids: 'Pulgones',
  whitefly: 'Mosca blanca',
  cutworm: 'Gusano cortador',
  slugs: 'Caracoles y babosas',
  overwatering: 'Exceso de riego / pudrición de raíces',
  nitrogen_deficiency: 'Deficiencia de nitrógeno',
  tomato_hornworm: 'Gusano cornudo del tomate',
  mosaic_virus: 'Virus del mosaico',
  downy_mildew: 'Mildiu velloso',
  leaf_miner: 'Minadora de la hoja',
};

export function nombreProblemaEs(problema: {
  id?: string;
  issueId?: string;
  name: string;
}): string {
  const clave = problema.id ?? problema.issueId;
  return (clave ? NOMBRES_PROBLEMA_ES[clave] : undefined) ?? problema.name;
}
