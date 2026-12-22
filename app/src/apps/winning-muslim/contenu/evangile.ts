// L'Évangile en trois minutes : quatre phrases, quatre versets, puis une question.
import type { VersetId } from './versets.ts';

export const ETAPES: { titre: string; verset: VersetId; aussi?: string }[] = [
  { titre: 'Dieu nous a voulus', verset: 'image' },
  { titre: 'Nous nous sommes éloignés', verset: 'peche' },
  { titre: 'Jésus est mort, puis ressuscité', verset: 'pecheurs', aussi: '1 Corinthiens 15:4' },
  { titre: 'Reviens à Dieu', verset: 'repentez' }
];

export const PUIS_DEMANDE = 'Qu’est-ce que tu en penses ?';

/** L'Évangile selon Luc (Louis Segond), à offrir par un lien. */
export const LIEN_LUC = 'https://www.levangile.com/bible-LSG-42-1-1-complet-contexte-oui';
