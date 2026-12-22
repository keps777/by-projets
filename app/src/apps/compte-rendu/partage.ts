// Envoi (feuille de partage du téléphone, sinon copie) avec le mot dit à l'utilisateur.
import { copierTexte, partagerTexte } from '../../screens/rapports/partage.ts';
import { dire } from '../../ui/toast.svelte.ts';

/** Comment le texte est parti (partagé, ou copié faute de partage) ; null sinon. `discret` : l'écran « Parti » le dit déjà. */
export async function envoyer(texte: string, titre: string, discret = false): Promise<'partage' | 'copie' | null> {
  const r = await partagerTexte(texte, titre);
  if (r === 'partage') { if (!discret) dire('Compte-rendu envoyé.'); }
  else if (r === 'copie') dire('Texte copié. Colle-le dans WhatsApp.');
  else if (r === 'echec') dire('Partage impossible sur cet appareil.');
  return r === 'partage' || r === 'copie' ? r : null;
}

export async function copier(texte: string): Promise<boolean> {
  const ok = await copierTexte(texte);
  dire(ok ? 'Texte copié. Colle-le dans WhatsApp.' : 'Copie impossible sur cet appareil.');
  return ok;
}
