// Toutes les références citées par l'application : leurs textes sont copiés dans textes.json et vérifiés par versets.test.ts.
import { PARCOURS } from './parcours.ts';
import { VOIX } from './voix.ts';

/** Passages cités hors des parcours. */
export const ISOLES = {
  accueil: 'Psaumes 100:4',
  chrono: 'Psaumes 46:11',
  refrain: 'Psaumes 136:1',
  memoire: '1 Samuel 7:12',
  retour: 'Luc 17:15',
  difficile: 'Habacuc 3:17-18',
  abattu: 'Psaumes 42:12',
  repos: 'Matthieu 11:28',
  soupirs: 'Romains 8:26',
  porter: '1 Pierre 5:7',
  eux: 'Éphésiens 1:16'
} as const;

export const toutesLesRefs = (): string[] => [...new Set([
  ...Object.values(ISOLES),
  ...PARCOURS.flatMap((p) => [p.envoi, ...p.mouvements.flatMap((m) => [m.ouverture, ...m.invitations.map((i) => i.ref)])]),
  ...VOIX.flatMap((v) => v.refs)
])];
