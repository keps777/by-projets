// Copier et partager (spec §34) : rien ne part sans un geste de l'utilisateur.
import { dire } from '../../ui/toast.svelte.ts';

export const peutPartager = (): boolean => typeof navigator !== 'undefined' && !!navigator.share;
export async function copier(texte: string, fait = 'Texte copié'): Promise<void> {
  try { await navigator.clipboard.writeText(texte); dire(fait); } catch { dire('Copie impossible'); }
}
export async function partager(texte: string): Promise<void> {
  try { await navigator.share({ text: texte }); } catch { /* partage annulé */ }
}
