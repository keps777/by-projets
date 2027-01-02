// La séance de lecture : le chrono est celui du point CL (le même que dans Rapports, il survit au rechargement) ;
// l'appareil retient en plus le livre ouvert. À la fin, la saisie est écrite comme dans Rapports.
import { cleDuLivre } from '@core/lignes.ts';
import { chronos } from '../../data/chronos.svelte.ts';
import { enregistrerTemps, pointParCode } from '../commun/donnees.ts';
import { ajouterNoteLecture, CODE } from './depot.ts';

export interface EtatSeance {
  livre: string;
  /** Début du chrono auquel cet état appartient (un chrono relancé depuis Rapports n'hérite pas d'un vieux livre). */
  debut: number;
  /** Notes prises pendant la séance (identifiants de fiches). */
  notes: string[];
  /** Vrai quand « J'ai fini » est touché : on demande la page atteinte. */
  fin: boolean;
}

const CLE = 'lire:seance';
function relire(): EtatSeance | null {
  try {
    const v = JSON.parse(localStorage.getItem(CLE) ?? 'null') as EtatSeance | null;
    return v && typeof v.livre === 'string' ? { livre: v.livre, debut: v.debut, notes: v.notes ?? [], fin: !!v.fin } : null;
  } catch { return null; }
}

class Seances {
  #etat = $state<EtatSeance | null>(relire());

  #ecrire(v: EtatSeance | null): void {
    this.#etat = v;
    try { if (v) localStorage.setItem(CLE, JSON.stringify(v)); else localStorage.removeItem(CLE); } catch { /* stockage indisponible */ }
  }

  get point(): string | null { return pointParCode(CODE)?.id ?? null; }
  /** « repos » : aucun chrono ; « cours » : il tourne ; « arret » : en pause ou à valider. */
  get chrono() { return this.point ? chronos.etat(this.point) : 'repos'; }
  get #debut(): number | undefined { return this.point ? chronos.sessions[this.point]?.debut : undefined; }
  /** La séance ouverte ici ; oubliée si elle a été validée ou annulée depuis Rapports. */
  get etat(): EtatSeance | null { return this.#etat && this.#etat.debut === this.#debut ? this.#etat : null; }
  secondes(maintenant: number): number { return this.point ? chronos.secondes(this.point, maintenant) : 0; }
  /** Le temps du chrono pas encore enregistré, au jour où il a commencé (l'accueil le compte déjà). */
  enDirect(maintenant: number): { jour: string; secondes: number } | null {
    const s = this.point ? chronos.sessions[this.point] : undefined;
    return s ? { jour: s.jour, secondes: this.secondes(maintenant) } : null;
  }

  /** Ouvre la séance sur ce livre. Si le chrono tourne déjà (lancé ici ou dans Rapports), on le garde. */
  demarrer(livre: string): void {
    const p = this.point;
    if (!p) return;
    if (this.etat) return;
    if (this.chrono === 'repos') chronos.demarrer(p);
    this.#ecrire({ livre, debut: this.#debut!, notes: [], fin: false });
  }
  noter(id: string): void { if (this.#etat) this.#ecrire({ ...this.#etat, notes: [...this.#etat.notes, id] }); }

  pause(): void { if (this.point) chronos.arreter(this.point); }
  /** Le temps de pause n'est pas compté : on repart avec le temps déjà lu. */
  reprendre(): void {
    const p = this.point;
    const s = p ? chronos.sessions[p] : undefined;
    if (!p || !s) return;
    const lu = chronos.secondes(p);
    chronos.oublier(p);
    chronos.demarrer(p, Date.now() - lu * 1000, s.jour);
    if (this.#etat) this.#ecrire({ ...this.#etat, debut: this.#debut!, fin: false });
  }
  terminer(): void { this.pause(); if (this.#etat) this.#ecrire({ ...this.#etat, fin: true }); }

  /**
   * Écrit la saisie (temps + pages du livre) au jour du début de la séance, et le pas à vivre s'il y en a un.
   * Rend faux, sans rien perdre, si le temps ne peut pas être enregistré (point CL sans projet).
   */
  enregistrer(o: { secondes: number; pages: number; page: number; pas: string }): boolean {
    const p = this.point, etat = this.etat;
    const s = p ? chronos.sessions[p] : undefined;
    if (!p || !s || !etat) return false;
    const sid = enregistrerTemps(CODE, s.jour, o.secondes, o.pages > 0 ? [{ cle: cleDuLivre(etat.livre), type: 'nombre', num: o.pages }] : []);
    if (!sid && (o.secondes >= 1 || o.pages > 0)) return false;
    ajouterNoteLecture({ livre: etat.livre, type: 'vivre', texte: o.pas, page: o.page || null }, s.jour);
    chronos.oublier(p);
    this.#ecrire(null);
    return true;
  }
  annuler(): void {
    if (this.point) chronos.oublier(this.point);
    this.#ecrire(null);
  }
}
export const seance = new Seances();
