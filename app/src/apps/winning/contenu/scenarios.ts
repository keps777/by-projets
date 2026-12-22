// Entraînement (spec §29) : situations inventées pour s’exercer, trois répliques, une explication.
export interface Scenario { qui: string; dit: [string, string]; choix: string[]; bon: number; pourquoi: string }

export const SCENARIOS: Scenario[] = [
  { qui: 'Un collègue', dit: ['« Je n’ai tué personne,', 'je fais du bien. »'], bon: 1,
    choix: ['« C’est déjà très bien. »', '« Bon par rapport à quoi ? As-tu déjà menti ? »', '« Il faudrait venir à l’église. »'],
    pourquoi: 'Une question aide la personne à se mesurer à Dieu plutôt qu’aux autres.' },
  { qui: 'Une voisine', dit: ['« Dieu ?', 'Je n’y crois pas. »'], bon: 2,
    choix: ['« Tu as tort, c’est évident. »', '« D’accord, n’en parlons plus. »', '« Qu’est-ce qui t’amène à penser ça ? »'],
    pourquoi: 'Comprendre avant de répondre : la vraie raison est souvent derrière la première phrase.' },
  { qui: 'Une étudiante', dit: ['« J’ai perdu ma mère.', 'Où était Dieu ? »'], bon: 0,
    choix: ['« Je suis de tout cœur avec toi. Tu veux m’en parler ? »', '« Tout arrive pour une raison. »', '« Il faut juste avoir la foi. »'],
    pourquoi: 'La douleur demande d’abord une présence. Les explications viennent plus tard, si on les demande.' },
  { qui: 'Un ami', dit: ['« Plus tard,', 'quand j’aurai profité. »'], bon: 1,
    choix: ['« Tu vas le regretter. »', '« Qu’est-ce que tu as peur de perdre ? »', '« Comme tu veux. »'],
    pourquoi: 'La question touche le vrai frein, sans pression et sans menace.' },
  { qui: 'Un passant', dit: ['« Toutes les religions', 'mènent à Dieu. »'], bon: 2,
    choix: ['« Non, les autres sont fausses. »', '« C’est une belle idée. »', '« Elles ne disent pas la même chose de Jésus. Qui est-il, pour toi ? »'],
    pourquoi: 'On reste respectueux et on ramène la conversation à Jésus.' }
];
