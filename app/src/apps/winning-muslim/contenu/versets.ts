// Les versets cités : Louis Segond 1910, mot pour mot (un extrait reprend un passage continu du verset). À relire (spec §30).
export interface Verset { texte: string; ref: string }

export const VERSETS = {
  veut: { texte: 'qui veut que tous les hommes soient sauvés', ref: '1 Timothée 2:4' },
  image: { texte: 'Dieu créa l’homme à son image', ref: 'Genèse 1:27' },
  peche: { texte: 'Car tous ont péché et sont privés de la gloire de Dieu', ref: 'Romains 3:23' },
  pecheurs: { texte: 'lorsque nous étions encore des pécheurs, Christ est mort pour nous', ref: 'Romains 5:8' },
  repentez: { texte: 'Repentez-vous, et croyez à la bonne nouvelle', ref: 'Marc 1:15' },
  parole: { texte: 'Au commencement était la Parole, et la Parole était avec Dieu, et la Parole était Dieu.', ref: 'Jean 1:1' },
  herbe: { texte: 'L’herbe sèche, la fleur tombe ; Mais la parole de notre Dieu subsiste éternellement.', ref: 'Ésaïe 40:8' },
  unique: { texte: 'le Seigneur, notre Dieu, est l’unique Seigneur', ref: 'Marc 12:29' },
  nom: { texte: 'les baptisant au nom du Père, du Fils et du Saint-Esprit', ref: 'Matthieu 28:19' },
  donne: { texte: 'Personne ne me l’ôte, mais je la donne de moi-même', ref: 'Jean 10:18' },
  parFils: { texte: 'Dieu, dans ces derniers temps, nous a parlé par le Fils', ref: 'Hébreux 1:1-2' },
  grace: { texte: 'Car c’est par la grâce que vous êtes sauvés, par le moyen de la foi. Et cela ne vient pas de vous, c’est le don de Dieu.', ref: 'Éphésiens 2:8' },
  croitre: { texte: 'J’ai planté, Apollos a arrosé, mais Dieu a fait croître', ref: '1 Corinthiens 3:6' },
  douceur: { texte: 'étant toujours prêts à vous défendre, avec douceur et respect', ref: '1 Pierre 3:15' }
} satisfies Record<string, Verset>;

export type VersetId = keyof typeof VERSETS;
