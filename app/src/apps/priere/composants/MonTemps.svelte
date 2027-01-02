<script lang="ts">
  // La journée d'un coup d'œil : le temps d'aujourd'hui en très grand, l'objectif du jour s'il existe, les heures, la semaine.
  import JourEnGrand from '../../commun/accueil/JourEnGrand.svelte';
  import { aujourdhui } from '../../../data/temps.svelte.ts';
  import { parJourVif, seances } from '../magasin.svelte.ts';
  import { objectifs } from '../objectifs-ll.svelte.ts';
  import { coupDOeil } from '../objectifs.ts';
  import { butDuJour } from '../mois.ts';
  import { duree } from '../logique.ts';
  import { heure } from '../etat.svelte.ts';

  const jour = $derived(aujourdhui());
  const t = $derived(coupDOeil(parJourVif(), jour));
  const but = $derived(butDuJour(objectifs(), jour));
  const fait = $derived(but?.parJour.get(jour) ?? 0);
  const atteint = $derived(!!but && fait >= but.cible);
  const debuts = $derived(seances().filter((s) => s.jour === jour && s.secondes > 0 && s.debut !== null).map((s) => s.debut!).sort((a, b) => a - b));
  const quand = $derived(!t.jour ? 'Pas encore prié' : debuts.length > 4 ? `${debuts.length} temps` : debuts.length ? `À ${debuts.map(heure).join(', ')}` : '');
  const reste = $derived(!but ? 'Pas d’objectif du jour' : atteint ? '✓ Objectif atteint' : `Reste ${duree(but.cible - fait)}`);
</script>

<JourEnGrand href="/priere/journee/{jour}" aria="Mon temps : aujourd’hui {duree(t.jour)}{but ? ` sur ${duree(but.cible)}` : ''}, cette semaine {duree(t.semaine)}. {reste}. Voir la journée"
  valeur={duree(t.jour)} cible={but ? `sur ${duree(but.cible)}` : ''} pct={but ? (100 * fait) / but.cible : null} {reste} discret={!but}
  gauche={quand} droite="Semaine {duree(t.semaine)}" />
