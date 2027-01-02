// La journée (spec §51) : les blocs de Luther Life, leurs points et le temps fait. À appeler dans $derived.
import { ajouterJours } from '@core/dates.ts';
import type { Regle } from '@core/recurrence.ts';
import type { Jour } from '@core/types.ts';
import { magasin } from '../../data/magasin.svelte.ts';
import { blocsDuJour, profil } from '../../data/requetes.ts';
import { ecouleOccurrence, terminerBloc } from '../../data/actions/blocs.ts';
import { ajouterTache, materialiserTache } from '../../data/actions/taches.ts';
import { enregistrerSession } from '../../screens/rapports/session.ts';
import { PREFIXES, ecrireFiche, lireFiche, pointParCode, supprimerFiche } from '../commun/donnees.ts';
import { bonusHeure, classer, codeDevine, decompte, repartir, SOURCES, type Decompte, type Source } from './logique.ts';

const CHOIX = `${PREFIXES.aujourdhui}choix:`, TEMPS = `${PREFIXES.aujourdhui}temps:`;

/** `source` : absente = automatique ; 'aucune' = rien ; sinon le code d'une application. */
export interface Choix { priorite?: string; difficulte?: string; source?: string }
export const choixDe = (tacheId: string): Choix => lireFiche<Choix>(CHOIX + tacheId) ?? {};
export const choisir = (tacheId: string, c: Choix): void => ecrireFiche(CHOIX + tacheId, { ...choixDe(tacheId), ...c });

/** Temps ajouté à la main : `saisies` quand il est aussi enregistré au projet de la tâche. */
interface Manuel { secondes: number; saisies: string[] }
const manuelDe = (occId: string): Manuel => lireFiche<Manuel>(TEMPS + occId) ?? { secondes: 0, saisies: [] };

const projetDuCode = (code: string): string | null => pointParCode(code)?.projet_id ?? null;
/** Les applications qui ont un point du rapport, donc un temps à reprendre. */
export const sourcesPossibles = (): Source[] => SOURCES.filter((s) => projetDuCode(s.code));

export interface Activite {
  occId: string; tacheId: string; titre: string; regle: Regle; couleur: string;
  debut: number; fin: number; /** secondes */ prevu: number; temps: number; manuel: number;
  fait: boolean; coche: boolean; enCours: boolean; enPause: boolean;
  choix: Choix; application: Source | null; /** Projet dont le temps est repris. */ projetId: string | null;
  points: Decompte; quand: string;
}

export interface Journee {
  activites: Activite[];
  /** Secondes faites aujourd'hui, toutes origines. */ total: number;
  prevu: number; gagnes: number; possibles: number;
}

export function journee(jour: Jour, maintenant: number): Journee {
  const blocs = blocsDuJour(jour).sort((a, b) => a.debutMin - b.debutMin || a.titre.localeCompare(b.titre));
  const { saisies, saisie_valeurs } = magasin.lignes;
  const duJour = new Map(saisies.filter((s) => s.jour === jour && !s.sous_projet_id).map((s) => [s.id, s]));
  const secondes = new Map<string, number>();
  for (const v of saisie_valeurs) if (v.cle === 'temps' && duJour.has(v.saisie_id)) secondes.set(v.saisie_id, (secondes.get(v.saisie_id) ?? 0) + Number(v.valeur_num ?? 0));

  // Les saisies déjà attribuées à une activité (son bloc, ou ajoutées à la main) ne sont pas repartagées.
  const prises = new Set<string>();
  let enDirect = 0, horsSaisie = 0;
  const brutes = blocs.map((b) => {
    const choix = choixDe(b.tache.id);
    const code = choix.source === 'aucune' ? null : choix.source ?? (b.tache.projet_id ? SOURCES.find((s) => projetDuCode(s.code) === b.tache.projet_id)?.code ?? null : codeDevine(b.titre));
    const projetId = choix.source === 'aucune' ? null : choix.source ? projetDuCode(choix.source) : b.tache.projet_id ?? (code ? projetDuCode(code) : null);
    const m = manuelDe(b.occ.id);
    const duBloc = [...duJour.values()].filter((s) => s.occurrence_id === b.occ.id);
    for (const s of duBloc) prises.add(s.id);
    for (const id of m.saisies) prises.add(id);
    const chrono = b.enCours || b.enPause ? ecouleOccurrence(b.occ) : null;
    const direct = (chrono ?? duBloc.reduce((t, s) => t + (secondes.get(s.id) ?? 0), 0)) + m.secondes;
    // Un bloc relancé garde sa saisie : le chrono la remplace dans le total.
    if (chrono !== null) { enDirect += chrono; for (const s of duBloc) secondes.delete(s.id); }
    if (!m.saisies.length) horsSaisie += m.secondes;
    return { b, choix, code, projetId, m, direct, prevu: (b.finMin - b.debutMin) * 60 };
  });

  const reserve = new Map<string, number>();
  for (const [id, n] of secondes) {
    const p = duJour.get(id)!.projet_id;
    if (p && !prises.has(id)) reserve.set(p, (reserve.get(p) ?? 0) + n);
  }
  const donne = repartir(brutes.map((x) => ({ id: x.b.occ.id, source: x.projetId, prevu: x.prevu, direct: x.direct })), reserve);

  const activites = classer(brutes.map(({ b, choix, code, projetId, m, direct, prevu }): Activite => {
    const temps = direct + (donne.get(b.occ.id) ?? 0);
    const fait = b.fait || temps >= prevu;
    const bonus = fait ? { points: 0, quand: '' } : bonusHeure(maintenant, b.debutMin, b.finMin);
    return {
      occId: b.occ.id, tacheId: b.tache.id, titre: b.titre, regle: b.tache.regle, couleur: b.couleur,
      debut: b.debutMin, fin: b.finMin, prevu, temps, manuel: m.secondes,
      fait, coche: b.fait, enCours: b.enCours, enPause: b.enPause,
      choix, application: SOURCES.find((s) => s.code === code) ?? null, projetId,
      points: decompte(choix, b.tache.regle, bonus.points), quand: bonus.quand
    };
  }));

  return {
    activites,
    total: [...secondes.values()].reduce((t, n) => t + n, 0) + enDirect + horsSaisie,
    prevu: activites.reduce((t, a) => t + a.prevu, 0),
    gagnes: activites.reduce((t, a) => t + (a.fait ? a.points.base : 0), 0),
    possibles: activites.reduce((t, a) => t + a.points.base, 0)
  };
}

export function ajouterTemps(a: Activite, jour: Jour, secondes: number): void {
  const m = manuelDe(a.occId);
  const sid = a.projetId ? enregistrerSession(a.projetId, jour, secondes) : null;
  // Saisi à la main, pas au chrono : il ne compte pas, par exemple, une retraite de prière.
  if (sid) magasin.ecrire('saisies', { id: sid, source: 'manuel' });
  ecrireFiche<Manuel>(TEMPS + a.occId, { secondes: m.secondes + secondes, saisies: sid ? [...m.saisies, sid] : m.saisies });
}

export function retirerTemps(a: Activite): void {
  for (const id of manuelDe(a.occId).saisies) {
    for (const v of magasin.lignes.saisie_valeurs.filter((x) => x.saisie_id === id)) magasin.supprimer('saisie_valeurs', v.id);
    magasin.supprimer('saisies', id);
  }
  supprimerFiche(TEMPS + a.occId);
}

/** « C'est fait » : avec du temps déjà compté, on coche seulement ; sinon Luther Life compte le temps prévu. */
export function cocher(a: Activite): void {
  if (a.temps > 0 && !a.enCours && !a.enPause) magasin.ecrire('occurrences', { id: a.occId, etat: 'faite', terminee_a: new Date().toISOString(), demarree_a: null, pause_depuis: null, pause_cumulee_s: 0 });
  else terminerBloc(a.occId);
}

export interface Nouvelle {
  titre: string; jour: Jour; heure: number; dureeMin: number;
  frequence: Regle['frequence']; jours: number[]; rappel: boolean; choix: Choix;
}

export function creer(n: Nouvelle): void {
  const source = n.choix.source && n.choix.source !== 'aucune' ? projetDuCode(n.choix.source) : null;
  const regle: Regle = {
    frequence: n.frequence, debut: n.jour, fin: { type: 'aucune' },
    ...(n.frequence === 'hebdo' ? { jours: n.jours } : {}),
    ...(n.frequence === 'mensuel' ? { mensuel: { mode: 'jour_du_mois' as const, jour: Number(n.jour.slice(8)) } } : {})
  };
  const id = ajouterTache({
    titre: n.titre, projetId: source, regle, heureDebut: n.heure, dureeMin: n.dureeMin,
    rappelMin: n.rappel ? profil()?.rappel_defaut_min ?? 0 : null
  });
  materialiserTache(id, ajouterJours(n.jour, 0));
  choisir(id, n.choix);
}
