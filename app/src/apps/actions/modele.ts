// Actions évangéliques (spec §33) : les types, les genres d'action et leurs listes de départ.
import type { Jour } from '@core/types.ts';

export type Genre = 'sortie' | 'campus' | 'film' | 'tracts' | 'ligne' | 'autre';

export interface Article { id: string; texte: string; note: string; qui: string | null; fait: boolean; permission?: boolean }
export interface Equipier { m: string; role: string }
export interface Binome { id: string; lieu: string; membres: string[] }
export interface Nombres { conversations: number; decisions: number; contacts: number }
export type Compteur = keyof Nombres;
export interface Direct extends Nombres { debut: number | null; fin: number | null; dernier: Compteur[] }
export type Humeur = 'difficile' | 'bien' | 'joyeux';
export interface Rapport {
  le: Jour; humeur: Humeur | null; retenir: string;
  /** Ce qui est allé au rapport de Luther Life. */
  compter: boolean; minutes: number; personnes: number; ames: number; saisies: string[];
}

export interface Action {
  id: string; genre: Genre; nom: string; jour: Jour; debut: number; fin: number; lieu: string;
  rdv: string; objectif: string; campagne: string | null;
  priere: Jour | null; liste: Article[]; equipe: Equipier[]; binomes: Binome[];
  monRole: string; invites: number; invitationsFaites: boolean;
  direct: Direct; rapport: Rapport | null; suivi: Jour | null;
}

export interface Membre { id: string; prenom: string; role: string }
export interface Campagne { id: string; nom: string; debut: Jour | null; fin: Jour | null }
export interface Temoignage { id: string; jour: Jour; lieu: string; texte: string; partage: boolean; action: string | null }

/** « Toi » dans une équipe, un binôme ou une liste. */
export const MOI = 'moi';
export const ROLES = ['Prière', 'Invitations', 'Accueil', 'Matériel', 'Trajet', 'Boissons'];

interface InfoGenre { nom: string; icone: string; lieu: string; permission: [string, string]; rappel: string; liste: [string, string][] }

export const GENRES: Record<Genre, InfoGenre> = {
  sortie: { nom: 'Sortie', icone: 'voix', lieu: 'Coin de rue, quartier', permission: ['Autorisation', 'Ville ou propriétaire du lieu'], rappel: 'Sans autorisation, on ne distribue pas.',
    liste: [['Équipe', ''], ['Cartes', ''], ['Lieu', 'À repérer'], ['Trajet', '']] },
  campus: { nom: 'Campus', icone: 'etude', lieu: 'Campus, pavillon principal', permission: ['Autorisation', 'De l’établissement'], rappel: 'Sans l’accord de l’établissement, on ne distribue pas.',
    liste: [['Équipe', ''], ['Invitations', ''], ['Lieu', 'À repérer'], ['Matériel', '']] },
  film: { nom: 'Soirée film', icone: 'film', lieu: 'Salle à réserver', permission: ['Salle et film', 'Réservation et droit de projeter'], rappel: 'Sans salle réservée ni droit de projeter, pas de séance.',
    liste: [['Équipe', ''], ['Image et son', ''], ['Invitations', ''], ['Accueil', 'Boissons, chaises']] },
  tracts: { nom: 'Tracts', icone: 'feuilles', lieu: 'Parc du quartier', permission: ['Règles du lieu', 'Distribution permise ?'], rappel: 'On vérifie les règles du lieu avant de distribuer.',
    liste: [['Équipe', ''], ['Tracts', ''], ['Lieu', 'À repérer'], ['Trajet', '']] },
  ligne: { nom: 'En ligne', icone: 'globe', lieu: 'En ligne', permission: ['À qui le demande', 'Ni envoi groupé, ni relance'], rappel: 'On n’écrit qu’à qui le demande, une personne à la fois.',
    liste: [['Équipe', ''], ['Contenu', 'Vidéo ou mot prêt'], ['Réponses', 'Qui répond ?']] },
  autre: { nom: 'Autre', icone: 'plus', lieu: 'À préciser', permission: ['Autorisation', 'Vérifier si c’est permis'], rappel: 'On vérifie que c’est permis avant d’agir.',
    liste: [['Équipe', ''], ['Matériel', ''], ['Lieu', 'À repérer']] }
};
export const CLES_GENRES = Object.keys(GENRES) as Genre[];

export const listeDeDepart = (genre: Genre, id: () => string): Article[] => [
  { id: id(), texte: GENRES[genre].permission[0], note: GENRES[genre].permission[1], qui: null, fait: false, permission: true },
  ...GENRES[genre].liste.map(([texte, note]) => ({ id: id(), texte, note, qui: null, fait: false }))
];

/** Changement de genre : la ligne d'autorisation suit le nouveau genre, le reste de la liste est gardé. */
export function changerGenre(liste: Article[], genre: Genre, id: () => string): Article[] {
  return [listeDeDepart(genre, id)[0], ...liste.filter((a) => !a.permission)];
}

export const directVide = (): Direct => ({ debut: null, fin: null, conversations: 0, decisions: 0, contacts: 0, dernier: [] });

export interface Saisie { genre: Genre; nom: string; jour: Jour; debut: number; fin: number; lieu: string; rdv: string; objectif: string; campagne: string | null }

export function nouvelleAction(s: Saisie, id: () => string): Action {
  return {
    ...s, id: id(), nom: s.nom.trim() || GENRES[s.genre].nom, lieu: s.lieu.trim(), rdv: s.rdv.trim(), objectif: s.objectif.trim(),
    priere: null, liste: listeDeDepart(s.genre, id), equipe: [], binomes: [], monRole: 'Responsable', invites: 0, invitationsFaites: false,
    direct: directVide(), rapport: null, suivi: null
  };
}

export function corriger(a: Action, s: Saisie, id: () => string): Action {
  return {
    ...a, ...s, nom: s.nom.trim() || GENRES[s.genre].nom, lieu: s.lieu.trim(), rdv: s.rdv.trim(), objectif: s.objectif.trim(),
    liste: s.genre === a.genre ? a.liste : changerGenre(a.liste, s.genre, id)
  };
}

export const VERSETS = {
  moisson: { texte: 'La moisson est grande, mais il y a peu d’ouvriers.', ref: 'Matthieu 9.37' },
  maitre: { texte: 'Priez donc le maître de la moisson d’envoyer des ouvriers dans sa moisson.', ref: 'Matthieu 9.38' },
  deux: { texte: 'il les envoya deux à deux devant lui', ref: 'Luc 10.1' },
  croitre: { texte: 'J’ai planté, Apollos a arrosé, mais Dieu a fait croître', ref: '1 Corinthiens 3.6' }
};
