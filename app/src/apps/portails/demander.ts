// Demander : la demande et son modèle (spec §37).
export interface Modele { id: string; nom: string; description: string; texte: string }
export const MARQUE = '{demande}';

/** Ce qui sera copié : la demande, seule ou placée dans le modèle joint. */
export function composer(demande: string, modele: Modele | null | undefined): string {
  const d = demande.trim();
  const m = modele?.texte.trim() ?? '';
  if (!m) return d;
  if (m.includes(MARQUE)) return m.split(MARQUE).join(d).trim();
  return d ? `${m}\n\n${d}` : m;
}
