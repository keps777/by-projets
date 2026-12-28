// Ce qu'est une retraite (spec §39) : une fiche par retraite.
import type { Jour } from '@core/types.ts';

export type Genre = 'priere' | 'bible' | 'silence' | 'repos';

export const GENRES: Record<Genre, { nom: string; verbe: string; aide: string }> = {
  priere: { nom: 'Prière', verbe: 'Prier', aide: 'Parle à Dieu, simplement.' },
  bible: { nom: 'Bible', verbe: 'Lire', aide: 'Lis lentement. Relis ce qui te touche.' },
  silence: { nom: 'Silence', verbe: 'Écouter', aide: 'Reste en silence devant Dieu.' },
  repos: { nom: 'Repos', verbe: 'Se reposer', aide: 'Mange, marche, dors. Il est là.' }
};
export const LISTE_GENRES = Object.keys(GENRES) as Genre[];

export interface Bloc { id: string; genre: Genre; titre: string; minutes: number }
/** Une ligne d'une liste : un sujet de prière. */
export interface Element { id: string; texte: string }
export interface Engagement extends Element { fait: boolean }
/** Ce qu'on a reçu : noté pendant la retraite, rangé avec le nom du bloc. */
export interface Recu extends Element { bloc: string; minutes: number }

/** Le chrono d'une retraite commencée : rien ne « tourne », tout se calcule à partir d'heures gardées. */
export interface Cours {
  bloc: string;
  /** Depuis quand le bloc en cours tourne ; null en pause. */
  depuis: number | null;
  /** Millisecondes passées dans chaque bloc, hors le morceau en cours. */
  passe: Record<string, number>;
  /** La date et l'heure prévues, rendues si on a commencé par erreur. */
  avant: { jour: Jour; heure: number };
}

export interface Retraite {
  id: string;
  creeLe: Jour;
  jour: Jour;
  /** Début, en minutes depuis minuit. */
  heure: number;
  lieu: string;
  intention: string;
  sujets: Element[];
  blocs: Bloc[];
  recus: Recu[];
  cours: Cours | null;
  bilan: string;
  engagements: Engagement[];
  /** Le jour de la clôture. */
  close: Jour | null;
  /** La saisie du temps prié au point PA : une seule par retraite. */
  saisie: { id: string; minutes: number } | null;
}

export function completer(r: Partial<Retraite> & { id: string; jour: Jour }): Retraite {
  return {
    creeLe: r.jour, heure: 540, lieu: '', intention: '', sujets: [], blocs: [], recus: [], cours: null,
    bilan: '', engagements: [], close: null, saisie: null, ...r
  };
}
