// « Mes parents et Moi » (spec §36) : qui je suis, les jours sans nouvelles, la prière du jour. Fonctions pures.
import type { Jour } from '@core/types.ts';
import { versUtc } from '@core/dates.ts';
import { sansEchange } from './codisciple.ts';
import { de, pluriel } from './logique.ts';
import type { Moment, Qui } from './modele.ts';
import type { Dit, Sujet } from './liens-modele.ts';

export interface Parent { suivi: boolean; nom: string; tel?: string }
export type Famille = Record<Qui, Parent>;
export const QUI: Qui[] = ['pere', 'mere'];
export const familleVide = (): Famille => ({ pere: { suivi: false, nom: '' }, mere: { suivi: false, nom: '' } });
export const suivis = (f: Famille): Qui[] => QUI.filter((q) => f[q].suivi);

/** En tête d'une carte : le prénom donné, sinon « Mon père », « Ma mère ». */
export const nomParent = (f: Famille, q: Qui): string => f[q].nom.trim() || (q === 'pere' ? 'Mon père' : 'Ma mère');
/** Au milieu d'une phrase que je dis : « pour mon père ». */
export const leMien = (f: Famille, q: Qui): string => f[q].nom.trim() || (q === 'pere' ? 'mon père' : 'ma mère');
/** Au milieu d'une phrase qui me parle : « prie pour ton père ». Sans précision : le seul suivi, ou les deux. */
export function pourQui(f: Famille, qui?: Qui): string {
  const q = qui ?? (suivis(f).length === 1 ? suivis(f)[0] : undefined);
  return q ? f[q].nom.trim() || (q === 'pere' ? 'ton père' : 'ta mère') : 'tes parents';
}
/** Sous la carte de la liste : ceux que je suis. */
export const resume = (f: Famille): string => suivis(f).map((q) => nomParent(f, q)).join(' · ') || 'Mon père, ma mère';

/** Ce qui porte sur « les deux » vaut pour chacun. */
export const concerne = (x: { qui?: Qui }, q: Qui): boolean => !x.qui || x.qui === q;

/** Jours depuis le dernier échange : noté, une parole notée ou un moment vécu. null tant que rien n'est noté. */
export function joursSansNouvelles(q: Qui, d: { echanges: Jour[]; dits: Dit[]; moments: Moment[] }, auj: Jour): number | null {
  return sansEchange([
    ...d.echanges,
    ...d.dits.filter((x) => concerne(x, q)).map((x) => x.jour),
    ...d.moments.filter((m) => m.vecu && concerne(m, q)).map((m) => m.jour)
  ], auj);
}
/** À partir de là, le chiffre passe au rouge. */
export const SEUIL_SANS_NOUVELLES = 7;
export function nouvelles(n: number | null): { chiffre: string; mot: string; alerte: boolean } {
  if (n === null) return { chiffre: '—', mot: 'aucun échange noté', alerte: false };
  if (n === 0) return { chiffre: '0', mot: 'parlé aujourd’hui', alerte: false };
  return { chiffre: String(n), mot: `${n > 1 ? 'jours' : 'jour'} sans nouvelles`, alerte: n >= SEUIL_SANS_NOUVELLES };
}

export interface PriereDuJour { texte: string; qui?: Qui }
/**
 * Le sujet du jour : les miens à tour de rôle (ceux d'un parent que je ne suis pas attendent) ;
 * sans sujet à moi, une proposition, pour l'un puis pour l'autre. `saut` : « Un autre sujet ».
 */
export function priereDuJour(jour: Jour, saut: number, sujets: Sujet[], f: Famille, propositions: readonly string[]): PriereDuJour {
  const les = suivis(f);
  const miens: PriereDuJour[] = sujets
    .filter((s) => s.pour === 'eux' && !s.exauce && (!s.qui || !les.length || les.includes(s.qui)))
    .map((s) => ({ texte: s.texte, qui: s.qui }));
  const autour: (Qui | undefined)[] = les.length ? les : [undefined];
  const idees = propositions.flatMap((texte) => autour.map((qui): PriereDuJour => ({ texte, qui })));
  const tous = [...miens, ...idees];
  const rang = Math.round(versUtc(jour) / 86_400_000) % (miens.length || idees.length);
  return tous[(rang + saut) % tous.length];
}

/** Les titres proposés pour une date : les anniversaires de ceux que je suis. */
export function ideesDeDates(f: Famille): string[] {
  const les = suivis(f);
  const anniversaires = les.map((q) => `Anniversaire ${de(leMien(f, q))}`);
  return [...anniversaires, ...(les.length === 2 ? ['Leur mariage'] : []), 'Un jour important'];
}
export const titreDesMots = (f: Famille): string => {
  const les = suivis(f);
  return les.length === 1 ? (les[0] === 'pere' ? 'Ce qu’il m’a dit' : 'Ce qu’elle m’a dit') : 'Ce qu’ils m’ont dit';
};
export const priesCeMois = (n: number): string => (n ? `Tu as prié ${pluriel(n, 'jour')} ce mois.` : 'Aucun jour de prière noté ce mois.');
export const MESSAGE_NOUVELLES = 'Bonjour, je pense à toi. Comment vas-tu ?';
