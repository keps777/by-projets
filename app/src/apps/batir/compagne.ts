// « Future compagne » (spec §36) : la date visée, les deux livres, les buts. Fonctions pures. Rien n'est prérempli.
import type { Jour, Mois } from '@core/types.ts';
import { moisDe } from '@core/dates.ts';
import { nomMois } from './logique.ts';
import type { But, Livre, LivreId } from './liens-modele.ts';

export const cibleEnMots = (cible: Mois): string => `${nomMois(cible)} ${cible.slice(0, 4)}`;
export const cibleTitre = (cible: Mois): string => cibleEnMots(cible).replace(/^./, (c) => c.toUpperCase());
/** Mois entiers d'ici le premier jour du mois visé. */
export function moisRestants(cible: Mois, auj: Jour): number {
  const ecart = (Number(cible.slice(0, 4)) - Number(auj.slice(0, 4))) * 12 + Number(cible.slice(5, 7)) - Number(auj.slice(5, 7));
  return auj.slice(8) === '01' || ecart <= 0 ? ecart : ecart - 1;
}
export function delaiEnMots(cible: Mois, auj: Jour): string {
  if (cible === moisDe(auj)) return 'c’est ce mois-ci';
  if (cible < moisDe(auj)) return 'date passée';
  const n = moisRestants(cible, auj);
  return n < 1 ? 'dans moins d’un mois' : `dans ${n} mois`;
}

export const PAGES_DU_LIVRE = 100;
export const DEUX_LIVRES: { id: LivreId; titre: string; chapitres: string[] }[] = [
  { id: 'moi', titre: 'Ce qu’une femme devrait savoir sur moi', chapitres: ['Spirituel', 'Habitudes', 'Physique', 'Intellectuel', 'Amoureux'] },
  { id: 'elle', titre: 'Ce que j’aimerai savoir sur une femme', chapitres: ['Spirituel', 'Habitudes', 'Physique', 'Intellectuel', 'Amoureuse'] }
];
/** La page atteinte ; `avant` garde celle du début de journée, pour compter les pages du jour. */
export function noterPage(l: Livre | null, page: number, auj: Jour): Livre {
  const p = Math.min(PAGES_DU_LIVRE, Math.max(0, Math.round(page) || 0));
  return { page: p, avant: l ? (l.jour === auj ? l.avant : l.page) : p, jour: auj };
}
export const pagesDuJour = (l: Livre | null, auj: Jour): number => (l && l.jour === auj ? Math.max(0, l.page - l.avant) : 0);

export const DOMAINES = ['Spirituel', 'Caractère', 'Finances', 'Foyer', 'Sagesse'] as const;
/** Ce mois-ci : tout ce qui reste, et ce qui a été fait dans le mois. */
export const butsDuMois = (l: But[], auj: Jour): But[] =>
  l.filter((b) => !b.fait || moisDe(b.fait) === moisDe(auj)).sort((a, b) => a.cree.localeCompare(b.cree) || a.id.localeCompare(b.id));
/** Une barre par domaine qui a des buts : faits sur total. */
export const parDomaine = (l: But[]) => DOMAINES.flatMap((domaine) => {
  const les = l.filter((b) => b.domaine === domaine);
  return les.length ? [{ domaine, faits: les.filter((b) => b.fait).length, total: les.length }] : [];
});
