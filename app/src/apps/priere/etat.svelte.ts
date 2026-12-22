// État d'écran partagé entre les vues de « Prier » : les feuilles ouvertes.
import { arreterChrono, commencerChrono, etatChrono } from './magasin.svelte.ts';
import { routeur } from '../../routeur.svelte.ts';

class Ui {
  saisie = $state(false);
  rapide = $state(false);
  /** Le dernier mouvement ouvert, pour y revenir depuis l'écran sombre. */
  dernier = $state('/priere/p/grace/0');
  /** La feuille d'enregistrement a été fermée : le temps arrêté attend sur l'accueil. */
  cacheFin = $state(false);
  /** Temps qui vient d'être noté (écran de confirmation de la feuille). */
  note = $state<number | null>(null);
}
export const ui = new Ui();

/** « Amen » : arrête le chrono et propose d'enregistrer. */
export function amen(): void { arreterChrono(); ui.cacheFin = false; }

/** Commence à prier : le chrono part (s'il ne tourne pas déjà), puis on va à l'écran demandé. Un temps non enregistré passe d'abord. */
export function commencer(cible: string): void {
  if (etatChrono() === 'arret') { ui.cacheFin = false; return; }
  commencerChrono();
  routeur.aller(cible);
}

const format = new Intl.DateTimeFormat('fr-CA', { weekday: 'long', day: 'numeric', month: 'long', timeZone: 'UTC' });
export const jourEnLettres = (j: string): string => { const t = format.format(new Date(`${j}T12:00:00Z`)); return t.charAt(0).toUpperCase() + t.slice(1); };
