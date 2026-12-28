// Modèles de « Winning - Luther IA » (spec §42). Sans dépendance.

export type Etape = 'interesse' | 'accompagne' | 'ami' | 'evangile' | 'cru';
/** Le chemin, dans l'ordre. */
export const ETAPES: { cle: Etape; nom: string }[] = [
  { cle: 'interesse', nom: 'Intéressé' }, { cle: 'accompagne', nom: 'Accompagné' }, { cle: 'ami', nom: 'Ami' },
  { cle: 'evangile', nom: 'A entendu l’Évangile' }, { cle: 'cru', nom: 'A cru' }
];
export const SUITES: Record<Etape, string[]> = {
  interesse: ['Inviter au tournoi', 'Inviter à l’atelier', 'Proposer le mentorat'],
  accompagne: ['Rencontre de mentorat', 'Prendre un café', 'Demander comment ça va'],
  ami: ['Partager un repas', 'Raconter mon témoignage', 'Prier avec'],
  evangile: ['Lire Jean ensemble', 'Répondre à ses questions', 'Inviter à l’église'],
  cru: ['Lire la Bible ensemble', 'Prier ensemble', 'Présenter à l’assemblée']
};

export interface Suite { texte: string; jour: string | null }
/** Saisies du rapport d'une personne : absente = pas encore comptée, null = retirée à la main. */
export interface Comptes { evang?: string | null; ames?: string | null }
/** Un prénom, une étape, un prochain pas. Le reste ne sert qu'aux comptes. */
export interface Personne { prenom: string; etape: Etape; suite: Suite | null; prie: string | null; cree: string; rapport: Comptes }

export type Geste = 'video' | 'linkedin' | 'tournoi' | 'mentorat';
/** Un geste coché : son jour, et le rendez-vous qui l'a coché s'il y en a un. */
export interface Coche { jour: string; rv?: string }
export type Semaine = Partial<Record<Geste, Coche[]>>;

export type Sorte = 'tournoi' | 'atelier' | 'vague';
export const SORTES: { cle: Sorte; nom: string }[] = [
  { cle: 'tournoi', nom: 'Tournoi IA' }, { cle: 'atelier', nom: 'Atelier gratuit' }, { cle: 'vague', nom: 'Vague de mentorat' }
];
export interface RendezVous {
  sorte: Sorte; titre: string; jour: string; heure: string | null; lieu: string;
  /** Tournoi ou atelier qui a eu lieu, et combien sont venus. */
  tenu: boolean; presents: number | null;
  /** Vague : places, inscrits, mentors de confiance. */
  places: number; inscrits: number; mentors: number;
}

export interface Reglages {
  video: number; linkedin: number; tournoi: number;
  ateliers: number; demandes: number; places: number; echeance: string;
}
export const REGLAGES: Reglages = { video: 2, linkedin: 1, tournoi: 1, ateliers: 1, demandes: 100, places: 100, echeance: '2028-01-01' };

export interface Avec<T> { id: string; v: T }
