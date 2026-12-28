// Écritures de « Donner à Dieu » (spec §41). L'argent passe par les fonctions de Finances ; le reste va en `offrir:`.
import type { Jour } from '@core/types.ts';
import { PREFIXES, ecrireFiche, fiches, supprimerFiche } from '../commun/donnees.ts';
import { charger, ecrireDon, nouveau, supprimerDon } from '../finances/depot.ts';
import type { Don } from '../finances/logique/types.ts';
import { affecter, dus, type Du, type Geste } from './logique.ts';
import type { Annotation, Engagement } from './modele.ts';
import { oublier } from './rapport.ts';

const P = PREFIXES.offrir;
const parId = <T>(sorte: string): [string, T][] => fiches<T>(`${P}${sorte}:`).map((f) => [f.etiquette.slice(`${P}${sorte}:`.length), f.valeur]);

export const annotations = (): Record<string, Annotation> => Object.fromEntries(parId<Annotation>('don'));
export const engagements = (): Engagement[] => parId<Engagement>('eng').map(([, e]) => e);

/** Écrit l'accompagnement d'un don ; vide, la fiche disparaît. */
export function annoter(don: string, a: Annotation): void {
  const net: Annotation = {
    ...(a.engagement ? { engagement: a.engagement } : {}),
    ...(a.priere?.trim() ? { priere: a.priere.trim() } : {}),
    ...(a.temoignage?.trim() ? { temoignage: a.temoignage.trim() } : {})
  };
  if (Object.keys(net).length) ecrireFiche(`${P}don:${don}`, net);
  else supprimerFiche(`${P}don:${don}`);
}

/** Note un don : une ou plusieurs fiches de Finances (le rapport suit). La prière et le témoignage vont sur la dernière. */
export function noter(g: Geste, a: Annotation, jour: Jour): Don[] {
  const t = charger();
  // Un don pour un engagement est compté à part de la paie.
  const ecrits = affecter(t.dons, dus(t, jour), { ...g, pourPaie: g.pourPaie && !a.engagement }, nouveau);
  ecrits.forEach(ecrireDon);
  const dernier = ecrits[ecrits.length - 1];
  const avant = annotations()[dernier.id] ?? {};
  annoter(dernier.id, { ...avant, ...Object.fromEntries(Object.entries(a).filter(([, v]) => v?.trim())) });
  return ecrits;
}

/** Marque une ligne « à donner » comme donnée, pour ce qu'il en reste. */
export function marquer(du: Du, jour: Jour): void {
  affecter(charger().dons, [du], { type: du.type, cents: du.reste, jour, libelle: '', pourPaie: true }, nouveau).forEach(ecrireDon);
}

/** Corrige un don ; si le jour ou le montant changent, le rapport est refait pour ce don. */
export function corriger(don: Don, a: Annotation): void {
  const avant = charger().dons.find((d) => d.id === don.id);
  if (avant && (avant.jour !== don.jour || avant.cents !== don.cents)) oublier(don.id);
  ecrireDon(don);
  annoter(don.id, a);
}

export function supprimerGeste(id: string): void {
  supprimerDon(id);
  supprimerFiche(`${P}don:${id}`);
}

export const ecrireEngagement = (e: Engagement): void => ecrireFiche(`${P}eng:${e.id}`, { ...e, titre: e.titre.trim(), priere: e.priere.trim(), temoignage: e.temoignage.trim() });

/** Les dons restent ; seul le lien disparaît. */
export function supprimerEngagement(id: string): void {
  for (const [don, a] of Object.entries(annotations())) if (a.engagement === id) annoter(don, { ...a, engagement: undefined });
  supprimerFiche(`${P}eng:${id}`);
}
