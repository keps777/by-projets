// « Inviter » (spec §35) : le partage de l'appareil (ou la copie). La personne choisit à qui et envoie elle-même.
import { dire } from '../../ui/toast.svelte.ts';
import { heureMots, long } from './dates.ts';
import type { Rencontre } from './modele.ts';

export const texteInvitation = (r: Rencontre, jour: string, auj: string): string =>
  `${[r.titre, long(jour, auj).toLowerCase(), heureMots(r.heure), r.lieu].filter(Boolean).join(' · ')}. Tu viens ?`;

export async function inviter(r: Rencontre, jour: string, auj: string): Promise<void> {
  const text = texteInvitation(r, jour, auj);
  try {
    if (navigator.share) await navigator.share({ text });
    else { await navigator.clipboard.writeText(text); dire('Invitation copiée.'); }
  } catch (e) {
    // Partage refermé sans envoyer : rien à dire.
    if ((e as Error).name !== 'AbortError') dire('Le partage n’est pas disponible ici.');
  }
}
