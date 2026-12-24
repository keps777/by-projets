// Servir (spec §34) : les types, les étapes et les versets.
import type { Jour } from '@core/types.ts';

export type Stade = 'recu' | 'repondu' | 'discute' | 'rencontre';
/** Du premier contact à la rencontre : `marche` sous l'escalier, `nom` sur une fiche. */
export const STADES: { id: Stade; marche: string; nom: string }[] = [
  { id: 'recu', marche: 'ont reçu', nom: 'A reçu' },
  { id: 'repondu', marche: 'ont répondu', nom: 'A répondu' },
  { id: 'discute', marche: 'discutent', nom: 'Discute avec toi' },
  { id: 'rencontre', marche: 'rencontré', nom: 'Rencontré' }
];

export interface Personne {
  id: string; prenom: string; stade: Stade; pas: string; quand: Jour | null;
  /** Depuis quel jour cette personne attend ta réponse (null : elle n'attend pas). */
  attend: Jour | null; question: string;
  /** Dernier soir où tu as prié pour elle. */
  prie: Jour | null; cree: number;
}

export type Genre = 'film' | 'quiz' | 'autre';
export const GENRES: Record<Genre, string> = { film: 'Film', quiz: 'Quiz', autre: 'Autre' };
export const ETAPES = ['Idée', 'Écrit', 'Tourné', 'En ligne'] as const;
export type Etape = 0 | 1 | 2 | 3;
export const EN_LIGNE: Etape = 3;
export interface Episode { id: string; titre: string; genre: Genre; pour: string; etape: Etape; prevu: Jour | null; lien: string; note: string; cree: number }

export type Suite = 'continuer' | 'question' | 'attendre';
export const SUITES: { id: Suite; nom: string }[] = [
  { id: 'continuer', nom: 'Veut continuer' },
  { id: 'question', nom: 'A une question' },
  { id: 'attendre', nom: 'Pas maintenant' }
];
export interface Conversation {
  id: string; personne: string; jour: Jour; suite: Suite; entendu: string; dit: string; pas: string; quand: Jour | null;
  vus: boolean; minutes: number; saisie: string | null; cree: number;
}

export type Chiffres = Record<Stade, number | null>;
export interface Soir { jour: Jour; ids: string[] }

export interface Verset { sujet: string; texte: string; ref: string }
/** Louis Segond 1910. */
export const VERSETS: Verset[] = [
  { sujet: 'L’amour de Dieu', ref: 'Jean 3:16', texte: 'Car Dieu a tant aimé le monde qu’il a donné son Fils unique, afin que quiconque croit en lui ne périsse point, mais qu’il ait la vie éternelle.' },
  { sujet: 'Loin de Dieu', ref: 'Romains 5:8', texte: 'Mais Dieu prouve son amour envers nous, en ce que, lorsque nous étions encore des pécheurs, Christ est mort pour nous.' },
  { sujet: 'Le mal', ref: 'Apocalypse 21:4', texte: 'Il essuiera toute larme de leurs yeux, et la mort ne sera plus, et il n’y aura plus ni deuil, ni cri, ni douleur, car les premières choses ont disparu.' },
  { sujet: 'L’épreuve', ref: 'Jean 16:33', texte: 'Je vous ai dit ces choses, afin que vous ayez la paix en moi. Vous aurez des tribulations dans le monde; mais prenez courage, j’ai vaincu le monde.' },
  { sujet: 'La mort', ref: 'Jean 11:25', texte: 'Jésus lui dit: Je suis la résurrection et la vie. Celui qui croit en moi vivra, quand même il serait mort;' },
  { sujet: 'La fatigue', ref: 'Matthieu 11:28', texte: 'Venez à moi, vous tous qui êtes fatigués et chargés, et je vous donnerai du repos.' },
  { sujet: 'Le vide', ref: 'Jean 6:35', texte: 'Jésus leur dit: Je suis le pain de vie. Celui qui vient à moi n’aura jamais faim, et celui qui croit en moi n’aura jamais soif.' },
  { sujet: 'La liberté', ref: 'Jean 8:36', texte: 'Si donc le Fils vous affranchit, vous serez réellement libres.' }
];
export const SERVIR = { texte: 'Servez l’Éternel, avec joie', ref: 'Psaume 100:2' };
export const REPONDRE = { texte: 'Que votre parole soit toujours accompagnée de grâce, assaisonnée de sel, afin que vous sachiez comment il faut répondre à chacun.', ref: 'Colossiens 4:6' };
