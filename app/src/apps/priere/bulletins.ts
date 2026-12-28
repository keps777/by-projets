// Les bulletins de prière en fonctions pures (spec §22) : lire un texte collé, cocher « j'ai prié », modifier sans perdre.
import type { Jour } from '@core/types.ts';
import type { Bulletin, Point } from './modele.ts';

const NUMERO = /^(?:\(\d{1,3}\)|\d{1,3}\s*[.)°/](?!\d)|\d{1,3}\s*[-–—](?=\s)|\d\uFE0F?\u20E3|\u{1F51F})\s*/u;
const PUCE = /^(?:[-–—]|[•●▪◦‣·✓✔☐□►➤➢❖]|\*(?=\s)|\p{Extended_Pictographic}\uFE0F?)\s*/u;
const marque = (ligne: string): RegExp | null => (NUMERO.test(ligne) ? NUMERO : PUCE.test(ligne) ? PUCE : null);

/**
 * Un texte collé → les sujets. Les numéros font foi (les tirets restent alors sous leur sujet) ; sinon les puces ;
 * sans aucune marque, chaque ligne est un sujet. Une ligne sans marque suit le sujet du dessus.
 */
export function lireSujets(texte: string): { titre: string; sujets: string[] } {
  const lignes = texte.split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
  const numerotes = lignes.filter((l) => NUMERO.test(l)).length >= 2;
  const debute = (l: string) => (numerotes ? (NUMERO.test(l) ? NUMERO : null) : marque(l));
  const premier = lignes.findIndex((l) => debute(l));
  const marquees = lignes.filter((l) => debute(l)).length;
  if (premier < 0 || (marquees < 2 && premier > 0)) return { titre: '', sujets: lignes.map((l) => l.replace(marque(l) ?? '', '').trim()).filter(Boolean) };

  const avant = lignes.slice(0, premier).join(' ').replace(/^[*_\s]+|[*_:\s]+$/g, '');
  const sujets: string[] = [];
  for (const l of lignes.slice(premier)) {
    const m = debute(l);
    if (m) sujets.push(l.replace(m, '').trim());
    else sujets[sujets.length - 1] += `\n${l}`;
  }
  return { titre: avant.length <= 80 ? avant : '', sujets: sujets.map((s) => s.trim()).filter(Boolean) };
}

/** Les sujets remis en texte, pour les modifier. */
export const composer = (sujets: readonly Point[]): string => sujets.map((s, i) => `${i + 1}. ${s.texte.replace(/\n/g, '\n   ')}`).join('\n');

const nu = (t: string) => t.toLowerCase().replace(/\s+/g, ' ').trim();

/** De nouveaux textes : un sujet inchangé (ou corrigé à la même place) garde son identifiant, donc ses coches. */
export function remplacer(b: Bulletin, textes: readonly string[], nouvelId: () => string): Bulletin {
  const libres = [...b.sujets];
  const prendre = (i: number) => (i < 0 ? undefined : libres.splice(i, 1)[0]);
  const memes = textes.map((t) => prendre(libres.findIndex((s) => nu(s.texte) === nu(t))));
  const sujets = textes.map((texte, i) => {
    const ancien = memes[i] ?? (textes.length === b.sujets.length ? prendre(libres.findIndex((s) => s.id === b.sujets[i].id)) : undefined);
    return { id: ancien?.id ?? nouvelId(), texte };
  });
  return { ...b, sujets };
}

/** Les sujets priés ce jour-là (ceux qui existent encore). */
export const faitsDu = (b: Bulletin, jour: Jour): string[] => (b.faits[jour] ?? []).filter((id) => b.sujets.some((s) => s.id === id));

/** « J'ai prié » : bascule un sujet pour ce jour. Les jours passés sont gardés (les 400 derniers). */
export function basculer(b: Bulletin, sujet: string, jour: Jour): Bulletin {
  const du = b.faits[jour] ?? [];
  const nouveaux = du.includes(sujet) ? du.filter((id) => id !== sujet) : [...du, sujet];
  const faits = { ...b.faits, [jour]: nouveaux };
  if (!nouveaux.length) delete faits[jour];
  const jours = Object.keys(faits).sort().slice(-400);
  return { ...b, faits: Object.fromEntries(jours.map((j) => [j, faits[j]])) };
}

/** Le dernier jour prié avant aujourd'hui. */
export function dernierAvant(b: Bulletin, auj: Jour): { jour: Jour; n: number } | null {
  const jour = Object.keys(b.faits).filter((j) => j < auj && faitsDu(b, j).length).sort().at(-1);
  return jour ? { jour, n: faitsDu(b, jour).length } : null;
}

/** Combien de jours le bulletin a été prié en entier. */
export const joursComplets = (b: Bulletin): number => (b.sujets.length ? Object.keys(b.faits).filter((j) => faitsDu(b, j).length === b.sujets.length).length : 0);
