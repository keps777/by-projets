// Projets de prière en fonctions pures (spec §40) : N jours, chaîne de prière, veille.
import { ajouterJours, ecartJours, JOURS_LONGS, jourSemaine } from '@core/dates.ts';
import type { Jour } from '@core/types.ts';
import type { Projet, ProjetChaine, ProjetJours, ProjetVeille } from './modele.ts';

export const MOI = 'Moi';

export function avancement(p: Projet): { fait: number; sur: number } {
  if (p.type === 'jours') return { fait: Math.min(p.jours, p.faits.length), sur: p.jours };
  if (p.type === 'chaine') return { fait: creneaux(p).filter((c) => c.qui).length, sur: p.heures };
  return { fait: p.invites.filter((i) => i.oui).length, sur: p.invites.length };
}

/** Jour de fin d'une chaîne. */
export const finChaine = (p: ProjetChaine): Jour => ajouterJours(p.debut, Math.floor((p.heure + p.heures - 1) / 24));

export function enCours(p: Projet, auj: Jour): boolean {
  if (p.type === 'jours') return p.faits.length < p.jours;
  // Une chaîne ou une veille qui passe minuit reste en cours le lendemain.
  return (p.type === 'chaine' ? finChaine(p) : p.a <= p.de ? ajouterJours(p.jour, 1) : p.jour) >= auj;
}

// ---- N jours
export const jourCourant = (p: ProjetJours, auj: Jour) => Math.min(p.jours, p.faits.includes(auj) ? p.faits.length : p.faits.length + 1);

export function marquer(p: ProjetJours, jour: Jour): ProjetJours {
  return p.faits.length >= p.jours || p.faits.includes(jour) ? p : { ...p, faits: [...p.faits, jour].sort() };
}
export const basculerJour = (p: ProjetJours, jour: Jour): ProjetJours =>
  p.faits.includes(jour) ? { ...p, faits: p.faits.filter((j) => j !== jour) } : marquer(p, jour);

/** « fin samedi », « fin le 14 janvier » : au plus tôt, en priant chaque jour. */
export function finPrevue(p: ProjetJours, auj: Jour): string {
  const restent = p.jours - p.faits.length;
  if (restent <= 0) return 'terminé';
  const fin = ajouterJours(auj, p.faits.includes(auj) ? restent : restent - 1);
  const d = ecartJours(auj, fin);
  return d === 0 ? 'dernier jour' : d < 7 ? `fin ${JOURS_LONGS[jourSemaine(fin)]}` : `fin le ${jourCourt(fin)}`;
}

/** Le chemin en serpent : `parLigne` ronds, une ligne sur deux à l'envers. */
export function serpent(n: number, parLigne = 7): { n: number; col: number; ligne: number }[] {
  return Array.from({ length: n }, (_, i) => {
    const ligne = Math.floor(i / parLigne), c = i % parLigne;
    return { n: i + 1, ligne, col: ligne % 2 ? parLigne - 1 - c : c };
  });
}

// ---- chaîne de prière
export interface Creneau { i: number; jour: Jour; heure: number; qui: string; priee: boolean }
export function creneaux(p: ProjetChaine): Creneau[] {
  return Array.from({ length: p.heures }, (_, i) => {
    const h = p.heure + i;
    return { i, jour: ajouterJours(p.debut, Math.floor(h / 24)), heure: h % 24, qui: p.prises[i]?.qui ?? '', priee: !!p.prises[i]?.priee };
  });
}

// ---- dates et textes
const format = new Intl.DateTimeFormat('fr-CA', { day: 'numeric', month: 'long', timeZone: 'UTC' });
const bref = new Intl.DateTimeFormat('fr-CA', { day: 'numeric', month: 'short', timeZone: 'UTC' });
const long = new Intl.DateTimeFormat('fr-CA', { weekday: 'long', day: 'numeric', month: 'long', timeZone: 'UTC' });
const date = (j: Jour) => new Date(`${j}T12:00:00Z`);
export const jourCourt = (j: Jour) => format.format(date(j));
export const jourBref = (j: Jour) => bref.format(date(j));
export const jourEnLettres = (j: Jour) => { const t = long.format(date(j)); return t.charAt(0).toUpperCase() + t.slice(1); };
/** 1230 → « 20 h 30 » ; 840 → « 14 h ». */
export const heureLue = (minutes: number) => `${Math.floor(minutes / 60)} h${minutes % 60 ? ` ${String(Math.floor(minutes % 60)).padStart(2, '0')}` : ''}`;
const hhmm = (t: string) => { const [h, m] = t.split(':').map(Number); return !h && !m ? 'minuit' : heureLue(h * 60 + (m || 0)); };
export const plage = (p: ProjetVeille) => `${hhmm(p.de)} à ${hhmm(p.a)}`;

export function sousTitre(p: Projet, auj: Jour): string {
  if (p.type === 'jours') return p.faits.length >= p.jours ? 'Terminé' : `Jour ${jourCourant(p, auj)} · ${finPrevue(p, auj)}`;
  if (p.type === 'chaine') {
    const fin = finChaine(p);
    return `${p.debut === fin ? jourCourt(p.debut) : `${jourBref(p.debut)} – ${jourBref(fin)}`} · heures prises`;
  }
  return `${jourCourt(p.jour)} · ${plage(p)}`;
}

/** Les personnes engagées dans ces projets, sans doublon (moi non compris). */
export function engagees(projets: readonly Projet[], nomDe: (id: string) => string | undefined): number {
  const noms = new Set<string>();
  const ajouter = (n?: string) => { const t = n?.trim().toLocaleLowerCase('fr'); if (t && t !== MOI.toLowerCase()) noms.add(t); };
  for (const p of projets) {
    for (const id of p.avec) ajouter(nomDe(id));
    if (p.type === 'chaine') Object.values(p.prises).forEach((h) => ajouter(h.qui));
    if (p.type === 'veille') p.invites.forEach((i) => ajouter(i.nom));
  }
  return noms.size;
}
