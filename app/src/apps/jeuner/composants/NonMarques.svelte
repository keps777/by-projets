<script lang="ts">
  // Les jours passés sans réponse : « vécu » ou retiré, sans reproche.
  import { jourLong } from '../dates.ts';
  import { marquerRompu, retirerDate } from '../depot.ts';
  import { FORMES } from '../modele.ts';
  import type { Date_ } from '../logique.ts';

  let { dates }: { dates: Date_[] } = $props();
</script>

{#each dates as d (d.jeune.id)}
  <div class="carte">
    <span class="titre-carte">{jourLong(d.jeune.jour)}</span>
    <span class="sous">{d.projet.intention} · l’as-tu vécu ?</span>
    <span class="boutons">
      <button type="button" class="puce" onclick={() => marquerRompu(d.projet.id, d.jeune.id, { jour: d.jeune.jour, minutes: FORMES[d.projet.forme].fin })}>Je l’ai vécu</button>
      <button type="button" class="puce" onclick={() => retirerDate(d.projet.id, d.jeune.id)}>Retirer ce jour</button>
    </span>
  </div>
{/each}

<style>
  .boutons { display: flex; flex-wrap: wrap; gap: 8px; margin-top: 12px; }
</style>
