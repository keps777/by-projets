// Lecture et écriture des fiches « agents: » (spec §44). Aucun point du rapport, aucune table.
import { nouvelId } from '@core/ids.ts';
import { aujourdhui } from '../../data/temps.svelte.ts';
import { PREFIXES, ecrireFiche, fiches, lireFiche, supprimerFiche } from '../commun/donnees.ts';
import { lundi } from '../winning-luther-ia/logique.ts';
import { semaine, toucher } from '../winning-luther-ia/depot.ts';
import { lireVeille } from './logique.ts';
import { consigneVideo } from './prompts.ts';
import { AGENTS, agentDeBase, type Agent, type Edition, type Episode, type IdAgent, type Publie, type Reglage } from './modele.ts';

const P = PREFIXES.agents;
const A = `${P}a:`, E = `${P}e:`, V = `${P}v:`;

/** L'agent tel que Luther l'a réglé (nom, sources, consigne, notebook, rythme). */
export function agent(id: string): Agent | null {
  const base = agentDeBase(id);
  if (!base) return null;
  const r = lireFiche<Partial<Reglage>>(A + id);
  const a = r ? { ...base, ...r, nom: r.nom?.trim() || base.nom, rythme: r.rythme && r.rythme > 0 ? r.rythme : base.rythme } : base;
  return { ...a, consigne: a.consigne?.trim() || consigneVideo(a) };
}
export const agents = (): Agent[] => AGENTS.map((a) => agent(a.id)!);

export function regler(id: IdAgent, champs: Partial<Reglage>): void {
  const deja = lireFiche<Partial<Reglage>>(A + id) ?? {};
  ecrireFiche<Partial<Reglage>>(A + id, { ...deja, ...champs });
}
/** Revenir au nom, aux sources et à la consigne de départ (le notebook reste). */
export function remettre(id: IdAgent): void {
  const notebook = lireFiche<Partial<Reglage>>(A + id)?.notebook;
  supprimerFiche(A + id);
  if (notebook) regler(id, { notebook });
}

/** Les veilles d'un agent, la plus récente d'abord. */
export const editions = (id: string): Edition[] =>
  fiches<Edition>(E).map((f) => f.valeur).filter((e) => e.agent === id).sort((a, b) => b.jour.localeCompare(a.jour) || b.id.localeCompare(a.id));
export const edition = (id: string): Edition | null => fiches<Edition>(E).find((f) => f.valeur.id === id)?.valeur ?? null;

/** Colle une veille : rend son identifiant, ou null si le texte ne contient rien. */
export function collerVeille(agentId: IdAgent, texte: string, jour: string = aujourdhui()): string | null {
  const points = lireVeille(texte);
  if (!points.length) return null;
  const id = nouvelId();
  ecrireFiche<Edition>(E + id, { id, agent: agentId, jour, points, lue: false });
  return id;
}
export function marquerLue(id: string, lue = true): void {
  const e = edition(id);
  if (e && e.lue !== lue) ecrireFiche<Edition>(E + id, { ...e, lue });
}
export const supprimerEdition = (id: string): void => supprimerFiche(E + id);

/** Une idée de MentorIA publiée : notée dans la veille et cochée dans le rythme de la semaine de Winning - Luther IA (spec §42, §44). */
export function publier(editionId: string, rang: number, geste: Publie['geste']): void {
  const e = edition(editionId);
  if (!e || e.publies?.[rang]) return;
  const jour = aujourdhui(), lun = lundi(jour);
  toucher(lun, geste, (semaine(lun)[geste] ?? []).length);
  ecrireFiche<Edition>(E + editionId, { ...e, publies: { ...e.publies, [rang]: { geste, jour } } });
}
/** Annuler : la coche de Winning - Luther IA est retirée si elle est de la même semaine. */
export function depublier(editionId: string, rang: number): void {
  const e = edition(editionId), pub = e?.publies?.[rang];
  if (!e || !pub) return;
  const lun = lundi(pub.jour), coches = semaine(lun)[pub.geste] ?? [];
  if (lun === lundi(aujourdhui()) && coches.length) toucher(lun, pub.geste, coches.length - 1);
  const reste = { ...e.publies };
  delete reste[rang];
  ecrireFiche<Edition>(E + editionId, { ...e, publies: reste });
}

export const episodes = (id: string): Episode[] =>
  fiches<Episode>(V).map((f) => f.valeur).filter((e) => e.agent === id).sort((a, b) => b.jour.localeCompare(a.jour) || b.id.localeCompare(a.id));
export const episode = (id: string): Episode | null => fiches<Episode>(V).find((f) => f.valeur.id === id)?.valeur ?? null;

export function ajouterEpisode(agentId: IdAgent, e: { titre: string; media: string | null; lien: string; jour?: string }): string {
  const id = nouvelId();
  ecrireFiche<Episode>(V + id, { id, agent: agentId, jour: e.jour ?? aujourdhui(), titre: e.titre.trim(), media: e.media, lien: e.lien.trim(), vu: false });
  return id;
}
export function modifierEpisode(id: string, champs: Partial<Episode>): void {
  const e = episode(id);
  if (e) ecrireFiche<Episode>(V + id, { ...e, ...champs });
}
export const supprimerEpisode = (id: string): void => supprimerFiche(V + id);
