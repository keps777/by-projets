// Les thèmes et les liens présents dès la première ouverture (spec §49).
// Une tuile ouvre l'application elle-même (son schéma d'adresse) ; le site sert de secours quand il existe.
// Aucune adresse inventée : sans adresse d'application connue, le site, sinon un raccourci iOS à son nom.
import { APPLIS } from '../../apps/registre.ts';
import { lienRaccourci } from './adresses.ts';
import type { Lien, Theme } from './logique.ts';

type Entree = [id: string, nom: string, url: string, site?: string];
const R = (id: string, nom: string): Entree => [id, nom, lienRaccourci(`Ouvrir ${nom}`)];

const GROUPES: [id: string, nom: string, liens: Entree[]][] = [
  ['ia', 'IA', [
    ['claude', 'Claude', 'claude://', 'https://claude.ai/new'],
    ['chatgpt', 'ChatGPT', 'chatgpt://', 'https://chatgpt.com/'],
    ['gemini', 'Gemini', 'https://gemini.google.com/app'],
    ['grok', 'Grok', 'https://grok.com/'],
    ['perplexity', 'Perplexity', 'perplexity-app://', 'https://www.perplexity.ai/'],
    ['notebooklm', 'NotebookLM', 'https://notebooklm.google.com/']]],
  ['discussion', 'Discussion', [
    ['whatsapp', 'WhatsApp', 'whatsapp://app', 'https://web.whatsapp.com/'],
    ['messages', 'Messages', 'sms:'],
    ['messenger', 'Messenger', 'fb-messenger://', 'https://www.messenger.com/'],
    ['telegram', 'Telegram', 'tg://', 'https://web.telegram.org/'],
    ['discord', 'Discord', 'discord://', 'https://discord.com/app'],
    R('telephone', 'Téléphone'), R('facetime', 'FaceTime')]],
  ['mail', 'Mail', [
    ['mail', 'Mail', 'message://'],
    ['gmail', 'Gmail', 'googlegmail://', 'https://mail.google.com/'],
    ['outlook', 'Outlook', 'ms-outlook://', 'https://outlook.live.com/'],
    ['nouveau-mail', 'Nouveau mail', 'mailto:']]],
  ['photo', 'Photo et caméra', [R('camera', 'Appareil photo'), ['photos', 'Photos', 'photos-redirect://']]],
  ['reseaux', 'Réseaux', [
    ['tiktok', 'TikTok', 'snssdk1233://', 'https://www.tiktok.com/'],
    ['instagram', 'Instagram', 'instagram://', 'https://www.instagram.com/'],
    ['youtube', 'YouTube', 'youtube://', 'https://www.youtube.com/'],
    ['linkedin', 'LinkedIn', 'linkedin://', 'https://www.linkedin.com/'],
    ['facebook', 'Facebook', 'fb://', 'https://www.facebook.com/'],
    ['x', 'X', 'twitter://', 'https://x.com/'],
    ['snapchat', 'Snapchat', 'snapchat://', 'https://www.snapchat.com/']]],
  ['travail', 'Travail', [
    ['drive', 'Drive', 'googledrive://', 'https://drive.google.com/'],
    ['docs', 'Docs', 'googledocs://', 'https://docs.google.com/document/'],
    ['notion', 'Notion', 'notion://', 'https://www.notion.so/'],
    ['zoom', 'Zoom', 'zoomus://', 'https://zoom.us/join'],
    ['meet', 'Meet', 'gmeet://', 'https://meet.google.com/'],
    ['teams', 'Teams', 'msteams://', 'https://teams.microsoft.com/'],
    ['notes', 'Notes', 'mobilenotes://'],
    ['fichiers', 'Fichiers', 'shareddocuments://']]],
  ['creer', 'Créer', [
    ['canva', 'Canva', 'canvaeditor://', 'https://www.canva.com/'],
    ['capcut', 'CapCut', 'https://www.capcut.com/'],
    ['higgsfield', 'Higgsfield', 'https://higgsfield.ai/']]],
  ['organisation', 'Organisation', [
    ['calendrier', 'Calendrier', 'calshow://'],
    ['rappels', 'Rappels', 'x-apple-reminderkit://'],
    ['horloge', 'Horloge', 'clock-alarm://'],
    R('calculette', 'Calculatrice')]],
  ['argent', 'Argent', [
    ['wallet', 'Wallet', 'shoebox://'],
    R('banque', 'Ma banque'),
    ['paypal', 'PayPal', 'paypal://', 'https://www.paypal.com/']]],
  ['ecouter', 'Musique et vidéo', [
    ['musique', 'Musique', 'music://', 'https://music.apple.com/'],
    ['spotify', 'Spotify', 'spotify://', 'https://open.spotify.com/'],
    ['podcasts', 'Podcasts', 'podcasts://', 'https://podcasts.apple.com/'],
    ['netflix', 'Netflix', 'nflx://', 'https://www.netflix.com/']]],
  ['pratique', 'Pratique', [
    ['plans', 'Plans', 'maps://', 'https://maps.apple.com/'],
    ['google-maps', 'Google Maps', 'comgooglemaps://', 'https://maps.google.com/'],
    R('safari', 'Safari'),
    ['reglages', 'Réglages', 'app-prefs://'],
    ['sante', 'Santé', 'x-apple-health://']]]
];

export const SUITE = 'suite';
export const THEMES: Theme[] = [...GROUPES.map(([id, nom]) => ({ id, nom })), { id: SUITE, nom: 'Ma suite' }];
export const LIENS: Lien[] = [
  ...GROUPES.flatMap(([theme, , liens]) => liens.map(([id, nom, url]) => ({ id: `a-${id}`, theme, nom, url }))),
  ...APPLIS.map((a) => ({ id: `s-${a.id}`, theme: SUITE, nom: a.nom, url: a.base }))
];

/** Le site de secours des tuiles d'origine, par identifiant. */
export const SITES: Record<string, string> = Object.fromEntries(
  GROUPES.flatMap(([, , liens]) => liens.flatMap(([id, , , site]) => (site ? [[`a-${id}`, site]] : [])))
);

/** Le site à proposer si l'application ne s'ouvre pas : seulement tant que la tuile garde son adresse d'origine. */
export function siteDeSecours(l: Pick<Lien, 'id' | 'url'>): string | null {
  const origine = LIENS.find((o) => o.id === l.id);
  return origine && origine.url === l.url ? (SITES[l.id] ?? null) : null;
}
