// Les outils de chaque portail : ceux d'origine (adresses publiques) et ceux que la personne ajoute ou corrige (spec §37).
import type { NomSigne } from '../commun/signes.ts';
import { adresseSure } from './adresses.ts';

export type Portail = 'demander' | 'parler' | 'publier' | 'travailler' | 'creer';
export interface Lien { id: string; portail: Portail; nom: string; url: string; supprime?: boolean }

export const PORTAILS: { id: Portail; nom: string; signe: NomSigne }[] = [
  { id: 'demander', nom: 'Demander', signe: 'bulle' }, { id: 'parler', nom: 'Parler', signe: 'combine' }, { id: 'publier', nom: 'Publier', signe: 'avion' },
  { id: 'travailler', nom: 'Travailler', signe: 'mallette' }, { id: 'creer', nom: 'Créer', signe: 'palette' }
];

const d = (id: string, portail: Portail, nom: string, url: string): Lien => ({ id: `d-${id}`, portail, nom, url });
export const DEFAUTS: Lien[] = [
  d('claude', 'demander', 'Claude', 'https://claude.ai/new'),
  d('chatgpt', 'demander', 'ChatGPT', 'https://chatgpt.com/'),
  d('gemini', 'demander', 'Gemini', 'https://gemini.google.com/app'),
  d('grok', 'demander', 'Grok', 'https://grok.com/'),
  d('notebooklm', 'demander', 'NotebookLM', 'https://notebooklm.google.com/'),
  d('whatsapp', 'parler', 'WhatsApp', 'https://wa.me/'),
  d('telegram', 'parler', 'Telegram', 'https://t.me/'),
  d('messages', 'parler', 'Messages', 'sms:'),
  d('messenger', 'parler', 'Messenger', 'https://www.messenger.com/'),
  d('tiktok', 'publier', 'TikTok', 'https://www.tiktok.com/'),
  d('instagram', 'publier', 'Instagram', 'https://www.instagram.com/'),
  d('linkedin', 'publier', 'LinkedIn', 'https://www.linkedin.com/'),
  d('youtube', 'publier', 'YouTube', 'https://www.youtube.com/'),
  d('gmail', 'travailler', 'Gmail', 'https://mail.google.com/'),
  d('drive', 'travailler', 'Drive', 'https://drive.google.com/'),
  d('docs', 'travailler', 'Docs', 'https://docs.google.com/document/'),
  d('notion', 'travailler', 'Notion', 'https://www.notion.so/'),
  d('zoom', 'travailler', 'Zoom', 'https://zoom.us/join'),
  d('canva', 'creer', 'Canva', 'https://www.canva.com/'),
  d('capcut', 'creer', 'CapCut', 'https://www.capcut.com/'),
  d('higgsfield', 'creer', 'Higgsfield', 'https://higgsfield.ai/')
];

/** Tous les liens visibles : les fiches remplacent ou retirent ceux d'origine ; les ajouts suivent, dans l'ordre. */
export function fusion(fiches: Lien[]): Lien[] {
  const par = new Map(fiches.map((l) => [l.id, l]));
  const origine = new Set(DEFAUTS.map((l) => l.id));
  return [...DEFAUTS.map((l) => par.get(l.id) ?? l), ...fiches.filter((l) => !origine.has(l.id))]
    .filter((l) => !l.supprime && !!l.nom && adresseSure(l.url) !== null);
}
export const duPortail = (liens: Lien[], portail: Portail): Lien[] => liens.filter((l) => l.portail === portail);

const PAR_ADRESSE: [RegExp, NomSigne][] = [
  [/claude/, 'plume'], [/chatgpt|openai/, 'bulle'], [/gemini|higgsfield/, 'etincelle'], [/grok/, 'eclair'], [/notebooklm|docs\.google|googledocs/, 'feuille'],
  [/perplexity|google\.[a-z.]+\/search/, 'loupe'], [/wa\.me|whatsapp|zoom|meet\.google|teams|facetime|visio/, 'combine'], [/t\.me|telegram|^tg:/, 'avion'],
  [/^sms:|messages/, 'bulle'], [/messenger/, 'eclair'], [/tiktok|snssdk|spotify|music/, 'note'], [/instagram|photo/, 'appareil'], [/linkedin/, 'mallette'],
  [/youtube|youtu\.be|netflix|vimeo/, 'lecture'], [/mail|^mailto:/, 'lettre'], [/drive|dropbox|onedrive/, 'dossier'], [/notion|trello|asana/, 'cases'],
  [/canva|figma/, 'palette'], [/capcut/, 'ciseaux'], [/slack|discord/, 'diese'], [/^tel:/, 'combine']
];
const PAR_PORTAIL: Record<Portail, NomSigne> = { demander: 'loupe', parler: 'bulle', publier: 'avion', travailler: 'feuille', creer: 'palette' };

export function signeDe(l: { url: string; portail: Portail; id?: string }): NomSigne {
  const u = l.url.toLowerCase();
  if (l.id === 'd-notebooklm') return 'carnet';
  if (/zoom|meet\.google|teams\.|zoommtg|zoomus/.test(u)) return 'visio';
  if (u.startsWith('tel:') || u.includes('wa.me') || u.startsWith('whatsapp:')) return 'combine';
  return PAR_ADRESSE.find(([r]) => r.test(u))?.[1] ?? PAR_PORTAIL[l.portail];
}

/** Nom proposé d'après l'adresse : « https://www.perplexity.ai/x » → « Perplexity ». */
export function nomPropose(saisie: string): string {
  const url = adresseSure(saisie);
  if (!url || !/^https?:/.test(url)) return '';
  const morceaux = new URL(url).hostname.replace(/^www\./, '').split('.');
  if (morceaux.every((m) => /^\d+$/.test(m))) return '';
  const nom = morceaux.length > 1 ? morceaux[morceaux.length - 2] : morceaux[0];
  return nom.charAt(0).toUpperCase() + nom.slice(1);
}

/** Colonnes du clavier pour `n` touches (la touche « Ajouter » comprise). */
export const colonnes = (n: number): number => (n <= 3 ? 3 : n === 5 ? 5 : n === 6 || n === 9 ? 3 : 4);
