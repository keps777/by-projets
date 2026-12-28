// Ce que Nathan voit (spec §44) : le dernier jour où chaque application a servi, d'après ses fiches et le temps mis au rapport.
import { utcVersLocal } from '@core/dates.ts';
import type { Jour } from '@core/types.ts';
import { magasin } from '../../data/magasin.svelte.ts';
import { fuseau } from '../../data/temps.svelte.ts';
import { tempsParJour } from '../commun/donnees.ts';
import { APPLIS } from '../registre.ts';
import { SUIVIES, type Suivie } from './applis.ts';

/** Dernier jour d'activité par préfixe de fiche (heure locale de l'écriture). */
function derniersParPrefixe(): Map<string, Jour> {
  const f = fuseau(), res = new Map<string, Jour>();
  const prefixes = SUIVIES.map((s) => s.prefixe);
  for (const n of magasin.lignes.notes) {
    const e = n.source_label;
    const p = e ? prefixes.find((x) => e.startsWith(x)) : undefined;
    if (!p) continue;
    const ms = Date.parse(n.updated_at ?? n.created_at ?? '');
    const jour = Number.isFinite(ms) ? utcVersLocal(ms, f).jour : n.jour;
    if (!res.has(p) || jour > res.get(p)!) res.set(p, jour);
  }
  return res;
}

export function activite(): { app: Suivie; nom: string; derniere: Jour | null }[] {
  const parPrefixe = derniersParPrefixe();
  return SUIVIES.map((app) => {
    let derniere = parPrefixe.get(app.prefixe) ?? null;
    if (app.code) for (const [jour, s] of tempsParJour(app.code)) if (s > 0 && (!derniere || jour > derniere)) derniere = jour;
    return { app, nom: APPLIS.find((a) => a.id === app.id)?.nom ?? app.id, derniere };
  });
}
