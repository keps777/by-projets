// Ce que l'accueil montre de chaque agent (spec §44) : son ton, s'il y a du neuf, son état en deux mots.
import type { Jour } from '@core/types.ts';
import type { Etat } from './logique.ts';
import type { Agent } from './modele.ts';

export type Ton = 'fort' | 'doux' | 'moyen' | 'rouge';
export interface Place { agent: Agent; ton: Ton; neuf: boolean; etat: string }

export const etatCourt = (etat: Etat, jours: number | null): string =>
  etat === 'jamais' ? 'À lancer' : etat === 'a-jour' ? (jours === 0 ? 'Aujourd’hui' : 'À jour') : etat === 'attendue' ? 'Attendue' : 'En retard';

export function place(agent: Agent, etat: Etat, jours: number | null, neuf: boolean, reprises = 0): Place {
  if (agent.genre === 'rappels') return { agent, ton: reprises ? 'rouge' : 'fort', neuf: false, etat: reprises ? `${reprises} à reprendre` : 'Rien à redire' };
  return { agent, ton: etat === 'a-jour' ? 'fort' : 'doux', neuf, etat: etatCourt(etat, jours) };
}
/** La part du rythme déjà écoulée depuis la dernière veille (0 à 1). */
export const avancee = (rythme: number, derniere: Jour | null, jours: number | null): number => (!derniere || jours === null ? 1 : Math.min(1, jours / rythme));
