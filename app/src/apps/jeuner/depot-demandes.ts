// Les demandes d'une intention (spec §26).
import { nouvelId } from '@core/ids.ts';
import { maintenantLocal } from '../../data/temps.svelte.ts';
import { annulation } from './annulation.svelte.ts';
import { modifierProjet, projet } from './depot.ts';
import type { Demande, Reponse } from './modele.ts';

function surDemandes(pid: string, f: (d: Demande[]) => Demande[]): void {
  const p = projet(pid);
  if (p) modifierProjet(pid, { demandes: f(p.demandes ?? []) });
}

export function ajouterDemande(pid: string, texte: string): void {
  const t = texte.trim();
  if (t) surDemandes(pid, (d) => [...d, { id: nouvelId(), texte: t, creeLe: maintenantLocal().jour, reponse: null }]);
}

export const corrigerDemande = (pid: string, id: string, texte: string) =>
  surDemandes(pid, (d) => d.map((x) => (x.id === id ? { ...x, texte: texte.trim() || x.texte } : x)));

export function repondre(pid: string, id: string, reponse: Reponse | null): void {
  const avant = projet(pid)?.demandes?.find((x) => x.id === id)?.reponse ?? null;
  const mettre = (r: Reponse | null) => surDemandes(pid, (d) => d.map((x) => (x.id === id ? { ...x, reponse: r } : x)));
  mettre(reponse);
  annulation.proposer(reponse ? 'Réponse notée' : 'Demande rouverte', () => mettre(avant));
}

export function retirerDemande(pid: string, id: string): void {
  const liste = projet(pid)?.demandes ?? [];
  const rang = liste.findIndex((x) => x.id === id);
  if (rang < 0) return;
  surDemandes(pid, (d) => d.filter((x) => x.id !== id));
  annulation.proposer('Demande retirée', () => surDemandes(pid, (d) => d.toSpliced(rang, 0, liste[rang])));
}
