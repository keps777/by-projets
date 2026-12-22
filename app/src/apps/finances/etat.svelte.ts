// Ce que les pages affichent, recalculé quand les fiches ou le jour changent.
import { aujourdhui } from '../../data/temps.svelte.ts';
import { charger } from './depot.ts';
import { bilan } from './logique/budget.ts';
import { misDeCote, parPaieVoulu } from './logique/objectifs.ts';
import { periodeDe, periodeLibre } from './logique/paie.ts';
import { proposer } from './logique/repartition.ts';
import type { Objectif } from './logique/types.ts';

export interface ObjectifSuivi extends Objectif { mis: number; aVerser: number }

class Vue {
  tout = $derived.by(charger);
  jour = $derived(aujourdhui());
  periode = $derived(this.tout.reglages ? periodeDe(this.tout.reglages.ref, this.jour) : periodeLibre(this.jour));
  paie = $derived(this.tout.paies.get(this.periode.debut));
  bilan = $derived(bilan(this.tout.enveloppes, this.paie, this.tout.depenses, this.periode, this.jour));
  /** La répartition de la paie en cours : validée, sinon proposée. */
  repartition = $derived.by(() => {
    const t = this.tout;
    if (this.paie?.validee) return this.paie;
    return t.reglages ? proposer(this.periode.debut, t.reglages, t.enveloppes, t.factures, t.objectifs, t.versements) : null;
  });
  /** La première paie qui n'a pas encore été mise de côté. */
  depuis = $derived(!this.tout.reglages ? this.jour : this.paie?.validee ? this.periode.suivante : this.periode.debut);
  objectifs: ObjectifSuivi[] = $derived(this.tout.objectifs.map((o) => {
    const mis = misDeCote(o, this.tout.versements);
    const r = this.tout.reglages;
    return { ...o, mis, aVerser: r ? parPaieVoulu(o, mis, r.ref, this.depuis) : Math.min(o.parPaie ?? 0, Math.max(0, o.cible - mis)) };
  }));
}

export const vue = new Vue();

/** Passé à l'écran « Noter » (depuis « Puis-je ? » ou un raccourci), sans rien mettre dans l'adresse. */
export const brouillon: { cents: number; env: string | null } = { cents: 0, env: null };
