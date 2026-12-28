// « Codisciple » (spec §36) : le défi de la semaine, les vrais échanges, la franchise. Fonctions pures.
import type { Jour } from '@core/types.ts';
import { ajouterJours, ecartJours } from '@core/dates.ts';
import type { Defi, Franchise } from './liens-modele.ts';

/** Une marque de plus ; après le but, on revient à zéro (pour corriger). */
export const marquer = (v: number, cible: number): number => (v >= cible ? 0 : v + 1);
/** Le défi après une marque : « relevé » quand ma part est faite. */
export function avecMarque(d: Defi, qui: 'moi' | 'lui', auj: Jour): Defi {
  const suite = { ...d, [qui]: marquer(d[qui], d.cible) };
  return { ...suite, releve: suite.moi >= suite.cible ? d.releve ?? auj : undefined };
}

/** Jours depuis le dernier vrai échange ; null tant que rien n'est noté. */
export function sansEchange(jours: (Jour | undefined)[], auj: Jour): number | null {
  const passes = jours.filter((j): j is Jour => !!j && j <= auj).sort();
  const dernier = passes.at(-1);
  return dernier ? ecartJours(dernier, auj) : null;
}
export function conseilEchange(n: number | null): { titre: string; suite: string } {
  if (n === null) return { titre: 'Aucun échange noté', suite: 'Touche ici quand vous vous serez vraiment parlé' };
  if (n === 0) return { titre: 'Vous vous êtes parlé aujourd’hui', suite: 'Rends grâce' };
  return { titre: `${n > 1 ? 'jours' : 'jour'} sans vrai échange`, suite: n >= 3 ? 'Appelle-le ce soir' : 'Touche ici après un vrai échange' };
}

export const QUESTIONS_FRANCHES = [
  'Ai-je prié chaque jour ?',
  'Ai-je lu et médité la Parole ?',
  'Ai-je une chute à confesser ?',
  'Ai-je témoigné ?',
  'Ai-je tenu ma promesse ?'
] as const;
export const jAiRepondu = (f: Franchise | undefined): boolean => !!f && (Object.keys(f.oui).length > 0 || !!f.mot);

/** Les huit dernières semaines (la plus ancienne d'abord) : vrai si nous avons répondu tous les deux. */
export function huitSemaines(l: Franchise[], lundi: Jour): { semaine: Jour; deux: boolean }[] {
  return Array.from({ length: 8 }, (_, i) => {
    const semaine = ajouterJours(lundi, -7 * (7 - i));
    const f = l.find((x) => x.id === semaine);
    return { semaine, deux: jAiRepondu(f) && !!f?.luiARepondu };
  });
}

/** Mes réponses, telles que je les relis avant de les partager. */
export function messageFranchise(f: Franchise | undefined): string {
  const lignes = QUESTIONS_FRANCHES.flatMap((q, i) => (f?.oui[i] === undefined ? [] : [`• ${q} ${f.oui[i] ? 'Oui' : 'Non'}`]));
  return ['Mes réponses de la semaine :', ...lignes, ...(f?.mot ? ['', f.mot] : [])].join('\n');
}
export const messageCourage = (defi: string): string => `Courage pour le défi de la semaine : « ${defi} ». Je prie pour toi.`;
