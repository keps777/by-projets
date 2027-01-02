// L'objectif de retraites est un sous-projet de Luther Life, sous le projet relié au point PA (spec §22) :
// une mesure « fois » (le nombre par jour) et le temps qui va avec.
import type { Jour } from '@core/types.ts';
import { idSaisieValeur, nouvelId } from '@core/ids.ts';
import { magasin } from '../../data/magasin.svelte.ts';
import { ecrireFiche, lireFiche } from '../commun/donnees.ts';
import { metriquesDe, sousProjetsDe, valeursDuSousProjet } from '../../data/requetes.ts';
import { creerSousProjet } from '../../data/actions/projets.ts';
import { aujourdhui } from '../../data/temps.svelte.ts';
import { projetRelie } from './objectifs-ll.svelte.ts';
import { actifLe } from './mois.ts';
import { aCompleter, minutesRetraite, nomMesure, nomRetraites } from './retraites.ts';

export interface Retraites { id: string; nom: string; minutes: number; nombre: number; cle: string; parJour: Map<Jour, number> }

/** L'objectif de retraites actif ce jour-là, ou null. */
export function retraitesDu(jour: Jour): Retraites | null {
  const projet = projetRelie();
  if (!projet) return null;
  for (const sp of sousProjetsDe(projet.id)) {
    if (sp.statut !== 'en_cours' || !actifLe({ periode: 'jour', cible: null, debut: sp.debut, fin: sp.fin }, jour)) continue;
    for (const m of metriquesDe(sp.id)) {
      const minutes = m.type === 'fois' ? minutesRetraite(m.nom) : null;
      if (!minutes || m.cible == null) continue;
      const parJour = new Map<Jour, number>();
      for (const v of valeursDuSousProjet(sp)) if (v.cle === m.cle) parJour.set(v.jour, (parJour.get(v.jour) ?? 0) + v.valeur);
      return { id: sp.id, nom: sp.nom, minutes, nombre: Number(m.cible), cle: m.cle, parJour };
    }
  }
  return null;
}

export function creerRetraites(nombre: number, minutes: number): string | null {
  const projet = projetRelie();
  if (!projet) return null;
  return creerSousProjet({
    projetId: projet.id, nom: nomRetraites(nombre, minutes), debut: aujourdhui(), fin: null, reprisePasse: false, pilotesIndex: [0, 1],
    metriques: [
      { type: 'fois', nom: nomMesure(minutes), unite: 'fois', cible: nombre, periode_cible: 'jour', sens: 'plus', dans_rapport: true, cle: 'fois' },
      { type: 'temps', nom: 'Temps de prière', unite: 'min', cible: nombre * minutes * 60, periode_cible: 'jour', sens: 'plus', dans_rapport: true, cle: 'temps' }
    ]
  });
}

const valeur = (sid: string, cle: string, num: number): Parameters<typeof magasin.ecrireLot>[0][number] =>
  ['saisie_valeurs', { id: idSaisieValeur(sid, cle), saisie_id: sid, cle, valeur_num: num, valeur_txt: null, detail: null }];

/** Compte la retraite des temps du jour qui en ont la durée et ne l'avaient pas. */
export function completerRetraites(jour: Jour): void {
  const r = retraitesDu(jour), projet = projetRelie();
  if (!r || !projet) return;
  const { saisies, saisie_valeurs } = magasin.lignes;
  const ids = aCompleter(saisies.filter((s) => s.projet_id === projet.id && s.jour === jour), saisie_valeurs, r.cle, r.minutes)
    .filter((sid) => !magasin.estSupprime('saisie_valeurs', idSaisieValeur(sid, r.cle)));
  if (ids.length) magasin.ecrireLot(ids.map((sid) => valeur(sid, r.cle, 1)));
}

const MAIN = (jour: Jour) => `priere:retraitesmain:${jour}`;
/** Les retraites ajoutées à la main ce jour-là (identifiants des saisies encore là). */
export const retraitesAjoutees = (jour: Jour): string[] => (lireFiche<string[]>(MAIN(jour)) ?? []).filter((id) => magasin.lignes.saisies.some((s) => s.id === id));

/** Une retraite déjà faite, sans chrono ni heure : son temps et son compte. */
export function ajouterRetraiteFaite(jour: Jour): boolean {
  const r = retraitesDu(jour), projet = projetRelie();
  if (!r || !projet) return false;
  const sid = nouvelId();
  magasin.ecrireLot([
    ['saisies', { id: sid, projet_id: projet.id, occurrence_id: null, jour, source: 'manuel', note: null, approx: false }],
    valeur(sid, 'temps', r.minutes * 60), valeur(sid, r.cle, 1)
  ]);
  ecrireFiche(MAIN(jour), [...retraitesAjoutees(jour), sid]);
  return true;
}

export function retirerRetraiteAjoutee(jour: Jour): void {
  const ids = retraitesAjoutees(jour), sid = ids.at(-1);
  if (!sid) return;
  for (const v of magasin.lignes.saisie_valeurs.filter((x) => x.saisie_id === sid)) magasin.supprimer('saisie_valeurs', v.id);
  magasin.supprimer('saisies', sid);
  ecrireFiche(MAIN(jour), ids.slice(0, -1));
}
