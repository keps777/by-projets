// Ce que les écrans affichent, recalculé quand les fiches ou le jour changent.
import { aujourdhui } from '../../data/temps.svelte.ts';
import { charger } from '../finances/depot.ts';
import { annotations, engagements } from './depot.ts';
import { dus, trierEngagements } from './logique.ts';

class Vue {
  finances = $derived.by(charger);
  jour = $derived(aujourdhui());
  dus = $derived(dus(this.finances, this.jour));
  dons = $derived(this.finances.dons);
  notes = $derived.by(annotations);
  engagements = $derived.by(engagements);
  tries = $derived(trierEngagements(this.engagements));
}

export const vue = new Vue();
