// Les feuilles de saisie du lien « Future compagne ». Rien n'y est prérempli : des idées, que je peux changer.
import { nouvelId } from '@core/ids.ts';
import { aujourdhui } from '../../../../data/temps.svelte.ts';
import type { Saisir } from '../../composants/feuillet.ts';
import { DEUX_LIVRES, DOMAINES, PAGES_DU_LIVRE } from '../../compagne.ts';
import { ajouterEtape, buts, ecrirePage, etapes, lettres, limites, livre, mariage, questions, viser } from '../../depot.ts';
import { BUTS, ETAPES, LIMITES } from '../../propositions.ts';
import type { But, Etape, Lettre, Limite, LivreId, Question } from '../../liens-modele.ts';

export function saisirCible(): Saisir {
  const cible = mariage().cible;
  return {
    titre: 'La date visée', note: 'Tu peux la changer à tout moment.',
    champs: [{ cle: 'cible', label: 'Le mois du mariage', type: 'mois', valeur: cible }],
    garder: (v) => { if (/^\d{4}-(0[1-9]|1[0-2])$/.test(v.cible)) viser(v.cible); },
    retirer: cible ? () => viser('') : undefined
  };
}
export function saisirPage(id: LivreId): Saisir {
  const l = DEUX_LIVRES.find((x) => x.id === id)!;
  return {
    titre: l.titre, note: `${PAGES_DU_LIVRE} pages. Chapitres : ${l.chapitres.join(', ').toLowerCase()}.`,
    champs: [{ cle: 'page', label: 'La page où j’en suis', type: 'nombre', valeur: livre(id) ? String(livre(id)!.page) : '' }],
    garder: (v) => ecrirePage(id, Number(v.page))
  };
}
export const saisirBut = (b?: But): Saisir => ({
  titre: b ? 'Ce but' : 'Un but',
  idees: b ? undefined : Object.values(BUTS).flat(),
  champs: [
    { cle: 'texte', label: 'Ce que je vise', valeur: b?.texte },
    { cle: 'domaine', label: 'Domaine', type: 'choix', valeur: b?.domaine, choix: DOMAINES.map((d) => ({ v: d, nom: d })), facultatif: true }
  ],
  garder: (v) => {
    const domaine = v.domaine || DOMAINES.find((d) => BUTS[d].includes(v.texte)) || 'Caractère';
    buts.garder(b ? { ...b, texte: v.texte, domaine } : { id: nouvelId(), texte: v.texte, domaine, cree: aujourdhui() });
  },
  retirer: b && (() => buts.retirer(b.id))
});
export const saisirLimite = (l?: Limite): Saisir => ({
  titre: l ? 'Cette limite' : 'Une limite que je garde', idees: l ? undefined : LIMITES,
  champs: [{ cle: 'texte', label: 'Ma limite', valeur: l?.texte }],
  garder: (v) => limites.garder(l ? { ...l, texte: v.texte } : { id: nouvelId(), texte: v.texte, semaines: [] }),
  retirer: l && (() => limites.retirer(l.id))
});
export const saisirLettre = (l?: Lettre): Saisir => ({
  titre: l ? 'Cette lettre' : 'Une lettre pour elle', note: 'Elle reste ici : tu la lui donneras le jour venu.',
  champs: [{ cle: 'texte', label: 'Ma lettre', type: 'long', valeur: l?.texte, max: 8000 }],
  garder: (v) => lettres.garder(l ? { ...l, texte: v.texte } : { id: nouvelId(), jour: aujourdhui(), texte: v.texte }),
  retirer: l && (() => lettres.retirer(l.id))
});
/** Une question ; `propre` : écrite par moi (elle se corrige et se supprime). */
export const saisirQuestion = (chapitre: string, q: Question | undefined, propre: boolean): Saisir => ({
  titre: q ? 'Cette question' : 'Ma question',
  note: 'Note seulement ce qu’elle serait d’accord que tu gardes.',
  champs: [
    { cle: 'texte', label: 'La question', valeur: q?.texte, max: 200 },
    { cle: 'reponse', label: 'Sa réponse, le jour venu', type: 'long', valeur: q?.reponse, facultatif: true }
  ],
  garder: (v) => questions.garder({ id: q?.id ?? nouvelId(), chapitre, posee: q?.posee, texte: v.texte, reponse: v.reponse }),
  retirer: q && propre ? () => questions.retirer(q.id) : undefined
});
export const saisirEtape = (e?: Etape): Saisir => ({
  titre: e ? 'Cette étape' : 'Une étape', idees: e ? undefined : ETAPES,
  champs: [{ cle: 'texte', label: 'L’étape', valeur: e?.texte }],
  garder: (v) => (e ? etapes.garder({ ...e, texte: v.texte }) : ajouterEtape(v.texte)),
  retirer: e && (() => etapes.retirer(e.id))
});
