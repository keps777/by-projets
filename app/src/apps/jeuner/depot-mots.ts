// Le cahier, fiches « jeuner:mot: » (spec §26).
import { nouvelId } from '@core/ids.ts';
import { ecrireFiche, fiches, PREFIXES, supprimerFiche } from '../commun/donnees.ts';
import { maintenantLocal } from '../../data/temps.svelte.ts';
import { annulation } from './annulation.svelte.ts';
import type { Genre, Mot } from './modele.ts';

const M = `${PREFIXES.jeuner}mot:`;

export const mots = (): Mot[] => fiches<Mot>(M).map((f) => f.valeur).sort((a, b) => b.jour.localeCompare(a.jour) || b.minutes - a.minutes);

export function ecrireMot(texte: string, genre: Genre, projetId: string | null, id?: string, jeuneId: string | null = null): void {
  const deja = id ? mots().find((m) => m.id === id) : undefined;
  const { jour, minutes } = maintenantLocal();
  const m: Mot = {
    id: deja?.id ?? nouvelId(), jour: deja?.jour ?? jour, minutes: deja?.minutes ?? Math.floor(minutes),
    genre, texte: texte.trim(), projetId, jeuneId: deja?.jeuneId ?? jeuneId
  };
  ecrireFiche(M + m.id, m);
}

export function supprimerMot(id: string): void {
  const m = mots().find((x) => x.id === id);
  if (!m) return;
  supprimerFiche(M + id);
  annulation.proposer('Mot supprimé', () => ecrireFiche(M + id, m));
}
