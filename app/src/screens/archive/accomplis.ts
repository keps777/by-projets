// Sous-projets accomplis (onglet Accomplis de l'Archive), du plus récent au plus ancien, groupés par mois. Fonctions pures.
import type { Projet, Rubrique, SousProjetLigne } from '@core/lignes.ts';
import type { Jour, Mois } from '@core/types.ts';

export interface Accompli { sp: SousProjetLigne; projet: Projet | undefined; rubrique: Rubrique | undefined; jour: Jour }

/** Un sous-projet est accompli quand il est terminé (validé), y compris s'il a été archivé ensuite avec sa date de fin. */
export function accomplis(l: { sous_projets: SousProjetLigne[]; projets: Projet[]; rubriques: Rubrique[] }): Accompli[] {
  const projets = new Map(l.projets.map((p) => [p.id, p]));
  const rubriques = new Map(l.rubriques.map((r) => [r.id, r]));
  return l.sous_projets
    .filter((sp) => sp.statut === 'termine' || (sp.statut === 'archive' && sp.termine_le))
    .map((sp) => {
      const projet = projets.get(sp.projet_id);
      return { sp, projet, rubrique: projet ? rubriques.get(projet.rubrique_id) : undefined, jour: (sp.termine_le ?? sp.fin ?? sp.updated_at).slice(0, 10) };
    })
    .sort((a, b) => (a.jour < b.jour ? 1 : a.jour > b.jour ? -1 : 0));
}

export function groupesParMois(liste: Accompli[]): { mois: Mois; items: Accompli[] }[] {
  const res: { mois: Mois; items: Accompli[] }[] = [];
  for (const a of liste) {
    const m = a.jour.slice(0, 7);
    const dernier = res[res.length - 1];
    if (dernier?.mois === m) dernier.items.push(a); else res.push({ mois: m, items: [a] });
  }
  return res;
}

const sansAccent = (t: string) => t.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();

/** Recherche (nom, projet, rubrique, bilan) et filtre par rubrique ; `recent` : du plus récent au plus ancien (sinon l'inverse). */
export function filtrerAccomplis(liste: Accompli[], o: { q?: string; rubriqueId?: string | null; recent?: boolean }): Accompli[] {
  const mots = sansAccent(o.q ?? '').split(/\s+/).filter(Boolean);
  const res = liste.filter((a) => {
    if (o.rubriqueId && a.rubrique?.id !== o.rubriqueId) return false;
    const botte = sansAccent([a.sp.nom, a.projet?.nom, a.rubrique?.nom, a.sp.bilan].filter(Boolean).join(' '));
    return mots.every((m) => botte.includes(m));
  });
  return o.recent === false ? [...res].reverse() : res;
}

/** Nombre de jours entre le début du sous-projet et sa validation (null si le début est inconnu ou incohérent). */
export function joursPris(a: Accompli): number | null {
  const d = a.sp.debut?.slice(0, 10);
  if (!d || !/^\d{4}-\d{2}-\d{2}$/.test(d) || d > a.jour) return null;
  return Math.round((Date.parse(a.jour) - Date.parse(d)) / 86400000);
}

export interface StatsAccomplis { total: number; rubriques: number; moyenneJours: number | null; plusLong: Accompli | null; parRubrique: { id: string; nom: string; couleur: string | null; n: number }[] }
export function statsAccomplis(liste: Accompli[]): StatsAccomplis {
  const durees = liste.map((a) => ({ a, j: joursPris(a) })).filter((x): x is { a: Accompli; j: number } => x.j != null);
  const par = new Map<string, { id: string; nom: string; couleur: string | null; n: number }>();
  for (const a of liste) { const r = a.rubrique; if (!r) continue; const e = par.get(r.id) ?? { id: r.id, nom: r.nom, couleur: r.couleur, n: 0 }; e.n++; par.set(r.id, e); }
  return {
    total: liste.length, rubriques: par.size,
    moyenneJours: durees.length ? Math.round(durees.reduce((t, x) => t + x.j, 0) / durees.length) : null,
    plusLong: durees.length ? durees.reduce((m, x) => (x.j > m.j ? x : m)).a : null,
    parRubrique: [...par.values()].sort((x, y) => y.n - x.n)
  };
}

/** Série de rapports envoyés : jours consécutifs jusqu'à `dernier` (si le dernier jour n'est pas encore envoyé, la série s'arrête à la veille sans être cassée). */
export function serieEnvoyes(envoyes: Set<Jour>, dernier: Jour, premier: Jour, veille: (j: Jour) => Jour): number {
  let j = envoyes.has(dernier) ? dernier : veille(dernier);
  let n = 0;
  while (j >= premier && envoyes.has(j)) { n++; j = veille(j); }
  return n;
}

/** Jours passés sans rapport envoyé (du plus récent au plus ancien), sur au plus `max` jours. */
export function nonEnvoyes(envoyes: Set<Jour>, dernier: Jour, premier: Jour, veille: (j: Jour) => Jour, max = 14): Jour[] {
  const res: Jour[] = [];
  for (let j = dernier, i = 0; j >= premier && i < max; j = veille(j), i++) if (!envoyes.has(j)) res.push(j);
  return res;
}
