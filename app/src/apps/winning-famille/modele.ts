// Ce que « Winning Famille » garde (spec §31) : des proches, des gestes, des chemins, des notes, des dates. Rien de sensible.
import type { Jour } from '@core/types.ts';

export const ETAPES = [
  { id: 'prie', nom: 'Je prie' },
  { id: 'ecoute', nom: 'Écoute' },
  { id: 'cherche', nom: 'Cherche' },
  { id: 'jesus', nom: 'Avec Jésus' }
] as const;
export type Etape = (typeof ETAPES)[number]['id'];

/** `titre` : le grand titre du jour ; `bouton` : le bouton noir ; `%` est remplacé par le prénom. */
export const GESTES = [
  { id: 'appel', nom: 'Appel', titre: 'Appelle %', bouton: 'Appeler %', apres: 'Après l’appel', icone: 'tel' },
  { id: 'message', nom: 'Message', titre: 'Écris à %', bouton: 'Écrire à %', apres: 'Après le message', icone: 'enveloppe' },
  { id: 'cafe', nom: 'Café', titre: 'Un café avec %', bouton: 'Prendre un café', apres: 'Après le café', icone: 'cafe' },
  { id: 'repas', nom: 'Repas', titre: 'Un repas avec %', bouton: 'Partager un repas', apres: 'Après le repas', icone: 'bol' },
  { id: 'visite', nom: 'Visite', titre: 'Va voir %', bouton: 'Rendre visite', apres: 'Après la visite', icone: 'maison' },
  { id: 'service', nom: 'Service', titre: 'Sers %', bouton: 'Servir %', apres: 'Après le service', icone: 'service' },
  { id: 'activite', nom: 'Ensemble', titre: 'Du temps avec %', bouton: 'Passer du temps', apres: 'Après ce moment', icone: 'velo' }
] as const;
export type Genre = (typeof GESTES)[number]['id'];
export const gesteDe = (g: Genre) => GESTES.find((x) => x.id === g) ?? GESTES[0];

export const MOTS = [
  { id: 'nouvelles', nom: 'Nouvelles', icone: 'enveloppe' },
  { id: 'question', nom: 'Question', icone: 'question' },
  { id: 'priere', nom: 'Prière', icone: 'goutte' },
  { id: 'ouverture', nom: 'Ouverture', icone: 'porte' }
] as const;
export type Mot = (typeof MOTS)[number]['id'];

export interface Prochain { genre: Genre; texte: string; jour?: Jour }
export interface Proche {
  id: string; nom: string; lien: string; etape?: Etape; question: string; intentions: string[];
  /** Jours où j'ai prié pour ce proche. */
  prie: Jour[];
  cree: Jour; prochain?: Prochain;
}
export interface Geste { id: string; proche: string; genre: Genre; jour: Jour }
export interface Pas { id: string; titre: string; detail: string; genre: Genre; fait?: Jour }
export interface Chemin { proche: string; pas: Pas[]; cree: Jour }
export interface Entree { id: string; proche: string; jour: Jour; texte: string; mot?: Mot }
export interface Exauce { id: string; proche: string; jour: Jour; texte: string; depuis?: Jour }
export interface Date_ { id: string; titre: string; proche: string; jour: Jour; annuel: boolean; geste: string }

/** Les cinq pas proposés à un nouveau chemin, tous modifiables. */
export const PAS_PROPOSES: Omit<Pas, 'id' | 'fait'>[] = [
  { titre: 'Prier 7 jours', detail: 'Avant tout le reste', genre: 'message' },
  { titre: 'Rendre un service', detail: 'Sans rien attendre', genre: 'service' },
  { titre: 'Inviter à table', detail: 'Un repas simple', genre: 'repas' },
  { titre: 'Écouter sa question', detail: 'Sans débat', genre: 'cafe' },
  { titre: 'Lire Jean ensemble', detail: 'Si l’envie est là', genre: 'activite' }
];

/** Louis Segond 1910. */
export const VERSETS = {
  priere: { texte: 'Crois au Seigneur Jésus, et tu seras sauvé, toi et ta famille.', ref: 'Actes 16.31' },
  chemin: { texte: 'N’aimons pas en paroles et avec la langue, mais en actions et avec vérité.', ref: '1 Jean 3.18' },
  parcours: { texte: 'Ne nous lassons pas de faire le bien ; car nous moissonnerons au temps convenable, si nous ne nous relâchons pas.', ref: 'Galates 6.9' }
} as const;
