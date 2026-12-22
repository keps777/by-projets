// Logique propre à l'application Compte-rendu (spec §24). Fonctions pures : aucun calcul de rapport ici, il vient des Rapports.
import { ajouterJours } from '@core/dates.ts';
import type { Langue } from '@core/rapport.ts';
import type { LivreSuivi, PresetExport, RapportLigne } from '@core/lignes.ts';
import { cleDuLivre } from '@core/lignes.ts';
import type { Jour, Metrique } from '@core/types.ts';
import type { Vue } from '../../screens/rapports/periodes.ts';

/** Points à envoyer : le choix mémorisé, sinon le premier préréglage, sinon tous. */
export function selectionEffective(memorise: string[] | null, presets: Pick<PresetExport, 'points'>[], ids: string[]): string[] {
  const connus = new Set(ids);
  const filtrer = (l: string[]) => l.filter((x) => connus.has(x));
  if (memorise) {
    const s = filtrer(memorise);
    // Une liste vidée à la main reste vide ; une liste dont plus aucun point n'existe est oubliée.
    if (s.length || !memorise.length) return s;
  }
  const premier = presets.length ? filtrer(presets[0].points) : [];
  return premier.length ? premier : ids;
}

/** Préréglage qui correspond exactement à la sélection (parmi les points existants). */
export function presetActif<P extends Pick<PresetExport, 'points'>>(presets: P[], selection: string[], ids: string[]): P | undefined {
  const connus = new Set(ids), choisis = new Set(selection.filter((x) => connus.has(x)));
  return presets.find((p) => { const l = p.points.filter((x) => connus.has(x)); return l.length === choisis.size && l.every((x) => choisis.has(x)); });
}

export function nomDestinataire(presets: Pick<PresetExport, 'nom' | 'points'>[], selection: string[], ids: string[]): string {
  const n = selection.length;
  return presetActif(presets, selection, ids)?.nom ?? `${n} point${n > 1 ? 's' : ''}`;
}

/** Les `n` jours avant aujourd'hui qui n'ont pas été envoyés, du plus récent au plus ancien, jamais avant `premier`. */
export function joursARattraper(aujourdhui: Jour, premier: Jour, envoyes: ReadonlySet<Jour>, n = 14): Jour[] {
  const res: Jour[] = [];
  for (let i = 1; i <= n; i++) {
    const j = ajouterJours(aujourdhui, -i);
    if (j < premier) break;
    if (!envoyes.has(j)) res.push(j);
  }
  return res;
}

export type EtatPoint = 'tenu' | 'commence' | 'rien' | 'libre';
export const LIBELLE_ETAT: Record<EtatPoint, string> = { tenu: 'tenu', commence: 'commencé', rien: 'rien encore', libre: 'sans mesure' };
export const etatPoint = (ratio: number | null): EtatPoint => (ratio == null ? 'libre' : ratio >= 1 ? 'tenu' : ratio > 0 ? 'commence' : 'rien');

/** Jours tenus sur les jours comptés (les jours sans mesure ou à venir valent null). */
export function joursTenus(ratios: (number | null)[]): { tenus: number; comptes: number } {
  const comptes = ratios.filter((r): r is number => r != null);
  return { tenus: comptes.filter((r) => r >= 1).length, comptes: comptes.length };
}

/**
 * Jours tenus d'affilée jusqu'à `fin`, sans remonter avant `premier`. Avec `enCours` (la fin est aujourd'hui),
 * une journée pas encore tenue ne casse pas la série : elle n'est pas finie.
 */
export function serie(tenu: (j: Jour) => boolean, fin: Jour, premier: Jour, enCours = false, max = 400): number {
  let j = enCours && !tenu(fin) ? ajouterJours(fin, -1) : fin;
  let n = 0;
  while (n < max && j >= premier && tenu(j)) { n++; j = ajouterJours(j, -1); }
  return n;
}

export interface LigneTenus { code: string; tenus: number; comptes: number; serie: number }

/** Bloc facultatif ajouté à la synthèse de la semaine ou du mois. */
export function blocTenus(lignes: LigneTenus[], langue: Langue = 'fr'): string {
  const utiles = lignes.filter((l) => l.comptes > 0);
  if (!utiles.length) return '';
  const [titre, mot] = langue === 'en' ? ['Days kept', 'streak'] : ['Jours tenus', 'série'];
  return [`*${titre}*`, ...utiles.map((l) => `• ${l.code} : ${l.tenus}/${l.comptes} · ${mot} ${l.serie}`)].join('\n');
}

/** Plusieurs jours en un seul message, chacun avec son en-tête, du plus ancien au plus récent. */
export const messageGroupe = (textes: { jour: Jour; texte: string }[]): string => [...textes].sort((a, b) => (a.jour < b.jour ? -1 : 1)).map((t) => t.texte).join('\n\n\n');

/** Champs de la saisie d'un point : ses mesures, puis les pages de chaque livre suivi (comme dans Rapports). */
export function metriquesDeSaisie(metriques: Metrique[], livres: LivreSuivi[]): Metrique[] {
  return [...metriques, ...livres.filter((l) => l.actif).map((l): Metrique => ({ id: cleDuLivre(l.id), cle: cleDuLivre(l.id), type: 'nombre', nom: `Pages · ${l.titre}`, unite: 'p', cible: null, periode: 'jour', sens: 'plus', dansRapport: false }))];
}

export interface Envoi { le: string; destinataire: string; texte: string }
export interface FicheEnvoi { vue: Vue; debut: Jour; envois: Envoi[] }

export interface EntreeHistorique {
  cle: string; vue: Vue; debut: Jour;
  /** Dernier envoi (ISO). */
  le: string;
  destinataire: string | null;
  /** Texte parti d'ici ; null quand le jour a été envoyé depuis les Rapports (le texte se recompose du rapport). */
  texte: string | null;
}

/** Les comptes-rendus envoyés : les rapports marqués « envoyé » et les fiches d'envoi, du plus récent au plus ancien. */
export function historique(rapports: Pick<RapportLigne, 'jour' | 'envoye_a'>[], fiches: FicheEnvoi[]): EntreeHistorique[] {
  const parCle = new Map<string, EntreeHistorique>();
  for (const f of fiches) {
    const dernier = f.envois.at(-1);
    if (dernier) parCle.set(`${f.vue}:${f.debut}`, { cle: `${f.vue}:${f.debut}`, vue: f.vue, debut: f.debut, le: dernier.le, destinataire: dernier.destinataire, texte: dernier.texte });
  }
  for (const r of rapports) {
    if (!r.envoye_a) continue;
    const cle = `jour:${r.jour}`, deja = parCle.get(cle);
    const plusRecent = !deja || Date.parse(r.envoye_a) - Date.parse(deja.le) > 5000;
    if (plusRecent) parCle.set(cle, { cle, vue: 'jour', debut: r.jour, le: r.envoye_a, destinataire: null, texte: null });
  }
  return [...parCle.values()].sort((a, b) => (a.debut !== b.debut ? (a.debut < b.debut ? 1 : -1) : a.le < b.le ? 1 : -1));
}
