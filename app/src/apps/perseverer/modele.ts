// Persévérer (spec §35) : les types, les rythmes et les trois gestes « les uns les autres ».
import type { Jour } from '@core/types.ts';

export interface Frere {
  id: string; prenom: string; tel: string;
  /** Au bout de combien de jours sans nouvelles la personne est à l'écart. */
  rythme: number;
  ajoute: Jour; nouvelles: Jour[];
}
export type Reponse = 'oui' | 'peutetre' | 'non';
export interface Rencontre {
  id: string; titre: string; jour: Jour; heure: string; lieu: string; hebdo: boolean;
  /** Dates retirées (« pas cette fois »). */
  sauf: Jour[];
  reponses: Record<string, Reponse>;
}
export interface Note {
  id: string; rencontre: string | null; jour: Jour; titre: string; lieu: string;
  presents: string[]; recu: string; donne: string; prier: string;
}
export type TypeGeste = 'porter' | 'encourager' | 'servir';
export interface Geste { id: string; type: TypeGeste; frere: string; semaine: Jour; quoi: string; detail: string; fait: Jour | null }
export interface Donnees { freres: Frere[]; rencontres: Rencontre[]; notes: Note[]; gestes: Geste[] }

export const RYTHMES: [number, string][] = [[7, '1 semaine'], [14, '2 semaines'], [21, '3 semaines'], [28, '4 semaines'], [60, '2 mois']];
export const RYTHME_DEFAUT = 21;
export const REPONSES: [Reponse, string][] = [['oui', 'J’y vais'], ['peutetre', 'Peut-être'], ['non', 'Sans moi']];

export interface InfoGeste { nom: string; signe: 'main' | 'bulle' | 'etincelle'; titre: string; question: string; exemple: string; verset: string; ref: string }

// Louis Segond 1910.
export const GESTES: Record<TypeGeste, InfoGeste> = {
  porter: { nom: 'Porter', signe: 'main', titre: 'Porter à deux', question: 'Quel fardeau ?', exemple: 'le déménagement',
    verset: 'Portez les fardeaux les uns des autres, et vous accomplirez ainsi la loi de Christ.', ref: 'Galates 6:2' },
  encourager: { nom: 'Encourager', signe: 'bulle', titre: 'Encourager', question: 'Pour quoi l’encourager ?', exemple: 'son examen',
    verset: 'C’est pourquoi exhortez-vous réciproquement, et édifiez-vous les uns les autres, comme en réalité vous le faites.', ref: '1 Thessaloniciens 5:11' },
  servir: { nom: 'Servir', signe: 'etincelle', titre: 'Se mettre au service', question: 'Quel service ?', exemple: 'le repas de samedi',
    verset: 'Rendez-vous, par la charité, serviteurs les uns des autres.', ref: 'Galates 5:13' }
};
export const TYPES = Object.keys(GESTES) as TypeGeste[];

export const ACTES = { verset: 'Ils persévéraient dans l’enseignement des apôtres, dans la communion fraternelle, dans la fraction du pain, et dans les prières.', ref: 'Actes 2:42' };
export const HEBREUX = { verset: 'Veillons les uns sur les autres, pour nous exciter à la charité et aux bonnes œuvres.', ref: 'Hébreux 10:24' };
