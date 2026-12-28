// Les thèmes et les liens présents dès la première ouverture (spec §49). Les sites viennent des portails (§37).
// Aucun schéma inventé : sans adresse fiable, l'application passe par un raccourci iOS à son nom.
import { DEFAUTS as PORTAILS } from '../../apps/portails/liens.ts';
import { APPLIS } from '../../apps/registre.ts';
import { lienRaccourci } from './adresses.ts';
import type { Lien, Theme } from './logique.ts';

const portail = (id: string): string => PORTAILS.find((l) => l.id === `d-${id}`)!.url;
type Entree = [id: string, nom: string, url: string];
const P = (id: string, nom: string): Entree => [id, nom, portail(id)];
const R = (id: string, nom: string): Entree => [id, nom, lienRaccourci(`Ouvrir ${nom}`)];

const GROUPES: [id: string, nom: string, liens: Entree[]][] = [
  ['ia', 'IA', [P('claude', 'Claude'), P('chatgpt', 'ChatGPT'), P('gemini', 'Gemini'), P('grok', 'Grok'),
    ['perplexity', 'Perplexity', 'https://www.perplexity.ai/'], P('notebooklm', 'NotebookLM')]],
  ['discussion', 'Discussion', [['whatsapp', 'WhatsApp', 'whatsapp://app'], P('messages', 'Messages'), P('messenger', 'Messenger'),
    ['telegram', 'Telegram', 'tg://'], ['discord', 'Discord', 'https://discord.com/app'], R('telephone', 'Téléphone'), R('facetime', 'FaceTime')]],
  ['mail', 'Mail', [R('mail', 'Mail'), ['gmail', 'Gmail', 'googlegmail://'], ['outlook', 'Outlook', 'ms-outlook://'],
    ['nouveau-mail', 'Nouveau mail', 'mailto:']]],
  ['photo', 'Photo et caméra', [R('camera', 'Appareil photo'), R('photos', 'Photos')]],
  ['reseaux', 'Réseaux', [P('tiktok', 'TikTok'), P('instagram', 'Instagram'), P('youtube', 'YouTube'), P('linkedin', 'LinkedIn'),
    ['facebook', 'Facebook', 'https://www.facebook.com/'], ['x', 'X', 'https://x.com/'], ['snapchat', 'Snapchat', 'https://www.snapchat.com/']]],
  ['travail', 'Travail', [P('drive', 'Drive'), P('docs', 'Docs'), P('notion', 'Notion'), P('zoom', 'Zoom'),
    ['meet', 'Meet', 'https://meet.google.com/'], ['teams', 'Teams', 'https://teams.microsoft.com/'], R('notes', 'Notes'), R('fichiers', 'Fichiers')]],
  ['creer', 'Créer', [P('canva', 'Canva'), P('capcut', 'CapCut'), P('higgsfield', 'Higgsfield')]],
  ['organisation', 'Organisation', [R('calendrier', 'Calendrier'), R('rappels', 'Rappels'), R('horloge', 'Horloge'), R('calculette', 'Calculatrice')]],
  ['argent', 'Argent', [R('wallet', 'Wallet'), R('banque', 'Ma banque'), ['paypal', 'PayPal', 'https://www.paypal.com/']]],
  ['ecouter', 'Musique et vidéo', [['musique', 'Musique', 'https://music.apple.com/'], ['spotify', 'Spotify', 'https://open.spotify.com/'],
    ['podcasts', 'Podcasts', 'https://podcasts.apple.com/'], ['netflix', 'Netflix', 'https://www.netflix.com/']]],
  ['pratique', 'Pratique', [['plans', 'Plans', 'https://maps.apple.com/'], ['google-maps', 'Google Maps', 'comgooglemaps://'],
    R('safari', 'Safari'), R('reglages', 'Réglages'), R('sante', 'Santé')]]
];

export const SUITE = 'suite';
export const THEMES: Theme[] = [...GROUPES.map(([id, nom]) => ({ id, nom })), { id: SUITE, nom: 'Ma suite' }];
export const LIENS: Lien[] = [
  ...GROUPES.flatMap(([theme, , liens]) => liens.map(([id, nom, url]) => ({ id: `a-${id}`, theme, nom, url }))),
  ...APPLIS.map((a) => ({ id: `s-${a.id}`, theme: SUITE, nom: a.nom, url: a.base }))
];
