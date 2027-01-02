<script lang="ts">
  // « Aujourd'hui » (spec §51) : le temps sur 24 h, puis les activités du jour, de la plus pressante à la moins pressante.
  import Coque from '../commun/Coque.svelte';
  import CarteJour from './composants/CarteJour.svelte';
  import Ligne from './composants/Ligne.svelte';
  import VoletTache from './composants/VoletTache.svelte';
  import VoletAjout from './composants/VoletAjout.svelte';
  import { maintenantLocal } from '../../data/temps.svelte.ts';
  import { journee } from './depot.ts';

  const moment = $derived(maintenantLocal());
  // La liste ne se recalcule qu'à la minute (et quand les données changent), pas à chaque seconde.
  const jour = $derived(moment.jour), minutes = $derived(moment.minutes);
  const j = $derived(journee(jour, minutes));
  const aFaire = $derived(j.activites.filter((a) => !a.fait));
  const faites = $derived(j.activites.filter((a) => a.fait));
  const enLettres = $derived(new Intl.DateTimeFormat('fr-CA', { weekday: 'long', day: 'numeric', month: 'long', timeZone: 'UTC' }).format(new Date(`${jour}T12:00:00Z`)).replace(/ 1 /, ' 1er '));

  let ouverte = $state<string | null>(null);
  let ajout = $state(false);
  const choisie = $derived(j.activites.find((a) => a.occId === ouverte) ?? null);
</script>

<Coque titre="Aujourd’hui" surtitre={enLettres} action={{ label: 'Ajouter une tâche', onclick: () => (ajout = true) }} rubanDefile>
  <CarteJour {j} {jour} {minutes} />

  {#if !j.activites.length}
    <p class="discret vide">Rien de prévu aujourd’hui. Ajoute ta première tâche.</p>
  {/if}
  <ol class="liste" aria-label="À faire">
    {#each aFaire as a, i (a.occId)}
      <Ligne {a} numero={i + 1} onclick={() => (ouverte = a.occId)} />
    {/each}
  </ol>
  {#if faites.length}
    <p class="rubrique faites">Faites · {faites.length}</p>
    <ol class="liste" aria-label="Faites">
      {#each faites as a (a.occId)}
        <Ligne {a} numero={null} onclick={() => (ouverte = a.occId)} />
      {/each}
    </ol>
  {/if}

  <VoletTache a={choisie} {jour} onfermer={() => (ouverte = null)} />
  <VoletAjout ouvert={ajout} {jour} {minutes} onfermer={() => (ajout = false)} />
</Coque>

<style>
  .liste { list-style: none; margin: 0; padding: 0; display: flex; flex-direction: column; gap: 8px; }
  .faites { margin: 22px 0 10px; }
  .vide { margin-top: 18px; }
</style>
