// Le cahier de RDQD est le cahier « RDQD » de Luther Life (§18) : les mêmes pages, dans le même ordre (spec §21).
import { ajouterChapitre, assurerLivre, livres, modifierChapitre, signatureDe, type Livre } from '../../data/actions/livres.ts';
import { magasin } from '../../data/magasin.svelte.ts';
import { dateCourte } from './texte.ts';
import type { Jour } from '@core/types.ts';

const ID = 'rdqd';

/** Le livre titré « RDQD », sinon un livre du thème RDQD ; undefined tant qu'aucune page n'existe. */
export function livreRdqd(): Livre | undefined {
  const tous = livres();
  return tous.find((l) => l.titre.trim().toLowerCase() === 'rdqd') ?? tous.find((l) => l.theme.toLowerCase() === 'rdqd') ?? tous.find((l) => l.id === ID);
}

/** Les pages, dans l'ordre du livre (un chapitre qui ne porte que son titre n'est pas une page). */
export const pagesRdqd = (l = livreRdqd()) => l?.arbre.filter((x) => !x.conteneur).map((x) => x.note) ?? [];

/** Ajoute une page à la fin du cahier ; rend son identifiant. */
export function ajouterPageRdqd(html: string, jour: Jour): string | null {
  let livre = livreRdqd()?.id;
  if (!livre) { assurerLivre(ID, 'RDQD', '#1F7A6D', 'RDQD'); livre = ID; }
  return ajouterChapitre(livre, html, { c: '', l: '', d: dateCourte(jour) })?.id ?? null;
}

export function modifierPageRdqd(id: string, html: string): void {
  const livre = livreRdqd(), page = magasin.trouver('notes', id);
  if (livre && page) modifierChapitre(livre.id, page, html, signatureDe(page));
}
