// Les adresses que « Mes apps » accepte d'ouvrir (spec §44) : celles des portails (§37), les applications de la suite,
// les raccourcis iOS et le schéma d'une autre application. Vérifiées à la saisie et encore à l'affichage.
import { adresseSure, estWeb } from '../../apps/portails/adresses.ts';
import { APPLIS } from '../../apps/registre.ts';

/** Schémas qui pourraient exécuter du code ou montrer un contenu trompeur. */
const INTERDITS = ['javascript', 'x-javascript', 'livescript', 'mocha', 'vbscript', 'data', 'file', 'filesystem', 'blob', 'about', 'intent', 'view-source', 'chrome', 'jar', 'ws', 'wss', 'ftp'];
/** Ceux-là sont jugés par la règle des portails, sans seconde chance. */
const STRICTS = ['http', 'https', 'tel', 'sms', 'mailto'];
const RACCOURCI = 'shortcuts://run-shortcut?name=';

export const deLaSuite = (url: string): boolean => APPLIS.some((a) => a.base === url);

/** L'adresse prête à ouvrir, ou null si elle n'est pas permise. */
export function adresseOuvrable(saisie: unknown): string | null {
  if (typeof saisie !== 'string') return null;
  const brut = saisie.trim();
  if (!brut || brut.length > 2000 || /[\u0000-\u001f\u007f]/.test(brut)) return null;
  if (brut.startsWith('/')) return deLaSuite(brut) ? brut : null;
  const sure = adresseSure(brut);
  if (sure) return sure;
  const schema = /^([a-z][a-z0-9+.-]*):/i.exec(brut)?.[1].toLowerCase();
  if (!schema || INTERDITS.includes(schema) || STRICTS.includes(schema) || /[\s<>"]/.test(brut)) return null;
  return brut;
}

/** L'adresse qui lance le raccourci iOS de ce nom (format documenté par Apple). */
export const lienRaccourci = (nom: string): string => RACCOURCI + encodeURIComponent(nom.trim());

/** Le nom du raccourci que lance cette adresse, ou null si ce n'en est pas un. */
export function nomRaccourci(url: string): string | null {
  if (!url.startsWith(RACCOURCI)) return null;
  try { return decodeURIComponent(url.slice(RACCOURCI.length).split('&')[0]) || null; } catch { return null; }
}

/** S'ouvre dans un nouvel onglet : seulement les sites. */
export const nouvelOnglet = (url: string): boolean => estWeb(url);
