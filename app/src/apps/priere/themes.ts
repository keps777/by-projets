// Les thèmes de prière en fonctions pures (spec §22) : les cinq moments, qu'on peut retirer, et ceux qu'on ajoute.
import { MOMENTS, NOMS_MOMENTS, type Bulletin, type Durees, type Moment, type Themes } from './modele.ts';

export interface Theme { cle: string; nom: string; /** Le moment d'origine ; null pour un thème ajouté. */ moment: Moment | null }

export const cleTheme = (id: string): string => `t:${id}`;

export const listeThemes = (t: Themes): Theme[] => [
  ...MOMENTS.filter((m) => !t.retires.includes(m)).map((m) => ({ cle: m, nom: NOMS_MOMENTS[m], moment: m })),
  ...t.ajoutes.map((x) => ({ cle: cleTheme(x.id), nom: x.nom, moment: null }))
];

const nu = (s: string) => s.normalize('NFD').replace(/\p{Diacritic}/gu, '').toLowerCase().replace(/\s+/g, ' ').trim();

/** Ajoute un thème. Un nom déjà là n'est pas doublé ; le nom d'un moment retiré le remet. */
export function ajouter(t: Themes, nom: string, id: string): { themes: Themes; cle: string } | null {
  const n = nom.replace(/\s+/g, ' ').trim().slice(0, 40);
  if (!n) return null;
  const moment = MOMENTS.find((m) => nu(NOMS_MOMENTS[m]) === nu(n));
  if (moment) return { themes: remettre(t, moment), cle: moment };
  const deja = t.ajoutes.find((x) => nu(x.nom) === nu(n));
  if (deja) return { themes: t, cle: cleTheme(deja.id) };
  return { themes: { ...t, ajoutes: [...t.ajoutes, { id, nom: n }] }, cle: cleTheme(id) };
}

/** Retire un thème : un moment d'origine pourra être remis, un thème ajouté disparaît. */
export function retirer(t: Themes, cle: string): Themes {
  const moment = MOMENTS.find((m) => m === cle);
  if (moment) return t.retires.includes(moment) ? t : { ...t, retires: [...t.retires, moment] };
  return { ...t, ajoutes: t.ajoutes.filter((x) => cleTheme(x.id) !== cle) };
}

export const remettre = (t: Themes, m: Moment): Themes => ({ ...t, retires: t.retires.filter((x) => x !== m) });

/** Le thème d'un bulletin, s'il existe encore ; sinon le bulletin est « sans thème » et garde son propre onglet. */
export const themeDe = (b: Bulletin, themes: readonly Theme[]): string | null => (b.theme && themes.some((x) => x.cle === b.theme) ? b.theme : null);

/** Les durées de la prière guidée : un moment retiré est sauté, sans perdre sa durée réglée. */
export const dureesSans = (d: Durees, retires: readonly Moment[]): Durees =>
  Object.fromEntries(MOMENTS.map((m) => [m, retires.includes(m) ? 0 : d[m]])) as Durees;
