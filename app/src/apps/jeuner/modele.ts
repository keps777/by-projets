// Types et bornes des jeûnes (spec §26). Des formes modérées, aucune durée libre.
// Tout champ ajouté après la première version est facultatif : les fiches d'avant restent lisibles.
import type { Jour } from '@core/types.ts';

export type Forme = 'repas' | '15h' | '18h' | 'autre';
export interface DefForme { nom: string; debut: number; fin: number; grand: string; detail: string }

/** Heures en minutes depuis minuit. La plus longue forme sans manger dure 12 h ; « autre » n'est pas de la nourriture. */
export const FORMES: Record<Forme, DefForme> = {
  repas: { nom: 'Un repas', debut: 12 * 60, fin: 13 * 60, grand: 'Midi', detail: 'un repas donné à la prière' },
  '15h': { nom: 'Jusqu’à 15 h', debut: 6 * 60, fin: 15 * 60, grand: '15 h', detail: 'de 6 h à 15 h · eau permise' },
  '18h': { nom: 'Jusqu’à 18 h', debut: 6 * 60, fin: 18 * 60, grand: '18 h', detail: 'de 6 h à 18 h · eau permise' },
  autre: { nom: 'Autre chose', debut: 6 * 60, fin: 21 * 60, grand: 'Soir', detail: 'toute la journée, jusqu’au soir' }
};
export const FORMES_REPAS: Forme[] = ['repas', '15h', '18h'];
export const estNourriture = (f: Forme): boolean => f !== 'autre';

export const DUREE_MAX = 12 * 60;
export const DATES_MAX_SERIE = 8;
export const JOURS_MAX_SUR_SEPT = 3;
export const MOMENTS_MAX = 4;

export const SANS_SUGGERES = ['Les écrans', 'Les réseaux sociaux', 'Les séries', 'Les jeux'];
export const PRUDENCE = 'Tu peux rompre à tout moment. Arrête si tu te sens mal. Malade, enceinte ou sous traitement : vois d’abord un médecin.';

export type Rythme = 'une' | 'semaine' | 'mois';

export interface Jeune {
  id: string;
  jour: Jour;
  etape: string;
  /** Quand le jeûne a été rompu (le jour est alors « vécu »). */
  rompu: { jour: Jour; minutes: number } | null;
  /** Minutes locales des moments de prière vécus ce jour-là. */
  prieres: number[];
  /** Forme de ce jour-là, figée quand la forme du jeûne a changé ensuite. */
  forme?: Forme;
  /** La veille a été préparée. */
  pret?: boolean;
}

export interface Reponse { jour: Jour; mot: string }
/** Un sujet de prière précis de l'intention. */
export interface Demande { id: string; texte: string; creeLe: Jour; reponse: Reponse | null }

export interface Projet {
  id: string;
  intention: string;
  forme: Forme;
  /** Forme « autre » : ce dont on se prive. */
  quoi?: string;
  /** Texte libre ; vide = seul avec Dieu. */
  avec: string;
  creeLe: Jour;
  jeunes: Jeune[];
  demandes?: Demande[];
  /** Heures des moments de prière choisies par l'utilisateur. */
  heures?: number[];
  exauce: Reponse | null;
}

export type Genre = 'demande' | 'recu' | 'merci';
export const GENRES: { id: Genre; nom: string; invite: string }[] = [
  { id: 'demande', nom: 'Je demande', invite: 'Seigneur, je te demande…' },
  { id: 'recu', nom: 'J’ai reçu', invite: 'J’ai reçu…' },
  { id: 'merci', nom: 'Merci', invite: 'Merci pour…' }
];

export interface Mot { id: string; jour: Jour; minutes: number; genre: Genre; texte: string; projetId: string | null; jeuneId?: string | null }

/** La forme d'un jour (celle qu'il a gardée, sinon celle du jeûne). */
export const formeDe = (p: Projet, j?: Jeune | null): Forme => j?.forme ?? p.forme;

const minuscule = (t: string) => t.charAt(0).toLowerCase() + t.slice(1);
export const sans = (quoi: string | undefined): string => (quoi?.trim() ? `sans ${minuscule(quoi.trim())}` : 'autre chose');
/** « Jusqu’à 15 h », « Sans les écrans ». */
export const nomForme = (p: Projet, f: Forme = p.forme): string => (f === 'autre' ? sans(p.quoi).replace(/^./, (c) => c.toUpperCase()) : FORMES[f].nom);
export const detailForme = (p: Projet, f: Forme = p.forme): string => (f === 'autre' ? `${sans(p.quoi)}, jusqu’au soir` : FORMES[f].detail);

/** Complète une fiche lue (ancienne ou abîmée) pour que les écrans n'aient rien à deviner. */
export function completer(p: Projet): Projet {
  return {
    ...p,
    intention: p.intention ?? '', avec: p.avec ?? '', quoi: p.quoi ?? '', exauce: p.exauce ?? null,
    forme: FORMES[p.forme] ? p.forme : '15h',
    jeunes: (p.jeunes ?? []).map((j) => ({ ...j, etape: j.etape ?? '', rompu: j.rompu ?? null, prieres: j.prieres ?? [] })),
    demandes: p.demandes ?? []
  };
}
