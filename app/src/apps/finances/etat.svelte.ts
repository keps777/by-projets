// Ce que les pages affichent, recalculé quand les fiches ou le jour changent.
import { aujourdhui } from '../../data/temps.svelte.ts';
import { charger } from './depot.ts';
import { definirVoile } from './logique/argent.ts';
import { bilan } from './logique/budget.ts';
import { misDeCote, projeter, type Projection } from './logique/objectifs.ts';
import { periodeDe, periodeLibre, premiereAVenir } from './logique/paie.ts';
import { proposer, type Plan } from './logique/repartition.ts';
import type { Objectif } from './logique/types.ts';

export interface ObjectifSuivi extends Objectif { mis: number; aVerser: number; proj: Projection | null }

class Vue {
  tout = $derived.by(charger);
  jour = $derived(aujourdhui());
  periode = $derived(this.tout.reglages ? periodeDe(this.tout.reglages.ref, this.jour) : periodeLibre(this.jour));
  paie = $derived(this.tout.paies.get(this.periode.debut));
  /** Installé entre deux paies : la période en cours est déjà entamée, on ne la répartit pas. */
  entamee = $derived(!!this.tout.reglages?.depart && this.tout.reglages.depart.paie === this.periode.debut && !this.paie?.validee);
  bilan = $derived(bilan(this.tout.enveloppes, this.paie, this.tout.depenses, this.periode, this.jour,
    { revenus: this.tout.revenus, virements: this.tout.virements, depart: this.tout.reglages?.depart }));
  plan: Plan | null = $derived(this.tout.reglages ? { ...this.tout, reglages: this.tout.reglages } : null);
  /** La répartition de la paie en cours : confirmée, sinon proposée. */
  repartition = $derived(this.paie?.validee ? this.paie : this.plan ? proposer(this.periode.debut, this.plan) : null);
  /** La première paie qui n'a pas encore été mise de côté. */
  depuis = $derived(!this.tout.reglages ? this.jour
    : premiereAVenir(this.periode, !!this.paie?.validee || this.entamee, !!this.tout.paies.get(this.periode.suivante)?.validee));
  objectifs: ObjectifSuivi[] = $derived(this.tout.objectifs.map((o) => {
    const mis = misDeCote(o, this.tout.versements);
    const r = this.tout.reglages;
    const proj = r ? projeter(o, mis, r.ref, this.depuis, this.jour) : null;
    return { ...o, mis, proj, aVerser: proj ? proj.prevu : Math.min(o.parPaie ?? 0, Math.max(0, o.cible - mis)) };
  }));
}

export const vue = new Vue();

/** « Masquer les montants » : un choix de cet appareil. */
const CLE_VOILE = 'luther-life:finances:voile';
class Discretion {
  masque = $state(typeof localStorage !== 'undefined' && localStorage.getItem(CLE_VOILE) === '1');
  basculer(): void {
    this.masque = !this.masque;
    try { localStorage.setItem(CLE_VOILE, this.masque ? '1' : '0'); } catch { /* stockage indisponible */ }
  }
}
export const discretion = new Discretion();
definirVoile(() => discretion.masque);

/** Le dernier geste, qu'on peut annuler pendant quelques secondes. */
class Annulation {
  dernier = $state<{ texte: string; annuler: () => void } | null>(null);
  #t: ReturnType<typeof setTimeout> | null = null;
  proposer(texte: string, annuler: () => void): void {
    this.dernier = { texte, annuler };
    if (this.#t) clearTimeout(this.#t);
    this.#t = setTimeout(() => { this.dernier = null; }, 8000);
  }
  annuler(): void {
    this.dernier?.annuler();
    this.dernier = null;
  }
}
export const annulation = new Annulation();

/** Passé à l'écran « Noter » (depuis « Puis-je ? » ou un raccourci), sans rien mettre dans l'adresse. */
export const brouillon: { cents: number; env: string | null } = { cents: 0, env: null };
