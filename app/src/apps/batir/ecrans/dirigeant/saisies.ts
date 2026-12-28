// Les feuilles de saisie du lien « Dirigeant ».
import { nouvelId } from '@core/ids.ts';
import { aujourdhui } from '../../../../data/temps.svelte.ts';
import type { Saisir } from '../../composants/feuillet.ts';
import { ajouterConsigne, consignes, demandes, dits } from '../../depot.ts';
import { avecEtat, ETATS } from '../../dirigeant.ts';
import type { Consigne, Demande, Dit, EtatConsigne } from '../../liens-modele.ts';

export const saisirConsigne = (c?: Consigne): Saisir => ({
  titre: c ? 'Cette consigne' : 'Une consigne',
  champs: [
    { cle: 'texte', label: 'Ce qu’il m’a demandé', valeur: c?.texte },
    { cle: 'etat', label: 'Où j’en suis', type: 'choix', valeur: c?.etat ?? 'a_faire', choix: ETATS.map((e) => ({ v: e.id, nom: e.nom })) }
  ],
  garder: (v) => {
    if (c) consignes.garder(avecEtat({ ...c, texte: v.texte }, v.etat as EtatConsigne, aujourdhui()));
    else ajouterConsigne(v.texte, v.etat as EtatConsigne);
  },
  retirer: c && (() => consignes.retirer(c.id))
});

export const saisirDemande = (d?: Demande): Saisir => ({
  titre: d ? 'Cette question' : 'Une question pour lui',
  champs: [{ cle: 'texte', label: 'Ma question', valeur: d?.texte }],
  garder: (v) => demandes.garder(d ? { ...d, texte: v.texte } : { id: nouvelId(), texte: v.texte, cree: aujourdhui() }),
  retirer: d && (() => demandes.retirer(d.id))
});

export const saisirDit = (d?: Dit): Saisir => ({
  titre: d ? 'Ce qu’il m’a dit' : 'Ce qu’il vient de me dire',
  champs: [
    { cle: 'texte', label: 'Ses mots', type: 'long', valeur: d?.texte, max: 500 },
    { cle: 'jour', label: 'Quel jour', type: 'jour', valeur: d?.jour ?? aujourdhui() }
  ],
  garder: (v) => dits.garder({ ...d, id: d?.id ?? nouvelId(), texte: v.texte, jour: v.jour }),
  retirer: d && (() => dits.retirer(d.id))
});
