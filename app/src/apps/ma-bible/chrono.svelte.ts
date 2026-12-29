// Le temps de lecture va au point BR (spec §38), sans compter deux fois : chrono des rapports, bloc du Fil ou rencontre RDQD.
import { idSaisieValeur } from '@core/ids.ts';
import { magasin } from '../../data/magasin.svelte.ts';
import { chronos } from '../../data/chronos.svelte.ts';
import { aujourdhui } from '../../data/temps.svelte.ts';
import { enregistrerTemps, pointParCode, tempsParJour } from '../commun/donnees.ts';
import { SILENCE_MAX_MS } from '../rdqd/suite.ts';
import { enCours } from '../rdqd/etat.svelte.ts';
import { ECRITURE_MIN_S, INACTIF_MS, PROLONGE_MS, battement } from './noyau/temps.ts';

export const CODE = 'BR';
const CLE = 'luther-life:ma-bible:saisie';
interface Ouverte { sid: string; jour: string; maj: number }
const ouverte = (): Ouverte | null => { try { return JSON.parse(localStorage.getItem(CLE) ?? 'null'); } catch { return null; } };

/** Le temps de cette lecture est-il déjà compté ailleurs ? Rend le nom de ce qui le compte. */
export function compteAilleurs(maintenant = Date.now()): string | null {
  const b = enCours.b;
  if (b && maintenant - b.activite < SILENCE_MAX_MS) return 'ta rencontre RDQD';
  const point = pointParCode(CODE);
  if (!point) return null;
  const s = chronos.sessions[point.id];
  if (s && s.fin == null) return 'le chrono BR des rapports';
  const taches = new Set(magasin.lignes.taches.filter((t) => t.projet_id === point.projet_id).map((t) => t.id));
  return magasin.lignes.occurrences.some((o) => o.etat === 'en_cours' && taches.has(o.tache_id) && maintenant - Date.parse(o.demarree_a ?? o.debut) < SILENCE_MAX_MS) ? 'ton bloc de lecture' : null;
}

/** Ajoute des secondes au rapport : la saisie en cours est prolongée, sinon une nouvelle. */
export function ecrireTemps(secondes: number, maintenant = Date.now()): boolean {
  const jour = aujourdhui(), o = ouverte(), s = Math.round(secondes);
  if (s <= 0) return false;
  const id = o && o.jour === jour && maintenant - o.maj < PROLONGE_MS && magasin.trouver('saisies', o.sid) ? idSaisieValeur(o.sid, 'temps') : null;
  const valeur = id ? magasin.trouver('saisie_valeurs', id) : undefined;
  let sid = o?.sid ?? null;
  if (valeur) magasin.ecrire('saisie_valeurs', { id: valeur.id, valeur_num: Number(valeur.valeur_num ?? 0) + s });
  else sid = enregistrerTemps(CODE, jour, s);
  if (!sid) return false;
  try { localStorage.setItem(CLE, JSON.stringify({ sid, jour, maj: maintenant })); } catch { /* ignoré */ }
  return true;
}

class Lecteur {
  /** Secondes lues pas encore écrites. */
  enAttente = $state(0);
  /** Ce que le chrono affiche : la séance de lecture et le chapitre ouvert, en secondes. */
  seance = $state(0);
  chapitre = $state(0);
  pause = $state(false);
  /** Arrêté faute de toucher l'écran depuis quelques minutes. */
  veille = $state(false);
  #cle = '';
  #jour = '';
  #dernier = 0;
  #activite = Date.now();
  #avant = Date.now();
  #ecrit = false;

  toucher = (): void => { this.#activite = Date.now(); };

  #battre(): void {
    const maintenant = Date.now();
    // Le chrono affiché compte toute lecture ; le rapport, lui, ne compte jamais deux fois.
    const ms = this.pause ? 0 : battement(this.#avant, maintenant, { visible: document.visibilityState === 'visible', activite: this.#activite, ailleurs: false });
    this.#avant = maintenant;
    this.veille = maintenant - this.#activite > INACTIF_MS;
    if (ms) {
      this.seance += ms / 1000;
      this.chapitre += ms / 1000;
      this.#dernier = maintenant;
      if (!compteAilleurs(maintenant)) this.enAttente += ms / 1000;
    }
    if (this.enAttente >= 60) this.vider();
  }

  /** Arrête le chrono (le temps lu est écrit), ou le relance. */
  basculer(): void {
    if (this.pause) { this.pause = false; this.#avant = Date.now(); this.toucher(); this.veille = false; }
    else { this.solder(); this.pause = true; }
  }

  /** Le chrono du chapitre repart de zéro quand on en ouvre un autre. */
  ouvrirChapitre(cle: string): void {
    if (cle === this.#cle) return;
    if (this.#cle) this.#battre();
    this.#cle = cle;
    this.chapitre = 0;
  }

  /** Compte jusqu’à maintenant et écrit (avant de passer à une autre activité). */
  solder(): void { this.#battre(); this.vider(); }

  /** Écrit ce qui attend (les premières secondes d'une lecture seulement à partir de 20). */
  vider(): void {
    if (this.enAttente < 1 || (!this.#ecrit && this.enAttente < ECRITURE_MIN_S)) return;
    const s = Math.floor(this.enAttente);
    if (ecrireTemps(s)) { this.#ecrit = true; this.enAttente -= s; }
  }

  /** À l'ouverture de la page Lire ; rend la fonction qui l'arrête. */
  ouvrir(): () => void {
    this.enAttente = 0; this.#ecrit = false; this.#activite = this.#avant = Date.now();
    this.pause = false; this.veille = false;
    // Une séance se poursuit si l'on revient vite ; sinon elle repart de zéro.
    if (this.#jour !== aujourdhui() || Date.now() - this.#dernier > PROLONGE_MS) { this.seance = 0; this.chapitre = 0; }
    this.#jour = aujourdhui();
    const horloge = setInterval(() => this.#battre(), 1000);
    const masque = () => { if (document.visibilityState === 'hidden') this.solder(); else { this.#avant = Date.now(); this.toucher(); } };
    const fin = () => this.solder();
    const gestes = ['pointerdown', 'touchmove', 'wheel', 'keydown', 'scroll'];
    for (const g of gestes) document.addEventListener(g, this.toucher, { capture: true, passive: true });
    document.addEventListener('visibilitychange', masque);
    window.addEventListener('pagehide', fin);
    return () => {
      fin();
      clearInterval(horloge);
      for (const g of gestes) document.removeEventListener(g, this.toucher, { capture: true });
      document.removeEventListener('visibilitychange', masque);
      window.removeEventListener('pagehide', fin);
    };
  }
}
export const lecteur = new Lecteur();

/** Minutes de Bible aujourd'hui (toutes sources), y compris ce qui n'est pas encore écrit. */
export const secondesDuJour = (): number => (tempsParJour(CODE).get(aujourdhui()) ?? 0) + lecteur.enAttente;
