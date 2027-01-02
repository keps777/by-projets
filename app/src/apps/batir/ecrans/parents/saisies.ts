// Les feuilles de saisie de « Mes parents et Moi ».
import { nouvelId } from '@core/ids.ts';
import { aujourdhui } from '../../../../data/temps.svelte.ts';
import type { Champ, Saisir } from '../../composants/feuillet.ts';
import { dits, sujets } from '../../depot.ts';
import { nomParent, suivis, titreDesMots, type Famille } from '../../parents.ts';
import { ecrireParent } from '../../parents-depot.ts';
import { PRIERE_PARENTS } from '../../propositions.ts';
import type { Dit, Sujet } from '../../liens-modele.ts';
import type { Qui } from '../../modele.ts';

const DEUX = 'deux';
const lu = (v: string | undefined): Qui | undefined => (v === 'pere' || v === 'mere' ? v : undefined);
/** « Pour qui », seulement quand je suis les deux. */
function champQui(f: Famille, label: string, qui: Qui | undefined): Champ[] {
  const les = suivis(f);
  return les.length < 2 ? [] : [{ cle: 'qui', label, type: 'choix', valeur: qui ?? DEUX, choix: [...les.map((q) => ({ v: q, nom: nomParent(f, q) })), { v: DEUX, nom: 'Les deux' }] }];
}
/** Quand je n'en suis qu'un, ce que j'ajoute est à lui. */
const seul = (f: Famille): Qui | undefined => (suivis(f).length === 1 ? suivis(f)[0] : undefined);

export function saisirSujet(f: Famille, s?: Sujet, qui?: Qui): Saisir {
  return {
    titre: s ? 'Ce sujet' : 'Un sujet de prière',
    idees: s ? undefined : PRIERE_PARENTS,
    champs: [{ cle: 'texte', label: 'Le sujet', valeur: s?.texte }, ...champQui(f, 'Pour qui', s ? s.qui : qui)],
    garder: (v) => {
      const pour = v.qui ? lu(v.qui) : s ? s.qui : seul(f);
      sujets.garder(s ? { ...s, texte: v.texte, qui: pour } : { id: nouvelId(), texte: v.texte, pour: 'eux', cree: aujourdhui(), porte: [], qui: pour });
    },
    retirer: s && (() => sujets.retirer(s.id)),
    autres: s && [{ nom: s.exauce ? 'Remettre dans la prière' : 'Marquer exaucé', faire: () => sujets.garder({ ...s, exauce: s.exauce ? undefined : aujourdhui() }) }]
  };
}

export function saisirDit(f: Famille, d?: Dit): Saisir {
  return {
    titre: titreDesMots(f),
    champs: [
      { cle: 'texte', label: 'Les mots entendus', type: 'long', valeur: d?.texte },
      { cle: 'jour', label: 'Quel jour', type: 'jour', valeur: d?.jour ?? aujourdhui() },
      ...champQui(f, 'Qui l’a dit', d?.qui)
    ],
    garder: (v) => dits.garder({ id: d?.id ?? nouvelId(), texte: v.texte, jour: v.jour, qui: v.qui ? lu(v.qui) : d ? d.qui : seul(f) }),
    retirer: d && (() => dits.retirer(d.id))
  };
}

export function saisirNumero(f: Famille, q: Qui): Saisir {
  return {
    titre: 'Son numéro',
    champs: [{ cle: 'tel', label: 'Téléphone (avec l’indicatif)', type: 'tel', valeur: f[q].tel, facultatif: true }],
    garder: (v) => ecrireParent(q, { tel: v.tel })
  };
}
