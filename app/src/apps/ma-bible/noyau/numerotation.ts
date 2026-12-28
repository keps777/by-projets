// Les numérotations (spec §38). Référence des surlignages : Darby (la version par défaut de /bible, où ils sont nés) ;
// référence de la navigation et du compteur : les chapitres de Louis Segond. Fonctions pures.
import { SUITES_LSG, SUITES_MARTIN, VERSETS_LSG } from './tables.ts';

export type Ref = [chapitre: number, verset: number];
interface Carte { direct: Map<string, Ref[]>; inverse: Map<string, Ref> }

function construire(suites: string): Map<number, Carte> {
  const livres = new Map<number, Carte>();
  for (const s of suites.split(';')) {
    if (!s) continue;
    const [l, c, v, n, c2, v2, largeur = 1] = s.split(',').map(Number);
    let carte = livres.get(l);
    if (!carte) livres.set(l, (carte = { direct: new Map(), inverse: new Map() }));
    for (let i = 0; i < n; i++) {
      const cibles = Array.from({ length: largeur }, (_, k): Ref => [c2, v2 + i + k]);
      // Deux entrées pour un même verset : il est à cheval sur deux chapitres Darby.
      carte.direct.set(`${c}.${v + i}`, [...(carte.direct.get(`${c}.${v + i}`) ?? []), ...cibles]);
      for (const [a, b] of cibles) if (!carte.inverse.has(`${a}.${b}`)) carte.inverse.set(`${a}.${b}`, [c, v + i]);
    }
  }
  return livres;
}
const LSG = construire(SUITES_LSG), MARTIN = construire(SUITES_MARTIN);
const carteDe = (version: string, l: number): Carte | undefined => (version === 'darby' ? undefined : (version === 'martin' ? MARTIN : LSG).get(l));

/** Le ou les versets Darby qui portent le verset (c, v) d'une version. */
export const versDarby = (version: string, l: number, c: number, v: number): Ref[] => carteDe(version, l)?.direct.get(`${c}.${v}`) ?? [[c, v]];
/** Le verset d'une version qui porte le verset Darby (c, v). */
export const depuisDarby = (version: string, l: number, c: number, v: number): Ref => carteDe(version, l)?.inverse.get(`${c}.${v}`) ?? [c, v];

const tailles = VERSETS_LSG.map((t) => t.split(',').map(Number));
export const nbChapitres = (l: number): number => tailles[l]?.length ?? 0;
/** Nombre de versets d'un chapitre (Louis Segond). */
export const nbVersets = (l: number, c: number): number => tailles[l]?.[c - 1] ?? 0;

/** Ce chapitre est-il numéroté autrement que dans Darby ? */
export const chapitreDiffere = (version: string, l: number, c: number): boolean => {
  const d = carteDe(version, l)?.direct;
  return !!d && [...d.keys()].some((k) => Number(k.split('.')[0]) === c);
};
