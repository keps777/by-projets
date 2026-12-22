// L'écran : prénoms masqués ou non, et la feuille ouverte.
import type { AmiFiche, NoteFiche, ProjetFiche, QuestionId } from './modele.ts';
import { masquer } from './masque.ts';
import { amis } from './depot.ts';

const CLE = 'luther-life:muslim-masque';

export type Feuille =
  | { type: 'ami'; ami?: AmiFiche }
  | { type: 'rencontre'; amiId?: string; question?: QuestionId }
  | { type: 'note'; note?: NoteFiche }
  | { type: 'projet'; projet?: ProjetFiche };

class Ecran {
  masque = $state(typeof localStorage !== 'undefined' && localStorage.getItem(CLE) === '1');
  feuille = $state<Feuille | null>(null);

  basculerMasque(): void {
    this.masque = !this.masque;
    try { localStorage.setItem(CLE, this.masque ? '1' : '0'); } catch { /* stockage indisponible */ }
  }

  /** Le prénom, ou « Ami 2 » quand les prénoms sont masqués. */
  nom(a: AmiFiche): string { return this.masque ? `Ami ${amis().findIndex((x) => x.id === a.id) + 1}` : a.prenom; }
  initiale(a: AmiFiche): string { return this.masque ? '•' : a.prenom.charAt(0).toUpperCase(); }
  /** Un texte libre, sans les prénoms suivis quand ils sont masqués. */
  texte(t: string): string { return this.masque ? masquer(t, amis().map((a) => a.prenom)) : t; }
}
export const ecran = new Ecran();

export const BASE = '/winning-muslim';
