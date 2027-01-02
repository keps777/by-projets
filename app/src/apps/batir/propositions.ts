// Des idées que je peux prendre, changer ou ignorer (spec §36) : rien n'est posé tant que je ne le choisis pas.

export const PRIERE = {
  dirigeant: ['Sa force et sa santé pour l’œuvre', 'La sagesse pour bien conduire', 'La paix et la joie dans sa famille', 'La protection contre l’ennemi', 'Une communion fraîche avec Dieu', 'Du fruit qui demeure'],
  codisciple: ['Sa rencontre avec Dieu chaque jour', 'Sa famille', 'Ses études ou son travail', 'La hardiesse pour témoigner', 'La pureté du cœur'],
  compagne: ['Que Jésus soit sa joie suprême', 'Qu’elle grandisse dans la Parole', 'Que Dieu la garde et la fortifie', 'La paix de Dieu sur ses décisions', 'La bénédiction sur sa famille', 'Que Dieu la prépare, et me prépare']
} as const;

export const HONORER = ['Remercier par un message', 'Servir avant qu’on me le demande', 'Arriver en avance', 'Mettre en pratique un conseil reçu', 'Dire du bien de son travail'];

/** « Mes parents et Moi » : « son, sa, ses » vaut pour le père comme pour la mère ; rien ne suppose leur foi. */
export const PRIERE_PARENTS = ['Son salut', 'Sa santé', 'Ses besoins', 'La paix de son cœur', 'La joie dans ses journées', 'Que je sache bien l’honorer'] as const;

export const HONORER_PARENTS = [
  'Dire merci pour une chose précise',
  'Rendre un service sans attendre qu’on me le demande',
  'Aider pour une course ou une démarche',
  'Écouter sans couper la parole',
  'Demander un conseil',
  'Demander pardon, ou pardonner',
  'Rendre visite'
];

export const DEFIS = [
  'Annoncer l’Évangile à une personne chacun',
  'Lire le même livre de la Bible',
  'Se lever tôt pour prier trois matins',
  'Jeûner un repas et prier',
  'Mémoriser un verset',
  'Bénir quelqu’un en secret'
];

export const BUTS: Record<string, string[]> = {
  Spirituel: ['Prier chaque matin', 'Lire la Bible en entier'],
  Caractère: ['Répondre avec douceur', 'Tenir chaque parole donnée'],
  Finances: ['Mettre de côté pour le mariage', 'Tenir un budget'],
  Foyer: ['Apprendre à cuisiner un plat', 'Ranger chaque soir'],
  Sagesse: ['Demander conseil à un aîné', 'Lire un livre sur le mariage']
};

export const LIMITES = ['Rien de caché à mes dirigeants', 'Pas de promesse avant la paix de Dieu', 'Jamais seuls à huis clos', 'Pas de messages tard dans la nuit'];

export const ETAPES = ['Prier pour savoir', 'Demander conseil', 'Nous connaître', 'Les fiançailles', 'Le mariage'];

/** Des questions à lui poser un jour, par chapitre des deux livres. */
export const CHAPITRES: { id: string; nom: string; questions: string[] }[] = [
  { id: 'spirituel', nom: 'Spirituel', questions: ['Comment veux-tu que nous servions Dieu ensemble ?', 'Qui est Jésus pour toi aujourd’hui ?', 'Comment se passe ton temps seul avec Dieu ?', 'À quoi crois-tu que Dieu t’appelle ?'] },
  { id: 'habitudes', nom: 'Habitudes', questions: ['À quoi ressemble une bonne journée pour toi ?', 'Comment gères-tu ton argent ?', 'Qu’est-ce qui t’aide à te reposer ?', 'Quelle habitude veux-tu changer ?'] },
  { id: 'physique', nom: 'Physique', questions: ['Comment prends-tu soin de ta santé ?', 'Y a-t-il quelque chose sur ta santé que je devrais porter avec toi ?', 'Quel effort physique aimes-tu ?'] },
  { id: 'intellectuel', nom: 'Intellectuel', questions: ['Qu’aimes-tu apprendre ?', 'Quel livre t’a marquée, et pourquoi ?', 'Quel projet voudrais-tu mener à bout ?', 'Comment aimes-tu décider à deux ?'] },
  { id: 'amoureux', nom: 'Amoureuse', questions: ['Comment reçois-tu l’affection ?', 'Que veux-tu garder de la famille où tu as grandi ?', 'Comment veux-tu que nous réglions un désaccord ?', 'Qu’attends-tu d’un mari ?'] }
];
