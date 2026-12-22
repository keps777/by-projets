// Le format texte des méditations (spec §21) : écriture pour le partage, lecture d'un texte collé. Fonctions pures.
//   RDQD, 21/12/26
//   21h47-22h48 (1h01)
//
//   Actes 3:6-7 « … »
//   1. …
import type { Jour } from '@core/types.ts';
import { LIVRES, trouverLivre } from '@core/bible.ts';
import { NOMS_EN } from '../../data/actions/bible.ts';
import type { Bloc, Genre, Rencontre } from './modele.ts';
import { nomGenre, refBloc, trier } from './modele.ts';

const d2 = (n: number): string => String(n).padStart(2, '0');
export const heure = (minutes: number): string => `${Math.floor(minutes / 60)}h${d2(minutes % 60)}`;
/** « 1h01 », « 45 min ». */
export function duree(secondes: number): string {
  const m = Math.round(secondes / 60);
  return m >= 60 ? `${Math.floor(m / 60)}h${d2(m % 60)}` : `${m} min`;
}
export const dateCourte = (j: Jour): string => `${j.slice(8, 10)}/${j.slice(5, 7)}/${j.slice(2, 4)}`;

export const ligneHeures = (r: Pick<Rencontre, 'debut' | 'fin' | 'secondes'>): string =>
  r.debut != null && r.fin != null ? `${heure(r.debut)}-${heure(r.fin)} (${duree(r.secondes)})` : r.secondes ? `(${duree(r.secondes)})` : '';

const PREFIXE: Record<Genre, string> = { point: '', question: `${nomGenre('question')} : `, priere: `${nomGenre('priere')} : `, obeir: `${nomGenre('obeir')} : ` };

export function versTexte(r: Pick<Rencontre, 'jour' | 'debut' | 'fin' | 'secondes' | 'blocs' | 'libre'>): string {
  const tete = [`RDQD, ${dateCourte(r.jour)}`, ligneHeures(r)].filter(Boolean).join('\n');
  const corps = trier(r.blocs).map((b) => [b.cite ? `${refBloc(b)} « ${b.cite} »` : refBloc(b), ...b.points.filter((p) => p.t.trim()).map((p, i) => `${i + 1}. ${PREFIXE[p.g]}${p.t.trim()}`)].join('\n'));
  return [tete, r.libre.trim(), ...corps].filter(Boolean).join('\n\n');
}

// ---- lecture d'un texte collé

export interface Lu {
  jour: Jour | null; debut: number | null; fin: number | null; secondes: number;
  blocs: Bloc[]; libre: string;
}

const normaliser = (t: string): string => t.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]/g, '');

function livreDe(nom: string): { l: number; nom: string } | null {
  const fr = trouverLivre(nom);
  if (fr) return { l: LIVRES.indexOf(fr), nom: fr.nom };
  const n = normaliser(nom);
  const en = NOMS_EN.findIndex((x) => normaliser(x) === n);
  return en >= 0 ? { l: en, nom: NOMS_EN[en] } : null;
}

const RE_REF = /^\s*((?:[1-3]\s*)?\p{L}[\p{L}’' .]*?)\s*(\d{1,3})(?:\s*[:.]\s*(\d{1,3})(?:\s*[-–]\s*(\d{1,3}))?)?\s*([«"“].*)?$/u;

function lireRef(ligne: string): { l: number; nom: string; c: number; de: number; a: number; reste: string } | null {
  const m = ligne.match(RE_REF);
  if (!m) return null;
  const livre = livreDe(m[1].replace(/\.$/, '').trim());
  const c = Number(m[2]);
  if (!livre || c < 1 || c > LIVRES[livre.l].chapitres) return null;
  const de = m[3] ? Number(m[3]) : 0;
  return { ...livre, c, de, a: m[4] ? Math.max(de, Number(m[4])) : de, reste: (m[5] ?? '').trim() };
}

const RE_DATE = /(\d{1,2})[/.](\d{1,2})[/.](\d{4}|\d{2})/;
const RE_HEURES = /(\d{1,2})\s*h\s*(\d{2})?\s*(?:[-–]|à)\s*(\d{1,2})\s*h\s*(\d{2})?/;
const RE_DUREE = /\(\s*(?:(\d{1,2})\s*h\s*(\d{2})?|(\d{1,3})\s*min)\s*\)/;

function lireJour(t: string): Jour | null {
  const m = t.match(RE_DATE);
  if (!m) return null;
  const [j, mois, a] = [Number(m[1]), Number(m[2]), Number(m[3].length === 2 ? '20' + m[3] : m[3])];
  const d = new Date(Date.UTC(a, mois - 1, j));
  return d.getUTCDate() === j && d.getUTCMonth() === mois - 1 ? `${a}-${d2(mois)}-${d2(j)}` : null;
}

const RE_POINT = /^\s*(\d{1,3})\s*[.)]\s+(.*)$/;
const RE_GENRE = /^(Question|Prière|Obéir)\s*:\s*/i;
const GENRE_DE: Record<string, Genre> = { question: 'question', priere: 'priere', obeir: 'obeir' };

/** Lit un texte au format RDQD. Rien n'est perdu : ce qui n'est ni passage ni point numéroté est gardé tel quel. */
export function analyser(texte: string): Lu {
  const lignes = texte.replace(/\r/g, '').split('\n');
  const lu: Lu = { jour: null, debut: null, fin: null, secondes: 0, blocs: [], libre: '' };
  const libre: string[] = [];
  let bloc: Bloc | null = null;
  let suite = false; // la ligne précédente était un point (ou sa suite) : celle-ci le continue
  let entete = true;
  let n = 0;

  for (let i = 0; i < lignes.length; i++) {
    const brute = lignes[i];
    const ligne = brute.trim();
    if (!ligne) { suite = false; if (libre.length && !bloc) libre.push(''); continue; }

    if (entete) {
      let reste = ligne.replace(/^RDQD\b\s*[,:–-]?\s*/i, '');
      let pris = reste !== ligne;
      const jour = lu.jour ? null : lireJour(reste);
      if (jour) { lu.jour = jour; reste = reste.replace(RE_DATE, ''); pris = true; }
      const h = reste.match(RE_HEURES);
      if (h && lu.debut == null) {
        lu.debut = Number(h[1]) * 60 + Number(h[2] ?? 0); lu.fin = Number(h[3]) * 60 + Number(h[4] ?? 0);
        lu.secondes = ((lu.fin - lu.debut + 1440) % 1440) * 60;
        reste = reste.replace(RE_HEURES, ''); pris = true;
      }
      const d = reste.match(RE_DUREE);
      if (d) { if (!lu.secondes) lu.secondes = d[3] ? Number(d[3]) * 60 : Number(d[1]) * 3600 + Number(d[2] ?? 0) * 60; reste = reste.replace(RE_DUREE, ''); pris = true; }
      if (pris) { const r = reste.replace(/^[\s,;:–-]+|[\s,;:–-]+$/g, ''); if (r) libre.push(r); continue; }
      entete = false;
    }

    const ref = lireRef(ligne);
    if (ref) {
      let cite = ref.reste;
      // Citation ouverte sur plusieurs lignes : on la lit jusqu'au guillemet fermant.
      if (cite.startsWith('«') && !cite.includes('»')) {
        let j = i + 1;
        while (j < lignes.length && !lignes[j].includes('»') && !RE_POINT.test(lignes[j]) && !lireRef(lignes[j])) j++;
        if (j < lignes.length && lignes[j].includes('»')) { cite = [cite, ...lignes.slice(i + 1, j + 1).map((x) => x.trim())].filter(Boolean).join(' '); i = j; }
      }
      cite = cite.replace(/^[«"“]\s*/, '').replace(/\s*[»"”]$/, '');
      bloc = { id: `c${++n}`, l: ref.l, nom: ref.nom, c: ref.c, de: ref.de, a: ref.a, cite, nb: 0, points: [] };
      lu.blocs.push(bloc); suite = false;
      continue;
    }

    if (!bloc) { libre.push(brute.trimEnd()); continue; }
    const num = ligne.match(RE_POINT);
    if (!num && suite) { bloc.points[bloc.points.length - 1].t += '\n' + ligne; continue; }
    let t = (num ? num[2] : ligne).trim();
    const cle = t.startsWith('★');
    if (cle) t = t.slice(1).trim();
    const g = t.match(RE_GENRE);
    if (g) t = t.slice(g[0].length);
    if (!t) continue;
    bloc.points.push({ id: `p${++n}`, g: g ? GENRE_DE[normaliser(g[1])] : 'point', cle, t });
    suite = true;
  }
  lu.libre = libre.join('\n').trim();
  return lu;
}
