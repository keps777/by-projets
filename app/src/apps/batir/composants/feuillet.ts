// Une feuille de saisie décrite en données : quelques champs, des idées à prendre, enregistrer ou supprimer.
export interface Champ {
  cle: string; label: string; valeur?: string;
  type?: 'texte' | 'long' | 'jour' | 'mois' | 'nombre' | 'tel' | 'choix';
  choix?: { v: string; nom: string }[];
  facultatif?: boolean; max?: number;
}
export interface Saisir {
  titre: string; champs: Champ[];
  note?: string; bouton?: string;
  /** Des propositions : en toucher une remplit le premier champ, que je peux ensuite changer. */
  idees?: readonly string[];
  garder: (v: Record<string, string>) => void;
  retirer?: () => void;
  autres?: { nom: string; faire: () => void }[];
}
