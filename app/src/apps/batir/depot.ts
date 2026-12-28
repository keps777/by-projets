// Ce que les trois liens de « Bâtir » lisent et écrivent (spec §36), pour la personne choisie.
import type { Jour } from '@core/types.ts';
import { lundiDe } from '@core/dates.ts';
import { nouvelId } from '@core/ids.ts';
import { aujourdhui } from '../../data/temps.svelte.ts';
import { preparer } from '../../screens/rapports/calcul.ts';
import { donneesRapport } from '../../screens/rapports/donnees.ts';
import { ecrireFiche, fiches, lireFiche, PREFIXES, supprimerFiche } from '../commun/donnees.ts';
import { avecEtat, type Sources } from './dirigeant.ts';
import { noterPage } from './compagne.ts';
import { cle } from './magasin.ts';
import type { But, Consigne, Defi, Demande, Dit, EtatConsigne, Etape, Franchise, Lettre, Limite, Livre, LivreId, Mariage, Priee, Question, Sujet } from './liens-modele.ts';

function collection<T extends { id: string }>(type: string) {
  return {
    tous: (): T[] => fiches<T>(cle(`${type}:`)).map((f) => f.valeur),
    un: (id: string): T | undefined => lireFiche<T>(cle(`${type}:${id}`)) ?? undefined,
    garder: (v: T): void => ecrireFiche(cle(`${type}:${v.id}`), v),
    retirer: (id: string): void => supprimerFiche(cle(`${type}:${id}`))
  };
}
export const sujets = collection<Sujet>('sujet');
export const consignes = collection<Consigne>('consigne');
export const demandes = collection<Demande>('demande');
export const dits = collection<Dit>('dit');
export const defis = collection<Defi>('defi');
export const franchises = collection<Franchise>('franchise');
export const buts = collection<But>('but');
export const limites = collection<Limite>('limite');
export const questions = collection<Question>('chapitre');
export const lettres = collection<Lettre>('lettre');
export const etapes = collection<Etape>('etape');
export { nouvelId };

// ---- la prière
export const priee = (jour: Jour): Priee | null => lireFiche<Priee>(cle(`prie:${jour}`));
export const priees = (): Priee[] => fiches<Priee>(cle('prie:')).map((f) => f.valeur);
export const prier = (texte: string): void => ecrireFiche<Priee>(cle(`prie:${aujourdhui()}`), { jour: aujourdhui(), texte });
export const annulerPriere = (): void => supprimerFiche(cle(`prie:${aujourdhui()}`));
export function ajouterSujet(texte: string, pour: Sujet['pour']): void {
  if (texte.trim()) sujets.garder({ id: nouvelId(), texte: texte.trim(), pour, cree: aujourdhui(), porte: [] });
}
/** « J'ai prié » pour un de ses sujets : coché ou décoché pour aujourd'hui ; la pierre du jour suit. */
export function porter(id: string): void {
  const s = sujets.un(id), auj = aujourdhui();
  if (!s) return;
  const fait = s.porte.includes(auj);
  sujets.garder({ ...s, porte: fait ? s.porte.filter((j) => j !== auj) : [...s.porte, auj] });
  if (!fait) prier(s.texte);
  else if (!sujets.tous().some((x) => x.porte.includes(auj))) annulerPriere();
}
/** Noté par moi : il (elle) a prié pour ce sujet cette semaine. */
export function noterSaPriere(id: string): void {
  const s = sujets.un(id), auj = aujourdhui();
  if (s) sujets.garder({ ...s, luiAPrie: s.luiAPrie && s.luiAPrie >= lundiDe(auj) ? undefined : auj });
}

// ---- dirigeant
export function ajouterConsigne(texte: string, etat: EtatConsigne = 'a_faire'): string {
  const id = nouvelId(), auj = aujourdhui();
  consignes.garder(avecEtat({ id, texte: texte.trim(), etat, cree: auj }, etat, auj));
  return id;
}
export function cocherConsigne(id: string): void {
  const c = consignes.un(id);
  if (c) consignes.garder(avecEtat(c, c.etat === 'faite' ? 'a_faire' : 'faite', aujourdhui()));
}
export function enFaireUneConsigne(ditId: string): void {
  const d = dits.un(ditId);
  if (d && !(d.consigne && consignes.un(d.consigne))) dits.garder({ ...d, consigne: ajouterConsigne(d.texte) });
}
export const prochaineRencontre = (): Jour | '' => lireFiche<{ jour: Jour }>(cle('rencontre'))?.jour ?? '';
export const fixerRencontre = (jour: Jour | ''): void => (jour ? ecrireFiche(cle('rencontre'), { jour }) : supprimerFiche(cle('rencontre')));

/** Ce que la suite a enregistré pour le point de la semaine : RDQD, Prier, les âmes (les mêmes valeurs qu'aux Rapports). */
export function sources(): Sources {
  const prepares = preparer(donneesRapport());
  const valeurs = (code: string) => { const p = prepares.find((x) => x.point.code === code); return p?.point.projet_id ? p.valeurs : null; };
  const rencontres = fiches<{ jour: Jour }>(`${PREFIXES.rdqd}r:`).map((f) => f.valeur.jour);
  return { rdqd: valeurs('DDEWG'), rencontres, priere: valeurs('PA'), ames: valeurs('ÂMES') };
}

// ---- codisciple
export const echanges = (): Jour[] => lireFiche<{ jours: Jour[] }>(cle('echange'))?.jours ?? [];
export function basculerEchange(): void {
  const auj = aujourdhui(), jours = echanges();
  ecrireFiche(cle('echange'), { jours: jours.includes(auj) ? jours.filter((j) => j !== auj) : [...jours, auj].slice(-400) });
}
export const franchiseDe = (semaine: Jour): Franchise => franchises.un(semaine) ?? { id: semaine, oui: {}, mot: '' };
export function repondre(semaine: Jour, rang: number, oui: boolean): void {
  const f = franchiseDe(semaine), suite = { ...f.oui };
  if (suite[rang] === oui) delete suite[rang];
  else suite[rang] = oui;
  franchises.garder({ ...f, oui: suite });
}

// ---- future compagne
export const livre = (id: LivreId): Livre | null => lireFiche<Livre>(cle(`livre:${id}`));
export const ecrirePage = (id: LivreId, page: number): void => ecrireFiche(cle(`livre:${id}`), noterPage(livre(id), page, aujourdhui()));
export const mariage = (): Mariage => lireFiche<Mariage>(cle('mariage')) ?? {};
export const viser = (cible: string): void => (cible ? ecrireFiche<Mariage>(cle('mariage'), { cible }) : supprimerFiche(cle('mariage')));
export function cocherBut(id: string): void { const b = buts.un(id); if (b) buts.garder({ ...b, fait: b.fait ? undefined : aujourdhui() }); }
export function garderLimite(id: string): void {
  const l = limites.un(id), lundi = lundiDe(aujourdhui());
  if (l) limites.garder({ ...l, semaines: l.semaines.includes(lundi) ? l.semaines.filter((s) => s !== lundi) : [...l.semaines, lundi].slice(-120) });
}
export const etapesEnOrdre = (): Etape[] => etapes.tous().sort((a, b) => a.ordre - b.ordre);
export function ajouterEtape(texte: string): void {
  if (texte.trim()) etapes.garder({ id: nouvelId(), texte: texte.trim(), ordre: 1 + Math.max(0, ...etapes.tous().map((e) => e.ordre)) });
}
export function cocherEtape(id: string): void { const e = etapes.un(id); if (e) etapes.garder({ ...e, fait: e.fait ? undefined : aujourdhui() }); }
