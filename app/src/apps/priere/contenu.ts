// Ce que « Prier » affiche (spec §22). Passages : Louis Segond 1910, tels que sur la maquette.
import type { Mode } from './modele.ts';

export interface Verset { texte: string; ref: string }
const v = (ref: string, texte: string): Verset => ({ ref, texte });

export const VERSETS = {
  sonde: v('Psaume 139:23', 'Sonde-moi, ô Dieu, et connais mon cœur !'),
  pardon: v('1 Jean 1:9', 'Si nous confessons nos péchés, il est fidèle et juste pour nous les pardonner, et pour nous purifier de toute iniquité.'),
  merci: v('Psaume 100:5', 'Car l’Éternel est bon ; sa bonté dure toujours'),
  exauce: v('1 Samuel 1:27', 'C’était pour cet enfant que je priais, et l’Éternel a exaucé la prière que je lui adressais.'),
  attente: v('Psaume 130:6', 'Mon âme compte sur le Seigneur, Plus que les gardes ne comptent sur le matin'),
  figuier: v('Habacuc 3:17', 'Car le figuier ne fleurira pas, La vigne ne produira rien…'),
  toutefois: v('Habacuc 3:18', 'Toutefois, je veux me réjouir en l’Éternel, Je veux me réjouir dans le Dieu de mon salut.'),
  entend: v('Psaume 116:1', 'J’aime l’Éternel, car il entend Ma voix, mes supplications'),
  secourus: v('1 Samuel 7:12', 'Jusqu’ici l’Éternel nous a secourus'),
  chemin: v('Philippiens 1:3', 'Je rends grâces à mon Dieu de tout le souvenir que je garde de vous')
} as const;

/** Psaume 136:1 : la première ligne du psaume, et le refrain qui suit chaque merci. */
export const OUVERTURE = 'Louez l’Éternel, car il est bon';
export const REFRAIN = 'Car sa miséricorde dure à toujours !';

export const NOMS_DE_DIEU: { nom: string; verset: Verset }[] = [
  { nom: 'Saint', verset: v('Ésaïe 6:3', 'Saint, saint, saint est l’Éternel des armées ! toute la terre est pleine de sa gloire !') },
  { nom: 'Père', verset: v('Matthieu 6:9', 'Notre Père qui es aux cieux ! Que ton nom soit sanctifié') },
  { nom: 'Rocher', verset: v('Deutéronome 32:4', 'Il est le rocher ; ses œuvres sont parfaites, Car toutes ses voies sont justes') },
  { nom: 'Berger', verset: v('Psaume 23:1', 'L’Éternel est mon berger : je ne manquerai de rien.') },
  { nom: 'Roi', verset: v('Psaume 93:1', 'L’Éternel règne, il est revêtu de majesté') }
];

export const MERCIS = [
  { cle: 'merci.bon', titre: 'Tu es bon', ref: 'Psaume 100:5', ligne: 'Tu es bon, et tu ne changes pas' },
  { cle: 'merci.fidele', titre: 'Tu es fidèle', ref: 'Lamentations 3:23', ligne: 'Ta fidélité s’est renouvelée ce matin' },
  { cle: 'merci.patient', titre: 'Tu es patient', ref: '2 Pierre 3:9', ligne: 'Tu as été patient avec moi' }
];

export interface Voix { id: string; qui: string; court: string; verset: Verset; amorce: string }
const voix = (id: string, qui: string, ref: string, texte: string, amorce: string, court = qui): Voix => ({ id, qui, court, verset: v(ref, texte), amorce });

export const VOIX: Voix[] = [
  voix('notre-pere', 'Jésus enseigne', 'Matthieu 6:9', 'Notre Père qui es aux cieux ! Que ton nom soit sanctifié', 'Père, que ton nom…'),
  voix('anne', 'Anne', '1 Samuel 2:1', 'Mon cœur se réjouit en l’Éternel, Ma force a été relevée par l’Éternel', 'Mon cœur se réjouit parce que…'),
  voix('david', 'David', '1 Chroniques 29:13', 'Maintenant, ô notre Dieu, nous te louons, et nous célébrons ton nom glorieux.', 'Je te loue pour…'),
  voix('marie', 'Marie', 'Luc 1:46-47', 'Mon âme exalte le Seigneur, Et mon esprit se réjouit en Dieu, mon Sauveur', 'Tu as fait pour moi…'),
  voix('jonas', 'Jonas', 'Jonas 2:10', 'Pour moi, je t’offrirai des sacrifices avec un cri d’actions de grâces', 'Du fond, je te remercie de…'),
  voix('daniel', 'Daniel', 'Daniel 2:23', 'Dieu de mes pères, je te glorifie et je te loue de ce que tu m’as donné la sagesse et la force', 'Tu m’as donné…'),
  voix('simeon', 'Siméon', 'Luc 2:29', 'Maintenant, Seigneur, tu laisses ton serviteur S’en aller en paix, selon ta parole.', 'J’ai vu, et je suis en paix pour…'),
  voix('samaritain', 'Le Samaritain', 'Luc 17:15', 'L’un d’eux, se voyant guéri, revint sur ses pas, glorifiant Dieu à haute voix.', 'Je reviens te dire merci pour…', 'Samaritain'),
  voix('paul', 'Paul', 'Éphésiens 1:3', 'Béni soit Dieu, le Père de notre Seigneur Jésus-Christ, qui nous a bénis…', 'Tu nous as bénis en…'),
  voix('jesus', 'Jésus', 'Matthieu 11:25', 'Je te loue, Père, Seigneur du ciel et de la terre', 'Père, je te loue de…')
];

export const NOMS_MODES: Record<Mode, string> = { merci: 'Actions de grâce', louange: 'Louange', demandes: 'Demandes', attente: 'Attente' };

/** Les étapes du chemin d'un projet : une par semaine, puis on recommence. */
export const ETAPES: Record<Mode, string[]> = {
  merci: ['Qui Il est', 'La croix', 'Des personnes', 'Aujourd’hui', 'D’avance'],
  louange: ['Sa grandeur', 'Son nom', 'Avec le ciel'],
  demandes: ['Demander', 'Chercher', 'Frapper'],
  attente: ['Le silence', 'Ses promesses', 'Persévérer']
};
