// Obéissances à Dieu du jour (spec §7.2) : une liste attendue chaque jour, avec un état (à faire, en cours, fait, fait avec étoile + commentaire). Fonctions pures.
export type EtatObeissance = 'afaire' | 'encours' | 'fait' | 'etoile';
export interface Obeissance { id: string; texte: string; etat: EtatObeissance; commentaire: string; /** Revient chaque jour (modèle). */ quotidienne: boolean }
/** Ce qui est gardé pour un jour : texte et état des seules lignes touchées ou ajoutées ce jour-là. */
export interface LigneJour { id: string; t: string; e: EtatObeissance; c: string }
/** `q` : quand elle revient. Absent = chaque jour ; sinon un jour de la semaine (lun, mer, ven, dim), « 2e-dernier-lun » ou « premier-ven ». */
export interface LigneModele { id: string; t: string; q?: Quand }
export type Quand = 'lun' | 'mer' | 'ven' | 'dim' | '2e-dernier-lun' | 'premier-ven';
const QUAND: Quand[] = ['lun', 'mer', 'ven', 'dim', '2e-dernier-lun', 'premier-ven'];

/** Jour de la semaine (0 = lundi) et quantième d'une date AAAA-MM-JJ. */
function infos(jour: string): { sem: number; jm: number; fin: number } {
  const d = new Date(`${jour}T12:00:00Z`);
  return { sem: (d.getUTCDay() + 6) % 7, jm: d.getUTCDate(), fin: new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth() + 1, 0)).getUTCDate() };
}
/** Une obéissance du modèle compte-t-elle ce jour-là ? */
export function revientCeJour(q: Quand | undefined, jour: string): boolean {
  if (!q) return true;
  const { sem, jm, fin } = infos(jour);
  switch (q) {
    case 'lun': return sem === 0; case 'mer': return sem === 2; case 'ven': return sem === 4; case 'dim': return sem === 6;
    case 'premier-ven': return sem === 4 && jm <= 7;
    case '2e-dernier-lun': return sem === 0 && ((jm >= 8 && jm <= 14) || jm + 7 > fin);
  }
}

/** Les obéissances de départ (modèle), tant que l'utilisateur n'a pas fait sa propre liste. */
export const MODELE_PAR_DEFAUT: LigneModele[] = [
  ...[
    'Prier 2 h, de 00h00 à 02h05', 'Rencontre dynamique quotidienne (RDQD) 1 h, de 02h05 à 03h10', 'Lire la Bible 1 h, de 03h10 à 04h15', 'Dormir, de 04h20 à 08h00',
    'Communion avec Dieu 1 h', 'Prier pour la journée 30 min', 'Prier avec les autres 25 min', 'Lecture chrétienne 1 h, de 23h00 à 00h00 (sauf le vendredi)',
    'Lire la Bible de 02h00 à 03h00', 'Méditer de 03h00 à 04h00', 'Me reposer de 04h00 à 08h30', 'Me préparer pour la journée de 08h30 à 09h00',
    'Travailler pour Hydro-Québec et prier de 09h00 à 12h00', 'Manger, échanger avec mes collègues et écrire des messages de suivi de 12h00 à 13h00',
    'Travailler pour Hydro-Québec, prier, avancer pour NexG-TT, écrire aux contacts et répondre sur WhatsApp de 13h00 à 17h00', 'Prêcher l’Évangile en 1 à 1 et suivre les contacts de 17h00 à 18h00',
    'Manger, me reposer, passer du temps avec ma fréquentation et planifier notre mariage de 18h00 à 20h00',
    'Avancer dans mes projets personnels (EN VRAI, NexG-TT, Le Chemin, AfriMove, AssureMe, Aurora, LutherLife, MyScribe) de 20h00 à 21h00',
    'Temps libre utile (repos, vidéo pertinente, suivis des contacts) de 21h00 à 23h00', 'Conquête de soi à Christ', 'Conquête du monde à Christ'
  ].map((t, i): LigneModele => ({ id: `defaut-${String(i + 1).padStart(2, '0')}`, t })),
  { id: 'defaut-lun-1', t: 'Jeûner de 00h00 à 18h00', q: 'lun' }, { id: 'defaut-lun-2', t: 'Cuisiner pour la semaine de 21h00 à 23h00', q: 'lun' },
  { id: 'defaut-lun-3', t: 'Vérifier que mon logement est propre de 21h00 à 22h00', q: 'lun' }, { id: 'defaut-lun-4', t: 'Laver et sécher mes habits', q: '2e-dernier-lun' },
  { id: 'defaut-mer-1', t: 'Progrès spirituel dans la FDL, de 21h00 à 00h00', q: 'mer' },
  { id: 'defaut-ven-1', t: 'Nuit de prière de 00h00 à 06h00, avec l’église le vendredi de 23h00 au samedi 06h00', q: 'ven' },
  { id: 'defaut-ven-2', t: 'Communion fraternelle puis repos de 06h00 à 12h00', q: 'ven' },
  { id: 'defaut-pv-1', t: 'Remettre mon don à Dieu pour le mois précédent (15 % de mes entrées des deux dernières semaines)', q: 'premier-ven' },
  { id: 'defaut-pv-2', t: 'Préparer et remettre les dons au Fr Yannick, au Fr Johann et à un autre frère', q: 'premier-ven' },
  { id: 'defaut-pv-3', t: 'Épargner pour ma première maison', q: 'premier-ven' }, { id: 'defaut-pv-4', t: 'Épargner pour la célébration de mon mariage', q: 'premier-ven' },
  { id: 'defaut-dim-1', t: 'Bilan de mes finances de 21h00 à 22h00', q: 'dim' }
];

export const ETATS: { valeur: EtatObeissance; label: string; court: string }[] = [
  { valeur: 'afaire', label: 'À faire', court: '○' },
  { valeur: 'encours', label: 'En cours', court: '◐' },
  { valeur: 'fait', label: 'Fait', court: '✓' },
  { valeur: 'etoile', label: 'Fait avec étoile', court: '★' }
];
export const libelleEtat = (e: EtatObeissance): string => ETATS.find((x) => x.valeur === e)?.label ?? 'À faire';
export const estEtat = (v: unknown): v is EtatObeissance => v === 'afaire' || v === 'encours' || v === 'fait' || v === 'etoile';
export const estFait = (e: EtatObeissance): boolean => e === 'fait' || e === 'etoile';

/** La liste d'un jour : d'abord les obéissances quotidiennes du modèle (avec l'état gardé ce jour, sinon « à faire »), puis les lignes propres au jour. */
export function obeissancesDuJour(modele: LigneModele[], jour: LigneJour[], date?: string): Obeissance[] {
  const parId = new Map(jour.map((l) => [l.id, l]));
  const modeles = modele.filter((m) => !date || parId.has(m.id) || revientCeJour(m.q, date)).map((m): Obeissance => { const l = parId.get(m.id); return { id: m.id, texte: l?.t || m.t, etat: l?.e ?? 'afaire', commentaire: l?.c ?? '', quotidienne: true }; });
  const ids = new Set(modele.map((m) => m.id));
  const propres = jour.filter((l) => !ids.has(l.id)).map((l): Obeissance => ({ id: l.id, texte: l.t, etat: l.e, commentaire: l.c, quotidienne: false }));
  return [...modeles, ...propres];
}

/** Lecture tolérante d'un JSON enregistré (liste de lignes). */
export function lireLignes<T>(texte: string | null | undefined, valider: (x: unknown) => T | null): T[] {
  try { const j = JSON.parse(texte ?? '{}'); return Array.isArray(j?.items) ? (j.items as unknown[]).map(valider).filter((x): x is T => x !== null) : []; } catch { return []; }
}
export const ligneJour = (x: unknown): LigneJour | null => {
  const o = x as Record<string, unknown> | null;
  return o && typeof o.id === 'string' && typeof o.t === 'string' ? { id: o.id, t: o.t, e: estEtat(o.e) ? o.e : 'afaire', c: typeof o.c === 'string' ? o.c : '' } : null;
};
export const ligneModele = (x: unknown): LigneModele | null => {
  const o = x as Record<string, unknown> | null;
  return o && typeof o.id === 'string' && typeof o.t === 'string' ? { id: o.id, t: o.t, ...(QUAND.includes(o.q as Quand) ? { q: o.q as Quand } : {}) } : null;
};

/** Bilan du jour : combien sont faites (avec ou sans étoile) sur combien attendues. */
export function bilan(l: Obeissance[]): { faites: number; total: number; etoiles: number } {
  return { faites: l.filter((o) => estFait(o.etat)).length, total: l.length, etoiles: l.filter((o) => o.etat === 'etoile').length };
}
