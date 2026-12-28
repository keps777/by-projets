// « Dirigeant » (spec §36) : mon point de la semaine, ses consignes, la prochaine rencontre. Fonctions pures.
import type { Jour } from '@core/types.ts';
import { ajouterJours, ecartJours, lundiDe } from '@core/dates.ts';
import { duree } from '../priere/logique.ts';
import { jourEnMots, pluriel, semaineEnMots } from './logique.ts';
import type { Consigne, EtatConsigne } from './liens-modele.ts';

export interface Valeur { cle: string; jour: Jour; valeur: number }
/** Ce que la suite a enregistré ; null : le point n'est lié à aucun projet, on ne sait pas. */
export interface Sources { rdqd: Valeur[] | null; rencontres: Jour[]; priere: Valeur[] | null; ames: Valeur[] | null }
export interface Semaine { debut: Jour; fin: Jour }
export interface Point extends Semaine { rdqd: number | null; priere: number | null; ames: number | null }

/** La semaine en cours (jusqu'à aujourd'hui), ou la semaine passée entière. */
export function semaineDe(auj: Jour, passee = false): Semaine {
  const lundi = lundiDe(auj);
  return passee ? { debut: ajouterJours(lundi, -7), fin: ajouterJours(lundi, -1) } : { debut: lundi, fin: auj };
}

export function pointDeSemaine(s: Sources, { debut, fin }: Semaine): Point {
  const dans = (j: Jour) => j >= debut && j <= fin;
  const somme = (l: Valeur[], cle: string) => l.reduce((t, v) => (v.cle === cle && dans(v.jour) ? t + v.valeur : t), 0);
  const jours = new Set([...s.rencontres, ...(s.rdqd ?? []).filter((v) => (v.cle === 'fois' || v.cle === 'temps') && v.valeur > 0).map((v) => v.jour)].filter(dans));
  return {
    debut, fin,
    rdqd: s.rdqd || jours.size ? jours.size : null,
    priere: s.priere && somme(s.priere, 'temps'),
    ames: s.ames && somme(s.ames, 'nombre:ames')
  };
}
export const tuiles = (p: Point): { valeur: string; nom: string }[] => [
  { valeur: p.rdqd === null ? '—' : `${p.rdqd}/7`, nom: 'RDQD' },
  { valeur: p.priere === null ? '—' : duree(p.priere), nom: 'Prière' },
  { valeur: p.ames === null ? '—' : String(p.ames), nom: 'Âmes' }
];
export const pointPret = (p: Point): boolean => !!(p.rdqd || p.priere || p.ames);

/** « du 9 novembre au 15 novembre », ou « le 16 novembre » un lundi. */
export const periode = (s: Semaine, auj: Jour): string => (s.debut === s.fin ? `le ${jourEnMots(s.debut, auj)}` : `du ${jourEnMots(s.debut, auj)} au ${jourEnMots(s.fin, auj)}`);

/** Le brouillon que je relis avant de le partager : seulement ce qui est connu. */
export function messagePoint(p: Point, consignes: Consigne[]): string {
  const faites = consignes.filter((c) => c.faite && c.faite >= p.debut && c.faite <= p.fin);
  const enCours = consignes.filter((c) => c.etat === 'en_cours');
  const lignes = [
    ...tuiles(p).filter((t) => t.valeur !== '—').map((t) => `• ${t.nom} : ${t.valeur}`),
    ...faites.map((c) => `• Consigne faite : ${c.texte}`),
    ...enCours.map((c) => `• Consigne en cours : ${c.texte}`)
  ];
  return [`Bonjour. Voici mon point de la semaine (${periode(p, p.fin)}) :`, ...lignes].join('\n');
}

export const ETATS: { id: EtatConsigne; nom: string }[] = [{ id: 'a_faire', nom: 'À faire' }, { id: 'en_cours', nom: 'En cours' }, { id: 'faite', nom: 'Faite' }];
export const nomEtat = (e: EtatConsigne): string => ETATS.find((x) => x.id === e)!.nom;
/** La consigne avec son nouvel état ; le jour où elle est faite reste le premier. */
export const avecEtat = (c: Consigne, etat: EtatConsigne, auj: Jour): Consigne => ({ ...c, etat, faite: etat === 'faite' ? c.faite ?? auj : undefined });

export const parEtat = (l: Consigne[], etat: EtatConsigne): Consigne[] =>
  l.filter((c) => c.etat === etat).sort((a, b) => (etat === 'faite' ? (b.faite ?? '').localeCompare(a.faite ?? '') : a.cree.localeCompare(b.cree)));
/** Sur Aujourd'hui : ce qui reste, puis ce qui a été fait ces sept derniers jours. */
export const consignesDuJour = (l: Consigne[], auj: Jour, max = 4): Consigne[] =>
  [...parEtat(l, 'en_cours'), ...parEtat(l, 'a_faire'), ...parEtat(l, 'faite').filter((c) => c.faite! >= ajouterJours(auj, -6))].slice(0, max);
export const obeissance = (l: Consigne[]) => ({ faites: l.filter((c) => c.etat === 'faite').length, total: l.length });

export function quandRencontre(j: Jour, auj: Jour): string {
  const e = ecartJours(auj, j);
  const semaine = semaineEnMots(j);
  const delai = e < 0 ? 'passée' : e === 0 ? 'aujourd’hui' : e === 1 ? 'demain' : `dans ${pluriel(e, 'jour')}`;
  return `${semaine[0].toUpperCase()}${semaine.slice(1)} · ${delai}`;
}
