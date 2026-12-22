// Le moteur des parcours guidés (spec §22) : un parcours est une suite de mouvements ; un mouvement propose des invitations,
// chacune appuyée sur un passage. Les références sont celles du texte Darby livré avec l'app (versification française).

export interface Invitation {
  id: string;
  /** Ce qu'on reconnaît ou demande, en quelques mots. */
  titre: string;
  ref: string;
  /** Une question concrète pour passer du verset à sa propre vie. */
  question: string;
  /** La phrase qui entre dans le psaume (sans ponctuation finale). */
  amorce: string;
}

export interface Mouvement {
  id: string;
  /** Nom court (barre, boutons). */
  nom: string;
  /** Grand titre de l'écran. */
  titre: string;
  intro: string;
  ouverture: string;
  invitations: Invitation[];
  /** Ce que le mouvement ajoute à ses invitations. */
  special?: 'personnes' | 'sujets' | 'prive' | 'aujourdhui';
  /** Zone privée (rien n'est gardé) : libellé et note. */
  prive?: { invite: string; note: string };
  /** Exemple montré dans le champ « avec tes mots ». */
  libre: string;
}

export interface Parcours {
  id: string;
  nom: string;
  resume: string;
  mouvements: Mouvement[];
  /** Verset qui ferme le parcours. */
  envoi: string;
}
