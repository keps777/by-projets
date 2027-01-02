// La nouvelle RDQD en liste (spec §21) : les étapes, le passage collé, la page écrite au cahier. Fonctions pures.
import { LIVRES, trouverLivre } from '@core/bible.ts';
import { NOMS_EN } from '../../data/actions/bible.ts';
import type { Bloc } from './modele.ts';
import { refBloc } from './modele.ts';

export const ETAPES_LISTE = [
  { nom: 'Attente devant Dieu', court: 'attente', minutes: 5 },
  { nom: 'Lecture du passage', court: 'lecture du passage', minutes: 5 },
  { nom: 'Méditation du passage', court: 'méditation', minutes: 15 },
  { nom: 'Prières sur chaque point', court: 'prières', minutes: 5 },
  { nom: 'Titre de la RDQD', court: 'titre', minutes: 1 }
] as const;

/** Secondes qui restent à une étape (négatif : le temps est dépassé). */
export const restant = (etape: number, passeMs: number): number => ETAPES_LISTE[etape].minutes * 60 - Math.floor(passeMs / 1000);
/** « 4:12 », « +1:05 ». */
export function compte(secondes: number): string {
  const s = Math.abs(secondes);
  return `${secondes < 0 ? '+' : ''}${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
}

// ---- le passage collé

export interface PassageColle { l: number; nom: string; c: number; de: number; a: number; cite: string }

const VERSIONS = /[\s,(–—-]*\(?\b(?:LSG|LSV|SG21|S21|BDS|NEG|NBS|PDV|DBY|DRB|FMAR|KJV|NKJV|NIV|ESV|Louis Segond(?: 1910| 21)?|Segond(?: 21)?|Darby|Martin(?: 1744)?|King James(?: Version)?)\)?\s*$/i;
const REF = /^[\s(—–-]*((?:[1-3]\s*)?\p{L}[\p{L}’' .]*?)\s*(\d{1,3})(?:\s*[:.]\s*(\d{1,3})(?:\s*[-–]\s*(\d{1,3}))?)?\s*\)?\s*([«"“].*)?$/u;
const invisibles = /[\u00ad\u200b-\u200f\u202a-\u202e\u2066-\u2069\ufeff]/g;
const sansAccent = (t: string) => t.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]/g, '');

export function lireReference(ligne: string): Omit<PassageColle, 'cite'> & { reste: string } | null {
  const m = ligne.replace(invisibles, '').trim().replace(VERSIONS, '').match(REF);
  if (!m) return null;
  const nom = m[1].replace(/\.$/, '').trim();
  const fr = trouverLivre(nom);
  const l = fr ? LIVRES.indexOf(fr) : NOMS_EN.findIndex((x) => sansAccent(x) === sansAccent(nom));
  const c = Number(m[2]);
  if (l < 0 || c < 1 || c > LIVRES[l].chapitres) return null;
  const de = m[3] ? Number(m[3]) : 0;
  return { l, nom: fr ? fr.nom : NOMS_EN[l], c, de, a: m[4] ? Math.max(de, Number(m[4])) : de, reste: (m[5] ?? '').trim() };
}

const propre = (lignes: string[]) => lignes.join(' ').replace(/\s+/g, ' ').trim().replace(/^[«"“]\s*/, '').replace(/\s*[»"”]$/, '');

/**
 * Un texte collé : une ou plusieurs références et leurs versets. La référence peut précéder le texte (« Actes 3:6 « … » »)
 * ou le suivre (copie d'une application de Bible). Sans aucune référence reconnue : liste vide.
 */
export function lirePassages(texte: string): PassageColle[] {
  const lignes = texte.replace(/\r/g, '').replace(invisibles, '').split(/[\n\u2028\u2029]/).map((x) => x.trim()).filter(Boolean);
  const refs = lignes.map(lireReference);
  if (!refs.some(Boolean)) return [];
  const enTete = !!refs[0];
  const sortie: PassageColle[] = [];
  let attente: string[] = [];
  lignes.forEach((ligne, i) => {
    const r = refs[i];
    if (!r) {
      if (enTete) { const p = sortie[sortie.length - 1]; p.cite = propre([p.cite, ligne]); } else attente.push(ligne);
      return;
    }
    const { reste, ...ref } = r;
    sortie.push({ ...ref, cite: propre([...attente, reste]) });
    attente = [];
  });
  if (attente.length) { const p = sortie[sortie.length - 1]; p.cite = propre([p.cite, ...attente]); }
  return sortie;
}

// ---- les prières numérotées

const NUMERO = /^(\d{1,2})[.)](?:\s+|$)/;

/**
 * La prière d'un point telle qu'elle s'écrit au cahier : une ligne par paragraphe. Sans numéro écrit, celui du point
 * est ajouté ; s'il a numéroté lui-même (1., 2.), ses numéros restent seuls, sous « Point n » s'il faut les distinguer.
 */
export function lignesPriere(texte: string, n: number, seulPoint: boolean): string[] {
  const lignes = texte.split('\n').map((x) => x.trim()).filter((x) => x && !/^\d{1,2}[.)]$/.test(x));
  if (!lignes.length) return [];
  const m = lignes[0].match(NUMERO);
  if (!m) return [`${n}. ${lignes[0]}`, ...lignes.slice(1)];
  return seulPoint || (lignes.length === 1 && Number(m[1]) === n) ? lignes : [`Point ${n}`, ...lignes];
}

/** La touche Entrée dans une prière : la ligne suivante est numérotée (1., 2.) ; sur un numéro vide, la liste s'arrête. */
export function entreeNumerotee(texte: string, position: number): { texte: string; position: number } {
  const debut = texte.lastIndexOf('\n', position - 1) + 1;
  const ligne = texte.slice(debut, position), avant = texte.slice(0, position), apres = texte.slice(position);
  const m = ligne.match(NUMERO);
  const pose = (t: string) => ({ texte: t + apres, position: t.length });
  if (m && !ligne.slice(m[0].length).trim()) return pose(texte.slice(0, debut));
  if (m) return pose(`${avant}\n${Number(m[1]) + 1}. `);
  if (debut === 0) return ligne.trim() ? pose(`1. ${ligne.trimStart()}\n2. `) : pose('1. ');
  return pose(`${avant}\n`);
}

// ---- la page du cahier

export interface PageRdqd { titre: string; heures: string; /** Le lieu de la rencontre. */ endroit?: string; attente: string; /** Le texte libre d'une méditation collée (sans titre de partie). */ libre?: string; blocs: Bloc[]; prieres: Record<string, string>; pas: string }

const html = (t: string) => t.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const paragraphes = (t: string) => t.split('\n').map((x) => x.trim()).filter(Boolean).map((x) => `<p>${html(x)}</p>`).join('');

/** Les points dans l'ordre, numérotés d'un bout à l'autre (les prières reprennent ces numéros). */
export const pointsNumerotes = (blocs: Bloc[]) => blocs.flatMap((b) => b.points).filter((p) => p.t.trim()).map((p, i) => ({ ...p, n: i + 1 }));

export function prieresEcrites(blocs: Bloc[], prieres: Record<string, string>): string[] {
  const points = pointsNumerotes(blocs);
  return points.flatMap((x) => lignesPriere(prieres[x.id] ?? '', x.n, points.length === 1));
}

export function pageHtml(p: PageRdqd): string {
  const passages = p.blocs.map((b) => {
    const points = b.points.filter((x) => x.t.trim()).map((x) => `<li>${html(x.t.trim()).replace(/\n/g, '<br>')}</li>`).join('');
    return `<p><strong>${html(refBloc(b))}</strong>${b.cite ? ` « ${html(b.cite)} »` : ''}</p>${points ? `<ol>${points}</ol>` : ''}`;
  }).join('');
  const prieres = prieresEcrites(p.blocs, p.prieres).map((x) => `<p>${html(x)}</p>`).join('');
  const entete = [p.heures, p.endroit?.trim()].filter(Boolean).join(' · ');
  return [
    `<h1>${html(p.titre)}</h1>`,
    entete ? `<p>${html(entete)}</p>` : '',
    p.attente.trim() ? `<h2>Attente devant Dieu</h2>${paragraphes(p.attente)}` : '',
    paragraphes(p.libre ?? ''),
    passages,
    prieres ? `<h2>Prières sur chaque point</h2>${prieres}` : '',
    p.pas.trim() ? `<h2>Pas d’obéissance</h2>${paragraphes(p.pas)}` : ''
  ].join('');
}
