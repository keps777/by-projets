// L’Évangile en trois minutes : le pont, en cinq temps (spec §29). Versets Louis Segond 1910.
export interface Temps { titre: string; ref: string; texte: string; dire: string }

export const PONT: Temps[] = [
  { titre: 'Dieu t’aime', ref: 'Jean 3:16', dire: 'Dieu t’a créé pour vivre avec lui.',
    texte: 'Car Dieu a tant aimé le monde qu’il a donné son Fils unique, afin que quiconque croit en lui ne périsse point, mais qu’il ait la vie éternelle.' },
  { titre: 'Le péché sépare', ref: 'Romains 3:23', dire: 'Nous avons vécu sans lui : un fossé nous sépare.',
    texte: 'Car tous ont péché et sont privés de la gloire de Dieu;' },
  { titre: 'Jésus est le pont', ref: '1 Pierre 3:18', dire: 'Il est mort pour nos péchés et il est ressuscité.',
    texte: 'Christ aussi a souffert une fois pour les péchés, lui juste pour des injustes, afin de nous amener à Dieu, ayant été mis à mort quant à la chair, mais ayant été rendu vivant quant à l’Esprit,' },
  { titre: 'Traverser', ref: 'Romains 10:9', dire: 'Se détourner du péché, croire en Jésus, le confesser comme Seigneur.',
    texte: 'Si tu confesses de ta bouche le Seigneur Jésus, et si tu crois dans ton cœur que Dieu l’a ressuscité des morts, tu seras sauvé.' },
  { titre: 'Et toi ?', ref: 'Romains 6:23', dire: 'Et toi, où es-tu ?',
    texte: 'Car le salaire du péché, c’est la mort; mais le don gratuit de Dieu, c’est la vie éternelle en Jésus-Christ notre Seigneur.' }
];

export const VEUT_CROIRE = [
  'Vérifie que c’est compris : « Qui est Jésus, et qu’a-t-il fait pour toi ? »',
  'Laisse la personne prier avec ses mots : reconnaître son péché, croire que Jésus est mort et ressuscité, lui confier sa vie.',
  'Lisez ensemble Jean 1:12, puis fixez le prochain rendez-vous.'
];
