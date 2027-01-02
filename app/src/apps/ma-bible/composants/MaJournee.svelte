<script lang="ts">
  // La journée d'un coup d'œil (spec §38) : chapitres ou temps en très grand, l'objectif du jour, la semaine, et ce qui a été lu.
  import { lundiDe } from '@core/dates.ts';
  import JourEnGrand from '../../commun/accueil/JourEnGrand.svelte';
  import { aujourdhui } from '../../../data/temps.svelte.ts';
  import { butsDuJour, journee, luParJour } from '../noyau/accueil.ts';
  import { lectureParJour, projetsLecture } from '../objectifs-ll.ts';
  import { resumeChapitres } from '../noyau/compteur.ts';
  import { lectures } from '../journal.ts';
  import { surveiller } from '../surlignages.ts';

  const jour = $derived(aujourdhui());
  const lu = $derived((surveiller(), lectureParJour()));
  const j = $derived(journee(lu.chapitres, lu.temps, butsDuJour((surveiller(), projetsLecture()), jour), jour, lundiDe(jour)));
  const journal = $derived((surveiller(), lectures()));
  const chapitres = $derived(journal.filter((e) => e.j === jour).flatMap((e) => e.ch));
  const versets = $derived(luParJour(journal, 'versets').get(jour) ?? 0);
</script>

<JourEnGrand href="/ma-bible/cahier?vue=historique&j={jour}" aria="Aujourd’hui : {j.valeur} {j.cible}, {j.gauche}, {j.droite} ; {j.reste}. Voir les lectures du jour"
  valeur={j.valeur} cible={j.cible} pct={j.pct} reste={j.reste} discret={j.sansBut} gauche={j.gauche} droite={j.droite} />
{#if chapitres.length}
  <p class="lu"><span class="sf">{resumeChapitres(chapitres)}</span><span>{versets.toLocaleString('fr-CA')} versets</span></p>
{/if}

<style>
  .lu { display: flex; align-items: baseline; justify-content: space-between; gap: 12px; margin: 14px 4px 0; font-size: 14px; color: var(--gris); font-variant-numeric: tabular-nums; }
  .lu .sf { min-width: 0; font-size: 20px; color: var(--encre); overflow-wrap: anywhere; }
  .lu span:last-child { flex: none; }
</style>
