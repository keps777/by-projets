// Données de « Mes apps » : des fiches « portails:apps: » (spec §44), à part de celles des portails.
import { nouvelId } from '@core/ids.ts';
import { PREFIXES, ecrireFiche, fiches, supprimerFiche } from '../../apps/commun/donnees.ts';
import { adresseOuvrable } from './adresses.ts';
import { LIENS, THEMES } from './defauts.ts';
import { assembler, deplacer, fusion, type Groupe, type Lien, type Ordres, type Theme } from './logique.ts';

export const P = `${PREFIXES.portails}apps:`;

function lire(): { themes: Theme[]; liens: Lien[]; ordres: Ordres } {
  const themes: Theme[] = [], liens: Lien[] = [], ordres: Ordres = { themes: [], liens: {} };
  for (const f of fiches<unknown>(P)) {
    const [genre, a, b] = f.etiquette.slice(P.length).split(':');
    if (genre === 'theme') themes.push(f.valeur as Theme);
    else if (genre === 'lien') liens.push(f.valeur as Lien);
    else if (genre === 'ordre' && a === 'themes') ordres.themes = f.valeur as string[];
    else if (genre === 'ordre' && a === 'liens') ordres.liens[b] = f.valeur as string[];
  }
  return { themes, liens, ordres };
}

/** Tous les thèmes et leurs liens, masqués compris, dans l'ordre choisi. */
export function contenu(): Groupe[] {
  const f = lire();
  return assembler(fusion(THEMES, f.themes), fusion(LIENS, f.liens), f.ordres);
}

const groupes = () => contenu();
const theme = (id: string): Theme | undefined => groupes().find((g) => g.theme.id === id)?.theme;
export const lien = (id: string): Lien | undefined => groupes().flatMap((g) => g.liens).find((l) => l.id === id);
const ecrireLien = (l: Lien) => ecrireFiche(`${P}lien:${l.id}`, l);
const ecrireTheme = (t: Theme) => ecrireFiche(`${P}theme:${t.id}`, t);

/** Ajoute ou corrige un lien ; null si le nom manque, si le thème n'existe pas ou si l'adresse est refusée. */
export function enregistrerLien(l: { id?: string; theme: string; nom: string; url: string }): string | null {
  const nom = l.nom.trim();
  const url = adresseOuvrable(l.url);
  if (!nom || !url || !theme(l.theme)) return null;
  const id = l.id ?? nouvelId();
  ecrireLien({ id, theme: l.theme, nom, url, masque: l.id ? !!lien(id)?.masque : false });
  return id;
}
export function masquerLien(id: string, masque: boolean): void {
  const l = lien(id);
  if (l) ecrireLien({ ...l, masque });
}
/** Ce qui est d'origine est noté « supprimé » (on peut le remettre) ; un ajout s'efface. */
export function supprimerLien(id: string): void {
  const origine = LIENS.find((l) => l.id === id);
  if (origine) ecrireLien({ ...origine, supprime: true });
  else supprimerFiche(`${P}lien:${id}`);
}
export function deplacerLien(id: string, sens: -1 | 1): void {
  const g = groupes().find((x) => x.liens.some((l) => l.id === id));
  if (g) ecrireFiche(`${P}ordre:liens:${g.theme.id}`, deplacer(g.liens.map((l) => l.id), id, sens));
}

export function enregistrerTheme(t: { id?: string; nom: string }): string | null {
  const nom = t.nom.trim();
  if (!nom) return null;
  const id = t.id ?? nouvelId();
  ecrireTheme({ id, nom, masque: !!theme(id)?.masque });
  return id;
}
export function masquerTheme(id: string, masque: boolean): void {
  const t = theme(id);
  if (t) ecrireTheme({ ...t, masque });
}
/** Le thème part avec tout ce qu'il contient. */
export function supprimerTheme(id: string): void {
  for (const l of groupes().find((g) => g.theme.id === id)?.liens ?? []) supprimerLien(l.id);
  const origine = THEMES.find((t) => t.id === id);
  if (origine) ecrireTheme({ ...origine, supprime: true });
  else supprimerFiche(`${P}theme:${id}`);
  supprimerFiche(`${P}ordre:liens:${id}`);
}
export function deplacerTheme(id: string, sens: -1 | 1): void {
  ecrireFiche(`${P}ordre:themes`, deplacer(groupes().map((g) => g.theme.id), id, sens));
}

/** Noms des thèmes et liens d'origine supprimés. */
export function supprimes(): string[] {
  const f = lire();
  return [...f.themes, ...f.liens].filter((x) => x.supprime).map((x) => x.nom);
}
export function remettre(): void {
  const f = lire();
  for (const t of f.themes) if (t.supprime) supprimerFiche(`${P}theme:${t.id}`);
  for (const l of f.liens) if (l.supprime) supprimerFiche(`${P}lien:${l.id}`);
}
