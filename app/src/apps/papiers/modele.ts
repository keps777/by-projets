// La fiche d'un document (spec §28.2). Aucun numéro, aucune image : voir §28.1.
import type { Jour } from '@core/types.ts';

export interface Etape { id: string; nom: string; avant: Jour | null; faitLe: Jour | null }
export interface Evenement { id: string; jour: Jour; texte: string }

export interface Saisie {
  type: CodeType;
  nom: string;
  titulaire: string;
  echeance: Jour | null;
  original: string;
  /** Mois avant l'échéance où lancer le renouvellement. */
  delaiMois: number;
}

export interface Contenu extends Saisie { etapes: Etape[]; historique: Evenement[] }
export interface Papier extends Contenu { id: string }

interface Type {
  nom: string;
  famille: string;
  /** « Ton passeport » : le titre d'accueil. */
  ton: string;
  /** « mon passeport » : le bouton. */
  mon: string;
}

export const TYPES = {
  passeport: { nom: 'Passeport', famille: 'Identité', ton: 'Ton passeport', mon: 'mon passeport' },
  permis: { nom: 'Permis de conduire', famille: 'Conduite', ton: 'Ton permis de conduire', mon: 'mon permis de conduire' },
  identite: { nom: 'Carte d’identité', famille: 'Identité', ton: 'Ta carte d’identité', mon: 'ma carte d’identité' },
  naissance: { nom: 'Acte de naissance', famille: 'Identité', ton: 'Ton acte de naissance', mon: 'mon acte de naissance' },
  maladie: { nom: 'Carte d’assurance maladie', famille: 'Santé', ton: 'Ta carte d’assurance maladie', mon: 'ma carte d’assurance maladie' },
  visa: { nom: 'Visa', famille: 'Immigration', ton: 'Ton visa', mon: 'mon visa' },
  etudes: { nom: 'Permis d’études', famille: 'Immigration', ton: 'Ton permis d’études', mon: 'mon permis d’études' },
  travail: { nom: 'Permis de travail', famille: 'Immigration', ton: 'Ton permis de travail', mon: 'mon permis de travail' },
  sejour: { nom: 'Permis de séjour', famille: 'Immigration', ton: 'Ton permis de séjour', mon: 'mon permis de séjour' },
  assurance: { nom: 'Assurance', famille: 'Assurance', ton: 'Ton assurance', mon: 'mon assurance' },
  immatriculation: { nom: 'Immatriculation', famille: 'Véhicule', ton: 'Ton immatriculation', mon: 'mon immatriculation' },
  bail: { nom: 'Bail', famille: 'Logement', ton: 'Ton bail', mon: 'mon bail' },
  diplome: { nom: 'Diplôme', famille: 'Études', ton: 'Ton diplôme', mon: 'mon diplôme' },
  contrat: { nom: 'Contrat', famille: 'Travail', ton: 'Ton contrat', mon: 'mon contrat' },
  autre: { nom: 'Autre', famille: 'Divers', ton: '', mon: '' }
} satisfies Record<string, Type>;

export type CodeType = keyof typeof TYPES;
export const DELAIS = [1, 2, 3, 6, 12] as const;

/** Exemple général, posé seulement à la demande : aucune règle propre à un document. */
export const ETAPES_EXEMPLE = ['Vérifier les règles sur le site officiel', 'Réunir les pièces demandées', 'Remplir la demande', 'Déposer la demande', 'Recevoir le nouveau document'];

export const typeDe = (p: { type: CodeType }): Type => TYPES[p.type] ?? TYPES.autre;

/** Le titre d'accueil : « Ton passeport » tant que le nom est celui du type, sinon le nom donné. */
export const titreAccueil = (p: { type: CodeType; nom: string }): string => (p.nom === typeDe(p).nom && typeDe(p).ton) || p.nom;

export const boutonPreparer = (p: { type: CodeType; nom: string }): string =>
  `Préparer ${(p.nom === typeDe(p).nom && typeDe(p).mon) || 'ce renouvellement'}`;
