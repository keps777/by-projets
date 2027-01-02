// Données de Winning - General (spec §29) : le contenu de départ de « Le Chemin » (chiffré, dans l'app), et par-dessus
// tout ce qui est écrit ensuite, en fiches « winning:ch: » du compte. Les contacts et les sorties ne sont que des fiches.
import { magasin } from '../../data/magasin.svelte.ts';
import { aujourdhui } from '../../data/temps.svelte.ts';
import { PREFIXES, ecrireFiche, enregistrerTemps, fiches, lireFiche, supprimerFiche } from '../commun/donnees.ts';

export type Doc = Record<string, unknown>;
export type Base = Record<string, { id: string; data: Doc }[]>;
interface Ecrit { v?: Doc; efface?: boolean }

const P = `${PREFIXES.winning}ch:`;
const RAPPORT = `${PREFIXES.winning}ch-rapport:`;
const CONTACTS = 'crm/contacts';
const SORTIES = 'crm/sorties';

/** La clé qui ouvre le contenu : gardée dans le compte, jamais dans le code. */
export const cleContenu = (): string | null => lireFiche<{ k: string }>(`${PREFIXES.winning}cle`)?.k ?? null;

/** `data/users/<id>/crm/...` devient `crm/...` : il n'y a qu'un compte. */
export const normaliser = (chemin: string): string => chemin.replace(/^data\/users\/[^/]+\//, '');
const couper = (chemin: string) => { const i = chemin.lastIndexOf('/'); return { col: chemin.slice(0, i), id: chemin.slice(i + 1) }; };

/** Les fiches d'une collection (un seul niveau), ou la fiche d'un document. */
const ecrits = (chemin: string) => fiches<Ecrit>(`${P}${chemin}`).filter((f) => {
  const reste = f.etiquette.slice(P.length + chemin.length);
  return reste === '' || (reste.startsWith('/') && !reste.slice(1).includes('/'));
});

export function lireCollection(base: Base, chemin: string): { id: string; data: Doc }[] {
  const col = normaliser(chemin);
  const tous = new Map((base[col] ?? []).map((d) => [d.id, d.data]));
  for (const f of ecrits(col)) {
    const id = f.etiquette.slice(P.length + col.length + 1);
    if (!id) continue;
    if (f.valeur.efface) tous.delete(id);
    else if (f.valeur.v) tous.set(id, f.valeur.v);
  }
  return [...tous].map(([id, data]) => ({ id, data }));
}

export function lireDoc(base: Base, chemin: string): Doc | null {
  const c = normaliser(chemin), ecrit = lireFiche<Ecrit>(P + c);
  if (ecrit) return ecrit.efface ? null : ecrit.v ?? null;
  const { col, id } = couper(c);
  return base[col]?.find((d) => d.id === id)?.data ?? null;
}

/** Change dès qu'une fiche de ce chemin change : le cadre ne relit que ce qui a bougé. */
export const signature = (chemin: string): string =>
  ecrits(normaliser(chemin)).map((f) => `${f.etiquette}@${f.note.updated_at}:${f.note.texte.length}`).join('|');

export function ecrire(base: Base, chemin: string, doc: Doc | null): void {
  const c = normaliser(chemin), { col, id } = couper(c), avant = lireDoc(base, c);
  if (doc) ecrireFiche<Ecrit>(P + c, { v: doc });
  else if (base[col]?.some((d) => d.id === id)) ecrireFiche<Ecrit>(P + c, { efface: true });
  else supprimerFiche(P + c);
  if (col === SORTIES) sortieAuRapport(base, id, avant, doc);
  if (col === CONTACTS) contactAuRapport(c, avant, doc);
}

const personnes = (n: number) => (n ? [{ cle: 'nombre:personnes', type: 'nombre' as const, num: n }] : []);

/** Une sortie terminée : son temps et les personnes rencontrées vont au point EVANG, au jour où elle a commencé. */
function sortieAuRapport(base: Base, id: string, avant: Doc | null, doc: Doc | null): void {
  if (!doc?.fin || avant?.fin) return;
  const debut = new Date(String(doc.debut)), secondes = (Date.parse(String(doc.fin)) - debut.getTime()) / 1000;
  const n = lireCollection(base, CONTACTS).filter((d) => d.data.sortieId === id).length;
  enregistrerTemps('EVANG', debut.toLocaleDateString('sv-SE'), secondes, personnes(n));
}

/** Une personne notée hors sortie compte au point EVANG ; une décision compte au point ÂMES. Retirer annule. */
function contactAuRapport(chemin: string, avant: Doc | null, doc: Doc | null): void {
  const etiquette = RAPPORT + chemin;
  const deja = lireFiche<{ pers?: string | null; ame?: string | null }>(etiquette) ?? {};
  const oter = (sid?: string | null) => { if (sid) magasin.supprimer('saisies', sid); return null; };
  let { pers = null, ame = null } = deja;
  if (!doc) { pers = oter(pers); ame = oter(ame); }
  else {
    if (!avant && !doc.sortieId) pers = enregistrerTemps('EVANG', aujourdhui(), 0, personnes(1));
    if (doc.decision && !avant?.decision) ame = enregistrerTemps('ÂMES', aujourdhui(), 0, [{ cle: 'nombre:ames', type: 'nombre', num: 1 }]);
    if (!doc.decision) ame = oter(ame);
  }
  if (pers !== (deja.pers ?? null) || ame !== (deja.ame ?? null)) ecrireFiche(etiquette, { pers, ame });
}
