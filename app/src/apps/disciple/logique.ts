// Calculs purs : rencontres, chemin, engagements, suppression (spec §32).
import { ajouterJours, ecartJours } from '@core/dates.ts';
import type { Jour } from '@core/types.ts';
import { PAS, type Disciple, type Donnees, type Engagement, type Lecon, type Rencontre } from './modele.ts';

/** Indice du pas en cours (6 : chemin terminé). */
export const pasEnCours = (d: Disciple): number => Math.min(d.faits.length, PAS.length);
export const libellePas = (d: Disciple): string => (pasEnCours(d) >= PAS.length ? 'Chemin terminé' : `${pasEnCours(d) === 0 ? '1er' : `${pasEnCours(d) + 1}e`} pas · ${PAS[pasEnCours(d)]}`);
export const franchir = (d: Disciple, jour: Jour): Disciple => (d.faits.length >= PAS.length ? d : { ...d, faits: [...d.faits, jour] });
export const reculer = (d: Disciple): Disciple => ({ ...d, faits: d.faits.slice(0, -1) });
export const faitsDepart = (pas: number): (Jour | null)[] => Array.from({ length: Math.max(0, Math.min(PAS.length, pas)) }, () => null);

const ordre = (a: Rencontre, b: Rencontre) => a.jour.localeCompare(b.jour) || (a.heure || '99').localeCompare(b.heure || '99');
/** Rencontres à venir (non faites, à partir d'aujourd'hui), la plus proche d'abord. */
export const aVenir = (rv: Rencontre[], auj: Jour): Rencontre[] => rv.filter((r) => !r.faite && r.jour >= auj).sort(ordre);
/** Rencontres passées qui n'ont pas été confirmées. */
export const aConfirmer = (rv: Rencontre[], auj: Jour): Rencontre[] => rv.filter((r) => !r.faite && r.jour < auj).sort(ordre);

/** Leçons faites avec ce disciple. */
export const leconsFaites = (rv: Rencontre[], disciple: string): Set<string> =>
  new Set(rv.filter((r) => r.faite && r.disciple === disciple && r.lecon).map((r) => r.lecon!));

/** La leçon proposée : la première non faite du pas en cours, sinon la première non faite à partir de ce pas, sinon une restée en arrière. */
export function leconSuivante(lecons: Lecon[], faites: Set<string>, pas: number): Lecon | null {
  const restantes = lecons.filter((l) => !faites.has(l.id)).sort((a, b) => a.pas - b.pas);
  return restantes.find((l) => l.pas >= pas) ?? restantes[0] ?? null;
}
/** Rang d'une leçon dans son pas (à partir de 1). */
export const rangLecon = (lecons: Lecon[], l: Lecon): number => lecons.filter((x) => x.pas === l.pas).findIndex((x) => x.id === l.id) + 1;

export const joursDe = (e: Engagement): Jour[] => Array.from({ length: e.duree }, (_, i) => ajouterJours(e.debut, i));
export const tenus = (e: Engagement): number => joursDe(e).filter((j) => e.tenus.includes(j)).length;
export const enCoursLe = (e: Engagement, jour: Jour): boolean => { const n = ecartJours(e.debut, jour); return n >= 0 && n < e.duree; };
export const basculerJour = (e: Engagement, jour: Jour): Engagement => ({ ...e, tenus: e.tenus.includes(jour) ? e.tenus.filter((j) => j !== jour) : [...e.tenus, jour].sort() });

/** L'engagement à montrer pour un disciple : celui en cours le plus récent, sinon le dernier fini depuis moins d'une semaine. */
export function engagementDe(es: Engagement[], disciple: string, auj: Jour): Engagement | null {
  const siens = es.filter((e) => e.disciple === disciple).sort((a, b) => b.debut.localeCompare(a.debut));
  return siens.find((e) => enCoursLe(e, auj)) ?? siens.find((e) => e.debut > auj)
    ?? siens.find((e) => ecartJours(ajouterJours(e.debut, e.duree - 1), auj) <= 7) ?? null;
}

/** Ce que la suppression d'un disciple entraîne : ses fiches, et ses disciples qui passent à son accompagnateur. */
export function suppression(d: Donnees, id: string): { etiquettes: string[]; rattaches: Disciple[] } {
  const parent = d.disciples.find((x) => x.id === id)?.parent ?? null;
  return {
    etiquettes: [`p:${id}`,
      ...d.rencontres.filter((r) => r.disciple === id).map((r) => `rv:${r.id}`),
      ...d.engagements.filter((e) => e.disciple === id).map((e) => `pas:${e.id}`),
      ...d.notes.filter((n) => n.disciple === id).map((n) => `note:${n.id}`)],
    rattaches: d.disciples.filter((x) => x.parent === id).map((x) => ({ ...x, parent }))
  };
}
